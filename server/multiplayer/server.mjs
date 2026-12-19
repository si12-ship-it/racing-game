import http from 'node:http'
import { randomBytes, randomInt, randomUUID } from 'node:crypto'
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
const MODES = new Set(['normal', 'random', 'team'])
const RANDOM_CHARACTERS = ['bunny', 'dog', 'cat', 'frog', 'hamster', 'pig']
const RANDOM_KARTS = ['default', 'cake', 'sleigh', 'acorn', 'cloudjet', 'crown', 'bubblecar']
const RANDOM_ACCESSORIES = ['none', 'tiara', 'flower', 'santa', 'propeller', 'wings', 'halo', 'ribbon', 'starclip', 'bearcap', 'backpack']
const ITEM_KINDS = new Set(['shield', 'pepper', 'taffy', 'bee', 'star', 'lightning', 'magnet', 'rocket', 'shockwave', 'triple', 'frost', 'swarm'])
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
    team: Number.isInteger(player.team) ? player.team : null,
  }
}
// 팀 매치: 접속 중인 플레이어를 자리 번호 순서대로 2명씩 묶는다. 로비에서만 다시 계산하고, 출발 후에는 고정한다.
function refreshTeams(room) {
  if (room.phase !== 'lobby') return
  syncBots(room)
  const ordered = [...[...room.players.values()].filter(isConnected), ...room.bots].sort((a, b) => a.seat - b.seat)
  for (const player of room.players.values()) player.team = null
  for (const bot of room.bots) bot.team = null
  if (room.mode !== 'team') return
  ordered.forEach((player, index) => { player.team = index >> 1 })
}
// AI 레이서: 방장 클라이언트가 직접 주행시키고, 서버는 자리·팀·위치·순위만 관리해 다른 참가자에게 전달한다.
function maxAi(room) { return Math.max(0, MAX_PLAYERS - room.players.size) }
function syncBots(room) {
  if (room.phase !== 'lobby') return
  const count = Math.min(room.aiCount, maxAi(room))
  room.aiCount = count
  while (room.bots.length > count) room.bots.pop()
  while (room.bots.length < count) {
    const n = room.bots.length
    room.bots.push({
      id: `ai-${n}`, name: `AI ${n + 1}`, character: pick(RANDOM_CHARACTERS), kart: pick(RANDOM_KARTS), accessory: 'none',
      seat: 0, progress: 0, finishedAt: null, finishPlace: null, team: null, pose: { x: 0, z: 0, vx: 0, vz: 0, heading: 0, seq: 0 },
    })
  }
  const used = new Set([...room.players.values()].map(p => p.seat))
  let seat = 0
  for (const bot of room.bots) { while (used.has(seat)) seat += 1; bot.seat = seat; used.add(seat) }
}
function publicBot(bot) {
  return {
    id: bot.id, seat: bot.seat, name: bot.name, character: bot.character, kart: bot.kart, accessory: bot.accessory,
    connected: true, ai: true, pose: bot.pose, progress: bot.progress, finishedAt: bot.finishedAt, finishPlace: bot.finishPlace,
    mapVote: null, team: Number.isInteger(bot.team) ? bot.team : null,
  }
}
function finishedCount(room) {
  return [...room.players.values(), ...room.bots].filter(member => member.finishedAt).length
}
function publicRoom(room) {
  refreshTeams(room)
  return {
    code: room.code, hostId: room.hostId, phase: room.phase, phaseEndsAt: room.phaseEndsAt,
    createdAt: room.createdAt, players: [...room.players.values()].map(publicPlayer),
    maps: MAPS, ...mapVotes(room), selectedMap: room.selectedMap, mode: room.mode,
    aiCount: room.bots.length, maxPlayers: MAX_PLAYERS, bots: room.bots.map(publicBot),
  }
}
// 한 판이 끝난 방을 대기실로 되돌린다: 방 코드·참가자·모드·AI 수는 그대로, 투표·기록·랜덤 모드로 바뀐 겉모습만 초기화
function resetRoom(room) {
  room.phase = 'lobby'; room.phaseEndsAt = 0; room.selectedMap = null; room.lastActivity = Date.now()
  for (const member of room.players.values()) {
    member.progress = 0; member.finishedAt = null; member.finishPlace = null; member.mapVote = null; member.retired = false
    Object.assign(member, member.baseLook)
  }
  for (const bot of room.bots) { bot.progress = 0; bot.finishedAt = null; bot.finishPlace = null }
  refreshTeams(room)
}
function sendRoom(room) { broadcast(room, { type: 'room.snapshot', room: publicRoom(room) }) }
function leaveSocket(player) {
  if (player.socket) { try { player.socket.close(1000, '다른 연결로 교체되었습니다') } catch {} player.socket = null }
  player.disconnectedAt = Date.now()
}
function createRoom() {
  const room = { code: roomCode(), hostId: null, phase: 'lobby', phaseEndsAt: 0, selectedMap: null, mode: 'normal', createdAt: Date.now(), lastActivity: Date.now(), players: new Map(), aiCount: 0, bots: [] }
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
    baseLook: { character: cleanCharacter(data.character), kart: cleanCosmetic(data.kart, 'default'), accessory: cleanCosmetic(data.accessory, 'none') }, retired: false,
    socket, resumeToken: token(), disconnectedAt: 0, lastSeen: Date.now(), lastPoseAt: 0,
    pose: { x: 0, z: 0, vx: 0, vz: 0, heading: 0, seq: 0 }, progress: 0, finishedAt: null, finishPlace: null, mapVote: null, team: null,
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
function pick(list) { return list[randomInt(list.length)] }
function startRoom(room, player) {
  if (room.hostId !== player.id) return sendError(player.socket, 'NOT_HOST', '방장만 게임을 시작할 수 있습니다')
  if (room.phase !== 'lobby') return sendError(player.socket, 'BAD_PHASE', '이미 시작된 방입니다')
  const connected = [...room.players.values()].filter(isConnected)
  const randomMode = room.mode === 'random'
  if (!connected.length || (!randomMode && connected.some(member => !MAP_IDS.has(member.mapVote)))) return sendError(player.socket, 'VOTES_REQUIRED', '접속 중인 모든 플레이어가 맵에 투표해야 시작할 수 있습니다')
  syncBots(room)
  const racerTotal = connected.length + room.bots.length
  if (room.mode === 'team' && (racerTotal < 2 || racerTotal % 2 !== 0)) return sendError(player.socket, 'TEAM_SIZE', '팀 매치는 2명씩 팀을 이루기 때문에 사람과 AI를 합쳐 짝수 인원(2·4·6명)이 필요해요')
  if (randomMode) {
    // 랜덤 모드: 맵과 캐릭터·카트·장식을 서버가 정해서 모두 같은 결과를 보게 한다
    room.selectedMap = pick(MAPS).id
    for (const member of connected) {
      member.character = pick(RANDOM_CHARACTERS)
      member.kart = pick(RANDOM_KARTS)
      member.accessory = pick(RANDOM_ACCESSORIES)
    }
    for (const bot of room.bots) {
      bot.character = pick(RANDOM_CHARACTERS)
      bot.kart = pick(RANDOM_KARTS)
      bot.accessory = pick(RANDOM_ACCESSORIES)
    }
  } else {
    const { voteCounts } = mapVotes(room)
    const highest = Math.max(...Object.values(voteCounts))
    const tied = MAPS.filter(map => voteCounts[map.id] === highest)
    room.selectedMap = tied[randomInt(tied.length)].id
  }
  refreshTeams(room)
  for (const bot of room.bots) { bot.progress = 0; bot.finishedAt = null; bot.finishPlace = null }
  room.phase = 'countdown'
  room.phaseEndsAt = Date.now() + 4_000
  room.lastActivity = Date.now()
  // 스냅샷(캐릭터·팀 정보 포함)을 먼저 보내야 클라이언트가 카운트다운 시작 시점에 최신 정보를 가지고 있다
  sendRoom(room)
  broadcast(room, { type: 'race.countdown', mapId: room.selectedMap, startsAt: room.phaseEndsAt, durationMs: 4_000 })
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
      syncBots(room)
    }
    json(socket, { type: 'welcome', protocol: PROTOCOL, playerId: player.id, roomCode: room.code, seat: player.seat, resumeToken: player.resumeToken, rules: { maxPlayers: MAX_PLAYERS, snapshotHz: 10, reconnectGraceMs: RECONNECT_GRACE_MS } })
    sendRoom(room); return
  }
  const room = socket.room; const player = room && findBySocket(room, socket)
  if (!room || !player || !isConnected(player)) return sendError(socket, 'NOT_JOINED', '먼저 방에 참가해 주세요')
  player.lastSeen = Date.now(); room.lastActivity = Date.now()
  if (type === 'room.start') return startRoom(room, player)
  if (type === 'room.mode') {
    if (room.hostId !== player.id) return sendError(socket, 'NOT_HOST', '방장만 게임 모드를 바꿀 수 있습니다')
    if (room.phase !== 'lobby') return sendError(socket, 'BAD_PHASE', '게임이 시작된 뒤에는 모드를 바꿀 수 없습니다')
    if (!MODES.has(message.mode)) return sendError(socket, 'INVALID_MODE', '올바른 게임 모드를 선택해 주세요')
    room.mode = message.mode
    sendRoom(room); return
  }
  if (type === 'room.rematch') {
    // 결과 화면에서 '한 판 더/다시 시작'을 누르면 같은 방의 대기실로 돌아온다 (방 코드를 다시 입력할 필요 없음)
    if (room.phase === 'finished') resetRoom(room)
    return sendRoom(room)
  }
  if (type === 'race.retire') {
    // 경기 도중 '다시 시작'을 누른 참가자는 이번 판을 포기한 것으로 보고, 남은 사람이 끝나면 경기를 마친다
    if (room.phase === 'racing' || room.phase === 'countdown') player.retired = true
    return
  }
  if (type === 'room.ai') {
    if (room.hostId !== player.id) return sendError(socket, 'NOT_HOST', '방장만 AI 레이서 수를 바꿀 수 있습니다')
    if (room.phase !== 'lobby') return sendError(socket, 'BAD_PHASE', '게임이 시작된 뒤에는 AI 수를 바꿀 수 없습니다')
    room.aiCount = clampInt(message.count, 0, 0, maxAi(room))
    syncBots(room)
    sendRoom(room); return
  }
  if (type === 'ai.state') {
    // 방장의 화면에서 주행하는 AI의 위치·진행도를 받아 다른 참가자에게 전달한다
    if (room.hostId !== player.id || (room.phase !== 'racing' && room.phase !== 'countdown') || !Array.isArray(message.bots)) return
    const now = Date.now()
    for (const entry of message.bots.slice(0, 8)) {
      const bot = room.bots.find(b => b.id === entry?.id)
      if (!bot) continue
      const pose = { x: clamp(entry.x, -2000, 2000), z: clamp(entry.z, -2000, 2000), vx: clamp(entry.vx, -80, 80), vz: clamp(entry.vz, -80, 80), heading: clamp(entry.heading, -Math.PI * 4, Math.PI * 4), seq: bot.pose.seq + 1 }
      bot.pose = pose
      broadcast(room, { type: 'player.pose', playerId: bot.id, pose, serverTime: now }, socket)
      if (room.phase !== 'racing') continue
      const progress = clamp(entry.progress, 0, 1)
      if (progress + 0.02 < bot.progress) continue
      bot.progress = Math.max(bot.progress, progress)
      if (bot.progress >= 1 && !bot.finishedAt) { bot.finishedAt = now; bot.finishPlace = finishedCount(room); broadcast(room, { type: 'race.finished', playerId: bot.id, finishedAt: bot.finishedAt, finishPlace: bot.finishPlace }) }
    }
    return
  }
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
    if (player.progress >= 1 && !player.finishedAt) { player.finishedAt = Date.now(); player.finishPlace = finishedCount(room); broadcast(room, { type: 'race.finished', playerId: player.id, finishedAt: player.finishedAt, finishPlace: player.finishPlace }) }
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
    else if (room.phase === 'racing' && (now >= room.phaseEndsAt || [...room.players.values()].filter(p => p.socket && !p.retired).every(p => p.finishedAt))) { room.phase = 'finished'; room.phaseEndsAt = now; broadcast(room, { type: 'race.results', players: [...room.players.values(), ...room.bots].sort((a, b) => (a.finishPlace ?? Infinity) - (b.finishPlace ?? Infinity) || (b.progress - a.progress) || ((a.finishedAt || Infinity) - (b.finishedAt || Infinity))).map(member => member.ai || String(member.id).startsWith('ai-') ? publicBot(member) : publicPlayer(member)) }); sendRoom(room) }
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
    const etag = details ? `W/"${details.size}-${Math.floor(details.mtimeMs)}"` : null
    if (etag && req.headers['if-none-match'] === etag) { res.writeHead(304, { etag, 'cache-control': cacheControlFor(filePath) }); return res.end() }
    const body = await readFile(filePath)
    const contentType = CONTENT_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream'
    res.writeHead(200, { 'content-type': contentType, 'cache-control': cacheControlFor(filePath), ...(etag ? { etag } : {}) })
    return res.end(req.method === 'HEAD' ? undefined : body)
  } catch { res.writeHead(500); return res.end('게임 파일을 불러올 수 없습니다') }
}
const httpServer = http.createServer(async (req, res) => {
  const pathname = req.url?.split('?')[0]
  if (req.method === 'GET' && pathname === '/health') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ ok: true, protocol: PROTOCOL, rooms: rooms.size })) }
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
httpServer.listen(PORT, HOST, () => console.log(`Monggle Rally multiplayer server listening on ${HOST}:${PORT}`))
function shutdown() { clearInterval(heartbeat); clearInterval(ticker); for (const socket of wss.clients) socket.close(1001, '서버가 종료됩니다'); httpServer.close(() => process.exit(0)) }
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, shutdown)
