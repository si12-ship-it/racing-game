export const MAPS = [
  {
    id: 'candy',
    name: '사탕마을',
    label: '달콤한 캔디 하이웨이',
    desc: '알록달록 사탕 나무, 마시멜로 지름길과 도넛 아치 코스',
    tag: '도넛 아치 · 캔디 점프대',
    preview: './assets/preview-candy.png',
    color: '#ff5d9e',
    icon: 'candy',
  },
  {
    id: 'christmas',
    name: '크리스마스 마을',
    label: '트리 로터리 & 눈 언덕',
    desc: '거대한 크리스마스 트리를 한 바퀴 돌고 눈 언덕을 넘는 겨울 코스',
    tag: '트리 로터리 · 눈 언덕',
    preview: './assets/preview-christmas.png',
    color: '#2bb89c',
    icon: 'tree',
  },
  {
    id: 'autumn',
    name: '가을마을',
    label: '단풍 협곡 & 호박 능선',
    desc: '황금빛 단풍 숲의 굽이진 협곡과 에메랄드 호숫가를 달리는 코스',
    tag: '단풍 헤어핀 · 호박 능선',
    preview: './assets/preview-autumn.png',
    color: '#f08a24',
    icon: 'leaf',
  },
  {
    id: 'cloud',
    name: '구름마을',
    label: '하늘 롤러코스터',
    desc: '두 개의 무지개 아치와 구름 언덕을 오르내리는 하늘 위 드라이브',
    tag: '이중 무지개 · 구름 점프',
    preview: './assets/preview-cloud.png',
    color: '#3aa6f0',
    icon: 'cloud',
  },
];

