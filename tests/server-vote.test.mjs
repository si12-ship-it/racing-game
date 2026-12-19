import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import net from 'node:net'
import path from 'node:path'
import { after, before, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import WebSocket from 'ws'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const MAP_IDS = ['candy', 'christmas', 'autumn', 'cloud']
const EMPTY_COUNTS = { candy: 0, christmas: 0, autumn: 0, cloud: 0 }
const clients = new Set()
let server
let baseUrl
let wsUrl
let output = ''

class Client {
  constructor(socket) {
    this.socket = socket
    this.messages = []
    this.waiters = new Set()
    socket.on('message', raw => {
      const message = JSON.parse(raw.toString())
      this.messages.push(message)
      for (const notify of [...this.waiters]) notify()
    })
    socket.on('error', () => {})
    clients.add(this)
  }

  waitFor(predicate, { after = 0, timeout = 3_000 } = {}) {
    return new Promise((resolve, reject) => {
      const finish = (error, value) => {
        clearTimeout(timer)
        this.waiters.delete(check)
        if (error) reject(error)
        else resolve(value)
      }
      const check = () => {
        const message = this.messages.slice(after).find(predicate)
        if (message) finish(null, message)
      }
      const timer = setTimeout(() => finish(new Error(`메시지 대기 시간 초과: ${JSON.stringify(this.messages.slice(after).slice(-3))}\n${output}`)), timeout)
      this.waiters.add(check)
      check()
    })
  }

  send(message) {
    const after = this.messages.length
    this.socket.send(JSON.stringify(message))
    return after
  }

  async state() {
    const after = this.send({ type: 'room.state' })
    return (await this.waitFor(message => message.type === 'room.snapshot', { after })).room
  }

  async error(message, code) {
    const after = this.send(message)
    const result = await this.waitFor(event => event.type === 'error', { after })
    assert.equal(result.code, code)
    assert.match(result.message, /[가-힣]/, '서버 오류 메시지는 한국어여야 합니다')
    return result
  }

  async vote(mapId, extra = {}) {
    const after = this.send({ type: 'room.vote', mapId, ...extra })
    return (await this.waitFor(message => message.type === 'room.snapshot' && message.room.votes[this.info.playerId] === mapId, { after })).room
  }

  async start() {
    const after = this.send({ type: 'room.start' })
    const countdown = await this.waitFor(message => message.type === 'race.countdown', { after })
    const { room } = await this.waitFor(message => message.type === 'room.snapshot' && message.room.phase === 'countdown', { after })
    assert.equal(countdown.durationMs, 4_000)
    assert.equal(countdown.startsAt, room.phaseEndsAt)
    assert.equal(countdown.mapId, room.selectedMap)
    assert.ok(MAP_IDS.includes(room.selectedMap))
    return { countdown, room }
  }

  async close() {
    if (this.socket.readyState === WebSocket.CLOSED) return
    const closed = once(this.socket, 'close')
    this.socket.close()
    await closed
  }
}

async function connect() {
  const socket = new WebSocket(wsUrl)
  const client = new Client(socket)
  await once(socket, 'open')
  return client
}

async function enter(message) {
  const client = await connect()
  const after = client.send(message)
  client.info = await client.waitFor(event => event.type === 'welcome', { after })
  client.initialRoom = (await client.waitFor(event => event.type === 'room.snapshot' && event.room.code === client.info.roomCode, { after })).room
  return client
}

function create(name = '방장') {
  return enter({ type: 'room.create', name, character: 'hamster' })
}

function join(host, name = '참가자', extra = {}) {
  return enter({ type: 'room.join', roomCode: host.info.roomCode, name, ...extra })
}

async function closeAll(...members) {
  await Promise.all(members.map(member => member.close()))
}

before(async () => {
  const reservation = net.createServer()
  reservation.listen(0, '127.0.0.1')
  await once(reservation, 'listening')
  const { port } = reservation.address()
  await new Promise((resolve, reject) => reservation.close(error => error ? reject(error) : resolve()))
  baseUrl = `http://127.0.0.1:${port}`
  wsUrl = `ws://127.0.0.1:${port}/ws`
  server = spawn(process.execPath, ['server/multiplayer/server.mjs'], {
    cwd: ROOT,
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), RECONNECT_GRACE_MS: '10000', ALLOWED_ORIGINS: '', MAX_PLAYERS: '6' },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  server.stdout.on('data', data => { output += data.toString() })
  server.stderr.on('data', data => { output += data.toString() })
  await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => finish(new Error(`서버 시작 시간 초과\n${output}`)), 5_000)
    const onExit = code => finish(new Error(`서버가 종료됨: ${code}\n${output}`))
    const onData = () => { if (output.includes('multiplayer server listening')) finish() }
    const finish = error => {
      clearTimeout(timeout)
      server.off('exit', onExit)
      server.stdout.off('data', onData)
      server.off('error', finish)
      if (error) reject(error)
      else resolve()
    }
    server.once('exit', onExit)
    server.once('error', finish)
    server.stdout.on('data', onData)
    onData()
  })
})

