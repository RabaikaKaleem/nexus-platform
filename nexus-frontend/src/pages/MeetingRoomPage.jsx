import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react';
import { useVideoRoom } from '../hooks/useVideoRoom.js';

export default function MeetingRoomPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const localRef = useRef(null);
  const { localStream, peers, error, connected, audioOn, videoOn, toggleAudio, toggleVideo, leave } = useVideoRoom(id);

  useEffect(() => {
    if (localRef.current && localStream) {
      localRef.current.srcObject = localStream;
    }
  }, [localStream]);

  const hangUp = () => {
    leave();
    navigate('/meetings');
  };

  const peerEntries = Object.entries(peers);

  return (
    <div className="min-h-screen bg-ink-900 text-white flex flex-col">
      <div className="px-6 py-4 border-b border-ink-800 flex items-center justify-between">
        <div>
          <div className="text-xs text-ink-400">Meeting room</div>
          <div className="text-sm font-medium">{connected ? 'Connected' : 'Connecting…'}</div>
        </div>
        {error && <div className="text-sm text-red-400">{error}</div>}
      </div>

      <div className="flex-1 grid place-items-center p-6">
        <div className={`grid gap-4 w-full max-w-5xl ${peerEntries.length === 0 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'}`}>
          <Tile label="You" muted videoRef={localRef} on={videoOn} audioOn={audioOn} />
          {peerEntries.map(([id, peer]) => (
            <RemoteTile key={id} stream={peer.stream} on={peer.video !== false} audioOn={peer.audio !== false} />
          ))}
        </div>
      </div>

      <div className="px-6 py-4 border-t border-ink-800 flex items-center justify-center gap-3">
        <ControlBtn onClick={toggleAudio} active={audioOn}>
          {audioOn ? <Mic size={18} /> : <MicOff size={18} />}
        </ControlBtn>
        <ControlBtn onClick={toggleVideo} active={videoOn}>
          {videoOn ? <Video size={18} /> : <VideoOff size={18} />}
        </ControlBtn>
        <button onClick={hangUp} className="rounded-full px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white inline-flex items-center gap-2 text-sm font-medium">
          <PhoneOff size={18} /> End call
        </button>
      </div>
    </div>
  );
}

function ControlBtn({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`w-11 h-11 grid place-items-center rounded-full transition ${
        active ? 'bg-ink-700 hover:bg-ink-600' : 'bg-red-600 hover:bg-red-700'
      }`}
    >
      {children}
    </button>
  );
}

function Tile({ label, muted, videoRef, on, audioOn }) {
  return (
    <div className="relative aspect-video bg-black rounded-2xl overflow-hidden">
      <video ref={videoRef} autoPlay playsInline muted={muted} className={`w-full h-full object-cover ${on ? '' : 'opacity-20'}`} />
      <div className="absolute bottom-3 left-3 px-2 py-1 rounded-md bg-black/50 text-xs flex items-center gap-2">
        {label} {!audioOn && <MicOff size={12} className="text-red-400" />}
      </div>
      {!on && (
        <div className="absolute inset-0 grid place-items-center text-ink-400 text-sm">Camera off</div>
      )}
    </div>
  );
}

function RemoteTile({ stream, on, audioOn }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && stream) ref.current.srcObject = stream;
  }, [stream]);
  return <Tile label="Peer" muted={false} videoRef={ref} on={on} audioOn={audioOn} />;
}
