import http from 'node:http'
import { randomBytes, randomUUID } from 'node:crypto'
import { readFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocketServer, WebSocket } from 'ws'

const PORT = Number(process.env.PORT || 8787)
const HOST = process.env.HOST || '0.0.0.0'
const MAX_PLAYERS = clampInt(process.env.MAX_PLAYERS, 6, 2, 8)
const ROOM_TTL_MS = clampInt(process.env.ROOM_TTL_MS, 30 * 60_000, 60_000, 24 * 60 * 60_000)
const RECONNECT_GRACE_MS = clampInt(process.env.RECONNECT_GRACE_MS, 60_000, 10_000, 10 * 60_000)
const RACE_LIMIT_MS = clampInt(process.env.RACE_LIMIT_MS, 3 * 60_000, 30_000, 20 * 60_000)
const ALLOWED_ORIGINS = new Set((process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean))
const PROTOCOL = 'neon-nibble-rally.v1'
const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const STATIC_ROOT = path.join(PROJECT_ROOT, 'dist')
const CONTENT_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}
const rooms = new Map()

function clampInt(value, fallback, min, max) {
  const n = Number(value)
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.floor(n))) : fallback
}
function finite(value, fallback = 0) { return typeof value === 'number' && Number.isFinite(value) ? value : fallback }
function clamp(value, min, max) { return Math.min(max, Math.max(min, finite(value))) }
function roomCode() {
  let code
  do {
    code = randomBytes(3).toString('hex').toUpperCase()
  } while (rooms.has(code))
  return code
}
function token() { return randomBytes(24).toString('base64url') }
function cleanName(value) { return String(value || 'PLAYER').replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 16) || 'PLAYER' }
function cleanCharacter(value) { return /^[a-z]{2,16}$/.test(String(value || '')) ? value : 'hamster' }
function json(ws, value) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(value)) }
function safeParse(raw) {
  if (typeof raw !== 'string' || raw.length > 16_384) return null
  try { return JSON.parse(raw) } catch { return null }
}
function sendError(ws, code, message) { json(ws, { type: 'error', code, message }) }
function broadcast(room, value, except = null) {
  for (const player of room.players.values()) if (player.socket && player.socket !== except) json(player.socket, value)
}
function publicPlayer(player) {
  return {
    id: player.id, seat: player.seat, name: player.name, character: player.character,
    connected: Boolean(player.socket), pose: player.pose, progress: player.progress,
    finishedAt: player.finishedAt,
  }
}
function publicRoom(room) {
  return {
    code: room.code, hostId: room.hostId, phase: room.phase, phaseEndsAt: room.phaseEndsAt,
    createdAt: room.createdAt, players: [...room.players.values()].map(publicPlayer),
  }
}
function sendRoom(room) { broadcast(room, { type: 'room.snapshot', room: publicRoom(room) }) }
function leaveSocket(player) {
  if (player.socket) { try { player.socket.close(1000, 'replaced') } catch {} player.socket = null }
  player.disconnectedAt = Date.now()
}
function createRoom() {
  const room = { code: roomCode(), hostId: null, phase: 'lobby', phaseEndsAt: 0, createdAt: Date.now(), lastActivity: Date.now(), players: new Map() }
  rooms.set(room.code, room)
  return room
}
function addPlayer(room, data, socket) {
  const seat = [...room.players.values()].findIndex(p => !p)
  const used = new Set([...room.players.values()].map(p => p.seat))
  let chosen = 0
  while (used.has(chosen)) chosen += 1
  const player = {
    id: randomUUID(), seat: chosen, name: cleanName(data.name), character: cleanCharacter(data.character),
    socket, resumeToken: token(), disconnectedAt: 0, lastSeen: Date.now(), lastPoseAt: 0,
    pose: { x: 0, z: 0, vx: 0, vz: 0, heading: 0, seq: 0 }, progress: 0, finishedAt: null,
    input: { throttle: 0, steer: 0, brake: false, drift: false, item: false },
  }
  room.players.set(player.id, player)
  if (!room.hostId) room.hostId = player.id
  room.lastActivity = Date.now()
  return player
}
function findBySocket(room, socket) { return [...room.players.values()].find(p => p.socket === socket) }
function attach(room, player, socket) {
  if (player.socket && player.socket !== socket) leaveSocket(player)
  player.socket = socket
  player.disconnectedAt = 0
  player.lastSeen = Date.now()
  socket.player = player
  socket.room = room
}
function startRoom(room, player) {
  if (room.hostId !== player.id) return sendError(player.socket, 'NOT_HOST', 'Only the host can start the room')
  if (room.phase !== 'lobby') return sendError(player.socket, 'BAD_PHASE', 'The room has already started')
  room.phase = 'countdown'
  room.phaseEndsAt = Date.now() + 4_000
  room.lastActivity = Date.now()
  broadcast(room, { type: 'race.countdown', startsAt: room.phaseEndsAt, durationMs: 4_000 })
  sendRoom(room)
}
function handleMessage(socket, message) {
  const type = message?.type
  if (type === 'room.create') {
    if (socket.room) return sendError(socket, 'ALREADY_JOINED', 'This connection is already in a room')
    const room = createRoom(); const player = addPlayer(room, message, socket); attach(room, player, socket)
    return json(socket, { type: 'welcome', protocol: PROTOCOL, playerId: player.id, roomCode: room.code, seat: player.seat, resumeToken: player.resumeToken, rules: { maxPlayers: MAX_PLAYERS, snapshotHz: 10, reconnectGraceMs: RECONNECT_GRACE_MS } }) || sendRoom(room)
  }
  if (type === 'room.join') {
    if (socket.room) return sendError(socket, 'ALREADY_JOINED', 'This connection is already in a room')
    const room = rooms.get(String(message.roomCode || '').toUpperCase())
    if (!room) return sendError(socket, 'ROOM_NOT_FOUND', 'Room not found or expired')
    let player = message.resumeToken && [...room.players.values()].find(p => p.resumeToken === message.resumeToken)
    if (player) attach(room, player, socket)
    else {
      if (room.phase !== 'lobby') return sendError(socket, 'RACE_STARTED', 'New players can only join before the race starts')
      if (room.players.size >= MAX_PLAYERS) return sendError(socket, 'ROOM_FULL', 'Room is full')
      player = addPlayer(room, message, socket); attach(room, player, socket)
    }
    json(socket, { type: 'welcome', protocol: PROTOCOL, playerId: player.id, roomCode: room.code, seat: player.seat, resumeToken: player.resumeToken, rules: { maxPlayers: MAX_PLAYERS, snapshotHz: 10, reconnectGraceMs: RECONNECT_GRACE_MS } })
    sendRoom(room); return
  }
  const room = socket.room; const player = room && findBySocket(room, socket)
  if (!room || !player) return sendError(socket, 'NOT_JOINED', 'Join a room first')
  player.lastSeen = Date.now(); room.lastActivity = Date.now()
  if (type === 'room.start') return startRoom(room, player)
  if (type === 'player.input') {
    player.input = { throttle: clamp(message.throttle, -1, 1), steer: clamp(message.steer, -1, 1), brake: Boolean(message.brake), drift: Boolean(message.drift), item: Boolean(message.item) }
    return
  }
  if (type === 'player.pose') {
    const seq = clampInt(message.seq, -1, 0, 2_147_483_647)
    if (seq <= player.pose.seq) return
    const now = Date.now(); const dt = Math.max(0.016, (now - (player.lastPoseAt || now)) / 1000)
    const pose = { x: clamp(message.x, -2000, 2000), z: clamp(message.z, -2000, 2000), vx: clamp(message.vx, -80, 80), vz: clamp(message.vz, -80, 80), heading: clamp(message.heading, -Math.PI * 4, Math.PI * 4), seq }
    const jump = Math.hypot(pose.x - player.pose.x, pose.z - player.pose.z)
    if (player.lastPoseAt && jump > Math.max(30, 80 * dt)) return sendError(socket, 'POSE_REJECTED', 'Pose exceeded the movement bound')
    player.pose = pose; player.lastPoseAt = now
    return broadcast(room, { type: 'player.pose', playerId: player.id, pose }, socket)
  }
  if (type === 'player.progress') {
    if (room.phase !== 'racing') return
    const progress = clamp(message.progress, 0, 1)
    if (progress + 0.02 < player.progress) return sendError(socket, 'PROGRESS_REJECTED', 'Progress must be monotonic')
    player.progress = Math.max(player.progress, progress)
    if (player.progress >= 1 && !player.finishedAt) { player.finishedAt = Date.now(); broadcast(room, { type: 'race.finished', playerId: player.id, finishedAt: player.finishedAt }) }
    return
  }
  if (type === 'room.state') return json(socket, { type: 'room.snapshot', room: publicRoom(room) })
  sendError(socket, 'UNKNOWN_MESSAGE', 'Unknown message type')
}
function onDisconnect(socket) {
  const room = socket.room; const player = room && findBySocket(room, socket)
  if (!room || !player) return
  player.socket = null; player.disconnectedAt = Date.now(); room.lastActivity = Date.now(); sendRoom(room)
}
function tick() {
  const now = Date.now()
  for (const room of rooms.values()) {
    if (room.phase === 'countdown' && now >= room.phaseEndsAt) { room.phase = 'racing'; room.phaseEndsAt = now + RACE_LIMIT_MS; broadcast(room, { type: 'race.start', startedAt: now, endsAt: room.phaseEndsAt }); sendRoom(room) }
    else if (room.phase === 'racing' && (now >= room.phaseEndsAt || [...room.players.values()].filter(p => p.finishedAt).length === [...room.players.values()].filter(p => p.socket).length)) { room.phase = 'finished'; room.phaseEndsAt = now; broadcast(room, { type: 'race.results', players: [...room.players.values()].sort((a, b) => (b.progress - a.progress) || ((a.finishedAt || Infinity) - (b.finishedAt || Infinity))).map(publicPlayer) }); sendRoom(room) }
    for (const player of room.players.values()) if (player.socket && player.socket.readyState === WebSocket.OPEN) json(player.socket, { type: 'room.snapshot', room: publicRoom(room), serverTime: now })
    for (const [id, player] of room.players) if (!player.socket && player.disconnectedAt && now - player.disconnectedAt > RECONNECT_GRACE_MS) room.players.delete(id)
    if (!room.players.size || now - room.lastActivity > ROOM_TTL_MS) rooms.delete(room.code)
  }
}
async function serveGame(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end() }
  let pathname
  try { pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname) } catch { res.writeHead(400); return res.end('Bad request') }
  const requested = pathname === '/' ? 'index.html' : pathname.slice(1)
  const candidate = path.resolve(STATIC_ROOT, requested)
  if (candidate !== STATIC_ROOT && !candidate.startsWith(`${STATIC_ROOT}${path.sep}`)) { res.writeHead(400); return res.end('Bad request') }
  let filePath = candidate
  try {
    const details = await stat(filePath)
    if (!details.isFile()) throw new Error('not a file')
  } catch {
    if (path.extname(requested)) { res.writeHead(404); return res.end('Not found') }
    filePath = path.join(STATIC_ROOT, 'index.html')
  }
  try {
    const body = await readFile(filePath)
    const contentType = CONTENT_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
    res.writeHead(200, { 'content-type': contentType, 'cache-control': path.basename(filePath) === 'index.html' ? 'no-cache' : 'public, max-age=31536000, immutable' })
    return res.end(req.method === 'HEAD' ? undefined : body)
  } catch { res.writeHead(500); return res.end('Game files are not available') }
}
const httpServer = http.createServer(async (req, res) => {
  const pathname = req.url?.split('?')[0]
  if (req.method === 'GET' && pathname === '/health') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: true, protocol: PROTOCOL, rooms: rooms.size })) }
  return serveGame(req, res)
})
const wss = new WebSocketServer({ noServer: true, maxPayload: 16_384 })
httpServer.on('upgrade', (req, socket, head) => {
  const origin = req.headers.origin
  if (ALLOWED_ORIGINS.size && (!origin || !ALLOWED_ORIGINS.has(origin))) { socket.write('HTTP/1.1 403 Forbidden\r\n\r\n'); return socket.destroy() }
  if (new URL(req.url || '/', 'http://localhost').pathname !== '/ws') { socket.destroy(); return }
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req))
})
wss.on('connection', socket => {
  socket.isAlive = true; socket.on('pong', () => { socket.isAlive = true })
  socket.on('message', raw => { const message = safeParse(raw.toString()); if (!message) return sendError(socket, 'BAD_MESSAGE', 'Invalid or oversized JSON message'); try { handleMessage(socket, message) } catch { sendError(socket, 'SERVER_ERROR', 'Message could not be handled') } })
  socket.on('close', () => onDisconnect(socket)); socket.on('error', () => onDisconnect(socket))
})
const heartbeat = setInterval(() => { for (const socket of wss.clients) { if (!socket.isAlive) { socket.terminate(); continue } socket.isAlive = false; socket.ping() } }, 15_000)
const ticker = setInterval(tick, 100)
httpServer.listen(PORT, HOST, () => console.log(`Neon Nibble Rally multiplayer server listening on ${HOST}:${PORT}`))
function shutdown() { clearInterval(heartbeat); clearInterval(ticker); for (const socket of wss.clients) socket.close(1001, 'server shutdown'); httpServer.close(() => process.exit(0)) }
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, shutdown)
