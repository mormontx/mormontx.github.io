import { box, C, cols, h, line, note, readouts, svg, text } from '../kit';

/** From logic gates to arithmetic: 4-bit ripple-carry binary adder built from XOR, AND and OR gates. */
export default function (host: HTMLElement) {
  let A = 6; // 0110
  let B = 5; // 0101
  let sel = 0; // inspected bit stage 0..3

  const pic = svg(680, 250, 'A four-bit ripple-carry adder showing carries rippling right to left and the gates inside the selected full-adder slice', 520);
  const r = readouts('Input A', 'Input B', '4-bit Sum', 'Carry out (Overflow)');
  const n = note();
  const bitHostA = h('div', { class: 'wg-bits' });
  const bitHostB = h('div', { class: 'wg-bits' });

  const bit = (v: number, k: number) => (v >> k) & 1;

  const draw = () => {
    bitHostA.replaceChildren(
      ...[3, 2, 1, 0].map((k) =>
        h(
          'div',
          { class: 'wg-bit' },
          `2^${k}`,
          h(
            'button',
            {
              type: 'button',
              'aria-pressed': String(bit(A, k) === 1),
              onclick: () => {
                A ^= 1 << k;
                sel = k;
                draw();
              },
            },
            bit(A, k),
          ),
        ),
      ),
    );
    bitHostB.replaceChildren(
      ...[3, 2, 1, 0].map((k) =>
        h(
          'div',
          { class: 'wg-bit' },
          `2^${k}`,
          h(
            'button',
            {
              type: 'button',
              'aria-pressed': String(bit(B, k) === 1),
              onclick: () => {
                B ^= 1 << k;
                sel = k;
                draw();
              },
            },
            bit(B, k),
          ),
        ),
      ),
    );

    const carries = [0, 0, 0, 0, 0];
    const sums = [0, 0, 0, 0];
    for (let k = 0; k < 4; k++) {
      const a = bit(A, k);
      const b = bit(B, k);
      const cin = carries[k];
      sums[k] = a ^ b ^ cin;
      carries[k + 1] = (a & b) | ((a ^ b) & cin);
    }

    // Top row: 4 full-adder blocks (bit 3 on left .. bit 0 on right)
    let o = text(14, 18, 'Click any full-adder block (FA3..FA0) to inspect its logic gates below:', 'small', 'start');
    [3, 2, 1, 0].forEach((k, idx) => {
      const x = 110 + idx * 135;
      const on = sel === k;
      o += `<g data-fa="${k}" style="cursor:pointer">`;
      o += box(x, 32, 98, 56, on ? C.night : C.paper, on ? C.neon : C.purple, on ? 2.5 : 1.5, 9);
      o += text(x + 49, 53, `FA${k} (2^${k})`, on ? 'mono neon' : 'mono');
      o += text(x + 49, 75, `${bit(A, k)}+${bit(B, k)}+${carries[k]} → S=${sums[k]}`, on ? 'small pale' : 'small');
      o += '</g>';
      // carry arrow right-to-left
      const cx = x - 37;
      const cVal = carries[k + 1];
      o += line(x, 60, cx + 10, 60, cVal ? C.green : C.line, cVal ? 3 : 1.5);
      o += text(x - 16, 51, `c=${cVal}`, cVal ? 'mono' : 'small');
    });
    o += box(16, 42, 64, 36, carries[4] ? '#fef3c7' : C.mint, carries[4] ? C.amber : C.green, 2, 8);
    o += text(48, 65, `Cout=${carries[4]}`, 'mono');

    // Bottom detail: gate-level diagram of selected slice FA[sel]
    const a = bit(A, sel);
    const b = bit(B, sel);
    const cin = carries[sel];
    const axb = a ^ b;
    const ab = a & b;
    const axbCin = axb & cin;
    const sOut = axb ^ cin;
    const cOut = ab | axbCin;

    o += box(14, 104, 652, 138, '#fcfaff', '#e2d6f2', 1.5, 12);
    o += text(28, 124, `Inside FA${sel}: Sum = (A${sel} XOR B${sel}) XOR Cin,   Cout = (A${sel} AND B${sel}) OR ((A${sel} XOR B${sel}) AND Cin)`, 'small', 'start');

    const wire = (x1: number, y1: number, x2: number, y2: number, v: number) =>
      line(x1, y1, x2, y2, v ? C.green : '#d8c8f0', v ? 3 : 1.6);
    const gate = (x: number, y: number, name: string, out: number) =>
      box(x, y, 86, 32, out ? C.night : '#fff', out ? C.neon : C.purple, 1.8, 7) + text(x + 43, y + 21, `${name} → ${out}`, out ? 'mono neon' : 'mono');

    o += text(42, 154, `A${sel}=${a}`, 'mono') + text(42, 190, `B${sel}=${b}`, 'mono') + text(42, 224, `Cin=${cin}`, 'mono');
    o += wire(72, 150, 140, 150, a) + wire(72, 186, 140, 162, b);
    o += wire(72, 150, 140, 198, a) + wire(72, 186, 140, 210, b);
    o += gate(140, 140, 'XOR', axb) + gate(140, 190, 'AND', ab);

    o += wire(226, 156, 315, 152, axb) + wire(72, 220, 315, 164, cin);
    o += wire(226, 156, 315, 196, axb) + wire(72, 220, 315, 208, cin);
    o += gate(315, 140, 'XOR', sOut) + gate(315, 188, 'AND', axbCin);

    o += wire(226, 206, 455, 200, ab) + wire(401, 204, 455, 212, axbCin);
    o += gate(455, 190, 'OR', cOut);

    o += wire(401, 156, 575, 156, sOut) + box(575, 140, 76, 32, sOut ? C.mint : '#fff', C.green, 2, 8) + text(613, 161, `S${sel}=${sOut}`, 'mono');
    o += wire(541, 206, 575, 206, cOut) + box(575, 190, 76, 32, cOut ? C.mint : '#fff', C.green, 2, 8) + text(613, 211, `C=${cOut}`, 'mono');

    pic.draw(o);

    const sum4 = (A + B) & 15;
    const bin4 = (v: number) => v.toString(2).padStart(4, '0');
    r.set({
      'Input A': `${bin4(A)} (${A})`,
      'Input B': `${bin4(B)} (${B})`,
      '4-bit Sum': `${bin4(sum4)} (${sum4})`,
      'Carry out (Overflow)': carries[4] ? `1 → true sum is ${A + B}` : '0 (fits in 4 bits)',
    });

    n.set(
      carries[4]
        ? `<strong>4-bit overflow!</strong> ${A} + ${B} = ${A + B}, which needs 5 bits (<code>1${bin4(sum4)}</code>). A 4-bit register keeps only the lower four bits (<code>${bin4(sum4)}</code> = ${sum4}) and raises theALU’s carry/overflow flag.`
        : `Five logic gates per bit—20 gates in all—turn voltages into arithmetic: <code>${bin4(A)} + ${bin4(B)} = ${bin4(sum4)}</code> (${A} + ${B} = ${A + B}). Notice how each bit must wait for the carry from the bit to its right.`,
    );
  };

  pic.el.addEventListener('click', (e) => {
    const g = (e.target as Element).closest('[data-fa]');
    if (g) {
      sel = Number(g.getAttribute('data-fa'));
      draw();
    }
  });

  host.append(
    cols(
      h('div', {}, h('p', { class: 'meta' }, 'Toggle bits of A'), bitHostA),
      h('div', {}, h('p', { class: 'meta' }, 'Toggle bits of B'), bitHostB),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
