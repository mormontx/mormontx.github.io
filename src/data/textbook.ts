/**
 * The shape of the Digital Textbook: units, sections and topics, following
 * the numbering of the IB DP Computer Science syllabus (first assessment
 * 2027). Titles are this book's own; only the codes, command terms and
 * teaching hours come from the guide. Everything that lists the contents
 * (left panel, chapter openers, topic headers) reads from here.
 */
export interface Topic {
  code: string;
  title: string;
  term: string;
  hl?: boolean;
}
export interface Section {
  code: string;
  title: string;
  hl?: boolean;
  topics: Topic[];
}
export interface Unit {
  code: string;
  title: string;
  theme: 'A' | 'B';
  sl: number;
  hl: number;
  hlOnly?: boolean;
  question: string;
  blurb: string;
  sections: Section[];
  /** Questions that join this unit to others: [question, unit codes]. */
  links: [string, string[]][];
}

export const THEMES = {
  A: 'Concepts of computer science',
  B: 'Computational thinking and problem-solving',
} as const;

export const TEXTBOOK_TABS = [
  { key: 'cover', href: '/textbook/', long: 'Digital Textbook', short: 'Book' },
  { key: 'A', href: '/textbook/a1/', long: 'Theme A · Concepts', short: 'Theme A' },
  { key: 'B', href: '/textbook/b1/', long: 'Theme B · Problem-solving', short: 'Theme B' },
  { key: 'glossary', href: '/textbook/glossary/', long: 'Glossary', short: 'Glossary' },
  { key: 'monster', href: '/textbook/monster/', long: 'Computer Science Monster', short: 'CS Monster' },
];

const t = (code: string, term: string, title: string, hl = false): Topic => ({ code, term, title, hl });

