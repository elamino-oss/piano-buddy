/* The app. No accounts, no server: progress is kept in this browser only. */
{
const $ = i => document.getElementById(i);
const KEY = 'pianobuddy.v1';
/* ---- Saved choices, players and stars ---- */
/* Kept in this browser only. Names are typed on the device and never leave it. */
const S = { mode: 'loud', sound: { loud: true, phones: false }, voice: true, base: 41, players: [], who: 0 };
const COLORS = ['#ffd23f', '#7be0c3', '#ff9d8a', '#9cc9ff'], MAX = 4;
const newPlayer = (name, done, bpm) => ({ name: name || '', color: 0, done: done && typeof done === 'object' ? done : {}, bpm: bpm || 50 });
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
{
  const now = read('pianobuddy.v2'), old = read(KEY), o = now || old;
  if (o) { for (const k of ['mode', 'voice', 'base']) if (o[k] !== undefined) S[k] = o[k]; Object.assign(S.sound, o.sound); }
  if (now && Array.isArray(now.players)) { S.players = now.players.filter(p => p && typeof p === 'object').map(p => Object.assign(newPlayer(p.name, p.done, p.bpm), { color: p.color || 0 })); S.who = now.who || 0; }
  else if (old) S.players = [newPlayer('', old.done, old.bpm)];   // the one player from before; the old record stays as a backup
  if (!S.players.length) S.players = [newPlayer()];
  if (!S.players[S.who]) S.who = 0;
}
const P = () => S.players[S.who];
const save = () => { try { localStorage.setItem('pianobuddy.v2', JSON.stringify(S)); } catch (e) {} };
const esc = t => String(t).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const face = p => PICS.buddy.replaceAll('#ffd23f', COLORS[p.color] || COLORS[0]);
const starsOf = p => Object.keys(p.done).length;
/* Allowing the microphone can reload the page, so remember where we were */
const here = v => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(KEY)); v ? sessionStorage.setItem(KEY, JSON.stringify(v)) : sessionStorage.removeItem(KEY); } catch (e) { return null; } };

/* ---- Keyboard drawing ---- */
const els = [...Array(KEYS).keys()].map(k => {
  const e = document.createElement('div'), [l, w] = box(k);
  e.className = black(k) ? 'b' : 'w'; e.style.left = l + '%'; e.style.width = w + '%';
  $('kb').append(e); return e;
});
const mark = (cls, keys) => { const s = new Set([].concat(keys)); els.forEach((e, i) => e.classList.toggle(cls, s.has(i))); };
const wipe = () => ['on', 'want', 'found', 'oops'].forEach(c => mark(c, []));
function fingers(notes = []) { // letters on the white keys, and a dot with the finger to use
  const f = {}; for (const n of notes) f[n.key] ??= n.finger;
  for (const left of [false, true]) { const used = notes.filter(n => !!n.left === left).map(n => n.key).filter((k, i, a) => !black(k) && a.indexOf(k) === i).sort((a, b) => a - b);
  used.forEach((k, i) => { // a key skipped inside a resting hand still gets its finger: 2, blank, 4 becomes 2, 3, 4
    if (!i) return; const a = WHITES.indexOf(used[i - 1]), b = WHITES.indexOf(k), from = f[used[i - 1]], step = Math.sign(f[k] - from);
    if (Math.abs(f[k] - from) === b - a) for (let w = a + 1; w < b; w++) f[WHITES[w]] ??= from + step * (w - a);
  }); }
  els.forEach((e, k) => e.innerHTML = (f[k] ? `<span class="dot">${f[k]}</span>` : '') + (black(k) ? '' : nameOf(k)));
}
let dotted = null;
function dots(i) { // fingers for the line being played only: another line can use other fingers on the same keys
  const at = R.notes[Math.min(R.notes.length - 1, Math.max(0, i))].line;
  if (dotted !== at) { dotted = at; fingers(R.notes.filter(n => n.line === at)); }
}

/* ---- Sound out ---- */
let out = null, deaf = 0;                       // deaf: ignore the microphone until this time, so the app never hears itself
const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} };
const cx = () => { // one sound engine at a time: the microphone's own while listening
  if (mic) return mic.ctx;
  if (!out) out = new (window.AudioContext || window.webkitAudioContext)();
  return out;
};
function wakeSound() { const c = cx(); if (c.state !== 'running') c.resume().catch(() => {}); return c; }
function tone(key, secs) {
  if (!S.sound[S.mode]) return;
  const c = wakeSound(), t = c.currentTime, d = Math.max(.3, secs), v = c.createGain();
  v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(.32, t + .008); v.gain.exponentialRampToValueAtTime(.001, t + d);
  v.connect(c.destination);
  for (const [h, a] of [[1, 1], [2, .35], [3, .12]]) {
    const o = c.createOscillator(), g = c.createGain(); g.gain.value = a;
    o.frequency.value = h * 440 * 2 ** ((S.base + key - 69) / 12); o.connect(g); g.connect(v); o.start(t); o.stop(t + d + .05);
  }
  deaf = Math.max(deaf, performance.now() + d * 1000 + 350);
}
/* Recorded lines, never speechSynthesis: on iPad that mutes the microphone (WebKit bug 218815) */
const clips = {}; let line = null, turnNo = 0;
async function speak(text) {
  hush(); if (!S.voice || !VOICE[text]) return;
  const mine = turnNo, asked = performance.now(), c = wakeSound();
  try {
    if (!clips[text]) clips[text] = await c.decodeAudioData(Uint8Array.from(atob(VOICE[text]), x => x.charCodeAt(0)).buffer);
    await c.resume();
    if (mine !== turnNo || c !== cx() || performance.now() - asked > 2500) return;   // moved on, or no tap yet
    line = c.createBufferSource(); line.buffer = clips[text]; line.connect(c.destination); line.start();
    deaf = Math.max(deaf, performance.now() + line.buffer.duration * 1000 + 350);
  } catch (e) {}
}
const hush = () => { turnNo++; if (!line) return; try { line.stop(); } catch (e) {} line = null; deaf = Math.min(deaf, performance.now() + 250); };

