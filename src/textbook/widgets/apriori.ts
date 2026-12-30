import { h, note, readouts, row, seg, slot, table } from '../kit';

/** Interactive association-rule mining (Support, Confidence, Lift) across shopping baskets or ecological sites. */
export default function (host: HTMLElement) {
  const ITEMS = {
    shop: ['Bread', 'Butter', 'Jam', 'Milk'],
    eco: ['Moss', 'Fern', 'Shade', 'Stream'],
  };
  let domain: 'shop' | 'eco' = 'shop';
  let ant = 0;
  let con = 1;

  // 8 records x 4 items boolean matrix
  let grid: boolean[][] = [
    [true, true, false, true],
    [true, true, true, true],
    [true, false, false, true],
    [false, false, true, true],
    [true, true, false, true],
    [false, true, false, true],
    [true, true, false, false],
    [true, false, true, true],
  ];

  const view = slot();
  const r = readouts('Rule A → B', 'Support P(A ∩ B)', 'Confidence P(B | A)', 'Lift');
  const n = note();
  const ruleRow = row();

  const rebuildSelectors = () => {
    const names = ITEMS[domain];
    ruleRow.replaceChildren(
      seg('Dataset', [['shop', 'Market baskets'], ['eco', 'Forest quadrat survey']], domain, (v) => {
        domain = v;
        rebuildSelectors();
        draw();
      }),
      seg('If present (A)', names.map((nm, i) => [i, nm] as [number, string]), ant, (v) => {
        ant = v;
        if (con === ant) con = (ant + 1) % 4;
        rebuildSelectors();
        draw();
      }),
      seg('Then predict (B)', names.map((nm, i) => [i, nm] as [number, string]), con, (v) => {
        if (v !== ant) con = v;
        rebuildSelectors();
        draw();
      }),
    );
  };

  const draw = () => {
    const names = ITEMS[domain];
    const total = grid.length;
    let cA = 0;
    let cB = 0;
    let cAB = 0;
    grid.forEach((rowVals) => {
      if (rowVals[ant]) cA += 1;
      if (rowVals[con]) cB += 1;
      if (rowVals[ant] && rowVals[con]) cAB += 1;
    });

    const sup = cAB / total;
    const conf = cA ? cAB / cA : 0;
    const pB = cB / total;
    const lift = pB && cA ? conf / pB : 0;

    const tbl = table(
      [domain === 'shop' ? 'Basket' : 'Site', ...names.map((nm, i) => (i === ant ? `${nm} (A)` : i === con ? `${nm} (B)` : nm)), 'Matches A → B?'],
      grid.map((rowVals, rIdx) => [
        `#${rIdx + 1}`,
        ...rowVals.map((on, cIdx) =>
          h(
            'button',
            {
              type: 'button',
              class: 'wg-cell',
              style: 'height:2.1rem;min-width:2.6rem;font-size:0.85rem',
              'aria-pressed': String(on),
              onclick: () => {
                grid[rIdx][cIdx] = !grid[rIdx][cIdx];
                draw();
              },
            },
            on ? '1' : '0',
          ),
        ),
        rowVals[ant] && rowVals[con] ? 'Yes (A & B)' : rowVals[ant] ? 'A without B' : '—',
      ]),
      {
        cell: (rIdx, cIdx) => (cIdx === 5 && grid[rIdx][ant] && grid[rIdx][con] ? 'is-on' : cIdx === 5 && grid[rIdx][ant] ? 'is-bad' : ''),
      },
    );
    view.put(tbl);

    r.set({
      'Rule A → B': `${names[ant]} → ${names[con]}`,
      'Support P(A ∩ B)': `${cAB}/${total} (${Math.round(sup * 100)}%)`,
      'Confidence P(B | A)': cA ? `${cAB}/${cA} (${Math.round(conf * 100)}%)` : '0%',
      Lift: lift ? lift.toFixed(2) : '—',
    });

    if (lift > 1.08) {
      n.set(`<strong>Positive association (Lift = ${lift.toFixed(2)} &gt; 1).</strong> ${names[con]} appears ${lift.toFixed(2)}× as often when ${names[ant]} is present (${Math.round(conf * 100)}%) as it does across all records (${Math.round(pB * 100)}%). Remember: co-occurrence is a clue, not proof of causation!`);
    } else if (conf >= 0.7 && lift <= 1.05) {
      n.set(`<strong>High-confidence trap!</strong> Confidence is ${Math.round(conf * 100)}%, yet Lift is only <strong>${lift.toFixed(2)}</strong> because ${names[con]} is already in ${cB} of ${total} records (${Math.round(pB * 100)}%). Knowing ${names[ant]} actually adds no predictive power!`);
    } else {
      n.set(`Toggle cells in the table or test <strong>${names[0]} → ${names[3]}</strong> to see why data miners check <strong>Lift</strong> alongside Support and Confidence.`);
    }
  };

  rebuildSelectors();
  host.append(ruleRow, view.el, r.el, n.el);
  draw();
}
