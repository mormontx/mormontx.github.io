import { box, btn, buttons, C, h, line, note, readouts, row, seg, svg, text } from '../kit';

/** A1.1.1 — Silicon Post Office: route CPU signals across registers and buses without breaking hardware rules. */
export default function (host: HTMLElement) {
  type MissionKey = 'read' | 'add' | 'write';
  type Step = {
    prompt: string;
    active: string[];
    bus?: 'addr' | 'data' | 'ctrl';
    choices: { label: string; ok: boolean; why: string }[];
  };

  const MISSIONS: Record<MissionKey, { name: string; initAc: string; mem: Record<string, string>; steps: Step[] }> = {
    read: {
      name: 'Read mem[0x0A] into AC',
      initAc: '00',
      mem: { '0x0A': '42', '0x0B': '15', '0x0C': '00', '0x0D': '07' },
      steps: [
        {
          prompt: 'Step 1/4: We want cell 0x0A. Where must the CU put the address first?',
          active: ['CU', 'MAR'],
          choices: [
            { label: 'Copy 0x0A into the MAR', ok: true, why: 'Exact match: the Memory Address Register (MAR) is the only register wired directly to the Address Bus.' },
            { label: 'Copy 0x0A into the MDR', ok: false, why: 'MDR carries data values, not locations. Sending 0x0A into MDR never tells RAM which cell to open.' },
            { label: 'Send 0x0A straight to the ALU', ok: false, why: 'The ALU only calculates with values already inside registers — it has no wires to Main Memory.' },
            { label: 'Overwrite the PC with 0x0A', ok: false, why: 'Changing the Program Counter (PC) hijacks where the next instruction is fetched from!' },
          ],
        },
        {
          prompt: 'Step 2/4: MAR now holds 0x0A. Which bus sends it to RAM, and what accompanies it?',
          active: ['MAR', 'CU', 'MEM'],
          bus: 'addr',
          choices: [
            { label: 'Address Bus (→) + READ on Control Bus', ok: true, why: 'Spot on: the unidirectional Address Bus picks cell 0x0A while the Control Bus tells RAM to READ, not WRITE.' },
            { label: 'Data Bus (↔) carries 0x0A both ways', ok: false, why: 'The Data Bus moves cell contents, not target addresses.' },
            { label: 'Send 0x0A with WRITE on Control Bus', ok: false, why: 'A WRITE pulse would overwrite cell 0x0A with whatever junk sits in the MDR!' },
            { label: 'Wait — RAM guesses which cell is wanted', ok: false, why: 'Main memory is passive: without an address and a READ/WRITE control pulse, nothing moves.' },
          ],
        },
        {
          prompt: 'Step 3/4: RAM finds value 42 inside cell 0x0A. How does 42 return to the CPU?',
          active: ['MEM', 'MDR'],
          bus: 'data',
          choices: [
            { label: 'Along the bidirectional Data Bus (↔) into MDR', ok: true, why: 'Yes! Data returns over the Data Bus and latches into the Memory Data Register (MDR).' },
            { label: 'Backwards along the Address Bus (←) into MAR', ok: false, why: 'The Address Bus is one-way (CPU → RAM only). Electrons have no return driver wired back into MAR.' },
            { label: 'Straight from RAM into the ALU', ok: false, why: 'There is no direct RAM-to-ALU shortcut; off-chip data must latch into MDR first.' },
            { label: 'Along the Control Bus into IR', ok: false, why: 'The Control Bus carries tiny command signals (READ/WRITE/CLOCK), not 32-bit or 64-bit numbers.' },
          ],
        },
        {
          prompt: 'Step 4/4: Value 42 sits in MDR. Where does it go so the CPU can keep it as a working operand?',
          active: ['MDR', 'AC'],
          choices: [
            { label: 'Move 42 from MDR into the Accumulator (AC)', ok: true, why: 'Mission complete! Now 42 sits inside the AC, ready for the ALU in a single sub-nanosecond tick.' },
            { label: 'Move 42 into the IR to execute it', ok: false, why: 'Trap! IR is for instructions during Fetch. Sending data 42 to IR makes the CPU try to execute 42 as an opcode!' },
            { label: 'Write 42 into the PC', ok: false, why: 'Putting data into the PC makes the CPU jump to memory address 42 and crash.' },
            { label: 'Leave it on the Data Bus forever', ok: false, why: 'The Data Bus is shared by every transaction — the next transfer wipes whatever is on those wires.' },
          ],
        },
      ],
    },
    add: {
      name: 'Add mem[0x0B] to AC',
      initAc: '42',
      mem: { '0x0A': '42', '0x0B': '15', '0x0C': '00', '0x0D': '07' },
      steps: [
        {
          prompt: 'Step 1/3: AC already holds 42. We need mem[0x0B] (= 15). First move?',
          active: ['CU', 'MAR'],
          choices: [
            { label: 'Load 0x0B into MAR, READ on Control Bus', ok: true, why: 'Correct: MAR drives 0x0B onto the Address Bus while CU asserts READ.' },
            { label: 'Send 15 directly from AC to ALU', ok: false, why: 'AC holds 42 — the CPU has not fetched 15 from RAM yet!' },
            { label: 'Copy 0x0B into IR', ok: false, why: 'IR holds the instruction ADD 0x0B; it does not address RAM directly.' },
            { label: 'Send 0x0B over the Data Bus', ok: false, why: 'Only the Address Bus selects a memory cell.' },
          ],
        },
        {
          prompt: 'Step 2/3: RAM outputs 15 on the Data Bus. Where does it land?',
          active: ['MEM', 'MDR'],
          bus: 'data',
          choices: [
            { label: 'Latch 15 into MDR', ok: true, why: 'Yes! MDR safely captures the arriving operand 15 before it feeds the ALU.' },
            { label: 'Latch 15 directly into AC', ok: false, why: 'Overwriting AC now would destroy 42 before we add them!' },
            { label: 'Send 15 back onto the Address Bus', ok: false, why: 'Addresses are one-way out of the CPU; 15 is data, not a cell number.' },
            { label: 'Store 15 in PC', ok: false, why: 'PC points to instructions, never arithmetic operands.' },
          ],
        },
        {
          prompt: 'Step 3/3: AC = 42, MDR = 15. How is the sum computed and stored?',
          active: ['ALU', 'AC', 'MDR'],
          choices: [
            { label: 'ALU adds AC + MDR and stores 57 back in AC', ok: true, why: 'Done! AC now holds 57 (42 + 15). Notice the entire addition happens inside the chip without touching RAM again.' },
            { label: 'Ask RAM to add 42 and 15', ok: false, why: 'Conventional RAM only stores bits; it has no adder circuits.' },
            { label: 'ALU adds PC + MAR and saves in IR', ok: false, why: 'PC and MAR hold addresses, not the user data 42 and 15.' },
            { label: 'Multiply AC by 0x0B', ok: false, why: '0x0B is the address where 15 lives — never confuse an address with its contents!' },
          ],
        },
      ],
    },
    write: {
      name: 'Write AC into mem[0x0C]',
      initAc: '57',
      mem: { '0x0A': '42', '0x0B': '15', '0x0C': '00', '0x0D': '07' },
      steps: [
        {
          prompt: 'Step 1/3: AC holds 57. We must write 57 into cell 0x0C. Stage the registers!',
          active: ['CU', 'MAR', 'MDR', 'AC'],
          choices: [
            { label: 'Put 0x0C in MAR and 57 in MDR', ok: true, why: 'Exactly right: MAR holds WHERE (0x0C) and MDR holds WHAT (57).' },
            { label: 'Put 57 in MAR and 0x0C in MDR', ok: false, why: 'Backwards! That would try to write the number 0x0C into memory cell 57.' },
            { label: 'Put 0x0C in PC and 57 in IR', ok: false, why: 'PC and IR control execution order, not data writes.' },
            { label: 'Only fill MAR; leave MDR empty', ok: false, why: 'Then RAM would store whatever stale bits happened to sit in MDR.' },
          ],
        },
        {
          prompt: 'Step 2/3: Both registers are staged. Which bus signals perform the write?',
          active: ['MAR', 'MDR', 'CU', 'MEM'],
          bus: 'ctrl',
          choices: [
            { label: 'Address Bus: 0x0C, Data Bus: 57, Control: WRITE', ok: true, why: 'All three buses act in concert: Address picks 0x0C, Data carries 57 out, Control commands WRITE.' },
            { label: 'Send READ on Control Bus', ok: false, why: 'READ copies 00 from RAM into MDR, wiping out your answer 57!' },
            { label: 'Send both 0x0C and 57 on Address Bus', ok: false, why: 'Address Bus carries only addresses; Data Bus carries the value 57.' },
            { label: 'Send WRITE pulse with no address', ok: false, why: 'RAM would not know which cell should receive 57.' },
          ],
        },
        {
          prompt: 'Step 3/3: Check mem[0x0C] in RAM. What did the CPU spend most energy on?',
          active: ['MEM'],
          bus: 'data',
          choices: [
            { label: 'Moving 57 across the off-chip Data Bus (~140× ALU cost)', ok: true, why: 'You nailed the physics! Driving long copper traces off-chip burns far more energy than the ALU addition itself — which is why caches exist.' },
            { label: 'Flipping the transistors inside the CU', ok: false, why: 'Tiny internal chip wires have tiny capacitance compared to off-chip memory buses.' },
            { label: 'Incrementing the clock crystal', ok: false, why: 'The oscillator power is small compared to charging long external RAM bus lines.' },
            { label: 'Adding 42 + 15 in the ALU', ok: false, why: 'On-chip arithmetic is remarkably cheap; moving bits across distance is the real energy tax.' },
          ],
        },
      ],
    },
  };

  let mission: MissionKey = 'read';
  let mode: 'puzzle' | 'guided' = 'puzzle';
  let stepIdx = 0;
  let lastMsg = '';
  let lastBad = false;
  let mistakes = 0;

  const pic = svg(720, 265, 'Interactive CPU register and bus routing diagram connected to main memory', 540);
  const choicesHost = h('div', { style: 'display:grid;gap:0.45rem;margin-top:0.25rem' });
  const r = readouts('Mission', 'Step', 'AC / MAR / MDR', 'Mistakes');
  const n = note();

  const regsState = () => {
    const m = MISSIONS[mission];
    let mar = '—';
    let mdr = '—';
    let ac = m.initAc;
    let memC = m.mem['0x0C'];
    if (mission === 'read') {
      if (stepIdx >= 1) mar = '0x0A';
      if (stepIdx >= 3) mdr = '42';
      if (stepIdx >= 4) ac = '42';
    } else if (mission === 'add') {
      if (stepIdx >= 1) mar = '0x0B';
      if (stepIdx >= 2) mdr = '15';
      if (stepIdx >= 3) ac = '57';
    } else if (mission === 'write') {
      if (stepIdx >= 1) {
        mar = '0x0C';
        mdr = '57';
      }
      if (stepIdx >= 2) memC = '57';
    }
    return { mar, mdr, ac, memC };
  };

  const draw = () => {
    const m = MISSIONS[mission];
    const done = stepIdx >= m.steps.length;
    const cur = done ? undefined : m.steps[stepIdx];
    const st = regsState();
    const hot = new Set(cur?.active ?? (done ? ['AC', 'MEM'] : []));

    const bCol = (id: string) => (hot.has(id) ? C.neon : C.purple);
    const bFill = (id: string) => (hot.has(id) ? C.night : C.paper);
    const bTxt = (id: string) => (hot.has(id) ? 'mono neon' : 'mono');

    let o = box(10, 14, 385, 236, 'none', C.line, 1.5, 12);
    o += text(24, 34, 'CPU', 'small', 'start');

    // Control unit & ALU
    o += box(24, 48, 145, 58, bFill('CU'), bCol('CU'), hot.has('CU') ? 2.5 : 1.5, 8);
    o += text(96, 72, 'Control Unit', hot.has('CU') ? 'neon' : '');
    o += text(96, 92, 'decodes & pulses', hot.has('CU') ? 'small pale' : 'small');

    o += box(24, 170, 145, 58, bFill('ALU'), bCol('ALU'), hot.has('ALU') ? 2.5 : 1.5, 8);
    o += text(96, 194, 'ALU', hot.has('ALU') ? 'neon' : '');
    o += text(96, 214, 'adds & compares', hot.has('ALU') ? 'small pale' : 'small');

    // Registers
    o += box(205, 42, 82, 46, C.paper, C.line, 1.4, 7) + text(246, 61, 'PC', 'small') + text(246, 78, '0x01', 'mono');
    o += box(300, 42, 82, 46, C.paper, C.line, 1.4, 7) + text(341, 61, 'IR', 'small') + text(341, 78, mission.toUpperCase(), 'mono');
    o += box(205, 176, 82, 46, bFill('AC'), bCol('AC'), hot.has('AC') ? 2.5 : 1.5, 7) + text(246, 195, 'AC', hot.has('AC') ? 'small pale' : 'small') + text(246, 212, st.ac, bTxt('AC'));

    o += box(300, 106, 82, 48, bFill('MAR'), bCol('MAR'), hot.has('MAR') ? 2.5 : 1.5, 7) + text(341, 125, 'MAR', hot.has('MAR') ? 'small pale' : 'small') + text(341, 143, st.mar, bTxt('MAR'));
    o += box(300, 176, 82, 48, bFill('MDR'), bCol('MDR'), hot.has('MDR') ? 2.5 : 1.5, 7) + text(341, 195, 'MDR', hot.has('MDR') ? 'small pale' : 'small') + text(341, 213, st.mdr, bTxt('MDR'));

    // Internal wires
    o += line(169, 199, 205, 199, hot.has('ALU') ? C.green : C.line, 2);
    o += line(169, 77, 300, 125, hot.has('CU') ? C.green : C.line, 1.4, '4 3');

    // Three buses
    const busStyle = (name: 'addr' | 'data' | 'ctrl') =>
      cur?.bus === name ? { stroke: C.neon, w: 3.5 } : { stroke: C.line, w: 1.8 };
    const aS = busStyle('addr');
    const dS = busStyle('data');
    const cS = busStyle('ctrl');

    o += line(395, 72, 540, 72, cS.stroke, cS.w, '6 4');
    o += text(467, 62, 'Control Bus (R/W)', 'small');

    o += line(382, 130, 540, 130, aS.stroke, aS.w);
    o += text(461, 120, 'Address Bus  →', 'small');

    o += line(382, 200, 540, 200, dS.stroke, dS.w);
    o += text(461, 190, '←  Data Bus  →', 'small');

    // Main memory
    o += box(540, 14, 168, 236, hot.has('MEM') ? C.mint : C.paper, hot.has('MEM') ? C.green : C.line, hot.has('MEM') ? 2.5 : 1.5, 12);
    o += text(624, 34, 'Main Memory (RAM)', 'small');
    const cells: [string, string][] = [
      ['0x0A', m.mem['0x0A']],
      ['0x0B', m.mem['0x0B']],
      ['0x0C', st.memC],
      ['0x0D', m.mem['0x0D']],
    ];
    cells.forEach(([addr, val], i) => {
      const y = 50 + i * 47;
      const hitCell = (mission === 'read' && addr === '0x0A') || (mission === 'add' && addr === '0x0B') || (mission === 'write' && addr === '0x0C');
      o += box(554, y, 140, 38, hitCell ? '#fff' : '#faf8fe', hitCell ? C.purple : C.line, hitCell ? 2 : 1, 7);
      o += text(566, y + 23, addr, 'small', 'start');
      o += text(682, y + 23, val, 'mono', 'end');
    });

    pic.draw(o);

    r.set({
      Mission: m.name,
      Step: done ? 'Complete!' : `${stepIdx + 1} of ${m.steps.length}`,
      'AC / MAR / MDR': `${st.ac} / ${st.mar} / ${st.mdr}`,
      Mistakes: String(mistakes),
    });

    if (done) {
      choicesHost.replaceChildren(
        h('p', { class: 'lab-note' }, `Solved "${m.name}" with ${mistakes} mistake${mistakes === 1 ? '' : 's'}. Try another mission above!`),
      );
      n.set(lastMsg || '<strong>Mission complete!</strong> Every valid transfer obeyed the one-way Address Bus and the off-chip MDR latch.');
    } else if (mode === 'guided') {
      const good = cur!.choices.find((c) => c.ok)!;
      choicesHost.replaceChildren(
        h('p', { class: 'lab-note', html: `<strong>${cur!.prompt}</strong>` }),
        buttons(
          btn(`Next step → ${good.label}`, () => {
            lastMsg = `<strong>Step ${stepIdx + 1}:</strong> ${good.why}`;
            lastBad = false;
            stepIdx += 1;
            draw();
          }, true),
        ),
      );
      n.set(lastMsg || 'Guided mode walks you through the exact hardware micro-steps. Switch to <strong>Detective Puzzle</strong> to test yourself.');
    } else {
      choicesHost.replaceChildren(
        h('p', { class: 'lab-note', html: `<strong>${cur!.prompt}</strong>` }),
        h(
          'div',
          { style: 'display:grid;gap:0.4rem' },
          ...cur!.choices.map((c) =>
            h(
              'button',
              {
                type: 'button',
                class: 'lab-btn',
                style: 'text-align:left;text-transform:none;letter-spacing:0;font-size:0.84rem;padding:0.55rem 0.8rem',
                onclick: () => {
                  if (c.ok) {
                    lastMsg = `<strong>✓ Valid route!</strong> ${c.why}`;
                    lastBad = false;
                    stepIdx += 1;
                  } else {
                    lastMsg = `<strong>✗ Hardware rejected that route:</strong> ${c.why}`;
                    lastBad = true;
                    mistakes += 1;
                  }
                  draw();
                },
              },
              c.label,
            ),
          ),
        ),
      );
      n.set(lastMsg || 'Pick the only wire-and-register move the real CPU hardware allows.');
      n.el.style.color = lastBad ? '#a855f7' : '';
    }
  };

  host.append(
    row(
      seg('Mission', [['read', 'Read 0x0A'], ['add', 'Add 0x0B'], ['write', 'Write 0x0C']], mission, (v) => {
        mission = v;
        stepIdx = 0;
        lastMsg = '';
        lastBad = false;
        mistakes = 0;
        draw();
      }),
      seg('Mode', [['puzzle', 'Detective Puzzle'], ['guided', 'Guided Step']], mode, (v) => {
        mode = v;
        draw();
      }),
      buttons(
        btn('Reset mission', () => {
          stepIdx = 0;
          lastMsg = '';
          lastBad = false;
          mistakes = 0;
          draw();
        }),
      ),
    ),
    pic.wrap,
    choicesHost,
    r.el,
    n.el,
  );
  draw();
}
