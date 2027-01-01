/**
 * Conceptual questions & Socratic hints for the right-hand "Think About It"
 * panel across the Digital Textbook (cover, units, sections, glossary and
 * Computer Science Monster). Mirrors the Physics textbook's card + hint format.
 */
import type { ThinkGroup } from '../layouts/LabLayout.astro';
import { SECTIONS, UNITS } from './textbook';

export interface ConceptualItem {
  label: string;
  text: string;
  hint: string;
}

/** Per-topic Socratic hints paired with each section's primary `think` prompt. */
const TOPIC_HINTS: Record<string, string> = {
  // A1.1
  'A1.1.1': 'Consider what happens when the ALU can finish in 0.5 ns while RAM still takes 100 ns across the bus.',
  'A1.1.2': 'Email mixes unpredictable branches, text parsing and small sequential updates—how many identical calculations run in parallel?',
  'A1.1.3': 'Ask whether the bottleneck is physics/AI matrix work across thousands of pixels, or single-threaded game logic and loading.',
  'A1.1.4': 'Compare capacity and how quickly you can reach something without standing up from your chair.',
  'A1.1.5': 'Think about which register receives the bits during Fetch versus during the Execute stage of LOAD.',
  'A1.1.6': 'Think of starting the second wash load as soon as the first moves into the dryer, instead of waiting for folding.',
  'A1.1.7': 'Consider durability, volatility, off-site backup and how often the file changes.',
  'A1.1.8': 'Ask what happens if a single digit in a bank balance changes by 1 compared with one pixel in a blue sky.',
  'A1.1.9': 'Separate who hosts the servers (SLA) from who promised the end-users a working service.',
  // A1.2
  'A1.2.1': 'Count how many binary digits collapse into one hexadecimal character, and compare error rates when humans transcribe them.',
  'A1.2.2': 'Does the memory chip store a type tag alongside those 8 voltage levels, or does the program supply the meaning?',
  'A1.2.3': 'Think about stocking and testing one building block in silicon fabs instead of seven distinct gate designs.',
  'A1.2.4': 'Compare propagation delay, transistor count, heat and manufacturing cost per chip.',
  'A1.2.5': 'Multiply 1 nanosecond or 1 milliwatt by one billion chips running continuously.',
  // A1.3
  'A1.3.1': 'Imagine every browser and game having to ship raw electrical drivers for every SSD and keyboard brand.',
  'A1.3.2': 'Think about whether security, memory isolation or scheduling fails most visibly first.',
  'A1.3.3': 'Consider how many context switches Round Robin spends versus how long a short task waits behind a giant job in FCFS.',
  'A1.3.4': 'Compare the energy of glancing at your lock screen every 10 seconds against sleeping until a notification vibrates.',
  'A1.3.5': 'Think about breaking the symmetry—giving one side priority, numbering resources, or stepping back with a random delay.',
  'A1.3.6': 'Does the toaster measure how brown the bread actually is, or just run a fixed timer?',
  'A1.3.7': 'Compare the consequence of a rare sensor failure in a door opener versus an aircraft autopilot.',
  // A1.4
  'A1.4.1': 'Weigh the cost of finding a syntax or type error on the launchpad versus inside a flight loop at 10 km altitude.',
  // A2.1
  'A2.1.1': 'Consider Bluetooth earbuds (PAN), school/home Wi-Fi (LAN) and cellular data (WAN).',
  'A2.1.2': 'Calculate the round-trip light delay and ask what happens if the fibre link drops during rush hour.',
  'A2.1.3': 'Check which box converts line signals, routes IP, switches MAC, broadcasts Wi-Fi and filters ports.',
  'A2.1.4': 'Think about whether a frame of live video from two seconds ago is still useful if TCP pauses to resend it.',
  'A2.1.5': 'Ask which layer of the TCP/IP model changed when copper frames became radio frames, and which layers stayed blind to it.',
  // A2.2
  'A2.2.1': 'Look for any single switch or cable whose failure isolates a ward or operating theatre.',
  'A2.2.2': 'Ask which lookup stops *every* website from resolving even when the internet cable itself works.',
  'A2.2.3': 'Think about what happens when there is no single central server to unplug or subpoena.',
  'A2.2.4': 'Consider VLAN isolation, broadcast domains and least-privilege access to internal resources.',
  // A2.3
  'A2.3.1': 'Ask whether those private addresses ever leave the home router untranslated, or how NAT rewrites them.',
  'A2.3.2': 'Compare attenuation over kilometres, electromagnetic interference and maximum bandwidth per cable.',
  'A2.3.3': 'Think about silence in a phone call: a dedicated circuit sits idle, whereas packets share the wire with everyone.',
  'A2.3.4': 'Consider security, auditability and preventing injected false routes in a tiny, unchanging network.',
  // A2.4
  'A2.4.1': 'A firewall checks headers, ports and IPs—does it understand a convincing phishing email inside port 443 HTTPS?',
  'A2.4.2': 'Look at the human decision to click a link or trust a spoofed sender rather than a software bug.',
  'A2.4.3': 'Combine one technical barrier that stops credential theft with one layer that limits blast radius if breached.',
  'A2.4.4': 'Think of an asymmetric padlock: anyone can snap it shut with your public key, yet only you hold the private key.',
  // A3.1
  'A3.1.1': 'Ask whether a phone number can ever change, be shared by a family, or be missing for a new student.',
  // A3.2
  'A3.2.1': 'Match the level of abstraction (Conceptual / Logical / Physical) to what each reader must decide.',
  'A3.2.2': 'Think about modality (0 vs 1): can a member register today before borrowing their very first book?',
  'A3.2.3': 'Ask what happens to leading zeros (`07...`) and whether you ever calculate `SUM(phone_number)`.',
  'A3.2.4': 'Decide between cascading deletes (removing orphan rows) and blocking deletion to preserve academic history.',
  'A3.2.5': 'Look at why update anomalies destroy trust in the database as a single source of truth.',
  'A3.2.6': 'Think of timetables, contact lists or forms where updating an address means editing three different sheets.',
  'A3.2.7': 'Compare banking balances (strict consistency) against video view counts (read speed, slight lag OK).',
  // A3.3
  'A3.3.1': 'Contrast erasing rows (recoverable from a transaction log?) against dropping the entire table schema and indexes.',
  'A3.3.2': 'Think about combining `LEFT JOIN` with `WHERE Enrolment.course_id IS NULL`.',
  'A3.3.3': 'Picture every student in the entire school accidentally promoted to Year 13 in one millisecond.',
  'A3.3.4': 'Compare `{5, 5, 5}` and `{1, 5, 9}`—identical mean, completely different spread and needs.',
  'A3.3.5': 'Use views to expose aggregated columns while hiding personally identifiable rows (least privilege).',
  'A3.3.6': 'Trace the invariant: total money across both accounts must never change—half a transfer violates conservation.',
  // A3.4
  'A3.4.1': 'Ask whether you sacrifice durability (RAM volatility) or strict global consistency (eventual agreement).',
  'A3.4.2': 'Think about why year-on-year comparisons fail if past quarters are silently rewritten.',
  'A3.4.3': 'Weigh helpful convenience against profiling, consent and false correlations.',
  'A3.4.4': 'Compare a bank withdrawal (double-spend risk!) against a social post like counter.',
  // A4.1
  'A4.1.1': 'Separate labelled teaching examples, trial-and-error feedback and spotting shared features on your own.',
  'A4.1.2': 'Compare billions of gradient updates across huge training batches against one forward pass on a single face.',
  // A4.2
  'A4.2.1': 'Check whether 17 m is physically possible for a human—then check what that outlier does to mean and Min–Max scaling.',
  'A4.2.2': 'Ask whether postcode acts as a proxy for income, school funding or ethnicity.',
  'A4.2.3': 'Think about how quickly data points turn sparse when you spread them across 50 dimensions.',
  // A4.3
  'A4.3.1': 'Look for a lurking third variable (summer heat!) driving both ice cream sales and swimming.',
  'A4.3.2': 'Think about transparency, legal right to an explanation, and contesting an error.',
  'A4.3.3': 'Compare the real-world cost of a false negative (missed disease) against a false positive (extra test).',
  'A4.3.4': 'Ask what assumptions and values a human analyst brings when naming an unlabeled cluster.',
  'A4.3.5': 'Trace the feedback loop: sending more patrols records more minor incidents, which "confirms" the rule.',
  'A4.3.6': 'If you never try a new dish, how would you ever learn whether the chef changed?',
  'A4.3.7': 'Think about genetic diversity escaping a local peak on the fitness landscape.',
  'A4.3.8': 'Ask how combining two straight lines lets a network carve out regions like XOR that one line cannot.',
  'A4.3.9': 'A vertical edge means the same thing in the top-left corner as in the bottom-right corner—weight sharing cuts parameters.',
  'A4.3.10': 'Weigh a 2% metric gain against auditability, regulation, bias risk and energy cost.',
  // A4.4
  'A4.4.1': 'Distinguish matching *past biased labels* from predicting *fair ground truth*.',
  'A4.4.2': 'Think about smartphones, facial recognition, deepfakes or always-on location tracking.',
  // B1.1
  'B1.1.1': 'Think about ambiguous English phrases vs measurable acceptance criteria.',
  'B1.1.2': 'Ask what detail a passenger actually needs to choose a transfer—and what geometry gets in the way.',
  'B1.1.3': 'Look for how you split transport/food/packing (decomposition) and reused old checklists (pattern recognition).',
  'B1.1.4': 'Check whether any variable in the decision diamond ever changes towards exiting the loop.',
  // B2.1
  'B2.1.1': 'When any function anywhere can mutate a value, where do you even start looking for a bug?',
  'B2.1.2': 'Think about substring checks (`@`, `.` after `@`, non-empty parts) and edge cases.',
  'B2.1.3': 'Consider silent data corruption in a medical dose versus safely halting with a clear error message.',
  'B2.1.4': 'Speaking slowly forces your brain to trace what the code *actually says*, not what you *assumed* it said.',
  // B2.2
  'B2.2.1': 'Think about the waste of over-allocating upfront versus the cost of resizing/copying later.',
  'B2.2.2': 'Count how many neighbouring elements must slide one slot right when index 0 is inserted into an array.',
  'B2.2.3': 'Trace pushing Page 1, Page 2, Page 3: which page would FIFO take you back to?',
  'B2.2.4': 'Ask whether triage treats a cardiac arrest strictly after ten sprained ankles.',
  // B2.3
  'B2.3.1': 'Identify data dependencies: line B cannot run before line A creates the value B reads.',
  'B2.3.2': 'Check whether a broad condition placed first swallows and shadows a narrower condition below it.',
  'B2.3.3': 'Compare fixed-count lists (`for`) with user input, convergence thresholds or sentinel loops (`while`).',
  'B2.3.4': 'A function that needs "and" in its name is probably doing two jobs instead of one.',
  // B2.4
  'B2.4.1': 'Scale factor is `(1,000,000 / 1,000)² = 1,000²` — convert one million seconds into days!',
  'B2.4.2': 'Compare `O(n)` single scan against `O(n log n)` sort + `O(log n)` search.',
  'B2.4.3': 'Watch how you slide each new card into the already-sorted portion of your hand (insertion sort).',
  'B2.4.4': 'Spot the missing base case—what happens to the call stack in Python or Java?',
  'B2.4.5': 'Ask yourself the value of `n = 0`, `n = 1`, or the empty string `""`.',
  // B2.5
  'B2.5.1': 'Think about lost updates, interleaved characters and OS file locks.',
  // B3.1
  'B3.1.1': 'Compare a single blueprint shared by many cooks against each individual baked cake.',
  'B3.1.2': 'Underline nouns (attributes) and verbs (methods) inside a library loan description.',
  'B3.1.3': 'Ask whether the bank total changes when *any* customer opens a new account, regardless of object.',
  'B3.1.4': 'Think about constructors enforcing valid initial state so no half-built object can exist.',
  'B3.1.5': 'Compare safe public pedals/steering against letting passengers unbolt cylinders while driving at 100 km/h.',
  // B3.2
  'B3.2.1': 'Test Liskov Substitution: if code expects `setWidth(5); setHeight(4)` to give area `20`, what breaks?',
  'B3.2.2': 'Same message (`play()`), completely different internal playback code selected at runtime.',
  'B3.2.3': 'Ask whether "Shape" defines a shared contract (`area()`) without prescribing a single formula.',
  'B3.2.4': 'Compare independent lifecycles (aggregation) against owned, inseparable parts (composition).',
  'B3.2.5': 'Shared design names compress architecture explanations into one unambiguous word.',
  // B4.1
  'B4.1.1': 'Separate the *interface* (turn handle → water) from the *implementation* (copper vs plastic pipes).',
  'B4.1.2': 'Compare `O(1)` front insertion (linked list) with `O(1)` random index access (array).',
  'B4.1.3': 'Draw the arrows: overwriting `prev.next` first drops the pointer to the rest of the list in memory.',
  'B4.1.4': 'Every new value is larger than the root, so every step goes right—check the tree height!',
  'B4.1.5': 'Think about guest lists, visited URLs or tags where membership matters more than position.',
  'B4.1.6': 'Think of jumping straight to the right shelf number computed from the book title itself.',
};

