import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { getAccessToken } from '../lib/api.js';

const ICE = [{ urls: 'stun:stun.l.google.com:19302' }];

export function useVideoRoom(meetingId) {
  const [peers, setPeers] = useState({}); // socketId -> { stream, audio, video }
  const [localStream, setLocalStream] = useState(null);
  const [error, setError] = useState(null);
  const [connected, setConnected] = useState(false);
  const [audioOn, setAudioOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);

  const socketRef = useRef(null);
  const pcsRef = useRef({});
  const streamRef = useRef(null);

  useEffect(() => {
    if (!meetingId) return;
    let cancelled = false;

    (async () => {
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      } catch (e) {
        setError('Camera/mic permission denied');
        return;
      }
      if (cancelled) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      setLocalStream(stream);

      const url = import.meta.env.VITE_SOCKET_URL || '';
      const socket = io(url, {
        auth: { token: getAccessToken() },
        path: '/socket.io',
      });
      socketRef.current = socket;

      const createPC = (peerId) => {
        const pc = new RTCPeerConnection({ iceServers: ICE });
        pcsRef.current[peerId] = pc;
        stream.getTracks().forEach((t) => pc.addTrack(t, stream));
        pc.onicecandidate = (e) => {
          if (e.candidate) socket.emit('ice', { to: peerId, candidate: e.candidate });
        };
        pc.ontrack = (e) => {
          setPeers((p) => ({ ...p, [peerId]: { ...(p[peerId] || {}), stream: e.streams[0], audio: true, video: true } }));
        };
        return pc;
      };

      socket.emit('join', { meetingId }, async ({ ok, peers: existing, error: joinErr }) => {
        if (!ok) { setError(joinErr || 'Could not join'); return; }
        setConnected(true);
        for (const peer of existing) {
          const pc = createPC(peer.socketId);
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit('offer', { to: peer.socketId, sdp: offer });
        }
      });

      socket.on('peer-joined', () => {/* the new peer will send us an offer */});

      socket.on('offer', async ({ from, sdp }) => {
        const pc = pcsRef.current[from] || createPC(from);
        await pc.setRemoteDescription(sdp);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('answer', { to: from, sdp: answer });
      });

      socket.on('answer', async ({ from, sdp }) => {
        try { await pcsRef.current[from]?.setRemoteDescription(sdp); } catch {}
      });

      socket.on('ice', ({ from, candidate }) => {
        pcsRef.current[from]?.addIceCandidate(candidate).catch(() => {});
      });

      socket.on('peer-left', ({ socketId }) => {
        pcsRef.current[socketId]?.close();
        delete pcsRef.current[socketId];
        setPeers((p) => {
          const next = { ...p };
          delete next[socketId];
          return next;
        });
      });

      socket.on('media-state', ({ from, audio, video }) => {
        setPeers((p) => ({ ...p, [from]: { ...(p[from] || {}), audio, video } }));
      });
    })();

    return () => {
      cancelled = true;
      try { socketRef.current?.emit('leave'); } catch {}
      socketRef.current?.disconnect();
      Object.values(pcsRef.current).forEach((pc) => pc.close());
      pcsRef.current = {};
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [meetingId]);

  const broadcastMediaState = useCallback((audio, video) => {
    socketRef.current?.emit('media-state', { audio, video });
  }, []);

  const toggleAudio = useCallback(() => {
    const s = streamRef.current;
    if (!s) return;
    s.getAudioTracks().forEach((t) => (t.enabled = !t.enabled));
    const next = !audioOn;
    setAudioOn(next);
    broadcastMediaState(next, videoOn);
  }, [audioOn, videoOn, broadcastMediaState]);

  const toggleVideo = useCallback(() => {
    const s = streamRef.current;
    if (!s) return;
    s.getVideoTracks().forEach((t) => (t.enabled = !t.enabled));
    const next = !videoOn;
    setVideoOn(next);
    broadcastMediaState(audioOn, next);
  }, [audioOn, videoOn, broadcastMediaState]);

  const leave = useCallback(() => {
    socketRef.current?.emit('leave');
    socketRef.current?.disconnect();
    Object.values(pcsRef.current).forEach((pc) => pc.close());
    pcsRef.current = {};
    streamRef.current?.getTracks().forEach((t) => t.stop());
  }, []);

  return { localStream, peers, error, connected, audioOn, videoOn, toggleAudio, toggleVideo, leave };
}
