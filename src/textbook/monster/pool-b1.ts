import { codeBlock, mcq, pick, q, randInt, type MonsterTemplate } from './types';

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (x !== y) {
    if (x > y) x -= y;
    else y -= x;
  }
  return x;
}

function uniqueInts(correct: number, deltas: number[]): [string, string, string] {
  const out: string[] = [];
  for (const d of deltas) {
    const val = correct + d;
    if (val !== correct && !out.includes(String(val))) out.push(String(val));
    if (out.length === 3) break;
  }
  let fallback = 1;
  while (out.length < 3) {
    const val = correct + fallback;
    if (val !== correct && !out.includes(String(val))) out.push(String(val));
    fallback++;
  }
  return [out[0], out[1], out[2]];
}

export const POOL_B1: MonsterTemplate[] = [
  // === EASY (4) ===
  q('b1-1-01', 'B1.1', 'B1.1.1', 'SL', 'easy', 1, ['specification', 'problem'], (rng) => {
    const cases = [
      {
        sentence: 'Students cannot see which lab benches are available and frequently double-book them.',
        correct: 'Problem statement',
        wrong: ['Input', 'Output', 'Evaluation criteria'] as [string, string, string],
        why: 'It describes the current real-world issue that the solution needs to address.',
      },
      {
        sentence: 'The user enters a passenger name, departure station, and travel date.',
        correct: 'Input',
        wrong: ['Output', 'Constraints', 'Problem statement'] as [string, string, string],
        why: 'These are the data items supplied into the system.',
      },
      {
        sentence: 'A printed receipt showing seat number, gate, and total fare.',
        correct: 'Output',
        wrong: ['Input', 'Evaluation criteria', 'Constraints'] as [string, string, string],
        why: 'It specifies what the system produces and presents to the user.',
      },
      {
        sentence: 'The app must run offline on tablets with at most 2 GB of RAM and allow bookings up to 14 days ahead.',
        correct: 'Constraints',
        wrong: ['Evaluation criteria', 'Output', 'Problem statement'] as [string, string, string],
        why: 'Constraints are rules or limits that restrict valid solutions.',
      },
      {
        sentence: 'Zero double bookings occur over a 30-day trial and 95% of bookings finish in under 20 seconds.',
        correct: 'Evaluation criteria',
        wrong: ['Constraints', 'Input', 'Problem statement'] as [string, string, string],
        why: 'Measurable thresholds used to judge whether the finished system succeeded are evaluation criteria.',
      },
    ];
    const c = pick(rng, cases);
    return mcq(
      rng,
      `<p>In a five-part problem specification, which component does this sentence belong to?</p><blockquote>"${c.sentence}"</blockquote>`,
      c.correct,
      c.wrong,
      [c.correct, c.why],
    );
  }),

  q('b1-1-02', 'B1.1', 'B1.1.2', 'SL', 'easy', 1, ['pillars', 'ct'], (rng) => {
    const items = [
      {
        scenario: 'Replacing street-by-street city geography with coloured straight lines and evenly spaced station dots on a metro map.',
        correct: 'Abstraction',
        wrong: ['Decomposition', 'Pattern recognition', 'Algorithmic thinking'] as [string, string, string],
        why: 'Removing irrelevant physical detail while keeping essential connectivity is abstraction.',
      },
      {
        scenario: 'Splitting a school concert organiser into four separate tasks: ticketing, sound setup, seating plan, and programme printing.',
        correct: 'Decomposition',
        wrong: ['Abstraction', 'Pattern recognition', 'Algorithmic thinking'] as [string, string, string],
        why: 'Breaking a large complex task into smaller, independent subproblems is decomposition.',
      },
      {
        scenario: 'Noticing that every week, login failures spike sharply right after the Monday morning password-reset email goes out.',
        correct: 'Pattern recognition',
        wrong: ['Decomposition', 'Abstraction', 'Algorithmic thinking'] as [string, string, string],
        why: 'Identifying recurring trends or similarities in data is pattern recognition.',
      },
      {
        scenario: 'Writing an ordered, unambiguous sequence of steps that decides whether a parcel gets standard or express shipping.',
        correct: 'Algorithmic thinking',
        wrong: ['Abstraction', 'Decomposition', 'Pattern recognition'] as [string, string, string],
        why: 'Producing step-by-step instructions that always yield the intended result is algorithmic thinking.',
      },
    ];
    const item = pick(rng, items);
    return mcq(
      rng,
      `<p>Which computational thinking approach is best illustrated by the scenario below?</p><p>${item.scenario}</p>`,
      item.correct,
      item.wrong,
      [item.correct, item.why],
    );
  }),

  q('b1-1-03', 'B1.1', 'B1.1.3', 'SL', 'easy', 1, ['abstraction', 'modelling'], (rng) => {
    const domains = [
      {
        system: 'a city bus arrival estimator',
        keep: 'current GPS coordinates, route stops, and traffic speed',
        remove: 'the fabric pattern of the passenger seats',
        distractors: [
          'the distance between consecutive stops',
          'the average dwell time at each bus stop',
          'the bus route identifier',
        ] as [string, string, string],
      },
      {
        system: 'a library book-lending database',
        keep: 'ISBN, title, borrower ID, and due date',
        remove: 'the smell and paper texture of the cover',
        distractors: [
          'whether the book is currently on loan',
          'the borrower contact email address',
          'the unique copy barcode number',
        ] as [string, string, string],
      },
      {
        system: 'a drone parcel-delivery route planner',
        keep: 'battery capacity, no-fly zones, wind speed, and drop coordinates',
        remove: 'the font used on the customer thank-you sticker',
        distractors: [
          'the weight of the parcel',
          'the maximum flight altitude limit',
          'the GPS coordinates of the depot',
        ] as [string, string, string],
      },
      {
        system: 'an emergency room triage queue',
        keep: 'severity level, arrival timestamp, and vital signs',
        remove: 'the colour of the patient’s shoes',
        distractors: [
          'the patient’s heart rate and oxygen saturation',
          'the time the patient checked in',
          'whether the injury is life-threatening',
        ] as [string, string, string],
      },
    ];
    const d = pick(rng, domains);
    return mcq(
      rng,
      `<p>When applying <strong>abstraction</strong> to design ${d.system} (which keeps ${d.keep}), which detail should be <strong>omitted</strong>?</p>`,
      d.remove,
      d.distractors,
      [`Omit: ${d.remove}.`, 'It has no effect on the core computation or decision the system must make.'],
    );
  }),

  q('b1-1-04', 'B1.1', 'B1.1.4', 'SL', 'easy', 2, ['flowchart', 'trace'], (rng, lang) => {
    const a = randInt(rng, 3, 12);
    const b = randInt(rng, 2, 7);
    const c = randInt(rng, 1, 9);
    const x1 = a + b;
    const x2 = x1 * 2 - c;
    const code =
      lang === 'python'
        ? `x = ${a}\ny = ${b}\nx = x + y\nz = x * 2 - ${c}\nprint(z)`
        : `int x = ${a};\nint y = ${b};\nx = x + y;\nint z = x * 2 - ${c};\nSystem.out.println(z);`;
    return {
      kind: 'short',
      prompt: `<p>Trace the flowchart steps below (shown as equivalent ${lang === 'python' ? 'Python' : 'Java'}) and state the exact output value.</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 17',
      accepted: [String(x2)],
      numeric: { value: x2, tolerance: 0 },
      markscheme: [
        `x starts as ${a}, y as ${b}.`,
        `x = ${a} + ${b} = ${x1}.`,
        `z = ${x1} × 2 − ${c} = ${x2}.`,
      ],
    };
  }),

  // === MEDIUM (4) ===
  q('b1-1-05', 'B1.1', 'B1.1.1', 'SL', 'medium', 5, ['specification', 'structured'], (rng) => {
    const scenarios = [
      {
        name: 'a school music practice-room booking app',
        inputs: 'student ID, room number, date, time slot',
        outputs: 'booking confirmation or list of alternative free slots',
        constraints: 'max 1 hour per session, school opening hours only, mobile-friendly',
      },
      {
        name: 'a community tool-library lending system',
        inputs: 'member ID, tool barcode, borrow date, expected return date',
        outputs: 'loan receipt, overdue reminder, or unavailable notice',
        constraints: 'maximum 3 active loans per member, safety-certified tools restricted to trained adults',
      },
      {
        name: 'a school canteen pre-order system',
        inputs: 'student ID, menu item selections, allergy flags, pickup break time',
        outputs: 'order confirmation number, total cost, kitchen prep ticket',
        constraints: 'orders close 30 minutes before break, allergy filter enforced, cashless balance check',
      },
    ];
    const s = pick(rng, scenarios);
    return {
      kind: 'structured',
      prompt: `<p>Construct a complete <strong>five-part problem specification</strong> for ${s.name}.</p>`,
      rubric: [
        {
          point: 'Problem statement clearly states the current pain point and goal.',
          keywords: ['problem', 'statement', 'cannot', 'double', 'track', 'need', 'manage', 'goal'],
        },
        {
          point: `Inputs identified (e.g. ${s.inputs}).`,
          keywords: ['input', 'id', 'date', 'time', 'room', 'item', 'tool', 'select', 'enter'],
        },
        {
          point: `Outputs identified (e.g. ${s.outputs}).`,
          keywords: ['output', 'confirm', 'receipt', 'message', 'list', 'ticket', 'notice', 'display'],
        },
        {
          point: `Constraints stated (e.g. ${s.constraints}).`,
          keywords: ['constraint', 'limit', 'max', 'only', 'hour', 'minute', 'before', 'must', 'restrict'],
        },
        {
          point: 'Measurable evaluation criteria included (e.g. time threshold, error rate, user trial).',
          keywords: ['criteria', 'evaluat', 'second', 'zero', 'percent', '%', 'test', 'survey', 'month', 'error'],
        },
      ],
    };
  }),

  q('b1-1-06', 'B1.1', 'B1.1.2', 'SL', 'medium', 2, ['abstraction', 'decomposition'], (rng) => {
    const tasks = [
      {
        system: 'a weather-forecasting simulation',
        decomp: 'separating the model into data ingestion, atmosphere solver, visualisation, and alert modules',
        abstr: 'representing a city block as a single grid cell with average temperature and wind vector',
      },
      {
        system: 'a multiplayer chess platform',
        decomp: 'dividing development into move validation, matchmaking, clock timer, and chat interface',
        abstr: 'storing the board as an 8×8 grid of piece codes without modelling the wooden grain of the pieces',
      },
      {
        system: 'a hospital appointment system',
        decomp: 'breaking the system into patient registration, doctor timetable, billing, and SMS reminders',
        abstr: 'modelling each appointment solely by start time, duration, room ID, and clinician ID',
      },
    ];
    const t = pick(rng, tasks);
    const askDecomp = rng() < 0.5;
    return mcq(
      rng,
      `<p>For ${t.system}, which action is an example of <strong>${askDecomp ? 'decomposition' : 'abstraction'}</strong>?</p>`,
      askDecomp ? t.decomp : t.abstr,
      [
        askDecomp ? t.abstr : t.decomp,
        'Measuring execution time after deployment to verify response latency',
        'Compiling the finished source code into native machine instructions',
      ],
      [
        askDecomp
          ? 'Decomposition breaks the system into smaller functional subproblems.'
          : 'Abstraction hides non-essential physical detail and keeps only relevant attributes.',
        `Correct: ${askDecomp ? t.decomp : t.abstr}.`,
      ],
    );
  }),

  q('b1-1-07', 'B1.1', 'B1.1.4', 'SL', 'medium', 2, ['flowchart', 'selection', 'trace'], (rng, lang) => {
    const score = randInt(rng, 35, 95);
    const pass = randInt(rng, 45, 60);
    const high = pass + randInt(rng, 20, 30);
    const bonus = randInt(rng, 3, 8);
    let out: number;
    if (score >= high) out = score + bonus;
    else if (score >= pass) out = score;
    else out = Math.max(0, score - bonus);

    const code =
      lang === 'python'
        ? `score = ${score}\nif score >= ${high}:\n    score = score + ${bonus}\nelif score >= ${pass}:\n    score = score\nelse:\n    score = score - ${bonus}\nif score < 0:\n    score = 0\nprint(score)`
        : `int score = ${score};\nif (score >= ${high}) {\n    score = score + ${bonus};\n} else if (score >= ${pass}) {\n    score = score;\n} else {\n    score = score - ${bonus};\n}\nif (score < 0) {\n    score = 0;\n}\nSystem.out.println(score);`;
    return {
      kind: 'short',
      prompt: `<p>Trace this decision flowchart (written in ${lang === 'python' ? 'Python' : 'Java'}). What integer is output?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 72',
      accepted: [String(out)],
      numeric: { value: out, tolerance: 0 },
      markscheme: [
        `Initial score = ${score}.`,
        score >= high
          ? `${score} >= ${high}, so add ${bonus} -> ${out}.`
          : score >= pass
            ? `${score} >= ${pass} (and < ${high}), so unchanged -> ${out}.`
            : `${score} < ${pass}, so subtract ${bonus} (clamped at 0) -> ${out}.`,
      ],
    };
  }),

  q('b1-1-08', 'B1.1', 'B1.1.4', 'SL', 'medium', 3, ['flowchart', 'loop', 'trace'], (rng, lang) => {
    const start = randInt(rng, 18, 120);
    const divisor = pick(rng, [2, 3]);
    let x = start;
    let count = 0;
    const steps: string[] = [];
    while (x > 1) {
      x = Math.floor(x / divisor);
      count++;
      steps.push(`x = ${x}, count = ${count}`);
    }
    const code =
      lang === 'python'
        ? `x = ${start}\ncount = 0\nwhile x > 1:\n    x = x // ${divisor}\n    count = count + 1\nprint(count)`
        : `int x = ${start};\nint count = 0;\nwhile (x > 1) {\n    x = x / ${divisor};\n    count = count + 1;\n}\nSystem.out.println(count);`;
    return {
      kind: 'short',
      prompt: `<p>A flowchart loop divides <code>x</code> by ${divisor} (discarding remainder) until <code>x &lt;= 1</code>. What value of <code>count</code> is output?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 5',
      accepted: [String(count)],
      numeric: { value: count, tolerance: 0 },
      markscheme: [`Start: x = ${start}, count = 0`, ...steps, `Loop terminates with count = ${count}.`],
    };
  }),

  // === HARD (4) ===
  q('b1-1-09', 'B1.1', 'B1.1.1', 'SL', 'hard', 2, ['specification', 'evaluation'], (rng) => {
    const systems = [
      {
        ctx: 'an exam timetable generator',
        good: 'Generates a clash-free timetable for 600 students and 40 rooms in under 15 seconds.',
        bad: [
          'The timetable should look nice and feel intuitive to teachers.',
          'The program works quickly and reliably on modern computers.',
          'Users are satisfied with how clean the software design is.',
        ] as [string, string, string],
      },
      {
        ctx: 'a campus bus-tracking app',
        good: 'Predicted arrival time is within ±60 seconds of actual arrival for at least 90% of journeys.',
        bad: [
          'Bus times should be as accurate as possible most of the time.',
          'The map interface must be attractive and easy to use.',
          'Students find the app helpful during busy mornings.',
        ] as [string, string, string],
      },
      {
        ctx: 'a spam email filter',
        good: 'Detects at least 97% of spam messages while flagging fewer than 0.5% of legitimate emails.',
        bad: [
          'Filters out bad emails without annoying users too much.',
          'Uses smart algorithms to stay ahead of spammers.',
          'Runs fast enough that users do not notice any delay.',
        ] as [string, string, string],
      },
    ];
    const s = pick(rng, systems);
    return mcq(
      rng,
      `<p>Which of the following is a <strong>measurable, testable</strong> evaluation criterion for ${s.ctx}?</p>`,
      s.good,
      s.bad,
      [
        `Correct: "${s.good}"`,
        'Valid evaluation criteria specify quantitative thresholds that can be objectively verified during testing.',
      ],
    );
  }),

  q('b1-1-10', 'B1.1', 'B1.1.2', 'SL', 'hard', 4, ['decomposition', 'abstraction', 'structured'], (rng) => {
    const events = [
      'a school sports day with 12 track-and-field events and 4 house teams',
      'an automated greenhouse monitoring soil moisture, temperature, and shade blinds',
      'a city recycling-sorting robot separating glass, plastic, and aluminium on a conveyor belt',
      'a weekend science fair managing 50 project booths, judges, and award scoring',
    ];
    const ev = pick(rng, events);
    return {
      kind: 'structured',
      prompt: `<p>Describe how <strong>decomposition</strong> and <strong>abstraction</strong> would each be applied to design a software system for ${ev}.</p>`,
      rubric: [
        {
          point: 'Decomposition: splits the problem into 3+ concrete, manageable subproblems.',
          keywords: ['decomp', 'split', 'break', 'sub', 'module', 'schedule', 'sensor', 'score', 'sort', 'judge', 'timer'],
        },
        {
          point: 'Explains the benefit of decomposition (parallel work, independent testing, or reuse).',
          keywords: ['separat', 'parallel', 'team', 'person', 'test', 'easier', 'reuse', 'independent', 'manage'],
        },
        {
          point: 'Abstraction: specifies essential data/model kept in the representation.',
          keywords: ['abstract', 'model', 'grid', 'table', 'keep', 'essential', 'only', 'represent', 'time', 'value', 'id'],
        },
        {
          point: 'Abstraction: names specific irrelevant real-world detail(s) intentionally omitted.',
          keywords: ['omit', 'ignore', 'leave out', 'remove', 'without', 'colour', 'color', 'brand', 'texture', 'shirt', 'label', 'irrelevant'],
        },
      ],
    };
  }),

  q('b1-1-11', 'B1.1', 'B1.1.3', 'SL', 'hard', 3, ['pattern-recognition', 'sequence'], (rng) => {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, 1, 6);
    const c = randInt(rng, 0, 5);
    const useQuad = rng() < 0.5;
    const f = (n: number) => (useQuad ? a * n * n + b * n + c : a * n + b);
    const terms = [1, 2, 3, 4, 5].map(f);
    const targetN = useQuad ? 6 : randInt(rng, 8, 12);
    const ans = f(targetN);
    return {
      kind: 'short',
      prompt: `<p>A pattern-recognition module records the following values for step <code>n = 1, 2, 3, 4, 5</code>:</p><p><strong>${terms.join(', ')}</strong></p><p>Assuming the simplest polynomial pattern continues, what value occurs at <code>n = ${targetN}</code>?</p>`,
      placeholder: `value at n=${targetN}`,
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: useQuad
        ? [
            `First differences: ${terms[1] - terms[0]}, ${terms[2] - terms[1]}, ${terms[3] - terms[2]}, ${terms[4] - terms[3]}.`,
            `Second difference is constant: ${2 * a}, giving formula ${a}n² + ${b}n + ${c}.`,
            `At n = ${targetN}: ${ans}.`,
          ]
        : [
            `Constant first difference of ${a}, giving formula ${a}n + ${b}.`,
            `At n = ${targetN}: ${a} × ${targetN} + ${b} = ${ans}.`,
          ],
    };
  }),

  q('b1-1-12', 'B1.1', 'B1.1.4', 'SL', 'hard', 3, ['flowchart', 'trace', 'filter'], (rng, lang) => {
    const len = randInt(rng, 6, 8);
    const arr: number[] = Array.from({ length: len }, () => randInt(rng, 1, 15));
    const mod = pick(rng, [2, 3]);
    const wantRem = randInt(rng, 0, mod - 1);
    let total = 0;
    let hits = 0;
    for (const v of arr) {
      if (v % mod === wantRem) {
        total += v;
        hits++;
      }
    }
    const code =
      lang === 'python'
        ? `nums = [${arr.join(', ')}]\ntotal = 0\nfor v in nums:\n    if v % ${mod} == ${wantRem}:\n        total = total + v\nprint(total)`
        : `int[] nums = {${arr.join(', ')}};\nint total = 0;\nfor (int v : nums) {\n    if (v % ${mod} == ${wantRem}) {\n        total = total + v;\n    }\n}\nSystem.out.println(total);`;
    return {
      kind: 'short',
      prompt: `<p>Trace the filtering accumulator below (${lang === 'python' ? 'Python' : 'Java'}). What exact number is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 24',
      accepted: [String(total)],
      numeric: { value: total, tolerance: 0 },
      markscheme: [
        `Values where v % ${mod} == ${wantRem}: ${arr.filter((v) => v % mod === wantRem).join(', ') || '(none)'} (${hits} match${hits === 1 ? '' : 'es'}).`,
        `Sum = ${total}.`,
      ],
    };
  }),

  // === BRUTAL (4) ===
  q('b1-1-13', 'B1.1', 'B1.1.1', 'SL', 'brutal', 6, ['specification', 'critique', 'structured'], (rng) => {
    const brief = pick(rng, [
      '"Build an app so students get lunch faster. It should know everything about queues, never crash, be super cheap, support 100% offline use AND live real-time kitchen wait times."',
      '"Create a smart parking system for our school. Drivers should always find a space instantly, no hardware sensors may be installed, and the app must tell everyone the exact empty bay number in real time."',
      '"Make a study-planner website that boosts everyone’s exam grades. It must automatically sync with every teacher’s private notes without needing any teacher logins, and guarantee an A for every student."',
    ]);
    return {
      kind: 'structured',
      prompt: `<p>A client sends this vague brief:</p><blockquote>${brief}</blockquote><p>Critique the brief by identifying <strong>(a)</strong> a missing input/output detail, <strong>(b)</strong> an internal contradiction or infeasible constraint, and <strong>(c)</strong> two rewritten, measurable evaluation criteria.</p>`,
      rubric: [
        {
          point: 'Identifies concrete missing input or output specifications.',
          keywords: ['input', 'output', 'missing', 'unspecified', 'format', 'data', 'enter', 'display', 'return'],
        },
        {
          point: 'Identifies the contradiction / infeasibility between requirements.',
          keywords: ['contradict', 'conflict', 'impossible', 'infeasible', 'offline', 'real-time', 'sensor', 'private', 'cannot'],
        },
        {
          point: 'Explains how to resolve or tighten the conflicting constraint.',
          keywords: ['resolve', 'clarify', 'instead', 'cache', 'camera', 'manual', 'scope', 'option', 'sync'],
        },
        {
          point: 'Provides first measurable, testable evaluation criterion (with a number/threshold).',
          keywords: ['second', 'minute', 'percent', '%', 'zero', 'under', 'less than', 'at least', 'within'],
        },
        {
          point: 'Provides second distinct measurable criterion covering reliability/accuracy/usability.',
          keywords: ['error', 'crash', 'uptime', 'accuracy', 'test', 'trial', 'user', 'week', 'month'],
        },
        {
          point: 'Uses objective, non-subjective wording (avoids "nice", "fast", "super").',
          keywords: ['measure', 'objective', 'quant', 'verify', 'testable', 'target', 'threshold', 'rate'],
        },
      ],
    };
  }),

  q('b1-1-14', 'B1.1', 'B1.1.3', 'SL', 'brutal', 2, ['decomposition', 'dependencies'], (rng) => {
    const sets = [
      {
        ctx: 'a photo-sharing pipeline',
        blocker: 'Defining the shared image-metadata schema and API contract',
        why: 'Upload, compression, search indexing, and gallery rendering all exchange metadata; locking the schema first prevents incompatible rework.',
        wrong: [
          'Choosing the dark-mode accent colour for the footer',
          'Writing the press release for the app launch',
          'Translating the help FAQ into three languages',
        ] as [string, string, string],
      },
      {
        ctx: 'a multiplayer turn-based game',
        blocker: 'Finalising the authoritative game-state representation and move protocol',
        why: 'Both the client UI, AI bot, and replay recorder depend on the exact state transitions and message format.',
        wrong: [
          'Designing promotional stickers for early testers',
          'Choosing background music for the victory screen',
          'Setting up the mailing list signup form',
        ] as [string, string, string],
      },
    ];
    const s = pick(rng, sets);
    return mcq(
      rng,
      `<p>A team decomposes ${s.ctx} into four modules to be developed in parallel. Which prerequisite step <strong>must</strong> be completed first to avoid blocking integration?</p>`,
      s.blocker,
      s.wrong,
      [s.blocker, s.why],
    );
  }),

  q('b1-1-15', 'B1.1', 'B1.1.4', 'SL', 'brutal', 4, ['flowchart', 'euclid', 'trace'], (rng, lang) => {
    const base = pick(rng, [2, 3, 4, 5, 6]);
    const m1 = pick(rng, [3, 4, 5, 7]);
    const m2 = pick(rng, [5, 6, 8, 9, 11]);
    const aInit = base * m1;
    const bInit = base * m2;
    let a = aInit;
    let b = bInit;
    let steps = 0;
    while (a !== b) {
      if (a > b) a -= b;
      else b -= a;
      steps++;
    }
    const askSteps = rng() < 0.5;
    const ans = askSteps ? steps : a;
    const code =
      lang === 'python'
        ? `a = ${aInit}\nb = ${bInit}\nsteps = 0\nwhile a != b:\n    if a > b:\n        a = a - b\n    else:\n        b = b - a\n    steps = steps + 1\nprint(${askSteps ? 'steps' : 'a'})`
        : `int a = ${aInit};\nint b = ${bInit};\nint steps = 0;\nwhile (a != b) {\n    if (a > b) a = a - b;\n    else b = b - a;\n    steps = steps + 1;\n}\nSystem.out.println(${askSteps ? 'steps' : 'a'});`;
    return {
      kind: 'short',
      prompt: `<p>Trace this Euclidean subtraction flowchart (${lang === 'python' ? 'Python' : 'Java'}). What exact integer is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 6',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `gcd(${aInit}, ${bInit}) = ${gcd(aInit, bInit)}.`,
        `The loop performs ${steps} subtraction${steps === 1 ? '' : 's'} until a == b == ${a}.`,
        `Printed value: ${ans}.`,
      ],
    };
  }),

  q('b1-1-16', 'B1.1', 'B1.1.4', 'SL', 'brutal', 4, ['flowchart', 'trace', 'array'], (rng, lang) => {
    const arr = Array.from({ length: 7 }, () => randInt(rng, 2, 30));
    let best = -Infinity;
    let changes = 0;
    for (const v of arr) {
      if (v > best) {
        best = v;
        changes++;
      }
    }
    // Note: if starting best = arr[0] and iterating from index 1
    let best1 = arr[0];
    let second = -1;
    for (let i = 1; i < arr.length; i++) {
      if (arr[i] > best1) {
        second = best1;
        best1 = arr[i];
      } else if (arr[i] > second && arr[i] !== best1) {
        second = arr[i];
      }
    }
    const modeChanges = rng() < 0.5;
    const ans = modeChanges ? changes : second;
    const code = modeChanges
      ? lang === 'python'
        ? `data = [${arr.join(', ')}]\nbest = -1\nupdates = 0\nfor v in data:\n    if v > best:\n        best = v\n        updates = updates + 1\nprint(updates)`
        : `int[] data = {${arr.join(', ')}};\nint best = -1;\nint updates = 0;\nfor (int v : data) {\n    if (v > best) {\n        best = v;\n        updates = updates + 1;\n    }\n}\nSystem.out.println(updates);`
      : lang === 'python'
        ? `data = [${arr.join(', ')}]\nbest = data[0]\nsecond = -1\nfor i in range(1, len(data)):\n    if data[i] > best:\n        second = best\n        best = data[i]\n    elif data[i] > second and data[i] != best:\n        second = data[i]\nprint(second)`
        : `int[] data = {${arr.join(', ')}};\nint best = data[0];\nint second = -1;\nfor (int i = 1; i < data.length; i++) {\n    if (data[i] > best) {\n        second = best;\n        best = data[i];\n    } else if (data[i] > second && data[i] != best) {\n        second = data[i];\n    }\n}\nSystem.out.println(second);`;
    return {
      kind: 'short',
      prompt: `<p>Trace this algorithm carefully (${lang === 'python' ? 'Python' : 'Java'}) and state the printed integer.</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 4',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: modeChanges
        ? [`Counts how many times a new strict maximum is encountered starting from best = -1.`, `Final updates = ${changes}.`]
        : [`Tracks largest (best = ${best1}) and largest distinct value below it.`, `Final second = ${second}.`],
    };
  }),

  // === NIGHTMARE (4) ===
  q('b1-1-17', 'B1.1', 'B1.1.2', 'SL', 'nightmare', 6, ['abstraction', 'tradeoffs', 'structured'], (rng) => {
    const cases = [
      {
        ctx: 'an autonomous braking controller in passenger cars',
        over: 'treating wet ice and dry asphalt with a single constant friction coefficient',
        under: 'streaming raw uncompressed molecular tyre-rubber simulations into the braking loop',
      },
      {
        ctx: 'a regional flood-warning evacuation model',
        over: 'representing an entire river valley as one flat average elevation value',
        under: 'modelling the exact shape of every garden pebble and fence post across 500 km²',
      },
    ];
    const c = pick(rng, cases);
    return {
      kind: 'structured',
      prompt: `<p>Evaluate the risks of <strong>over-abstraction</strong> (${c.over}) versus <strong>under-abstraction</strong> (${c.under}) for ${c.ctx}, and propose a balanced decomposition into three modules.</p>`,
      rubric: [
        {
          point: 'Identifies concrete failure/safety risk of over-abstraction (loses critical variation).',
          keywords: ['over', 'miss', 'danger', 'inaccurate', 'fail', 'wrong', 'brake', 'flood', 'edge', 'loss', 'ignore'],
        },
        {
          point: 'Identifies concrete cost/latency risk of under-abstraction (compute/memory/deadline failure).',
          keywords: ['under', 'slow', 'memory', 'latency', 'complex', 'real-time', 'expensive', 'timeout', 'overwhelm'],
        },
        {
          point: 'Explains the goal of finding the right level of abstraction (keep causally relevant factors only).',
          keywords: ['balance', 'relevant', 'essential', 'enough', 'threshold', 'trade-off', 'tradeoff', 'accurate'],
        },
        {
          point: 'Names 3 coherent decomposed modules with clear responsibilities.',
          keywords: ['module', 'sensor', 'input', 'model', 'predict', 'decision', 'alert', 'control', 'output'],
        },
        {
          point: 'Specifies a clear data interface / contract passing between modules.',
          keywords: ['interface', 'pass', 'output', 'format', 'parameter', 'contract', 'between', 'value', 'struct'],
        },
        {
          point: 'Links verification/testing back to real-world edge cases.',
          keywords: ['test', 'edge', 'boundary', 'validat', 'scenario', 'verify', 'extreme', 'real'],
        },
      ],
    };
  }),

  q('b1-1-18', 'B1.1', 'B1.1.3', 'SL', 'nightmare', 2, ['algorithmic-thinking', 'greedy', 'counterexample'], (rng) => {
    const sets = [
      { coins: [1, 3, 4], target: 6 },
      { coins: [1, 4, 5], target: 8 },
      { coins: [1, 6, 9], target: 12 },
      { coins: [1, 5, 7], target: 10 },
    ];
    const s = pick(rng, sets);
    // Greedy count
    let rem = s.target;
    const greedyPick: number[] = [];
    for (const c of [...s.coins].sort((a, b) => b - a)) {
      while (rem >= c) {
        rem -= c;
        greedyPick.push(c);
      }
    }
    const greedyCount = greedyPick.length;
    // Optimal DP count
    const dp = Array(s.target + 1).fill(Infinity);
    dp[0] = 0;
    for (let x = 1; x <= s.target; x++) {
      for (const c of s.coins) {
        if (x - c >= 0 && dp[x - c] + 1 < dp[x]) dp[x] = dp[x - c] + 1;
      }
    }
    const optCount = dp[s.target];
    const correct = `Greedy uses ${greedyCount} coins (${greedyPick.join('+')}), but optimal uses ${optCount} coins.`;
    return mcq(
      rng,
      `<p>A student assumes the greedy pattern ("always take the largest coin that fits") is optimal for coin denominations <code>{${s.coins.join(', ')}}</code>. What happens for target amount <strong>${s.target}</strong>?</p>`,
      correct,
      [
        `Greedy and optimal both use ${optCount} coins.`,
        `Greedy fails to reach ${s.target} because there is no 1-unit coin.`,
        `Greedy uses ${optCount} coins, while dynamic programming uses ${greedyCount} coins.`,
      ],
      [
        `Greedy picks ${greedyPick.join(' + ')} = ${s.target} (${greedyCount} coins).`,
        `An optimal solution uses only ${optCount} coins (e.g. ${s.coins[1]} + ${s.target - s.coins[1]}).`,
        'Pattern shortcuts must always be checked for counterexamples before assuming correctness.',
      ],
    );
  }),

  q('b1-1-19', 'B1.1', 'B1.1.4', 'SL', 'nightmare', 4, ['flowchart', 'state-machine', 'trace'], (rng, lang) => {
    const events = Array.from({ length: 8 }, () => pick(rng, [1, 2, -1, 0]));
    const initState = randInt(rng, 1, 4);
    let s = initState;
    let lock = false;
    const trace: string[] = [];
    for (const e of events) {
      if (lock) {
        if (e === 0) lock = false;
      } else if (e > 0) {
        s += e;
        if (s >= 8) {
          s = 8;
          lock = true;
        }
      } else if (e < 0) {
        s -= 2;
        if (s < 0) s = 0;
      }
      trace.push(`e=${e} -> state=${s}, locked=${lock}`);
    }
    const finalCode =
      lang === 'python'
        ? `events = [${events.join(', ')}]\nstate = ${initState}\nlocked = False\nfor e in events:\n    if locked:\n        if e == 0:\n            locked = False\n        continue\n    if e > 0:\n        state += e\n        if state >= 8:\n            state = 8\n            locked = True\n    elif e < 0:\n        state -= 2\n        if state < 0:\n            state = 0\nprint(state)`
        : `int[] events = {${events.join(', ')}};\nint state = ${initState};\nboolean locked = false;\nfor (int e : events) {\n    if (locked) {\n        if (e == 0) locked = false;\n        continue;\n    }\n    if (e > 0) {\n        state += e;\n        if (state >= 8) {\n            state = 8;\n            locked = true;\n        }\n    } else if (e < 0) {\n        state -= 2;\n        if (state < 0) state = 0;\n    }\n}\nSystem.out.println(state);`;
    return {
      kind: 'short',
      prompt: `<p>Trace this state-machine flowchart with lock/unlock flag (${lang === 'python' ? 'Python' : 'Java'}). What final value of <code>state</code> is printed?</p>${codeBlock(finalCode, lang)}`,
      placeholder: 'e.g. 5',
      accepted: [String(s)],
      numeric: { value: s, tolerance: 0 },
      markscheme: [`Start: state = ${initState}, locked = false`, ...trace, `Output: ${s}`],
    };
  }),

  q('b1-1-20', 'B1.1', 'B1.1.4', 'SL', 'nightmare', 4, ['flowchart', 'trace', 'collatz'], (rng, lang) => {
    const start = randInt(rng, 7, 15);
    const k = randInt(rng, 4, 6);
    let n = start;
    const path = [n];
    for (let i = 0; i < k; i++) {
      if (n % 2 === 0) n = n / 2;
      else n = 3 * n + 1;
      path.push(n);
    }
    const useMcq = rng() < 0.35;
    const code =
      lang === 'python'
        ? `n = ${start}\nfor step in range(${k}):\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = 3 * n + 1\nprint(n)`
        : `int n = ${start};\nfor (int step = 0; step < ${k}; step++) {\n    if (n % 2 == 0) {\n        n = n / 2;\n    } else {\n        n = 3 * n + 1;\n    }\n}\nSystem.out.println(n);`;
    if (useMcq) {
      return mcq(
        rng,
        `<p>Trace the iterative rule below for exactly <strong>${k}</strong> steps. What value of <code>n</code> is printed?</p>${codeBlock(code, lang)}`,
        String(n),
        uniqueInts(n, [1, -1, Math.max(2, path[k - 1] - n) || 3]),
        [`Trace sequence: ${path.join(' → ')}`, `After ${k} iterations, n = ${n}.`],
      );
    }
    return {
      kind: 'short',
      prompt: `<p>Trace the iterative flowchart rule below (${lang === 'python' ? 'Python' : 'Java'}) for exactly <strong>${k}</strong> steps. What value of <code>n</code> is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 16',
      accepted: [String(n)],
      numeric: { value: n, tolerance: 0 },
      markscheme: [`Trace sequence: ${path.join(' → ')}`, `After ${k} iterations, n = ${n}.`],
    };
  }),
];
