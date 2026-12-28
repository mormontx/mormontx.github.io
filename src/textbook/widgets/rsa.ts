import { btn, buttons, cols, h, note, range, readouts, seg } from '../kit';

/** Real RSA arithmetic, with primes far too small to be safe. */
const pow = (b: number, e: number, m: number) => { let r = 1; for (let i = 0; i < e; i += 1) r = (r * b) % m; return r; };
const KEYS: Record<string, { p: number; q: number; e: number; d: number }> = { a: { p: 5, q: 11, e: 3, d: 27 }, b: { p: 3, q: 11, e: 7, d: 3 } };

export default function (host: HTMLElement) {
  let m = 9;
  let k = 'a';
  let stage = 0;
  const pub = readouts('Public key', 'Anyone can');
  const priv = readouts('Private key', 'Only the owner can');
  const out = h('div', { class: 'wg-out' });
  const n = note();
  const draw = () => {
    const { p, q, e, d } = KEYS[k];
    const N = p * q;
    const msg = Math.min(m, N - 1);
    const c = pow(msg, e, N);
    pub.set({ 'Public key': `e = ${e}, n = ${N}`, 'Anyone can': 'encrypt with it' });
    priv.set({ 'Private key': `d = ${d}, n = ${N}`, 'Only the owner can': 'decrypt with it' });
    out.textContent = [`message        ${msg}`, stage >= 1 ? `encrypt        ${msg}^${e} mod ${N} = ${c}      ← this is what travels` : '', stage >= 2 ? `decrypt        ${c}^${d} mod ${N} = ${pow(c, d, N)}` : ''].filter(Boolean).join('\n');
    n.set(['Press Encrypt. The sender needs only the public key.', `The number <strong>${c}</strong> is all an eavesdropper sees. They also know e and n, but without d they are stuck.`, `The private key turns it back into <strong>${msg}</strong>. To find d an attacker must split n into its two primes. For ${N} that is easy (${p} × ${q}). For the 617-digit n in a real 2,048-bit key, nobody knows how to do it in any useful time.`][stage]);
    enc.disabled = stage >= 1;
    dec.disabled = stage !== 1;
  };
  const enc = btn('Encrypt with the public key', () => { stage = 1; draw(); }, true);
  const dec = btn('Decrypt with the private key', () => { stage = 2; draw(); });
  host.append(
    h('div', { class: 'wg-row' }, range('Message (a number)', 2, 32, 1, m, (v) => { m = v; stage = 0; draw(); }), seg('Key pair', [['a', 'n = 55'], ['b', 'n = 33']] as [string, string][], k, (v) => { k = v; stage = 0; draw(); })),
    cols(pub.el, priv.el), out, buttons(enc, dec, btn('Start again', () => { stage = 0; draw(); })), n.el);
  draw();
}