/* ---- Listening ---- */
let mic = null, micBusy = false, micNote = '', wanted = false;   // wanted: listening was on, so bring it back
const muted = () => { $('muted').hidden = !(mic && mic.track.muted); };
async function unmute() { // from a tap: ask Safari to unmute, and if that is not enough, start the microphone afresh
  const m = mic; if (!m) return micOn();
  try { await Promise.race([navigator.mediaSession?.setMicrophoneActive?.(true), new Promise(r => setTimeout(r, 700))]); } catch (e) {}
  if (mic === m && m.track.muted) { micOff(); await micOn(); }
  mic?.ctx.resume().catch(() => {}); muted();
}
async function micOn() {
  if (mic || micBusy) return;
  if (!navigator.mediaDevices?.getUserMedia) { micNote = 'This browser gives the page no microphone. Open the link in Safari.'; draw(); return; }
  micBusy = true; micNote = ''; session('auto');       // 'playback' would block the microphone on iPad
  if (out) { out.close().catch(() => {}); out = null; }
  let ctx, stream;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
    catch (e) { if (e.name === 'NotAllowedError' || e.name === 'NotFoundError') throw e; stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    if (S.mode !== 'loud' || document.hidden) throw new Error('left');
    await ctx.resume();
    const an = ctx.createAnalyser(), z = ctx.createGain(); an.fftSize = 4096; z.gain.value = 0;
    const hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter();   // drop rumble and hiss that a piano note doesn't need
    hp.type = 'highpass'; hp.frequency.value = 75; lp.type = 'lowpass'; lp.frequency.value = 4000;
    ctx.createMediaStreamSource(stream).connect(hp); hp.connect(lp); lp.connect(an); an.connect(z); z.connect(ctx.destination);
    const track = stream.getAudioTracks()[0];
    mic = { ctx, stream, track, an, buf: new Float32Array(4096), ear: new Ear(), raf: 0 };
    wanted = true; track.onended = () => { micOff(); draw(); };
    track.onmute = () => setTimeout(muted, 600); track.onunmute = muted; muted();
    mic.raf = requestAnimationFrame(listen);
  } catch (e) {
    stream?.getTracks().forEach(t => t.stop()); ctx?.close();
    if (e.message !== 'left') micNote = e.name === 'NotAllowedError'
      ? 'The microphone is blocked. If you just allowed it, tap again. If not, open the page in Safari and check its microphone setting.' : 'The microphone did not start.';
  }
  micBusy = false; draw();
}
function micOff() {
  if (!mic) return;
  const m = mic; mic = null; line = null; cancelAnimationFrame(m.raf); m.track.onended = m.track.onmute = m.track.onunmute = null;
  m.stream.getTracks().forEach(t => t.stop()); m.ctx.close(); muted();
}
function listen(now) {
  if (!mic) return;
  mic.raf = requestAnimationFrame(listen);
  mic.an.getFloatTimeDomainData(mic.buf);
  const n = mic.ear.feed(mic.buf, mic.ctx.sampleRate, now), m = $('meter');
  if (m) { m.style.setProperty('--l', Math.min(100, Math.max(0, (Math.log10(mic.ear.level + 1e-5) + 3.6) * 38)) + '%'); const w = now < deaf ? 'Wait' : 'Listening'; if (m.previousSibling.textContent !== w) m.previousSibling.textContent = w; }
  if (check && now >= deaf) soundCheck(n, now);
  if (n && now >= deaf) onNote(n);
}

/* ---- What is on screen ---- */
let R = null;                                    // the open lesson or song: {id, name, items, i, ...}
const item = () => R.items[R.i];
const btn = (a, label, cls = '', extra = '') => `<button data-a="${a}" class="${cls}" ${extra}>${label}</button>`;
const press = on => `aria-pressed="${!!on}"`;
const modeSeg = () => `<div class="seg">${btn('mode:loud', 'Out loud', '', press(S.mode === 'loud'))}${btn('mode:phones', 'Headphones', '', press(S.mode === 'phones'))}</div>`;
const STAR = '<svg class="star" viewBox="-16 -16 32 32" aria-label="Done"><path d="M0-14 4-4 14-4 6 3 9 13 0 7-9 13-6 3-14-4-4-4Z"/></svg>';