after(async () => {
  await closeAll(...clients)
  if (!server || server.exitCode !== null) return
  const stopped = once(server, 'exit')
  const killTimer = setTimeout(() => server.kill('SIGKILL'), 3_000)
  server.kill('SIGTERM')
  await stopped
  clearTimeout(killTimer)
})

test('health endpoint reports the existing protocol', async () => {
  const response = await fetch(`${baseUrl}/health`)
  assert.equal(response.status, 200)
  const health = await response.json()
  assert.equal(health.ok, true)
  assert.equal(health.protocol, 'monggle-rally.v1')
  assert.equal(typeof health.rooms, 'number')
})

test('create/join snapshots expose map choices, votes, tallies, and no selection', async () => {
  const host = await create()
  const initial = host.initialRoom
  assert.equal(initial.hostId, host.info.playerId)
  assert.equal(initial.phase, 'lobby')
  assert.equal(initial.selectedMap, null)
  assert.deepEqual(initial.maps.map(map => map.id), MAP_IDS)
  assert.ok(initial.maps.every(map => typeof map.name === 'string' && map.name.length > 0))
  assert.deepEqual(initial.votes, {})
  assert.deepEqual(initial.voteCounts, EMPTY_COUNTS)
  assert.equal(initial.players[0].mapVote, null)
  const guest = await enter({ type: 'room.join', roomCode: host.info.roomCode.toLowerCase(), name: '참가자' })
  const room = await host.state()
  assert.equal(room.players.length, 2)
  assert.equal(guest.initialRoom.hostId, host.info.playerId)
  assert.equal(guest.initialRoom.selectedMap, null)
  assert.deepEqual(guest.initialRoom.voteCounts, EMPTY_COUNTS)
  assert.notEqual(host.info.seat, guest.info.seat)
  await closeAll(host, guest)
})

test('votes can change, are broadcast, and can affect only the sender', async () => {
  const host = await create()
  const guest = await join(host)
  await host.vote('candy')
  await guest.vote('cloud')
  const after = guest.messages.length
  const room = await host.vote('christmas', { playerId: guest.info.playerId })
  assert.deepEqual(room.votes, { [host.info.playerId]: 'christmas', [guest.info.playerId]: 'cloud' })
  assert.deepEqual(room.voteCounts, { candy: 0, christmas: 1, autumn: 0, cloud: 1 })
  assert.equal(room.players.find(player => player.id === host.info.playerId).mapVote, 'christmas')
  const observed = await guest.waitFor(message => message.type === 'room.snapshot' && message.room.votes[host.info.playerId] === 'christmas', { after })
  assert.deepEqual(observed.room.voteCounts, room.voteCounts)
  await host.vote('christmas')
  assert.deepEqual((await host.state()).voteCounts, room.voteCounts, '중복 투표는 집계를 늘리지 않습니다')
  for (const mapId of ['unknown', 'CANDY', '__proto__', '', null, 1, {}]) {
    await host.error({ type: 'room.vote', mapId }, 'INVALID_MAP')
  }
  await host.error({ type: 'room.vote' }, 'INVALID_MAP')
  assert.deepEqual((await host.state()).votes, room.votes)
  assert.equal((await host.state()).selectedMap, null)
  await closeAll(host, guest)
})

