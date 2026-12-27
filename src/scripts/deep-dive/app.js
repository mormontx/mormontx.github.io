/**
 * UI Controller & Renderer for Von Neumann vs. Systolic Array Simulation
 */
(function () {
  'use strict';

  const Sim = window.SystolicSim;

  const state = {
    n: 3,
    A: Sim.cloneMatrix(Sim.PRESETS[3].A),
    B: Sim.cloneMatrix(Sim.PRESETS[3].B),
    convMode: 'scalar',
    sysMode: 'output-stationary',
    memoryTier: 'sram',
    cycle: -1,
    isPlaying: false,
    speed: 1.0,
    timerId: null,
    traced: null, // { matrix: 'A'|'B', row: number, col: number }
    selectedPE: null, // { r: number, c: number }
    skewMode: 'staggered',
    scaleN: 256,
    convSim: null,
    sysSim: null,
    maxCycle: 0
  };

  const els = {};

  function cacheElements() {
    const ids = [
      'headerModeChip', 'btnReset', 'btnPrev', 'btnPlay', 'btnNext',
      'speedSlider', 'speedLabel', 'cycleLabel', 'cycleScrubber',
      'sizeSeg', 'sysModeSeg', 'convModeSeg', 'tierSeg',
      'btnToggleEditor', 'matrixEditorPanel', 'editorGridA', 'editorGridB',
      'btnApplyMatrices', 'btnRandomMatrices', 'btnDefaultMatrices',
      'cycleNarrative', 'traceBanner', 'traceBannerText', 'btnClearTrace',
      'convStatusPill', 'convReadsPill', 'convMemLabel', 'convMatrixA',
      'convMatrixB', 'convMatrixC', 'busLoadText', 'busMeterFill',
      'busPacketsLane', 'convAluLabel', 'convAluNote', 'convAluGrid',
      'sysSubtitle', 'sysStatusPill', 'sysReadsPill', 'systolicGridHost',
      'sysMatrixC', 'peInspector',
      'dashboardTag', 'badgeReadReduction', 'barConvReads', 'barSysReads',
      'valConvReads', 'valSysReads', 'footReads',
      'badgeEnergySavings', 'barConvEnergyMem', 'barConvEnergyCmp',
      'valConvEnergy', 'barSysEnergyMem', 'barSysEnergyHop', 'barSysEnergyCmp',
      'valSysEnergy', 'footEnergy',
      'badgeReuseRatio', 'valConvIntensity', 'valSysIntensity', 'valSysHops', 'footReuse',
      'badgeSpeedup', 'barConvCycles', 'barSysCycles', 'valConvCycles', 'valSysCycles', 'footCycles',
      'scaleNLabel', 'scaleSlider', 'scaleTierNote', 'scalingSvg', 'scalingStats',
      'skewDemoSeg', 'skewTopVal', 'skewLeftVal', 'skewLeftNote',
      'skewPeBox', 'skewPeEq', 'skewVerdict'
    ];
    ids.forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  function formatCompact(val) {
    if (val >= 1e9) return (val / 1e9).toFixed(2) + 'B';
    if (val >= 1e6) return (val / 1e6).toFixed(2) + 'M';
    if (val >= 1e4) return (val / 1e3).toFixed(1) + 'K';
    if (val >= 1e3) return Math.round(val).toLocaleString();
    if (Number.isInteger(val)) return String(val);
    return val.toFixed(1);
  }

  function formatEnergy(pj) {
    if (pj >= 1e9) return (pj / 1e9).toFixed(2) + ' mJ';
    if (pj >= 1e6) return (pj / 1e6).toFixed(2) + ' µJ';
    if (pj >= 1e3) return (pj / 1e3).toFixed(1) + ' nJ';
    return Math.round(pj).toLocaleString() + ' pJ';
  }

  function formatSpeed(speed) {
    const rounded = Math.round(speed * 100) / 100;
    if (Number.isInteger(rounded)) return rounded.toFixed(1) + '×';
    return String(rounded) + '×';
  }

  function setButtonPressed(button, pressed) {
    button.classList.toggle('active', pressed);
    button.setAttribute('aria-pressed', String(pressed));
  }

  function syncSegment(container, dataKey, value) {
    container.querySelectorAll('button').forEach((button) => {
      setButtonPressed(button, button.dataset[dataKey] === String(value));
    });
  }

  function rebuildSimulations(resetCycle) {
    // Verify all 4 modes match exact matrix multiply
    const verify = Sim.verifySimulation(state.A, state.B);
    if (!verify.ok) {
      throw new Error('Verification check failed.');
    }

    state.convSim = Sim.simulateConventional(state.A, state.B, state.convMode);
    state.sysSim = Sim.simulateSystolic(state.A, state.B, state.sysMode);
    state.maxCycle = Math.max(state.convSim.totalCycles, state.sysSim.totalCycles) - 1;

    if (resetCycle) {
      pause();
      state.cycle = -1;
    } else if (state.cycle > state.maxCycle) {
      state.cycle = state.maxCycle;
    }

    els.cycleScrubber.max = String(state.maxCycle);
    els.cycleScrubber.value = String(state.cycle);

    if (state.selectedPE && (state.selectedPE.r >= state.n || state.selectedPE.c >= state.n)) {
      state.selectedPE = null;
    }
    if (state.traced && (state.traced.row >= state.n || state.traced.col >= state.n)) {
      state.traced = null;
    }

    renderAll();
  }

  function getSnapshots() {
    const convIdx = Math.min(Math.max(state.cycle + 1, 0), state.convSim.snapshots.length - 1);
    const sysIdx = Math.min(Math.max(state.cycle + 1, 0), state.sysSim.snapshots.length - 1);
    return {
      convSnap: state.convSim.snapshots[convIdx],
      sysSnap: state.sysSim.snapshots[sysIdx]
    };
  }

  function setCycle(nextCycle) {
    state.cycle = Math.min(Math.max(nextCycle, -1), state.maxCycle);
    els.cycleScrubber.value = String(state.cycle);
    renderAll();
  }

  function play() {
    if (state.isPlaying) return;
    if (state.cycle >= state.maxCycle) {
      state.cycle = -1;
      els.cycleScrubber.value = String(state.cycle);
      renderAll();
    }
    state.isPlaying = true;
    els.btnPlay.textContent = '⏸ Pause';
    scheduleTick();
  }

  function pause() {
    state.isPlaying = false;
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
    els.btnPlay.textContent = '▶ Play';
  }

  function scheduleTick() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
    }
    const intervalMs = Math.max(160, Math.round(900 / state.speed));
    state.timerId = setInterval(() => {
      if (state.cycle >= state.maxCycle) {
        pause();
        return;
      }
      setCycle(state.cycle + 1);
      if (state.cycle >= state.maxCycle) {
        pause();
      }
    }, intervalMs);
  }

  function isTracedCell(matrix, row, col) {
    return !!(state.traced && state.traced.matrix === matrix && state.traced.row === row && state.traced.col === col);
  }

  function toggleTrace(matrix, row, col) {
    if (isTracedCell(matrix, row, col)) {
      state.traced = null;
    } else {
      state.traced = { matrix, row, col };
    }
    renderAll();
  }

  function renderHeader() {
    const flowName = state.sysMode === 'weight-stationary' ? 'Weight-Stationary (TPU)' : 'Output-Stationary';
    const tierName = state.memoryTier === 'dram' ? 'DRAM 640 pJ' : 'SRAM 5 pJ';
    els.headerModeChip.textContent = `${state.n}×${state.n} · ${flowName} · ${tierName}`;
    els.sysSubtitle.textContent = `${flowName} · Edge-Fetch & Neighbor Streaming`;
    els.convMemLabel.textContent = state.memoryTier === 'dram' ? 'DRAM Off-Chip Memory (640 pJ)' : 'SRAM On-Chip Memory (5 pJ)';

    if (state.cycle < 0) {
      els.cycleLabel.textContent = `t = ready / ${state.maxCycle}`;
    } else {
      els.cycleLabel.textContent = `t = ${state.cycle} / ${state.maxCycle}`;
    }

    els.btnPrev.disabled = state.cycle <= -1;
    els.btnNext.disabled = state.cycle >= state.maxCycle;
    els.cycleScrubber.setAttribute(
      'aria-valuetext',
      state.cycle < 0 ? 'Ready' : `Cycle ${state.cycle} of ${state.maxCycle}`
    );
    els.speedSlider.setAttribute('aria-valuetext', formatSpeed(state.speed));
  }

  function renderNarratorAndTrace(convSnap, sysSnap) {
    els.cycleNarrative.textContent = Sim.getCycleNarrative(convSnap, sysSnap, state.cycle, {
      n: state.n,
      convMode: state.convMode,
      sysMode: state.sysMode
    });

    if (state.traced) {
      const { matrix, row, col } = state.traced;
      const val = matrix === 'A' ? state.A[row][col] : state.B[row][col];
      const convCount = matrix === 'A' ? convSnap.aReads[row][col] : convSnap.bReads[row][col];
      const sysCount = matrix === 'A' ? sysSnap.aReads[row][col] : sysSnap.bReads[row][col];
      const sysSemantics = matrix === 'B' && state.sysMode === 'weight-stationary'
        ? `1 preload, reused across ${state.n} MACs in one PE`
        : `1 edge read, reused across ${state.n} PEs`;
      els.traceBannerText.textContent =
        `Tracing ${matrix}[${row},${col}] = ${val} — Conv reads: ${convCount}× (of ${state.n}×) | Systolic reads: ${sysCount}× (of ${sysSemantics})`;
      els.traceBanner.classList.remove('hidden');
    } else {
      els.traceBanner.classList.add('hidden');
    }
  }

  function renderConventional(snap) {
    // Pills
    if (state.cycle < 0) {
      els.convStatusPill.textContent = 'Ready';
      els.convStatusPill.className = 'pill';
    } else if (snap.done) {
      els.convStatusPill.textContent = `Done @ t=${snap.totalCycles - 1}`;
      els.convStatusPill.className = 'pill pill-done';
    } else {
      els.convStatusPill.textContent = `Active · t=${snap.t}`;
      els.convStatusPill.className = 'pill pill-active';
    }
    els.convReadsPill.textContent = `${snap.sramReads} reads`;

    // Matrix A, B, C
    const buildGrid = (el, matrixType, data, readCounts, activeList, isC) => {
      el.innerHTML = '';
      el.style.gridTemplateColumns = `repeat(${state.n}, auto)`;
      for (let r = 0; r < state.n; r++) {
        for (let c = 0; c < state.n; c++) {
          const cell = document.createElement('div');
          cell.className = 'mat-cell';
          const v = data[r][c];
          if (isC) {
            cell.classList.add(v === null ? 'cell-empty' : 'cell-c');
            if (snap.cDone[r][c]) cell.classList.add('c-done');
            cell.textContent = v === null ? '·' : String(v);
            if (activeList.some((p) => p.row === r && p.col === c)) {
              cell.classList.add('writing-now');
            }
          } else {
            cell.classList.add('clickable', matrixType === 'A' ? 'cell-a' : 'cell-b');
            cell.textContent = String(v);
            cell.title = `Click to trace ${matrixType}[${r},${c}] = ${v}`;
            const rc = readCounts[r][c];
            const traced = isTracedCell(matrixType, r, c);
            cell.dataset.focusKey = `conv-${matrixType}-${r}-${c}`;
            cell.setAttribute('role', 'button');
            cell.tabIndex = 0;
            cell.setAttribute('aria-pressed', String(traced));
            cell.setAttribute('aria-label', `Trace ${matrixType}[${r},${c}] = ${v}, read ${rc} time${rc === 1 ? '' : 's'} so far`);
            cell.addEventListener('click', () => toggleTrace(matrixType, r, c));
            cell.addEventListener('keydown', (event) => {
              if (event.key === 'Enter' || event.key === ' ' || event.code === 'Space') {
                event.preventDefault();
                event.stopPropagation();
                if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
                toggleTrace(matrixType, r, c);
              }
            });
            if (activeList.some((p) => p.row === r && p.col === c)) {
              cell.classList.add('reading-now');
            }
            if (traced) {
              cell.classList.add('traced');
            }
            if (rc > 0) {
              const badge = document.createElement('span');
              badge.className = 'read-badge' + (rc > 1 ? ' hot' : '');
              badge.textContent = `${rc}×`;
              badge.setAttribute('aria-hidden', 'true');
              cell.appendChild(badge);
            }
          }
          el.appendChild(cell);
        }
      }
    };

    buildGrid(els.convMatrixA, 'A', state.A, snap.aReads, snap.activeReadsA, false);
    buildGrid(els.convMatrixB, 'B', state.B, snap.bReads, snap.activeReadsB, false);
    buildGrid(els.convMatrixC, 'C', snap.C, null, snap.activeWritesC, true);

    // Bus meter & packets
    const maxPossibleBus = state.convMode === 'simd' ? 3 * state.n : 3;
    const pct = Math.min(100, (snap.busLoad / maxPossibleBus) * 100);
    els.busMeterFill.style.width = `${pct}%`;
    els.busLoadText.textContent = `${snap.busLoad} packet${snap.busLoad === 1 ? '' : 's'}/cycle`;

    els.busPacketsLane.innerHTML = '';
    if (snap.busPackets.length === 0) {
      const idle = document.createElement('span');
      idle.className = 'bus-idle-msg';
      idle.textContent = snap.done ? 'All operands transferred · Bus idle' : 'Waiting for clock tick…';
      els.busPacketsLane.appendChild(idle);
    } else {
      snap.busPackets.forEach((pkt) => {
        const chip = document.createElement('span');
        const cls = pkt.type === 'A' ? 'pkt-a' : pkt.type === 'B' ? 'pkt-b' : 'pkt-c';
        chip.className = `bus-packet ${cls}`;
        if (pkt.type !== 'C' && isTracedCell(pkt.type, pkt.row, pkt.col)) {
          chip.classList.add('traced');
        }
        const arrow = pkt.dir === 'write' ? '↑ WR' : '↓ RD';
        chip.textContent = `${arrow} ${pkt.type}[${pkt.row},${pkt.col}]=${pkt.val}`;
        els.busPacketsLane.appendChild(chip);
      });
    }

    // ALU Cores
    const laneCount = state.convMode === 'simd' ? state.n : 1;
    els.convAluLabel.textContent = state.convMode === 'simd' ? `ALU / MAC Array (${state.n} Parallel Lanes)` : 'ALU / MAC Unit (1 Core)';
    els.convAluNote.textContent = state.convMode === 'simd'
      ? 'Parallel compute, still 2N³ bus reads'
      : 'Executes 1 multiply-accumulate per cycle';

    els.convAluGrid.innerHTML = '';
    for (let lane = 0; lane < laneCount; lane++) {
      const op = snap.activeOps.find((o) => o.lane === lane);
      const card = document.createElement('div');
      card.className = 'alu-core' + (op ? ' active' : '');
      const title = document.createElement('div');
      title.className = 'alu-core-title';
      title.innerHTML = `<span>${laneCount === 1 ? 'MAC Core' : 'Lane ' + lane}</span><span>${op ? `C[${op.i},${op.j}]` : 'IDLE'}</span>`;
      const formula = document.createElement('div');
      formula.className = 'alu-formula';
      const result = document.createElement('div');
      result.className = 'alu-result';

      if (op) {
        formula.innerHTML = `<span class="tint-a">${op.aVal}</span> × <span class="tint-b">${op.bVal}</span> + ${op.prevAcc} = ${op.newAcc}`;
        result.textContent = op.wroteBack ? `k=${op.k} · Write C[${op.i},${op.j}] → Mem` : `k=${op.k} · prod=${op.prod}`;
      } else {
        formula.textContent = snap.done ? 'Complete' : '— × — + —';
        result.textContent = snap.done ? `Finished in ${snap.totalCycles} cycles` : 'Ready';
      }

      card.appendChild(title);
      card.appendChild(formula);
      card.appendChild(result);
      els.convAluGrid.appendChild(card);
    }
  }

  function renderSystolic(snap) {
    const n = state.n;
    const isWS = state.sysMode === 'weight-stationary';

    // Pills
    if (state.cycle < 0) {
      els.sysStatusPill.textContent = isWS ? `Preloaded (${snap.preloadReads} rd)` : 'Ready';
      els.sysStatusPill.className = 'pill';
    } else if (snap.done) {
      const idleSuffix = state.cycle > snap.totalCycles - 1 ? ' · idle' : '';
      els.sysStatusPill.textContent = `Done @ t=${snap.totalCycles - 1}${idleSuffix}`;
      els.sysStatusPill.className = 'pill pill-done';
    } else {
      els.sysStatusPill.textContent = `Active · t=${snap.t}`;
      els.sysStatusPill.className = 'pill pill-active';
    }
    els.sysReadsPill.textContent = `${snap.sramReads} reads`;

    // Build spatial CSS grid:
    // Columns: [leftQueue] [leftEdgeArrow] PE0 [hop01] PE1 [hop12] PE2 ...
    // Rows:    [topQueue]  [topEdgeArrow]  PE0 [hop01] PE1 [hop12] PE2 ... (+ drain row in WS)
    const host = els.systolicGridHost;
    host.innerHTML = '';

    const colTracks = ['auto', '22px'];
    for (let c = 0; c < n; c++) {
      colTracks.push('auto');
      if (c < n - 1) colTracks.push('24px');
    }
    host.style.gridTemplateColumns = colTracks.join(' ');

    const makeEl = (tag, cls, text) => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text !== undefined) e.textContent = text;
      return e;
    };

    const makeSpacer = () => makeEl('div', '');

    const decorateTraceToken = (tok, matrix, row, col, where, value, inCycle) => {
      const traced = isTracedCell(matrix, row, col);
      tok.dataset.focusKey = `queue-${where}-${matrix}-${row}-${col}`;
      tok.setAttribute('role', 'button');
      tok.tabIndex = 0;
      tok.setAttribute('aria-pressed', String(traced));
      tok.setAttribute('aria-label', `Trace ${matrix}[${row},${col}] = ${value} from the ${where}-edge queue, enters at cycle ${inCycle}`);
      tok.addEventListener('click', () => toggleTrace(matrix, row, col));
      tok.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ' || event.code === 'Space') {
          event.preventDefault();
          event.stopPropagation();
          if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
          toggleTrace(matrix, row, col);
        }
      });
      if (traced) tok.classList.add('traced');
    };

    // ROW 0: Top Queues
    const corner = makeEl('div', 'sys-corner');
    corner.innerHTML = isWS
      ? '<span class="tint-a">A →</span><br/><span class="tint-c">0 ↓</span>'
      : '<span class="tint-a">A →</span><br/><span class="tint-b">B ↓</span>';
    host.appendChild(corner);
    host.appendChild(makeSpacer());

    for (let c = 0; c < n; c++) {
      const qBox = makeEl('div', 'edge-queue-col');
      const queue = snap.topQueues[c];
      queue.forEach((item, idx) => {
        if (!item) {
          qBox.appendChild(makeEl('span', 'q-token tok-bubble', '·'));
          return;
        }
        const cls = item.type === 'B' ? 'tok-b' : 'tok-p';
        const tok = makeEl('span', `q-token ${cls}${idx === 0 ? ' next-in' : ''}`, String(item.val));
        if (item.type === 'B') {
          tok.title = `B[${item.row},${item.col}] = ${item.val} (enters t=${item.inCycle})`;
          decorateTraceToken(tok, 'B', item.row, item.col, 'top', item.val, item.inCycle);
        } else {
          tok.title = `Initial partial sum 0 for C[${item.row},${item.col}] (enters t=${item.inCycle})`;
        }
        qBox.appendChild(tok);
      });
      host.appendChild(qBox);
      if (c < n - 1) host.appendChild(makeSpacer());
    }

    // ROW 1: Top Edge Arrows
    host.appendChild(makeSpacer());
    host.appendChild(makeSpacer());
    for (let c = 0; c < n; c++) {
      const fetch = snap.topFetches.find((f) => f.peC === c);
      const arr = makeEl('div', 'edge-arrow', '↓');
      if (fetch) {
        if (fetch.type === 'B') {
          arr.classList.add('edge-read-b');
          const lbl = makeEl('span', 'arrow-val', String(fetch.val));
          arr.appendChild(lbl);
          if (isTracedCell('B', fetch.row, fetch.col)) arr.classList.add('traced');
        } else {
          arr.classList.add('edge-zero');
          const lbl = makeEl('span', 'arrow-val', '0');
          arr.appendChild(lbl);
        }
      }
      host.appendChild(arr);
      if (c < n - 1) host.appendChild(makeSpacer());
    }

    // PE ROWS (+ vertical hop rows between them)
    for (let r = 0; r < n; r++) {
      // Left Queue
      const lq = makeEl('div', 'edge-queue-row');
      snap.leftQueues[r].forEach((item, idx) => {
        if (!item) {
          lq.appendChild(makeEl('span', 'q-token tok-bubble', '·'));
          return;
        }
        const tok = makeEl('span', `q-token tok-a${idx === 0 ? ' next-in' : ''}`, String(item.val));
        tok.title = `A[${item.row},${item.col}] = ${item.val} (enters t=${item.inCycle})`;
        decorateTraceToken(tok, 'A', item.row, item.col, 'left', item.val, item.inCycle);
        lq.appendChild(tok);
      });
      host.appendChild(lq);

      // Left Edge Arrow
      const lf = snap.leftFetches.find((f) => f.peR === r);
      const lArr = makeEl('div', 'edge-arrow', '→');
      if (lf) {
        lArr.classList.add('edge-read-a');
        lArr.appendChild(makeEl('span', 'arrow-val', String(lf.val)));
        if (isTracedCell('A', lf.row, lf.col)) lArr.classList.add('traced');
      }
      host.appendChild(lArr);

      // PEs and Horizontal Hop Arrows
      for (let c = 0; c < n; c++) {
        const pe = snap.peState[r][c];
        const cell = makeEl('div', 'pe-cell' + (n === 4 ? ' size-4' : ''));
        if (pe.active) cell.classList.add('pe-active');
        if (pe.done && !isWS) cell.classList.add('pe-done');
        const selected = !!(state.selectedPE && state.selectedPE.r === r && state.selectedPE.c === c);
        if (selected) cell.classList.add('pe-selected');

        // Check if this PE is currently using (or holding) the traced element
        const holdsTraced =
          (pe.active && pe.aRef && isTracedCell('A', pe.aRef.row, pe.aRef.col)) ||
          (pe.active && pe.bRef && isTracedCell('B', pe.bRef.row, pe.bRef.col)) ||
          (isWS && isTracedCell('B', r, c));
        if (holdsTraced) {
          cell.classList.add('traced-pe');
        }

        const top = makeEl('div', 'pe-top');
        if (isWS) {
          top.innerHTML = `<span>(${r},${c})</span><span class="tint-b">W=${pe.weight}</span>`;
        } else {
          top.innerHTML = `<span>PE(${r},${c})</span><span>${pe.done ? '✓' : pe.active ? `k=${pe.k}` : ''}</span>`;
        }

        const mid = makeEl('div', 'pe-mid');
        if (pe.active) {
          if (isWS) {
            mid.innerHTML = `<span class="tint-a">${pe.aIn}</span>×<span class="tint-b">${pe.weight}</span>+${pe.pIn}`;
          } else {
            mid.innerHTML = `<span class="tint-a">${pe.aIn}</span>×<span class="tint-b">${pe.bIn}</span>=${pe.prod}`;
          }
        } else {
          mid.textContent = isWS ? (snap.preloadActive ? 'W loaded' : 'idle') : (pe.done ? `C=${pe.acc}` : 'idle');
          mid.style.color = pe.done && !isWS ? 'var(--color-c)' : 'var(--text-muted)';
        }

        const bot = makeEl('div', 'pe-bot');
        if (isWS) {
          bot.innerHTML = `<span class="mini-note">pOut</span><span class="pe-acc">${pe.active ? pe.pOut : '—'}</span>`;
        } else {
          bot.innerHTML = `<span class="mini-note">acc</span><span class="pe-acc">${pe.acc}</span>`;
        }

        cell.appendChild(top);
        cell.appendChild(mid);
        cell.appendChild(bot);
        let peLabel = `Inspect PE(${r},${c})`;
        if (isWS) peLabel += `, stationary weight B[${r},${c}] = ${pe.weight}`;
        if (pe.active) {
          peLabel += isWS
            ? `, active on activation row i=${pe.i}, incoming partial sum ${pe.pIn}, outgoing partial sum ${pe.pOut}`
            : `, active at k=${pe.k}, multiplying ${pe.aIn} by ${pe.bIn}, accumulator ${pe.acc}`;
        } else if (isWS) {
          peLabel += pe.done ? `, drained result ${pe.acc}` : ', idle';
        } else {
          peLabel += pe.done ? `, complete, result ${pe.acc}` : ', idle';
        }
        cell.dataset.focusKey = `pe-${r}-${c}`;
        cell.setAttribute('role', 'button');
        cell.tabIndex = 0;
        cell.setAttribute('aria-pressed', String(selected));
        cell.setAttribute('aria-label', peLabel);
        cell.title = `Click to inspect PE(${r},${c})`;
        const activatePE = () => {
          state.selectedPE = { r, c };
          renderAll();
        };
        cell.addEventListener('click', activatePE);
        cell.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ' || event.code === 'Space') {
            event.preventDefault();
            event.stopPropagation();
            if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
            activatePE();
          }
        });
        host.appendChild(cell);

        if (c < n - 1) {
          const hop = snap.rightHops.find((h) => h.fromR === r && h.fromC === c);
          const hArr = makeEl('div', 'edge-arrow', '→');
          if (hop) {
            hArr.classList.add('hop-active');
            hArr.appendChild(makeEl('span', 'arrow-val', String(hop.val)));
            if (isTracedCell('A', hop.row, hop.col)) hArr.classList.add('traced');
          }
          host.appendChild(hArr);
        }
      }

      // Vertical Hop Arrows Row
      if (r < n - 1) {
        host.appendChild(makeSpacer());
        host.appendChild(makeSpacer());
        for (let c = 0; c < n; c++) {
          const hop = snap.downHops.find((h) => h.fromR === r && h.fromC === c);
          const vArr = makeEl('div', 'edge-arrow', '↓');
          if (hop) {
            vArr.classList.add('hop-active');
            vArr.appendChild(makeEl('span', 'arrow-val', String(hop.val)));
            if (hop.type === 'B' && isTracedCell('B', hop.row, hop.col)) {
              vArr.classList.add('traced');
            }
          }
          host.appendChild(vArr);
          if (c < n - 1) host.appendChild(makeSpacer());
        }
      }
    }

    // Bottom Drain Row for Weight-Stationary
    if (isWS) {
      host.appendChild(makeSpacer());
      host.appendChild(makeSpacer());
      for (let c = 0; c < n; c++) {
        const drain = snap.bottomDrains.find((d) => d.peC === c);
        const chip = makeEl('div', 'sys-drain-chip' + (drain ? ' draining' : ''));
        chip.textContent = drain ? `↓ C[${drain.row},${drain.col}]=${drain.val}` : '↓ out';
        host.appendChild(chip);
        if (c < n - 1) host.appendChild(makeSpacer());
      }
    }

    // Output Matrix C
    els.sysMatrixC.innerHTML = '';
    els.sysMatrixC.style.gridTemplateColumns = `repeat(${n}, auto)`;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const val = snap.C[r][c];
        const cell = makeEl('div', 'mat-cell');
        cell.classList.add(val === null ? 'cell-empty' : 'cell-c');
        if (snap.cDone[r][c]) cell.classList.add('c-done');
        cell.textContent = val === null ? '·' : String(val);
        if (isWS && snap.bottomDrains.some((d) => d.row === r && d.col === c)) {
          cell.classList.add('writing-now');
        }
        els.sysMatrixC.appendChild(cell);
      }
    }

    renderPEInspector(snap);
  }

  function renderPEInspector(snap) {
    const host = els.peInspector;
    if (!state.selectedPE) {
      host.innerHTML = `
        <div class="inspector-title">PE Inspector</div>
        <p class="inspector-empty">Click any Processing Element (PE) in the grid to inspect its multiply-accumulate history and edge vs. neighbor sources.</p>
      `;
      return;
    }

    const { r, c } = state.selectedPE;
    const hist = snap.peHistory[r][c];
    const isWS = state.sysMode === 'weight-stationary';
    const header = isWS
      ? `PE(${r},${c}) · Stationary weight B[${r},${c}] = ${state.B[r][c]}`
      : `PE(${r},${c}) · Accumulating C[${r},${c}]`;

    host.innerHTML = `<div class="inspector-title">${header}</div>`;
    if (hist.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'inspector-empty';
      empty.textContent = 'Wavefront has not reached this PE yet. Step forward to see its operations.';
      host.appendChild(empty);
      return;
    }

    hist.forEach((ev) => {
      const row = document.createElement('div');
      row.className = 'inspector-line';
      const srcA = ev.fromLeftEdge ? 'edge RD' : 'left hop';
      const srcB = isWS
        ? `W·${ev.fromTopEdge ? '0' : 'pIn'}`
        : (ev.fromTopEdge ? 'edge RD' : 'top hop');
      row.innerHTML = `
        <span>t=${ev.t}: ${ev.aVal}×${ev.bVal}+${isWS ? ev.pIn : ev.prevAcc} = <strong class="tint-c">${ev.newAcc}</strong></span>
        <span class="mini-note">${srcA}, ${srcB}</span>
      `;
      host.appendChild(row);
    });
  }

  function renderDashboard(convSnap, sysSnap) {
    const n = state.n;
    const convFinal = state.convSim.finalSnapshot;
    const sysFinal = state.sysSim.finalSnapshot;

    const convE = Sim.computeEnergy(convSnap, state.memoryTier);
    const sysE = Sim.computeEnergy(sysSnap, state.memoryTier);

    const maxReads = Math.max(convFinal.sramReads, 1);
    els.barConvReads.style.width = `${(convSnap.sramReads / maxReads) * 100}%`;
    els.barSysReads.style.width = `${(sysSnap.sramReads / maxReads) * 100}%`;
    els.valConvReads.textContent = `${convSnap.sramReads}`;
    els.valSysReads.textContent = `${sysSnap.sramReads}`;
    if (convSnap.sramReads > 0 && sysSnap.sramReads > 0) {
      const readRatio = convSnap.sramReads / sysSnap.sramReads;
      if (readRatio >= 1.05) {
        els.badgeReadReduction.textContent = `${readRatio.toFixed(1)}× fewer`;
      } else if (1 / readRatio >= 1.05) {
        els.badgeReadReduction.textContent = `${(1 / readRatio).toFixed(1)}× more`;
      } else {
        els.badgeReadReduction.textContent = 'Even so far';
      }
    } else {
      els.badgeReadReduction.textContent = `${n}× goal`;
    }
    els.footReads.textContent = `Full run: Conv ${convFinal.sramReads} vs Systolic ${sysFinal.sramReads} (${n}.0× fewer)`;

    // Energy stacked bars scaled against full conventional energy
    const convFinalE = Sim.computeEnergy(convFinal, state.memoryTier);
    const maxE = Math.max(convFinalE.totalPJ, 1);

    els.barConvEnergyMem.style.width = `${(convE.memoryPJ / maxE) * 100}%`;
    els.barConvEnergyCmp.style.width = `${(convE.computePJ / maxE) * 100}%`;
    els.barSysEnergyMem.style.width = `${(sysE.memoryPJ / maxE) * 100}%`;
    els.barSysEnergyHop.style.width = `${(sysE.localHopPJ / maxE) * 100}%`;
    els.barSysEnergyCmp.style.width = `${(sysE.computePJ / maxE) * 100}%`;

    els.valConvEnergy.textContent = formatEnergy(convE.totalPJ);
    els.valSysEnergy.textContent = formatEnergy(sysE.totalPJ);

    if (convE.totalPJ > 0 && sysE.totalPJ > 0) {
      const energyRatio = convE.totalPJ / sysE.totalPJ;
      if (energyRatio >= 1.05) {
        els.badgeEnergySavings.textContent = `${energyRatio.toFixed(1)}× less`;
      } else if (1 / energyRatio >= 1.05) {
        els.badgeEnergySavings.textContent = `${(1 / energyRatio).toFixed(1)}× more`;
      } else {
        els.badgeEnergySavings.textContent = 'About even';
      }
    } else {
      const fullRatio = convFinalE.totalPJ / Sim.computeEnergy(sysFinal, state.memoryTier).totalPJ;
      els.badgeEnergySavings.textContent = `${fullRatio.toFixed(1)}× goal`;
    }

    // Arithmetic intensity / reuse
    const convAI = convSnap.sramReads > 0 ? convSnap.macOps / convSnap.sramReads : 0;
    const sysAI = sysSnap.sramReads > 0 ? sysSnap.macOps / sysSnap.sramReads : 0;
    els.valConvIntensity.textContent = convAI.toFixed(2);
    els.valSysIntensity.textContent = sysAI.toFixed(2);
    els.valSysHops.textContent = String(sysSnap.localHops);
    els.badgeReuseRatio.textContent = `${(n / 2).toFixed(1)} vs 0.5`;
    els.footReuse.textContent = `Full run: Conv 0.50 vs Systolic ${(n / 2).toFixed(2)} MAC/read`;

    // Cycles
    const convCur = convSnap.t < 0 ? 0 : Math.min(convSnap.t + 1, state.convSim.totalCycles);
    const sysCur = sysSnap.t < 0 ? 0 : Math.min(sysSnap.t + 1, state.sysSim.totalCycles);
    const maxCyc = state.convSim.totalCycles;
    els.barConvCycles.style.width = `${(convCur / maxCyc) * 100}%`;
    els.barSysCycles.style.width = `${(sysCur / maxCyc) * 100}%`;
    els.valConvCycles.textContent = `${convCur} / ${state.convSim.totalCycles}`;
    els.valSysCycles.textContent = `${sysCur} / ${state.sysSim.totalCycles}`;
    const speedup = state.convSim.totalCycles / state.sysSim.totalCycles;
    if (Math.abs(speedup - 1) < 0.05) {
      els.badgeSpeedup.textContent = 'Same cycles';
    } else if (speedup > 1) {
      els.badgeSpeedup.textContent = `${speedup.toFixed(1)}× faster`;
    } else {
      els.badgeSpeedup.textContent = `${(1 / speedup).toFixed(1)}× slower`;
    }
    els.footCycles.textContent = `Systolic finishes in 3N − 2 = ${state.sysSim.totalCycles} cycles`;

    const bothDone = convSnap.done && sysSnap.done;
    els.dashboardTag.textContent = bothDone
      ? `Complete · Verified exact match C = A × B`
      : state.cycle < 0
        ? `Ready · Toggle SRAM/DRAM to see energy shift`
        : `Cycle t = ${state.cycle} · Cumulative`;
  }

  function renderMatrixEditor() {
    const buildInputs = (container, mat, prefix) => {
      container.innerHTML = '';
      container.style.gridTemplateColumns = `repeat(${state.n}, auto)`;
      for (let r = 0; r < state.n; r++) {
        for (let c = 0; c < state.n; c++) {
          const inp = document.createElement('input');
          inp.type = 'number';
          inp.min = '-9';
          inp.max = '9';
          inp.value = String(mat[r][c]);
          inp.dataset.matrix = prefix;
          inp.dataset.row = String(r);
          inp.dataset.col = String(c);
          inp.dataset.focusKey = `editor-${prefix}-${r}-${c}`;
          inp.setAttribute('aria-label', `Matrix ${prefix}, row ${r + 1}, column ${c + 1}`);
          inp.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              event.stopPropagation();
              applyMatricesFromEditor();
            }
          });
          container.appendChild(inp);
        }
      }
    };
    buildInputs(els.editorGridA, state.A, 'A');
    buildInputs(els.editorGridB, state.B, 'B');
  }

  function applyMatricesFromEditor() {
    const active = document.activeElement;
    const activeKey = active && active.dataset ? active.dataset.focusKey : null;
    const editorFocusKey = activeKey && activeKey.startsWith('editor-') ? activeKey : null;
    const clamp = (v) => {
      const num = parseInt(v, 10);
      if (Number.isNaN(num)) return 1;
      return Math.max(-9, Math.min(9, num));
    };
    const newA = Sim.zeros(state.n);
    const newB = Sim.zeros(state.n);
    els.editorGridA.querySelectorAll('input').forEach((inp) => {
      newA[Number(inp.dataset.row)][Number(inp.dataset.col)] = clamp(inp.value);
    });
    els.editorGridB.querySelectorAll('input').forEach((inp) => {
      newB[Number(inp.dataset.row)][Number(inp.dataset.col)] = clamp(inp.value);
    });
    state.A = newA;
    state.B = newB;
    renderMatrixEditor();
    rebuildSimulations(true);
    renderSkewDemo();
    if (editorFocusKey) restoreFocusByKey(editorFocusKey);
  }

  function renderScalingExplorer() {
    const n = state.scaleN;
    els.scaleNLabel.textContent = String(n);
    els.scaleSlider.value = String(n);
    els.scaleTierNote.textContent = state.memoryTier === 'dram'
      ? 'Using DRAM (640 pJ/access) tier'
      : 'Using SRAM (5 pJ/access) tier';

    document.querySelectorAll('.scale-btn').forEach((btn) => {
      setButtonPressed(btn, Number(btn.dataset.n) === n);
    });

    const pt = Sim.computeScalingPoint(n, state.memoryTier);
    els.scaleSlider.setAttribute('aria-valuetext', `N equals ${n}`);
    els.scalingSvg.setAttribute(
      'aria-label',
      `Memory reads scaling chart at N = ${n}: conventional ${pt.convReads.toLocaleString('en-US')} reads versus systolic ${pt.sysReads.toLocaleString('en-US')} reads; ${pt.energyRatio.toFixed(1)}× less energy with ${state.memoryTier.toUpperCase()}.`
    );

    // Update stat cards
    els.scalingStats.innerHTML = `
      <div class="scale-stat-box wide">
        <div class="scale-stat-label">Read Overhead Reduction @ ${n}×${n}</div>
        <div class="scale-stat-value tint-c">${pt.readReduction}× fewer memory reads</div>
        <div class="scale-stat-sub">Energy drops <strong>${pt.energyRatio.toFixed(1)}×</strong> in ${state.memoryTier.toUpperCase()} mode (${formatEnergy(pt.convEnergyPJ)} → ${formatEnergy(pt.sysEnergyPJ)})</div>
      </div>
      <div class="scale-stat-box">
        <div class="scale-stat-label">Conventional Reads (2N³)</div>
        <div class="scale-stat-value tint-bus">${formatCompact(pt.convReads)}</div>
        <div class="scale-stat-sub">${pt.convMemSharePct.toFixed(1)}% of energy is memory</div>
      </div>
      <div class="scale-stat-box">
        <div class="scale-stat-label">Systolic Reads (2N²)</div>
        <div class="scale-stat-value tint-c">${formatCompact(pt.sysReads)}</div>
        <div class="scale-stat-sub">${pt.sysMemSharePct.toFixed(1)}% of energy is memory</div>
      </div>
      <div class="scale-stat-box">
        <div class="scale-stat-label">Total MACs (N³)</div>
        <div class="scale-stat-value">${formatCompact(pt.macs)}</div>
        <div class="scale-stat-sub">Identical math on both chips</div>
      </div>
      <div class="scale-stat-box">
        <div class="scale-stat-label">Cycles (SIMD vs Systolic)</div>
        <div class="scale-stat-value tint-a">${formatCompact(pt.sysCycles)}</div>
        <div class="scale-stat-sub">vs ${formatCompact(pt.convCyclesSimd)} SIMD / ${formatCompact(pt.convCyclesScalar)} scalar</div>
      </div>
    `;

    // Render SVG Log-Scale Chart
    const svg = els.scalingSvg;
    const W = 640;
    const H = 260;
    const padL = 62;
    const padR = 24;
    const padT = 26;
    const padB = 42;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const minN = 2;
    const maxN = 256;
    const logMinY = Math.log10(8); // 2*2^2 = 8
    const logMaxY = Math.log10(2 * Math.pow(256, 3) * 1.4);

    const xOf = (val) => padL + ((Math.log2(val) - Math.log2(minN)) / (Math.log2(maxN) - Math.log2(minN))) * plotW;
    const yOf = (reads) => padT + (1 - (Math.log10(reads) - logMinY) / (logMaxY - logMinY)) * plotH;

    const sampleNs = [2, 3, 4, 6, 8, 12, 16, 24, 32, 48, 64, 96, 128, 192, 256];
    const convPts = sampleNs.map((k) => `${xOf(k).toFixed(1)},${yOf(2 * k * k * k).toFixed(1)}`).join(' ');
    const sysPts = sampleNs.map((k) => `${xOf(k).toFixed(1)},${yOf(2 * k * k).toFixed(1)}`).join(' ');

    const yTicks = [1e1, 1e2, 1e3, 1e4, 1e5, 1e6, 1e7];
    const xTicks = [2, 4, 8, 16, 32, 64, 128, 256];

    const curX = xOf(n);
    const curConvY = yOf(pt.convReads);
    const curSysY = yOf(pt.sysReads);

    let out = '';
    // Grid lines
    yTicks.forEach((t) => {
      const y = yOf(t);
      if (y < padT - 2 || y > padT + plotH + 2) return;
      out += `<line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#e9dff5" stroke-width="1" />`;
      out += `<text x="${padL - 8}" y="${y + 4}" text-anchor="end" fill="#6b5c82" font-size="10" font-family="ui-monospace, monospace">${formatCompact(t)}</text>`;
    });

    xTicks.forEach((t) => {
      const x = xOf(t);
      out += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + plotH}" stroke="#e9dff5" stroke-width="1" stroke-dasharray="3,4" />`;
      out += `<text x="${x}" y="${padT + plotH + 16}" text-anchor="middle" fill="#6b5c82" font-size="10" font-family="ui-monospace, monospace">${t}</text>`;
    });

    // Axes labels
    out += `<text x="${padL + plotW / 2}" y="${H - 6}" text-anchor="middle" fill="#3d2e54" font-size="11" font-weight="700">Matrix Dimension N (log scale)</text>`;
    out += `<text x="14" y="${padT + plotH / 2}" transform="rotate(-90 14 ${padT + plotH / 2})" text-anchor="middle" fill="#3d2e54" font-size="11" font-weight="700">Memory Reads (log)</text>`;

    // Shaded gap polygon
    const gapPoly = sampleNs.map((k) => `${xOf(k).toFixed(1)},${yOf(2 * k * k * k).toFixed(1)}`)
      .concat(sampleNs.slice().reverse().map((k) => `${xOf(k).toFixed(1)},${yOf(2 * k * k).toFixed(1)}`))
      .join(' ');
    out += `<polygon points="${gapPoly}" fill="rgba(212,247,0,0.22)" />`;

    // Curves
    out += `<polyline points="${convPts}" fill="none" stroke="#a3cc00" stroke-width="2.5" stroke-linejoin="round" />`;
    out += `<polyline points="${sysPts}" fill="none" stroke="#16a34a" stroke-width="2.5" stroke-linejoin="round" />`;

    // Vertical marker at current N
    out += `<line x1="${curX}" y1="${padT}" x2="${curX}" y2="${padT + plotH}" stroke="#7c3aed" stroke-width="1.5" stroke-dasharray="4,3" />`;
    out += `<line x1="${curX}" y1="${curConvY}" x2="${curX}" y2="${curSysY}" stroke="#6d28d9" stroke-width="2.5" />`;
    out += `<circle cx="${curX}" cy="${curConvY}" r="5.5" fill="#d4f700" stroke="#4a6100" stroke-width="1.8" />`;
    out += `<circle cx="${curX}" cy="${curSysY}" r="5.5" fill="#16a34a" stroke="#ffffff" stroke-width="2" />`;

    // Legend top-left inside plot
    out += `
      <rect x="${padL + 10}" y="${padT + 6}" width="188" height="42" rx="8" fill="#ffffff" fill-opacity="0.95" stroke="#dfd0f0" stroke-width="1.2" />
      <line x1="${padL + 18}" y1="${padT + 20}" x2="${padL + 36}" y2="${padT + 20}" stroke="#a3cc00" stroke-width="2.5" />
      <text x="${padL + 42}" y="${padT + 24}" fill="#1a0f2e" font-size="10.5" font-weight="700">Conventional (2N³)</text>
      <line x1="${padL + 18}" y1="${padT + 36}" x2="${padL + 36}" y2="${padT + 36}" stroke="#16a34a" stroke-width="2.5" />
      <text x="${padL + 42}" y="${padT + 40}" fill="#1a0f2e" font-size="10.5" font-weight="700">Systolic Array (2N²)</text>
    `;

    svg.innerHTML = out;
  }

  function renderSkewDemo() {
    if (!els.skewDemoSeg || !els.skewLeftVal || !els.skewPeEq || !els.skewVerdict) return;
    if (!state.A[1] || !state.B[0]) return;

    const staggered = state.skewMode === 'staggered';
    const a10 = state.A[1][0];
    const a11 = state.A[1][1];
    const b00 = state.B[0][0];
    const correctProduct = a10 * b00;
    const wrongProduct = a11 * b00;

    els.skewDemoSeg.querySelectorAll('button[data-skew]').forEach((button) => {
      setButtonPressed(button, button.dataset.skew === state.skewMode);
    });
    els.skewTopVal.textContent = `B[0,0] = ${b00} ↓`;

    if (staggered) {
      els.skewLeftVal.textContent = `A[1,0] = ${a10} →`;
      els.skewLeftVal.className = 'skew-chip tok-a';
      els.skewLeftNote.textContent = 'delayed 1 tick';
      els.skewPeEq.textContent = `A[1,0] × B[0,0] = ${a10} × ${b00} = ${correctProduct}`;
      els.skewPeBox.classList.remove('mismatch');
      els.skewVerdict.className = 'skew-verdict ok';
      els.skewVerdict.textContent = `✓ Match: inner index k=0 lines up with k=0 — A[1,0] × B[0,0] = ${a10} × ${b00} = ${correctProduct}, the correct partial product for C[1,0].`;
    } else {
      els.skewLeftVal.textContent = `A[1,1] = ${a11} →`;
      els.skewLeftVal.className = 'skew-chip tok-a-bad';
      els.skewLeftNote.textContent = 'no delay (entered t=0, shifted!)';
      els.skewPeEq.textContent = `A[1,1] × B[0,0] = ${a11} × ${b00} = ${wrongProduct}`;
      els.skewPeBox.classList.add('mismatch');
      els.skewVerdict.className = 'skew-verdict bad';
      els.skewVerdict.textContent = `✕ Collision error: A[1,1] (k=1) meets B[0,0] (k=0) — inner indices mismatch, producing ${a11} × ${b00} = ${wrongProduct}, the wrong partial product for C[1,0].`;
    }
  }

  function renderAll() {
    const active = document.activeElement;
    const focusKey = active && active.dataset ? active.dataset.focusKey : null;
    const { convSnap, sysSnap } = getSnapshots();
    const convView = state.cycle > state.convSim.totalCycles - 1
      ? Sim.quiescentSnapshot(convSnap)
      : convSnap;
    const sysView = state.cycle > state.sysSim.totalCycles - 1
      ? Sim.quiescentSnapshot(sysSnap)
      : sysSnap;
    renderHeader();
    renderNarratorAndTrace(convSnap, sysSnap);
    renderConventional(convView);
    renderSystolic(sysView);
    renderDashboard(convSnap, sysSnap);
    renderScalingExplorer();
    restoreFocusByKey(focusKey);
  }

  function restoreFocusByKey(focusKey) {
    if (!focusKey) return false;
    for (const candidate of document.querySelectorAll('[data-focus-key]')) {
      if (candidate.dataset.focusKey === focusKey) {
        try {
          candidate.focus({ preventScroll: true });
        } catch (err) {
          candidate.focus();
        }
        return true;
      }
    }
    return false;
  }

  function bindEvents() {
    els.btnReset.addEventListener('click', () => {
      pause();
      setCycle(-1);
    });

    els.btnPrev.addEventListener('click', () => {
      pause();
      setCycle(state.cycle - 1);
    });

    els.btnNext.addEventListener('click', () => {
      pause();
      setCycle(state.cycle + 1);
    });

    els.btnPlay.addEventListener('click', () => {
      if (state.isPlaying) pause();
      else play();
    });

    els.speedSlider.addEventListener('input', (e) => {
      state.speed = parseFloat(e.target.value);
      els.speedLabel.textContent = formatSpeed(state.speed);
      els.speedSlider.setAttribute('aria-valuetext', formatSpeed(state.speed));
      if (state.isPlaying) scheduleTick();
    });

    els.cycleScrubber.addEventListener('input', (e) => {
      pause();
      setCycle(parseInt(e.target.value, 10));
    });

    // Segmented controls
    els.sizeSeg.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-size]');
      if (!btn) return;
      const newSize = Number(btn.dataset.size);
      if (newSize === state.n) return;
      state.n = newSize;
      state.A = Sim.cloneMatrix(Sim.PRESETS[newSize].A);
      state.B = Sim.cloneMatrix(Sim.PRESETS[newSize].B);
      syncSegment(els.sizeSeg, 'size', state.n);
      renderMatrixEditor();
      rebuildSimulations(true);
      renderSkewDemo();
    });

    els.sysModeSeg.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-sys]');
      if (!btn) return;
      if (btn.dataset.sys === state.sysMode) return;
      state.sysMode = btn.dataset.sys;
      syncSegment(els.sysModeSeg, 'sys', state.sysMode);
      rebuildSimulations(true);
    });

    els.convModeSeg.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-conv]');
      if (!btn) return;
      if (btn.dataset.conv === state.convMode) return;
      state.convMode = btn.dataset.conv;
      syncSegment(els.convModeSeg, 'conv', state.convMode);
      rebuildSimulations(true);
    });

    els.tierSeg.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-tier]');
      if (!btn) return;
      state.memoryTier = btn.dataset.tier;
      syncSegment(els.tierSeg, 'tier', state.memoryTier);
      renderAll();
    });

    els.btnClearTrace.addEventListener('click', () => {
      state.traced = null;
      renderAll();
    });

    // Matrix editor
    els.btnToggleEditor.addEventListener('click', () => {
      els.matrixEditorPanel.classList.toggle('hidden');
    });

    els.btnApplyMatrices.addEventListener('click', applyMatricesFromEditor);

    els.btnRandomMatrices.addEventListener('click', () => {
      const rnd = Sim.randomMatrices(state.n);
      state.A = rnd.A;
      state.B = rnd.B;
      renderMatrixEditor();
      rebuildSimulations(true);
      renderSkewDemo();
    });

    els.btnDefaultMatrices.addEventListener('click', () => {
      state.A = Sim.cloneMatrix(Sim.PRESETS[state.n].A);
      state.B = Sim.cloneMatrix(Sim.PRESETS[state.n].B);
      renderMatrixEditor();
      rebuildSimulations(true);
      renderSkewDemo();
    });

    // Scaling explorer
    els.scaleSlider.addEventListener('input', (e) => {
      state.scaleN = parseInt(e.target.value, 10);
      renderScalingExplorer();
    });

    document.querySelectorAll('.scale-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.scaleN = Number(btn.dataset.n);
        renderScalingExplorer();
      });
    });

    // Topbar tab active state toggle
    document.querySelectorAll('.topbar-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.topbar-tab').forEach((t) => t.classList.toggle('active', t === tab));
      });
    });

    // §02 Jump-to-simulator dataflow buttons
    document.querySelectorAll('[data-jump-sys]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetMode = btn.dataset.jumpSys;
        state.sysMode = targetMode;
        syncSegment(els.sysModeSeg, 'sys', targetMode);
        rebuildSimulations(true);
        const stageEl = document.getElementById('sim-stage');
        if (stageEl) {
          const reduceMotion = window.matchMedia
            && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          stageEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });

    // §03 Interactive Skew Timing Collision Demo
    if (els.skewDemoSeg) {
      els.skewDemoSeg.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-skew]');
        if (!btn) return;
        state.skewMode = btn.dataset.skew;
        renderSkewDemo();
      });
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target;
      const tagName = target && target.tagName ? target.tagName : '';
      const isSpace = e.code === 'Space' || e.key === ' ' || e.key === 'Spacebar';
      const isReset = e.key === 'r' || e.key === 'R';

      // Never intercept typing in text-like fields, selects or rich editors.
      if (tagName === 'TEXTAREA' || tagName === 'SELECT' || (target && target.isContentEditable)) return;
      if (target && target.closest && target.closest('textarea, select, [contenteditable=""], [contenteditable="true"]')) return;

      if (tagName === 'INPUT') {
        const type = (target.getAttribute('type') || 'text').toLowerCase();
        if (type !== 'range') {
          if ((type === 'checkbox' || type === 'radio') && (isSpace || e.key === 'Enter')) return;
          return;
        }
        // Leave range adjustment native. Space/R still work once the slider
        // has focus, so shortcuts remain usable after a value change.
        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp'
          || e.key === 'ArrowDown' || e.key === 'Home' || e.key === 'End'
          || e.key === 'PageUp' || e.key === 'PageDown') return;
      }

      if (target && target.closest) {
        const control = target.closest('button, [role="button"], summary');
        if (control && (isSpace || e.key === 'Enter')) return;
      }

      if (e.repeat) {
        if (isSpace) e.preventDefault();
        return;
      }

      if (isSpace) {
        e.preventDefault();
        if (state.isPlaying) pause();
        else play();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        pause();
        setCycle(state.cycle + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        pause();
        setCycle(state.cycle - 1);
      } else if (isReset) {
        e.preventDefault();
        pause();
        setCycle(-1);
      }
    });
  }

  function init() {
    cacheElements();
    bindEvents();
    renderMatrixEditor();
    rebuildSimulations(true);
    console.info('[SystolicSim] Initialized and verified all 4 simulation modes against exact C = A × B.');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