function draw() { R ? drawRun() : drawHome(); }
function drawHome() {
  $('run').hidden = true; $('home').hidden = false;
  const next = LESSONS.findIndex(l => !P().done[l.id]);
  $('home').innerHTML = `<div class="top">${face(P())}<h1>${P().name ? 'Hi, ' + esc(P().name) + '!' : 'Piano Buddy'}</h1>${btn('players', S.players.length > 1 ? 'Switch player' : 'Players')}${modeSeg()}${btn('voice', S.voice ? 'Voice: on' : 'Voice: off')}${btn('grown', 'For grown-ups')}</div>
  <div class="note">${S.mode === 'loud'
    ? `<p>${mic ? 'I am listening. Put me close to the keyboard and pick a lesson.' : micNote || 'Out loud: I listen to your keyboard and wait for the right key.'}</p>${mic ? '' : btn('mic', 'Turn on listening', 'go')}`
    : '<p>Headphones: plug them into the keyboard. Watch the notes fall, and play along on your keys.</p>'}</div>
  ${(LESSONS.slice(0, 10).every(l => P().done[l.id]) ? [10, 0] : [0, 10]).map(a => `<h2>Lessons ${a + 1} to ${a + 10}</h2>
  <div class="lessons">${LESSONS.slice(a, a + 10).map((l, i) => btn('open:' + l.id, `${P().done[l.id] ? STAR : ''}<b>${a + i + 1}</b>${l.name}`, 'lesson' + (a + i === next ? ' next' : '') + ([0, 1, 3, 4, 5, 7, 8].includes(i) ? ' bk' : ''))).join('')}</div>
  <h2>Songs${a ? ' to go with them' : ''}</h2>
  <div class="songs">${SONGS.filter(s => a ? s.after : !s.after).map(s => btn('open:' + s.id, `<span>${s.name}<small>${['', 'Easier', 'Medium', 'Harder'][s.level]}${s.after ? ', after lesson ' + s.after : ''}</small></span>${P().done[s.id] ? STAR : ''}`, 'song')).join('')}</div>`).join('')}`;
}
/* ---- Who is playing ---- */
const who = document.createElement('dialog'); who.id = 'who'; document.body.append(who);
let form = null, gone = -1;                      // form: {i, color}, i = player being named, or -1 for a new one
function picker() {
  form = null;
  who.innerHTML = `<h2>Who is playing?</h2><div class="faces">${S.players.map((p, i) => btn('pick:' + i, `${face(p)}<b>${esc(p.name || 'Player ' + (i + 1))}</b><small>${starsOf(p)} ${starsOf(p) === 1 ? 'star' : 'stars'}</small>`, 'face')).join('')}${S.players.length < MAX ? btn('edit:-1', '<i>+</i><b>Add a player</b>', 'face') : ''}</div>`;
  if (!who.open) who.showModal();
}
function edit(i, color) {
  const p = S.players[i], n = p ? starsOf(p) : 0, typed = $('pname')?.value;
  form = { i, color: color ?? (p ? p.color : COLORS.findIndex((c, x) => !S.players.some(q => q.color === x))) };
  if (form.color < 0) form.color = 0;
  who.innerHTML = `<form><h2>${p ? (p.name ? 'Change player' : n ? 'Who earned these stars?' : 'Who is playing?') : 'New player'}</h2>
  ${p && !p.name && n ? `<p>${n} ${n === 1 ? 'star is' : 'stars are'} saved on this iPad. Type the name of the player who earned ${n === 1 ? 'it' : 'them'}. You can add another player next.</p>` : ''}
  <label for="pname">First name or nickname</label><input id="pname" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(typed ?? (p ? p.name : ''))}">
  <div class="faces small">${COLORS.map((c, x) => btn('color:' + x, face({ color: x }), 'face', `type="button" aria-label="Color ${x + 1}" ${press(x === form.color)}`)).join('')}</div>
  <p>The name stays on this iPad.</p>
  <div class="row"><button class="go big">Save</button>${p && !p.name ? '' : btn('players', 'Back', 'big', 'type="button"')}</div></form>`;
  if (!who.open) who.showModal();
}
who.addEventListener('submit', e => {
  e.preventDefault(); const name = $('pname').value.trim(), first = form.i >= 0 && !S.players[form.i].name;
  if (!name) { $('pname').focus(); return; }
  const p = form.i < 0 ? newPlayer() : S.players[form.i]; p.name = name; p.color = form.color;
  if (form.i < 0) { S.players.push(p); S.who = S.players.length - 1; }
  save(); picked(); if (first) picker(); else { who.close(); drawHome(); }
});
who.addEventListener('close', () => { if (!R) drawHome(); });
who.addEventListener('cancel', e => { if (!P().name) e.preventDefault(); });
const picked = v => { try { if (v) return sessionStorage.getItem(KEY + '.who'); sessionStorage.setItem(KEY + '.who', '1'); } catch (e) {} };

function open(id, i = 0) {
  const l = LESSONS.find(x => x.id === id), s = SONGS.find(x => x.id === id);
  if (!l && !s) return home();
  R = l ? { id, name: l.name, items: l.items, i: Math.min(i, l.items.length - 1) } : { id, name: s.name, song: true, items: [{ t: 'play', ...s }], i: 0 };
  start();
}
function home() { stopAll(); R = null; here(null); drawHome(); scrollTo(0, 0); }
const PAUSE = 3000;                              // how long a win stays up before the app moves on by itself
function start(go) { // begin the current step; go = carry on without waiting for a tap
  stopAll(); here({ id: R.id, i: R.i });
  const it = item(); R.stage = ''; R.found = []; R.hint = ''; R.show = !!it.show;
  if (it.t === 'play') { R.lines = parseAll(it.lines); R.lines.forEach((l, i) => l.forEach(n => { n.line = i; })); R.sel = R.lines.length > 1 ? 0 : 'all'; begin(go); }
  else draw();
  if (it.say) speak(it.say);
  if (it.t === 'hand') speak('Hand check. Round hand, level wrist, soft shoulders.');
}
function stopAll() { clearTimeout(R?.timer); if (R) R.playing = false; hush(); wipe(); }
const notesNow = () => { // the chosen line, or everything, starting at beat 0
  const a = R.sel === 'all' ? R.lines.flat() : R.lines[R.sel], z = startAt(); return a.map(n => ({ ...n, at: n.at - z }));
};
const startAt = () => R.lines[R.sel === 'all' ? 0 : R.sel].from;
const group = i => R.notes.filter(n => n.at === R.notes[i].at);        // the keys that go down together at note i
const ringing = i => R.notes.filter(n => n.at < R.notes[i].at && n.at + n.len > R.notes[i].at);   // the other hand, still holding
function begin(go) { // begin or restart a tune; go = start it straight away
  clearTimeout(R.timer); wipe(); R.notes = notesNow(); R.n = 0; R.hint = ''; R.playing = false; R.pos = -4; R.idx = 0;
  const read = item().read; R.stage = S.mode === 'phones' && !read ? 'fall' : 'ready'; draw();
  if (!go || (read && S.mode === 'phones')) return;
  if (S.mode === 'phones') fall(); else if (go === 'turn' || read || (R.song && R.sel === 'all')) turn(); else watch();
}

