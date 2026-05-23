# Frontend Integration Guide — Nexus

How to wire the existing [Asakusa-k/Nexus](https://github.com/Asakusa-k/Nexus) React frontend to this backend. Drop these files into `src/lib/` (or wherever the project keeps utilities).

## 1. Environment

Add a `.env` to the frontend:

```
VITE_API_URL=http://localhost:5000
VITE_SOCKET_URL=http://localhost:5000
```

In production, set the same vars in Vercel pointing at the Render URL.

## 2. API client (`src/lib/api.js`)

```js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true, // sends refresh cookie
});

let accessToken = localStorage.getItem('accessToken') || null;
export const setAccessToken = (t) => {
  accessToken = t;
  if (t) localStorage.setItem('accessToken', t);
  else localStorage.removeItem('accessToken');
};
export const getAccessToken = () => accessToken;

api.interceptors.request.use((cfg) => {
  if (accessToken) cfg.headers.Authorization = `Bearer ${accessToken}`;
  return cfg;
});

// Auto-refresh on 401 once
let refreshing;
api.interceptors.response.use(
  (r) => r,
  async (err) => {
    const original = err.config;
    if (err.response?.status === 401 && !original._retry) {
      original._retry = true;
      refreshing =
        refreshing ||
        api.post('/api/auth/refresh').then((r) => {
          setAccessToken(r.data.accessToken);
          refreshing = null;
        });
      try {
        await refreshing;
        original.headers.Authorization = `Bearer ${getAccessToken()}`;
        return api(original);
      } catch {
        setAccessToken(null);
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export default api;
```

## 3. Auth context (`src/contexts/AuthContext.jsx`)

```jsx
import { createContext, useContext, useEffect, useState } from 'react';
import api, { setAccessToken } from '../lib/api';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/api/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/api/auth/login', { email, password });
    if (data.twoFactorRequired) return { twoFactorRequired: true, userId: data.userId };
    setAccessToken(data.accessToken);
    setUser(data.user);
    return { twoFactorRequired: false };
  };

  const verify2FA = async (userId, code) => {
    const { data } = await api.post('/api/auth/2fa/verify', { userId, code });
    setAccessToken(data.accessToken);
    setUser(data.user);
  };

  const logout = async () => {
    await api.post('/api/auth/logout');
    setAccessToken(null);
    setUser(null);
  };

  return (
    <Ctx.Provider value={{ user, loading, login, verify2FA, logout }}>
      {children}
    </Ctx.Provider>
  );
}

export const useAuth = () => useContext(Ctx);
```

Wrap `<App/>` in `<AuthProvider>` and gate routes:

```jsx
function RequireRole({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div>Loading…</div>;
  if (!user) return <Navigate to="/login" />;
  if (role && user.role !== role) return <Navigate to="/dashboard" />;
  return children;
}
```

## 4. Calendar wiring

```js
// src/api/meetings.js
import api from '../lib/api';
export const listMeetings = (from, to) =>
  api.get('/api/meetings', { params: { from, to } }).then((r) => r.data.meetings);
export const createMeeting = (m) =>
  api.post('/api/meetings', m).then((r) => r.data.meeting);
export const respond = (id, decision) =>
  api.post(`/api/meetings/${id}/respond`, { decision }).then((r) => r.data.meeting);
```

Map meetings to FullCalendar events:

```js
const events = meetings.map((m) => ({
  id: m._id,
  title: m.title,
  start: m.startsAt,
  end: m.endsAt,
  extendedProps: { roomId: m.roomId, status: m.status },
}));
```

When creating a meeting, surface the 409 conflict response:

```js
try {
  await createMeeting(payload);
} catch (e) {
  if (e.response?.status === 409) {
    const conflicts = e.response.data.details;
    showToast(`Conflict with ${conflicts.length} other meeting(s).`);
  }
}
```

## 5. WebRTC hook (`src/hooks/useVideoRoom.js`)

```js
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { getAccessToken } from '../lib/api';

const ICE = [{ urls: 'stun:stun.l.google.com:19302' }];

export function useVideoRoom(meetingId) {
  const [peers, setPeers] = useState({});
  const [localStream, setLocalStream] = useState(null);
  const socketRef = useRef(null);
  const pcsRef = useRef({}); // socketId -> RTCPeerConnection

  useEffect(() => {
    let stopped = false;
    (async () => {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      });
      if (stopped) return stream.getTracks().forEach((t) => t.stop());
      setLocalStream(stream);

      const socket = io(import.meta.env.VITE_SOCKET_URL, {
        auth: { token: getAccessToken() },
      });
      socketRef.current = socket;

      const createPC = (peerSocketId) => {
        const pc = new RTCPeerConnection({ iceServers: ICE });
        pcsRef.current[peerSocketId] = pc;
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));
        pc.onicecandidate = (e) => {
          if (e.candidate)
            socket.emit('ice', { to: peerSocketId, candidate: e.candidate });
        };
        pc.ontrack = (e) => {
          setPeers((p) => ({ ...p, [peerSocketId]: e.streams[0] }));
        };
        return pc;
      };

      socket.emit('join', { meetingId }, async ({ ok, peers: existing }) => {
        if (!ok) return;
        for (const peer of existing) {
          const pc = createPC(peer.socketId);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit('offer', { to: peer.socketId, sdp: offer });
        }
      });

      socket.on('peer-joined', () => {/* peer will send us an offer */});

      socket.on('offer', async ({ from, sdp }) => {
        const pc = createPC(from);
        await pc.setRemoteDescription(sdp);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('answer', { to: from, sdp: answer });
      });

      socket.on('answer', async ({ from, sdp }) => {
        await pcsRef.current[from]?.setRemoteDescription(sdp);
      });

      socket.on('ice', ({ from, candidate }) => {
        pcsRef.current[from]?.addIceCandidate(candidate).catch(() => {});
      });

      socket.on('peer-left', ({ socketId }) => {
        pcsRef.current[socketId]?.close();
        delete pcsRef.current[socketId];
        setPeers((p) => {
          const { [socketId]: _, ...rest } = p;
          return rest;
        });
      });
    })();

    return () => {
      stopped = true;
      socketRef.current?.emit('leave');
      socketRef.current?.disconnect();
      Object.values(pcsRef.current).forEach((pc) => pc.close());
      localStream?.getTracks().forEach((t) => t.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingId]);

  const toggleAudio = () => {
    localStream?.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
  };
  const toggleVideo = () => {
    localStream?.getVideoTracks().forEach((t) => (t.enabled = !t.enabled));
  };

  return { localStream, peers, toggleAudio, toggleVideo };
}
```

## 6. Document upload + signature

```js
export const uploadDoc = (file, sharedWith = []) => {
  const fd = new FormData();
  fd.append('file', file);
  sharedWith.forEach((u) => fd.append('sharedWith', u));
  return api.post('/api/documents', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then((r) => r.data.document);
};

export const signDoc = (id, signaturePngDataUri) =>
  api.post(`/api/documents/${id}/sign`, { signatureUrl: signaturePngDataUri })
    .then((r) => r.data.document);
```

Capture a signature on canvas with `react-signature-canvas`, export with `signaturePadRef.current.toDataURL('image/png')`, and POST it.

Render uploaded PDFs with `react-pdf`:

```jsx
<Document file={doc.storage.url}>
  <Page pageNumber={1} />
</Document>
```

## 7. Stripe payment

```js
import { loadStripe } from '@stripe/stripe-js';
import { Elements, useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PK);

function CheckoutForm({ clientSecret }) {
  const stripe = useStripe();
  const elements = useElements();
  return (
    <form onSubmit={async (e) => {
      e.preventDefault();
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: { return_url: window.location.origin + '/payments/done' },
      });
      if (error) alert(error.message);
    }}>
      <PaymentElement />
      <button>Pay</button>
    </form>
  );
}

export function PaymentPage({ amountCents }) {
  const [clientSecret, setCS] = useState(null);
  useEffect(() => {
    api.post('/api/payments/intent', { amountCents }).then((r) => setCS(r.data.clientSecret));
  }, [amountCents]);
  if (!clientSecret) return null;
  return (
    <Elements stripe={stripePromise} options={{ clientSecret }}>
      <CheckoutForm clientSecret={clientSecret} />
    </Elements>
  );
}
```

## 8. Existing Nexus frontend pages and where they map

| Page | Backend module |
|---|---|
| `/login`, `/register` | `/api/auth/*` |
| Dashboard cards | `/api/profiles/me`, `/api/meetings`, `/api/documents` (latest 3 each) |
| `/meetings` calendar | `/api/meetings` |
| `/meetings/:id/room` | Socket.IO `useVideoRoom(meetingId)` |
| `/documents` chamber | `/api/documents` |
| `/payments` | `/api/payments/intent`, `/api/payments/history` |
| `/profile` | `/api/profiles/me` |
| `/settings/security` | `/api/auth/2fa/toggle` |
