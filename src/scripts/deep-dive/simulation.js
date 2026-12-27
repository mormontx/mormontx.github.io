/**
 * Deterministic Matrix Multiplication Hardware Simulation Engine
 * Compares Conventional Von Neumann (Scalar & SIMD) vs. Systolic Array
 * (Output-Stationary & Weight-Stationary / TPU-style).
 *
 * Zero DOM dependencies. Exposes window.SystolicSim.
 */
(function (root) {
  'use strict';

  // Energy model based on Horowitz, ISSCC 2014 (45nm process reference, approximate pJ/op)
  const ENERGY = Object.freeze({
    MAC_PJ: 4.6,          // 32-bit FP multiply (3.7) plus add (0.9)
    LOCAL_HOP_PJ: 1.0,    // Register-to-neighbor-PE transfer (assumed)
    SRAM_ACCESS_PJ: 5.0,  // On-chip SRAM buffer read/write
    DRAM_ACCESS_PJ: 640.0 // Off-chip DRAM read/write
  });

  // Clean small-integer presets for easy mental verification
  const PRESETS = Object.freeze({
    2: {
      A: [
        [2, 3],
        [4, 1]
      ],
      B: [
        [5, 2],
        [1, 6]
      ]
    },
    3: {
      A: [
        [2, 1, 3],
        [4, 2, 1],
        [1, 5, 2]
      ],
      B: [
        [3, 2, 1],
        [1, 4, 2],
        [2, 1, 5]
      ]
    },
    4: {
      A: [
        [2, 1, 3, 2],
        [4, 2, 1, 3],
        [1, 3, 2, 4],
        [3, 1, 4, 1]
      ],
      B: [
        [1, 3, 2, 1],
        [2, 1, 4, 2],
        [3, 2, 1, 3],
        [1, 4, 2, 2]
      ]
    }
  });

  function cloneMatrix(M) {
    return M.map((row) => row.slice());
  }

  function createGrid(n, fillVal) {
    const g = [];
    for (let r = 0; r < n; r++) {
      const row = [];
      for (let c = 0; c < n; c++) {
        row.push(typeof fillVal === 'function' ? fillVal(r, c) : fillVal);
      }
      g.push(row);
    }
    return g;
  }

  function zeros(n) {
    return createGrid(n, 0);
  }

  function randomMatrices(n) {
    const randInt = () => Math.floor(Math.random() * 6) + 1; // 1..6
    const A = createGrid(n, randInt);
    const B = createGrid(n, randInt);
    return { A, B };
  }

  function exactMatMul(A, B) {
    const n = A.length;
    const C = zeros(n);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        let sum = 0;
        for (let k = 0; k < n; k++) {
          sum += A[i][k] * B[k][j];
        }
        C[i][j] = sum;
      }
    }
    return C;
  }

  function matricesEqual(M1, M2) {
    if (M1.length !== M2.length) return false;
    for (let r = 0; r < M1.length; r++) {
      if (M1[r].length !== M2[r].length) return false;
      for (let c = 0; c < M1[r].length; c++) {
        if (M1[r][c] !== M2[r][c]) return false;
      }
    }
    return true;
  }

  function computeEnergy(metrics, memoryTier) {
    const accessCostPJ = memoryTier === 'dram' ? ENERGY.DRAM_ACCESS_PJ : ENERGY.SRAM_ACCESS_PJ;
    const macOps = metrics.macOps || 0;
    const localHops = metrics.localHops || 0;
    const memoryReads = metrics.sramReads || 0;
    const memoryWrites = metrics.sramWrites || 0;
    const computePJ = macOps * ENERGY.MAC_PJ;
    const localHopPJ = localHops * ENERGY.LOCAL_HOP_PJ;
    const memoryReadPJ = memoryReads * accessCostPJ;
    const memoryWritePJ = memoryWrites * accessCostPJ;
    const memoryPJ = memoryReadPJ + memoryWritePJ;
    const totalPJ = computePJ + localHopPJ + memoryPJ;
    return {
      computePJ,
      localHopPJ,
      memoryReadPJ,
      memoryWritePJ,
      memoryPJ,
      totalPJ,
      accessCostPJ,
      memoryReads,
      memoryWrites
    };
  }

  /**
   * Conventional Von Neumann CPU/GPU simulator.
   * mode:
   *  - 'scalar': 1 MAC/cycle (N^3 cycles), fetches A[i][k] and B[k][j] each cycle
   *  - 'simd':   N parallel MAC lanes/cycle (N^2 cycles), each lane pulls A[i][k] & B[k][j]
   *              over the memory bus without systolic forwarding (still 2*N^3 reads total)
   */
  function simulateConventional(A, B, mode) {
    const n = A.length;
    const convMode = mode === 'simd' ? 'simd' : 'scalar';
    const totalCycles = convMode === 'simd' ? n * n : n * n * n;

    const C = createGrid(n, null);
    const cDone = createGrid(n, false);
    const aReads = zeros(n);
    const bReads = zeros(n);

    let sramReads = 0;
    let sramWrites = 0;
    let macOps = 0;

    const snapshots = [];

    // Initial state t = -1
    snapshots.push({
      t: -1,
      done: false,
      justFinished: false,
      mode: convMode,
      n,
      totalCycles,
      activeOps: [],
      busPackets: [],
      busLoad: 0,
      cycleReads: 0,
      cycleWrites: 0,
      cycleMacs: 0,
      sramReads: 0,
      sramWrites: 0,
      macOps: 0,
      localHops: 0,
      C: cloneMatrix(C),
      cDone: cloneMatrix(cDone),
      aReads: cloneMatrix(aReads),
      bReads: cloneMatrix(bReads),
      activeReadsA: [],
      activeReadsB: [],
      activeWritesC: []
    });

    if (convMode === 'scalar') {
      let t = 0;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          for (let k = 0; k < n; k++) {
            const aVal = A[i][k];
            const bVal = B[k][j];
            const prod = aVal * bVal;
            const prevAcc = C[i][j] === null ? 0 : C[i][j];
            const newAcc = prevAcc + prod;
            C[i][j] = newAcc;

            aReads[i][k] += 1;
            bReads[k][j] += 1;
            let cycleWrites = 0;
            const busPackets = [
              { type: 'A', row: i, col: k, val: aVal, dir: 'read', lane: 0 },
              { type: 'B', row: k, col: j, val: bVal, dir: 'read', lane: 0 }
            ];
            const activeWritesC = [];

            sramReads += 2;
            macOps += 1;

            if (k === n - 1) {
              cDone[i][j] = true;
              sramWrites += 1;
              cycleWrites = 1;
              busPackets.push({ type: 'C', row: i, col: j, val: newAcc, dir: 'write', lane: 0 });
              activeWritesC.push({ row: i, col: j, val: newAcc });
            }

            snapshots.push({
              t,
              done: t >= totalCycles - 1,
              justFinished: t === totalCycles - 1,
              mode: convMode,
              n,
              totalCycles,
              activeOps: [{ lane: 0, i, j, k, aVal, bVal, prod, prevAcc, newAcc, wroteBack: k === n - 1 }],
              busPackets,
              busLoad: busPackets.length,
              cycleReads: 2,
              cycleWrites,
              cycleMacs: 1,
              sramReads,
              sramWrites,
              macOps,
              localHops: 0,
              C: cloneMatrix(C),
              cDone: cloneMatrix(cDone),
              aReads: cloneMatrix(aReads),
              bReads: cloneMatrix(bReads),
              activeReadsA: [{ row: i, col: k }],
              activeReadsB: [{ row: k, col: j }],
              activeWritesC
            });
            t++;
          }
        }
      }
    } else {
      // SIMD: N lanes compute j = 0..N-1 for a fixed (i, k) each cycle
      let t = 0;
      for (let i = 0; i < n; i++) {
        for (let k = 0; k < n; k++) {
          const activeOps = [];
          const busPackets = [];
          const activeReadsA = [];
          const activeReadsB = [];
          const activeWritesC = [];
          let cycleReads = 0;
          let cycleWrites = 0;
          let cycleMacs = 0;

          for (let j = 0; j < n; j++) {
            const aVal = A[i][k];
            const bVal = B[k][j];
            const prod = aVal * bVal;
            const prevAcc = C[i][j] === null ? 0 : C[i][j];
            const newAcc = prevAcc + prod;
            C[i][j] = newAcc;

            // Without systolic forwarding, each ALU lane independently requests operands
            aReads[i][k] += 1;
            bReads[k][j] += 1;
            cycleReads += 2;
            cycleMacs += 1;

            busPackets.push({ type: 'A', row: i, col: k, val: aVal, dir: 'read', lane: j });
            busPackets.push({ type: 'B', row: k, col: j, val: bVal, dir: 'read', lane: j });
            activeReadsA.push({ row: i, col: k });
            activeReadsB.push({ row: k, col: j });

            if (k === n - 1) {
              cDone[i][j] = true;
              cycleWrites += 1;
              busPackets.push({ type: 'C', row: i, col: j, val: newAcc, dir: 'write', lane: j });
              activeWritesC.push({ row: i, col: j, val: newAcc });
            }

            activeOps.push({
              lane: j,
              i,
              j,
              k,
              aVal,
              bVal,
              prod,
              prevAcc,
              newAcc,
              wroteBack: k === n - 1
            });
          }

          sramReads += cycleReads;
          sramWrites += cycleWrites;
          macOps += cycleMacs;

          snapshots.push({
            t,
            done: t >= totalCycles - 1,
            justFinished: t === totalCycles - 1,
            mode: convMode,
            n,
            totalCycles,
            activeOps,
            busPackets,
            busLoad: busPackets.length,
            cycleReads,
            cycleWrites,
            cycleMacs,
            sramReads,
            sramWrites,
            macOps,
            localHops: 0,
            C: cloneMatrix(C),
            cDone: cloneMatrix(cDone),
            aReads: cloneMatrix(aReads),
            bReads: cloneMatrix(bReads),
            activeReadsA,
            activeReadsB,
            activeWritesC
          });
          t++;
        }
      }
    }

    return {
      mode: convMode,
      n,
      totalCycles,
      snapshots,
      finalSnapshot: snapshots[snapshots.length - 1]
    };
  }

  /**
   * Systolic Array Simulator.
   * dataflow:
   *  - 'output-stationary': C[r][c] stays inside PE(r,c); A streams right, B streams down.
   *                         Total reads = 2 * N^2 (N^2 edge A + N^2 edge B).
   *  - 'weight-stationary': B[r][c] is preloaded inside PE(r,c) (N^2 preload reads);
   *                         A streams right (N^2 edge reads), partial sums stream down.
   *                         Total reads = 2 * N^2 (honestly counting preload).
   */
  function simulateSystolic(A, B, dataflow) {
    const n = A.length;
    const flow = dataflow === 'weight-stationary' ? 'weight-stationary' : 'output-stationary';
    const totalCycles = 3 * n - 2; // t = 0 .. 3n - 3

    const C = createGrid(n, null);
    const cDone = createGrid(n, false);
    const aReads = zeros(n);
    const bReads = zeros(n);
    const peHistory = createGrid(n, () => []);

    const accGrid = zeros(n); // used in output-stationary
    const peDone = createGrid(n, false);
    // For weight-stationary: store pOut produced at each cycle t by PE(r,c)
    const wsPsumByCycle = [];

    let preloadReads = 0;
    let sramReads = 0;
    let sramWrites = 0;
    let macOps = 0;
    let localHops = 0;

    if (flow === 'weight-stationary') {
      preloadReads = n * n;
      sramReads = preloadReads;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          bReads[r][c] = 1;
        }
      }
    }

    function buildQueues(t) {
      const leftQueues = [];
      const topQueues = [];
      for (let r = 0; r < n; r++) {
        const q = [];
        for (let d = 1; d <= n; d++) {
          const stepIdx = (t + d) - r;
          if (stepIdx >= 0 && stepIdx < n) {
            if (flow === 'output-stationary') {
              q.push({ type: 'A', row: r, col: stepIdx, val: A[r][stepIdx], inCycle: t + d });
            } else {
              q.push({ type: 'A', row: stepIdx, col: r, val: A[stepIdx][r], inCycle: t + d });
            }
          } else {
            q.push(null); // skew bubble
          }
        }
        leftQueues.push(q);
      }

      for (let c = 0; c < n; c++) {
        const q = [];
        for (let d = 1; d <= n; d++) {
          const stepIdx = (t + d) - c;
          if (stepIdx >= 0 && stepIdx < n) {
            if (flow === 'output-stationary') {
              q.push({ type: 'B', row: stepIdx, col: c, val: B[stepIdx][c], inCycle: t + d });
            } else {
              q.push({ type: 'P', row: stepIdx, col: c, val: 0, inCycle: t + d });
            }
          } else {
            q.push(null);
          }
        }
        topQueues.push(q);
      }

      return { leftQueues, topQueues };
    }

    function makeEmptyPEGrid() {
      return createGrid(n, (r, c) => ({
        r,
        c,
        active: false,
        done: false,
        k: null,
        i: null,
        aIn: null,
        aRef: null,
        bIn: null,
        bRef: null,
        pIn: null,
        pOut: null,
        prod: null,
        prevAcc: flow === 'output-stationary' ? 0 : null,
        acc: flow === 'output-stationary' ? 0 : null,
        weight: flow === 'weight-stationary' ? B[r][c] : null,
        fromLeftEdge: false,
        fromTopEdge: false,
        drained: false,
        cRef: null
      }));
    }

    const snapshots = [];

    // Initial snapshot t = -1
    const initQueues = buildQueues(-1);
    snapshots.push({
      t: -1,
      done: false,
      justFinished: false,
      dataflow: flow,
      n,
      totalCycles,
      preloadReads,
      preloadActive: flow === 'weight-stationary',
      activePEs: createGrid(n, false),
      peState: makeEmptyPEGrid(),
      leftFetches: [],
      topFetches: [],
      rightHops: [],
      downHops: [],
      bottomDrains: [],
      leftQueues: initQueues.leftQueues,
      topQueues: initQueues.topQueues,
      C: cloneMatrix(C),
      cDone: cloneMatrix(cDone),
      aReads: cloneMatrix(aReads),
      bReads: cloneMatrix(bReads),
      cycleReads: preloadReads,
      cycleWrites: 0,
      cycleMacs: 0,
      cycleHops: 0,
      sramReads,
      sramWrites: 0,
      macOps: 0,
      localHops: 0,
      peHistory: cloneHistory(peHistory)
    });

    for (let t = 0; t < totalCycles; t++) {
      const peState = makeEmptyPEGrid();
      const activePEs = createGrid(n, false);
      const leftFetches = [];
      const topFetches = [];
      const rightHops = [];
      const downHops = [];
      const bottomDrains = [];
      const currentWsPsums = createGrid(n, null);

      let cycleReads = 0;
      let cycleWrites = 0;
      let cycleMacs = 0;
      let cycleHops = 0;

      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (flow === 'output-stationary') {
            const k = t - r - c;
            if (k >= 0 && k < n) {
              const aVal = A[r][k];
              const bVal = B[k][c];
              const prod = aVal * bVal;
              const prevAcc = accGrid[r][c];
              const newAcc = prevAcc + prod;
              accGrid[r][c] = newAcc;
              C[r][c] = newAcc;

              const fromLeftEdge = c === 0;
              const fromTopEdge = r === 0;

              if (fromLeftEdge) {
                cycleReads += 1;
                aReads[r][k] += 1;
                leftFetches.push({ row: r, col: k, val: aVal, peR: r, peC: c });
              } else {
                cycleHops += 1;
                rightHops.push({ fromR: r, fromC: c - 1, toR: r, toC: c, val: aVal, type: 'A', row: r, col: k });
              }

              if (fromTopEdge) {
                cycleReads += 1;
                bReads[k][c] += 1;
                topFetches.push({ row: k, col: c, val: bVal, peR: r, peC: c, type: 'B' });
              } else {
                cycleHops += 1;
                downHops.push({ fromR: r - 1, fromC: c, toR: r, toC: c, val: bVal, type: 'B', row: k, col: c });
              }

              cycleMacs += 1;
              activePEs[r][c] = true;
              const finished = k === n - 1;
              if (finished) {
                peDone[r][c] = true;
                cDone[r][c] = true;
                cycleWrites += 1;
              }

              peState[r][c] = {
                r,
                c,
                active: true,
                done: peDone[r][c],
                k,
                i: null,
                aIn: aVal,
                aRef: { row: r, col: k },
                bIn: bVal,
                bRef: { row: k, col: c },
                pIn: null,
                pOut: null,
                prod,
                prevAcc,
                acc: newAcc,
                weight: null,
                fromLeftEdge,
                fromTopEdge,
                drained: finished,
                cRef: { row: r, col: c }
              };

              peHistory[r][c].push({
                t,
                k,
                aVal,
                aRef: { row: r, col: k },
                bVal,
                bRef: { row: k, col: c },
                prod,
                prevAcc,
                newAcc,
                fromLeftEdge,
                fromTopEdge,
                finished
              });
            } else {
              peState[r][c].done = peDone[r][c];
              peState[r][c].acc = accGrid[r][c];
            }
          } else {
            // Weight-Stationary (TPU-style): B[r][c] held stationary
            const i = t - r - c;
            if (i >= 0 && i < n) {
              const aVal = A[i][r];
              const weight = B[r][c];
              const fromLeftEdge = c === 0;
              const fromTopEdge = r === 0;

              let pIn = 0;
              if (fromLeftEdge) {
                cycleReads += 1;
                aReads[i][r] += 1;
                leftFetches.push({ row: i, col: r, val: aVal, peR: r, peC: c });
              } else {
                cycleHops += 1;
                rightHops.push({ fromR: r, fromC: c - 1, toR: r, toC: c, val: aVal, type: 'A', row: i, col: r });
              }

              if (fromTopEdge) {
                // Initial partial sum is 0 (no SRAM read needed)
                topFetches.push({ row: i, col: c, val: 0, peR: r, peC: c, type: 'P' });
              } else {
                pIn = wsPsumByCycle[t - 1][r - 1][c];
                cycleHops += 1;
                downHops.push({ fromR: r - 1, fromC: c, toR: r, toC: c, val: pIn, type: 'P', row: i, col: c });
              }

              const prod = aVal * weight;
              const pOut = pIn + prod;
              currentWsPsums[r][c] = pOut;

              cycleMacs += 1;
              activePEs[r][c] = true;

              const drained = r === n - 1;
              if (drained) {
                C[i][c] = pOut;
                cDone[i][c] = true;
                cycleWrites += 1;
                bottomDrains.push({ peR: r, peC: c, row: i, col: c, val: pOut });
              }

              peState[r][c] = {
                r,
                c,
                active: true,
                done: drained,
                k: r,
                i,
                aIn: aVal,
                aRef: { row: i, col: r },
                bIn: weight,
                bRef: { row: r, col: c },
                pIn,
                pOut,
                prod,
                prevAcc: pIn,
                acc: pOut,
                weight,
                fromLeftEdge,
                fromTopEdge,
                drained,
                cRef: { row: i, col: c }
              };

              peHistory[r][c].push({
                t,
                i,
                k: r,
                aVal,
                aRef: { row: i, col: r },
                bVal: weight,
                bRef: { row: r, col: c },
                pIn,
                prod,
                newAcc: pOut,
                fromLeftEdge,
                fromTopEdge,
                finished: drained
              });
            }
          }
        }
      }

      if (flow === 'weight-stationary') {
        wsPsumByCycle[t] = currentWsPsums;
      }

      sramReads += cycleReads;
      sramWrites += cycleWrites;
      macOps += cycleMacs;
      localHops += cycleHops;

      const queues = buildQueues(t);

      snapshots.push({
        t,
        done: t >= totalCycles - 1,
        justFinished: t === totalCycles - 1,
        dataflow: flow,
        n,
        totalCycles,
        preloadReads,
        preloadActive: false,
        activePEs,
        peState,
        leftFetches,
        topFetches,
        rightHops,
        downHops,
        bottomDrains,
        leftQueues: queues.leftQueues,
        topQueues: queues.topQueues,
        C: cloneMatrix(C),
        cDone: cloneMatrix(cDone),
        aReads: cloneMatrix(aReads),
        bReads: cloneMatrix(bReads),
        cycleReads,
        cycleWrites,
        cycleMacs,
        cycleHops,
        sramReads,
        sramWrites,
        macOps,
        localHops,
        peHistory: cloneHistory(peHistory)
      });
    }

    return {
      dataflow: flow,
      n,
      totalCycles,
      preloadReads,
      snapshots,
      finalSnapshot: snapshots[snapshots.length - 1]
    };
  }

  function cloneHistory(peHistory) {
    return peHistory.map((row) => row.map((list) => list.slice()));
  }

  /**
   * Build an idle, non-mutating view of a snapshot. Per-cycle activity is
   * cleared, while everything cumulative (matrices, read counts, energy
   * counters and PE history) is preserved. This lets a finished array stay
   * on screen as an inert result while the other architecture keeps running.
   */
  function quiescentSnapshot(snap) {
    const quiet = Object.assign({}, snap, {
      activeOps: [],
      busPackets: [],
      busLoad: 0,
      activeReadsA: [],
      activeReadsB: [],
      activeWritesC: [],
      activePEs: createGrid(snap.n, false),
      leftFetches: [],
      topFetches: [],
      rightHops: [],
      downHops: [],
      bottomDrains: [],
      cycleReads: 0,
      cycleWrites: 0,
      cycleMacs: 0,
      cycleHops: 0,
      preloadActive: false,
      justFinished: false
    });

    if (snap.peState) {
      quiet.peState = snap.peState.map((row) =>
        row.map((cell) => Object.assign({}, cell, {
          active: false,
          k: null,
          i: null,
          aIn: null,
          aRef: null,
          bIn: null,
          bRef: null,
          pIn: null,
          pOut: null,
          prod: null,
          fromLeftEdge: false,
          fromTopEdge: false,
          drained: false
        }))
      );
    }

    return quiet;
  }

  function getCycleNarrative(convSnap, sysSnap, t, config) {
    const n = config.n;
    const convLabel = config.convMode === 'simd' ? `Conventional SIMD (${n} ALUs)` : 'Conventional Scalar CPU';
    const sysLabel = config.sysMode === 'weight-stationary' ? 'Weight-Stationary Systolic' : 'Output-Stationary Systolic';

    if (t < 0) {
      if (config.sysMode === 'weight-stationary') {
        return `Ready to start ${n}×${n} matrix multiplication. The Weight-Stationary array preloads all ${n * n} weights B[r,c] into its cells once (${n * n} reads counted honestly). Press Play or Step Forward to watch the skewed wavefront stream through.`;
      }
      return `Ready to start ${n}×${n} matrix multiplication. Notice how inputs at the edges of the Systolic Array are staggered diagonally by row/column so matching pairs collide inside the right PE at the exact same clock tick.`;
    }

    const parts = [];
    const convLast = convSnap.totalCycles - 1;
    const sysLast = sysSnap.totalCycles - 1;
    const convFinishedEarlier = t > convLast;
    const sysFinishedEarlier = t > sysLast;

    if (!convFinishedEarlier) {
      const rwText = convSnap.cycleWrites > 0
        ? `${convSnap.cycleReads} reads + ${convSnap.cycleWrites} write${convSnap.cycleWrites > 1 ? 's' : ''}`
        : `${convSnap.cycleReads} reads`;
      parts.push(`${convLabel} pulls ${rwText} over the memory bus to execute ${convSnap.cycleMacs} MAC${convSnap.cycleMacs > 1 ? 's' : ''}.`);
    } else {
      parts.push(`${convLabel} already finished at t=${convLast} — all ${n * n * n} MACs were completed with ${convSnap.sramReads} total reads.`);
    }

    if (!sysFinishedEarlier) {
      const edgeWord = config.sysMode === 'weight-stationary' ? 'edge activation' : 'edge';
      const hopText = sysSnap.cycleHops > 0
        ? `and forwards ${sysSnap.cycleHops} value${sysSnap.cycleHops > 1 ? 's' : ''} neighbor-to-neighbor`
        : '(wavefront just entering the corner PE)';
      const readText = sysSnap.cycleReads > 0
        ? `with only ${sysSnap.cycleReads} ${edgeWord} read${sysSnap.cycleReads === 1 ? '' : 's'}`
        : `with ${sysSnap.cycleReads} ${edgeWord} reads`;
      let completionText = '';
      if (sysSnap.cycleWrites > 0) {
        const cells = sysSnap.cycleWrites;
        if (config.sysMode === 'weight-stationary') {
          completionText = ` ${cells} C cell${cells === 1 ? '' : 's'} drain${cells === 1 ? 's' : ''} out.`;
        } else {
          completionText = cells === 1
            ? ' 1 C cell completes and writes back.'
            : ` ${cells} C cells complete and write back.`;
        }
      }
      parts.push(`${sysLabel} performs ${sysSnap.cycleMacs} MAC${sysSnap.cycleMacs > 1 ? 's' : ''} ${readText} ${hopText}.${completionText}`);
    } else {
      parts.push(`${sysLabel} already finished at t=${sysLast} — all ${n * n * n} MACs are done with ${sysSnap.sramReads} total reads; the array is idle.`);
    }

    if (t >= convLast && t >= sysLast) {
      const convReads = convSnap.sramReads;
      const sysReads = sysSnap.sramReads;
      parts.push(`Full run: ${convReads} vs ${sysReads} reads → ${(convReads / Math.max(1, sysReads)).toFixed(1)}× fewer memory reads for the systolic array.`);
    }

    return parts.join(' ');
  }

  function computeScalingPoint(n, memoryTier) {
    const macs = n * n * n;
    const writes = n * n;
    const convReads = 2 * n * n * n;
    const sysReads = 2 * n * n;
    const sysHops = 2 * n * n * (n - 1);
    const convCyclesScalar = n * n * n;
    const convCyclesSimd = n * n;
    const sysCycles = 3 * n - 2;

    const convEnergy = computeEnergy(
      { macOps: macs, localHops: 0, sramReads: convReads, sramWrites: writes },
      memoryTier
    );
    const sysEnergy = computeEnergy(
      { macOps: macs, localHops: sysHops, sramReads: sysReads, sramWrites: writes },
      memoryTier
    );

    return {
      n,
      macs,
      writes,
      convReads,
      sysReads,
      sysHops,
      readReduction: n,
      convCyclesScalar,
      convCyclesSimd,
      sysCycles,
      convEnergyPJ: convEnergy.totalPJ,
      sysEnergyPJ: sysEnergy.totalPJ,
      convMemPJ: convEnergy.memoryPJ,
      sysMemPJ: sysEnergy.memoryPJ,
      convComputePJ: convEnergy.computePJ,
      sysComputeAndHopPJ: sysEnergy.computePJ + sysEnergy.localHopPJ,
      energyRatio: convEnergy.totalPJ / sysEnergy.totalPJ,
      convMemSharePct: (convEnergy.memoryPJ / convEnergy.totalPJ) * 100,
      sysMemSharePct: (sysEnergy.memoryPJ / sysEnergy.totalPJ) * 100
    };
  }

  function verifySimulation(A, B) {
    const n = A.length;
    const expected = exactMatMul(A, B);
    const checks = [
      { label: 'conv-scalar', sim: simulateConventional(A, B, 'scalar'), expectedReads: 2 * n * n * n },
      { label: 'conv-simd', sim: simulateConventional(A, B, 'simd'), expectedReads: 2 * n * n * n },
      { label: 'sys-output-stationary', sim: simulateSystolic(A, B, 'output-stationary'), expectedReads: 2 * n * n },
      { label: 'sys-weight-stationary', sim: simulateSystolic(A, B, 'weight-stationary'), expectedReads: 2 * n * n }
    ];

    const results = checks.map(({ label, sim, expectedReads }) => {
      const fin = sim.finalSnapshot;
      const matOk = matricesEqual(fin.C, expected);
      const readsOk = fin.sramReads === expectedReads;
      const writesOk = fin.sramWrites === n * n;
      const macsOk = fin.macOps === n * n * n;
      const ok = matOk && readsOk && writesOk && macsOk;
      if (!ok) {
        throw new Error(
          `Simulation verification failed for ${label}: matOk=${matOk}, reads=${fin.sramReads}/${expectedReads}, writes=${fin.sramWrites}/${n * n}, macs=${fin.macOps}/${n * n * n}`
        );
      }
      return { label, ok, reads: fin.sramReads, writes: fin.sramWrites, macs: fin.macOps, cycles: sim.totalCycles };
    });

    return { ok: true, n, expected, results };
  }

  root.SystolicSim = {
    ENERGY,
    PRESETS,
    cloneMatrix,
    zeros,
    randomMatrices,
    exactMatMul,
    computeEnergy,
    simulateConventional,
    simulateSystolic,
    quiescentSnapshot,
    getCycleNarrative,
    computeScalingPoint,
    verifySimulation
  };
})(window);