/* Out loud: the app plays the line, then waits for each key */
function watch() {
  clearTimeout(R.timer); hush(); wipe(); R.stage = 'watch'; R.n = -1; R.hint = ''; draw();
  const me = R, beat = 60000 / P().bpm, t0 = performance.now() + 500, t = at => t0 + at * beat;
  const step = i => {
    if (R !== me || R.stage !== 'watch') return;
    if (i >= R.notes.length) { mark('on', []); R.timer = setTimeout(S.mode === 'phones' ? () => begin() : turn, 350); return; }
    const g = group(i), held = ringing(i), j = i + g.length, end = Math.max(...g.map(n => n.at + n.len)), to = R.notes[j] ? R.notes[j].at : end;
    R.n = i; mark('on', [...g, ...held].map(n => n.key)); dots(i); tiles(); g.forEach(n => tone(n.key, n.len * beat / 1000 * .95));
    const off = Math.min(to, ...g.map(n => n.at + n.len));   // lift early so a repeated key blinks; a long note in the other hand stays lit
    R.timer = setTimeout(() => { mark('on', [...g, ...held].filter(n => n.at + n.len > to).map(n => n.key)); R.timer = setTimeout(() => step(j), Math.max(0, t(to) - performance.now())); }, (off - g[0].at) * beat * .85);
  };
  R.timer = setTimeout(() => step(0), 500 + R.notes[0].at * beat);
}
function turn() { R.stage = 'turn'; R.n = 0; R.hint = ''; R.peek = false; R.grace = 0; R.heard = -1; R.before = []; draw(); }
function onNote({ midi, fresh, clear }) {
  awake();
  const k = midi - S.base;
  if (matching) { if (fresh) matched(midi); return; }
  if (!R || $('grown').open) return;
  const it = item();
  if (it.t === 'find' && R.stage !== 'won') {
    if (it.keys.includes(k)) { if (!R.found.includes(k)) { R.found.push(k); R.hint = ''; if (R.found.length === it.keys.length) win(); else draw(); } }
    else if (fresh && clear > .92 && k >= 0 && k < KEYS) oops(k, 'I heard ' + sayKey(k) + '. Keep looking.');
  } else if (it.t === 'play' && R.stage === 'turn') {
    const want = R.notes[R.n].key, last = R.n ? R.notes[R.n - 1].key : -1, now = performance.now();
    if (R.lines.some(l => l.two)) { // two keys sounding: the ear can only name one of them, and not always in the right octave, so either counts
      const pcs = a => a.map(n => pcOf(n.key)), g = pcs(group(R.n)), pc = pcOf(((k % 12) + 12) % 12);
      if (now < R.grace && !g.includes(pc) && R.before.includes(pc)) return;      // the second hand landing a moment late
      if (g.includes(pc) ? (fresh || pc !== R.heard) && now >= R.grace : fresh && now >= R.grace && pcs(ringing(R.n)).includes(pc)) { R.heard = pc; R.before = [...g, ...pcs(ringing(R.n))]; R.grace = now + (g.length > 1 ? 300 : 100); right(); return; }
      if (now < R.grace || g.includes(pc) || R.before.includes(pc)) return;
    }
    if (k === want) { if (fresh || k !== last) right(); }
    else if (fresh && clear > .92 && k >= 0 && k < KEYS)
      oops(k, pcOf(k) === pcOf(want) ? 'Right letter! Now try the ' + (item().read ? 'other ' : 'green ') + sayKey(want) + '.' : 'I heard ' + sayKey(k) + (item().read ? '. Look at the note again.' : '. Look for the green key.'));
  }
}
function oops(k, text) { R.hint = text; mark('oops', k); const h = $('hint'); if (h) h.textContent = text; }
function right() { R.n += group(R.n).length; R.hint = ''; R.peek = false; mark('oops', []); if (R.n >= R.notes.length) win(); else drawTurn(); }
function win() {
  clearTimeout(R.timer); R.playing = false; R.stage = 'won'; if (R.song && R.sel === 'all') { P().done[R.id] = 1; save(); }
  R.auto = true; wipe(); draw(); const me = R; R.timer = setTimeout(() => { if (R === me && R.stage === 'won') next(); }, PAUSE);
  speak(['You played it!', 'Nice playing!', 'You did it!'][Math.floor(Math.random() * 3)]);
}
function next() {
  clearTimeout(R.timer);
  if (R.song) { if (R.sel === 'all') return finish(); R.sel = R.sel + 1 < R.lines.length ? R.sel + 1 : 'all'; begin(true); return; }
  if (R.i + 1 < R.items.length) { R.i++; start(true); } else finish();
}
function finish() { stopAll(); P().done[R.id] = 1; save(); R.end = true; here(null); draw(); speak(R.song ? 'You played the whole song!' : 'Lesson finished. Well done!'); }