/** Cross-cutting scientific & deeper follow-up questions per section (used for Q2 and Q3 cards). */
const SECTION_FOLLOWUPS: Record<string, [{ q: string; h: string }, { q: string; h: string }]> = {
  'A1.1': [
    { q: 'Why does moving 32 bits from off-chip DRAM burn roughly 140× more energy than multiplying them inside the ALU?', h: 'Think about the capacitance of long copper traces versus tiny on-die transistors.' },
    { q: 'When does a GPU with thousands of simple cores actually finish *slower* than a 4-core CPU?', h: 'Include PCIe data transfer time and what happens when branches diverge.' },
  ],
  'A1.2': [
    { q: 'Why did early engineers choose two voltage levels (binary) instead of ten voltage levels (decimal)?', h: 'Consider thermal noise pushing an intermediate voltage into the wrong digit.' },
    { q: 'How can `01000001` represent both the letter `A` and the integer `65` without any conflict?', h: 'Remember that bits hold patterns; software and hardware context assign meaning.' },
  ],
  'A1.3': [
    { q: 'How is a home thermostat maintaining 20 °C structurally identical to your body maintaining 37 °C?', h: 'Map sensor, controller, actuator and negative feedback onto both systems.' },
    { q: 'If you break just *one* of Coffman’s four deadlock conditions, can deadlock still occur?', h: 'Review mutual exclusion, hold-and-wait, no preemption and circular wait.' },
  ],
  'A1.4': [
    { q: 'How does Java’s bytecode + JIT model get close to both Python’s portability and C’s speed?', h: 'Follow what happens during the first few hundred calls of a hot loop.' },
    { q: 'Why can a dynamic interpreter pass 100 casual tests and still hide a crash in production?', h: 'Ask which branches are checked before execution versus only when reached.' },
  ],
  'A2.1': [
    { q: 'Why can a self-driving car not rely solely on a cloud data centre 2,000 km away for braking?', h: 'Convert distance ÷ 200,000 km/s into round-trip milliseconds and car travel distance.' },
    { q: 'Why does DHCP use UDP broadcast instead of TCP when a device first joins Wi-Fi?', h: 'Check whether the device has an IP address yet to complete a TCP handshake.' },
  ],
  'A2.2': [
    { q: 'How many cables does a full mesh of `n` nodes need, and why does that break scalability?', h: 'Try the formula `n(n − 1) / 2` for `n = 10`, `n = 50` and `n = 100`.' },
    { q: 'Every extra bit borrowed for subnetting doubles the subnets—what happens to usable hosts per subnet?', h: 'Remember the two reserved addresses in every subnet: network and broadcast.' },
  ],
  'A2.3': [
    { q: 'Why does twisting two copper wires together cancel out electromagnetic interference?', h: 'Use Faraday’s law: adjacent half-twists see equal and opposite induced voltages.' },
    { q: 'What extra information in every packet header replaces the dedicated wire of an old phone call?', h: 'Think about destination routing, sequence ordering and error detection.' },
  ],
  'A2.4': [
    { q: 'How does human vertebrate immunity mirror defence-in-depth in network security?', h: 'Match skin, macrophages and antibodies to firewalls, IDS/IPS and security patches.' },
    { q: 'Why does HTTPS use asymmetric encryption only briefly, then switch to symmetric encryption?', h: 'Compare speed and the key-exchange problem for both cryptographic families.' },
  ],
  'A3.1': [
    { q: 'Why did Edgar Codd call a database table a *relation*—and what mathematical rule forbids duplicate rows?', h: 'Think about the properties of a mathematical set of tuples.' },
    { q: 'What are the three anomalies that strike a flat spreadsheet when data is repeated?', h: 'Test editing one room, adding an empty course, and deleting the last student.' },
  ],
  'A3.2': [
    { q: 'Why does storing `$0.10` as binary `FLOAT` introduce tiny errors in financial sums?', h: 'Compare `1/3` in base 10 with `1/10` in base 2.' },
    { q: 'If 3NF prevents every anomaly, why would engineers ever deliberately denormalize a table?', h: 'Weigh read-heavy join costs against the risk of out-of-sync duplicate copies.' },
  ],
  'A3.3': [
    { q: 'Even though you write `SELECT` first, why can `WHERE` not filter on `COUNT(*)`?', h: 'Trace SQL’s logical execution order: `FROM → WHERE → GROUP BY → HAVING → SELECT`.' },
    { q: 'How does adding a B-tree index speed up `SELECT` yet slow down bulk `INSERT`?', h: 'Remember that the index itself must stay sorted on every write.' },
  ],
  'A3.4': [
    { q: 'During a submarine cable cut, why can a global database not stay both 100% available and strictly consistent?', h: 'Trace Two-Phase Commit when one continent stops answering.' },
    { q: 'Why is a data warehouse deliberately *append-only* and *non-volatile*?', h: 'Ask what happens to historical trend reports if old transactions change.' },
  ],
  'A4.1': [
    { q: 'How does machine learning invert the direction of logic compared with classical programming?', h: 'Contrast deductive rules (`code + data → answers`) with inductive fitting (`data + answers → rules`).' },
    { q: 'Why can inference fit on a 5-watt edge chip even when training needed a room full of GPUs?', h: 'Compare forward prediction on one input with iterative gradient updates over millions.' },
  ],
  'A4.2': [
    { q: 'How can a single typo (`1700 cm`) silently ruin a Min–Max normalized dataset?', h: 'Compute `(x − min) / (max − min)` for normal heights when `max = 1700`.' },
    { q: 'Why does adding 50 noisy features hurt K-Nearest Neighbours even with more data?', h: 'Think about the curse of dimensionality shrinking distance contrast.' },
  ],
  'A4.3': [
    { q: 'Why does a rule like `Bread → Milk` sometimes show 90% confidence yet a Lift of only `1.0`?', h: 'Divide confidence `P(B | A)` by the baseline popularity `P(B)`.' },
    { q: 'Why can a single perceptron never solve `XOR`, yet adding one hidden layer solves it?', h: 'Count how many straight lines are needed to fence off `(0,1)` and `(1,0)`.' },
  ],
  'A4.4': [
    { q: 'If you delete a sensitive column like gender or ethnicity, can an ML model still be biased?', h: 'Check whether correlated proxy variables such as postcode leak the same group membership.' },
    { q: 'Why does quantum computing threaten today’s RSA encryption yet also promise breakthroughs in chemistry?', h: 'Connect Shor’s factoring speedup with simulating molecular quantum states.' },
  ],
  'B1.1': [
    { q: 'Why does speeding up non-bottleneck stages of a queue save zero seconds of waiting time?', h: 'Locate the stage with the lowest capacity per minute.' },
    { q: 'What separates a testable evaluation criterion from a vague wish like “user-friendly”?', h: 'Ask whether two independent testers would agree on PASS or FAIL.' },
  ],
  'B2.1': [
    { q: 'Why do half-open slices `[start : stop)` prevent off-by-one bugs when splitting text or DNA?', h: 'Check `stop − start` and whether `[0:3]` and `[3:7]` overlap.' },
    { q: 'What happens to a function’s local variables on the call stack the instant it returns?', h: 'Trace stack frame lifetime versus mutable global variables.' },
  ],
  'B2.2': [
    { q: 'How can a computer jump to `arr[50000]` in the exact same time as `arr[0]`?', h: 'Use `address = base + i × element_size` on contiguous RAM.' },
    { q: 'Why is `list.pop(0)` slow in Python compared with `deque.popleft()`?', h: 'Count how many elements shift when the front slot of an array disappears.' },
  ],
  'B2.3': [
    { q: 'In `while i < len(a) and a[i] >= 4:`, what fails if you swap the two halves around `and`?', h: 'Trace the final iteration when `i == len(a)` and apply short-circuit evaluation.' },
    { q: 'Every program can be built from sequence, selection and iteration—why bother with functions?', h: 'Distinguish computational power from human maintainability and testing.' },
  ],
  'B2.4': [
    { q: 'Why can binary search distinguish over a million sorted names in just 20 comparisons?', h: 'Compute `2²⁰` and think of each comparison as 1 bit of information.' },
    { q: 'What two ingredients must every recursive function have to guarantee it never overflows the stack?', h: 'Check the stopping condition and how the parameter changes on every call.' },
  ],
  'B2.5': [
    { q: 'Why can lines written to a file vanish if a program crashes before calling `close()`?', h: 'Trace the path from your code to the RAM write buffer to non-volatile SSD.' },
    { q: 'At what point should you stop editing CSV text files and switch to a relational database?', h: 'Think about concurrent users, indexed lookups and partial updates.' },
  ],
  'B3.1': [
    { q: 'How does Alan Kay’s biological-cell metaphor explain encapsulation and public methods?', h: 'Compare a cell membrane and surface receptors to `private` fields and `public` methods.' },
    { q: 'When is a `static` attribute preferable to an instance attribute?', h: 'Ask whether one shared value belongs to the whole class or varies per object.' },
  ],
  'B3.2': [
    { q: 'Why do experienced designers often favour composition (“has a”) over deep inheritance (“is a”)?', h: 'Compare coupling when requirements change and subclasses inherit unwanted behaviour.' },
    { q: 'How does the Observer pattern let you add a new alert view without editing the weather station class?', h: 'Trace who holds the subscriber list and who calls `update()`.' },
  ],
  'B4.1': [
    { q: 'Even though scanning a linked list and an array are both `O(n)`, why is the array faster in practice?', h: 'Connect contiguous RAM layout to CPU cache lines and prefetching.' },
    { q: 'How does inserting values into a Binary Search Tree mirror the pivot partition of Quicksort?', h: 'Compare what happens to `< pivot` and `> pivot` when input is already sorted.' },
  ],
};

