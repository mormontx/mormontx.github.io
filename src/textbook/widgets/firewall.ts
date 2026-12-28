import { btn, buttons, C, cols, h, note, slot, table } from '../kit';

type R = { act: 'allow' | 'deny'; from: string; port: string; why: string };
const RULES: R[] = [
  { act: 'deny', from: '203.0.113.9', port: 'any', why: 'a blacklisted address' },
  { act: 'allow', from: 'any', port: '443', why: 'HTTPS for the school website' },
  { act: 'allow', from: '192.168.1.*', port: '22', why: 'remote login, from inside only' },
  { act: 'deny', from: 'any', port: 'any', why: 'everything else' },
];
const TESTS = [
  { from: '198.51.100.4', port: '443', what: 'A parent opening the website' },
  { from: '203.0.113.9', port: '443', what: 'A known attacker opening the website' },
  { from: '198.51.100.4', port: '22', what: 'A stranger trying to log in' },
  { from: '192.168.1.20', port: '22', what: 'The IT technician logging in from the office' },
];
const hit = (r: R, p: { from: string; port: string }) => (r.from === 'any' || r.from === p.from || (r.from.endsWith('*') && p.from.startsWith(r.from.slice(0, -1)))) && (r.port === 'any' || r.port === p.port);

export default function (host: HTMLElement) {
  let rules = [...RULES];
  let test = 0;
  const left = slot();
  const right = slot();
  const n = note();
  const draw = () => {
    const p = TESTS[test];
    const at = rules.findIndex((r) => hit(r, p));
    left.put(table(['#', 'Action', 'From', 'Port', ''], rules.map((r, i) => [i + 1, r.act, r.from, r.port, i ? h('button', { type: 'button', class: 'lab-btn', style: 'padding:.1rem .5rem', 'aria-label': `Move rule ${i + 1} up`, onclick: () => { [rules[i - 1], rules[i]] = [rules[i], rules[i - 1]]; draw(); } }, '↑') : '']), { on: at }));
    right.put(...TESTS.map((x, i) => h('button', { type: 'button', class: 'lab-btn', style: 'display:block;width:100%;margin-bottom:.5rem;text-align:left;text-transform:none;letter-spacing:0', 'aria-pressed': String(i === test), onclick: () => { test = i; draw(); } }, `${x.what} — ${x.from} → port ${x.port}`)));
    n.set(`Checked from the top, rule <strong>${at + 1}</strong> is the first that matches (${rules[at].why}), so the packet is <strong style="color:${rules[at].act === 'allow' ? C.green : C.purple}">${rules[at].act === 'allow' ? 'let in' : 'dropped'}</strong>.`);
  };
  host.append(cols(h('div', {}, h('p', { class: 'meta' }, 'Rules, first match wins'), left.el), h('div', {}, h('p', { class: 'meta' }, 'Send a packet'), right.el)), n.el, buttons(btn('Put the rules back', () => { rules = [...RULES]; draw(); })));
  draw();
}