/* Drawing a lesson or song step */
function tiles() {
  const box = $('tiles'); if (!box) return;
  const at = R.n < 0 ? -1 : R.n >= R.notes.length ? 1e9 : R.notes[R.n].at, z = startAt();
  if (item().read) { // notes on lines: draw again with the current one lit
    const rows = rowsNow(); box.innerHTML = rows.map(r => { const a = withRests(r), c = at < 0 ? -1 : a.findIndex(n => !n.rest && n.at - z >= at); return `<div class="line${c >= 0 && a[c].at - z === at ? ' now' : ''}">${staffRow(a, at < 0 ? -1 : c < 0 ? a.length : a[c].at - z === at ? c : a[0].at - z > at ? -1 : c)}</div>`; }).join('');
    box.querySelector('.now')?.scrollIntoView({ block: 'nearest' }); return;
  }
  box.querySelectorAll('.tile').forEach(e => { const a = +e.dataset.at, c = e.classList; c.toggle('did', a < at); c.toggle('cur', a === at && !c.contains('rest')); });
  box.querySelector('.cur')?.scrollIntoView({ block: 'nearest' });
}
const rowsNow = () => R.sel === 'all' ? R.lines : [R.lines[R.sel]];
const withRests = r => [...r, ...r.rests].sort((a, b) => a.at - b.at);
const staffRow = (a, cur) => PICS.staff(a.map(n => ({ rest: n.rest, len: n.len, name: n.rest ? '' : nameOf(n.key) })), cur);
const tileRows = () => {
  const rows = rowsNow(), many = rows.length > 2 || (rows.length > 1 && rows[0].two), z = startAt();
  if (item().read) return `<div class="tiles staffs ${rows.length > 1 ? 'many' : ''}" id="tiles">${rows.map(r => `<div class="line">${staffRow(withRests(r), -1)}</div>`).join('')}</div>`;
  const tile = (n, w) => `<div class="tile${n.rest ? ' rest' : ''}${n.left ? ' lh' : ''}" data-at="${n.at - z}" style="width:${w}px">${n.rest ? '<i>rest</i>' : nameOf(n.key)}</div>`;
  const row = a => `<div class="line">${a.map(n => tile(n, (many ? 26 : 40) + (n.len - 1) * (many ? 14 : 24))).join('')}</div>`;
  const beat = many ? 34 : 58;     // both hands: widths follow the beats, so what sounds together lines up
  const pair = r => `<div class="pair">${[false, true].map(left => `<div class="line">${withRests(r).filter(n => !!n.left === left).map(n => tile(n, n.len * beat - 5)).join('')}</div>`).join('')}</div>`;
  return `<div class="tiles ${many ? 'many' : ''}" id="tiles">${rows.map(r => r.two ? pair(r) : row(withRests(r))).join('')}</div>`;
};
function drawTurn() {
  tiles(); dots(R.n); const g = group(R.n), held = ringing(R.n), hide = item().read && !R.peek, n = R.notes[R.n], rest = withRests(R.lines[n.line]).some(q => q.rest && q.at + q.len === n.at + startAt());
  mark('want', hide ? [] : g.map(n => n.key)); mark('on', held.map(n => n.key));
  const one = n => `<b>${nameOf(n.key)}</b><span>${n.left ? 'Left hand' : 'Right hand'}<br>finger ${n.finger}</span>`;
  $('cue').innerHTML = hide ? '<span>Read the green note.<br>Play it.</span>' : (rest ? '<em>Rest first</em>' : '') + g.map(one).join('<em>and</em>') + (held.length ? '<em>keep holding ' + nameOf(held[0].key) + '</em>' : '');
  $('hint').textContent = R.hint;
}
function drawRun() {
  $('home').hidden = true; $('run').hidden = false;
  const it = item(), play = it.t === 'play' && !R.end, st = $('stage'), loud = S.mode === 'loud';
  $('head').innerHTML = `${btn('home', 'Home')}<h1>${R.name}${R.song || R.end ? '' : `, step ${R.i + 1} of ${R.items.length}`}</h1>${modeSeg()}`;
  $('tools').innerHTML = (play && R.lines.length > 1 ? R.lines.map((l, i) => btn('sel:' + i, i + 1, '', press(R.sel === i) + ` aria-label="Line ${i + 1}"`)).join('') + btn('sel:all', 'Whole song', '', press(R.sel === 'all')) : '')
    + (play ? [['Slow', 50], ['Medium', 70], ['Fast', 95]].map(([l, b]) => btn('bpm:' + b, l, '', press(P().bpm === b))).join('') + btn('sound', 'iPad sound: ' + (S.sound[S.mode] ? 'on' : 'off'), '', press(S.sound[S.mode])) : btn('voice', S.voice ? 'Voice: on' : 'Voice: off'))
    + (loud && mic && !R.end ? '<span class="ear"><span>Listening</span><i id="meter"></i></span>' : '');
  st.className = play && R.stage === 'fall' ? 'lane' : ''; wipe(); dotted = null; if (play) dots(R.n); else fingers();
  const needMic = `<div class="row mid">${btn('mic', micBusy ? 'Starting' : 'Turn on listening', 'go big')}</div><p class="hint">${micNote}</p>`;
  if (R.end) {
    const me = LESSONS.find(l => l.id === R.id) || SONGS.find(s => s.id === R.id), song = SONGS.find(s => s.id === me.song), n = R.song ? (me.after ? LESSONS[me.after] : null) : LESSONS[LESSONS.indexOf(me) + 1];
    st.innerHTML = `<div class="pic pop">${PICS.bow}</div><p class="say">${R.song ? 'You played ' + R.name + '!' : 'Lesson finished. You earned a star!'}</p><div class="row mid">${song ? btn('open:' + song.id, 'Play ' + song.name, 'go big') : ''}${n ? btn('open:' + n.id, 'Next lesson', song ? 'big' : 'go big') : ''}${btn('open:' + R.id, 'Play it again', 'big')}${btn('home', 'Home', 'big')}</div>`;
  } else if (it.t === 'card') {
    st.innerHTML = `<div class="pic">${PICS[it.pic]}</div><p class="say">${it.say}</p><div class="row mid">${btn('again', 'Say it again', 'big')}${btn('next', 'Next', 'go huge')}</div>`;
  } else if (it.t === 'hand') {
    st.innerHTML = `<div class="pic">${PICS.ball}</div><p class="say">Hand check! Round hand, level wrist, soft shoulders.</p><p style="margin:0">Show a grown-up your hands on the keys.</p><div class="row mid">${btn('next', 'Looks good', 'go huge')}</div>`;
  } else if (it.t === 'find') {
    const won = R.stage === 'won', left = it.keys.length - R.found.length;
    mark('found', R.found); if (R.show && !won) mark('want', it.keys.filter(k => !R.found.includes(k)));
    st.innerHTML = won ? wonView() : (it.staff ? `<div class="pic one">${PICS.staff([{ name: it.staff, len: 1 }])}</div>` : '') + `<p class="say">${it.say}</p>` + (loud && !mic ? needMic : `${loud && it.keys.length > 1 ? `<p style="margin:0">${left} to go</p>` : ''}<p class="hint" id="hint">${R.hint}</p>`)
      + `<div class="row mid">${R.show ? '' : btn('show', 'Show me', 'big')}${loud && mic ? btn('next', 'Skip', 'big') : btn('next', 'I played it', loud ? 'big' : 'go big')}</div>`;
  } else if (R.stage === 'fall') {
    st.innerHTML = `<canvas id="cv"></canvas><div id="msg"></div>${btn('played', 'I played it', 'floatbtn')}`;
    $('tools').insertAdjacentHTML('afterbegin', btn('fall', R.playing ? 'Pause' : 'Play', 'go', 'id="fallbtn"') + btn('rewind', 'Start again'));
    size(); paint();
  } else if (R.stage === 'won') st.innerHTML = wonView();
  else {
    const head = `<p class="say">${R.song ? (R.sel === 'all' ? 'The whole song' : 'Line ' + (R.sel + 1)) : it.name}</p>`;
    if (R.stage === 'ready' && !loud) { mark('want', R.notes[0].key); st.innerHTML = head + tileRows() + `<p style="margin:0">Start on the green key. Read and play.</p><div class="row mid">${btn('played', 'I played it', 'go big')}${btn('watch', 'Show me', 'big')}</div>`; }
    else if (R.stage === 'ready') { mark('want', group(0).map(n => n.key)); st.innerHTML = head + tileRows() + (it.read ? `<div class="row mid">${btn('turn', 'My turn', 'go big')}${btn('watch', 'Hear it', 'big')}</div>` : `<div class="row mid">${btn('watch', 'Watch first', 'go big')}${btn('turn', 'My turn', 'big')}</div>`); }
    else if (R.stage === 'watch') { st.innerHTML = `<p class="say">Watch and listen</p>` + tileRows() + `<div class="row mid">${loud ? btn('turn', 'My turn now', 'big') : btn('redo', 'Stop', 'big')}</div>`; tiles(); }
    else if (!mic) { st.innerHTML = head + tileRows() + needMic + `<div class="row mid">${btn('played', 'I played it', 'big')}</div>`; mark('want', group(0).map(n => n.key)); }
    else { st.innerHTML = `${tileRows()}<div class="cue" id="cue"></div><p class="hint" id="hint"></p><div class="row mid">${it.read ? btn('peek', 'Show me the key') : ''}${btn('watch', it.read ? 'Hear it' : 'Show me again')}${btn('skipnote', 'Skip this note')}</div>`; drawTurn(); }
  }
}
const wonView = () => `<div class="pic pop">${PICS.buddy}</div><p class="say">You played it!</p><div class="row mid">${btn('redo', 'Play it again', 'big')}${btn('next', R.song && R.sel !== 'all' ? (R.sel + 1 < R.lines.length ? 'Next line' : 'Whole song') : 'Next', 'go huge' + (R.auto ? ' fill' : ''))}</div>`;

