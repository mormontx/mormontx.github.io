import { POOL_A1 } from './pool-a1';
import { POOL_A2 } from './pool-a2';
import { POOL_A3 } from './pool-a3';
import { POOL_A4 } from './pool-a4';
import { POOL_B1 } from './pool-b1';
import { POOL_B2 } from './pool-b2';
import { POOL_B3 } from './pool-b3';
import { POOL_B4 } from './pool-b4';
import {
  DIFF_ORDER,
  makeRng,
  shuffle,
  type Difficulty,
  type InstantiatedQuestion,
  type Lang,
  type MonsterTemplate,
} from './types';

export * from './types';

export const MONSTER_POOL: MonsterTemplate[] = [
  ...POOL_A1,
  ...POOL_A2,
  ...POOL_A3,
  ...POOL_A4,
  ...POOL_B1,
  ...POOL_B2,
  ...POOL_B3,
  ...POOL_B4,
];

/** Instantiate a single template into a fresh randomized question variant. */
export function instantiateTemplate(
  tpl: MonsterTemplate,
  seed: number,
  lang: Lang,
): InstantiatedQuestion {
  const rng = makeRng(seed);
  return {
    id: tpl.id,
    unit: tpl.unit,
    section: tpl.section,
    topic: tpl.topic,
    courseLevel: tpl.courseLevel,
    paper: tpl.paper,
    difficulty: tpl.difficulty,
    marks: tpl.marks,
    tags: tpl.tags ?? [],
    body: tpl.gen(rng, lang),
  };
}

/**
 * Sample a stratified set of `targetCount` templates balanced across
 * subtopics and difficulty tiers (Easy -> Nightmare) so every time a user
 * picks a Unit (e.g. A3), they receive a balanced, freshly randomized draw.
 */
export function sampleStratified(
  templates: MonsterTemplate[],
  targetCount: number,
  seed: number,
): MonsterTemplate[] {
  if (templates.length <= targetCount) return [...templates];
  const rng = makeRng(seed);

  // Bucket by (difficulty -> shuffled list of templates spread across sections)
  const sections = shuffle(rng, [...new Set(templates.map((t) => t.section))]);
  const perTier = Math.max(1, Math.floor(targetCount / DIFF_ORDER.length));
  const chosen: MonsterTemplate[] = [];
  const usedIds = new Set<string>();

  for (const diff of DIFF_ORDER) {
    const tierPool = shuffle(
      rng,
      templates.filter((t) => t.difficulty === diff),
    );
    // Round-robin across sections inside this difficulty tier
    const bySec = new Map<string, MonsterTemplate[]>();
    for (const sec of sections) bySec.set(sec, []);
    for (const tpl of tierPool) bySec.get(tpl.section)?.push(tpl);

    let added = 0;
    let cursor = 0;
    let emptyPass = 0;
    while (added < perTier && emptyPass < sections.length) {
      const sec = sections[cursor % sections.length];
      cursor += 1;
      const list = bySec.get(sec);
      if (list && list.length > 0) {
        const next = list.pop()!;
        chosen.push(next);
        usedIds.add(next.id);
        added += 1;
        emptyPass = 0;
      } else {
        emptyPass += 1;
      }
    }
  }

  // Fill any remainder randomly
  const leftovers = shuffle(
    rng,
    templates.filter((t) => !usedIds.has(t.id)),
  );
  while (chosen.length < targetCount && leftovers.length > 0) {
    chosen.push(leftovers.pop()!);
  }

  // Sort Easy -> Nightmare with randomized order within each tier
  const rank = (d: Difficulty) => DIFF_ORDER.indexOf(d);
  return chosen.sort((a, b) => rank(a.difficulty) - rank(b.difficulty));
}
