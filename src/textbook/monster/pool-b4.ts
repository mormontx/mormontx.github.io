import { codeBlock, mcq, pick, q, randInt, type MonsterTemplate } from './types';

// ---------------------------------------------------------------------------
// Exact data-structure helpers so every computed answer is 100% verified.
// ---------------------------------------------------------------------------

interface BstNode {
  val: number;
  left: BstNode | null;
  right: BstNode | null;
}

function bstInsert(root: BstNode | null, val: number): BstNode {
  if (!root) return { val, left: null, right: null };
  if (val < root.val) root.left = bstInsert(root.left, val);
  else if (val > root.val) root.right = bstInsert(root.right, val);
  return root;
}

function buildBst(vals: readonly number[]): BstNode | null {
  let root: BstNode | null = null;
  for (const v of vals) root = bstInsert(root, v);
  return root;
}

function bstSearchComparisons(root: BstNode | null, target: number): number {
  let cur = root;
  let comps = 0;
  while (cur) {
    comps++;
    if (target === cur.val) return comps;
    cur = target < cur.val ? cur.left : cur.right;
  }
  return comps;
}

function bstTraverse(root: BstNode | null, order: 'inorder' | 'preorder' | 'postorder', out: number[] = []): number[] {
  if (!root) return out;
  if (order === 'preorder') out.push(root.val);
  bstTraverse(root.left, order, out);
  if (order === 'inorder') out.push(root.val);
  bstTraverse(root.right, order, out);
  if (order === 'postorder') out.push(root.val);
  return out;
}

function bstHeightEdges(root: BstNode | null): number {
  if (!root) return -1;
  return 1 + Math.max(bstHeightEdges(root.left), bstHeightEdges(root.right));
}

function distinctInts(rng: () => number, count: number, min: number, max: number): number[] {
  const s = new Set<number>();
  while (s.size < count) {
    s.add(randInt(rng, min, max));
  }
  return [...s];
}

function alphaSum(word: string): number {
  let sum = 0;
  for (const ch of word.toUpperCase()) {
    sum += ch.charCodeAt(0) - 64; // A=1..Z=26
  }
  return sum;
}

const HASH_WORDS = [
  'CAT', 'DOG', 'SUN', 'MAP', 'KEY', 'BUS', 'NET', 'RAM',
  'BIT', 'LOG', 'API', 'CPU', 'HEX', 'SQL', 'TCP', 'ZIP',
  'RED', 'OAK', 'PEN', 'JAR', 'FOX', 'OWL', 'TOP', 'LAB',
] as const;

const B41_LINKED_LIST_APPS = [
  { app: 'a browser Back/Forward history', correct: 'Doubly linked list', d1: 'Singly linked list', d2: 'Circular singly linked list', d3: 'Hash set' },
  { app: 'a round-robin CPU scheduler cycling continuously through ready processes', correct: 'Circular linked list', d1: 'Doubly linked list (non-circular)', d2: 'Binary search tree', d3: 'Hash map' },
  { app: 'an undo/redo editor stepping both backwards and forwards through edits', correct: 'Doubly linked list', d1: 'Singly linked list', d2: 'Set', d3: 'Static array with no tail pointer' },
  { app: 'a music playlist with Repeat All jumping seamlessly from last track back to first', correct: 'Circular linked list', d1: 'Hash table', d2: 'Set', d3: 'Singly linked list with no wrap-around' },
] as const;

const B41_EVAL_WORKLOADS = [
  'a music queue where songs are frequently inserted/removed in the middle and played sequentially, with rare random jumps to track #50',
  'a live train-car coupling simulator that splits/joins cars in the middle constantly and traverses front-to-back',
  'a text-buffer line list where lines are inserted/deleted near a cursor continuously and rendered in order',
] as const;

const B41_MULTI_ADT_SCENARIOS = [
  'a spell-checker with (1) O(1) dictionary membership lookup, (2) unlimited undo/redo history, and (3) alphabetical prefix/range suggestions',
  'a social platform requiring (1) unique interest tags per user with common-interest overlap queries, (2) fast user-ID profile lookup, and (3) sorted leaderboard scores',
  'a packet router requiring (1) O(1) IP-to-next-hop table lookup, (2) duplicate packet-ID suppression, and (3) ordered timeout tracking',
] as const;