test('only connected members can vote; existing errors are Korean', async () => {
  const client = await connect()
  await client.error({ type: 'room.vote', mapId: 'candy' }, 'NOT_JOINED')
  await client.error({ type: 'room.start' }, 'NOT_JOINED')
  await client.error({ type: 'room.join', roomCode: 'INVALID' }, 'ROOM_NOT_FOUND')
  let after = client.messages.length
  client.socket.send('{invalid json')
  const malformed = await client.waitFor(message => message.type === 'error', { after })
  assert.equal(malformed.code, 'BAD_MESSAGE')
  assert.match(malformed.message, /[가-힣]/)
  await client.close()
  const host = await create()
  await host.error({ type: 'room.create' }, 'ALREADY_JOINED')
  await host.error({ type: 'not.a.message' }, 'UNKNOWN_MESSAGE')
  await host.close()
})

test('host start requires all connected votes and selects the unique plurality', async () => {
  const host = await create()
  const guest = await join(host, '참가자 1')
  const third = await join(host, '참가자 2')
  const fourth = await join(host, '참가자 3')
  await guest.error({ type: 'room.start' }, 'NOT_HOST')
  await host.error({ type: 'room.start' }, 'VOTES_REQUIRED')
  assert.equal((await host.state()).phase, 'lobby')
  await host.vote('candy')
  await guest.vote('candy')
  await host.error({ type: 'room.start' }, 'VOTES_REQUIRED')
  await third.vote('cloud')
  await fourth.vote('autumn')
  const guestAfter = guest.messages.length
  const thirdAfter = third.messages.length
  const fourthAfter = fourth.messages.length
  const { countdown, room } = await host.start()
  assert.equal(room.selectedMap, 'candy')
  assert.deepEqual(room.voteCounts, { candy: 2, christmas: 0, autumn: 1, cloud: 1 })
  for (const [client, after] of [[guest, guestAfter], [third, thirdAfter], [fourth, fourthAfter]]) {
    const received = await client.waitFor(message => message.type === 'race.countdown', { after })
    assert.deepEqual(received, countdown)
  }
  await guest.error({ type: 'room.vote', mapId: 'autumn' }, 'BAD_PHASE')
  await host.error({ type: 'room.start' }, 'BAD_PHASE')
  const stable = await guest.state()
  assert.equal(stable.selectedMap, 'candy')
  assert.equal(stable.phaseEndsAt, countdown.startsAt)
  assert.deepEqual(stable.votes, room.votes)
  const outsider = await connect()
  await outsider.error({ type: 'room.join', roomCode: host.info.roomCode }, 'RACE_STARTED')
  await closeAll(host, guest, third, fourth, outsider)
})

test('a solo host may start after voting', async () => {
  const host = await create()
  await host.error({ type: 'room.start' }, 'VOTES_REQUIRED')
  await host.vote('autumn')
  const { room } = await host.start()
  assert.equal(room.players.length, 1)
  assert.equal(room.selectedMap, 'autumn')
  await host.error({ type: 'room.vote', mapId: 'cloud' }, 'BAD_PHASE')
  await host.close()
})

test('ties select only a tied map, with the same result for every client', async () => {
  // Do not require both outcomes: a cryptographically random choice may legitimately repeat.
  for (const choices of [['candy', 'christmas'], ['autumn', 'cloud'], ['candy', 'autumn', 'cloud'], MAP_IDS]) {
    const host = await create()
    const members = [host]
    for (let index = 1; index < choices.length; index += 1) members.push(await join(host, `참가자 ${index}`))
    for (let index = 0; index < members.length; index += 1) await members[index].vote(choices[index])
    const marks = members.map(member => member.messages.length)
    const { countdown, room } = await host.start()
    assert.ok(choices.includes(room.selectedMap))
    assert.equal(room.voteCounts[room.selectedMap], 1)
    for (let index = 1; index < members.length; index += 1) {
      const received = await members[index].waitFor(message => message.type === 'race.countdown', { after: marks[index] })
      assert.deepEqual(received, countdown)
    }
    await closeAll(...members)
  }
})