/** Expand a section's per-topic `think` map into 3 rich Conceptual Question cards per topic. */
export function buildSectionThink(
  sectionCode: string,
  topics: { code: string; title: string }[],
  primary: Record<string, string>,
): Record<string, ThinkGroup> {
  const followups = SECTION_FOLLOWUPS[sectionCode] ?? [
    { q: 'How does this concept connect hardware limits to software abstraction?', h: 'Trace one layer down toward memory, CPU or physics.' },
    { q: 'What trade-off does this design accept in order to win its main benefit?', h: 'Ask what gets slower, larger, riskier or harder to maintain.' },
  ];
  return Object.fromEntries(
    topics.map((t) => {
      const q1 = primary[t.code];
      if (!q1) throw new Error(`${sectionCode}: no think question for ${t.code}`);
      const h1 = TOPIC_HINTS[t.code] ?? 'Connect this idea to first principles and test an extreme case.';
      const slug = t.code.toLowerCase().replace(/\./g, '-');
      const items: ConceptualItem[] = [
        { label: 'Question 1', text: q1, hint: h1 },
        { label: 'Question 2', text: followups[0].q, hint: followups[0].h },
        { label: 'Question 3', text: followups[1].q, hint: followups[1].h },
      ];
      return [slug, { title: `${t.code} · ${t.title}`, items }];
    }),
  );
}