function commaVariants(nums: readonly number[]): string[] {
  const spaced = nums.join(', ');
  const tight = nums.join(',');
  const spaceOnly = nums.join(' ');
  return [spaced, tight, spaceOnly, `{${spaced}}`, `{${tight}}`, `[${spaced}]`, `[${tight}]`];
}

export const POOL_B4: MonsterTemplate[] = [
  // =========================================================================
  // SECTION B4.1 — Abstract Data Types (HL) — 20 templates (4 per difficulty)
  // =========================================================================

  // --- EASY (4) ---
  q('b4-1-01', 'B4.1', 'B4.1.1', 'HL', 'easy', 1, ['adt', 'contract'], (rng) => {
    const adt = pick(rng, ['Set', 'Map/Dictionary', 'Linked List', 'Priority Queue', 'Stack']);
    return mcq(
      rng,
      `What does an Abstract Data Type (ADT) such as a <strong>${adt}</strong> primarily define?`,
      'The logical operations and promised behaviour, independent of how the data is stored in memory',
      [
        'The exact CPU register layout and garbage-collection algorithm',
        'A specific programming language syntax required to compile it',
        'A fixed maximum number of elements baked into hardware',
      ],
      ['An ADT separates interface/contract ("what it does") from concrete implementation ("how it does it").'],
    );
  }),

  q('b4-1-02', 'B4.1', 'B4.1.2', 'HL', 'easy', 1, ['linked-list', 'array', 'complexity'], (rng) => {
    const askHeadInsert = rng() < 0.5;
    if (askHeadInsert) {
      return mcq(
        rng,
        'Which operation is <strong>O(1)</strong> in a singly linked list (with a head pointer) but <strong>O(n)</strong> in a standard contiguous array?',
        'Inserting a new element at the very front (index 0)',
        [
          'Accessing the 500th element directly by index',
          'Computing the arithmetic mean of all elements',
          'Binary searching a sorted list',
        ],
        ['A linked list updates two pointers at the head in O(1); an array must shift all n elements right in O(n).'],
      );
    }
    return mcq(
      rng,
      'Which operation is <strong>O(1)</strong> in a contiguous array but <strong>O(n)</strong> in a singly linked list?',
      'Jumping straight to element index <em>k</em> (random access)',
      [
        'Inserting a new node right after the head node',
        'Deleting the head node',
        'Checking whether the list is empty',
      ],
      ['Arrays compute address = base + k × elementSize in O(1); linked lists must follow up to k pointers sequentially.'],
    );
  }),

  q('b4-1-03', 'B4.1', 'B4.1.5', 'HL', 'easy', 1, ['set', 'deduplication'], (rng, lang) => {
    const uniques = distinctInts(rng, randInt(rng, 4, 6), 1, 15);
    const dups = [uniques[0], uniques[1], uniques[randInt(rng, 0, uniques.length - 1)]];
    const combined = [...uniques, ...dups];
    const code =
      lang === 'python'
        ? `data = [${combined.join(', ')}]
unique = set(data)
print(len(unique))`
        : `int[] data = {${combined.join(', ')}};
HashSet<Integer> unique = new HashSet<>();
for (int x : data) unique.add(x);
System.out.println(unique.size());`;
    return {
      kind: 'short',
      prompt: `What integer is printed by this ${lang === 'python' ? 'Python' : 'Java'} code?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(uniques.length)],
      numeric: { value: uniques.length, tolerance: 0 },
      markscheme: [`A set stores only unique elements. Removing duplicates leaves ${uniques.length} elements.`],
    };
  }),

  q('b4-1-04', 'B4.1', 'B4.1.6', 'HL', 'easy', 1, ['hash-table', 'modulo'], (rng) => {
    const m = pick(rng, [7, 11, 13, 17]);
    const key = randInt(rng, 25, 199);
    const bucket = key % m;
    return {
      kind: 'short',
      prompt: `A hash table has <strong>m = ${m}</strong> buckets indexed <code>0..${m - 1}</code> and uses hash function <code>h(k) = k mod ${m}</code>. Which bucket index does key <strong>${key}</strong> map to?`,
      placeholder: 'Enter bucket index',
      accepted: [String(bucket)],
      numeric: { value: bucket, tolerance: 0 },
      markscheme: [`${key} mod ${m} = ${bucket} (since ${Math.floor(key / m)} × ${m} = ${Math.floor(key / m) * m}, remainder ${bucket}).`],
    };
  }),

  // --- MEDIUM (4) ---
  q('b4-1-05', 'B4.1', 'B4.1.3', 'HL', 'medium', 2, ['linked-list', 'variants'], (rng) => {
    const item = pick(rng, B41_LINKED_LIST_APPS);
    return mcq(
      rng,
      `Which linked structure is best suited to implement <em>${item.app}</em>?`,
      item.correct,
      [item.d1, item.d2, item.d3],
      [`${item.correct} directly supports the required traversal direction/wrap-around.`],
    );
  }),

  q('b4-1-06', 'B4.1', 'B4.1.4', 'HL', 'medium', 2, ['bst', 'search', 'comparisons'], (rng) => {
    const vals = distinctInts(rng, 7, 10, 95);
    const root = buildBst(vals);
    const target = vals[randInt(rng, 2, vals.length - 1)];
    const comps = bstSearchComparisons(root, target);
    return {
      kind: 'short',
      prompt: `The values <strong>${vals.join(', ')}</strong> are inserted in that exact order into an empty Binary Search Tree (BST). How many <strong>node comparisons</strong> are needed to locate <strong>${target}</strong> (counting the root comparison as 1)?`,
      placeholder: 'Enter integer',
      accepted: [String(comps)],
      numeric: { value: comps, tolerance: 0 },
      markscheme: [
        `Inserting in order [${vals.join(', ')}] places ${vals[0]} at the root.`,
        `Following left/right comparisons down to ${target} visits exactly ${comps} node(s).`,
      ],
    };
  }),

  q('b4-1-07', 'B4.1', 'B4.1.5', 'HL', 'medium', 2, ['set', 'operations'], (rng, lang) => {
    const shared = distinctInts(rng, 2, 1, 15);
    const pool = distinctInts(rng, 10, 1, 20).filter((x) => !shared.includes(x));
    const A = [...shared, pool[0], pool[1]].sort((a, b) => a - b);
    const B = [...shared, pool[2], pool[3]].sort((a, b) => a - b);
    const op = pick(rng, ['union', 'intersection', 'difference'] as const);
    let result: number[];
    let expr: string;
    let label: string;
    if (op === 'union') {
      result = [...new Set([...A, ...B])].sort((a, b) => a - b);
      label = 'union (A ∪ B)';
      expr = lang === 'python' ? 'sorted(A | B)' : 'res.addAll(B); // union';
    } else if (op === 'intersection') {
      result = A.filter((x) => B.includes(x)).sort((a, b) => a - b);
      label = 'intersection (A ∩ B)';
      expr = lang === 'python' ? 'sorted(A & B)' : 'res.retainAll(B); // intersection';
    } else {
      result = A.filter((x) => !B.includes(x)).sort((a, b) => a - b);
      label = 'difference (A − B)';
      expr = lang === 'python' ? 'sorted(A - B)' : 'res.removeAll(B); // difference';
    }
    const code =
      lang === 'python'
        ? `A = {${A.join(', ')}}
B = {${B.join(', ')}}
print(${expr})`
        : `HashSet<Integer> A = new HashSet<>(Set.of(${A.join(', ')}));
HashSet<Integer> B = new HashSet<>(Set.of(${B.join(', ')}));
HashSet<Integer> res = new HashSet<>(A);
${expr}`;
    return {
      kind: 'short',
      prompt: `Given sets below, write the <strong>${label}</strong> in ascending order, separated by commas (e.g. <code>2, 5, 9</code>):${codeBlock(code, lang)}`,
      placeholder: 'e.g. 2, 5, 9',
      accepted: commaVariants(result),
      markscheme: [`A = {${A.join(', ')}}, B = {${B.join(', ')}}.`, `${label} = {${result.join(', ')}}.`],
    };
  }),

  q('b4-1-08', 'B4.1', 'B4.1.6', 'HL', 'medium', 2, ['hash-table', 'load-factor'], (rng) => {
    const m = pick(rng, [8, 10, 12, 16, 20, 25]);
    const n = randInt(rng, 3, Math.floor(m * 1.4));
    const alpha = Math.round((n / m) * 100) / 100;
    return {
      kind: 'short',
      prompt: `A hash table has <strong>m = ${m}</strong> buckets and currently stores <strong>n = ${n}</strong> entries. Compute the <strong>load factor α = n / m</strong> (round to 2 decimal places if needed).`,
      placeholder: 'e.g. 0.75',
      accepted: [alpha.toFixed(2), String(alpha)],
      numeric: { value: alpha, tolerance: 0.01 },
      markscheme: [`α = n / m = ${n} / ${m} = ${alpha.toFixed(2)}.`],
    };
  }),

  // --- HARD (4) ---
  q('b4-1-09', 'B4.1', 'B4.1.4', 'HL', 'hard', 3, ['bst', 'traversal'], (rng) => {
    const vals = distinctInts(rng, 6, 10, 90);
    const root = buildBst(vals);
    const order = pick(rng, ['inorder', 'preorder', 'postorder'] as const);
    const label = order === 'inorder' ? 'in-order (L-N-R)' : order === 'preorder' ? 'pre-order (N-L-R)' : 'post-order (L-R-N)';
    const res = bstTraverse(root, order);
    return {
      kind: 'short',
      prompt: `Values <strong>${vals.join(', ')}</strong> are inserted in that order into an empty BST. State the <strong>${label}</strong> traversal as comma-separated numbers.`,
      placeholder: 'e.g. 12, 24, 35, ...',
      accepted: commaVariants(res),
      markscheme: [
        `Root is ${vals[0]}.`,
        `${label} traversal: <strong>${res.join(', ')}</strong>.`,
      ],
    };
  }),

  q('b4-1-10', 'B4.1', 'B4.1.3', 'HL', 'hard', 4, ['linked-list', 'pointer-rewiring'], (rng, lang) => {
    const isDoubly = rng() < 0.5;
    const snippet =
      lang === 'python'
        ? `new_node = Node(val)`
        : `Node newNode = new Node(val);`;
    if (!isDoubly) {
      return {
        kind: 'structured',
        prompt: `Describe the exact pointer-rewiring steps to insert <code>${snippet}</code> immediately <strong>after</strong> a given node <code>curr</code> in a <strong>singly</strong> linked list. Explain why reversing the two pointer assignments causes a bug.`,
        rubric: [
          { point: 'Create newNode containing the value.', keywords: ['create', 'new', 'node', 'value'] },
          { point: 'Step 1: set newNode.next = curr.next FIRST.', keywords: ['newnode.next', 'new_node.next', 'curr.next', 'first'] },
          { point: 'Step 2: set curr.next = newNode SECOND.', keywords: ['curr.next', 'newnode', 'new_node', 'second', 'after'] },
          { point: 'Reversing steps overwrites curr.next before saving it, losing/orphaning the rest of the list (or forming a self-loop).', keywords: ['lose', 'orphan', 'rest', 'overwrite', 'loop', 'cycle'] },
        ],
      };
    }
    return {
      kind: 'structured',
      prompt: `Describe the exact pointer-rewiring steps to <strong>delete</strong> a middle node <code>curr</code> (which has non-null <code>prev</code> and <code>next</code>) in a <strong>doubly</strong> linked list, and state the time complexity once <code>curr</code> is known.`,
      rubric: [
        { point: 'Set curr.prev.next = curr.next.', keywords: ['prev.next', 'curr.next'] },
        { point: 'Set curr.next.prev = curr.prev.', keywords: ['next.prev', 'curr.prev'] },
        { point: 'Clear/free curr (disconnect references / allow garbage collection).', keywords: ['free', 'null', 'none', 'garbage', 'disconnect', 'remove'] },
        { point: 'Time complexity is O(1) once the node pointer curr is already located.', keywords: ['o(1)', 'constant', 'one step'] },
      ],
    };
  }),

  q('b4-1-11', 'B4.1', 'B4.1.6', 'HL', 'hard', 3, ['hash-table', 'string-hash'], (rng, lang) => {
    const word = pick(rng, HASH_WORDS);
    const m = pick(rng, [7, 9, 11, 13]);
    const sum = alphaSum(word);
    const bucket = sum % m;
    const breakdown = [...word].map((ch) => `${ch}=${ch.charCodeAt(0) - 64}`).join(' + ');
    const code =
      lang === 'python'
        ? `def h(word, m):
    return sum(ord(c) - 64 for c in word.upper()) % m  # A=1..Z=26`
        : `int h(String word, int m) {
    int s = 0;
    for (char c : word.toUpperCase().toCharArray()) s += (c - 64); // A=1..Z=26
    return s % m;
}`;
    return {
      kind: 'short',
      prompt: `Using the hash function below (<code>A=1, B=2, …, Z=26</code>), compute the bucket index for key <strong>"${word}"</strong> with table size <strong>m = ${m}</strong>.${codeBlock(code, lang)}`,
      placeholder: 'Enter bucket index',
      accepted: [String(bucket)],
      numeric: { value: bucket, tolerance: 0 },
      markscheme: [
        `Letter sum: ${breakdown} = ${sum}.`,
        `${sum} mod ${m} = ${bucket}.`,
      ],
    };
  }),

  q('b4-1-12', 'B4.1', 'B4.1.2', 'HL', 'hard', 6, ['linked-list', 'array', 'evaluation'], (rng) => {
    const workload = pick(rng, B41_EVAL_WORKLOADS);
    return {
      kind: 'structured',
      prompt: `A developer is building <em>${workload}</em>. Evaluate the use of a <strong>linked list</strong> instead of a <strong>dynamic array</strong> for this workload.`,
      rubric: [
        { point: 'Middle insert/delete only rewires pointers in O(1) once located; an array must shift elements in O(n).', keywords: ['pointer', 'shift', 'o(1)', 'o(n)', 'middle'] },
        { point: 'Grows and shrinks dynamically without reallocating/copying a contiguous block.', keywords: ['dynamic', 'grow', 'copy', 'realloc', 'resize'] },
        { point: 'Sequential traversal follows pointers naturally (doubly linked list also supports stepping backward).', keywords: ['sequential', 'order', 'doubly', 'previous', 'backward'] },
        { point: 'Random access by index is O(n) in a linked list vs O(1) in an array.', keywords: ['random', 'index', 'o(n)', 'o(1)', 'jump'] },
        { point: 'Extra memory overhead per node for pointers (and poorer CPU cache locality).', keywords: ['memory', 'overhead', 'pointer', 'cache', 'locality'] },
        { point: 'Balanced conclusion judging linked list suitable since middle edits & sequential access dominate.', keywords: ['suitable', 'recommend', 'trade-off', 'judgement', 'conclusion', 'therefore'] },
      ],
    };
  }),

  // --- BRUTAL (4) ---
  q('b4-1-13', 'B4.1', 'B4.1.4', 'HL', 'brutal', 3, ['bst', 'height', 'skewed'], (rng) => {
    const vals = distinctInts(rng, 7, 5, 95);
    // Sometimes skew slightly by partially sorting first 4 elements
    if (rng() < 0.6) {
      const head = vals.slice(0, 4).sort((a, b) => a - b);
      vals.splice(0, 4, ...head);
    }
    const root = buildBst(vals);
    const height = bstHeightEdges(root);
    return {
      kind: 'short',
      prompt: `Insert <strong>${vals.join(', ')}</strong> in that exact order into an empty BST. What is the <strong>height</strong> of the resulting tree, defined as the number of <strong>edges</strong> on the longest path from the root to a leaf?`,
      placeholder: 'Enter integer',
      accepted: [String(height)],
      numeric: { value: height, tolerance: 0 },
      markscheme: [
        `Root is ${vals[0]}. Single-node tree has height 0.`,
        `Longest root-to-leaf path contains ${height + 1} nodes, i.e., <strong>${height}</strong> edges.`,
      ],
    };
  }),

  q('b4-1-14', 'B4.1', 'B4.1.6', 'HL', 'brutal', 3, ['hash-table', 'linear-probing'], (rng) => {
    const m = pick(rng, [7, 8, 9]);
    // Guarantee at least one collision!
    const base = randInt(rng, 1, m - 1);
    const rawKeys = [
      base + m * randInt(rng, 1, 3),
      base + m * randInt(rng, 4, 6),
      (base + 1) % m + m * randInt(rng, 1, 3),
      base + m * randInt(rng, 7, 9),
      (base + 2) % m + m * randInt(rng, 2, 5),
    ];
    const table: (number | null)[] = Array(m).fill(null);
    const trace: string[] = [];
    let totalProbes = 0;
    let lastPlacedIdx = 0;
    for (const k of rawKeys) {
      let idx = k % m;
      let probes = 1;
      while (table[idx] !== null) {
        idx = (idx + 1) % m;
        probes++;
      }
      table[idx] = k;
      totalProbes += probes;
      lastPlacedIdx = idx;
      trace.push(`${k} → home ${k % m}, placed at slot ${idx} (${probes} probe${probes > 1 ? 's' : ''})`);
    }
    const askTotal = rng() < 0.5;
    if (askTotal) {
      return {
        kind: 'short',
        prompt: `Insert keys <strong>${rawKeys.join(', ')}</strong> in order into an empty hash table of size <strong>m = ${m}</strong> using <code>h(k) = k mod ${m}</code> and <strong>linear probing</strong> <code>(h + i) mod ${m}</code>. What is the <strong>total number of slot probes</strong> across all 5 insertions?`,
        placeholder: 'Enter integer',
        accepted: [String(totalProbes)],
        numeric: { value: totalProbes, tolerance: 0 },
        markscheme: [...trace, `Total probes = ${totalProbes}.`],
      };
    }
    const targetKey = rawKeys[rawKeys.length - 1];
    return {
      kind: 'short',
      prompt: `Insert keys <strong>${rawKeys.join(', ')}</strong> in order into an empty hash table of size <strong>m = ${m}</strong> using <code>h(k) = k mod ${m}</code> and <strong>linear probing</strong> <code>(h + i) mod ${m}</code>. Which <strong>slot index</strong> does the final key <strong>${targetKey}</strong> land in?`,
      placeholder: 'Enter slot index',
      accepted: [String(lastPlacedIdx)],
      numeric: { value: lastPlacedIdx, tolerance: 0 },
      markscheme: [...trace, `Final key ${targetKey} lands in slot <strong>${lastPlacedIdx}</strong>.`],
    };
  }),

  q('b4-1-15', 'B4.1', 'B4.1.5', 'HL', 'brutal', 3, ['set', 'symmetric-difference'], (rng, lang) => {
    const shared = distinctInts(rng, 2, 2, 18);
    const rest = distinctInts(rng, 10, 1, 22).filter((x) => !shared.includes(x));
    const A = [...shared, rest[0], rest[1], rest[2]].sort((a, b) => a - b);
    const B = [...shared, rest[3], rest[4]].sort((a, b) => a - b);
    const symDiff = [...A.filter((x) => !B.includes(x)), ...B.filter((x) => !A.includes(x))].sort((a, b) => a - b);
    const code =
      lang === 'python'
        ? `A = {${A.join(', ')}}
B = {${B.join(', ')}}
print(sorted(A ^ B))  # (A | B) - (A & B)`
        : `Set<Integer> A = Set.of(${A.join(', ')});
Set<Integer> B = Set.of(${B.join(', ')});
Set<Integer> res = new HashSet<>(A);
res.addAll(B);
Set<Integer> inter = new HashSet<>(A);
inter.retainAll(B);
res.removeAll(inter);`;
    return {
      kind: 'short',
      prompt: `Compute the <strong>symmetric difference</strong> <code>(A ∪ B) − (A ∩ B)</code> from the code below, in ascending comma-separated order:${codeBlock(code, lang)}`,
      placeholder: 'e.g. 1, 4, 9',
      accepted: commaVariants(symDiff),
      markscheme: [
        `Shared (A ∩ B) = {${shared.slice().sort((a, b) => a - b).join(', ')}}.`,
        `Elements in exactly one set: <strong>${symDiff.join(', ')}</strong>.`,
      ],
    };
  }),

  q('b4-1-16', 'B4.1', 'B4.1.4', 'HL', 'brutal', 6, ['bst', 'deletion'], (rng) => {
    const rootVal = randInt(rng, 45, 55);
    const leftVal = randInt(rng, 25, 35);
    const rightVal = randInt(rng, 65, 75);
    const vals = [rootVal, leftVal, rightVal, leftVal - 10, leftVal + 8, rightVal - 8, rightVal + 10];
    const targetDelete = rng() < 0.5 ? rootVal : leftVal;
    const successor = targetDelete === rootVal ? rightVal - 8 : leftVal + 8;
    return {
      kind: 'structured',
      prompt: `Values <strong>${vals.join(', ')}</strong> are inserted in order into an empty BST. Outline the algorithm for deleting a node in all <strong>three cases</strong> (0, 1, and 2 children), then apply it to show specifically how node <strong>${targetDelete}</strong> is deleted.`,
      rubric: [
        { point: 'Case 0 (leaf): simply disconnect/remove the node by setting parent link to null/None.', keywords: ['leaf', '0', 'no child', 'null', 'none', 'remove'] },
        { point: 'Case 1 (one child): bypass the node by linking its parent directly to its single child.', keywords: ['one child', '1', 'bypass', 'single', 'promote', 'link'] },
        { point: 'Case 2 (two children): replace key with in-order successor (min of right subtree) OR in-order predecessor (max of left subtree).', keywords: ['two child', '2', 'successor', 'predecessor', 'min', 'max'] },
        { point: 'Then recursively delete the duplicate successor/predecessor node (which has at most 1 child).', keywords: ['delete', 'duplicate', 'recursive', 'at most one'] },
        { point: `Identifies ${targetDelete} as a 2-child case and finds its in-order successor ${successor} (or valid predecessor).`, keywords: [String(targetDelete), String(successor), 'two', 'replace'] },
        { point: 'Confirms the BST ordering invariant (left < node < right) remains preserved after deletion.', keywords: ['invariant', 'bst', 'order', 'preserved', 'left', 'right'] },
      ],
    };
  }),

  // --- NIGHTMARE (4) ---
  q('b4-1-17', 'B4.1', 'B4.1.3', 'HL', 'nightmare', 4, ['linked-list', 'reverse', 'trace'], (rng, lang) => {
    const vals = distinctInts(rng, 5, 1, 9);
    const k = pick(rng, [2, 3, 4]);
    // Reverse first k nodes of singly linked list, keep tail intact!
    const reversed = [...vals.slice(0, k).reverse(), ...vals.slice(k)];
    const code =
      lang === 'python'
        ? `# List: ${vals.join(' -> ')} -> None
prev, curr = None, head
for _ in range(${k}):
    nxt = curr.next
    curr.next = prev
    prev = curr
    curr = nxt
head.next = curr
head = prev`
        : `// List: ${vals.join(" -> ")} -> null
Node prev = null, curr = head;
for (int i = 0; i < ${k}; i++) {
    Node nxt = curr.next;
    curr.next = prev;
    prev = curr;
    curr = nxt;
}
head.next = curr;
head = prev;`;
    return {
      kind: 'short',
      prompt: `In-place pointer trace: list starts as <code>${vals.join(' → ')}</code>. After executing the code below, give the final node sequence from <code>head</code> separated by commas.${codeBlock(code, lang)}`,
      placeholder: 'e.g. 5, 2, 8, 1, 4',
      accepted: commaVariants(reversed),
      markscheme: [
        `The loop reverses the first ${k} nodes: [${vals.slice(0, k).join(', ')}] → [${vals.slice(0, k).reverse().join(', ')}].`,
        `<code>head.next = curr</code> reconnects the old head (${vals[0]}) to the untouched tail [${vals.slice(k).join(', ')}].`,
        `Final order: <strong>${reversed.join(', ')}</strong>.`,
      ],
    };
  }),

  q('b4-1-18', 'B4.1', 'B4.1.6', 'HL', 'nightmare', 6, ['hash-table', 'chaining', 'linear-probing'], (rng) => {
    const loadPct = pick(rng, [75, 85, 92]);
    return {
      kind: 'structured',
      prompt: `A high-throughput key-value store operates near a <strong>${loadPct}% load factor</strong> with frequent deletions. Compare <strong>separate chaining</strong> and <strong>linear probing</strong> (open addressing) in terms of clustering, deletion handling, memory/cache behaviour, high load factor degradation, and rehashing.`,
      rubric: [
        { point: 'Chaining stores a list/bucket chain per slot; linear probing stores all items directly inside the array.', keywords: ['chain', 'bucket', 'list', 'open addressing', 'in-place', 'array'] },
        { point: 'Linear probing suffers from primary clustering (long occupied runs growing faster and lengthening probes).', keywords: ['cluster', 'run', 'contiguous', 'probe'] },
        { point: 'Deletion in linear probing requires tombstones/lazy-delete markers so probe chains do not break prematurely.', keywords: ['tombstone', 'deleted', 'marker', 'break', 'probe'] },
        { point: 'Cache & memory trade-off: linear probing has better cache locality and no pointer overhead; chaining uses extra pointer memory.', keywords: ['cache', 'locality', 'pointer', 'memory', 'overhead'] },
        { point: `At ${loadPct}% load factor, linear probing slows sharply (and cannot exceed α = 1.0); chaining degrades gracefully toward O(α).`, keywords: ['load factor', 'degrade', '1.0', 'slow', 'o(n)', 'graceful'] },
        { point: 'Rehashing allocates a larger table (often ~2×) and reinserts every key with the new modulus (O(n) occasional cost).', keywords: ['rehash', 'resize', 'double', 'reinsert', 'mod', 'o(n)'] },
      ],
    };
  }),

  q('b4-1-19', 'B4.1', 'B4.1.4', 'HL', 'nightmare', 4, ['bst', 'preorder-to-postorder'], (rng) => {
    const vals = distinctInts(rng, 6, 10, 90);
    const root = buildBst(vals);
    const pre = bstTraverse(root, 'preorder');
    const post = bstTraverse(root, 'postorder');
    return {
      kind: 'short',
      prompt: `A Binary Search Tree has the <strong>pre-order</strong> traversal <strong>${pre.join(', ')}</strong>. Reconstruct its unique BST structure and give its <strong>post-order</strong> traversal as comma-separated numbers.`,
      placeholder: 'e.g. 12, 30, 25, ...',
      accepted: commaVariants(post),
      markscheme: [
        `In a BST, inserting the pre-order sequence reproduces the exact original tree (root = ${pre[0]}).`,
        `Values &lt; ${pre[0]} form the left subtree; values &gt; ${pre[0]} form the right subtree.`,
        `Post-order (L-R-N): <strong>${post.join(', ')}</strong>.`,
      ],
    };
  }),

  q('b4-1-20', 'B4.1', 'B4.1.1', 'HL', 'nightmare', 6, ['adt', 'architecture', 'big-o'], (rng) => {
    const scenario = pick(rng, B41_MULTI_ADT_SCENARIOS);
    return {
      kind: 'structured',
      prompt: `Design the ADT architecture for <em>${scenario}</em>. Select an appropriate ADT for <strong>each</strong> of the three requirements, justify each choice with average/worst-case time complexity, and note one limitation or trade-off.`,
      rubric: [
        { point: 'Selects Hash Map / Dictionary for O(1) average key-value lookup (noting O(n) worst-case collisions).', keywords: ['hash map', 'dictionary', 'hash table', 'o(1)', 'lookup'] },
        { point: 'Selects Set (HashSet) for uniqueness/deduplication or fast membership/intersection/union.', keywords: ['set', 'unique', 'duplicate', 'intersection', 'membership'] },
        { point: 'Selects BST (or balanced BST / doubly linked list where ordered/undo-redo applies) for ordering or sequential history.', keywords: ['bst', 'tree', 'sorted', 'order', 'linked list', 'stack', 'undo'] },
        { point: 'Justifies each choice with Big-O complexities matched to the dominant operations.', keywords: ['o(1)', 'o(log n)', 'o(n)', 'complexity'] },
        { point: 'Identifies at least one concrete trade-off (memory overhead, collision/rehash cost, unbalanced BST O(n) skew).', keywords: ['memory', 'skew', 'unbalanced', 'collision', 'rehash', 'trade-off'] },
        { point: 'Clearly explains separation between the logical ADT contract and the chosen concrete implementation.', keywords: ['adt', 'interface', 'implementation', 'contract', 'separate'] },
      ],
    };
  }),
];