test('disconnect excludes votes, migrates host, retains resume votes, and preserves countdown', { timeout: 10_000 }, async () => {
  const host = await create()
  const second = await join(host, '새 방장')
  const third = await join(host, '참가자')
  await host.vote('cloud')
  await second.vote('candy')
  await host.close()
  let room = (await second.waitFor(message => message.type === 'room.snapshot' && message.room.hostId === second.info.playerId)).room
  assert.equal(room.players.find(player => player.id === host.info.playerId).connected, false)
  assert.equal(room.players.find(player => player.id === host.info.playerId).mapVote, 'cloud')
  assert.equal(room.votes[host.info.playerId], undefined)
  assert.deepEqual(room.voteCounts, { candy: 1, christmas: 0, autumn: 0, cloud: 0 })
  await second.error({ type: 'room.start' }, 'VOTES_REQUIRED')
  await third.vote('candy')
  const resumed = await join(host, '복귀', { resumeToken: host.info.resumeToken })
  assert.equal(resumed.info.playerId, host.info.playerId)
  assert.equal(resumed.info.seat, host.info.seat)
  assert.equal(resumed.initialRoom.hostId, second.info.playerId)
  assert.equal(resumed.initialRoom.votes[host.info.playerId], 'cloud')
  assert.equal(resumed.initialRoom.voteCounts.cloud, 1)
  await resumed.close()
  room = await second.state()
  assert.equal(room.voteCounts.cloud, 0)
  const { countdown } = await second.start()
  assert.equal(countdown.mapId, 'candy')
  const after = third.messages.length
  await second.close()
  room = (await third.waitFor(message => message.type === 'room.snapshot' && message.room.hostId === third.info.playerId, { after })).room
  assert.equal(room.phase, 'countdown')
  assert.equal(room.phaseEndsAt, countdown.startsAt)
  assert.equal(room.selectedMap, 'candy')
  const resumedSecond = await join(second, '복귀 방장', { resumeToken: second.info.resumeToken })
  assert.equal(resumedSecond.info.playerId, second.info.playerId)
  assert.equal(resumedSecond.initialRoom.hostId, third.info.playerId)
  assert.equal(resumedSecond.initialRoom.phaseEndsAt, countdown.startsAt)
  assert.equal(resumedSecond.initialRoom.selectedMap, 'candy')
  const started = await third.waitFor(message => message.type === 'race.start', { after, timeout: 5_500 })
  assert.ok(started.startedAt >= countdown.startsAt)
  assert.ok(started.startedAt < countdown.startsAt + 1_000)
  const racing = await third.state()
  assert.equal(racing.phase, 'racing')
  assert.equal(racing.selectedMap, 'candy')
  await third.error({ type: 'room.vote', mapId: 'cloud' }, 'BAD_PHASE')
  await closeAll(third, resumedSecond)
})

test('a newly connected player becomes host when all retained seats are offline', async () => {
  const host = await create()
  await host.vote('christmas')
  await host.close()
  const newcomer = await join(host)
  assert.equal(newcomer.initialRoom.hostId, newcomer.info.playerId)
  assert.deepEqual(newcomer.initialRoom.votes, {})
  await newcomer.vote('autumn')
  const { room } = await newcomer.start()
  assert.equal(room.selectedMap, 'autumn')
  await newcomer.close()
})

test('finish place follows the server-accepted finish order for every player', { timeout: 10_000 }, async () => {
  const host = await create('먼저 도착')
  const guest = await join(host, '나중 도착')
  await host.vote('autumn')
  await guest.vote('autumn')
  await host.start()
  const hostAfter = host.messages.length
  const guestAfter = guest.messages.length
  await host.waitFor(message => message.type === 'race.start', { after: hostAfter, timeout: 5_500 })
  await guest.waitFor(message => message.type === 'race.start', { after: guestAfter, timeout: 5_500 })

  let after = guest.send({ type: 'player.progress', progress: 1 })
  const guestFinished = await guest.waitFor(message => message.type === 'race.finished' && message.playerId === guest.info.playerId, { after })
  assert.equal(guestFinished.finishPlace, 1)

  after = host.send({ type: 'player.progress', progress: 1 })
  const hostFinished = await host.waitFor(message => message.type === 'race.finished' && message.playerId === host.info.playerId, { after })
  assert.equal(hostFinished.finishPlace, 2)

  const room = await host.state()
  assert.equal(room.players.find(player => player.id === guest.info.playerId).finishPlace, 1)
  assert.equal(room.players.find(player => player.id === host.info.playerId).finishPlace, 2)
  await closeAll(host, guest)
})

