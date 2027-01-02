/* Notes, keys and the ear. Key 0 is the far left F of a 44 key keyboard, key 43 the far right C. */
const NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
const KEYS = 44, pcOf = k => (5 + k) % 12, nameOf = k => NAMES[pcOf(k)], black = k => nameOf(k).length > 1;
const sayKey = k => nameOf(k).replace('♯', ' sharp');
const WHITES = [...Array(KEYS).keys()].filter(k => !black(k)), WW = 100 / WHITES.length;
const box = k => { // left edge and width of a key, in percent
  if (!black(k)) return [WHITES.indexOf(k) * WW, WW];
  const w = WW * .6; return [(WHITES.indexOf(k - 1) + 1) * WW - w / 2, w];
};
const SPOT = { C: 19, 'C#': 20, D: 21, 'D#': 22, E: 23, F: 24, 'F#': 25, G: 26, 'G#': 27, A: 28, 'A#': 29, B: 30, c: 31, g: 14, a: 16, b: 18, d: 33 };
/* "E3 C1*2" becomes [{key, finger, len, at, left}], with .rests, .from and .end.
   r is a rest. L and R switch hands inside a line. " & " adds a second part that plays at the same time. */
function parse(line, from = 0) {
  const notes = [], rests = []; let end = from;
  for (const part of line.split(' & ')) {
    let at = from, left = false;
    for (const w of part.trim().split(/\s+/)) {
      if (w === 'L' || w === 'R') { left = w === 'L'; continue; }
      const q = w.match(/^r(?:\*([\d.]+))?$/), m = w.match(/^([A-Ga-g]#?)([1-5])(?:\*([\d.]+))?$/);
      if (q) { const len = +(q[1] || 1); rests.push({ rest: true, len, at, left }); at += len; continue; }
      if (!m || SPOT[m[1]] === undefined) throw new Error('Bad note ' + w);
      const n = { key: SPOT[m[1]] - (left ? 12 : 0), finger: +m[2], len: +(m[3] || 1), at, left };
      at += n.len; notes.push(n);
    }
    end = Math.max(end, at);
  }
  notes.sort((a, b) => a.at - b.at || a.left - b.left);
  return Object.assign(notes, { rests, from, end, two: line.includes(' & ') });
}
const parseAll = lines => { let at = 0; return lines.map(l => { const r = parse(l, at); at = r.end; return r; }); };

const CLEAR = .72;
/* Pitch finder: how well does the sound match itself a moment later? First strong match wins. */
function pitch(x, rate) {
  const W = 2048, lo = Math.floor(rate / 4600), hi = Math.min(Math.ceil(rate / 78), x.length - W - 1), n = new Float32Array(hi + 2);
  let m0 = 0; for (let i = 0; i < W; i++) m0 += x[i] * x[i];
  let mt = m0;
  for (let t = 0; t <= hi + 1; t++) {
    if (t) { const a = x[t - 1], b = x[t + W - 1]; mt += b * b - a * a; }
    let s = 0; for (let i = 0; i < W; i++) s += x[i] * x[i + t];
    n[t] = 2 * s / (m0 + mt + 1e-12);
  }
  let t = 1; while (t <= hi && n[t] > 0) t++;
  const peaks = []; let best = 0;
  while (t <= hi) {
    while (t <= hi && n[t] <= 0) t++;
    let p = t;
    while (t <= hi && n[t] > 0) { if (n[t] > n[p]) p = t; t++; }
    if (p >= lo && p < hi && n[p] > n[p - 1] && n[p] >= n[p + 1]) {
      const a = n[p - 1], b = n[p], c = n[p + 1], v = b - (a - c) ** 2 / (8 * (a - 2 * b + c) || 1);
      peaks.push([p, v]); best = Math.max(best, v);
    }
  }
  if (best < CLEAR) return null;
  const p = peaks.find(q => q[1] >= best * .93)[0], a = n[p - 1], b = n[p], c = n[p + 1];
  return { f: rate / (p + (a - c) / (2 * (a - 2 * b + c) || 1)), clear: b };
}
const semis = f => 69 + 12 * Math.log2(f / 440), midiOf = f => Math.round(semis(f));

/* Turns a stream of sound into notes. feed() returns {midi, fresh, clear} when a note is sure:
   fresh = a key was struck; not fresh = the sound slid to another note without a clear strike.
   Loudness is judged against the room, so soft notes count in a quiet room. A keyboard note also holds
   perfectly still, where a voice wobbles and slides, so only steady sounds are taken as notes. */
const FLOOR = .0003, STEADY = .1;
class Ear {
  constructor() { this.quiet = .002; this.hist = []; this.run = null; this.level = 0; }
  feed(x, rate, now) {
    let s = 0; for (let i = x.length - 1024; i < x.length; i++) s += x[i] * x[i];
    const L = this.level = Math.sqrt(s / 1024);
    this.quiet = L < this.quiet ? L * .3 + this.quiet * .7 : Math.min(this.quiet * 1.0015, .02);
    const gate = Math.max(FLOOR, this.quiet * 2);
    this.hist.push([now, L]); while (now - this.hist[0][0] > 140) this.hist.shift();
    const jump = L > gate && L > 1.6 * Math.min(...this.hist.map(h => h[1]));
    if (jump && (!this.run || now - this.run.t > 200)) this.run = { t: now, midi: null, at: [], said: null };
    const p = L > gate ? pitch(x, rate) : null;
    if (!p) return null;
    const v = semis(p.f), m = Math.round(v), r = this.run = this.run || { t: now, midi: null, at: [], said: null };
    if (r.midi !== m) { r.midi = m; r.at = []; }
    r.at.push(v);
    const need = r.said === null ? 4 : r.said !== m ? 6 : 0, last = r.at.slice(-need);
    if (!need || last.length < need || Math.max(...last) - Math.min(...last) > STEADY) return null;
    const fresh = r.said === null; r.said = m; return { midi: m, fresh, clear: p.clear };
  }
}
