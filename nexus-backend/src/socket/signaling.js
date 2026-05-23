const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Meeting = require('../models/Meeting');

/**
 * WebRTC signaling server.
 *
 * Clients connect with `auth: { token: <JWT> }`. The server attaches the user id
 * to the socket. Clients then `join` a meeting room (validated against the
 * Meeting collection so randoms can't snoop), and the server relays SDP and
 * ICE between peers.
 *
 * Wire protocol:
 *   client → server: 'join'         { meetingId }
 *   client → server: 'offer'        { to, sdp }
 *   client → server: 'answer'       { to, sdp }
 *   client → server: 'ice'          { to, candidate }
 *   client → server: 'media-state'  { audio, video }
 *   client → server: 'leave'
 *   server → client: 'peer-joined'  { socketId, userId }
 *   server → client: 'peer-left'    { socketId }
 *   server → client: 'offer' / 'answer' / 'ice' / 'media-state' (relayed)
 */
function attachSignaling(httpServer) {
  const io = new Server(httpServer, {
    cors: { origin: process.env.CLIENT_URL?.split(',') ?? '*', credentials: true },
    path: '/socket.io',
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error('No token'));
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = payload.sub;
      next();
    } catch (e) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    let currentRoom = null;

    socket.on('join', async ({ meetingId }, ack) => {
      try {
        const meeting = await Meeting.findById(meetingId).select('host attendees roomId status');
        if (!meeting) return ack?.({ ok: false, error: 'Meeting not found' });

        const allowed =
          String(meeting.host) === socket.userId ||
          meeting.attendees.some((a) => String(a.user) === socket.userId);
        if (!allowed) return ack?.({ ok: false, error: 'Not a participant' });
        if (meeting.status === 'cancelled')
          return ack?.({ ok: false, error: 'Meeting cancelled' });

        currentRoom = meeting.roomId;
        socket.join(currentRoom);

        // Tell existing peers about the newcomer
        socket.to(currentRoom).emit('peer-joined', {
          socketId: socket.id,
          userId: socket.userId,
        });

        // Tell newcomer about existing peers
        const sockets = await io.in(currentRoom).fetchSockets();
        const peers = sockets
          .filter((s) => s.id !== socket.id)
          .map((s) => ({ socketId: s.id, userId: s.userId }));
        ack?.({ ok: true, roomId: currentRoom, peers });
      } catch (err) {
        ack?.({ ok: false, error: err.message });
      }
    });

    const relay = (event) => (payload) => {
      const { to, ...rest } = payload || {};
      if (!to) return;
      io.to(to).emit(event, { from: socket.id, userId: socket.userId, ...rest });
    };

    socket.on('offer', relay('offer'));
    socket.on('answer', relay('answer'));
    socket.on('ice', relay('ice'));
    socket.on('media-state', (payload) => {
      if (!currentRoom) return;
      socket.to(currentRoom).emit('media-state', {
        from: socket.id,
        userId: socket.userId,
        audio: !!payload?.audio,
        video: !!payload?.video,
      });
    });

    socket.on('leave', () => {
      if (currentRoom) {
        socket.to(currentRoom).emit('peer-left', { socketId: socket.id });
        socket.leave(currentRoom);
        currentRoom = null;
      }
    });

    socket.on('disconnect', () => {
      if (currentRoom) {
        socket.to(currentRoom).emit('peer-left', { socketId: socket.id });
      }
    });
  });

  return io;
}

module.exports = { attachSignaling };