/* ---- Falling notes ---- */
const LEAD = 4; let W = 0, H = 0, g = null;
const endAt = () => Math.max(...R.notes.map(n => n.at + n.len));
function size() { const c = $('cv'); if (!c) return; const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; c.width = W * d; c.height = H * d; g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); }
function paint() {
  if (!$('cv') || !W || !H) return;
  const beat = H / LEAD, it = item(), bar = it.bar || 4, first = startAt(), X = p => p * W / 100;
  g.clearRect(0, 0, W, H);
  for (const k of new Set(R.notes.map(n => n.key))) { const [l, w] = box(k); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(X(l), 0, X(w), H); }
  for (let b = Math.ceil(R.pos); b <= R.pos + LEAD; b++) { const strong = (((b + first - (it.up || 0)) % bar) + bar) % bar === 0; g.fillStyle = strong ? 'rgba(255,255,255,.45)' : 'rgba(255,255,255,.16)'; g.fillRect(0, H - (b - R.pos) * beat - 1, W, 2); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const n of R.notes) {
    const y1 = Math.min(H, H - (n.at - R.pos) * beat), y0 = H - (n.at + n.len - R.pos) * beat;
    if (y1 < 0 || n.at + n.len < R.pos) continue;
    const [l, w] = box(n.key), x = X(l) + 1, ww = X(w) - 2, top = Math.max(y0 + 3, -20), h = y1 - top - 2;
    if (h <= 0) continue;
    g.fillStyle = n.at <= R.pos ? '#fff3bf' : n.left ? '#9cc9ff' : '#ffd23f'; g.beginPath(); g.roundRect(x, top, ww, h, Math.min(10, ww / 3, h / 2)); g.fill();
    const t = nameOf(n.key), fs = Math.min(30, ww * (t.length > 1 ? .62 : .72), Math.max(14, h * .8));
    g.fillStyle = '#2b0713'; g.font = `700 ${fs}px Fredoka,sans-serif`; if (h >= fs * .8) g.fillText(t, x + ww / 2, y1 - (h / 2 > fs ? fs * .75 : h / 2) - 1);
  }
  const now = R.notes.filter(n => R.pos >= n.at && R.pos < n.at + n.len * .88), f = R.notes[0], idle = !R.playing && R.pos <= -LEAD;
  const up = R.notes.findIndex(n => n.at + n.len / 2 > R.pos); dots(up < 0 ? R.notes.length : up);   // look ahead from the middle of each note
  mark('on', now.map(n => n.key)); mark('want', idle ? group(0).map(n => n.key) : []);
  document.querySelector('#stage [data-a=played]').className = !R.playing && R.pos >= endAt() ? 'go huge endbtn' : 'floatbtn';
  $('msg').textContent = idle ? (group(0).length > 1 ? 'Both hands on the green keys. Tap Play.' : `${f.left ? 'Left' : 'Right'} hand, finger ${f.finger} on the green key. Tap Play.`) : !R.playing && R.pos >= endAt() ? 'You made it to the end!' : !R.playing ? 'Paused' : R.pos < 0 ? String(Math.ceil(-R.pos)) : '';
}
function fall() {
  if (R.playing) { R.playing = false; $('fallbtn').textContent = 'Play'; paint(); return; }
  if (R.pos >= endAt()) { R.pos = -LEAD; R.idx = 0; }
  R.playing = true; $('fallbtn').textContent = 'Pause'; const me = R, run = R.play = {}; let last = performance.now();
  const tick = now => {
    if (R !== me || !R.playing || R.play !== run) return;
    R.pos += Math.min(.1, Math.max(0, now - last) / 1000) * P().bpm / 60; last = now;
    while (R.idx < R.notes.length && R.notes[R.idx].at <= R.pos) { const n = R.notes[R.idx++]; tone(n.key, n.len * 60 / P().bpm); }
    if (R.pos >= endAt()) { R.playing = false; $('fallbtn').textContent = 'Play'; }
    paint(); if (R.playing) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/* ---- For grown-ups ---- */
let matching = false, sure = false, check = null;
const dB = v => Math.round(20 * Math.log10(v + 1e-6));
function soundCheck(n, now) { // says whether a note came through, and how it compares with the room
  const e = mic.ear, box = $('check'); if (!box) return;
  if (e.run && e.run.t !== check.t && now - e.run.t < 100) check = { t: e.run.t, peak: 0, room: e.quiet, heard: '' };
  if (!check.t) return;
  if (now - check.t < 700) check.peak = Math.max(check.peak, e.level);
  if (n && now - check.t < 900) check.heard = sayKey(((n.midi - S.base) % 12 + 12) % 12);
  const text = check.heard ? `Heard ${check.heard}. That is loud enough.` : now - check.t > 900 ? 'I heard a sound, but not a clear note. Turn the keyboard up a little or move the iPad closer.' : '';
  if (text) box.textContent = `${text} (note ${dB(check.peak)}, room ${dB(check.room)})`;
}
function grown(msg = '') {
  $('grown').innerHTML = `<h2>For grown-ups</h2>
  <h3>Setting up</h3><p>Out loud: headphones unplugged, plain piano sound, reverb off, iPad right beside the speakers. Headphones: plug them into the keyboard. They carry the keyboard only, not the iPad.</p>
  <p>The keyboard switches itself off after a few quiet minutes. Holding TONE while turning it on stops that.</p>
  <h3>Your part</h3><p>Ten minutes is plenty. Sit close for the first weeks. The app can't see hands, so check for round fingers, a level wrist and soft shoulders.</p>
  <p>When both hands press together, I can only be sure of one of the two notes. Watch that both hands really play.</p>
  <h3>Is the keyboard loud enough?</h3><p>${mic ? 'Tap the button, then play one note at the volume you like. Try again with the keyboard a little quieter to find how low you can go.' : 'Turn on listening from the home screen first, then come back here for a sound check.'}</p>
  ${mic ? `<div class="row">${btn('check', 'Sound check')}<span id="check">${check ? 'Listening. Play one note.' : ''}</span></div>` : ''}
  <h3>If the green key won't move on</h3><p>${mic ? 'Tap the button, then press the far left key once. The app learns how the keyboard is set.' : 'Turn on listening from the home screen first, then come back here to match the keyboard.'}</p>
  <div class="row">${mic ? btn('match', matching ? 'Now press the far left key' : 'Match my keyboard') : ''}<span>${msg}</span></div>
  <h3>Lessons from a real teacher</h3><p>Hoffman Academy is a separate website with free video lessons. A good match after lesson 6 here.</p><p><a class="btn" href="https://www.hoffmanacademy.com/" target="_blank" rel="noopener">Open Hoffman Academy</a></p>
  <h3>Players</h3><p>Names and stars are kept on this iPad only, in this browser. Clearing Safari's website data erases them, and Safari may erase them too if nobody taps in the app for a week.</p>
  ${S.players.map((p, i) => `<div class="row pl"><b>${esc(p.name || 'Player ' + (i + 1))}</b><span>${starsOf(p)} of ${LESSONS.length + SONGS.length} stars</span>${btn('rename:' + i, 'Change')}${S.players.length > 1 ? btn('remove:' + i, gone === i ? 'Tap again to remove for good' : 'Remove') : ''}</div>`).join('')}
  <h3>The screen</h3><p>${lock ? 'The app is keeping the screen bright. After 10 minutes with no taps or notes, the iPad can go to sleep.' : 'The app could not keep the screen bright. Tap anywhere and open this again. If it still says this, open Settings on the iPad, then Display &amp; Brightness, then Auto-Lock, and pick a longer time.'}</p>
  <div class="row">${btn('clear', sure ? 'Tap again to erase them' : 'Erase stars for ' + esc(P().name || 'this player'))}${btn('close', 'Close')}</div>`;
  if (!$('grown').open) $('grown').showModal();
}
function matched(m) {
  matching = false;
  if (((m % 12) + 12) % 12 === 5) { S.base = m; save(); grown('Matched. Thank you!'); } else grown('That did not sound like an F. Try again, a little louder.');
}
$('grown').addEventListener('close', () => { matching = sure = false; gone = -1; check = null; draw(); });

/* ---- Keep the screen bright while someone is playing ---- */
const IDLE = 10 * 60000; let lock = null, asking = false, used = performance.now();
async function awake() {
  used = performance.now(); if (lock || asking || document.hidden || !navigator.wakeLock) return;
  asking = true;
  try { const l = await navigator.wakeLock.request('screen'); lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); if (l.released) lock = null; } catch (e) {}
  asking = false;
}
const rest = () => { if (lock && performance.now() - used > IDLE) lock.release().catch(() => {}); };
setInterval(rest, 30000);

/* ---- Taps ---- */
const DO = {
  players: () => { hush(); picker(); }, pick: i => { S.who = +i; save(); picked(); who.close(); drawHome(); }, edit: i => edit(+i), color: x => edit(form.i, +x),
  rename: i => { $('grown').close(); edit(+i); },
  remove: i => { i = +i; if (gone !== i) { gone = i; grown(); return; } gone = -1; S.players.splice(i, 1); if (S.who > i || !S.players[S.who]) S.who = Math.max(0, S.who - 1); save(); grown('Player removed.'); },
  home, next, grown: () => { hush(); if (R) { clearTimeout(R.timer); } grown(); }, close: () => $('grown').close(),
  open: id => open(id), again: () => speak(item().say), show: () => { R.show = true; draw(); },
  watch, turn: () => { clearTimeout(R.timer); hush(); wipe(); turn(); }, redo: () => { if (item().t === 'play') begin('turn'); else start(); },
  skipnote: right, peek: () => { R.peek = true; drawTurn(); }, played: win, fall, rewind: () => { R.playing = false; begin(); },
  sel: v => { R.sel = v === 'all' ? v : +v; begin(); }, bpm: v => { P().bpm = +v; save(); document.querySelectorAll('[data-a^="bpm:"]').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === 'bpm:' + v)); },
  sound: b => { S.sound[S.mode] = !S.sound[S.mode]; save(); const e = document.querySelector('[data-a=sound]'); e.textContent = 'iPad sound: ' + (S.sound[S.mode] ? 'on' : 'off'); e.setAttribute('aria-pressed', S.sound[S.mode]); },
  voice: () => { S.voice = !S.voice; save(); hush(); draw(); },
  mic: micOn, unmute, check: () => { check = { t: 0 }; matching = false; grown(); }, match: () => { matching = true; check = null; grown(); }, clear: () => { if (!sure) { sure = true; grown(); return; } sure = false; P().done = {}; save(); grown('Stars erased.'); },
  mode: m => { if (S.mode === m) return; S.mode = m; save(); if (m === 'phones') { wanted = false; micOff(); session('playback'); } else session('auto'); if (R && !R.end && item().t === 'play') begin(); else draw(); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); awake(); if (!b) return; const [a, v] = b.dataset.a.split(':'); if (a !== 'unmute') wakeSound(); DO[a](v); });
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { awake(); if (wanted && S.mode === 'loud') micOn(); return; } hush(); micOff();
  if (R) { clearTimeout(R.timer); R.playing = R.auto = false; if (R.stage === 'watch') R.stage = 'ready'; } draw();
});
const ro = new ResizeObserver(() => { if (R?.stage === 'fall') { size(); paint(); } }); ro.observe($('stage'));
document.fonts?.ready.then(() => { if (R?.stage === 'fall') paint(); });
if (S.mode === 'phones') session('playback');
const was = here(); if (was?.id) open(was.id, was.i); else drawHome();
if (!R) { if (!P().name) edit(S.who); else if (S.players.length > 1 && !picked(true)) picker(); }
awake(); try { navigator.storage?.persist?.().catch(() => {}); } catch (e) {}
window.__state = () => ({ R, S, P: P(), lock: !!lock, idle: ms => { used -= ms; rest(); }, mic: !!mic, track: mic?.track, deafFor: deaf - performance.now(), talking: !!line });     // for tests
}
