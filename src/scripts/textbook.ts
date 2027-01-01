/** Page behaviour shared by every textbook page. */
const store = {
  get(k: string) {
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
      /* private window: the choice lasts for this page only */
    }
  },
};

/* Standard level only: hide what is assessed at HL alone. */
const boxes = [...document.querySelectorAll<HTMLInputElement>('[data-sl-only]')];
const setLevel = (sl: boolean) => {
  document.body.classList.toggle('sl-only', sl);
  for (const b of boxes) b.checked = sl;
  window.dispatchEvent(new Event('resize'));
};
for (const b of boxes)
  b.addEventListener('change', () => {
    setLevel(b.checked);
    store.set('tb-sl-only', b.checked ? '1' : '0');
  });
setLevel(store.get('tb-sl-only') === '1');

/* Python or Java, everywhere at once. */
const tabs = [...document.querySelectorAll<HTMLElement>('[data-code-tabs]')];
const setLang = (lang: string) => {
  for (const t of tabs) {
    for (const pre of t.querySelectorAll<HTMLElement>('pre')) pre.hidden = pre.dataset.language !== lang;
    for (const b of t.querySelectorAll<HTMLButtonElement>('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
  }
};
for (const t of tabs) {
  t.classList.add('is-live');
  for (const b of t.querySelectorAll<HTMLButtonElement>('[data-lang]'))
    b.addEventListener('click', () => {
      const y = t.getBoundingClientRect().top;
      setLang(b.dataset.lang!);
      store.set('tb-lang', b.dataset.lang!);
      window.scrollBy(0, t.getBoundingClientRect().top - y);
    });
}
if (tabs.length) setLang(store.get('tb-lang') === 'java' ? 'java' : 'python');

/* Live figures: fetch each one's code as it comes near. */
const widgets = import.meta.glob<{ default: (host: HTMLElement) => void }>('../textbook/widgets/*.ts');
const mount = async (fig: HTMLElement) => {
  const host = fig.querySelector<HTMLElement>('[data-host]')!;
  const load = widgets[`../textbook/widgets/${fig.dataset.widget}.ts`];
  if (!load) throw new Error(`No widget ${fig.dataset.widget}`);
  const mod = await load();
  host.replaceChildren();
  mod.default(host);
  fig.dataset.ready = '';
};
const near = new IntersectionObserver(
  (entries) => {
    for (const e of entries)
      if (e.isIntersecting) {
        near.unobserve(e.target);
        void mount(e.target as HTMLElement);
      }
  },
  { rootMargin: '600px' },
);
for (const f of document.querySelectorAll<HTMLElement>('[data-widget]')) near.observe(f);

/* Open-ended live Python + graph workbenches: lazy-load once near viewport. */
const labHosts = [...document.querySelectorAll<HTMLElement>('[data-lab]')];
if (labHosts.length) {
  let labsModPromise: Promise<typeof import('../textbook/labs/a1')> | null = null;
  const loadLabs = () => (labsModPromise ??= import('../textbook/labs/a1'));
  const mountLabEl = async (el: HTMLElement) => {
    const mod = await loadLabs();
    mod.mountLab(el, el.dataset.lab!);
    el.dataset.ready = '';
  };
  const labObserver = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          labObserver.unobserve(e.target);
          void mountLabEl(e.target as HTMLElement);
        }
      }
    },
    { rootMargin: '600px' },
  );
  for (const el of labHosts) labObserver.observe(el);
}

/* Keep the open unit in view in the left panel. */
document.querySelector('.tb-side .is-open')?.scrollIntoView({ block: 'nearest' });
