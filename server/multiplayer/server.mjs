import http from 'node:http'
import { createHash, randomBytes, randomInt, randomUUID } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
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
const PROTOCOL = 'monggle-rally.v1'
const MAPS = [
  { id: 'candy', name: '사탕마을' },
  { id: 'christmas', name: '크리스마스 마을' },
  { id: 'autumn', name: '가을마을' },
  { id: 'cloud', name: '구름마을' },
]
const MAP_IDS = new Set(MAPS.map(map => map.id))
const ITEM_KINDS = new Set(['shield', 'pepper', 'taffy', 'bee', 'star', 'lightning', 'magnet', 'rocket', 'shockwave', 'triple', 'frost', 'swarm'])
const PROJECT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const STATIC_ROOT = path.join(PROJECT_ROOT, 'dist')
function computeBuildId() {
  const hash = createHash('sha256')
  try {
    const files = readdirSync(STATIC_ROOT, { recursive: true }).map(String).filter(f => /\.(js|css|html|json)$/.test(f)).sort()
    for (const file of files) { hash.update(file); hash.update(readFileSync(path.join(STATIC_ROOT, file))) }
  } catch { hash.update(String(Date.now())) }
  return hash.digest('hex').slice(0, 12)
}
const BUILD_ID = computeBuildId()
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
function cleanCosmetic(value, fallback) { return /^[a-z0-9_-]{2,20}$/.test(String(value || '')) ? value : fallback }
function json(ws, value) { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(value)) }
function safeParse(raw) {
  if (typeof raw !== 'string' || raw.length > 16_384) return null
  try { return JSON.parse(raw) } catch { return null }
}
function sendError(ws, code, message) { json(ws, { type: 'error', code, message }) }
function broadcast(room, value, except = null) {
  for (const player of room.players.values()) if (player.socket && player.socket !== except) json(player.socket, value)
}
function isConnected(player) { return player.socket?.readyState === WebSocket.OPEN }
function ensureHost(room) {
  if (!isConnected(room.players.get(room.hostId) || {})) room.hostId = [...room.players.values()].find(isConnected)?.id || null
}
function mapVotes(room) {
  const votes = {}
  const voteCounts = Object.fromEntries(MAPS.map(map => [map.id, 0]))
  for (const player of room.players.values()) {
    if (!isConnected(player) || !MAP_IDS.has(player.mapVote)) continue
    votes[player.id] = player.mapVote
    voteCounts[player.mapVote] += 1
  }
  return { votes, voteCounts }
}
function publicPlayer(player) {
  return {
    id: player.id, seat: player.seat, name: player.name, character: player.character,
    kart: player.kart, accessory: player.accessory,
    connected: isConnected(player), pose: player.pose, progress: player.progress,
    finishedAt: player.finishedAt, finishPlace: player.finishPlace, mapVote: player.mapVote,
  }
}
function publicRoom(room) {
  return {
    code: room.code, hostId: room.hostId, phase: room.phase, phaseEndsAt: room.phaseEndsAt,
    createdAt: room.createdAt, players: [...room.players.values()].map(publicPlayer),
    maps: MAPS, ...mapVotes(room), selectedMap: room.selectedMap,
  }
}
function sendRoom(room) { broadcast(room, { type: 'room.snapshot', room: publicRoom(room) }) }
function leaveSocket(player) {
  if (player.socket) { try { player.socket.close(1000, '다른 연결로 교체되었습니다') } catch {} player.socket = null }
  player.disconnectedAt = Date.now()
}
function createRoom() {
  const room = { code: roomCode(), hostId: null, phase: 'lobby', phaseEndsAt: 0, selectedMap: null, createdAt: Date.now(), lastActivity: Date.now(), players: new Map() }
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
    kart: cleanCosmetic(data.kart, 'default'), accessory: cleanCosmetic(data.accessory, 'none'),
    socket, resumeToken: token(), disconnectedAt: 0, lastSeen: Date.now(), lastPoseAt: 0,
    pose: { x: 0, z: 0, vx: 0, vz: 0, heading: 0, seq: 0 }, progress: 0, finishedAt: null, finishPlace: null, mapVote: null,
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
  ensureHost(room)
}
function startRoom(room, player) {
  if (room.hostId !== player.id) return sendError(player.socket, 'NOT_HOST', '방장만 게임을 시작할 수 있습니다')
  if (room.phase !== 'lobby') return sendError(player.socket, 'BAD_PHASE', '이미 시작된 방입니다')
  const connected = [...room.players.values()].filter(isConnected)
  if (!connected.length || connected.some(member => !MAP_IDS.has(member.mapVote))) return sendError(player.socket, 'VOTES_REQUIRED', '접속 중인 모든 플레이어가 맵에 투표해야 시작할 수 있습니다')
  const { voteCounts } = mapVotes(room)
  const highest = Math.max(...Object.values(voteCounts))
  const tied = MAPS.filter(map => voteCounts[map.id] === highest)
  room.selectedMap = tied[randomInt(tied.length)].id
  room.phase = 'countdown'
  room.phaseEndsAt = Date.now() + 4_000
  room.lastActivity = Date.now()
  broadcast(room, { type: 'race.countdown', mapId: room.selectedMap, startsAt: room.phaseEndsAt, durationMs: 4_000 })
  sendRoom(room)
}
function handleMessage(socket, message) {
  const type = message?.type
  if (type === 'room.create') {
    if (socket.room) return sendError(socket, 'ALREADY_JOINED', '이미 방에 참가한 연결입니다')
    const room = createRoom(); const player = addPlayer(room, message, socket); attach(room, player, socket)
    return json(socket, { type: 'welcome', protocol: PROTOCOL, playerId: player.id, roomCode: room.code, seat: player.seat, resumeToken: player.resumeToken, rules: { maxPlayers: MAX_PLAYERS, snapshotHz: 10, reconnectGraceMs: RECONNECT_GRACE_MS } }) || sendRoom(room)
  }
  if (type === 'room.join') {
    if (socket.room) return sendError(socket, 'ALREADY_JOINED', '이미 방에 참가한 연결입니다')
    const room = rooms.get(String(message.roomCode || '').toUpperCase())
    if (!room) return sendError(socket, 'ROOM_NOT_FOUND', '방을 찾을 수 없거나 유효 기간이 지났습니다')
    let player = message.resumeToken && [...room.players.values()].find(p => p.resumeToken === message.resumeToken)
    if (player) attach(room, player, socket)
    else {
      if (room.phase !== 'lobby') return sendError(socket, 'RACE_STARTED', '새 플레이어는 게임이 시작되기 전에만 참가할 수 있습니다')
      if (room.players.size >= MAX_PLAYERS) return sendError(socket, 'ROOM_FULL', '방이 가득 찼습니다')
      player = addPlayer(room, message, socket); attach(room, player, socket)
    }
    json(socket, { type: 'welcome', protocol: PROTOCOL, playerId: player.id, roomCode: room.code, seat: player.seat, resumeToken: player.resumeToken, rules: { maxPlayers: MAX_PLAYERS, snapshotHz: 10, reconnectGraceMs: RECONNECT_GRACE_MS } })
    sendRoom(room); return
  }
  const room = socket.room; const player = room && findBySocket(room, socket)
  if (!room || !player || !isConnected(player)) return sendError(socket, 'NOT_JOINED', '먼저 방에 참가해 주세요')
  player.lastSeen = Date.now(); room.lastActivity = Date.now()
  if (type === 'room.start') return startRoom(room, player)
  if (type === 'room.vote') {
    if (room.phase !== 'lobby') return sendError(socket, 'BAD_PHASE', '게임이 시작된 뒤에는 투표할 수 없습니다')
    if (!MAP_IDS.has(message.mapId)) return sendError(socket, 'INVALID_MAP', '올바른 맵을 선택해 주세요')
    player.mapVote = message.mapId
    sendRoom(room); return
  }
  if (type === 'player.input') {
    player.input = { throttle: clamp(message.throttle, -1, 1), steer: clamp(message.steer, -1, 1), brake: Boolean(message.brake), drift: Boolean(message.drift), item: Boolean(message.item) }
    return
  }
  if (type === 'player.pose') {
    const seq = clampInt(message.seq, -1, 0, 2_147_483_647)
    if (seq <= player.pose.seq) return
    const now = Date.now()
    const pose = { x: clamp(message.x, -2000, 2000), z: clamp(message.z, -2000, 2000), vx: clamp(message.vx, -80, 80), vz: clamp(message.vz, -80, 80), heading: clamp(message.heading, -Math.PI * 4, Math.PI * 4), seq }
    // 리스폰/점프대 등 순간이동도 정상 상황이므로 거부하지 않는다 (거부하면 상대 화면에서 차가 멈췄다가 튀어 끊겨 보임)
    player.pose = pose; player.lastPoseAt = now
    return broadcast(room, { type: 'player.pose', playerId: player.id, pose, serverTime: now }, socket)
  }
  if (type === 'player.progress') {
    if (room.phase !== 'racing') return
    const progress = clamp(message.progress, 0, 1)
    if (progress + 0.02 < player.progress) return
    player.progress = Math.max(player.progress, progress)
    if (player.progress >= 1 && !player.finishedAt) { player.finishedAt = Date.now(); player.finishPlace = [...room.players.values()].filter(member => member.finishedAt).length; broadcast(room, { type: 'race.finished', playerId: player.id, finishedAt: player.finishedAt, finishPlace: player.finishPlace }) }
    return
  }
  if (type === 'item.use') {
    if (room.phase !== 'racing' || !ITEM_KINDS.has(message.kind)) return
    const targets = (Array.isArray(message.targets) ? message.targets : []).filter(id => typeof id === 'string' && id !== player.id && room.players.has(id)).slice(0, 8)
    return broadcast(room, { type: 'item.use', playerId: player.id, kind: message.kind, targets, serverTime: Date.now() }, socket)
  }
  if (type === 'room.state') return json(socket, { type: 'room.snapshot', room: publicRoom(room) })
  sendError(socket, 'UNKNOWN_MESSAGE', '알 수 없는 메시지 유형입니다')
}
function onDisconnect(socket) {
  const room = socket.room; const player = room && findBySocket(room, socket)
  if (!room || !player) return
  player.socket = null; player.disconnectedAt = Date.now(); room.lastActivity = Date.now()
  ensureHost(room); sendRoom(room)
}
function tick() {
  const now = Date.now()
  for (const room of rooms.values()) {
    for (const [id, player] of room.players) if (!player.socket && player.disconnectedAt && now - player.disconnectedAt > RECONNECT_GRACE_MS) room.players.delete(id)
    ensureHost(room)
    if (room.phase === 'countdown' && now >= room.phaseEndsAt) { room.phase = 'racing'; room.phaseEndsAt = now + RACE_LIMIT_MS; broadcast(room, { type: 'race.start', startedAt: now, endsAt: room.phaseEndsAt }); sendRoom(room) }
    else if (room.phase === 'racing' && (now >= room.phaseEndsAt || [...room.players.values()].filter(p => p.finishedAt).length === [...room.players.values()].filter(p => p.socket).length)) { room.phase = 'finished'; room.phaseEndsAt = now; broadcast(room, { type: 'race.results', players: [...room.players.values()].sort((a, b) => (a.finishPlace ?? Infinity) - (b.finishPlace ?? Infinity) || (b.progress - a.progress) || ((a.finishedAt || Infinity) - (b.finishedAt || Infinity))).map(publicPlayer) }); sendRoom(room) }
    // 레이스 중에는 위치가 player.pose 메시지로 따로 전달되므로 전체 스냅샷은 2Hz로 줄이고, 직렬화는 한 번만 한다
    const snapshotEvery = room.phase === 'racing' ? 500 : 100
    if (now - (room.lastSnapshotAt || 0) >= snapshotEvery) {
      room.lastSnapshotAt = now
      const payload = JSON.stringify({ type: 'room.snapshot', room: publicRoom(room), serverTime: now })
      for (const player of room.players.values()) if (player.socket && player.socket.readyState === WebSocket.OPEN) player.socket.send(payload)
    }
    if (!room.players.size || now - room.lastActivity > ROOM_TTL_MS) rooms.delete(room.code)
  }
}
function cacheControlFor(file) {
  const base = path.basename(file)
  if (/\.html$/.test(base)) return 'no-store'
  if (/-[A-Za-z0-9_-]{8}\.(js|css|png)$/.test(base)) return 'public, max-age=31536000, immutable'
  if (/\.(js|css|html|json)$/.test(base)) return 'no-cache'
  return 'public, max-age=86400'
}
async function serveGame(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end() }
  let pathname
  try { pathname = decodeURIComponent(new URL(req.url || '/', 'http://localhost').pathname) } catch { res.writeHead(400); return res.end('잘못된 요청입니다') }
  const requested = pathname === '/' ? 'index.html' : pathname.slice(1)
  const candidate = path.resolve(STATIC_ROOT, requested)
  if (candidate !== STATIC_ROOT && !candidate.startsWith(`${STATIC_ROOT}${path.sep}`)) { res.writeHead(400); return res.end('잘못된 요청입니다') }
  let filePath = candidate
  let details = null
  try {
    details = await stat(filePath)
    if (!details.isFile()) throw new Error('not a file')
  } catch {
    if (path.extname(requested)) { res.writeHead(404); return res.end('파일을 찾을 수 없습니다') }
    filePath = path.join(STATIC_ROOT, 'index.html')
    details = await stat(filePath).catch(() => null)
  }
  try {
    const isIndex = path.basename(filePath) === 'index.html'
    const etag = details && !isIndex ? `W/"${details.size}-${Math.floor(details.mtimeMs)}"` : null
    if (etag && req.headers['if-none-match'] === etag) { res.writeHead(304, { etag, 'cache-control': cacheControlFor(filePath) }); return res.end() }
    let body = await readFile(filePath)
    if (isIndex) body = Buffer.from(body.toString('utf8').replace('<head>', `<head>\n    <script>window.__BUILD__=${JSON.stringify(BUILD_ID)}</script>`))
    const contentType = CONTENT_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
    res.writeHead(200, { 'content-type': contentType, 'cache-control': cacheControlFor(filePath), ...(etag ? { etag } : {}) })
    return res.end(req.method === 'HEAD' ? undefined : body)
  } catch { res.writeHead(500); return res.end('게임 파일을 불러올 수 없습니다') }
}
const httpServer = http.createServer(async (req, res) => {
  const pathname = req.url?.split('?')[0]
  if (req.method === 'GET' && pathname === '/version.json') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(JSON.stringify({ build: BUILD_ID, protocol: PROTOCOL })) }
  if (req.method === 'GET' && pathname === '/health') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: true, protocol: PROTOCOL, build: BUILD_ID, rooms: rooms.size })) }
  return serveGame(req, res)
})
const wss = new WebSocketServer({ noServer: true, maxPayload: 16_384, perMessageDeflate: false })
httpServer.on('upgrade', (req, socket, head) => {
  const origin = req.headers.origin
  if (ALLOWED_ORIGINS.size && (!origin || !ALLOWED_ORIGINS.has(origin))) { socket.write('HTTP/1.1 403 Forbidden\r\n\r\n'); return socket.destroy() }
  if (new URL(req.url || '/', 'http://localhost').pathname !== '/ws') { socket.destroy(); return }
  wss.handleUpgrade(req, socket, head, ws => wss.emit('connection', ws, req))
})
wss.on('connection', socket => {
  socket.isAlive = true; socket.on('pong', () => { socket.isAlive = true })
  socket.on('message', raw => { const message = safeParse(raw.toString()); if (!message) return sendError(socket, 'BAD_MESSAGE', 'JSON 메시지 형식이 올바르지 않거나 크기가 너무 큽니다'); try { handleMessage(socket, message) } catch { sendError(socket, 'SERVER_ERROR', '메시지를 처리할 수 없습니다') } })
  socket.on('close', () => onDisconnect(socket)); socket.on('error', () => onDisconnect(socket))
})
const heartbeat = setInterval(() => { for (const socket of wss.clients) { if (!socket.isAlive) { socket.terminate(); continue } socket.isAlive = false; socket.ping() } }, 15_000)
const ticker = setInterval(tick, 100)
httpServer.listen(PORT, HOST, () => console.log(`Monggle Rally multiplayer server listening on ${HOST}:${PORT} (build ${BUILD_ID})`))
function shutdown() { clearInterval(heartbeat); clearInterval(ticker); for (const socket of wss.clients) socket.close(1001, '서버가 종료됩니다'); httpServer.close(() => process.exit(0)) }
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, shutdown)
