export const MAPS = [
  { id: 'candy', name: '사탕마을', label: '달콤한 네온 거리', desc: '알록달록 사탕 나무와 도넛 아치', color: '#ff70bd', icon: 'candy' },
  { id: 'christmas', name: '크리스마스 마을', label: '눈 내리는 겨울 축제', desc: '반짝이는 트리와 선물이 가득한 마을', color: '#66dec8', icon: 'tree' },
  { id: 'autumn', name: '가을마을', label: '황금빛 단풍 산책', desc: '주황빛 숲과 아늑한 시골 마을', color: '#ffb46a', icon: 'leaf' },
  { id: 'cloud', name: '구름마을', label: '하늘 위의 드라이브', desc: '몽실몽실 구름과 파스텔빛 하늘', color: '#9acbff', icon: 'cloud' },
];
const ICONS = {
  candy: '<path d="M29 18 18 13l2 13m25 12 12 5-2-14"/><rect x="22" y="16" width="25" height="25" rx="9" transform="rotate(30 34 29)"/><path d="m27 20 15 22m-20-15 17 15"/>',
  tree: '<path d="M34 8 19 28h8L14 43h16v10h8V43h16L41 28h8L34 8Z"/><path d="m28 28 12 9m-16 4 7 4"/>',
  leaf: '<path d="m34 9 5 14 14-6-5 14 12 5-19 12-7 10-7-10L8 36l12-5-5-14 14 6 5-14Z"/><path d="M34 23v34m0-18 10-7m-10 7-10-7"/>',
  cloud: '<path d="M19 46a12 12 0 0 1-2-24 18 18 0 0 1 33 0 12 12 0 0 1-1 24H19Z"/><path d="M23 53h22M29 59h10"/>',
};
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg = (id) => `<svg viewBox="0 0 68 68" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[id]}</svg>`;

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
  }
  open(mode = 'entry', character = this.save.data.character) {
    this.mode = mode;
    this.character = character;
    this.room = null;
    this.busy = false;
    this.signature = '';
    this.render();
    this.ui.show('lobby');
  }
  portraits() {
    return this.roster.map(c => `<button type="button" data-nav data-lobby="character" data-value="${c.id}" class="lobby-character ${c.id === this.character ? 'chosen' : ''}" aria-pressed="${c.id === this.character}" title="${esc(this.ui.t(`char.${c.id}.name`))}" style="--racer:${c.ui}">${this.ui.portraits.has(c.id) ? `<img src="${this.ui.portraits.get(c.id)}" alt="">` : ''}<span>${esc(this.ui.t(`char.${c.id}.name`))}</span></button>`).join('');
  }
  render() {
    const room = this.room;
    const online = this.mode === 'room';
    const solo = this.mode === 'solo';
    const ownVote = online ? room?.votes?.[this.net.playerId] : this.map;
    const players = room?.players?.filter(p => p.connected) || [];
    const allVoted = players.length > 0 && players.every(p => room.votes?.[p.id]);
    const host = room?.hostId === this.net.playerId;
    const locked = online && room?.phase !== 'lobby';
    const title = online ? '어느 마을로 떠날까요?' : solo ? '오늘의 레이싱 마을' : '친구와 함께 달려요';
    this.el.innerHTML = `<section class="lobby-shell">
      <header class="lobby-header"><div><p class="lobby-eyebrow">네온 스낵 랠리 · ${online ? '맵 투표' : solo ? '혼자 달리기' : '친구 초대'}</p><h1>${title}</h1><p class="lobby-sub">${online ? '한 사람당 한 표! 가장 많은 표를 얻은 마을에서 출발해요.' : solo ? '마음에 드는 마을에 한 표를 던지고 출발하세요.' : '방을 만들거나, 친구에게 받은 방 코드로 참가하세요.'}</p></div><button class="lobby-back" type="button" data-nav data-lobby="leave">뒤로</button></header>
      ${!online ? `<div class="lobby-racer-row"><div class="lobby-name"><label for="racer-name">레이서 이름</label><input id="racer-name" data-racer-name type="text" maxlength="16" autocomplete="off" value="${esc(this.save.data.playerName === 'PLAYER' ? '레이서' : this.save.data.playerName)}"></div><div class="lobby-roster" role="group" aria-label="캐릭터 선택">${this.portraits()}</div></div>` : `<div class="room-bar"><div><span>친구 초대 코드</span><button data-nav data-lobby="copy" class="room-code" title="방 코드 복사">${esc(room.code)}<small>복사</small></button></div><span class="room-member-count">${players.length}명 참가 중 · ${players.filter(p => room.votes?.[p.id]).length}/${players.length}명 투표</span></div>`}
      ${this.mode === 'entry' ? `<div class="lobby-connect"><div><span class="connect-number">01</span><h2>새 방 만들기</h2><p>방을 만든 뒤 코드를 친구에게 보내세요.<br>친구들이 모이면 함께 맵을 투표해요.</p><button type="button" class="lobby-primary" data-nav data-lobby="create" ${this.busy ? 'disabled' : ''}>${this.busy ? '연결 중…' : '방 만들기'}</button></div><div><span class="connect-number">02</span><h2>친구 방 참가하기</h2><p>친구가 알려 준 6자리 방 코드를 입력하세요.</p><div class="join-row"><input type="text" aria-label="방 코드" data-room-code placeholder="예: A1B2C3" maxlength="6" autocomplete="off" spellcheck="false"><button type="button" class="lobby-primary" data-nav data-lobby="join" ${this.busy ? 'disabled' : ''}>참가하기</button></div></div></div>` : `<div class="map-grid" role="group" aria-label="레이싱 맵 투표">${MAPS.map((map, index) => {
        const count = online ? room.voteCounts?.[map.id] || 0 : ownVote === map.id ? 1 : 0;
        const chosen = ownVote === map.id;
        const voters = online ? players.filter(p => room.votes?.[p.id] === map.id) : [];
        return `<button type="button" data-nav data-lobby="vote" data-value="${map.id}" class="map-card ${chosen ? 'chosen' : ''}" style="--map-color:${map.color}" aria-pressed="${chosen}" ${locked ? 'disabled' : ''}><div class="map-illustration map-${map.id}"><span class="map-number">0${index + 1}</span>${svg(map.icon)}<span class="map-votes">${count}표</span></div><div class="map-copy"><span class="map-label">${map.label}</span><h2>${map.name}</h2><p>${map.desc}</p><div class="map-status">${chosen ? '<span class="vote-check">✓</span> 내가 고른 마을' : '이 마을에 투표하기'}</div>${online ? `<div class="map-voter-names">${voters.map(p => esc(p.name)).join(' · ') || '아직 투표가 없어요'}</div>` : ''}</div></button>`;
      }).join('')}</div>
      ${online ? `<div class="lobby-players">${players.map(p => `<span class="lobby-player ${p.id === this.net.playerId ? 'is-me' : ''}"><i class="${room.votes?.[p.id] ? 'voted' : ''}"></i>${esc(p.name)}${p.id === this.net.playerId ? ' (나)' : ''}${p.id === room.hostId ? '<b>방장</b>' : ''}<small>${room.votes?.[p.id] ? MAPS.find(m => m.id === room.votes[p.id])?.name || '' : '투표 중'}</small></span>`).join('')}</div>` : ''}
      <footer class="lobby-footer"><p>${locked ? `<strong>${esc(MAPS.find(m => m.id === room.selectedMap)?.name || '마을')} 당첨!</strong> 잠시 후 함께 출발해요.` : online ? '동률이면 공동 1위 마을 중 무작위 선택 · 출발 전까지 투표 변경 가능' : '선물 상자를 획득한 뒤 <kbd>E</kbd>키로 아이템 사용'}</p><button type="button" class="lobby-primary" data-nav data-lobby="start" ${online && (!host || !allVoted || locked) ? 'disabled' : ''}>${solo ? '이 마을에서 출발' : locked ? '출발 준비 중…' : !host ? '방장의 출발을 기다리는 중' : !allVoted ? '모두의 투표를 기다리는 중' : '투표 마감하고 출발'}</button></footer>`}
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
    const summary = JSON.stringify([room.code, room.hostId, room.phase, room.selectedMap, room.votes, room.voteCounts, room.players.map(p => [p.id,p.connected,p.name,p.character])]);
    if (summary === this.signature) return;
    this.signature = summary;
    const active = document.activeElement;
    const value = this.el.contains(active) ? active?.dataset.value : null;
    const action = this.el.contains(active) ? active?.dataset.lobby : null;
    this.render();
    if (action) this.el.querySelector(`[data-lobby="${action}"]${value ? `[data-value="${value}"]` : ''}`)?.focus({ preventScroll:true });
  }
  notice(message) {
    const el = this.el.querySelector('[data-lobby-notice]');
    if (el) el.textContent = String(message);
  }
  async click(action, value) {
    if (action === 'leave') return this.onLeave();
    if (action === 'character') {
      this.storeName();
      this.character = value;
      this.save.update({character:value});
      this.game()?.showSelect(value);
      this.render();
      this.el.querySelector(`[data-lobby="character"][data-value="${value}"]`)?.focus();
    } else if (action === 'create' || action === 'join') {
      if (this.busy) return;
      const code = this.el.querySelector('[data-room-code]')?.value.trim().toUpperCase() || '';
      if (action === 'join' && !/^[A-F0-9]{6}$/.test(code)) return this.notice('6자리 방 코드를 확인해 주세요.');
      const name = this.storeName();
      this.busy = true;
      this.render();
      this.notice('서버에 연결하고 있어요…');
      try {
        action === 'create' ? await this.net.create(name,this.character) : await this.net.join(code,name,this.character);
      } catch {
        this.busy = false;
        this.render();
        this.notice('연결하지 못했어요. 잠시 후 다시 시도해 주세요.');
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
    } else if (action === 'start') {
      if (this.mode === 'room') this.net.start();
      else { this.storeName(); this.onSolo(this.character,this.map); }
    } else if (action === 'copy') {
      try { await navigator.clipboard.writeText(this.room.code); this.notice('방 코드를 복사했어요. 친구에게 보내세요.'); }
      catch { this.notice(`친구에게 이 코드를 보내세요: ${this.room.code}`); }
    }
  }
  joined() {
    this.mode = 'room';
    this.busy = false;
    this.signature = '';
    if (this.room) this.update(this.room);
  }
  error(message) {
    this.busy = false;
    if (this.mode === 'entry') this.render();
    this.notice(message);
  }
}