test('expired seats lose retained votes and a stale resume token creates a fresh seat', { timeout: 16_000 }, async () => {
  const host = await create()
  const guest = await join(host)
  await host.vote('cloud')
  await guest.vote('autumn')
  await host.close()
  const after = guest.messages.length
  const { room } = await guest.waitFor(message => message.type === 'room.snapshot' && !message.room.players.some(player => player.id === host.info.playerId), { after, timeout: 12_500 })
  assert.equal(room.hostId, guest.info.playerId)
  assert.equal(room.players.length, 1)
  assert.deepEqual(room.votes, { [guest.info.playerId]: 'autumn' })
  assert.deepEqual(room.voteCounts, { candy: 0, christmas: 0, autumn: 1, cloud: 0 })
  const fresh = await join(host, '새 좌석', { resumeToken: host.info.resumeToken })
  assert.notEqual(fresh.info.playerId, host.info.playerId)
  assert.equal(fresh.info.seat, host.info.seat)
  assert.equal(fresh.initialRoom.players.find(player => player.id === fresh.info.playerId).mapVote, null)
  assert.equal(fresh.initialRoom.votes[fresh.info.playerId], undefined)
  await guest.error({ type: 'room.start' }, 'VOTES_REQUIRED')
  await closeAll(guest, fresh)
})

test('rooms start in normal mode and only the host can change the game mode', async () => {
  const host = await create('방장')
  const guest = await join(host, '친구')
  assert.equal(host.initialRoom.mode, 'normal')
  await guest.error({ type: 'room.mode', mode: 'random' }, 'NOT_HOST')
  await host.error({ type: 'room.mode', mode: 'nope' }, 'INVALID_MODE')
  const after = host.send({ type: 'room.mode', mode: 'team' })
  const { room } = await host.waitFor(message => message.type === 'room.snapshot' && message.room.mode === 'team', { after })
  assert.equal(room.mode, 'team')
  await closeAll(host, guest)
})

test('random mode starts without votes and gives everyone a server-picked character', async () => {
  const host = await create('방장')
  const guest = await join(host, '친구')
  host.send({ type: 'room.mode', mode: 'random' })
  await host.waitFor(message => message.type === 'room.snapshot' && message.room.mode === 'random')
  const { room } = await host.start()
  assert.ok(MAP_IDS.includes(room.selectedMap))
  for (const player of room.players) assert.match(player.character, /^(bunny|dog|cat|frog|hamster|pig)$/)
  assert.equal(room.players.every(player => player.team === null), true)
  await closeAll(host, guest)
})

test('team match pairs players, needs an even head count, and freezes teams after the start', async () => {
  const host = await create('방장')
  const second = await join(host, '둘째')
  const third = await join(host, '셋째')
  host.send({ type: 'room.mode', mode: 'team' })
  await host.waitFor(message => message.type === 'room.snapshot' && message.room.mode === 'team' && message.room.players.length === 3)
  await host.vote('candy'); await second.vote('candy'); await third.vote('candy')
  await host.error({ type: 'room.start' }, 'TEAM_SIZE')
  await third.close()
  await host.waitFor(message => message.type === 'room.snapshot' && message.room.players.filter(p => p.connected).length === 2)
  const { room } = await host.start()
  const teams = room.players.filter(player => player.connected).map(player => player.team)
  assert.deepEqual(teams, [0, 0])
  await closeAll(host, second)
})

test('only the host can set the AI count, and AI never take a human seat', async () => {
  const host = await create('방장')
  const guest = await join(host, '친구')
  await guest.error({ type: 'room.ai', count: 2 }, 'NOT_HOST')
  host.send({ type: 'room.ai', count: 99 })
  const full = await host.waitFor(message => message.type === 'room.snapshot' && message.room.aiCount > 0)
  assert.equal(full.room.aiCount, full.room.maxPlayers - 2)
  assert.equal(full.room.bots.length, full.room.aiCount)
  const seats = new Set([...full.room.players, ...full.room.bots].map(member => member.seat))
  assert.equal(seats.size, full.room.players.length + full.room.bots.length, 'AI 자리가 사람 자리와 겹치면 안 됩니다')
  const third = await join(host, '셋째')
  const after = (await third.state())
  assert.equal(after.players.length + after.bots.length <= after.maxPlayers, true)
  host.send({ type: 'room.ai', count: 0 })
  await host.waitFor(message => message.type === 'room.snapshot' && message.room.aiCount === 0 && message.room.players.length === 3)
  await closeAll(host, guest, third)
})

