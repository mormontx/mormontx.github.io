import {
  DIFF_META,
  MONSTER_POOL,
  escHtml,
  instantiateTemplate,
  sampleStratified,
  type Difficulty,
  type InstantiatedQuestion,
  type Lang,
  type MonsterTemplate,
} from '../textbook/monster';

interface SectionMeta {
  code: string;
  title: string;
  hl: boolean;
}
interface UnitMeta {
  code: string;
  title: string;
  theme: 'A' | 'B';
  hlOnly: boolean;
  sections: SectionMeta[];
}

const COMPLETED_KEY = 'cs_monster_completed';
const LANG_KEY = 'tb-lang';
const RAIL_KEY = 'tb-rail-open';

const store = {
  get(k: string): string | null {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set(k: string, v: string) {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* ignore private mode */
    }
  },
};

const rawMeta = document.getElementById('cm-syllabus')?.textContent ?? '[]';
const UNITS: UnitMeta[] = JSON.parse(rawMeta);

const completed = new Set<string>(JSON.parse(store.get(COMPLETED_KEY) || '[]'));
let lang: Lang = store.get(LANG_KEY) === 'java' ? 'java' : 'python';

/** Selection can be 'all', a unit code ('A3'), or a section code ('A3.2'). */
let selected = 'all';
let showFullPool = false;
let filterStatus = 'all';
let filterPaper = 'all';
let filterLevel = 'all';
let filterDiff = 'all';
let drawSeed = (Date.now() ^ 0x5f3759df) >>> 0;

let activeQuestions: InstantiatedQuestion[] = [];

const topicsEl = document.getElementById('cm-topics')!;
const totalPillEl = document.getElementById('cm-total-pill')!;
const questionsEl = document.getElementById('cm-questions')!;
const headingEl = document.getElementById('cm-heading')!;
const metaEl = document.getElementById('cm-meta')!;
const togglePoolBtn = document.getElementById('cm-toggle-pool') as HTMLButtonElement;
const rerollBtn = document.getElementById('cm-reroll') as HTMLButtonElement;

const selStatus = document.getElementById('cm-filter-status') as HTMLSelectElement;
const selPaper = document.getElementById('cm-filter-paper') as HTMLSelectElement;
const selLevel = document.getElementById('cm-filter-level') as HTMLSelectElement;
const selDiff = document.getElementById('cm-filter-diff') as HTMLSelectElement;
const langBtns = [...document.querySelectorAll<HTMLButtonElement>('[data-cm-lang]')];

const sectionHref = (sec: string) => {
  const slug = sec.toLowerCase().replace(/\./g, '-');
  return `/textbook/${slug.split('-')[0]}/${slug}/`;
};

const topicHref = (code: string) =>
  `${sectionHref(code.split('.').slice(0, 2).join('.'))}#${code.toLowerCase().replace(/\./g, '-')}`;

function saveCompleted() {
  store.set(COMPLETED_KEY, JSON.stringify([...completed]));
}

function updateThinkRail(scope: string) {
  const panels = [...document.querySelectorAll<HTMLElement>('[data-cm-think]')];
  let matched = false;
  for (const p of panels) {
    const isHit = p.dataset.cmThink === scope;
    p.hidden = !isHit;
    if (isHit) matched = true;
  }
  if (!matched) {
    const fallback = panels.find((p) => p.dataset.cmThink === 'all');
    if (fallback) fallback.hidden = false;
  }
}

