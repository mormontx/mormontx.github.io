import { box, btn, buttons, C, line, note, readouts, row, seg, svg, text } from '../kit';

/** A1.3.1 & A1.3.2 — Chaos Without an OS: Memory Protection (MMU) and Virtual Memory (SSD Swap & Thrashing). */
export default function (host: HTMLElement) {
  let protect = true;
  let vmem = true;
  let ram: string[] = ['OS Kernel', 'OS Kernel', 'Essay', 'Essay', 'Browser', 'Browser', 'BuggyApp', 'free'];
  let swap: string[] = ['empty', 'empty', 'empty', 'empty'];
  let stateMsg = 'Try clicking <strong>BuggyApp Wild Write</strong> with Protection ON vs OFF, then open the <strong>4K Video App</strong>.';
  let essayHealth = 'Intact';
  let statusTxt = 'Stable';
  let swapCount = 0;

  const pic = svg(720, 225, 'Physical RAM frames and SSD swap slots demonstrating OS memory protection and virtual memory paging', 540);
  const r = readouts('OS Protection (MMU)', 'Essay Editor Data', 'System State', 'SSD Swap Events');
  const n = note();

  const reset = () => {
    ram = ['OS Kernel', 'OS Kernel', 'Essay', 'Essay', 'Browser', 'Browser', 'BuggyApp', 'free'];
    swap = ['empty', 'empty', 'empty', 'empty'];
    essayHealth = 'Intact';
    statusTxt = 'Stable';
    swapCount = 0;
    stateMsg = 'RAM reset cleanly. Every process sits inside its own assigned frames.';
    draw();
  };

  const draw = () => {
    let o = text(14, 22, 'Physical RAM (8 frames, fast ~100 ns)', 'small', 'start');
    ram.forEach((owner, i) => {
      const x = 14 + (i % 4) * 116;
      const y = 34 + Math.floor(i / 4) * 74;
      const fill =
        owner === 'OS Kernel' ? C.night :
        owner === 'Essay' ? C.mint :
        owner === 'CORRUPTED!' ? '#fef3c7' :
        owner === '4K Video' ? '#d8b4fe' :
        owner === 'BuggyApp' ? C.lilac :
        owner === 'killed' ? '#faf8fe' : '#fff';
      const stroke =
        owner === 'CORRUPTED!' ? C.amber :
        owner === 'OS Kernel' ? C.neon :
        owner === 'Essay' ? C.green : C.purple;
      o += box(x, y, 108, 62, fill, stroke, owner === 'CORRUPTED!' ? 2.5 : 1.5, 8);
      o += text(x + 54, y + 23, `Frame ${i}`, owner === 'OS Kernel' ? 'small pale' : 'small');
      o += text(x + 54, y + 46, owner, owner === 'OS Kernel' ? 'mono neon' : 'mono');
    });

    // Divider arrow to swap
    o += line(490, 106, 540, 106, vmem ? C.green : C.line, 2, vmem ? '' : '4 3');
    o += text(515, 96, vmem ? 'page ↔' : 'OFF', 'small');

    o += text(548, 22, 'SSD Swap (~50 μs)', 'small', 'start');
    swap.forEach((slotVal, i) => {
      const y = 34 + i * 38;
      const used = slotVal !== 'empty';
      o += box(548, y, 158, 30, used ? C.lilac : '#faf8fe', used ? C.purple : C.line, 1.3, 6);
      o += text(560, y + 19, `S${i}: ${slotVal}`, 'small', 'start');
    });

    o += text(14, 206, 'MMU isolates each app’s frames; SSD swap prevents out-of-RAM crashes.', 'small', 'start');
    pic.draw(o);

    r.set({
      'OS Protection (MMU)': protect ? 'ON (isolated)' : 'OFF (shared)',
      'Essay Editor Data': essayHealth,
      'System State': statusTxt,
      'SSD Swap Events': String(swapCount),
    });
    n.set(stateMsg);
  };

  host.append(
    row(
      seg('Memory protection (MMU)', [['on', 'ON (OS blocks)'], ['off', 'OFF (bare metal)']], protect ? 'on' : 'off', (v) => {
        protect = v === 'on';
        draw();
      }),
      seg('Virtual memory (swap)', [['on', 'ON (SSD paging)'], ['off', 'OFF (RAM only)']], vmem ? 'on' : 'off', (v) => {
        vmem = v === 'on';
        draw();
      }),
    ),
    buttons(
      btn('BuggyApp Wild Write → Frame 2', () => {
        if (ram[6] === 'killed') {
          stateMsg = 'BuggyApp is already terminated. Click <strong>Reset RAM</strong> to run it again.';
          draw();
          return;
        }
        if (protect) {
          ram[6] = 'killed';
          statusTxt = 'Protected';
          stateMsg = '<strong>✓ OS caught the intrusion!</strong> The Memory Management Unit saw BuggyApp address Frame 2 (outside its page table), raised a segmentation fault, and terminated BuggyApp. Your Essay stayed intact!';
        } else {
          ram[2] = 'CORRUPTED!';
          essayHealth = 'CORRUPTED!';
          statusTxt = 'Data loss!';
          stateMsg = '<strong>✗ Silent corruption!</strong> With no OS memory protection, BuggyApp scribbled straight over Frame 2 — destroying your unsaved Essay (or even crashing the kernel).';
        }
        draw();
      }, true),
      btn('Open Heavy 4K Video App (needs 3 frames)', () => {
        const freeIdx = ram.findIndex((f) => f === 'free' || f === 'killed');
        if (!vmem) {
          if (freeIdx === -1) {
            statusTxt = 'CRASH (OOM)';
            stateMsg = '<strong>✗ Out of memory crash!</strong> Physical RAM is full and Virtual Memory is OFF, so the OS must refuse or crash the new app.';
          } else {
            ram[freeIdx] = '4K Video';
            statusTxt = 'Tight RAM';
            stateMsg = '<strong>Only 1 frame free!</strong> 4K Video still needs 2 more frames. With Virtual Memory OFF, launching fails instead of paging cold Browser tabs to SSD.';
          }
          draw();
          return;
        }
        // Page out cold Browser frames to swap
        swap[0] = ram[4];
        swap[1] = ram[5];
        ram[4] = '4K Video';
        ram[5] = '4K Video';
        if (freeIdx !== -1) ram[freeIdx] = '4K Video';
        else {
          swap[2] = ram[6];
          ram[6] = '4K Video';
          swapCount += 1;
        }
        swapCount += 2;
        statusTxt = 'Paged (slower)';
        stateMsg = '<strong>✓ Virtual memory saved the launch!</strong> Cold Browser frames were moved to SSD swap so 4K Video fits in RAM. Trade-off: switching back to Browser causes ~500× slower disk reads (<strong>thrashing</strong> if repeated constantly).';
        draw();
      }),
      btn('Access Swapped Browser Tab', () => {
        if (swap[0] === 'empty') {
          stateMsg = 'Browser is already in fast RAM (~100 ns). Open the 4K Video App first to see a page fault!';
        } else {
          const evicted = ram[4];
          ram[4] = swap[0];
          swap[0] = evicted;
          swapCount += 1;
          statusTxt = 'Thrashing!';
          stateMsg = '<strong>Page fault!</strong> The OS paused the CPU to haul Browser back from SSD swap and push 4K Video out. Repeat this rapidly and the disk spends more time swapping than running code.';
        }
        draw();
      }),
      btn('Reset RAM', reset),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