export const UNITS: Unit[] = [
  {
    code: 'A1',
    title: 'Computer fundamentals',
    theme: 'A',
    sl: 11,
    hl: 18,
    question: 'What has to happen, from the switches in the chip up to the operating system, for a computer to work at all?',
    blurb: 'Open the machine: how a processor runs one instruction, how everything becomes ones and zeros, and how an operating system shares it all out.',
    sections: [
      {
        code: 'A1.1',
        title: 'Computer hardware and operation',
        topics: [
          t('A1.1.1', 'Describe', 'Inside the CPU'),
          t('A1.1.2', 'Describe', 'What a GPU is for'),
          t('A1.1.3', 'Explain', 'CPU and GPU compared', true),
          t('A1.1.4', 'Explain', 'Primary memory and cache'),
          t('A1.1.5', 'Describe', 'The fetch–decode–execute cycle'),
          t('A1.1.6', 'Describe', 'Pipelining in multi-core processors', true),
          t('A1.1.7', 'Describe', 'Secondary storage'),
          t('A1.1.8', 'Describe', 'Compression'),
          t('A1.1.9', 'Describe', 'Cloud services: SaaS, PaaS, IaaS'),
        ],
      },
      {
        code: 'A1.2',
        title: 'Data representation and computer logic',
        topics: [
          t('A1.2.1', 'Describe', 'Binary, decimal and hexadecimal'),
          t('A1.2.2', 'Explain', 'Storing everything in binary'),
          t('A1.2.3', 'Describe', 'Logic gates'),
          t('A1.2.4', 'Construct', 'Truth tables and Karnaugh maps'),
          t('A1.2.5', 'Construct', 'Logic diagrams and Boolean algebra'),
        ],
      },
      {
        code: 'A1.3',
        title: 'Operating systems and control systems',
        topics: [
          t('A1.3.1', 'Describe', 'What an operating system is for'),
          t('A1.3.2', 'Describe', 'What an operating system does'),
          t('A1.3.3', 'Compare', 'Scheduling'),
          t('A1.3.4', 'Evaluate', 'Polling and interrupts'),
          t('A1.3.5', 'Explain', 'Multitasking, contention and deadlock', true),
          t('A1.3.6', 'Describe', 'Parts of a control system', true),
          t('A1.3.7', 'Explain', 'Control systems in the world', true),
        ],
      },
      {
        code: 'A1.4',
        title: 'Translation',
        hl: true,
        topics: [t('A1.4.1', 'Evaluate', 'Interpreters and compilers', true)],
      },
    ],
    links: [
      ['Training a model keeps a computer busy for hours. How does the operating system’s multitasking help, and when does it get in the way?', ['A4']],
      ['How could you build an if-statement out of logic gates?', ['B2']],
      ['A busy server handles thousands of requests at once. Where does scheduling come into it?', ['A2']],
      ['If the operating system shares out memory badly, what would someone using the network notice?', ['A2']],
      ['Why is a chip designed for drawing games so good at other work?', ['A4']],
      ['Theory of knowledge: who is responsible when a computer system causes harm: its designer, its owner or its user?', []],
    ],
  },
  {
    code: 'A2',
    title: 'Networks',
    theme: 'A',
    sl: 11,
    hl: 18,
    question: 'What ideas make it possible for billions of different machines to exchange data reliably and safely?',
    blurb: 'Follow a message from one screen to another: the devices it passes, the protocols that carry it, and the people trying to read or stop it.',
    sections: [
      {
        code: 'A2.1',
        title: 'Network fundamentals',
        topics: [
          t('A2.1.1', 'Describe', 'Kinds of network'),
          t('A2.1.2', 'Describe', 'Modern digital infrastructure'),
          t('A2.1.3', 'Describe', 'Network devices'),
          t('A2.1.4', 'Describe', 'Protocols'),
          t('A2.1.5', 'Describe', 'The TCP/IP model', true),
        ],
      },
      {
        code: 'A2.2',
        title: 'Network architecture',
        topics: [
          t('A2.2.1', 'Describe', 'Topologies: star, mesh, hybrid'),
          t('A2.2.2', 'Describe', 'What servers do', true),
          t('A2.2.3', 'Compare and contrast', 'Client–server and peer-to-peer'),
          t('A2.2.4', 'Explain', 'Segmentation, subnets and VLANs'),
        ],
      },
      {
        code: 'A2.3',
        title: 'Data transmission',
        topics: [
          t('A2.3.1', 'Describe', 'IP addresses and NAT'),
          t('A2.3.2', 'Compare', 'Fibre, copper and wireless'),
          t('A2.3.3', 'Explain', 'Packet switching'),
          t('A2.3.4', 'Explain', 'Static and dynamic routing', true),
        ],
      },
      {
        code: 'A2.4',
        title: 'Network security',
        topics: [
          t('A2.4.1', 'Discuss', 'How well do firewalls work?'),
          t('A2.4.2', 'Describe', 'Vulnerabilities and attacks', true),
          t('A2.4.3', 'Describe', 'Countermeasures', true),
          t('A2.4.4', 'Describe', 'Encryption and digital certificates'),
        ],
      },
    ],
    links: [
      ['Is data protected the same way when it is moving through a network as when it is sitting in a database?', ['A3']],
      ['What would cloud computing look like without fast networks?', ['A1']],
      ['Where do binary and hexadecimal show up in addresses and packets?', ['A1', 'B2']],
      ['Theory of knowledge: should the same ethical rules cover sending someone’s data and learning from it?', ['A4']],
      ['How does a slow link change the way a database should be designed?', ['A3']],
      ['Could a model trained on traffic spot an attack before a person does?', ['A4']],
    ],
  },
  {
    code: 'A3',
    title: 'Databases',
    theme: 'A',
    sl: 11,
    hl: 18,
    question: 'How should data be organized so that it stays correct, can be found quickly and can be trusted by many people at once?',
    blurb: 'Turn a messy spreadsheet into a sound database, then ask it questions in SQL. Every query in this unit runs live on the page.',
    sections: [
      { code: 'A3.1', title: 'Database fundamentals', topics: [t('A3.1.1', 'Explain', 'Relational databases')] },
      {
        code: 'A3.2',
        title: 'Database design',
        topics: [
          t('A3.2.1', 'Describe', 'Three levels of schema'),
          t('A3.2.2', 'Construct', 'Entity relationship diagrams'),
          t('A3.2.3', 'Outline', 'Data types'),
          t('A3.2.4', 'Construct', 'Tables and keys'),
          t('A3.2.5', 'Explain', 'Normal forms'),
          t('A3.2.6', 'Construct', 'Normalizing to 3NF'),
          t('A3.2.7', 'Evaluate', 'When to denormalize'),
        ],
      },
      {
        code: 'A3.3',
        title: 'Database programming',
        topics: [
          t('A3.3.1', 'Outline', 'DDL and DML'),
          t('A3.3.2', 'Construct', 'Queries across two tables'),
          t('A3.3.3', 'Explain', 'Changing data, and what it costs'),
          t('A3.3.4', 'Construct', 'Aggregate functions', true),
          t('A3.3.5', 'Describe', 'Views', true),
          t('A3.3.6', 'Describe', 'Transactions and ACID', true),
        ],
      },
      {
        code: 'A3.4',
        title: 'Alternative databases and data warehouses',
        hl: true,
        topics: [
          t('A3.4.1', 'Outline', 'Beyond the relational model', true),
          t('A3.4.2', 'Explain', 'Data warehouses', true),
          t('A3.4.3', 'Explain', 'OLAP and data mining', true),
          t('A3.4.4', 'Describe', 'Distributed databases', true),
        ],
      },
    ],
    links: [
      ['What would you have to do to a school database before a model could learn from it?', ['A4']],
      ['In SQL you say what you want; in Python you say how to get it. Which is harder to get right?', ['B2']],
      ['How much does a distributed database depend on the network under it?', ['A2']],
      ['What could machine learning add to a database that SQL cannot?', ['A4']],
      ['How does a program written in Python or Java talk to a database?', ['B2']],
    ],
  },
  {
    code: 'A4',
    title: 'Machine learning',
    theme: 'A',
    sl: 5,
    hl: 18,
    question: 'How do we build models that are accurate, and how do we make sure they are also fair?',
    blurb: 'Learn from data instead of rules: drag points, move thresholds and train clusters, then ask who might be harmed when the model is wrong.',
    sections: [
      {
        code: 'A4.1',
        title: 'Machine learning fundamentals',
        topics: [t('A4.1.1', 'Describe', 'Kinds of machine learning'), t('A4.1.2', 'Describe', 'Hardware for machine learning')],
      },
      {
        code: 'A4.2',
        title: 'Data preprocessing',
        hl: true,
        topics: [
          t('A4.2.1', 'Describe', 'Cleaning data', true),
          t('A4.2.2', 'Describe', 'Choosing features', true),
          t('A4.2.3', 'Describe', 'Reducing dimensions', true),
        ],
      },
      {
        code: 'A4.3',
        title: 'Machine learning approaches',
        hl: true,
        topics: [
          t('A4.3.1', 'Explain', 'Linear regression', true),
          t('A4.3.2', 'Explain', 'Classification: K-NN and decision trees', true),
          t('A4.3.3', 'Explain', 'Measuring and tuning a model', true),
          t('A4.3.4', 'Describe', 'Clustering', true),
          t('A4.3.5', 'Describe', 'Association rules', true),
          t('A4.3.6', 'Describe', 'Reinforcement learning', true),
          t('A4.3.7', 'Describe', 'Genetic algorithms', true),
          t('A4.3.8', 'Outline', 'Artificial neural networks', true),
          t('A4.3.9', 'Describe', 'Convolutional neural networks', true),
          t('A4.3.10', 'Explain', 'Choosing a model', true),
        ],
      },
      {
        code: 'A4.4',
        title: 'Ethical considerations',
        topics: [t('A4.4.1', 'Discuss', 'The ethics of machine learning'), t('A4.4.2', 'Discuss', 'Computing in daily life')],
      },
    ],
    links: [
      ['Could a model learn to route network traffic better than fixed rules?', ['A2']],
      ['How is asking a database a question different from asking a trained model one?', ['A3', 'B2']],
      ['Theory of knowledge: if a model’s predictions are accurate but nobody can explain them, do we know something?', []],
      ['What do GPUs and cloud platforms change about who can train a large model?', ['A1']],
      ['Can machine learning find weaknesses in a network, and who else could use it to do so?', ['A2']],
    ],
  },
  {
    code: 'B1',
    title: 'Computational thinking',
    theme: 'B',
    sl: 5,
    hl: 5,
    question: 'How do you turn a messy problem from real life into something a computer can help with?',
    blurb: 'Before any code: say exactly what the problem is, break it up, spot what repeats, and draw the steps.',
    sections: [
      {
        code: 'B1.1',
        title: 'Approaches to computational thinking',
        topics: [
          t('B1.1.1', 'Construct', 'Specifying a problem'),
          t('B1.1.2', 'Describe', 'Four ways of thinking'),
          t('B1.1.3', 'Explain', 'Computational thinking at work'),
          t('B1.1.4', 'Trace', 'Flowcharts'),
        ],
      },
    ],
    links: [
      ['How does spotting patterns help someone recognize different kinds of network traffic?', ['A2']],
      ['Where can you see decomposition and abstraction in a finished program?', ['B2']],
    ],
  },
  {
    code: 'B2',
    title: 'Programming',
    theme: 'B',
    sl: 40,
    hl: 42,
    question: 'How do we use code to solve problems, and how do we know that it works?',
    blurb: 'The biggest unit in the course, in Python and Java side by side: variables, data structures, control flow, algorithms and files.',
    sections: [
      {
        code: 'B2.1',
        title: 'Programming fundamentals',
        topics: [
          t('B2.1.1', 'Construct', 'Variables, types and scope'),
          t('B2.1.2', 'Construct', 'Working with strings'),
          t('B2.1.3', 'Describe', 'Handling exceptions'),
          t('B2.1.4', 'Construct', 'Debugging'),
        ],
      },
      {
        code: 'B2.2',
        title: 'Data structures',
        topics: [
          t('B2.2.1', 'Compare', 'Static and dynamic structures'),
          t('B2.2.2', 'Construct', 'Arrays and lists'),
          t('B2.2.3', 'Explain', 'Stacks'),
          t('B2.2.4', 'Explain', 'Queues'),
        ],
      },
      {
        code: 'B2.3',
        title: 'Programming constructs',
        topics: [
          t('B2.3.1', 'Construct', 'Sequence'),
          t('B2.3.2', 'Construct', 'Selection'),
          t('B2.3.3', 'Construct', 'Iteration'),
          t('B2.3.4', 'Construct', 'Functions and modules'),
        ],
      },
      {
        code: 'B2.4',
        title: 'Programming algorithms',
        topics: [
          t('B2.4.1', 'Describe', 'Efficiency and Big O'),
          t('B2.4.2', 'Construct', 'Linear and binary search'),
          t('B2.4.3', 'Construct', 'Bubble sort and selection sort'),
          t('B2.4.4', 'Explain', 'Recursion', true),
          t('B2.4.5', 'Construct', 'Writing and tracing recursion', true),
        ],
      },
      { code: 'B2.5', title: 'File processing', topics: [t('B2.5.1', 'Construct', 'Reading and writing files')] },
    ],
    links: [
      ['Writing a SQL query involves no loops. Is it still computational thinking?', ['A3']],
      ['Why does it matter to the computer’s memory where a variable is declared?', ['A1']],
      ['When a data set has a billion rows, how much does the choice of algorithm matter?', ['A4']],
      ['Where would you find a queue inside a router?', ['A2']],
      ['A network can be drawn as a graph of points and lines. What could graph theory from your mathematics course tell you about it?', ['A2', 'A4']],
    ],
  },
  {
    code: 'B3',
    title: 'Object-oriented programming',
    theme: 'B',
    sl: 7,
    hl: 23,
    question: 'When is it worth modelling a problem as a set of objects, and when is it not?',
    blurb: 'Design programs as collections of objects that look after their own data, then (at HL) as families of classes that share it.',
    sections: [
      {
        code: 'B3.1',
        title: 'OOP with a single class',
        topics: [
          t('B3.1.1', 'Evaluate', 'The ideas behind OOP'),
          t('B3.1.2', 'Construct', 'Designing classes with UML'),
          t('B3.1.3', 'Distinguish', 'Static and instance members'),
          t('B3.1.4', 'Construct', 'Classes, constructors and objects'),
          t('B3.1.5', 'Explain', 'Encapsulation'),
        ],
      },
      {
        code: 'B3.2',
        title: 'OOP with multiple classes',
        hl: true,
        topics: [
          t('B3.2.1', 'Explain', 'Inheritance', true),
          t('B3.2.2', 'Construct', 'Polymorphism', true),
          t('B3.2.3', 'Explain', 'Abstraction and abstract classes', true),
          t('B3.2.4', 'Explain', 'Composition and aggregation', true),
          t('B3.2.5', 'Explain', 'Design patterns', true),
        ],
      },
    ],
    links: [
      ['How does a class compare with a table, and an object with a row?', ['A3']],
      ['Would a twenty-line program be better with classes in it?', ['B2']],
      ['Machine-learning libraries are built from classes. What do they gain?', ['A4']],
      ['How is hiding an object’s data like hiding a network behind a firewall?', ['A2']],
    ],
  },
  {
    code: 'B4',
    title: 'Abstract data types',
    theme: 'B',
    sl: 0,
    hl: 23,
    hlOnly: true,
    question: 'Given a problem, how do you decide which kind of structure should hold its data?',
    blurb: 'Lists that link, trees that sort themselves and tables that find anything in one step. Build each one by hand on the page.',
    sections: [
      {
        code: 'B4.1',
        title: 'Fundamentals of ADTs',
        hl: true,
        topics: [
          t('B4.1.1', 'Explain', 'What an ADT is', true),
          t('B4.1.2', 'Evaluate', 'Linked lists', true),
          t('B4.1.3', 'Construct', 'Building linked lists', true),
          t('B4.1.4', 'Explain', 'Binary search trees', true),
          t('B4.1.5', 'Construct', 'Sets', true),
          t('B4.1.6', 'Explain', 'Hash tables', true),
        ],
      },
    ],
    links: [
      ['Which structure would you use to line up interrupts waiting for the CPU?', ['A1']],
      ['Which structures does a router need to look up addresses quickly?', ['A2']],
      ['How could a set or a hash table speed up work on a large file?', ['B2']],
      ['Quicksort splits a list around a pivot. Where have you seen that split before in this unit?', ['B2']],
    ],
  },
];

export const slug = (code: string) => code.toLowerCase().replace(/\./g, '-');
export const unitHref = (code: string) => `/textbook/${slug(code)}/`;
export const sectionHref = (code: string) => `/textbook/${slug(code).split('-')[0]}/${slug(code)}/`;
/** A topic lives on its section's page: A1.1.4 → /textbook/a1/a1-1/#a1-1-4 */
export const topicHref = (code: string) => `${sectionHref(code.split('.').slice(0, 2).join('.'))}#${slug(code)}`;

export const SECTIONS = UNITS.flatMap((u) => u.sections.map((s) => ({ ...s, unit: u })));
export const TOPICS = new Map(SECTIONS.flatMap((s) => s.topics.map((tp) => [tp.code, tp] as const)));