test('team match counts AI toward the even head count, teams them up, and relays AI state', { timeout: 10_000 }, async () => {
  const host = await create('방장')
  const guest = await join(host, '친구')
  host.send({ type: 'room.mode', mode: 'team' })
  host.send({ type: 'room.ai', count: 1 })
  await host.waitFor(message => message.type === 'room.snapshot' && message.room.mode === 'team' && message.room.aiCount === 1)
  await host.vote('candy'); await guest.vote('candy')
  await host.error({ type: 'room.start' }, 'TEAM_SIZE')
  host.send({ type: 'room.ai', count: 2 })
  await host.waitFor(message => message.type === 'room.snapshot' && message.room.aiCount === 2)
  const { room } = await host.start()
  const teams = [...room.players, ...room.bots].map(member => member.team).sort()
  assert.deepEqual(teams, [0, 0, 1, 1])
  assert.equal(room.bots.every(bot => bot.ai === true && bot.connected === true), true)
  await host.error({ type: 'room.ai', count: 0 }, 'BAD_PHASE')
  const botId = room.bots[0].id
  const mark = guest.messages.length
  await guest.waitFor(message => message.type === 'race.start', { timeout: 6_000 })
  host.send({ type: 'ai.state', bots: [{ id: botId, x: 5, z: 6, vx: 1, vz: 2, heading: 0.5, progress: 0.4 }] })
  const pose = await guest.waitFor(message => message.type === 'player.pose' && message.playerId === botId, { after: mark })
  assert.equal(pose.pose.x, 5)
  guest.send({ type: 'ai.state', bots: [{ id: botId, x: 99, z: 99, vx: 0, vz: 0, heading: 0, progress: 1 }] })
  host.send({ type: 'ai.state', bots: [{ id: botId, x: 7, z: 6, vx: 1, vz: 2, heading: 0.5, progress: 1 }] })
  const done = await guest.waitFor(message => message.type === 'race.finished' && message.playerId === botId)
  assert.equal(done.finishPlace, 1)
  await closeAll(host, guest)
})

test('rematch returns a finished room to the lobby with the same code, members and mode, and retiring does not stall the race', { timeout: 15_000 }, async () => {
  const host = await create('방장')
  const guest = await join(host, '친구', { character: 'bunny' })
  host.send({ type: 'room.mode', mode: 'random' })
  await host.waitFor(message => message.type === 'room.snapshot' && message.room.mode === 'random')
  const first = await host.start()
  const code = first.room.code
  await host.waitFor(message => message.type === 'race.start', { timeout: 6_000 })
  // 친구가 경기 도중 포기(다시 시작)해도 남은 사람이 완주하면 경기가 끝난다
  guest.send({ type: 'race.retire' })
  host.send({ type: 'player.progress', progress: 1 })
  await host.waitFor(message => message.type === 'room.snapshot' && message.room.phase === 'finished')
  const rematchAt = host.send({ type: 'room.rematch' })
  const lobby = (await host.waitFor(message => message.type === 'room.snapshot' && message.room.phase === 'lobby' && message.room.code === code, { after: rematchAt })).room
  assert.equal(lobby.mode, 'random')
  assert.equal(lobby.selectedMap, null)
  assert.equal(lobby.players.length, 2)
  assert.equal(lobby.players.every(player => player.finishPlace === null && player.progress === 0 && player.mapVote === null), true)
  assert.equal(lobby.players.find(player => player.id === guest.info.playerId).character, 'bunny', '랜덤 모드로 바뀐 캐릭터가 원래대로 돌아와야 합니다')
  const second = await host.start()
  assert.equal(second.room.code, code)
  await closeAll(host, guest)
})
