import { btn, buttons, C, h, note, readouts, row, seg, svg, text } from '../kit';

export default function (host: HTMLElement) {
  let M = 7;
  let how = 'chain';
  let keys: string[] = [];
  let hot = -1;
  const sum = (s: string) => [...s].reduce((a, c) => a + c.charCodeAt(0), 0);
  const pic = svg(640, 270, 'The buckets of a hash table', 460);
  const r = readouts('Keys', 'Buckets', 'Load factor', 'Collisions');
  const n = note();
  const inp = h('input', { class: 'wg-input', value: 'Gita', maxlength: 8, style: 'width:9rem', 'aria-label': 'Key' });
  const build = () => {
    const t: string[][] = Array.from({ length: M }, () => []);
    let col = 0;
    for (const k of keys) {
      let i = sum(k) % M;
      if (t[i].length) col += 1;
      if (how === 'probe') while (t[i].length) i = (i + 1) % M;
      t[i].push(k);
    }
    return { t, col };
  };
  const draw = () => {
    const { t, col } = build();
    const rh = Math.min(36, 258 / M);
    let o = '';
    t.forEach((b, i) => {
      const y = 6 + i * rh;
      o += text(20, y + rh / 2 + 5, i, 'mono') + `<rect x="36" y="${y}" width="${how === 'chain' ? 44 : 110}" height="${rh - 5}" rx="4" fill="${i === hot ? C.mint : b.length ? C.lilac : '#fff'}" stroke="${i === hot ? C.green : C.line}" stroke-width="${i === hot ? 3 : 1.5}"/>`;
      if (how === 'chain') b.forEach((k, j) => { const x = 104 + j * 112; o += `<line x1="${x - 26}" x2="${x - 3}" y1="${y + rh / 2 - 3}" y2="${y + rh / 2 - 3}" stroke="${C.green}" stroke-width="2"/><rect x="${x}" y="${y}" width="86" height="${rh - 5}" rx="4" fill="${C.lilac}" stroke="${C.purple}"/>` + text(x + 43, y + rh / 2 + 2, k, 'mono'); });
      else if (b[0]) o += text(91, y + rh / 2 + 2, b[0], 'mono') + text(160, y + rh / 2 + 2, sum(b[0]) % M === i ? 'in its own bucket' : `belongs in ${sum(b[0]) % M}, moved along`, 'small', 'start');
    });
    pic.draw(o);
    r.set({ Keys: keys.length, Buckets: M, 'Load factor': (keys.length / M).toFixed(2), Collisions: col });
  };
  const add = () => {
    const k = inp.value.trim();
    if (!k) return;
    if (keys.includes(k)) { hot = -1; n.set(`<strong>${k}</strong> is already there. Keys are unique, so a dictionary would replace its value.`); return draw(); }
    if (how === 'probe' && keys.length === M) { n.set('Every bucket is full. A real table would have resized long before this.'); return; }
    const home = sum(k) % M;
    const clash = build().t[home].length > 0;
    keys.push(k);
    hot = build().t.findIndex((b) => b.includes(k));
    const codes = [...k].map((c) => c.charCodeAt(0));
    n.set(`hash(${k}) = (${codes.join(' + ')}) mod ${M} = ${sum(k)} mod ${M} = <strong>${home}</strong>. ${clash ? (how === 'chain' ? '<strong>Collision:</strong> the bucket is taken, so the key joins a list there.' : `<strong>Collision:</strong> the bucket is taken, so try the next ones until a free one turns up: bucket ${hot}.`) : 'The bucket is free: one step, O(1).'}${keys.length / M > 0.75 ? ' The load factor is above 0.75, the point where Java’s HashMap doubles its size.' : ''}`);
    draw();
  };
  const reset = () => { keys = ['Ana', 'Ben', 'Cem', 'Dalia']; hot = -1; n.set('The hash function here adds up the character codes and takes the remainder. Add a name.'); draw(); };
  host.append(seg('When keys collide', [['chain', 'Chaining'], ['probe', 'Linear probing']] as [string, string][], how, (v) => { how = v; hot = -1; draw(); }), pic.wrap, row(h('label', { class: 'lab-field' }, h('span', { class: 'lab-field-head' }, 'Key'), inp), buttons(btn('Insert', add, true), btn('Double the buckets and rehash', () => { M = M === 7 ? 14 : 7; if (M < keys.length) keys = keys.slice(0, M); hot = -1; n.set(`Now ${M} buckets. Every key had to be hashed again, because the remainder changed. That one insert is O(n), but it happens rarely.`); draw(); }), btn('Reset', () => { M = 7; reset(); }))), r.el, n.el);
  reset();
}
