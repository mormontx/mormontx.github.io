import { box, btn, buttons, C, line, note, svg, text } from '../kit';

/** A four-instruction machine, stepped through one register move at a time. */
interface S { pc: number; mar: string; mdr: string; ir: string; ac: string; mem: string[]; msg: string; stage: string; bus: string[]; on: string[] }

export default function (host: HTMLElement) {
  const start = ['LOAD 5', 'ADD 6', 'STORE 7', 'HALT', '', '12', '30', '0'];
  const steps: S[] = [];
  let s: S = { pc: 0, mar: '', mdr: '', ir: '', ac: '', mem: [...start], msg: 'The program is in memory at addresses 0 to 3. The program counter points at the first instruction. Press Step.', stage: '', bus: [], on: [] };
  steps.push(s);
  const go = (stage: string, msg: string, change: Partial<S>, on: string[], bus: string[] = []) => {
    s = { ...s, ...change, stage, msg, on, bus };
    steps.push(s);
  };
  for (;;) {
    go('Fetch', `<strong>Fetch.</strong> The address in the PC (${s.pc}) is copied to the MAR.`, { mar: String(s.pc) }, ['PC', 'MAR']);
    go('Fetch', `The CU signals “read” on the control bus. Address ${s.mar} goes out on the address bus, and its contents come back on the data bus into the MDR.`, { mdr: s.mem[s.pc] }, ['MDR', `m${s.pc}`], ['address', 'control', 'data']);
    go('Fetch', 'The instruction is copied from the MDR to the IR, and the PC moves on by 1, ready for the next fetch.', { ir: s.mdr, pc: s.pc + 1 }, ['IR', 'PC']);
    const [op, a] = s.ir.split(' ');
    const n = Number(a);
    go('Decode', `<strong>Decode.</strong> The CU splits <strong>${s.ir}</strong> into an operation (${op})${a ? ` and an address (${a})` : ''}.`, {}, ['CU', 'IR']);
    if (op === 'HALT') {
      go('Execute', '<strong>Execute.</strong> HALT stops the cycle. 12 + 30 = 42 is now stored at address 7.', {}, ['CU']);
      break;
    }
    if (op === 'STORE') {
      go('Execute', `<strong>Execute.</strong> Address ${n} goes to the MAR and the value in the AC goes to the MDR.`, { mar: a, mdr: s.ac }, ['MAR', 'MDR', 'AC']);
      go('Execute', `The CU signals “write”. The value in the MDR travels along the data bus into address ${n}.`, { mem: s.mem.map((v, i) => (i === n ? s.mdr : v)) }, ['MDR', `m${n}`], ['address', 'control', 'data']);
    } else {
      go('Execute', `<strong>Execute.</strong> The instruction needs data, so address ${n} goes to the MAR.`, { mar: a }, ['MAR', 'IR']);
      go('Execute', `“Read” again: the value ${s.mem[n]} comes back along the data bus into the MDR.`, { mdr: s.mem[n] }, ['MDR', `m${n}`], ['address', 'control', 'data']);
      if (op === 'LOAD') go('Execute', `The value moves from the MDR to the accumulator (AC).`, { ac: s.mdr }, ['AC', 'MDR']);
      else go('Execute', `The ALU adds the MDR to the AC: ${s.ac} + ${s.mdr} = ${Number(s.ac) + Number(s.mdr)}. The result goes back into the AC.`, { ac: String(Number(s.ac) + Number(s.mdr)) }, ['ALU', 'AC', 'MDR']);
    }
  }
  const pic = svg(680, 330, 'A CPU with its registers, joined to memory by the address, data and control buses', 560);
  const n = note();
  let i = 0;
  const reg = (k: string, x: number, y: number, v: string, w = 116) => {
    const on = steps[i].on.includes(k);
    return box(x, y, w, 46, on ? '#1f3a18' : '#0f0820', on ? C.neon : C.purple, on ? 2.5 : 1.5) + text(x + 10, y + 17, k, 'small pale', 'start') + text(x + w / 2, y + 37, v || '·', 'mono neon');
  };
  const draw = () => {
    const q = steps[i];
    let o = box(8, 34, 300, 288, C.night, C.purple, 2, 12) + text(22, 56, 'CPU', 'neon', 'start') + text(294, 56, q.stage, 'neon', 'end');
    o += reg('PC', 24, 70, String(q.pc)) + reg('MAR', 176, 70, q.mar) + reg('IR', 24, 128, q.ir) + reg('MDR', 176, 128, q.mdr) + reg('AC', 176, 186, q.ac);
    o += reg('CU', 24, 186, 'control unit') + reg('ALU', 24, 252, 'arithmetic logic unit', 268);
    ['address', 'data', 'control'].forEach((b, k) => {
      const y = 93 + k * 58;
      const on = q.bus.includes(b);
      o += line(308, y, 470, y, on ? C.green : '#d8c8f0', on ? 6 : 3) + text(389, y - 9, `${b} bus`, on ? '' : 'small');
    });
    o += box(470, 34, 200, 288, C.paper, C.line, 1.5, 12) + text(484, 56, 'Memory', '', 'start');
    q.mem.forEach((v, k) => {
      const on = q.on.includes(`m${k}`);
      o += box(500, 66 + k * 31, 156, 27, on ? C.mint : '#fff', on ? C.green : C.line, on ? 2.5 : 1, 5) + text(490, 84 + k * 31, k, 'small') + text(578, 84 + k * 31, v || ' ', 'mono');
    });
    pic.draw(o + text(8, 20, `Step ${i} of ${steps.length - 1}`, 'small', 'start'));
    n.set(q.msg);
    back.disabled = i === 0;
    next.disabled = i === steps.length - 1;
  };
  const back = btn('Back', () => { i -= 1; draw(); });
  const next = btn('Step', () => { i += 1; draw(); }, true);
  host.append(pic.wrap, buttons(back, next, btn('Reset', () => { i = 0; draw(); })), n.el);
  draw();
}
