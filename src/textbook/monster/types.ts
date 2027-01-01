export type Difficulty = 'easy' | 'medium' | 'hard' | 'brutal' | 'nightmare';
export type UnitCode = 'A1' | 'A2' | 'A3' | 'A4' | 'B1' | 'B2' | 'B3' | 'B4';
export type Lang = 'python' | 'java';

export interface DiffMeta {
  level: 1 | 2 | 3 | 4 | 5;
  label: string;
  short: string;
}

export const DIFF_META: Record<Difficulty, DiffMeta> = {
  easy: { level: 1, label: 'EASY', short: 'Easy (1/5)' },
  medium: { level: 2, label: 'MEDIUM', short: 'Medium (2/5)' },
  hard: { level: 3, label: 'HARD', short: 'Hard (3/5)' },
  brutal: { level: 4, label: 'BRUTAL', short: 'Brutal (4/5)' },
  nightmare: { level: 5, label: 'NIGHTMARE', short: 'Nightmare (5/5)' },
};

export const DIFF_ORDER: Difficulty[] = ['easy', 'medium', 'hard', 'brutal', 'nightmare'];

export interface RubricPoint {
  point: string;
  keywords: string[];
}

export type GeneratedBody =
  | {
      kind: 'mcq';
      prompt: string;
      options: string[];
      correctIndex: number;
      markscheme: string[];
    }
  | {
      kind: 'short';
      prompt: string;
      placeholder?: string;
      unitLabel?: string;
      accepted: string[];
      numeric?: { value: number; tolerance: number };
      markscheme: string[];
    }
  | {
      kind: 'structured';
      prompt: string;
      rubric: RubricPoint[];
    };

export interface MonsterTemplate {
  id: string;
  unit: UnitCode;
  section: string;
  topic: string;
  courseLevel: 'SL' | 'HL';
  paper: 'Paper 1' | 'Paper 2';
  difficulty: Difficulty;
  marks: number;
  tags?: string[];
  gen: (rng: () => number, lang: Lang) => GeneratedBody;
}

export interface InstantiatedQuestion {
  id: string;
  unit: UnitCode;
  section: string;
  topic: string;
  courseLevel: 'SL' | 'HL';
  paper: 'Paper 1' | 'Paper 2';
  difficulty: Difficulty;
  marks: number;
  tags: string[];
  body: GeneratedBody;
}

export type Rng = () => number;

export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const pick = <T,>(rng: Rng, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];
export const randInt = (rng: Rng, min: number, max: number): number =>
  min + Math.floor(rng() * (max - min + 1));

export function shuffle<T>(rng: Rng, arr: readonly T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const escHtml = (s: unknown): string =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const codeBlock = (code: string, lang = ''): string =>
  `<pre class="cm-code"${lang ? ` data-lang="${escHtml(lang)}"` : ''}><code>${escHtml(code.trim())}</code></pre>`;

/** Build an MCQ with shuffled options while tracking the correct option index cleanly. */
export function mcq(
  rng: Rng,
  prompt: string,
  correct: string,
  distractors: [string, string, string],
  markscheme: string[],
): GeneratedBody {
  const tagged = shuffle(rng, [
    { text: correct, ok: true },
    ...distractors.map((d) => ({ text: d, ok: false })),
  ]);
  return {
    kind: 'mcq',
    prompt,
    options: tagged.map((t) => t.text),
    correctIndex: tagged.findIndex((t) => t.ok),
    markscheme,
  };
}

/** Convenience factory to create a MonsterTemplate with derived unit/paper metadata. */
export function q(
  id: string,
  section: string,
  topic: string,
  courseLevel: 'SL' | 'HL',
  difficulty: Difficulty,
  marks: number,
  tags: string[],
  gen: (rng: Rng, lang: Lang) => GeneratedBody,
): MonsterTemplate {
  const unit = section.split('.')[0] as UnitCode;
  const paper: 'Paper 1' | 'Paper 2' = unit.startsWith('A') ? 'Paper 1' : 'Paper 2';
  return { id, unit, section, topic, courseLevel, paper, difficulty, marks, tags, gen };
}
