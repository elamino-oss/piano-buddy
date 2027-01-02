/* Our own simple drawings */
const PICS = (() => {
  const skin = '#f2b98d', line = '#2b0713';
  const hand = (x, flip, on) => { // five rounded fingers and a palm; thumb is 1
    const f = [[8, 92, 24, 62, -38, 1], [36, 34, 24, 90, -6, 2], [64, 20, 24, 104, 0, 3], [92, 32, 24, 92, 5, 4], [119, 58, 21, 68, 13, 5]];
    const g = f.map(([a, b, w, h, r, n]) => `<g transform="rotate(${r} ${a + w / 2} ${b + h})"><rect x="${a}" y="${b}" width="${w}" height="${h + 30}" rx="${w / 2}" fill="${skin}" stroke="${line}" stroke-width="3"/><g transform="translate(${a + w / 2} ${b + 15})"><circle r="14" fill="${!on || on.includes(n) ? '#ffd23f' : '#fff'}" stroke="${line}" stroke-width="2.5"/><text transform="rotate(${-r}) ${flip ? 'scale(-1 1)' : ''}" y="7" text-anchor="middle" font-size="19" font-weight="700" fill="${line}">${n}</text></g></g>`).join('');
    return `<g transform="translate(${x} 0) ${flip ? 'translate(152 0) scale(-1 1)' : ''}">${g}<path d="M22 150Q20 112 40 116H124Q142 116 138 150L130 192Q128 206 112 206H58Q44 206 38 192Z" fill="${skin}" stroke="${line}" stroke-width="3"/><path d="M36 120H126V150H34Z" fill="${skin}"/></g>`;
  };
  const keys = (n, blacks, marks = {}, w = 38) => `<g>${[...Array(n).keys()].map(i => `<rect x="${i * w}" width="${w}" height="150" rx="4" fill="${marks['w' + i] || '#fff'}" stroke="${line}" stroke-width="2.5"/>`).join('')}${blacks.map(i => `<rect x="${(i + 1) * w - 12}" width="24" height="92" rx="3" fill="${marks['b' + i] || line}" stroke="${line}" stroke-width="2.5"/>`).join('')}</g>`;
  const svg = (w, h, s) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" font-family="Fredoka,sans-serif">${s}</svg>`;
  const word = (x, y, t, c = '#fff', s = 24) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="700" fill="${c}">${t}</text>`;
  const buddy = (x = 0, y = 0, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M92 92V12Q96 34 122 42 138 50 128 76 126 58 104 52V92Z" fill="#ffd23f" stroke="${line}" stroke-width="4" stroke-linejoin="round"/><ellipse cx="62" cy="100" rx="46" ry="36" fill="#ffd23f" stroke="${line}" stroke-width="4"/><circle cx="46" cy="94" r="5.5" fill="${line}"/><circle cx="76" cy="94" r="5.5" fill="${line}"/><path d="M50 107Q61 119 72 107" fill="none" stroke="${line}" stroke-width="4" stroke-linecap="round"/><circle cx="36" cy="106" r="6" fill="#ff8d7a"/><circle cx="87" cy="106" r="6" fill="#ff8d7a"/></g>`;
  /* Notes on five lines. Our own clef: a curl around the G line */
  const STEP = { C: -2, D: -1, E: 0, F: 1, G: 2, A: 3 };
  const staff = (items, cur = -1, k = 1) => { // items: [{name, len, rest}], cur = how many are done
    const gap = 44, y = s => 78 - s * 8, w = 62 + items.length * gap;
    const lines = [0, 2, 4, 6, 8].map(s => `<path d="M6 ${y(s)}H${w - 4}" stroke="${line}" stroke-width="2"/>`).join('');
    const clef = `<path d="M30 62C22 62 22 74 32 74 46 74 46 53 31 53 14 53 14 79 33 79 52 79 48 44 38 30 30 19 36 4 41 10 48 20 22 36 22 60M36 22 43 96C44 106 30 106 31 97" transform="translate(-4 0)" fill="none" stroke="${line}" stroke-width="3.6" stroke-linecap="round"/>`;
    const notes = items.map((n, i) => {
      const x = 76 + i * gap, c = i === cur ? '#0b7a5c' : line;
      if (n.rest) return `<path d="M${x - 5} 30 ${x + 5} 44 ${x - 3} 54 ${x + 6} 68Q${x - 8} 62 ${x + 1} 78" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
      const s = STEP[n.name], Y = y(s), hollow = n.len >= 2;
      return (s === -2 ? `<path d="M${x - 15} ${Y}H${x + 15}" stroke="${c}" stroke-width="2.5"/>` : '')
        + `<ellipse cx="${x}" cy="${Y}" rx="9.5" ry="7" transform="rotate(-18 ${x} ${Y})" fill="${hollow ? '#fff' : c}" stroke="${c}" stroke-width="${hollow ? 3.4 : 1.5}"/>`
        + (n.len < 4 ? `<path d="M${x + 8.5} ${Y - 3}V${Y - 46}${n.len < 1 ? 'q2 12 11 20' : ''}" fill="none" stroke="${c}" stroke-width="2.8"/>` : '')
        + (n.len === 1.5 || n.len === 3 ? `<circle cx="${x + 16}" cy="${Y - 4}" r="2.8" fill="${c}"/>` : '');
    }).join('');
    const back = items.map((n, i) => i > cur ? '' : `<rect x="${57 + i * gap}" y="4" width="38" height="104" rx="10" fill="${i === cur ? '#7be0c3' : '#ffd23f'}"/>`).join('');
    return `<svg class="staff" viewBox="0 0 ${w} 112" style="aspect-ratio:${w}/112" aria-hidden="true"><rect width="${w}" height="112" rx="12" fill="#fff"/>${back}${lines}${clef}${notes}</svg>`;
  };
  return { staff,
    rest: svg(330, 130, [10, 84, 232].map(x => `<rect x="${x}" y="24" width="62" height="54" rx="12" fill="#ffd23f"/>`).join('') + `<rect x="159" y="25.5" width="60" height="51" rx="12" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/><path d="M184 32 194 46 186 54 195 66Q181 61 190 74" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` + word(41, 60, '1', line) + word(115, 60, '2', line) + word(263, 60, '4', line) + word(189, 110, 'shh, 3')),
    three: svg(330, 130, [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${32 + i * 53}" cy="56" r="${i % 3 ? 17 : 25}" fill="${i % 3 ? '#fff' : '#ffd23f'}"/>` + word(32 + i * 53, 64, i % 3 + 1, line) + (i % 3 ? '' : word(32 + i * 53, 112, 'strong', '#fff', 18))).join('')),
    gplace: svg(346, 190, keys(9, [0, 1, 3, 4, 5, 7], { w4: '#ffd23f', w5: '#fff3bf', w6: '#fff3bf', w7: '#fff3bf', w8: '#fff3bf' }) + word(19, 138, 'C', line, 20) + [1, 2, 3, 4, 5].map((f, i) => word(171 + i * 38, 138, f, line)).join('') + word(171, 180, 'G') + word(44, 180, 'middle C', '#fff', 18)),
    dplace: svg(270, 190, keys(7, [0, 1, 3, 4, 5], { w1: '#ffd23f', w2: '#fff3bf', w3: '#fff3bf', w4: '#fff3bf', w5: '#fff3bf' }) + [1, 2, 3, 4, 5].map((f, i) => word(57 + i * 38, 138, f, line)).join('') + word(57, 180, 'D') + word(209, 180, 'A')),
    staffC: staff([{ name: 'C', len: 1 }]), staffG: staff([{ name: 'G', len: 1 }]), steps: staff(['C', 'D', 'E'].map(name => ({ name, len: 1 }))),
    buddy: svg(140, 145, buddy()),
    bow: svg(300, 190, `<ellipse cx="150" cy="172" rx="130" ry="14" fill="#360817"/>${buddy(70, 20, 1.05)}${[[30, 50], [255, 40], [268, 110], [22, 118]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0-14 4-4 14-4 6 3 9 13 0 7-9 13-6 3-14-4-4-4Z" fill="#7be0c3"/>`).join('')}`),
    hands: svg(396, 240, hand(5, true) + hand(240, false) + word(76, 234, 'Left') + word(320, 234, 'Right')),
    right: svg(200, 215, hand(42, false)),
    left: svg(200, 215, hand(6, true)),
    sit: svg(330, 230, `<rect x="205" y="112" width="112" height="16" rx="4" fill="#fff" stroke="${line}" stroke-width="3"/><rect x="225" y="128" width="8" height="88" fill="#360817"/><rect x="292" y="128" width="8" height="88" fill="#360817"/><rect x="60" y="146" width="92" height="14" rx="5" fill="#ffd23f" stroke="${line}" stroke-width="3"/><path d="M74 160V216M138 160V216" stroke="#ffd23f" stroke-width="8"/><rect x="164" y="198" width="50" height="18" rx="4" fill="#7be0c3" stroke="${line}" stroke-width="3"/><path d="M108 140H172V192" fill="none" stroke="#3b6fd4" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/><path d="M168 192H190" stroke="${line}" stroke-width="14" stroke-linecap="round"/><rect x="88" y="66" width="40" height="82" rx="18" fill="#ff8d7a" stroke="${line}" stroke-width="3"/><path d="M110 84 140 112H206" fill="none" stroke="${skin}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><circle cx="110" cy="38" r="26" fill="${skin}" stroke="${line}" stroke-width="3"/><path d="M84 44Q78 8 112 10 134 12 135 28 112 30 104 24 102 46 90 58Z" fill="#6b3a1f"/><circle cx="122" cy="38" r="3" fill="${line}"/><path d="M116 50Q123 54 128 48" fill="none" stroke="${line}" stroke-width="3" stroke-linecap="round"/><path d="M50 60V148" stroke="#7be0c3" stroke-width="5" stroke-dasharray="4 9" stroke-linecap="round"/>`),
    ball: svg(300, 200, `<rect x="20" y="164" width="260" height="22" rx="4" fill="#fff" stroke="${line}" stroke-width="3"/><circle cx="178" cy="120" r="42" fill="#7be0c3" stroke="${line}" stroke-width="3"/><path d="M28 98Q70 84 104 76 160 48 204 66 236 82 236 124L234 154" fill="none" stroke="${line}" stroke-width="35" stroke-linecap="round" stroke-linejoin="round"/><path d="M28 98Q70 84 104 76 160 48 204 66 236 82 236 124L234 154" fill="none" stroke="${skin}" stroke-width="29" stroke-linecap="round" stroke-linejoin="round"/><path d="M116 88Q130 112 128 150" fill="none" stroke="${line}" stroke-width="29" stroke-linecap="round"/><path d="M112 82Q130 112 128 150" fill="none" stroke="${skin}" stroke-width="23" stroke-linecap="round"/>`),
    groups: svg(270, 190, keys(7, [0, 1, 3, 4, 5], { b0: '#ffd23f', b1: '#ffd23f', b3: '#7be0c3', b4: '#7be0c3', b5: '#7be0c3' }) + word(57, 180, 'two') + word(190, 180, 'three')),
    findc: svg(270, 190, keys(7, [0, 1, 3, 4, 5], { w0: '#ffd23f' }) + word(19, 138, 'C', line) + word(38, 180, 'Here!')),
    updown: svg(300, 170, `<path d="M20 128H270M245 106 272 128 245 150" fill="none" stroke="#ffd23f" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>${[0, 1, 2, 3, 4].map(i => `<circle cx="${40 + i * 50}" cy="${96 - i * 17}" r="13" fill="${i > 2 ? '#7be0c3' : '#fff'}"/>`).join('')}` + word(46, 160, 'low') + word(214, 160, 'high')),
    long: svg(330, 130, [[10, 62], [84, 62], [158, 160]].map(([x, w]) => `<rect x="${x}" y="24" width="${w}" height="54" rx="12" fill="#ffd23f"/>`).join('') + word(41, 60, '1', line) + word(115, 60, '1', line) + word(238, 60, '1, 2', line) + word(41, 110, 'short') + word(115, 110, 'short') + word(238, 110, 'long'))
  };
})();