/** Conceptual cards for the textbook cover page. */
export const COVER_THINK: Record<string, ThinkGroup> = {
  cover: {
    title: 'First Principles of Computer Science',
    items: [
      {
        label: 'Question 1',
        text: 'How is every photo, song, SQL table and neural network ultimately built out of just two voltage states?',
        hint: 'Follow the abstraction ladder: transistors → logic gates → binary encodings → data structures → algorithms.',
      },
      {
        label: 'Question 2',
        text: 'Where do the laws of physics—such as the speed of light and thermal energy—show up inside software engineering?',
        hint: 'Look at CPU caches, edge computing latency, optical fibre and the electricity consumed by AI clusters.',
      },
      {
        label: 'Question 3',
        text: 'When you design a system, what trade-off matters most: speed, memory, reliability, fairness or simplicity?',
        hint: 'No single architecture wins every criterion—evaluate each choice against the real-world scenario.',
      },
    ],
  },
};

/** Conceptual cards for the Glossary page. */
export const GLOSSARY_THINK: Record<string, ThinkGroup> = {
  glossary: {
    title: 'Using Scientific Vocabulary',
    items: [
      {
        label: 'Question 1',
        text: 'Why do command terms like Describe, Explain and Evaluate change how far an exam answer must go?',
        hint: 'Describe states features; Explain gives cause-and-effect ("because / so"); Evaluate weighs both sides and ends with a judgement.',
      },
      {
        label: 'Question 2',
        text: 'Pick any two terms in the glossary from different units (e.g. Cache and Index, or Stack and Recursion). How are they the same idea?',
        hint: 'Look for repeated patterns like trading extra memory for faster lookup, or LIFO state tracking.',
      },
      {
        label: 'Question 3',
        text: 'Can you explain a concept such as Normalization or Polymorphism without using the jargon word itself?',
        hint: 'Explaining from first principles in plain words reveals whether you truly understand the mechanism.',
      },
    ],
  },
};

