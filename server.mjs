import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { Server } from 'socket.io';

const PORT = Number(process.env.PORT || 3000);
const DIST = resolve('dist');
const MAX_ROOM_SIZE = 48;
const WORLD_BOUND = 63;
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg' };

function cleanText(value, fallback, maxLength) {
  const text = String(value ?? '').replace(/[<>]/g, '').trim().slice(0, maxLength);
  return text || fallback;
}

function safeNumber(value, fallback, min, max) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
}

async function serveStatic(request, response) {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  const requested = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  const candidate = resolve(DIST, `.${requested}`);
  const filePath = candidate.startsWith(DIST) ? candidate : resolve(DIST, 'index.html');
  try {
    const body = await readFile(filePath);
    response.writeHead(200, { 'content-type': MIME[extname(filePath)] || 'application/octet-stream' });
    response.end(body);
  } catch {
    try {
      const body = await readFile(resolve(DIST, 'index.html'));
      response.writeHead(200, { 'content-type': MIME['.html'] });
      response.end(body);
    } catch {
      response.writeHead(503, { 'content-type': 'text/plain; charset=utf-8' });
      response.end('Chưa có bản build. Hãy chạy npm run build trước.');
    }
  }
}

const httpServer = createServer(serveStatic);
const io = new Server(httpServer, { serveClient: true });
const rooms = new Map();

function leaveRoom(socket) {
  const { room, player } = socket.data;
  if (!room || !player) return;
  const players = rooms.get(room);
  players?.delete(socket.id);
  if (players?.size === 0) rooms.delete(room);
  socket.to(room).emit('player:left', { id: socket.id });
  socket.leave(room);
  socket.data.room = null;
  socket.data.player = null;
}

io.on('connection', (socket) => {
  socket.on('room:join', (payload = {}, acknowledge = () => {}) => {
    leaveRoom(socket);
    const room = cleanText(payload.room, 'lop-triet', 24).toLowerCase();
    const players = rooms.get(room) || new Map();
    if (players.size >= MAX_ROOM_SIZE) {
      acknowledge({ ok: false, message: 'Phòng đã đủ 48 người.' });
      return;
    }
    const player = {
      id: socket.id,
      name: cleanText(payload.name, 'Người chơi', 18),
      color: Math.abs([...socket.id].reduce((total, char) => total + char.charCodeAt(0), 0)) % 6,
      x: 0, y: 0, z: 46, yaw: Math.PI,
    };
    players.set(socket.id, player);
    rooms.set(room, players);
    socket.data.room = room;
    socket.data.player = player;
    socket.join(room);
    acknowledge({ ok: true, id: socket.id, players: [...players.values()].filter(({ id }) => id !== socket.id) });
    socket.to(room).emit('player:joined', player);
  });

  socket.on('player:move', (payload = {}) => {
    const { room, player } = socket.data;
    if (!room || !player) return;
    player.x = safeNumber(payload.x, player.x, -WORLD_BOUND, WORLD_BOUND);
    player.y = safeNumber(payload.y, player.y, 0, 8);
    player.z = safeNumber(payload.z, player.z, -WORLD_BOUND, WORLD_BOUND);
    player.yaw = safeNumber(payload.yaw, player.yaw, -Math.PI * 2, Math.PI * 2);
    socket.to(room).volatile.emit('player:moved', player);
  });

  socket.on('disconnecting', () => leaveRoom(socket));
});

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Lớp học realtime đang chạy tại http://localhost:${PORT}`);
});
