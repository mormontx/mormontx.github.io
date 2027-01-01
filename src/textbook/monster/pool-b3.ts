import { codeBlock, mcq, pick, q, randInt, type MonsterTemplate } from './types';

const B31_EASY_PAIRS = [
  { cls: 'Recipe', obj: 'the baked chocolate cake', other: 'a kitchen oven' },
  { cls: 'Blueprint', obj: 'house #42 on Oak Street', other: 'the architect' },
  { cls: 'Ticket', obj: 'seat B14 for the 19:00 show', other: 'the cinema projector' },
  { cls: 'Student', obj: 'Maya Lin in Year 12', other: 'the grading policy' },
  { cls: 'Vehicle', obj: 'the red hatchback parked outside', other: 'the motorway map' },
  { cls: 'Book', obj: 'copy #7 of Dune on shelf C', other: 'the library catalogue' },
] as const;

const B31_UML_CLASSES = [
  { cls: 'BankAccount', privAttr: 'balance', type: 'decimal', pubMethod: 'deposit', ret: 'void' },
  { cls: 'Parcel', privAttr: 'weightKg', type: 'float', pubMethod: 'markDelivered', ret: 'void' },
  { cls: 'Sensor', privAttr: 'reading', type: 'float', pubMethod: 'calibrate', ret: 'Boolean' },
  { cls: 'Ticket', privAttr: 'seatCode', type: 'String', pubMethod: 'isUsed', ret: 'Boolean' },
  { cls: 'Battery', privAttr: 'chargePct', type: 'int', pubMethod: 'drain', ret: 'void' },
  { cls: 'Member', privAttr: 'points', type: 'int', pubMethod: 'redeem', ret: 'Boolean' },
] as const;

const B31_COUNTERS = [
  { cls: 'Drone', counter: 'activeCount', varPrefix: 'd' },
  { cls: 'Order', counter: 'totalOrders', varPrefix: 'o' },
  { cls: 'Session', counter: 'openSessions', varPrefix: 's' },
  { cls: 'Player', counter: 'playerCount', varPrefix: 'p' },
  { cls: 'Ticket', counter: 'issued', varPrefix: 't' },
  { cls: 'Account', counter: 'nextId', varPrefix: 'a' },
] as const;

const B31_REP_HIDING = [
  { cls: 'Thermostat', oldRep: 'tempC (Celsius)', newRep: 'tempK (Kelvin)', api: 'getCelsius()' },
  { cls: 'Duration', oldRep: 'minutes and seconds', newRep: 'totalSeconds', api: 'getMinutes()' },
  { cls: 'Money', oldRep: 'floating-point dollars', newRep: 'integer cents', api: 'getDollars()' },
  { cls: 'Student', oldRep: 'age (integer)', newRep: 'birthDate', api: 'getAge()' },
  { cls: 'Vector2D', oldRep: 'Cartesian (x, y)', newRep: 'polar (r, theta)', api: 'getX()' },
] as const;

const B31_UML_ENTITIES = [
  { cls: 'ConcertTicket', a1: 'price: float', a2: 'seat: String', a3: 'used: boolean', m1: 'markUsed(): void', m2: 'isUsed(): boolean' },
  { cls: 'LibraryBook', a1: 'isbn: String', a2: 'title: String', a3: 'borrowed: boolean', m1: 'checkOut(): boolean', m2: 'returnBook(): void' },
  { cls: 'CourierParcel', a1: 'trackingId: String', a2: 'weightKg: float', a3: 'delivered: boolean', m1: 'deliver(): void', m2: 'getWeight(): float' },
  { cls: 'SmartLock', a1: 'pinHash: String', a2: 'locked: boolean', a3: 'batteryPct: int', m1: 'unlock(pin: String): boolean', m2: 'lock(): void' },
  { cls: 'TransitCard', a1: 'cardId: String', a2: 'balance: float', a3: 'active: boolean', m1: 'topUp(amount: float): void', m2: 'tap(fare: float): boolean' },
] as const;

const B31_EVAL_DOMAINS = [
  'a city-wide transit fare system with cards, zones, gates, and daily caps',
  'a hospital triage simulator with patients, beds, doctors, and alerts',
  'a multi-user arcade physics engine with sprites, colliders, and projectiles',
  'an airport baggage routing platform with bags, scanners, belts, and flights',
] as const;

const B32_INHERIT_PAIRS = [
  { parent: 'Vehicle', child: 'ElectricCar', shared: 'speed', extra: 'batteryKwh' },
  { parent: 'Employee', child: 'Manager', shared: 'salary', extra: 'teamSize' },
  { parent: 'MediaItem', child: 'Podcast', shared: 'title', extra: 'episodes' },
  { parent: 'Device', child: 'SmartWatch', shared: 'powerOn()', extra: 'heartRate' },
  { parent: 'Account', child: 'SavingsAccount', shared: 'balance', extra: 'interestRate' },
] as const;

const B32_LIFE_PAIRS = [
  { whole: 'House', part: 'Room', kind: 'composition', why: 'Rooms cannot meaningfully exist independently if the house is demolished.' },
  { whole: 'Book', part: 'Page', kind: 'composition', why: 'Pages are created as part of the book and are destroyed with it.' },
  { whole: 'Invoice', part: 'LineItem', kind: 'composition', why: 'A line item belongs strictly to one invoice and has no standalone lifecycle.' },
  { whole: 'Team', part: 'Player', kind: 'aggregation', why: 'Players continue to exist and can join another team if the team is dissolved.' },
  { whole: 'Library', part: 'Book', kind: 'aggregation', why: 'Books survive if the library closes and can be moved to another branch.' },
  { whole: 'Playlist', part: 'Song', kind: 'aggregation', why: 'Deleting a playlist does not delete the underlying songs.' },
] as const;

const B32_PATTERN_SCENARIOS = [
  {
    pattern: 'Observer',
    scenario: 'A weather station must notify a map overlay, a live chart, and a storm-alert banner whenever a new sensor reading arrives, without hard-coding references to them.',
    alt1: 'Singleton',
    alt2: 'Factory',
    alt3: 'Composition',
  },
  {
    pattern: 'Singleton',
    scenario: 'An application must guarantee that exactly one shared ConfigurationManager instance exists across every module, with a global point of access.',
    alt1: 'Observer',
    alt2: 'Factory',
    alt3: 'Encapsulation',
  },
  {
    pattern: 'Factory',
    scenario: 'A document exporter receives a format string ("pdf", "csv", "html") and delegates deciding which concrete Exporter subclass to instantiate to a dedicated creator method.',
    alt1: 'Singleton',
    alt2: 'Observer',
    alt3: 'Aggregation',
  },
  {
    pattern: 'Observer',
    scenario: 'When a stock price ticks, a portfolio dashboard, an email notifier, and a trading log must all update automatically.',
    alt1: 'Factory',
    alt2: 'Singleton',
    alt3: 'Abstract class',
  },
  {
    pattern: 'Factory',
    scenario: 'A game engine spawns enemies by reading a level file tag ("slime", "drone", "boss") without coupling the level loader to every enemy constructor.',
    alt1: 'Observer',
    alt2: 'Singleton',
    alt3: 'Polymorphism only',
  },
] as const;