/** Conceptual cards for each unit opener page (A1–B4) and the Monster page. */
export const UNIT_THINK: Record<string, ThinkGroup> = Object.fromEntries(
  UNITS.map((u) => {
    const firstSec = u.sections[0]?.code ?? '';
    const f = SECTION_FOLLOWUPS[firstSec] ?? [
      { q: 'Which topic in this unit depends most strongly on physical hardware or mathematical limits?', h: 'Connect the syllabus idea back to time, space, energy or probability.' },
      { q: 'How does this unit link to the other theme of the IB Computer Science syllabus?', h: 'Scan the linking questions at the bottom of the unit opener.' },
    ];
    return [
      u.code,
      {
        title: `${u.code} · ${u.title}`,
        items: [
          {
            label: 'Question 1',
            text: u.question,
            hint: `Start from first principles: identify the core problem ${u.code} solves before memorizing any terminology.`,
          },
          { label: 'Question 2', text: f[0].q, hint: f[0].h },
          { label: 'Question 3', text: f[1].q, hint: f[1].h },
        ],
      },
    ];
  }),
);

/** Conceptual cards keyed by section code (used by Computer Science Monster). */
export const SECTION_THINK: Record<string, ThinkGroup> = Object.fromEntries(
  SECTIONS.map((s) => {
    const f = SECTION_FOLLOWUPS[s.code];
    const firstTopic = s.topics[0];
    const q3 = firstTopic ? TOPIC_HINTS[firstTopic.code] : 'Check boundary cases and assumptions.';
    return [
      s.code,
      {
        title: `${s.code} · ${s.title}`,
        items: [
          { label: 'Question 1', text: f[0].q, hint: f[0].h },
          { label: 'Question 2', text: f[1].q, hint: f[1].h },
          {
            label: 'Question 3',
            text: `Before clicking Markscheme on ${s.code.startsWith('A') ? 'an' : 'a'} ${s.code} problem, what hidden assumption or edge case could trap you?`,
            hint: q3,
          },
        ],
      },
    ];
  }),
);