export const GAME_MODES = [
  { id: 'normal', icon: '🏁', name: '일반 모드', desc: '기존 그대로! 마을에 투표하고 내가 고른 캐릭터로 달려요.' },
  { id: 'random', icon: '🎲', name: '랜덤 모드', desc: '맵·캐릭터·카트·장식이 출발할 때 전부 무작위로 정해져요.' },
  { id: 'team', icon: '🤝', name: '팀 매치', desc: '친구와 함께하거나 AI 팀원을 추가해 2인 1조로 달려요. 팀 순위로 승부!' },
];
const RANDOM_KARTS = ['default', 'cake', 'sleigh', 'acorn', 'cloudjet', 'crown', 'bubblecar'];
const RANDOM_ACCESSORIES = ['none', 'tiara', 'flower', 'santa', 'propeller', 'wings', 'halo', 'ribbon', 'starclip', 'bearcap', 'backpack'];
const TEAM_COLORS = ['#ff5d9e', '#3aa6f0', '#f4b73d'];
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export class RaceLobby {
  constructor({ ui, net, save, roster, game, onSolo, onLeave }) {
    Object.assign(this, { ui, net, save, roster, game, onSolo, onLeave });
    this.el = document.createElement('div');
    this.el.className = 'screen screen-lobby';
    this.el.dataset.screen = 'lobby';
    ui.screens.set('lobby', this.el);
    ui.root.append(this.el);
    this.character = save.data.character;
    this.map = 'candy';
    this.soloMode = 'normal';
    this.pendingTeamCreate = false;
    this.joinCode = '';
    this.room = null;
    this.mode = 'entry';
    this.busy = false;
    this.signature = '';
    this.el.addEventListener('click', e => {
      const button = e.target.closest('[data-lobby]');
      if (!button || button.disabled) return;
      this.click(button.dataset.lobby, button.dataset.value);
    });
    this.el.addEventListener('submit', e => e.preventDefault());
    this.el.addEventListener('change', e => {
    });
    this.el.addEventListener('input', e => {
      if (e.target.matches('[data-room-code]')) this.joinCode = e.target.value.trim().toUpperCase().slice(0, 6);
    });
  }
  open(mode = 'entry', character = this.save.data.character) {
    this.mode = mode;
    this.character = character;
    this.room = null;
    this.pendingTeamCreate = false;
    this.busy = false;
    this.signature = '';
    this.render();
    this.ui.show('lobby');
  }
  backToRoom(room) {
    // 같은 방에 남은 채 대기실 화면으로 돌아온다 (투표·AI 수 조절을 다시 할 수 있다)
    this.mode = 'room';
    this.room = room;
    this.busy = false;
    this.signature = '';
    this.render();
    this.ui.show('lobby');
  }
  portraits() {
    return this.roster.map(c => `<button type="button" data-nav data-lobby="character" data-value="${c.id}" class="lobby-character ${c.id === this.character ? 'chosen' : ''}" aria-pressed="${c.id === this.character}" title="${esc(this.ui.t(`char.${c.id}.name`))}" style="--racer:${c.ui}">${this.ui.portraits.has(c.id) ? `<img src="${this.ui.portraits.get(c.id)}" alt="">` : ''}<span>${esc(this.ui.t(`char.${c.id}.name`))}</span></button>`).join('');
  }
  modePanel({ online, host, gameMode, players }) {
    const options = GAME_MODES;
    const canChange = !online || (host && this.room?.phase === 'lobby');
    const current = GAME_MODES.find(m => m.id === gameMode) || GAME_MODES[0];
    let extra = '';
    const bots = online ? (this.room?.bots || []) : [];
    const total = players.length + bots.length;
    if (online && gameMode === 'team') {
      const teams = new Map();
      for (const p of [...players, ...bots]) if (Number.isInteger(p.team)) teams.set(p.team, [...(teams.get(p.team) || []), p]);
      const rows = [...teams.entries()].sort((a, b) => a[0] - b[0]).map(([team, members]) => `<span class="team-chip" style="--team:${TEAM_COLORS[team % TEAM_COLORS.length]}"><b>${team + 1}팀</b>${members.map(m => (m.ai ? '🤖 ' : '') + esc(m.name)).join(' ↔ ')}${members.length < 2 ? ' ↔ <em>짝을 기다리는 중</em>' : ''}</span>`).join('');
      extra = `<div class="team-chips">${rows || '<span class="team-chip"><em>참가자를 기다리는 중</em></span>'}</div>${total % 2 ? '<p class="mode-warn">팀 매치는 사람과 AI를 합쳐 짝수 인원(2·4·6명)이어야 출발할 수 있어요.</p>' : ''}`;
    }
    if (!online && gameMode === 'team') {
      extra = `<div class="team-choice">
        <div class="team-choice-card is-active"><h3>🤖 개인 방 · AI 팀원</h3><small>혼자 플레이해도 AI 레이서가 내 팀으로 연결돼요. 나머지 AI끼리도 2명씩 한 팀이에요. 아래 출발 버튼으로 바로 시작!</small></div>
        <div class="team-choice-card"><h3>🌐 서버 방 · 친구와 함께</h3><small>방을 만들어 코드를 보내거나, 친구가 준 코드로 참가하세요. (팀 매치 모드로 열려요)</small><div class="team-room-actions"><button type="button" class="lobby-primary" data-nav data-lobby="team-room-create" ${this.busy ? 'disabled' : ''}>${this.busy ? '연결 중…' : '방 만들기'}</button><input type="text" aria-label="방 코드" data-room-code placeholder="방 코드 6자리" maxlength="6" autocomplete="off" spellcheck="false" value="${esc(this.joinCode)}"><button type="button" class="lobby-primary" data-nav data-lobby="team-room-join" ${this.busy ? 'disabled' : ''}>참가</button></div><p class="team-room-notice" role="status" aria-live="polite" data-lobby-notice></p></div>
      </div>`;
    }
    if (online && gameMode === 'team') {
      extra += `<p class="mode-note">🤖 방장이 AI 레이서 수를 정하면 사람과 AI가 2명씩 한 팀이 돼요. 사람이 홀수면 AI 1명을 추가하세요.</p>`;
    }
    let aiControl = '';
    if (online) {
      const aiCount = this.room?.aiCount || 0;
      const maxAi = Math.max(0, (this.room?.maxPlayers || 6) - (this.room?.players?.length || 0));
      const lobbyPhase = this.room?.phase === 'lobby';
      aiControl = `<div class="ai-control" role="group" aria-label="AI 레이서 수"><span class="ai-label">🤖 AI 레이서</span>${host && lobbyPhase ? `<button type="button" class="ai-step" data-nav data-lobby="ai" data-value="-1" aria-label="AI 줄이기" ${aiCount <= 0 ? 'disabled' : ''}>−</button><b class="ai-count">${aiCount}명</b><button type="button" class="ai-step" data-nav data-lobby="ai" data-value="1" aria-label="AI 늘리기" ${aiCount >= maxAi ? 'disabled' : ''}>＋</button><small>최대 ${maxAi}명 · 사람이 들어오면 AI 자리가 줄어요</small>` : `<b class="ai-count">${aiCount}명</b><small>${host ? '' : '방장이 정해요'}</small>`}</div>`;
    }
    return `<div class="mode-panel" role="group" aria-label="게임 모드">
      <div class="mode-buttons">${options.map(m => `<button type="button" data-nav data-lobby="mode" data-value="${m.id}" class="mode-btn ${m.id === gameMode ? 'chosen' : ''}" aria-pressed="${m.id === gameMode}" ${canChange ? '' : 'disabled'}><span class="mode-icon">${m.icon}</span><span>${m.name}${!online && m.id === 'team' ? ' <small>(AI · 친구)</small>' : ''}</span></button>`).join('')}</div>
      <p class="mode-desc">${esc(current.desc)}${online && !host ? ' <small>(모드는 방장이 정해요)</small>' : ''}</p>${aiControl}${extra}</div>`;
  }
  render() {
    const room = this.room;
    const online = this.mode === 'room';
    const solo = this.mode === 'solo';
    const ownVote = online ? room?.votes?.[this.net.playerId] : this.map;
    const players = room?.players?.filter(p => p.connected) || [];
    const gameMode = online ? (room?.mode || 'normal') : this.soloMode;
    const randomMode = gameMode === 'random';
    const aiTotal = online ? (room?.aiCount || 0) : 0;
    const teamBad = online && gameMode === 'team' && (players.length + aiTotal < 2 || (players.length + aiTotal) % 2 !== 0);
    const allVoted = players.length > 0 && (randomMode || players.every(p => room.votes?.[p.id]));
    const host = room?.hostId === this.net.playerId;
    const locked = online && room?.phase !== 'lobby';
    const title = online ? '어느 마을로 떠날까요?' : solo ? '오늘의 레이싱 마을' : '친구와 함께 달려요';
    this.el.innerHTML = `<section class="lobby-shell">
      <header class="lobby-header"><div><p class="lobby-eyebrow">몽글 레이싱 · ${online ? '맵 전경 투표' : solo ? '혼자 달리기 · 코스 선택' : '친구 초대'}</p><h1>${title}</h1><p class="lobby-sub">${online ? '각 마을의 전경과 코스를 보고 투표하세요! 가장 많은 표를 얻은 마을에서 출발해요.' : solo ? '각 마을마다 지형과 코스가 달라요. 마음에 드는 마을을 고르고 출발하세요.' : '방을 만들거나, 친구에게 받은 방 코드로 참가하세요.'}</p></div><button class="lobby-back" type="button" data-nav data-lobby="leave">뒤로</button></header>
      ${!online ? `<div class="lobby-racer-row"><div class="lobby-name"><label for="racer-name">레이서 이름</label><input id="racer-name" data-racer-name type="text" maxlength="16" autocomplete="off" value="${esc(this.save.data.playerName === 'PLAYER' ? '레이서' : this.save.data.playerName)}"></div><div class="lobby-roster" role="group" aria-label="캐릭터 선택">${this.portraits()}</div></div>` : `<div class="room-bar"><div><span>친구 초대 코드</span><button data-nav data-lobby="copy" class="room-code" title="방 코드 복사">${esc(room.code)}<small>복사</small></button></div><span class="room-member-count">${players.length}명 참가 중${aiTotal ? ` · AI ${aiTotal}명` : ''}${(room?.mode || 'normal') === 'random' ? ' · 랜덤 모드' : ` · ${players.filter(p => room.votes?.[p.id]).length}/${players.length}명 투표`}</span></div>`}
      ${this.mode === 'entry' ? `<div class="lobby-connect"><div><span class="connect-number">01</span><h2>새 방 만들기</h2><p>방을 만든 뒤 코드를 친구에게 보내세요.<br>친구들이 모이면 방장이 모드(일반·랜덤·팀 매치)를 고르고 함께 맵을 투표해요.</p><button type="button" class="lobby-primary" data-nav data-lobby="create" ${this.busy ? 'disabled' : ''}>${this.busy ? '연결 중…' : '방 만들기'}</button></div><div><span class="connect-number">02</span><h2>친구 방 참가하기</h2><p>친구가 알려 준 6자리 방 코드를 입력하세요.</p><div class="join-row"><input type="text" aria-label="방 코드" data-room-code placeholder="예: A1B2C3" maxlength="6" autocomplete="off" spellcheck="false"><button type="button" class="lobby-primary" data-nav data-lobby="join" ${this.busy ? 'disabled' : ''}>참가하기</button></div></div></div>` : `${this.modePanel({ online, host, gameMode, players })}<div class="map-grid" role="group" aria-label="레이싱 맵 투표">${MAPS.map((map, index) => {
        const count = online ? room.voteCounts?.[map.id] || 0 : ownVote === map.id ? 1 : 0;
        const chosen = !randomMode && ownVote === map.id;
        const voters = online ? players.filter(p => room.votes?.[p.id] === map.id) : [];
        return `<button type="button" data-nav data-lobby="vote" data-value="${map.id}" class="map-card ${chosen ? 'chosen' : ''}" style="--map-color:${map.color}" aria-pressed="${chosen}" ${locked || randomMode ? 'disabled' : ''}><div class="map-illustration map-${map.id}"><img class="map-pano" src="${map.preview}" alt="${esc(map.name)} 전경" loading="eager"><span class="map-number">0${index + 1}</span><span class="map-votes">${count}표</span><span class="map-tag">${esc(map.tag)}</span></div><div class="map-copy"><span class="map-label">${map.label}</span><h2>${map.name}</h2><p>${map.desc}</p><div class="map-status">${randomMode ? '출발할 때 랜덤으로 정해져요' : chosen ? '<span class="vote-check">✓</span> 내가 고른 마을' : '이 마을에 투표하기'}</div>${online ? `<div class="map-voter-names">${voters.map(p => esc(p.name)).join(' · ') || '아직 투표가 없어요'}</div>` : ''}</div></button>`;
      }).join('')}</div>
      ${online ? `<div class="lobby-players">${players.map(p => `<span class="lobby-player ${p.id === this.net.playerId ? 'is-me' : ''}"><i class="${randomMode || room.votes?.[p.id] ? 'voted' : ''}"></i>${esc(p.name)}${p.id === this.net.playerId ? ' (나)' : ''}${p.id === room.hostId ? '<b>방장</b>' : ''}${Number.isInteger(p.team) ? `<b class="team-tag" style="--team:${TEAM_COLORS[p.team % TEAM_COLORS.length]}">${p.team + 1}팀</b>` : ''}<small>${randomMode ? '랜덤' : room.votes?.[p.id] ? MAPS.find(m => m.id === room.votes[p.id])?.name || '' : '투표 중'}</small></span>`).join('')}${(room.bots || []).map(b => `<span class="lobby-player is-ai"><i class="voted"></i>🤖 ${esc(b.name)}${Number.isInteger(b.team) ? `<b class="team-tag" style="--team:${TEAM_COLORS[b.team % TEAM_COLORS.length]}">${b.team + 1}팀</b>` : ''}<small>AI</small></span>`).join('')}</div>` : ''}
      <footer class="lobby-footer"><p>${locked ? (room?.phase === 'countdown' ? `<strong>${esc(MAPS.find(m => m.id === room.selectedMap)?.name || '마을')} 당첨!</strong> 잠시 후 함께 출발해요.` : '다른 참가자가 경기를 마치는 중이에요. 끝나면 바로 새 판을 시작할 수 있어요.') : online ? (randomMode ? '맵과 캐릭터는 출발하는 순간 무작위로 정해져요!' : gameMode === 'team' ? '2명씩 한 팀! 줄로 연결되니 서로 보조를 맞춰 달려요 · 팀 순위로 승부' : '동률이면 공동 1위 마을 중 무작위 선택 · 출발 전까지 투표 변경 가능') : randomMode ? '출발하면 맵과 캐릭터가 무작위로 정해져요!' : '선물 상자 획득 후 <kbd>E</kbd>키로 아이템 사용 · 트랙 코인도 모으세요!'}</p><button type="button" class="lobby-primary" data-nav data-lobby="start" ${online && (!host || !allVoted || locked || teamBad) ? 'disabled' : ''}>${solo ? (randomMode ? '🎲 랜덤으로 출발' : gameMode === 'team' ? '🤖 AI 팀원과 출발' : '이 마을에서 출발') : locked ? (room?.phase === 'countdown' ? '출발 준비 중…' : '경기가 끝나길 기다리는 중…') : !host ? '방장의 출발을 기다리는 중' : teamBad ? `짝수 인원이 필요해요 (${players.length + aiTotal}명)` : !allVoted ? '모두의 투표를 기다리는 중' : randomMode ? '🎲 랜덤으로 출발' : '투표 마감하고 출발'}</button></footer>`}
      <p class="lobby-notice" role="status" aria-live="polite" data-lobby-notice></p>
    </section>`;
  }
  storeName() {
    const name = this.el.querySelector('[data-racer-name]')?.value.trim().slice(0,16) || this.save.data.playerName || '레이서';
    this.save.update({ playerName: name, character: this.character });
    return name;
  }
  update(room) {
    this.room = room;
    if (this.mode !== 'room') return;
    const summary = JSON.stringify([room.code, room.hostId, room.mode, room.phase, room.selectedMap, room.votes, room.voteCounts, room.aiCount, room.maxPlayers, (room.bots || []).map(b => [b.id,b.name,b.team]), room.players.map(p => [p.id,p.connected,p.name,p.character,p.kart,p.accessory,p.team])]);
    if (summary === this.signature) return;
    this.signature = summary;
    const active = document.activeElement;
    const value = this.el.contains(active) ? active?.dataset.value : null;
    const action = this.el.contains(active) ? active?.dataset.lobby : null;
    this.render();
    if (action) this.el.querySelector(`[data-lobby="${action}"]${value ? `[data-value="${value}"]` : ''}`)?.focus({ preventScroll:true });
  }
  notice(message) {
    this.el.querySelectorAll('[data-lobby-notice]').forEach(el => { el.textContent = String(message); });
  }
  async click(action, value) {
    if (action === 'leave') return this.onLeave();
    if (action === 'character') {
      this.storeName();
      this.character = value;
      this.save.update({character:value});
      this.game()?.showSelect(value, { kart: this.save.data.equippedKart, accessory: this.save.data.equippedAccessory, hairColor: this.save.data.equippedHairColor, outfitColor: this.save.data.equippedOutfitColor });
      this.render();
      this.el.querySelector(`[data-lobby="character"][data-value="${value}"]`)?.focus();
    } else if (action === 'team-room-create' || action === 'team-room-join') {
      this.pendingTeamCreate = action === 'team-room-create';
      return this.click(this.pendingTeamCreate ? 'create' : 'join');
    } else if (action === 'create' || action === 'join') {
      if (this.busy) return;
      const code = this.el.querySelector('[data-room-code]')?.value.trim().toUpperCase() || '';
      if (action === 'join' && !/^[A-F0-9]{6}$/.test(code)) return this.notice('6자리 방 코드를 확인해 주세요.');
      const name = this.storeName();
      const kart = this.save.data.equippedKart || 'default';
      const acc = this.save.data.equippedAccessory || 'none';
      this.busy = true;
      this.render();
      this.notice('서버에 연결하고 있어요…');
      try {
        const attempt = action === 'create' ? this.net.create(name, this.character, kart, acc) : this.net.join(code, name, this.character, kart, acc);
        let timer;
        const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), 12000); });
        try { await Promise.race([attempt, timeout]); } finally { clearTimeout(timer); }
      } catch {
        this.net.close();
        this.pendingTeamCreate = false;
        this.busy = false;
        this.render();
        this.notice('서버에 연결하지 못했어요. 게임을 서버 주소(npm start 또는 배포 주소)로 열었는지 확인하고 다시 시도해 주세요.');
      }
    } else if (action === 'vote') {
      if (this.mode === 'room') this.net.send({type:'room.vote',mapId:value});
      else {
        this.storeName();
        this.map = value;
        this.game()?.setTheme(value);
        this.render();
        this.el.querySelector(`[data-lobby="vote"][data-value="${value}"]`)?.focus();
      }
    } else if (action === 'mode') {
      if (this.mode === 'room') this.net.send({ type: 'room.mode', mode: value });
      else { this.storeName(); this.soloMode = value === 'random' ? 'random' : value === 'team' ? 'team' : 'normal'; this.render(); this.el.querySelector(`[data-lobby="mode"][data-value="${this.soloMode}"]`)?.focus({ preventScroll: true }); }
    } else if (action === 'ai') {
      if (this.mode !== 'room' || !this.room) return;
      const cap = Math.max(0, (this.room.maxPlayers || 6) - (this.room.players?.length || 0));
      this.net.send({ type: 'room.ai', count: Math.max(0, Math.min(cap, (this.room.aiCount || 0) + Number(value))) });
    } else if (action === 'start') {
      if (this.mode === 'room') this.net.start();
      else if (this.soloMode === 'random') {
        this.storeName();
        const character = pickOne(this.roster).id;
        const mapId = pickOne(MAPS).id;
        this.onSolo(character, mapId, { kart: pickOne(RANDOM_KARTS), accessory: pickOne(RANDOM_ACCESSORIES), teamMode: false });
      } else { this.storeName(); this.onSolo(this.character,this.map, { teamMode: this.soloMode === 'team', aiTeammate: this.soloMode === 'team' }); }
    } else if (action === 'copy') {
      try { await navigator.clipboard.writeText(this.room.code); this.notice('방 코드를 복사했어요. 친구에게 보내세요.'); }
      catch { this.notice(`친구에게 이 코드를 보내세요: ${this.room.code}`); }
    }
  }
  joined() {
    if (this.pendingTeamCreate) { this.net.send({ type: 'room.mode', mode: 'team' }); this.pendingTeamCreate = false; }
    this.mode = 'room';
    this.busy = false;
    this.signature = '';
    if (this.room) this.update(this.room);
  }
  error(message) {
    this.busy = false;
    this.pendingTeamCreate = false;
    if (this.mode === 'entry' || this.mode === 'solo') this.render();
    this.notice(message);
  }
}