function renderSidebar() {
  const circ = 2 * Math.PI * 16;
  const totalAll = MONSTER_POOL.length;
  const doneAll = MONSTER_POOL.filter((t) => completed.has(t.id)).length;
  totalPillEl.textContent = `${doneAll} / ${totalAll} mastered`;

  const allActive = selected === 'all' ? ' is-active' : '';
  let html = `<button type="button" class="cm-all-btn${allActive}" data-pick="all">
    <span>All Topics (A1–B4)</span>
    <span class="cm-sub-count">${doneAll}/${totalAll}</span>
  </button>`;

  for (const u of UNITS) {
    const uPool = MONSTER_POOL.filter((t) => t.unit === u.code);
    const uDone = uPool.filter((t) => completed.has(t.id)).length;
    const pct = uPool.length ? uDone / uPool.length : 0;
    const offset = circ - pct * circ;
    const uActive = selected === u.code ? ' is-active' : '';

    html += `
      <button type="button" class="cm-unit-btn${uActive}" data-pick="${u.code}">
        <span class="cm-ring" aria-hidden="true">
          <svg viewBox="0 0 40 40">
            <circle class="bg" cx="20" cy="20" r="16" />
            <circle class="fg" cx="20" cy="20" r="16" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}" />
          </svg>
          <span class="cm-ring-txt">${uDone}/${uPool.length}</span>
        </span>
        <span class="cm-unit-label">${u.code}. ${escHtml(u.title)}${u.hlOnly ? ' <span class="tb-badge">HL</span>' : ''}</span>
      </button>
      <div class="cm-sublist">
    `;

    for (const s of u.sections) {
      const sPool = uPool.filter((t) => t.section === s.code);
      const sDone = sPool.filter((t) => completed.has(t.id)).length;
      const sActive = selected === s.code ? ' is-active' : '';
      html += `
        <button type="button" class="cm-sub-btn${sActive}" data-pick="${s.code}">
          <span>${s.code} ${escHtml(s.title)}${s.hl && !u.hlOnly ? ' <span class="tb-badge">HL</span>' : ''}</span>
          <span class="cm-sub-count">${sDone}/${sPool.length}</span>
        </button>
      `;
    }
    html += `</div>`;
  }

  topicsEl.innerHTML = html;
  for (const btn of topicsEl.querySelectorAll<HTMLButtonElement>('[data-pick]')) {
    btn.addEventListener('click', () => {
      selected = btn.dataset.pick ?? 'all';
      showFullPool = false;
      drawSeed = (drawSeed + 0x9e3779b9) >>> 0;
      const hash = selected === 'all' ? '' : `#${selected.toLowerCase().replace(/\./g, '-')}`;
      if (hash) history.replaceState(null, '', hash);
      else history.replaceState(null, '', window.location.pathname);
      buildAndRender();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

function getScopedPool(): MonsterTemplate[] {
  let pool = MONSTER_POOL;
  if (selected !== 'all') {
    pool = selected.includes('.')
      ? pool.filter((t) => t.section === selected)
      : pool.filter((t) => t.unit === selected);
  }
  if (filterStatus === 'completed') pool = pool.filter((t) => completed.has(t.id));
  if (filterStatus === 'incomplete') pool = pool.filter((t) => !completed.has(t.id));
  if (filterPaper !== 'all') pool = pool.filter((t) => t.paper === filterPaper);
  if (filterLevel !== 'all') pool = pool.filter((t) => t.courseLevel === filterLevel);
  if (filterDiff !== 'all') pool = pool.filter((t) => t.difficulty === filterDiff);
  return pool;
}

function difficultyMeter(diff: Difficulty): string {
  const m = DIFF_META[diff];
  const bars = [1, 2, 3, 4, 5]
    .map((n) => `<i class="${n <= m.level ? 'is-lit' : ''}"></i>`)
    .join('');
  return `<span class="cm-diff cm-diff-${diff}" title="Difficulty ${m.level} of 5">
    <span class="cm-bars" aria-hidden="true">${bars}</span>
    <span>${m.label}</span>
  </span>`;
}

function renderCard(inst: InstantiatedQuestion, idx: number): string {
  const isDone = completed.has(inst.id);
  const paperCls = inst.paper === 'Paper 1' ? 'is-paper1' : 'is-paper2';
  const lvlCls = inst.courseLevel === 'HL' ? 'is-hl' : 'is-sl';
  const formatTag =
    inst.body.kind === 'mcq' ? 'MCQ' : inst.body.kind === 'short' ? 'TRACE / CALC' : `${inst.marks} MARKS`;
  const extraTags = inst.tags
    .slice(0, 2)
    .map((tg) => `<span class="cm-tag">${escHtml(tg)}</span>`)
    .join('');

  let answerHtml = '';
  if (inst.body.kind === 'mcq') {
    answerHtml = `<div class="cm-mcq-list">${inst.body.options
      .map(
        (opt, i) => `
      <label class="cm-mcq-opt" data-opt-idx="${i}">
        <input type="radio" name="mcq-${inst.id}" value="${i}" />
        <span><strong>${String.fromCharCode(65 + i)})</strong> ${opt}</span>
      </label>`,
      )
      .join('')}</div>`;
  } else if (inst.body.kind === 'short') {
    answerHtml = `<div class="cm-short-row">
      <input type="text" class="cm-short-input" data-short-input placeholder="${escHtml(inst.body.placeholder ?? 'Type your answer…')}" autocomplete="off" />
      ${inst.body.unitLabel ? `<span class="cm-unit-lbl">${escHtml(inst.body.unitLabel)}</span>` : ''}
    </div>`;
  } else {
    answerHtml = `<textarea class="cm-textarea" data-struct-input placeholder="Write your answer here (include key terms, reasoning, or code)…"></textarea>`;
  }

  const msBullets =
    inst.body.kind === 'structured'
      ? inst.body.rubric.map((r, k) => `<li data-rubric-idx="${k}">${r.point}</li>`).join('')
      : inst.body.markscheme.map((m) => `<li>${m}</li>`).join('');

  return `
    <article class="cm-card${isDone ? ' is-solved' : ''}" data-qid="${inst.id}">
      <div class="cm-card-head">
        <div class="cm-qtitle-wrap">
          <span class="cm-qnum">Question ${idx + 1}</span>
          <a href="${topicHref(inst.topic)}" class="cm-topic-link">${inst.topic} ↗</a>
        </div>
        <div class="cm-tags">
          <span class="cm-tag ${lvlCls}">${inst.courseLevel}</span>
          <span class="cm-tag ${paperCls}">${inst.paper}</span>
          ${difficultyMeter(inst.difficulty)}
          <span class="cm-tag">${formatTag}</span>
          ${extraTags}
        </div>
      </div>
      <div class="cm-prompt">${inst.body.prompt}</div>
      <div class="cm-answer">${answerHtml}</div>
      <div class="cm-actions">
        <button type="button" class="cm-btn-ms" data-ms-btn>Markscheme</button>
        <button type="button" class="cm-btn-grade" data-grade-btn>Grade Answer</button>
      </div>
      <div class="cm-feedback" data-feedback hidden></div>
      <div class="cm-markscheme" data-ms hidden>
        <p class="cm-ms-label">Markscheme · ${inst.marks} mark${inst.marks === 1 ? '' : 's'}</p>
        <ul class="cm-ms-list">${msBullets}</ul>
      </div>
    </article>
  `;
}

function normalizeAns(s: string): string {
  return s.toLowerCase().replace(/\s+/g, '').replace(/[–−]/g, '-').trim();
}

function wireCardHandlers() {
  for (const card of questionsEl.querySelectorAll<HTMLElement>('.cm-card')) {
    const qid = card.dataset.qid!;
    const inst = activeQuestions.find((x) => x.id === qid);
    if (!inst) continue;

    const msBtn = card.querySelector<HTMLButtonElement>('[data-ms-btn]')!;
    const gradeBtn = card.querySelector<HTMLButtonElement>('[data-grade-btn]')!;
    const msBox = card.querySelector<HTMLElement>('[data-ms]')!;
    const fb = card.querySelector<HTMLElement>('[data-feedback]')!;

    const markDone = () => {
      if (!completed.has(qid)) {
        completed.add(qid);
        saveCompleted();
        card.classList.add('is-solved');
        renderSidebar();
      }
    };

    msBtn.addEventListener('click', () => {
      msBox.hidden = !msBox.hidden;
      if (!msBox.hidden) markDone();
    });

    gradeBtn.addEventListener('click', () => {
      fb.hidden = false;
      fb.className = 'cm-feedback';

      if (inst.body.kind === 'mcq') {
        const picked = card.querySelector<HTMLInputElement>(`input[name="mcq-${qid}"]:checked`);
        if (!picked) {
          fb.classList.add('is-part');
          fb.textContent = 'Select an option (A–D) before grading.';
          return;
        }
        const userIdx = Number(picked.value);
        const correctIdx = inst.body.correctIndex;
        for (const lbl of card.querySelectorAll<HTMLElement>('[data-opt-idx]')) {
          const i = Number(lbl.dataset.optIdx);
          lbl.classList.remove('is-right', 'is-wrong');
          if (i === correctIdx) lbl.classList.add('is-right');
          else if (i === userIdx && userIdx !== correctIdx) lbl.classList.add('is-wrong');
        }
        if (userIdx === correctIdx) {
          fb.classList.add('is-ok');
          fb.innerHTML = `<strong>Correct!</strong> (${inst.marks}/${inst.marks} marks) — well reasoned.`;
        } else {
          fb.classList.add('is-no');
          fb.innerHTML = `<strong>Not quite.</strong> The right choice is <strong>${String.fromCharCode(65 + correctIdx)}</strong>. Review the markscheme below.`;
        }
        msBox.hidden = false;
        markDone();
        return;
      }

      if (inst.body.kind === 'short') {
        const inp = card.querySelector<HTMLInputElement>('[data-short-input]')!;
        const raw = inp.value.trim();
        if (!raw) {
          fb.classList.add('is-part');
          fb.textContent = 'Enter your answer first.';
          return;
        }
        const norm = normalizeAns(raw);
        let ok = inst.body.accepted.some((a) => normalizeAns(a) === norm);
        if (!ok && inst.body.numeric) {
          const numVal = Number(raw.replace(/,/g, ''));
          if (!Number.isNaN(numVal) && Math.abs(numVal - inst.body.numeric.value) <= inst.body.numeric.tolerance) {
            ok = true;
          }
        }
        if (ok) {
          fb.classList.add('is-ok');
          fb.innerHTML = `<strong>Spot on!</strong> (${inst.marks}/${inst.marks} marks)`;
        } else {
          fb.classList.add('is-no');
          fb.innerHTML = `<strong>Keep checking.</strong> Compare your working against the markscheme below (expected: <code>${escHtml(inst.body.accepted[0])}</code>).`;
        }
        msBox.hidden = false;
        markDone();
        return;
      }

      // Structured rubric keyword evaluation
      const ta = card.querySelector<HTMLTextAreaElement>('[data-struct-input]')!;
      const answer = ta.value.trim().toLowerCase();
      if (!answer) {
        fb.classList.add('is-part');
        fb.textContent = 'Write at least a brief answer before grading — or click Markscheme to inspect points.';
        return;
      }
      let hit = 0;
      const items = [...card.querySelectorAll<HTMLElement>('[data-rubric-idx]')];
      inst.body.rubric.forEach((pt, k) => {
        const matched = pt.keywords.some((kw) => answer.includes(kw.toLowerCase()));
        if (matched) hit += 1;
        const li = items[k];
        if (li) {
          li.classList.toggle('is-hit', matched);
          li.classList.toggle('is-miss', !matched);
        }
      });
      const totalPts = inst.body.rubric.length;
      const ratio = totalPts ? hit / totalPts : 0;
      fb.classList.add(ratio >= 0.75 ? 'is-ok' : ratio >= 0.4 ? 'is-part' : 'is-no');
      fb.innerHTML = `<strong>Estimated rubric match: ${hit} / ${totalPts} key point${totalPts === 1 ? '' : 's'} detected.</strong> Green bullets matched keywords in your answer; check any remaining points below.`;
      msBox.hidden = false;
      markDone();
    });
  }
}

function buildAndRender() {
  renderSidebar();
  updateThinkRail(selected);

  const scoped = getScopedPool();
  const isUnitOrAll = !selected.includes('.');
  const challengeSize = 20;

  // Toggle "Show all N" button when scoped pool exceeds 20
  if (isUnitOrAll && scoped.length > challengeSize) {
    togglePoolBtn.hidden = false;
    togglePoolBtn.textContent = showFullPool ? 'Show 20-question set' : `Show all ${scoped.length}`;
  } else {
    togglePoolBtn.hidden = true;
  }

  const chosen =
    showFullPool || !isUnitOrAll || scoped.length <= challengeSize
      ? [...scoped].sort((a, b) => {
          const order = ['easy', 'medium', 'hard', 'brutal', 'nightmare'];
          return order.indexOf(a.difficulty) - order.indexOf(b.difficulty);
        })
      : sampleStratified(scoped, challengeSize, drawSeed);

  activeQuestions = chosen.map((tpl, i) => instantiateTemplate(tpl, drawSeed + i * 7919, lang));

  // Update heading banner
  if (selected === 'all') {
    headingEl.textContent = 'All Topics · Mixed Arena';
  } else if (selected.includes('.')) {
    const secObj = UNITS.flatMap((u) => u.sections).find((s) => s.code === selected);
    headingEl.textContent = `${selected} · ${secObj?.title ?? ''}`;
  } else {
    const unitObj = UNITS.find((u) => u.code === selected);
    headingEl.textContent = `${selected} · ${unitObj?.title ?? ''}`;
  }

  const countDiff = (d: Difficulty) => activeQuestions.filter((x) => x.difficulty === d).length;
  metaEl.textContent = `Showing ${activeQuestions.length} of ${scoped.length} matching templates · ${countDiff('easy')} Easy · ${countDiff('medium')} Med · ${countDiff('hard')} Hard · ${countDiff('brutal')} Brutal · ${countDiff('nightmare')} Nightmare`;

  if (activeQuestions.length === 0) {
    questionsEl.innerHTML = `<div class="cm-empty">No questions match those filters yet. Try resetting a filter or picking another topic.</div>`;
    return;
  }

  questionsEl.innerHTML = activeQuestions.map(renderCard).join('');
  wireCardHandlers();
}

// Language buttons synced with textbook preference
const syncLangUI = () => {
  for (const b of langBtns) b.setAttribute('aria-pressed', String(b.dataset.cmLang === lang));
};
for (const b of langBtns) {
  b.addEventListener('click', () => {
    lang = b.dataset.cmLang === 'java' ? 'java' : 'python';
    store.set(LANG_KEY, lang);
    syncLangUI();
    buildAndRender();
  });
}
syncLangUI();

// Filters & buttons
selStatus.addEventListener('change', () => { filterStatus = selStatus.value; buildAndRender(); });
selPaper.addEventListener('change', () => { filterPaper = selPaper.value; buildAndRender(); });
selLevel.addEventListener('change', () => { filterLevel = selLevel.value; buildAndRender(); });
selDiff.addEventListener('change', () => { filterDiff = selDiff.value; buildAndRender(); });
togglePoolBtn.addEventListener('click', () => { showFullPool = !showFullPool; buildAndRender(); });
rerollBtn.addEventListener('click', () => {
  drawSeed = (drawSeed + 104729 + Math.floor(Math.random() * 9999)) >>> 0;
  buildAndRender();
});

// Think About It right panel toggle + persistence
const rail = document.querySelector<HTMLElement>('[data-rail]');
if (rail) {
  const toggle = rail.querySelector<HTMLButtonElement>('[data-rail-toggle]')!;
  const panel = rail.querySelector<HTMLElement>('#tb-rail-panel')!;
  const close = rail.querySelector<HTMLButtonElement>('[data-rail-close]')!;
  const setRail = (open: boolean, moveFocus = true) => {
    rail.classList.toggle('is-open', open);
    document.body.classList.toggle('has-rail-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.hidden = open;
    panel.hidden = !open;
    store.set(RAIL_KEY, open ? '1' : '0');
    if (moveFocus) (open ? close : toggle).focus({ preventScroll: true });
  };
  if (window.innerWidth >= 1440 && store.get(RAIL_KEY) === '1') setRail(true, false);
  toggle.addEventListener('click', () => setRail(true));
  close.addEventListener('click', () => setRail(false));
  rail.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && rail.classList.contains('is-open')) setRail(false);
  });
}

// Honour initial hash (#a3, #a3-2, etc.)
const initHash = window.location.hash.replace('#', '').toUpperCase();
if (initHash) {
  const asUnit = UNITS.find((u) => u.code === initHash);
  const asSec = UNITS.flatMap((u) => u.sections).find((s) => s.code === initHash.replace('-', '.'));
  if (asUnit) selected = asUnit.code;
  else if (asSec) selected = asSec.code;
}

buildAndRender();