export const POOL_B3: MonsterTemplate[] = [
  // =========================================================================
  // SECTION B3.1 — Fundamentals of OOP (SL) — 20 templates (4 per difficulty)
  // =========================================================================

  // --- EASY (4) ---
  q('b3-1-01', 'B3.1', 'B3.1.1', 'SL', 'easy', 1, ['oop', 'class-vs-object'], (rng) => {
    const p = pick(rng, B31_EASY_PAIRS);
    return mcq(
      rng,
      `In object-oriented programming, if <code>${p.cls}</code> represents the general blueprint/definition, what is <em>${p.obj}</em>?`,
      `An object (instance) of <code>${p.cls}</code>`,
      [
        `A static method belonging to <code>${p.cls}</code>`,
        `A superclass of <code>${p.cls}</code>`,
        `A constructor parameter, unrelated to ${p.other}`,
      ],
      [
        `<code>${p.cls}</code> is the class (template).`,
        `<em>${p.obj}</em> is one concrete instance (object) created from that class with its own state.`,
      ],
    );
  }),

  q('b3-1-02', 'B3.1', 'B3.1.2', 'SL', 'easy', 1, ['uml', 'visibility'], (rng) => {
    const u = pick(rng, B31_UML_CLASSES);
    const askPrivate = rng() < 0.5;
    if (askPrivate) {
      return mcq(
        rng,
        `In a UML class diagram for <code>${u.cls}</code>, which line correctly denotes a <strong>private</strong> attribute <code>${u.privAttr}</code> of type <code>${u.type}</code>?`,
        `- ${u.privAttr}: ${u.type}`,
        [
          `+ ${u.privAttr}: ${u.type}`,
          `# ${u.privAttr}: ${u.type}`,
          `~ ${u.privAttr}: ${u.type}`,
        ],
        ['In UML, <code>-</code> denotes private, <code>+</code> public, and <code>#</code> protected.'],
      );
    }
    return mcq(
      rng,
      `In a UML class diagram for <code>${u.cls}</code>, which line correctly denotes a <strong>public</strong> method <code>${u.pubMethod}</code> returning <code>${u.ret}</code>?`,
      `+ ${u.pubMethod}(): ${u.ret}`,
      [
        `- ${u.pubMethod}(): ${u.ret}`,
        `# ${u.pubMethod}(): ${u.ret}`,
        `* ${u.pubMethod}(): ${u.ret}`,
      ],
      ['In UML, <code>+</code> marks public visibility for methods and attributes.'],
    );
  }),

  q('b3-1-03', 'B3.1', 'B3.1.3', 'SL', 'easy', 1, ['static', 'trace'], (rng, lang) => {
    const c = pick(rng, B31_COUNTERS);
    const start = randInt(rng, 0, 5);
    const n1 = randInt(rng, 2, 4);
    const extra = randInt(rng, 1, 3);
    const total = start + n1 + extra;
    const code =
      lang === 'python'
        ? `class ${c.cls}:
    ${c.counter} = ${start}
    def __init__(self):
        ${c.cls}.${c.counter} += 1

${Array.from({ length: n1 }, (_, i) => `${c.varPrefix}${i + 1} = ${c.cls}()`).join('\n')}
${c.cls}.${c.counter} += ${extra}
print(${c.cls}.${c.counter})`
        : `class ${c.cls} {
    static int ${c.counter} = ${start};
    ${c.cls}() { ${c.counter}++; }
}
// inside main:
${Array.from({ length: n1 }, (_, i) => `${c.cls} ${c.varPrefix}${i + 1} = new ${c.cls}();`).join('\n')}
${c.cls}.${c.counter} += ${extra};
System.out.println(${c.cls}.${c.counter});`;
    return {
      kind: 'short',
      prompt: `What integer is printed by this ${lang === 'python' ? 'Python' : 'Java'} code?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(total)],
      numeric: { value: total, tolerance: 0 },
      markscheme: [
        `Initial class counter = ${start}.`,
        `Constructing ${n1} objects increments it by ${n1} → ${start + n1}.`,
        `Adding ${extra} directly to the static/class variable gives ${total}.`,
      ],
    };
  }),

  q('b3-1-04', 'B3.1', 'B3.1.4', 'SL', 'easy', 1, ['constructor', 'self-this'], (rng, lang) => {
    const cls = pick(rng, ['Sensor', 'Card', 'Drone', 'Parcel', 'Badge']);
    const field = pick(rng, ['code', 'label', 'id', 'tag']);
    const kw = lang === 'python' ? 'self' : 'this';
    const code =
      lang === 'python'
        ? `class ${cls}:
    def __init__(self, ${field}):
        self.${field} = ${field}`
        : `class ${cls} {
    private String ${field};
    public ${cls}(String ${field}) {
        this.${field} = ${field};
    }
}`;
    return mcq(
      rng,
      `In the constructor below, what does <code>${kw}</code> refer to?${codeBlock(code, lang)}`,
      `The specific <code>${cls}</code> object currently being constructed`,
      [
        `The superclass of <code>${cls}</code>`,
        `A shared static variable common to all <code>${cls}</code> objects`,
        `The local parameter <code>${field}</code> passed into the constructor`,
      ],
      [
        `<code>${kw}.${field}</code> refers to the instance attribute on the object being created, distinguishing it from the parameter <code>${field}</code>.`,
      ],
    );
  }),

  // --- MEDIUM (4) ---
  q('b3-1-05', 'B3.1', 'B3.1.1', 'SL', 'medium', 2, ['oop', 'evaluation'], (rng) => {
    const task = pick(rng, [
      'converting a single temperature from Celsius to Fahrenheit',
      'checking whether one integer is prime',
      'computing the area of a circle from one radius input',
      'calculating the average of five numbers once and printing it',
    ]);
    return mcq(
      rng,
      `A developer needs a 12-line script for <em>${task}</em> with no persistent state or entity hierarchy. Which evaluation of OOP is most sound?`,
      'OOP adds unnecessary boilerplate here; a simple procedural function is clearer and more appropriate.',
      [
        'OOP is always faster at runtime than procedural code for numeric calculations.',
        'Procedural code cannot accept parameters or return values.',
        'OOP must be used because every program requires at least two classes.',
      ],
      [
        'OOP pays off in larger, stateful systems with multiple interacting entity types.',
        'For a tiny stateless calculation, a standalone function minimizes complexity.',
      ],
    );
  }),

  q('b3-1-06', 'B3.1', 'B3.1.2', 'SL', 'medium', 2, ['methods', 'state-trace'], (rng, lang) => {
    const cls = pick(rng, ['Counter', 'Meter', 'Scoreboard', 'LampDimmer']);
    const start = randInt(rng, 10, 40);
    const step = randInt(rng, 3, 9);
    const mul = randInt(rng, 2, 3);
    const sub = randInt(rng, 4, 12);
    const ans = (start + step) * mul - sub;
    const code =
      lang === 'python'
        ? `class ${cls}:
    def __init__(self, v):
        self.__v = v
    def bump(self, d):
        self.__v += d
    def scale(self, k):
        self.__v *= k
    def get_v(self):
        return self.__v

m = ${cls}(${start})
m.bump(${step})
m.scale(${mul})
m.bump(-${sub})
print(m.get_v())`
        : `class ${cls} {
    private int v;
    public ${cls}(int v) { this.v = v; }
    public void bump(int d) { this.v += d; }
    public void scale(int k) { this.v *= k; }
    public int getV() { return this.v; }
}
// main:
${cls} m = new ${cls}(${start});
m.bump(${step});
m.scale(${mul});
m.bump(-${sub});
System.out.println(m.getV());`;
    return {
      kind: 'short',
      prompt: `Trace the object state and give the printed integer:${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `Start: ${start}`,
        `After bump(${step}): ${start + step}`,
        `After scale(${mul}): ${(start + step) * mul}`,
        `After bump(-${sub}): ${ans}`,
      ],
    };
  }),

  q('b3-1-07', 'B3.1', 'B3.1.3', 'SL', 'medium', 2, ['static', 'instance'], (rng, lang) => {
    const initStatic = randInt(rng, 10, 25);
    const aInit = randInt(rng, 5, 15);
    const bInit = randInt(rng, 5, 15);
    const aAdd = randInt(rng, 3, 8);
    const bAdd = randInt(rng, 2, 7);
    const finalA = aInit + aAdd;
    const finalShared = initStatic + aAdd + bAdd;
    const ans = finalA + finalShared;
    const code =
      lang === 'python'
        ? `class Node:
    total = ${initStatic}
    def __init__(self, val):
        self.val = val
    def add(self, n):
        self.val += n
        Node.total += n

a = Node(${aInit})
b = Node(${bInit})
a.add(${aAdd})
b.add(${bAdd})
print(a.val + Node.total)`
        : `class Node {
    static int total = ${initStatic};
    int val;
    Node(int val) { this.val = val; }
    void add(int n) {
        this.val += n;
        total += n;
    }
}
// main:
Node a = new Node(${aInit});
Node b = new Node(${bInit});
a.add(${aAdd});
b.add(${bAdd});
System.out.println(a.val + Node.total);`;
    return {
      kind: 'short',
      prompt: `Static vs instance trace: what integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `a.val is instance-specific: ${aInit} + ${aAdd} = ${finalA} (b.add does not affect a.val).`,
        `Node.total is static/shared: ${initStatic} + ${aAdd} + ${bAdd} = ${finalShared}.`,
        `Sum: ${finalA} + ${finalShared} = ${ans}.`,
      ],
    };
  }),

  q('b3-1-08', 'B3.1', 'B3.1.5', 'SL', 'medium', 2, ['encapsulation', 'validation'], (rng, lang) => {
    const cls = pick(rng, ['Wallet', 'BankAccount', 'CreditCard', 'PrepaidMeter']);
    const start = randInt(rng, 40, 120);
    const dep = randInt(rng, 15, 50);
    const badDep = randInt(rng, 10, 30);
    const goodW = randInt(rng, 10, Math.min(40, start + dep - 5));
    const overW = start + dep + randInt(rng, 20, 80);
    const ans = start + dep - goodW;
    const code =
      lang === 'python'
        ? `class ${cls}:
    def __init__(self, bal):
        self.__bal = bal
    def deposit(self, amt):
        if amt > 0:
            self.__bal += amt
    def withdraw(self, amt):
        if 0 < amt <= self.__bal:
            self.__bal -= amt
    def balance(self):
        return self.__bal

w = ${cls}(${start})
w.deposit(${dep})
w.deposit(-${badDep})
w.withdraw(${overW})
w.withdraw(${goodW})
print(w.balance())`
        : `class ${cls} {
    private int bal;
    public ${cls}(int bal) { this.bal = bal; }
    public void deposit(int amt) { if (amt > 0) bal += amt; }
    public void withdraw(int amt) { if (amt > 0 && amt <= bal) bal -= amt; }
    public int balance() { return bal; }
}
// main:
${cls} w = new ${cls}(${start});
w.deposit(${dep});
w.deposit(-${badDep});
w.withdraw(${overW});
w.withdraw(${goodW});
System.out.println(w.balance());`;
    return {
      kind: 'short',
      prompt: `Encapsulation validation check: what is printed for the final balance?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `deposit(${dep}) succeeds → ${start + dep}.`,
        `deposit(-${badDep}) is ignored (amt <= 0).`,
        `withdraw(${overW}) is rejected (exceeds balance ${start + dep}).`,
        `withdraw(${goodW}) succeeds → ${ans}.`,
      ],
    };
  }),

  // --- HARD (4) ---
  q('b3-1-09', 'B3.1', 'B3.1.4', 'SL', 'hard', 3, ['constructor', 'invariant'], (rng, lang) => {
    const cls = pick(rng, ['Volume', 'FanSpeed', 'Brightness', 'Thermostat']);
    const minV = randInt(rng, 0, 10);
    const maxV = minV + randInt(rng, 50, 90);
    const raw = rng() < 0.5 ? minV - randInt(rng, 5, 25) : maxV + randInt(rng, 5, 35);
    const clampedInit = Math.max(minV, Math.min(maxV, raw));
    const delta = raw < minV ? randInt(rng, 10, 30) : -randInt(rng, 10, 30);
    const ans = Math.max(minV, Math.min(maxV, clampedInit + delta));
    const code =
      lang === 'python'
        ? `class ${cls}:
    def __init__(self, level=${minV}):
        self.__level = max(${minV}, min(${maxV}, level))
    def adjust(self, d):
        self.__level = max(${minV}, min(${maxV}, self.__level + d))
    def get_level(self):
        return self.__level

x = ${cls}(${raw})
x.adjust(${delta})
print(x.get_level())`
        : `class ${cls} {
    private int level;
    public ${cls}(int level) {
        this.level = Math.max(${minV}, Math.min(${maxV}, level));
    }
    public void adjust(int d) {
        this.level = Math.max(${minV}, Math.min(${maxV}, this.level + d));
    }
    public int getLevel() { return level; }
}
// main:
${cls} x = new ${cls}(${raw});
x.adjust(${delta});
System.out.println(x.getLevel());`;
    return {
      kind: 'short',
      prompt: `The constructor enforces range [${minV}, ${maxV}]. What integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `Constructor clamps ${raw} into [${minV}, ${maxV}] → ${clampedInit}.`,
        `adjust(${delta}) gives ${clampedInit + delta}, clamped to ${ans}.`,
      ],
    };
  }),

  q('b3-1-10', 'B3.1', 'B3.1.5', 'SL', 'hard', 2, ['encapsulation', 'representation'], (rng) => {
    const r = pick(rng, B31_REP_HIDING);
    return mcq(
      rng,
      `Class <code>${r.cls}</code> originally stored <code>${r.oldRep}</code> as a <strong>private</strong> attribute and exposed <code>${r.api}</code>. Later, the team switches its internal storage to <code>${r.newRep}</code>. Why does encapsulation keep client code working?`,
      `Client code only calls <code>${r.api}</code>, so the internal conversion stays hidden inside <code>${r.cls}</code>.`,
      [
        'Private attributes are automatically converted by the compiler when renamed.',
        'Making attributes public lets client code migrate automatically without edits.',
        'Encapsulation prevents any class from ever having more than one constructor.',
      ],
      [
        'Information hiding decouples the public interface from internal representation.',
        `Only the body of <code>${r.api}</code> (and internal methods) must change.`,
      ],
    );
  }),

  q('b3-1-11', 'B3.1', 'B3.1.3', 'SL', 'hard', 2, ['static', 'method'], (rng, lang) => {
    const cls = pick(rng, ['Invoice', 'Ticket', 'Order', 'Parcel']);
    const code =
      lang === 'python'
        ? `class ${cls}:
    tax = 0.2
    def __init__(self, price):
        self.price = price

    @staticmethod
    def compute_total():
        return self.price * (1 + ${cls}.tax)`
        : `class ${cls} {
    static double tax = 0.2;
    private double price;
    public ${cls}(double price) { this.price = price; }

    public static double computeTotal() {
        return this.price * (1 + tax);
    }
}`;
    return mcq(
      rng,
      `Why does <code>${lang === 'python' ? 'compute_total' : 'computeTotal'}</code> fail in the code below?${codeBlock(code, lang)}`,
      `A static method has no <code>${lang === 'python' ? 'self' : 'this'}</code> instance, so it cannot directly access instance attribute <code>price</code>.`,
      [
        `Static methods are forbidden from reading static variable <code>tax</code>.`,
        `A class cannot contain both a constructor and a static method.`,
        `<code>price</code> must be declared <code>final</code>/constant before multiplying.`,
      ],
      [
        'Static methods belong to the class and can be invoked without any instance.',
        `To read <code>price</code>, either make the method an instance method or pass <code>price</code> as a parameter.`,
      ],
    );
  }),

  q('b3-1-12', 'B3.1', 'B3.1.2', 'SL', 'hard', 4, ['uml', 'design'], (rng) => {
    const e = pick(rng, B31_UML_ENTITIES);
    return {
      kind: 'structured',
      prompt: `Construct a UML class diagram specification (top/middle/bottom compartments with visibility symbols and types) for <code>${e.cls}</code> with private attributes <code>${e.a1}</code>, <code>${e.a2}</code>, <code>${e.a3}</code>, a public constructor accepting the first two, and public methods <code>${e.m1}</code> and <code>${e.m2}</code>.`,
      rubric: [
        { point: `Class name "${e.cls}" in the top compartment.`, keywords: [e.cls.toLowerCase(), 'top', 'compartment', 'class'] },
        { point: `All three attributes marked private (-) with types: ${e.a1}, ${e.a2}, ${e.a3}.`, keywords: ['-', 'private', e.a1.split(':')[0].toLowerCase(), e.a2.split(':')[0].toLowerCase()] },
        { point: `Public constructor (+ ${e.cls}(...)) included in the methods compartment.`, keywords: ['+', 'constructor', e.cls.toLowerCase()] },
        { point: `Public methods (+ ${e.m1}, + ${e.m2}) with return types in the bottom compartment.`, keywords: ['+', e.m1.split('(')[0].toLowerCase(), e.m2.split('(')[0].toLowerCase(), 'return'] },
      ],
    };
  }),

  // --- BRUTAL (4) ---
  q('b3-1-13', 'B3.1', 'B3.1.5', 'SL', 'brutal', 3, ['aliasing', 'references'], (rng, lang) => {
    const cls = pick(rng, ['Box', 'Ledger', 'Token', 'Bucket']);
    const v1 = randInt(rng, 10, 30);
    const v2 = randInt(rng, 5, 18);
    const v3 = randInt(rng, 50, 99);
    const v4 = randInt(rng, 1, 9);
    const ans = v1 + v2;
    const code =
      lang === 'python'
        ? `class ${cls}:
    def __init__(self, n):
        self.n = n

a = ${cls}(${v1})
b = a
b.n += ${v2}
b = ${cls}(${v3})
b.n += ${v4}
print(a.n)`
        : `class ${cls} {
    int n;
    ${cls}(int n) { this.n = n; }
}
// main:
${cls} a = new ${cls}(${v1});
${cls} b = a;
b.n += ${v2};
b = new ${cls}(${v3});
b.n += ${v4};
System.out.println(a.n);`;
    return {
      kind: 'short',
      prompt: `Object reference aliasing trace: what integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `<code>b = a</code> copies the reference, not the object.`,
        `<code>b.n += ${v2}</code> mutates the shared object → <code>a.n</code> becomes ${ans}.`,
        `<code>b = new ${cls}(${v3})</code> repoints only <code>b</code>; <code>a.n</code> stays ${ans}.`,
      ],
    };
  }),

  q('b3-1-14', 'B3.1', 'B3.1.3', 'SL', 'brutal', 3, ['static', 'shadowing'], (rng, lang) => {
    const cls = pick(rng, ['Item', 'Plan', 'Permit', 'Fee']);
    const base = randInt(rng, 10, 20);
    const override = base + randInt(rng, 5, 12);
    const bump = randInt(rng, 2, 6);
    if (lang === 'python') {
      // Python: a.rate = override shadows class attribute; b.rate still reads Item.rate (base + bump)
      const ans = override + (base + bump);
      const code = `class ${cls}:
    rate = ${base}

a = ${cls}()
b = ${cls}()
a.rate = ${override}
${cls}.rate += ${bump}
print(a.rate + b.rate)`;
      return {
        kind: 'short',
        prompt: `Careful with attribute lookup in Python! What integer is printed?${codeBlock(code, lang)}`,
        placeholder: 'Enter integer',
        accepted: [String(ans)],
        numeric: { value: ans, tolerance: 0 },
        markscheme: [
          `<code>a.rate = ${override}</code> creates an <em>instance</em> attribute on <code>a</code>, shadowing <code>${cls}.rate</code>.`,
          `<code>${cls}.rate += ${bump}</code> updates the class attribute to ${base + bump}.`,
          `<code>b</code> has no instance attribute, so <code>b.rate</code> reads ${base + bump}.`,
          `Total: ${override} + ${base + bump} = ${ans}.`,
        ],
      };
    }
    // Java: static field is NEVER shadowed by instance reference; both see the single class field
    const ans = (override + bump) * 2;
    const code = `class ${cls} {
    static int rate = ${base};
}
// main:
${cls} a = new ${cls}();
${cls} b = new ${cls}();
a.rate = ${override};
${cls}.rate += ${bump};
System.out.println(a.rate + b.rate);`;
    return {
      kind: 'short',
      prompt: `Careful with static fields in Java! What integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `In Java, <code>a.rate = ${override}</code> still writes to the single shared static field <code>${cls}.rate</code>.`,
        `<code>${cls}.rate += ${bump}</code> makes it ${override + bump}.`,
        `Both <code>a.rate</code> and <code>b.rate</code> evaluate to ${override + bump}, so the sum is ${ans}.`,
      ],
    };
  }),

  q('b3-1-15', 'B3.1', 'B3.1.4', 'SL', 'brutal', 3, ['constructor', 'shared-mutable-bug'], (rng, lang) => {
    const cls = pick(rng, ['Basket', 'Roster', 'Inbox', 'QueueBox']);
    const i1 = pick(rng, ['"apple"', '"pen"', '"hat"', '"mug"']);
    const i2 = pick(rng, ['"pear"', '"pad"', '"cap"', '"cup"']);
    const code =
      lang === 'python'
        ? `class ${cls}:
    def __init__(self, items=[]):
        self.items = items

x = ${cls}()
y = ${cls}()
x.items.append(${i1})
y.items.append(${i2})
print(len(x.items))`
        : `class ${cls} {
    private static ArrayList<String> items = new ArrayList<>();
    public void add(String s) { items.add(s); }
    public int size() { return items.size(); }
}
// main:
${cls} x = new ${cls}();
${cls} y = new ${cls}();
x.add(${i1});
y.add(${i2});
System.out.println(x.size());`;
    return mcq(
      rng,
      `What does this buggy code print, and why?${codeBlock(code, lang)}`,
      lang === 'python'
        ? '<code>2</code> — the default list <code>[]</code> is created once at definition time and shared across both instances.'
        : '<code>2</code> — because <code>items</code> is <code>static</code>, both instances mutate the exact same list.',
      [
        '<code>1</code> — each instance gets a fresh empty list automatically.',
        '<code>0</code> — mutating through <code>y</code> clears <code>x</code>.',
        'A runtime error occurs because two objects cannot hold strings.',
      ],
      [
        lang === 'python'
          ? 'Fix: use <code>items=None</code> and initialize <code>self.items = [] if items is None else list(items)</code>.'
          : 'Fix: remove <code>static</code> and initialize <code>private ArrayList&lt;String&gt; items = new ArrayList&lt;&gt;();</code> per instance.',
      ],
    );
  }),

  q('b3-1-16', 'B3.1', 'B3.1.5', 'SL', 'brutal', 4, ['encapsulation', 'defensive-copy'], (rng) => {
    const cls = pick(rng, ['Playlist', 'Cart', 'Roster', 'Gradebook']);
    const field = pick(rng, ['tracks', 'items', 'members', 'scores']);
    return {
      kind: 'structured',
      prompt: `In class <code>${cls}</code>, the attribute <code>${field}</code> is marked private, yet <code>get_${field}()</code> directly returns the internal mutable list reference. Explain why this still breaks encapsulation and describe two ways to fix it.`,
      rubric: [
        { point: `Callers receive a reference/alias to the internal mutable list and can modify it directly.`, keywords: ['reference', 'alias', 'mutate', 'modify', 'direct'] },
        { point: `This bypasses validation/invariants inside ${cls}'s mutator methods.`, keywords: ['bypass', 'validation', 'invariant', 'check'] },
        { point: `Fix 1: return a shallow/defensive copy (or immutable/read-only view).`, keywords: ['copy', 'defensive', 'immutable', 'unmodifiable', 'tuple', 'read-only'] },
        { point: `Fix 2: expose only controlled operations (e.g., add/remove/count methods) instead of the raw list.`, keywords: ['method', 'add', 'remove', 'controlled', 'interface'] },
      ],
    };
  }),

  // --- NIGHTMARE (4) ---
  q('b3-1-17', 'B3.1', 'B3.1.3', 'SL', 'nightmare', 4, ['static', 'aliasing', 'trace'], (rng, lang) => {
    const initCount = randInt(rng, 1, 3);
    const aInit = randInt(rng, 10, 20);
    const bInit = randInt(rng, 5, 12);
    const bonus = randInt(rng, 3, 7);
    const cap = 40;
    // Object a created (+1), b created (+1), c = a (no new object)
    // a.boost(bonus) adds bonus to a.pts; c.boost(bonus) adds bonus to same object!
    // b.boost(bonus) adds bonus to b.pts
    // count = initCount + 2
    const count = initCount + 2;
    const code =
      lang === 'python'
        ? `class Agent:
    count = ${initCount}
    def __init__(self, pts):
        Agent.count += 1
        self.__pts = pts
    def boost(self, d):
        if self.__pts < 15:
            self.__pts += Agent.count
        self.__pts = min(${cap}, self.__pts + d)
    def score(self):
        return self.__pts

a = Agent(${aInit})
b = Agent(${bInit})
c = a
c.boost(${bonus})
a.boost(${bonus})
b.boost(${bonus})
print(a.score() + b.score() + Agent.count)`
        : `class Agent {
    static int count = ${initCount};
    private int pts;
    Agent(int pts) { count++; this.pts = pts; }
    void boost(int d) {
        if (pts < 15) pts += count;
        pts = Math.min(${cap}, pts + d);
    }
    int score() { return pts; }
}
// main:
Agent a = new Agent(${aInit});
Agent b = new Agent(${bInit});
Agent c = a;
c.boost(${bonus});
a.boost(${bonus});
b.boost(${bonus});
System.out.println(a.score() + b.score() + Agent.count);`;
    // Recompute step-by-step faithfully!
    let simA = aInit;
    let simB = bInit;
    if (simA < 15) simA += count;
    simA = Math.min(cap, simA + bonus);
    if (simA < 15) simA += count;
    simA = Math.min(cap, simA + bonus);
    if (simB < 15) simB += count;
    simB = Math.min(cap, simB + bonus);
    const exactAns = simA + simB + count;
    return {
      kind: 'short',
      prompt: `Trace carefully — combines static state, aliasing, conditional logic, and capping at ${cap}. What integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(exactAns)],
      numeric: { value: exactAns, tolerance: 0 },
      markscheme: [
        `Two objects constructed (<code>c = a</code> is an alias), so <code>Agent.count = ${count}</code>.`,
        `First <code>c.boost(${bonus})</code> and second <code>a.boost(${bonus})</code> both mutate <code>a</code> → final <code>a.score() = ${simA}</code>.`,
        `<code>b.boost(${bonus})</code> → final <code>b.score() = ${simB}</code>.`,
        `Printed sum: ${simA} + ${simB} + ${count} = ${exactAns}.`,
      ],
    };
  }),

  q('b3-1-18', 'B3.1', 'B3.1.5', 'SL', 'nightmare', 6, ['encapsulation', 'refactoring'], (rng) => {
    const scenario = pick(rng, [
      { cls: 'BatteryPack', fields: 'chargePct, maxTempC, cycleCount', rule: 'chargePct must stay in 0..100 and temperature trips safety shutoff above 60°C' },
      { cls: 'BankAccount', fields: 'balance, overdraftLimit, frozen', rule: 'no negative deposits, withdrawals respect overdraftLimit, and frozen accounts block transfers' },
      { cls: 'InventoryItem', fields: 'stockQty, unitPrice, reservedQty', rule: 'reservedQty <= stockQty, unitPrice > 0, and stock cannot go negative' },
    ]);
    return {
      kind: 'structured',
      prompt: `A legacy class <code>${scenario.cls}</code> exposes all attributes (<code>${scenario.fields}</code>) as public fields with no methods. Domain invariant: <em>${scenario.rule}</em>.<br><br>Identify <strong>three</strong> concrete integrity failures caused by this design, and specify how to refactor <code>${scenario.cls}</code> using encapsulation and representation hiding.`,
      rubric: [
        { point: 'Identifies at least one invalid-state write failure (e.g., negative/out-of-range assignment bypassing rules).', keywords: ['negative', 'invalid', 'out-of-range', 'bypass', 'corrupt'] },
        { point: 'Identifies cross-field invariant violation (two coupled attributes becoming inconsistent).', keywords: ['inconsistent', 'coupled', 'invariant', 'mismatch', 'exceed'] },
        { point: 'Identifies maintenance/coupling cost when internal representation changes across callers.', keywords: ['representation', 'refactor', 'break', 'caller', 'coupled', 'change'] },
        { point: 'Makes all attributes private (-) and enforces checks inside the constructor.', keywords: ['private', 'constructor', 'initial'] },
        { point: 'Replaces direct writes with validating domain mutator methods rather than blind setters.', keywords: ['method', 'validate', 'mutator', 'reject', 'exception'] },
        { point: 'Notes safe read access (getters returning immutable values/copies) preserving a stable public interface.', keywords: ['getter', 'read', 'copy', 'immutable', 'interface'] },
      ],
    };
  }),

  q('b3-1-19', 'B3.1', 'B3.1.4', 'SL', 'nightmare', 4, ['chaining', 'self-this', 'static'], (rng, lang) => {
    const start = randInt(rng, 4, 12);
    const a1 = randInt(rng, 3, 8);
    const m1 = randInt(rng, 2, 3);
    const cap = randInt(rng, 25, 45);
    const a2 = randInt(rng, 5, 12);
    let val = start;
    let ops = 0;
    val = Math.min(cap, val + a1); ops++;
    val = Math.min(cap, val * m1); ops++;
    val = Math.min(cap, val + a2); ops++;
    const ans = val * 10 + ops;
    const code =
      lang === 'python'
        ? `class Pipe:
    ops = 0
    def __init__(self, v):
        self.v = v
    def add(self, d):
        self.v = min(${cap}, self.v + d)
        Pipe.ops += 1
        return self
    def mul(self, k):
        self.v = min(${cap}, self.v * k)
        Pipe.ops += 1
        return self

p = Pipe(${start}).add(${a1}).mul(${m1}).add(${a2})
print(p.v * 10 + Pipe.ops)`
        : `class Pipe {
    static int ops = 0;
    int v;
    Pipe(int v) { this.v = v; }
    Pipe add(int d) {
        this.v = Math.min(${cap}, this.v + d);
        ops++;
        return this;
    }
    Pipe mul(int k) {
        this.v = Math.min(${cap}, this.v * k);
        ops++;
        return this;
    }
}
// main:
Pipe p = new Pipe(${start}).add(${a1}).mul(${m1}).add(${a2});
System.out.println(p.v * 10 + Pipe.ops);`;
    return {
      kind: 'short',
      prompt: `Method chaining with <code>return ${lang === 'python' ? 'self' : 'this'}</code> and cap ${cap}. What integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `Start: ${start} → add(${a1}): ${Math.min(cap, start + a1)} → mul(${m1}): ${Math.min(cap, Math.min(cap, start + a1) * m1)} → add(${a2}): ${val}.`,
        `Three chained mutator calls execute, so <code>ops = ${ops}</code>.`,
        `Output: ${val} × 10 + ${ops} = ${ans}.`,
      ],
    };
  }),

  q('b3-1-20', 'B3.1', 'B3.1.1', 'SL', 'nightmare', 6, ['oop', 'evaluation'], (rng) => {
    const domain = pick(rng, B31_EVAL_DOMAINS);
    return {
      kind: 'structured',
      prompt: `Evaluate the suitability of object-oriented programming (compared with a purely procedural design) for developing <em>${domain}</em>. Refer to core OOP pillars, maintainability, overhead, and give a reasoned conclusion.`,
      rubric: [
        { point: 'Explains how classes/objects model the domain entities and their state + behaviour cleanly.', keywords: ['entity', 'model', 'state', 'behaviour', 'behavior', 'class', 'object'] },
        { point: 'Applies encapsulation/information hiding to protect invariants and reduce unintended side effects.', keywords: ['encapsulation', 'private', 'invariant', 'hide', 'side effect'] },
        { point: 'Explains abstraction / modularity enabling parallel team development and easier testing.', keywords: ['abstraction', 'modular', 'team', 'maintain', 'test'] },
        { point: 'Explains reuse/extensibility (adding new entity types without rewriting existing code).', keywords: ['reuse', 'extend', 'new', 'subclass', 'inheritance', 'polymorphism'] },
        { point: 'Notes trade-offs/drawbacks (design overhead, memory/indirection cost, risk of over-engineering).', keywords: ['overhead', 'memory', 'complex', 'boilerplate', 'over-engineer', 'slow'] },
        { point: 'Balanced final judgement concluding OOP is well suited here due to multi-entity stateful scale.', keywords: ['suitable', 'appropriate', 'justified', 'recommend', 'therefore', 'conclusion'] },
      ],
    };
  }),

  // =========================================================================
  // SECTION B3.2 — Inheritance, Polymorphism & Design Patterns (HL) — 20
  // =========================================================================

  // --- EASY (4) ---
  q('b3-2-01', 'B3.2', 'B3.2.1', 'HL', 'easy', 1, ['inheritance', 'uml'], (rng) => {
    const p = pick(rng, B32_INHERIT_PAIRS);
    return mcq(
      rng,
      `<code>${p.child}</code> inherits from <code>${p.parent}</code> (adding <code>${p.extra}</code> while reusing <code>${p.shared}</code>). In a UML class diagram, how is this drawn?`,
      `A hollow triangle arrow pointing from <code>${p.child}</code> to <code>${p.parent}</code>`,
      [
        `A hollow triangle arrow pointing from <code>${p.parent}</code> to <code>${p.child}</code>`,
        `A filled diamond on the <code>${p.parent}</code> side`,
        `A dashed line with no arrowhead`,
      ],
      [`In UML generalization/inheritance, the hollow-triangle arrow points from subclass (<code>${p.child}</code>) to superclass (<code>${p.parent}</code>).`],
    );
  }),

  q('b3-2-02', 'B3.2', 'B3.2.2', 'HL', 'easy', 1, ['polymorphism', 'override-vs-overload'], (rng) => {
    const cls = pick(rng, ['Shape', 'Printer', 'Formatter', 'MediaPlayer']);
    const method = pick(rng, ['draw', 'render', 'play', 'export']);
    return mcq(
      rng,
      `Which statement accurately distinguishes method <strong>overriding</strong> from method <strong>overloading</strong> in class hierarchies like <code>${cls}</code>?`,
      `Overriding replaces an inherited <code>${method}</code> method with the same signature in a subclass; overloading defines methods sharing the name with different parameter lists.`,
      [
        `Overriding changes only the return type in the same class; overloading requires inheritance.`,
        `Overriding is always resolved at compile time; overloading is always resolved at runtime.`,
        `They are synonyms for calling <code>super.${method}()</code>.`,
      ],
      [
        'Overriding enables runtime (dynamic) polymorphism across subclasses.',
        'Overloading (in statically typed languages like Java) distinguishes calls by parameter list at compile time.',
      ],
    );
  }),

  q('b3-2-03', 'B3.2', 'B3.2.3', 'HL', 'easy', 1, ['abstract-class'], (rng, lang) => {
    const cls = pick(rng, ['Shape', 'Payment', 'Notification', 'Vehicle']);
    const m = pick(rng, ['area', 'process', 'send', 'range']);
    const code =
      lang === 'python'
        ? `from abc import ABC, abstractmethod
class ${cls}(ABC):
    @abstractmethod
    def ${m}(self):
        pass

x = ${cls}()`
        : `abstract class ${cls} {
    public abstract double ${m}();
}
// main:
${cls} x = new ${cls}();`;
    return mcq(
      rng,
      `What happens when you try to instantiate <code>${cls}</code> directly?${codeBlock(code, lang)}`,
      lang === 'python'
        ? `A <code>TypeError</code> is raised because abstract class <code>${cls}</code> cannot be instantiated.`
        : `A compile error occurs because abstract class <code>${cls}</code> cannot be instantiated.`,
      [
        `An object is created and <code>${m}()</code> automatically returns <code>0</code>.`,
        `It instantiates a random concrete subclass automatically.`,
        `It silently creates a singleton instance.`,
      ],
      [`An abstract class serves as an incomplete base contract; only concrete subclasses implementing <code>${m}()</code> can be instantiated.`],
    );
  }),

  q('b3-2-04', 'B3.2', 'B3.2.4', 'HL', 'easy', 1, ['composition', 'aggregation'], (rng) => {
    const pair = pick(rng, B32_LIFE_PAIRS);
    const correct = pair.kind === 'composition' ? 'Composition' : 'Aggregation';
    const wrong = pair.kind === 'composition' ? 'Aggregation' : 'Composition';
    return mcq(
      rng,
      `Classify the relationship between <code>${pair.whole}</code> and <code>${pair.part}</code>: <em>${pair.why}</em>`,
      correct,
      [wrong, 'Inheritance ("is-a")', 'Method overloading'],
      [`${pair.whole}–${pair.part} is <strong>${correct}</strong>: ${pair.why}`],
    );
  }),

  // --- MEDIUM (4) ---
  q('b3-2-05', 'B3.2', 'B3.2.2', 'HL', 'medium', 2, ['polymorphism', 'dynamic-dispatch'], (rng, lang) => {
    const a = randInt(rng, 2, 6);
    const b = randInt(rng, 3, 7);
    const c = randInt(rng, 4, 9);
    const multA = randInt(rng, 2, 4);
    const bonusB = randInt(rng, 5, 12);
    // Standard returns x, Fast returns x * multA, VIP returns x + bonusB
    const total = a + b * multA + (c + bonusB);
    const code =
      lang === 'python'
        ? `class Pass:
    def __init__(self, x): self.x = x
    def fee(self): return self.x

class FastPass(Pass):
    def fee(self): return self.x * ${multA}

class VipPass(Pass):
    def fee(self): return self.x + ${bonusB}

items = [Pass(${a}), FastPass(${b}), VipPass(${c})]
print(sum(i.fee() for i in items))`
        : `class Pass {
    int x;
    Pass(int x) { this.x = x; }
    int fee() { return x; }
}
class FastPass extends Pass {
    FastPass(int x) { super(x); }
    @Override int fee() { return x * ${multA}; }
}
class VipPass extends Pass {
    VipPass(int x) { super(x); }
    @Override int fee() { return x + ${bonusB}; }
}
// main:
Pass[] items = { new Pass(${a}), new FastPass(${b}), new VipPass(${c}) };
int sum = 0;
for (Pass i : items) sum += i.fee();
System.out.println(sum);`;
    return {
      kind: 'short',
      prompt: `Dynamic dispatch trace: what integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(total)],
      numeric: { value: total, tolerance: 0 },
      markscheme: [
        `<code>Pass(${a}).fee()</code> = ${a}.`,
        `<code>FastPass(${b}).fee()</code> = ${b} × ${multA} = ${b * multA}.`,
        `<code>VipPass(${c}).fee()</code> = ${c} + ${bonusB} = ${c + bonusB}.`,
        `Total = ${total}.`,
      ],
    };
  }),

  q('b3-2-06', 'B3.2', 'B3.2.1', 'HL', 'medium', 2, ['inheritance', 'super'], (rng, lang) => {
    const base = randInt(rng, 10, 20);
    const inc1 = randInt(rng, 4, 9);
    const mult2 = randInt(rng, 2, 3);
    const ans = (base + inc1) * mult2;
    const code =
      lang === 'python'
        ? `class A:
    def __init__(self, v): self.v = v

class B(A):
    def __init__(self, v):
        super().__init__(v + ${inc1})

class C(B):
    def __init__(self, v):
        super().__init__(v)
        self.v *= ${mult2}

print(C(${base}).v)`
        : `class A {
    int v;
    A(int v) { this.v = v; }
}
class B extends A {
    B(int v) { super(v + ${inc1}); }
}
class C extends B {
    C(int v) {
        super(v);
        this.v *= ${mult2};
    }
}
// main:
System.out.println(new C(${base}).v);`;
    return {
      kind: 'short',
      prompt: `Trace the <code>super</code> constructor chain. What integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `<code>C(${base})</code> calls <code>B(${base})</code> → calls <code>A(${base} + ${inc1})</code> = ${base + inc1}.`,
        `Back in <code>C</code>: <code>this.v *= ${mult2}</code> → ${ans}.`,
      ],
    };
  }),

  q('b3-2-07', 'B3.2', 'B3.2.5', 'HL', 'medium', 1, ['design-patterns'], (rng) => {
    const s = pick(rng, B32_PATTERN_SCENARIOS);
    return mcq(
      rng,
      `Identify the most suitable design pattern:<br><em>"${s.scenario}"</em>`,
      s.pattern,
      [s.alt1, s.alt2, s.alt3],
      [`This problem matches the intent and structure of the <strong>${s.pattern}</strong> pattern.`],
    );
  }),

  q('b3-2-08', 'B3.2', 'B3.2.4', 'HL', 'medium', 2, ['uml', 'composition-aggregation'], (rng) => {
    const pair = pick(rng, B32_LIFE_PAIRS);
    const diamond = pair.kind === 'composition' ? 'filled (black) diamond' : 'hollow (white) diamond';
    const wrongDiamond = pair.kind === 'composition' ? 'hollow (white) diamond' : 'filled (black) diamond';
    return mcq(
      rng,
      `In UML, which association notation correctly connects <code>${pair.whole}</code> (whole) to <code>${pair.part}</code> (part) for <strong>${pair.kind}</strong>?`,
      `A ${diamond} attached to the <code>${pair.whole}</code> end`,
      [
        `A ${diamond} attached to the <code>${pair.part}</code> end`,
        `A ${wrongDiamond} attached to the <code>${pair.whole}</code> end`,
        `A hollow triangle arrow pointing from <code>${pair.part}</code> to <code>${pair.whole}</code>`,
      ],
      [`In UML, the diamond sits on the <strong>whole</strong> class end (<code>${pair.whole}</code>): filled for composition, hollow for aggregation.`],
    );
  }),

  // --- HARD (4) ---
  q('b3-2-09', 'B3.2', 'B3.2.2', 'HL', 'hard', 3, ['polymorphism', 'super-override'], (rng, lang) => {
    const base = randInt(rng, 5, 12);
    const addB = randInt(rng, 3, 8);
    const mulC = randInt(rng, 2, 3);
    const bVal = base + addB;
    const cVal = (base + addB) * mulC;
    const ans = base + bVal + cVal;
    const code =
      lang === 'python'
        ? `class Base:
    def score(self, n): return n

class TierB(Base):
    def score(self, n): return super().score(n) + ${addB}

class TierC(TierB):
    def score(self, n): return super().score(n) * ${mulC}

objs = [Base(), TierB(), TierC()]
print(sum(o.score(${base}) for o in objs))`
        : `class Base {
    int score(int n) { return n; }
}
class TierB extends Base {
    @Override int score(int n) { return super.score(n) + ${addB}; }
}
class TierC extends TierB {
    @Override int score(int n) { return super.score(n) * ${mulC}; }
}
// main:
Base[] objs = { new Base(), new TierB(), new TierC() };
int total = 0;
for (Base o : objs) total += o.score(${base});
System.out.println(total);`;
    return {
      kind: 'short',
      prompt: `Dynamic dispatch with chained <code>super.score</code> overrides: what integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `<code>Base.score(${base})</code> = ${base}.`,
        `<code>TierB.score(${base})</code> = ${base} + ${addB} = ${bVal}.`,
        `<code>TierC.score(${base})</code> = (${bVal}) × ${mulC} = ${cVal}.`,
        `Sum = ${ans}.`,
      ],
    };
  }),

  q('b3-2-10', 'B3.2', 'B3.2.3', 'HL', 'hard', 2, ['abstract-class', 'interface'], (rng) => {
    const cap = pick(rng, ['Exportable', 'Flyable', 'Loggable', 'Searchable']);
    const unrelated = pick(rng, ['Invoice, Report, and Photo', 'Bird, Drone, and Kite', 'Sensor, User, and Payment', 'Article, Video, and Contact']);
    return mcq(
      rng,
      `Unrelated classes (${unrelated}) must all guarantee a <code>${cap}</code> capability, with no shared instance attributes. Which design mechanism fits best?`,
      `An <strong>interface</strong> (or protocol/abstract contract) defining the required methods without forcing a shared superclass`,
      [
        'Forcing all three classes into a single concrete inheritance chain',
        'Making all attributes <code>static</code> inside one utility class',
        'Using the Singleton pattern on each class',
      ],
      [
        'Interfaces express "can-do" contracts across unrelated classes (and allow multiple implementation where single inheritance is restricted).',
      ],
    );
  }),

  q('b3-2-11', 'B3.2', 'B3.2.5', 'HL', 'hard', 3, ['singleton', 'trace'], (rng, lang) => {
    const start = randInt(rng, 10, 30);
    const d1 = randInt(rng, 4, 10);
    const d2 = randInt(rng, 5, 12);
    const d3 = randInt(rng, 2, 6);
    const ans = start + d1 + d2 - d3;
    const code =
      lang === 'python'
        ? `class Config:
    _instance = None
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance.val = ${start}
        return cls._instance

a = Config()
a.val += ${d1}
b = Config()
b.val += ${d2}
Config().val -= ${d3}
print(a.val)`
        : `class Config {
    private static Config instance;
    public int val = ${start};
    private Config() {}
    public static Config getInstance() {
        if (instance == null) instance = new Config();
        return instance;
    }
}
// main:
Config a = Config.getInstance();
a.val += ${d1};
Config b = Config.getInstance();
b.val += ${d2};
Config.getInstance().val -= ${d3};
System.out.println(a.val);`;
    return {
      kind: 'short',
      prompt: `Singleton state trace: what integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `All calls return the exact same <code>Config</code> object initialized to ${start}.`,
        `${start} + ${d1} + ${d2} - ${d3} = ${ans}.`,
      ],
    };
  }),

  q('b3-2-12', 'B3.2', 'B3.2.4', 'HL', 'hard', 4, ['composition', 'aggregation', 'uml'], (rng) => {
    const chain = pick(rng, [
      { top: 'Library', mid: 'Book', leaf: 'Page' },
      { top: 'Hospital', mid: 'Ward', leaf: 'Room' },
      { top: 'Playlist', mid: 'Album', leaf: 'Track' },
      { top: 'University', mid: 'Course', leaf: 'Syllabus' },
    ]);
    return {
      kind: 'structured',
      prompt: `Consider the three-class chain: <code>${chain.top}</code> — <code>${chain.mid}</code> — <code>${chain.leaf}</code>. Classify the relationship between <code>${chain.top}</code> and <code>${chain.mid}</code>, and between <code>${chain.mid}</code> and <code>${chain.leaf}</code>. Justify each using object lifecycle and state the UML diamond symbol.`,
      rubric: [
        { point: `${chain.top}–${chain.mid}: aggregation (hollow/white diamond on ${chain.top}).`, keywords: ['aggregation', 'hollow', 'white', 'diamond'] },
        { point: `${chain.mid} objects can exist independently if ${chain.top} is removed/closed.`, keywords: ['independent', 'exist', 'survive', 'without'] },
        { point: `${chain.mid}–${chain.leaf}: composition (filled/black diamond on ${chain.mid}).`, keywords: ['composition', 'filled', 'black', 'diamond'] },
        { point: `${chain.leaf} objects are owned by and destroyed with ${chain.mid}.`, keywords: ['destroyed', 'owned', 'cannot exist', 'lifecycle', 'with'] },
      ],
    };
  }),

  // --- BRUTAL (4) ---
  q('b3-2-13', 'B3.2', 'B3.2.1', 'HL', 'brutal', 6, ['lsp', 'square-rectangle', 'inheritance'], (rng) => {
    const w = randInt(rng, 4, 8);
    const h = w + randInt(rng, 2, 5);
    return {
      kind: 'structured',
      prompt: `Mathematically, a square is a rectangle. Suppose a codebase defines mutable <code>class Square extends Rectangle</code> overriding <code>setWidth()</code> and <code>setHeight()</code> so both sides stay equal.<br><br>A client function sets <code>r.setWidth(${w}); r.setHeight(${h});</code> and asserts <code>r.area() == ${w * h}</code>.<br><br>Analyse this using the <strong>Liskov Substitution Principle (LSP)</strong>, explain what actually happens when a <code>Square</code> is passed, and propose a clean redesign.`,
      rubric: [
        { point: 'States LSP: a subclass object must be substitutable wherever its superclass is expected without breaking correctness/contracts.', keywords: ['liskov', 'substitut', 'contract', 'behaviour', 'behavior', 'expect'] },
        { point: `Traces failure: passing Square makes setHeight(${h}) overwrite width to ${h}, yielding area ${h * h} instead of ${w * h}.`, keywords: [String(h * h), String(w * h), 'overwrite', 'area'] },
        { point: 'Identifies violated postcondition/invariant: setting height must leave width independent in mutable Rectangle.', keywords: ['postcondition', 'invariant', 'independent', 'width', 'height'] },
        { point: 'Proposes valid redesign Option A: remove inheritance and make both implement a common Shape abstraction (interface/abstract class).', keywords: ['shape', 'interface', 'abstract', 'common', 'sibling'] },
        { point: 'Proposes valid redesign Option B: make Rectangle/Square immutable (no setters) OR use composition/delegation.', keywords: ['immutable', 'no setter', 'composition', 'final', 'read-only'] },
        { point: 'Concludes that behavioural subtyping in OOP is stricter than mathematical "is-a" classification.', keywords: ['behavioural', 'behavioral', 'mathematical', 'is-a', 'mutation'] },
      ],
    };
  }),

  q('b3-2-14', 'B3.2', 'B3.2.2', 'HL', 'brutal', 3, ['polymorphism', 'constructor-dispatch'], (rng, lang) => {
    const base = randInt(rng, 5, 12);
    const mult = randInt(rng, 2, 4);
    const extra = randInt(rng, 3, 9);
    // Calling overridden method from superclass constructor: in BOTH Python and Java dynamic dispatch picks subclass method!
    // In Java, subclass field `extra` is NOT YET initialized (default 0) when super() runs!
    // In Python, self.bonus isn't assigned yet so AttributeError unless class attribute! So use method returning formula with parameter OR class attr.
    if (lang === 'java') {
      const code = `class Base {
    int total;
    Base(int x) { total = compute(x); }
    int compute(int x) { return x; }
}
class Child extends Base {
    int bonus = ${extra};
    Child(int x) { super(x); }
    @Override int compute(int x) { return x * ${mult} + bonus; }
}
// main:
Child c = new Child(${base});
System.out.println(c.total);`;
      const ans = base * mult; // bonus is still 0 during super(x)!
      return {
        kind: 'short',
        prompt: `Subtle Java trap: calling an overridable method from a superclass constructor. What integer is printed?${codeBlock(code, lang)}`,
        placeholder: 'Enter integer',
        accepted: [String(ans)],
        numeric: { value: ans, tolerance: 0 },
        markscheme: [
          `During <code>super(${base})</code>, dynamic dispatch invokes <code>Child.compute(${base})</code>.`,
          `However, <code>Child</code>'s instance initializer (<code>bonus = ${extra}</code>) has <strong>not run yet</strong>, so <code>bonus</code> is still <code>0</code>!`,
          `Result: ${base} × ${mult} + 0 = ${ans}.`,
        ],
      };
    }
    const code = `class Base:
    def __init__(self, x):
        self.total = self.compute(x)
    def compute(self, x):
        return x

class Child(Base):
    factor = ${mult}
    def __init__(self, x):
        self.bonus = ${extra}
        super().__init__(x)
    def compute(self, x):
        return x * self.factor + self.bonus

c = Child(${base})
print(c.total)`;
    const ans = base * mult + extra;
    return {
      kind: 'short',
      prompt: `Python constructor dispatch trace: what integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `<code>self.bonus = ${extra}</code> runs before <code>super().__init__(${base})</code>.`,
        `Dynamic dispatch inside <code>Base.__init__</code> invokes <code>Child.compute(${base})</code>.`,
        `Result: ${base} × ${mult} + ${extra} = ${ans}.`,
      ],
    };
  }),

  q('b3-2-15', 'B3.2', 'B3.2.5', 'HL', 'brutal', 5, ['observer', 'design-patterns'], (rng) => {
    const subj = pick(rng, ['WeatherStation', 'StockFeed', 'Scoreboard', 'ThermostatHub', 'BuildServer']);
    const obs = pick(rng, ['map widget, chart, and mobile alert', 'portfolio panel, logger, and threshold bot', 'LED wall, web ticker, and audio chime', 'heating valve, phone app, and energy log', 'Slack bot, dashboard, and emailer']);
    return {
      kind: 'structured',
      prompt: `Design an <strong>Observer</strong> pattern architecture for a <code>${subj}</code> that broadcasts updates to three listeners (${obs}). Explain the roles, registration lifecycle, notification flow, and why this yields loose coupling.`,
      rubric: [
        { point: `Identifies ${subj} as the Subject/Publisher storing a collection/list of observers.`, keywords: ['subject', 'publisher', 'list', 'collection', 'store'] },
        { point: 'Defines a common Observer interface/abstract method (e.g., update()).', keywords: ['interface', 'update', 'abstract', 'notify'] },
        { point: 'Includes subscribe/attach and unsubscribe/detach operations.', keywords: ['register', 'attach', 'subscribe', 'unregister', 'detach', 'unsubscribe'] },
        { point: 'On state change, Subject loops through registered observers and calls update().', keywords: ['loop', 'iterate', 'state', 'change', 'notify', 'call'] },
        { point: 'Loose coupling: new observers can be added at runtime without modifying the Subject class.', keywords: ['loose', 'decouple', 'runtime', 'without modifying', 'open'] },
      ],
    };
  }),

  q('b3-2-16', 'B3.2', 'B3.2.3', 'HL', 'brutal', 3, ['abstract-class', 'template-method'], (rng, lang) => {
    const w1 = randInt(rng, 4, 10);
    const w2 = randInt(rng, 4, 10);
    const rate = randInt(rng, 2, 5);
    const fee = randInt(rng, 5, 12);
    // base total = baseCost() + surcharge()
    const total = (w1 * rate + 0) + (w2 * rate + fee);
    const code =
      lang === 'python'
        ? `from abc import ABC, abstractmethod
class Shipment(ABC):
    def __init__(self, kg): self.kg = kg
    def total(self): return self.base() + self.surcharge()
    @abstractmethod
    def base(self): pass
    def surcharge(self): return 0

class Ground(Shipment):
    def base(self): return self.kg * ${rate}

class Express(Shipment):
    def base(self): return self.kg * ${rate}
    def surcharge(self): return ${fee}

print(sum(s.total() for s in [Ground(${w1}), Express(${w2})]))`
        : `abstract class Shipment {
    int kg;
    Shipment(int kg) { this.kg = kg; }
    int total() { return base() + surcharge(); }
    abstract int base();
    int surcharge() { return 0; }
}
class Ground extends Shipment {
    Ground(int kg) { super(kg); }
    int base() { return kg * ${rate}; }
}
class Express extends Shipment {
    Express(int kg) { super(kg); }
    int base() { return kg * ${rate}; }
    @Override int surcharge() { return ${fee}; }
}
// main:
Shipment[] arr = { new Ground(${w1}), new Express(${w2}) };
int sum = 0;
for (Shipment s : arr) sum += s.total();
System.out.println(sum);`;
    return {
      kind: 'short',
      prompt: `Abstract base class template-method trace: what integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(total)],
      numeric: { value: total, tolerance: 0 },
      markscheme: [
        `<code>Ground(${w1}).total()</code> = ${w1} × ${rate} + 0 = ${w1 * rate}.`,
        `<code>Express(${w2}).total()</code> = ${w2} × ${rate} + ${fee} = ${w2 * rate + fee}.`,
        `Sum = ${total}.`,
      ],
    };
  }),

  // --- NIGHTMARE (4) ---
  q('b3-2-17', 'B3.2', 'B3.2.5', 'HL', 'nightmare', 6, ['factory', 'singleton', 'architecture'], (rng) => {
    const dom = pick(rng, [
      { sys: 'payment gateway', kinds: 'Card, Crypto, Voucher' },
      { sys: 'document exporter', kinds: 'PDF, CSV, Markdown' },
      { sys: 'notification dispatcher', kinds: 'Email, SMS, Push' },
      { sys: 'image decoder', kinds: 'PNG, JPEG, WebP' },
    ]);
    return {
      kind: 'structured',
      prompt: `A ${dom.sys} supports multiple formats (${dom.kinds}) and is expected to add two more next year. Currently, 14 files contain duplicated <code>if/else</code> blocks instantiating concrete classes.<br><br>Propose how the <strong>Factory</strong> pattern solves this problem, explain how it supports extensibility, and evaluate why making the entire processor a <strong>Singleton</strong> carries testing and concurrency trade-offs.`,
      rubric: [
        { point: 'Centralizes object creation logic inside a Factory method/class returning a common interface/abstract type.', keywords: ['central', 'factory', 'interface', 'abstract', 'common', 'creation'] },
        { point: 'Eliminates duplicated if/else instantiation blocks across client code.', keywords: ['duplicate', 'if', 'else', 'decouple', 'client'] },
        { point: 'Adding a new format requires minimal localized change (supporting maintainability / open-closed design).', keywords: ['open-closed', 'extend', 'maintain', 'new', 'local'] },
        { point: 'Singleton trade-off 1: hidden global state makes unit testing/mocking harder (test bleed).', keywords: ['global', 'test', 'mock', 'state', 'bleed', 'isolat'] },
        { point: 'Singleton trade-off 2: thread-safety/concurrency issues on lazy initialization.', keywords: ['thread', 'concurren', 'race', 'lock', 'sync'] },
        { point: 'Clear recommendation: use Factory for extensibility and avoid Singleton unless strictly one shared resource is required.', keywords: ['recommend', 'avoid', 'only', 'single', 'resource', 'conclusion'] },
      ],
    };
  }),

  q('b3-2-18', 'B3.2', 'B3.2.1', 'HL', 'nightmare', 4, ['inheritance', 'mro', 'super'], (rng, lang) => {
    const start = randInt(rng, 2, 6);
    const aAdd = randInt(rng, 2, 5);
    const bAdd = randInt(rng, 3, 7);
    const cAdd = randInt(rng, 1, 4);
    if (lang === 'python') {
      // Cooperative diamond MRO: D -> B -> C -> A -> object
      // A returns x + start; C calls super() + cAdd; B calls super() + bAdd; D calls super() + aAdd
      // Each runs ONCE!
      const ans = start + cAdd + bAdd + aAdd;
      const code = `class A:
    def f(self, x): return x + ${start}
class B(A):
    def f(self, x): return super().f(x) + ${bAdd}
class C(A):
    def f(self, x): return super().f(x) + ${cAdd}
class D(B, C):
    def f(self, x): return super().f(x) + ${aAdd}

print(D().f(0))`;
      return {
        kind: 'short',
        prompt: `Diamond inheritance in Python (C3 linearization / MRO): what integer is printed?${codeBlock(code, lang)}`,
        placeholder: 'Enter integer',
        accepted: [String(ans)],
        numeric: { value: ans, tolerance: 0 },
        markscheme: [
          `Python's MRO for <code>D</code> is <code>[D, B, C, A, object]</code>.`,
          `Each class's <code>f</code> executes <strong>exactly once</strong> (no double-counting of <code>A</code>).`,
          `Result: 0 + ${start} + ${cAdd} + ${bAdd} + ${aAdd} = ${ans}.`,
        ],
      };
    }
    // Java: multi-level chain where static counter tracks constructor calls and instance method adds layers
    const ans = (start + bAdd) * 2 + cAdd + 3;
    const code = `class A {
    static int calls = 0;
    int base = ${start};
    A() { calls++; }
    int val() { return base; }
}
class B extends A {
    B() { super(); calls++; }
    @Override int val() { return super.val() + ${bAdd}; }
}
class C extends B {
    C() { super(); calls++; }
    @Override int val() { return super.val() * 2 + ${cAdd}; }
}
// main:
C obj = new C();
System.out.println(obj.val() + C.calls);`;
    return {
      kind: 'short',
      prompt: `Multi-level inheritance, constructor chaining, and <code>super.val()</code> trace in Java: what integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `Constructing <code>C</code> runs <code>C()</code> → <code>B()</code> → <code>A()</code>, incrementing <code>calls</code> 3 times (<code>calls = 3</code>).`,
        `<code>A.val()</code> = ${start} → <code>B.val()</code> = ${start + bAdd} → <code>C.val()</code> = ${(start + bAdd) * 2 + cAdd}.`,
        `Total: ${(start + bAdd) * 2 + cAdd} + 3 = ${ans}.`,
      ],
    };
  }),

  q('b3-2-19', 'B3.2', 'B3.2.2', 'HL', 'nightmare', 6, ['composition-over-inheritance', 'design'], (rng) => {
    const sys = pick(rng, [
      'game characters combining movement style, attack mode, and armour perks',
      'delivery vehicles combining powertrain (EV/hybrid), sensor suite, and cargo bay',
      'report exporters combining layout, compression, and encryption stages',
      'UI widgets combining border style, scroll behaviour, and input validation',
    ]);
    return {
      kind: 'structured',
      prompt: `A team is modelling <em>${sys}</em>. Evaluate the advice <strong>"favour composition over inheritance"</strong> for this system, discussing combinatorial subclass explosion, fragile base classes, runtime flexibility, delegation overhead, and a final architectural recommendation.`,
      rubric: [
        { point: 'Explains combinatorial subclass explosion when axes vary independently (e.g., M × N × K subclasses).', keywords: ['explosion', 'combinat', 'multiply', 'subclass', 'axis', 'feature'] },
        { point: 'Explains the fragile base class problem (superclass edits silently breaking subclasses).', keywords: ['fragile', 'base', 'break', 'ripple', 'tight', 'couple'] },
        { point: 'Explains composition enables swapping behaviours at runtime via strategy/delegate fields.', keywords: ['runtime', 'swap', 'dynamic', 'strategy', 'inject', 'flexib'] },
        { point: 'Notes trade-off: extra delegation boilerplate/indirection and more small objects to wire.', keywords: ['boilerplate', 'delegate', 'indirection', 'wiring', 'overhead'] },
        { point: 'Notes inheritance remains appropriate for true, stable "is-a" taxonomies or thin shared contracts.', keywords: ['is-a', 'stable', 'interface', 'abstract', 'taxonomy'] },
        { point: 'Concludes clearly recommending composition for orthogonal varying features.', keywords: ['recommend', 'composition', 'conclusion', 'therefore'] },
      ],
    };
  }),

  q('b3-2-20', 'B3.2', 'B3.2.4', 'HL', 'nightmare', 4, ['observer', 'trace'], (rng, lang) => {
    const v1 = randInt(rng, 5, 12);
    const v2 = randInt(rng, 10, 20);
    const threshold = randInt(rng, 8, 15);
    const m1 = randInt(rng, 2, 3);
    const m2 = randInt(rng, 1, 2);
    // Notify 1 with v1: A adds v1*m1; B adds v1*m2 if v1 >= threshold
    // Then unsubscribe B if v1 >= threshold; else B stays subscribed for v2!
    let total = 0;
    total += v1 * m1;
    let bSubscribed = true;
    if (v1 >= threshold) {
      total += v1 * m2;
      bSubscribed = false;
    }
    total += v2 * m1;
    if (bSubscribed && v2 >= threshold) {
      total += v2 * m2;
    }
    const code =
      lang === 'python'
        ? `class Hub:
    def __init__(self):
        self.subs = []
        self.total = 0
    def set_val(self, v):
        for s in list(self.subs):
            s(self, v)

def obs_a(hub, v):
    hub.total += v * ${m1}

def obs_b(hub, v):
    if v >= ${threshold}:
        hub.total += v * ${m2}
        hub.subs.remove(obs_b)

h = Hub()
h.subs = [obs_a, obs_b]
h.set_val(${v1})
h.set_val(${v2})
print(h.total)`
        : `interface Obs { void update(Hub h, int v); }
class Hub {
    List<Obs> subs = new ArrayList<>();
    int total = 0;
    void setVal(int v) {
        for (Obs s : new ArrayList<>(subs)) s.update(this, v);
    }
}
// obsA: h.total += v * ${m1};
// obsB: if (v >= ${threshold}) { h.total += v * ${m2}; h.subs.remove(this); }
// main:
Hub h = new Hub();
h.subs.add(obsA); h.subs.add(obsB);
h.setVal(${v1});
h.setVal(${v2});
System.out.println(h.total);`;
    return {
      kind: 'short',
      prompt: `Observer cascade trace (threshold ${threshold}, snapshot iteration so removal is safe). What integer is printed?${codeBlock(code, lang)}`,
      placeholder: 'Enter integer',
      accepted: [String(total)],
      numeric: { value: total, tolerance: 0 },
      markscheme: [
        `Call 1 (<code>v = ${v1}</code>): <code>obsA</code> adds ${v1 * m1}. ${v1 >= threshold ? `<code>obsB</code> fires (+${v1 * m2}) and unsubscribes itself.` : `<code>obsB</code> does not trigger (stays subscribed).`}`,
        `Call 2 (<code>v = ${v2}</code>): <code>obsA</code> adds ${v2 * m1}. ${!bSubscribed ? `<code>obsB</code> is already unsubscribed.` : v2 >= threshold ? `<code>obsB</code> fires (+${v2 * m2}) and unsubscribes.` : `<code>obsB</code> does not trigger.`}`,
        `Final <code>total = ${total}</code>.`,
      ],
    };
  }),
];
