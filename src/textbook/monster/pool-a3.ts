import { codeBlock, mcq, pick, q, randInt, type MonsterTemplate } from './types';

interface DomainInfo {
  name: string;
  parent: string;
  parentPk: string;
  parentAttr: string;
  parentAttr2: string;
  child: string;
  childPk: string;
  childAttr: string;
  junction: string;
  junctionMetric: string;
  sampleParents: string[];
  sampleChildren: string[];
}

const DOMAINS: readonly DomainInfo[] = [
  {
    name: 'School',
    parent: 'Student',
    parentPk: 'student_id',
    parentAttr: 'full_name',
    parentAttr2: 'year_group',
    child: 'Course',
    childPk: 'course_id',
    childAttr: 'course_title',
    junction: 'Enrolment',
    junctionMetric: 'grade',
    sampleParents: ['Ana', 'Ben', 'Cem', 'Dalia', 'Eren', 'Farida', 'Gabi', 'Hana'],
    sampleChildren: ['Physics', 'History', 'Economics', 'Biology', 'Chemistry'],
  },
  {
    name: 'Hospital',
    parent: 'Patient',
    parentPk: 'patient_id',
    parentAttr: 'patient_name',
    parentAttr2: 'ward_code',
    child: 'Doctor',
    childPk: 'doctor_id',
    childAttr: 'specialty',
    junction: 'Appointment',
    junctionMetric: 'fee',
    sampleParents: ['Lina', 'Marco', 'Nadia', 'Omar', 'Priya', 'Quinn', 'Rosa', 'Sam'],
    sampleChildren: ['Cardiology', 'Neurology', 'Paediatrics', 'Oncology', 'Orthopaedics'],
  },
  {
    name: 'Library',
    parent: 'Member',
    parentPk: 'member_id',
    parentAttr: 'member_name',
    parentAttr2: 'membership_tier',
    child: 'Book',
    childPk: 'book_id',
    childAttr: 'title',
    junction: 'Loan',
    junctionMetric: 'days_borrowed',
    sampleParents: ['Tessa', 'Umar', 'Vera', 'Will', 'Xena', 'Yusuf', 'Zara', 'Arun'],
    sampleChildren: ['Dune', 'Sapiens', 'Hamlet', 'Solaris', 'Foundation'],
  },
  {
    name: 'E-commerce',
    parent: 'Customer',
    parentPk: 'customer_id',
    parentAttr: 'customer_name',
    parentAttr2: 'country',
    child: 'Product',
    childPk: 'product_id',
    childAttr: 'product_name',
    junction: 'OrderLine',
    junctionMetric: 'quantity',
    sampleParents: ['Clara', 'Diego', 'Eli', 'Fiona', 'Goran', 'Hui', 'Iris', 'Jonas'],
    sampleChildren: ['Keyboard', 'Monitor', 'Webcam', 'Headset', 'Lamp'],
  },
  {
    name: 'Airline',
    parent: 'Passenger',
    parentPk: 'passenger_id',
    parentAttr: 'passenger_name',
    parentAttr2: 'loyalty_tier',
    child: 'Flight',
    childPk: 'flight_id',
    childAttr: 'destination',
    junction: 'Booking',
    junctionMetric: 'fare',
    sampleParents: ['Kira', 'Leo', 'Maya', 'Noah', 'Olga', 'Paolo', 'Rina', 'Tariq'],
    sampleChildren: ['Tokyo', 'Lisbon', 'Nairobi', 'Toronto', 'Seoul'],
  },
  {
    name: 'Wildlife Survey',
    parent: 'Ranger',
    parentPk: 'ranger_id',
    parentAttr: 'ranger_name',
    parentAttr2: 'region',
    child: 'Species',
    childPk: 'species_id',
    childAttr: 'common_name',
    junction: 'Sighting',
    junctionMetric: 'count_seen',
    sampleParents: ['Bram', 'Sora', 'Mila', 'Dev', 'Freya', 'Hugo', 'Ines', 'Koa'],
    sampleChildren: ['Lynx', 'Condor', 'Tapir', 'Osprey', 'Ibex'],
  },
  {
    name: 'Inventory',
    parent: 'Warehouse',
    parentPk: 'warehouse_id',
    parentAttr: 'location',
    parentAttr2: 'manager_name',
    child: 'Item',
    childPk: 'item_id',
    childAttr: 'sku_label',
    junction: 'StockEntry',
    junctionMetric: 'units',
    sampleParents: ['NorthHub', 'DockA', 'WestBay', 'Central', 'EastGate', 'SouthDep'],
    sampleChildren: ['Valve', 'Sensor', 'Bracket', 'Motor', 'Cable'],
  },
];

const round2 = (n: number): number => Math.round(n * 100) / 100;

export const POOL_A3: MonsterTemplate[] = [
  // ===========================================================================
  // SECTION A3.1 — Databases: Features, Benefits & Limitations (20, all SL)
  // Diffs: 4 easy, 4 medium, 4 hard, 4 brutal, 4 nightmare
  // Kinds: 10 mcq, 5 short, 5 structured
  // ===========================================================================
  q('a3-1-01', 'A3.1', 'A3.1.1', 'SL', 'easy', 1, ['primary-key', 'features'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `In a <strong>${d.name}</strong> relational database, which rule must hold for the primary key <code>${d.parentPk}</code> in table <code>${d.parent}</code>?`,
      'Every row must have a unique, non-NULL value for that field.',
      [
        'Values may repeat as long as another column differs.',
        'The field must always contain alphabetic characters rather than integers.',
        'At least one record must store NULL to represent a default entry.',
      ],
      [
        `A primary key uniquely identifies each record in <code>${d.parent}</code>.`,
        'It cannot contain duplicates and cannot be NULL (entity integrity).',
      ],
    );
  }),

  q('a3-1-02', 'A3.1', 'A3.1.1', 'SL', 'easy', 1, ['foreign-key', 'relationships'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `Table <code>${d.junction}</code> stores <code>${d.parentPk}</code>, which matches the primary key of table <code>${d.parent}</code>. What role does <code>${d.parentPk}</code> play inside <code>${d.junction}</code>?`,
      'Foreign key — it links each row to a specific record in the parent table and may repeat.',
      [
        'Surrogate key — it must be randomly hashed and never match another table.',
        'Secondary attribute — it cannot be indexed or used in a JOIN condition.',
        'Domain key — it forces every row in the parent table to be unique by deleting duplicates.',
      ],
      [
        `A foreign key in <code>${d.junction}</code> holds a primary key value from <code>${d.parent}</code>.`,
        'Unlike a primary key, foreign key values can repeat across rows (one-to-many).',
      ],
    );
  }),

  q('a3-1-03', 'A3.1', 'A3.1.1', 'SL', 'easy', 1, ['terminology', 'relation'], (rng) => {
    const d = pick(rng, DOMAINS);
    const mode = pick(rng, [
      { ask: 'one row representing a single instance', ans: 'Record (tuple)', d: ['Field (attribute)', 'Schema (relation)', 'Primary key'] },
      { ask: 'one column storing one fact about every entry', ans: 'Field (attribute)', d: ['Record (tuple)', 'Table (relation)', 'Foreign key'] },
      { ask: 'an entire table describing one kind of entity', ans: 'Relation (table)', d: ['Record (tuple)', 'Field (attribute)', 'Constraint'] },
    ]);
    return mcq(
      rng,
      `In the <strong>${d.name}</strong> database table <code>${d.parent}</code>, what is the formal relational term for <em>${mode.ask}</em>?`,
      mode.ans,
      [mode.d[0], mode.d[1], mode.d[2]],
      [`A relation is a table; each row is a record (tuple); each column is a field (attribute).`],
    );
  }),

  q('a3-1-04', 'A3.1', 'A3.1.1', 'SL', 'easy', 2, ['counting', 'table-structure'], (rng) => {
    const d = pick(rng, DOMAINS);
    const numRows = randInt(rng, 4, 6);
    const extraCol = randInt(rng, 0, 1) === 1;
    const rows = Array.from({ length: numRows }, (_, i) => {
      const p = d.sampleParents[i % d.sampleParents.length];
      const base = `${100 + i} | ${p} | ${i + 1}`;
      return extraCol ? `${base} | Active` : base;
    });
    const header = extraCol
      ? `${d.parentPk} | ${d.parentAttr} | ${d.parentAttr2} | status`
      : `${d.parentPk} | ${d.parentAttr} | ${d.parentAttr2}`;
    const numCols = extraCol ? 4 : 3;
    const askCells = randInt(rng, 0, 1) === 1;
    const answer = askCells ? numRows * numCols : numRows + numCols;
    const label = askCells ? 'data cells (excluding header)' : 'records plus fields combined (rows + columns)';
    return {
      kind: 'short',
      prompt: `Consider this <strong>${d.name}</strong> relation <code>${d.parent}</code>:${codeBlock([header, ...rows].join('\n'), 'text')}How many total <strong>${label}</strong> are in this table?`,
      placeholder: 'Enter an integer',
      accepted: [String(answer)],
      numeric: { value: answer, tolerance: 0 },
      markscheme: [
        `Records (rows excluding header) = ${numRows}; fields (columns) = ${numCols}.`,
        askCells ? `Total data cells = ${numRows} × ${numCols} = ${answer}.` : `Rows + columns = ${numRows} + ${numCols} = ${answer}.`,
      ],
    };
  }),

  q('a3-1-05', 'A3.1', 'A3.1.1', 'SL', 'medium', 2, ['composite-key', 'many-to-many'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `In the <strong>${d.name}</strong> database, a <code>${d.parent}</code> can link to many <code>${d.child}</code> records, and each <code>${d.child}</code> links to many <code>${d.parent}</code> records. In the table <code>${d.junction}(${d.parentPk}, ${d.childPk}, ${d.junctionMetric})</code>, why is <code>(${d.parentPk}, ${d.childPk})</code> chosen as a <strong>composite primary key</strong>?`,
      `Neither ${d.parentPk} nor ${d.childPk} is unique on its own, but each pair uniquely identifies one link.`,
      [
        'Because relational databases forbid integer columns from being single-field primary keys.',
        `So that ${d.junctionMetric} can automatically be stored as NULL.`,
        `To eliminate the need for any foreign key constraints back to ${d.parent} or ${d.child}.`,
      ],
      [
        `One ${d.parent} appears in multiple rows of <code>${d.junction}</code>, and so does one ${d.child}.`,
        'Combining both columns ensures each pairing is unique (assuming one row per pair).',
      ],
    );
  }),

  q('a3-1-06', 'A3.1', 'A3.1.1', 'SL', 'medium', 2, ['primary-key', 'natural-vs-surrogate'], (rng) => {
    const d = pick(rng, DOMAINS);
    const badAttr = pick(rng, ['phone number', 'email address', 'full name']);
    return mcq(
      rng,
      `A designer for ${/^[aeiou]/i.test(d.name) ? 'an' : 'a'} <strong>${d.name}</strong> system proposes using a person's <strong>${badAttr}</strong> as the primary key of <code>${d.parent}</code> instead of <code>${d.parentPk}</code>. Why is that usually a poor choice?`,
      `A ${badAttr} can change over time, may be missing or shared, and causes cascading updates in foreign keys.`,
      [
        `Database engines cannot index text or ${badAttr} columns efficiently.`,
        `SQL forbids SELECT queries on tables whose primary key is not named <code>id</code>.`,
        `Storing a ${badAttr} automatically converts the table into a NoSQL document.`,
      ],
      [
        'A good primary key is unique, non-NULL, and stable (never needs changing).',
        `A person's ${badAttr} violates stability (and sometimes uniqueness or completeness).`,
      ],
    );
  }),

  q('a3-1-07', 'A3.1', 'A3.1.1', 'SL', 'medium', 2, ['foreign-key', 'schema'], (rng) => {
    const d = pick(rng, DOMAINS);
    const oneToManyCount = randInt(rng, 2, 4);
    const manyToManyCount = randInt(rng, 1, 3);
    const totalFk = oneToManyCount + manyToManyCount * 2;
    return {
      kind: 'short',
      prompt: `A <strong>${d.name}</strong> relational schema has <strong>${oneToManyCount}</strong> one-to-many (1:N) relationships and <strong>${manyToManyCount}</strong> many-to-many (M:N) relationships (each resolved with a junction table). Assuming each relationship uses single-column keys, how many <strong>foreign key columns</strong> in total exist across the schema?`,
      placeholder: 'Enter an integer',
      accepted: [String(totalFk)],
      numeric: { value: totalFk, tolerance: 0 },
      markscheme: [
        `Each 1:N relationship adds 1 foreign key on the "many" side → ${oneToManyCount} FK(s).`,
        `Each M:N junction table splits into two 1:N relationships, adding 2 foreign keys → ${manyToManyCount} × 2 = ${manyToManyCount * 2} FK(s).`,
        `Total = ${oneToManyCount} + ${manyToManyCount * 2} = ${totalFk}.`,
      ],
    };
  }),

  q('a3-1-08', 'A3.1', 'A3.1.1', 'SL', 'medium', 4, ['primary-key', 'foreign-key', 'distinguish'], (rng) => {
    const d = pick(rng, DOMAINS);
    return {
      kind: 'structured',
      prompt: `Using the <strong>${d.name}</strong> database (<code>${d.parent}</code>, <code>${d.junction}</code>, <code>${d.child}</code>), distinguish between a <strong>primary key</strong> and a <strong>foreign key</strong>, giving a concrete example from this schema.`,
      rubric: [
        {
          point: 'Primary key uniquely identifies each record in its own table and cannot be NULL.',
          keywords: ['unique', 'identif', 'null', 'own table', 'empty'],
        },
        {
          point: 'Foreign key stores a primary key value from another table to create a relationship/link.',
          keywords: ['another table', 'other table', 'parent', 'link', 'referenc', 'match'],
        },
        {
          point: 'States foreign key values may repeat (whereas primary key values may not).',
          keywords: ['repeat', 'duplicat', 'multiple', 'many'],
        },
        {
          point: `Gives a valid schema example (e.g., ${d.parentPk} is PK in ${d.parent} and FK in ${d.junction}).`,
          keywords: [d.parentPk.toLowerCase(), d.childPk.toLowerCase(), d.parent.toLowerCase(), d.junction.toLowerCase(), d.child.toLowerCase()],
        },
      ],
    };
  }),

  q('a3-1-09', 'A3.1', 'A3.1.1', 'SL', 'hard', 2, ['anomalies', 'flat-file'], (rng) => {
    const d = pick(rng, DOMAINS);
    const parentSample = pick(rng, d.sampleParents);
    const childSample = pick(rng, d.sampleChildren);
    const scenario = pick(rng, [
      {
        text: `<code>${parentSample}</code> is the only ${d.parent.toLowerCase()} linked to <code>${childSample}</code>. Deleting <code>${parentSample}</code>'s row erases all record that <code>${childSample}</code> ever existed.`,
        ans: 'Deletion anomaly',
      },
      {
        text: `A brand-new <code>${d.child}</code> named <code>${childSample}</code> cannot be entered because the flat sheet requires a valid <code>${d.parentPk}</code> in every row.`,
        ans: 'Insertion anomaly',
      },
      {
        text: `The <code>${d.childAttr}</code> for <code>${childSample}</code> is repeated in 40 rows; staff update 39 rows and miss 1, leaving contradictory data.`,
        ans: 'Update anomaly',
      },
    ]);
    const opts = ['Deletion anomaly', 'Insertion anomaly', 'Update anomaly', 'Impedance mismatch'].filter((o) => o !== scenario.ans) as [string, string, string];
    return mcq(
      rng,
      `In a single flat spreadsheet used by ${/^[aeiou]/i.test(d.name) ? 'an' : 'a'} <strong>${d.name}</strong>, ${scenario.text} Which anomaly is this?`,
      scenario.ans,
      opts,
      [
        `This is a classic <strong>${scenario.ans}</strong> caused by mixing multiple entities in one unnormalized table.`,
      ],
    );
  }),

  q('a3-1-10', 'A3.1', 'A3.1.1', 'SL', 'hard', 2, ['benefits', 'limitations'], (rng) => {
    const d = pick(rng, DOMAINS);
    const isBenefit = randInt(rng, 0, 1) === 1;
    if (isBenefit) {
      return mcq(
        rng,
        `Which requirement of a <strong>${d.name}</strong> system strongly favours choosing a <strong>relational database</strong> over a flat file or unstructured store?`,
        'Strict referential integrity, ACID transactions, and complex multi-table SQL queries.',
        [
          'Storing petabytes of raw 4K video clips with no fixed metadata.',
          'Changing every record\'s field structure independently on every write.',
          'Eliminating the need for any upfront schema design.',
        ],
        [
          'Relational databases excel at structured data with enforced integrity, transactions, concurrency control, and SQL.',
        ],
      );
    }
    return mcq(
      rng,
      `A global <strong>${d.name}</strong> platform stores billions of unstructured images, free-text notes, and rapidly evolving record shapes across 500 servers. Which limitation of a traditional relational database is MOST relevant?`,
      'Rigid schema, poor fit for unstructured data, and difficulty scaling joins horizontally across hundreds of nodes.',
      [
        'Inability to enforce primary key uniqueness.',
        'Lack of any query language for filtering records.',
        'Complete absence of security or concurrency mechanisms.',
      ],
      [
        'RDBMS limitations include rigid schemas, awkward unstructured/hierarchical storage, and big-data horizontal scaling challenges.',
      ],
    );
  }),

  q('a3-1-11', 'A3.1', 'A3.1.1', 'SL', 'hard', 3, ['redundancy', 'calculation'], (rng) => {
    const d = pick(rng, DOMAINS);
    const numParents = randInt(rng, 4, 8);
    const avgLinks = randInt(rng, 5, 9);
    const totalRows = numParents * avgLinks;
    const repeatedCols = randInt(rng, 2, 4);
    const flatCells = totalRows * repeatedCols;
    const normCells = numParents * repeatedCols;
    const saved = flatCells - normCells;
    return {
      kind: 'short',
      prompt: `A flat <strong>${d.name}</strong> spreadsheet has <strong>${totalRows}</strong> rows covering <strong>${numParents}</strong> unique <code>${d.parent}</code> records (each repeated ${avgLinks} times). It repeats <strong>${repeatedCols}</strong> non-key parent attribute columns on every row. If those ${repeatedCols} attributes are moved into a separate <code>${d.parent}</code> table (one row per parent), how many <strong>redundant attribute cells</strong> are eliminated?`,
      placeholder: 'Enter an integer',
      accepted: [String(saved)],
      numeric: { value: saved, tolerance: 0 },
      markscheme: [
        `Flat table stores ${totalRows} × ${repeatedCols} = ${flatCells} cells for those attributes.`,
        `Separate ${d.parent} table stores ${numParents} × ${repeatedCols} = ${normCells} cells.`,
        `Redundant cells eliminated = ${flatCells} − ${normCells} = ${saved}.`,
      ],
    };
  }),

  q('a3-1-12', 'A3.1', 'A3.1.1', 'SL', 'hard', 4, ['anomalies', 'explain'], (rng) => {
    const d = pick(rng, DOMAINS);
    return {
      kind: 'structured',
      prompt: `A <strong>${d.name}</strong> tracks both <code>${d.parent}</code> and <code>${d.child}</code> details inside a single flat spreadsheet table. Explain <strong>two</strong> data anomalies that can occur and how splitting the data into linked tables prevents them.`,
      rubric: [
        {
          point: 'Explains an update anomaly (repeated fact updated inconsistently across rows).',
          keywords: ['update', 'inconsisten', 'contradict', 'some rows', 'miss', 'mismatch'],
        },
        {
          point: 'Explains an insertion anomaly (cannot add a new child/parent without a matching record).',
          keywords: ['insert', 'cannot add', 'new', 'without', 'dummy', 'null'],
        },
        {
          point: 'Explains a deletion anomaly (removing last link destroys independent entity data).',
          keywords: ['delet', 'lost', 'vanish', 'erase', 'last', 'only'],
        },
        {
          point: 'Explains that separate tables store each fact once and foreign keys enforce valid links.',
          keywords: ['separate table', 'once', 'foreign key', 'referential integrity', 'split', 'normaliz'],
        },
      ],
    };
  }),

  q('a3-1-13', 'A3.1', 'A3.1.1', 'SL', 'brutal', 2, ['limitations', 'impedance-mismatch'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `Developers building an object-oriented <strong>${d.name}</strong> application find they must write extensive mapping code (an ORM) to convert nested objects and lists into flat relational rows and back. Which limitation does this illustrate?`,
      'Object-relational impedance mismatch.',
      [
        'Entity integrity violation.',
        'Partial-key dependency.',
        'Loss of concurrency control.',
      ],
      [
        'Applications manipulate nested object graphs while RDBMSs store flat normalized tables; converting between them is the object-relational impedance mismatch.',
      ],
    );
  }),

  q('a3-1-14', 'A3.1', 'A3.1.1', 'SL', 'brutal', 2, ['concurrency', 'benefits'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `Two <strong>${d.name}</strong> clerks simultaneously open the same shared flat file, each read a value of <code>10</code>, subtract <code>3</code> and <code>4</code> respectively, and save. The final stored value is <code>6</code> instead of <code>3</code>. Which relational DBMS feature specifically prevents this "lost update"?`,
      'Concurrency control (locking/isolation inside transactions).',
      [
        'Concatenated primary keys.',
        'Data denormalization.',
        'Replacing INTEGER fields with VARCHAR.',
      ],
      [
        'Concurrency control ensures simultaneous transactions do not overwrite each other\'s uncommitted/concurrent reads and writes.',
      ],
    );
  }),

  q('a3-1-15', 'A3.1', 'A3.1.1', 'SL', 'brutal', 3, ['deletion-anomaly', 'counting'], (rng) => {
    const d = pick(rng, DOMAINS);
    const parentName = d.sampleParents[0];
    const otherParent = d.sampleParents[1];
    const uniqueChild = d.sampleChildren[0];
    const sharedChild = d.sampleChildren[1];
    const extraFacts = randInt(rng, 2, 4);
    const totalChildCols = 1 + extraFacts; // id + extra facts
    return {
      kind: 'short',
      prompt: `A flat <strong>${d.name}</strong> table stores <code>${d.parentPk}</code>, <code>${d.childPk}</code>, plus <strong>${extraFacts}</strong> descriptive columns belonging strictly to <code>${d.child}</code> (for example: name, category, location, cost). Only <code>${parentName}</code> is linked to <code>${uniqueChild}</code>, while both <code>${parentName}</code> and <code>${otherParent}</code> are linked to <code>${sharedChild}</code>. If <code>${parentName}</code>'s rows are deleted, how many distinct <code>${d.child}</code> data values (including <code>${d.childPk}</code>) vanish completely from the database?`,
      placeholder: 'Enter an integer',
      accepted: [String(totalChildCols)],
      numeric: { value: totalChildCols, tolerance: 0 },
      markscheme: [
        `<code>${sharedChild}</code> survives because <code>${otherParent}</code> still has a row referencing it.`,
        `<code>${uniqueChild}</code> had no other row, so all 1 (key) + ${extraFacts} (descriptive) = ${totalChildCols} values vanish.`,
      ],
    };
  }),

  q('a3-1-16', 'A3.1', 'A3.1.1', 'SL', 'brutal', 6, ['evaluate', 'benefits-limitations'], (rng) => {
    const d = pick(rng, DOMAINS);
    return {
      kind: 'structured',
      prompt: `A multinational <strong>${d.name}</strong> platform serves millions of users, combining critical booking/billing records with media uploads, nested comments, and rapidly changing features. Evaluate the <strong>benefits and limitations</strong> of using a relational database as its sole data store.`,
      rubric: [
        {
          point: 'Benefit: data integrity, reduced redundancy, and enforced relationships via PK/FK constraints.',
          keywords: ['integrity', 'redundan', 'duplicat', 'relationship', 'key', 'consisten'],
        },
        {
          point: 'Benefit: reliable transactions (ACID) and concurrency control protect billing/bookings.',
          keywords: ['transaction', 'acid', 'concurren', 'simultaneous', 'billing', 'atomic'],
        },
        {
          point: 'Benefit: powerful declarative querying with SQL and mature security/role support.',
          keywords: ['sql', 'quer', 'secur', 'access', 'role', 'community'],
        },
        {
          point: 'Limitation: rigid schema makes rapid feature evolution slow/costly.',
          keywords: ['rigid', 'fixed schema', 'schema', 'slow to change', 'migrat'],
        },
        {
          point: 'Limitation: poor fit for unstructured media (images/video) and nested/hierarchical data.',
          keywords: ['unstructured', 'image', 'video', 'hierarch', 'nested', 'media', 'object'],
        },
        {
          point: 'Limitation/judgement: hard to scale horizontally across distributed servers; concludes hybrid/polyglot storage is often better.',
          keywords: ['scale', 'big data', 'distribut', 'horizontal', 'hybrid', 'nosql', 'polyglot', 'conclusion', 'combine'],
        },
      ],
    };
  }),

  q('a3-1-17', 'A3.1', 'A3.1.1', 'SL', 'nightmare', 2, ['set-theory', 'codd'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `Edgar Codd defined a <strong>${d.name}</strong> table as a mathematical <em>relation</em> (a subset of the Cartesian product of its attribute domains). Which property follows DIRECTLY from a relation being a mathematical <em>set</em>?`,
      'No two rows can be identical, and row ordering carries no inherent meaning.',
      [
        'Every column must contain strictly numerical domains.',
        'Rows must always be physically stored in alphabetical order of the second column.',
        'A table cannot have fewer than two foreign keys.',
      ],
      [
        'In set theory, sets have no duplicate elements and no intrinsic ordering.',
        'Thus a true relation forbids duplicate tuples and requires ORDER BY whenever order matters.',
      ],
    );
  }),

  q('a3-1-18', 'A3.1', 'A3.1.1', 'SL', 'nightmare', 2, ['referential-integrity', 'composite-key'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `Consider three tables in a <strong>${d.name}</strong> DB: <code>${d.parent}(${d.parentPk} PK)</code>, <code>${d.child}(${d.childPk} PK)</code>, and <code>${d.junction}(${d.parentPk} PK/FK, ${d.childPk} PK/FK, ${d.junctionMetric})</code>. Which operation violates <strong>entity integrity</strong> rather than <strong>referential integrity</strong>?`,
      `Inserting (${pick(rng, d.sampleParents).toUpperCase().slice(0, 2)}, NULL, 5) into ${d.junction}.`,
      [
        `Inserting a ${d.parentPk} into ${d.junction} that does not exist in ${d.parent}.`,
        `Deleting a row from ${d.child} that is still referenced by ${d.junction}.`,
        `Updating ${d.childPk} in ${d.child} to a new value without updating ${d.junction}.`,
      ],
      [
        'Entity integrity requires every part of a primary key to be non-NULL and unique.',
        'The other three options break parent-child foreign key matching (referential integrity).',
      ],
    );
  }),

  q('a3-1-19', 'A3.1', 'A3.1.1', 'SL', 'nightmare', 4, ['storage-math', 'normalization-saving'], (rng) => {
    const d = pick(rng, DOMAINS);
    const numParents = randInt(rng, 20, 40) * 10; // 200..400
    const numChildren = randInt(rng, 10, 20);
    const linksPerParent = randInt(rng, 4, 7);
    const totalLinks = numParents * linksPerParent;
    const parentBytes = randInt(rng, 40, 80); // non-key bytes
    const childBytes = randInt(rng, 30, 60); // non-key bytes
    const pkBytes = 4;
    const metricBytes = 4;
    const flatBytes = totalLinks * (pkBytes + parentBytes + pkBytes + childBytes + metricBytes);
    const normBytes =
      numParents * (pkBytes + parentBytes) +
      numChildren * (pkBytes + childBytes) +
      totalLinks * (pkBytes + pkBytes + metricBytes);
    const saved = flatBytes - normBytes;
    const savedKB = round2(saved / 1000);
    return {
      kind: 'short',
      prompt: `A <strong>${d.name}</strong> stores <strong>${totalLinks}</strong> <code>${d.junction}</code> records linking <strong>${numParents}</strong> unique <code>${d.parent}</code>s and <strong>${numChildren}</strong> unique <code>${d.child}</code>s.<br>Sizes per row: <code>${d.parentPk}</code> = ${pkBytes} B, non-key parent fields = ${parentBytes} B, <code>${d.childPk}</code> = ${pkBytes} B, non-key child fields = ${childBytes} B, <code>${d.junctionMetric}</code> = ${metricBytes} B.<br>How many <strong>kilobytes (KB, divide bytes by 1000)</strong> are saved by moving from one flat table to three normalized tables (<code>${d.parent}</code>, <code>${d.child}</code>, <code>${d.junction}</code>)?`,
      placeholder: 'e.g. 123.45',
      unitLabel: 'KB',
      accepted: [String(savedKB), savedKB.toFixed(1), savedKB.toFixed(2)],
      numeric: { value: savedKB, tolerance: 0.5 },
      markscheme: [
        `Flat table = ${totalLinks} × (${pkBytes} + ${parentBytes} + ${pkBytes} + ${childBytes} + ${metricBytes}) = ${flatBytes} B.`,
        `Normalized = ${numParents}×${pkBytes + parentBytes} + ${numChildren}×${pkBytes + childBytes} + ${totalLinks}×${pkBytes + pkBytes + metricBytes} = ${normBytes} B.`,
        `Saved = ${flatBytes} − ${normBytes} = ${saved} B = <strong>${savedKB} KB</strong>.`,
      ],
    };
  }),

  q('a3-1-20', 'A3.1', 'A3.1.1', 'SL', 'nightmare', 6, ['compare', 'rdbms-vs-csv'], (rng) => {
    const d = pick(rng, DOMAINS);
    return {
      kind: 'structured',
      prompt: `A growing <strong>${d.name}</strong> currently manages all operations inside a single shared CSV spreadsheet accessed by 25 staff members. Construct a justified argument for migrating to a relational DBMS, addressing <strong>anomalies</strong>, <strong>concurrency</strong>, <strong>security</strong>, and one <strong>trade-off/limitation</strong> the team must plan for.`,
      rubric: [
        {
          point: 'Identifies update, insertion, or deletion anomalies eliminated by splitting data into linked tables.',
          keywords: ['anomal', 'update', 'insert', 'delet', 'redundan', 'duplicat'],
        },
        {
          point: 'Explains concurrency control (locking/isolation) preventing lost updates by the 25 staff.',
          keywords: ['concurren', 'lock', 'simultaneous', 'overwrite', 'transaction', 'acid'],
        },
        {
          point: 'Explains granular security/access control (roles, permissions, views) vs an all-or-nothing CSV file.',
          keywords: ['secur', 'permission', 'role', 'access', 'view', 'restrict'],
        },
        {
          point: 'Notes data integrity/validation (data types, NOT NULL, FK constraints).',
          keywords: ['integrity', 'constraint', 'type', 'validat', 'foreign key', 'not null'],
        },
        {
          point: 'Identifies a realistic trade-off/limitation (design complexity, rigid schema, migration/training cost, impedance mismatch).',
          keywords: ['complex', 'cost', 'training', 'rigid', 'schema', 'migrat', 'limitation', 'impedance'],
        },
      ],
    };
  }),

  // ===========================================================================
  // SECTION A3.2 — Database Design & Normalization (20, all SL)
  // Topics: A3.2.1–A3.2.7 | Diffs: 4 easy, 4 medium, 4 hard, 4 brutal, 4 nightmare
  // Kinds: 10 mcq, 5 short, 5 structured
  // ===========================================================================
  q('a3-2-01', 'A3.2', 'A3.2.1', 'SL', 'easy', 1, ['schema-levels', 'conceptual-logical-physical'], (rng) => {
    const d = pick(rng, DOMAINS);
    const caseItem = pick(rng, [
      { level: 'Conceptual schema', desc: `a high-level diagram for the ${d.name} director showing only entities and relationships` },
      { level: 'Logical schema', desc: `tables, primary/foreign keys, and data types for ${d.name} programmers` },
      { level: 'Physical schema', desc: 'file storage locations, B-tree indexes, and disk partition layouts for DBAs' },
    ]);
    const dist = ['Conceptual schema', 'Logical schema', 'Physical schema', 'External query cache'].filter((x) => x !== caseItem.level) as [string, string, string];
    return mcq(
      rng,
      `Which database schema level represents <em>${caseItem.desc}</em>?`,
      caseItem.level,
      dist,
      [
        'Conceptual = entities/relationships for stakeholders; Logical = tables, keys, types for designers; Physical = storage & indexes for DBAs.',
      ],
    );
  }),

  q('a3-2-02', 'A3.2', 'A3.2.2', 'SL', 'easy', 1, ['erd', 'crows-foot'], (rng) => {
    const sym = pick(rng, [
      { desc: 'two vertical bars (||)', ans: 'Exactly one (mandatory one)' },
      { desc: 'a circle and a vertical bar (O|)', ans: 'Zero or one (optional one)' },
      { desc: 'a vertical bar and a crow\'s foot (|<)', ans: 'One or many (mandatory many)' },
      { desc: 'a circle and a crow\'s foot (O<)', ans: 'Zero or many (optional many)' },
    ]);
    const dist = [
      'Exactly one (mandatory one)',
      'Zero or one (optional one)',
      'One or many (mandatory many)',
      'Zero or many (optional many)',
    ].filter((x) => x !== sym.ans) as [string, string, string];
    return mcq(
      rng,
      `In crow's foot ERD notation, what cardinality and modality does <strong>${sym.desc}</strong> represent?`,
      sym.ans,
      dist,
      ['Bar = one, circle = zero (optional), three-toed crow\'s foot = many.'],
    );
  }),

  q('a3-2-03', 'A3.2', 'A3.2.3', 'SL', 'easy', 1, ['data-types', 'schema'], (rng) => {
    const scenario = pick(rng, [
      { field: 'phone_number', good: 'VARCHAR(20)', bad: ['INTEGER', 'FLOAT', 'BOOLEAN'] as [string, string, string], why: 'Phone numbers have leading zeros, spaces, or +, and are never summed.' },
      { field: 'unit_price', good: 'DECIMAL(10, 2)', bad: ['VARCHAR(20)', 'BOOLEAN', 'DATE'] as [string, string, string], why: 'Currency needs exact base-10 arithmetic without binary FLOAT rounding errors.' },
      { field: 'is_active', good: 'BOOLEAN', bad: ['FLOAT', 'DATE', 'DECIMAL(4,2)'] as [string, string, string], why: 'A true/false flag maps naturally to BOOLEAN.' },
      { field: 'admission_date', good: 'DATE', bad: ['INTEGER', 'VARCHAR(10)', 'BOOLEAN'] as [string, string, string], why: 'DATE preserves chronological sorting and interval calculations.' },
    ]);
    return mcq(
      rng,
      `Which SQL data type is MOST appropriate for the column <code>${scenario.field}</code>?`,
      scenario.good,
      scenario.bad,
      [scenario.why],
    );
  }),

  q('a3-2-04', 'A3.2', 'A3.2.4', 'SL', 'easy', 2, ['junction-table', 'erd-to-tables'], (rng) => {
    const d = pick(rng, DOMAINS);
    const entities = randInt(rng, 3, 6);
    const mn = randInt(rng, 1, 4);
    const oneN = randInt(rng, 1, 3);
    const totalTables = entities + mn;
    return {
      kind: 'short',
      prompt: `An ERD for ${/^[aeiou]/i.test(d.name) ? 'an' : 'a'} <strong>${d.name}</strong> has <strong>${entities}</strong> core entities, <strong>${oneN}</strong> one-to-many relationships, and <strong>${mn}</strong> many-to-many relationships. When converted into a relational schema, what is the <strong>total number of tables</strong> (including junction tables)?`,
      placeholder: 'Enter an integer',
      accepted: [String(totalTables)],
      numeric: { value: totalTables, tolerance: 0 },
      markscheme: [
        `Each core entity becomes 1 table → ${entities} tables.`,
        `Each 1:N relationship adds a foreign key only (0 new tables).`,
        `Each M:N relationship requires 1 junction table → ${mn} tables.`,
        `Total = ${entities} + ${mn} = <strong>${totalTables}</strong>.`,
      ],
    };
  }),

  q('a3-2-05', 'A3.2', 'A3.2.2', 'SL', 'medium', 2, ['cardinality', 'modality'], (rng) => {
    const pair = pick(rng, [
      { a: 'Owner', b: 'Pet', rule: 'Each pet has exactly one owner; an owner may have zero or many pets.', ans: 'Owner (1) — (0..*) Pet' },
      { a: 'Teacher', b: 'Course', rule: 'Each course is taught by exactly one teacher; every teacher must teach at least one course.', ans: 'Teacher (1) — (1..*) Course' },
      { a: 'Member', b: 'LibraryCard', rule: 'Each member may hold zero or one card; every card belongs to exactly one member.', ans: 'Member (0..1) — (1) LibraryCard' },
    ]);
    const dist = [
      'Owner (1) — (0..*) Pet',
      'Owner (0..*) — (1) Pet',
      'Teacher (1) — (1..*) Course',
      'Member (0..1) — (1) LibraryCard',
      'Member (1..*) — (0..1) LibraryCard',
    ].filter((x) => x !== pair.ans).slice(0, 3) as [string, string, string];
    return mcq(
      rng,
      `<em>"${pair.rule}"</em> Which notation correctly summarizes the cardinality and modality reading from <code>${pair.a}</code> to <code>${pair.b}</code>?`,
      pair.ans,
      dist,
      [
        `Read both sides: one <code>${pair.a}</code> links to the right-side symbol count of <code>${pair.b}</code>, and each <code>${pair.b}</code> links back to the left-side count.`,
      ],
    );
  }),

  q('a3-2-06', 'A3.2', 'A3.2.3', 'SL', 'medium', 2, ['data-types', 'errors'], (rng) => {
    const err = pick(rng, [
      {
        q: 'A store saves product prices like "9", "25", and "100" as VARCHAR text and runs ORDER BY price ASC. What order appears?',
        ans: '"100", "25", "9" (lexicographical text sorting).',
        d: ['"9", "25", "100" (numeric sorting).', '"100", "9", "25" (sorted by string length).', 'SQL automatically converts them to DECIMAL and rejects "9".'] as [string, string, string],
      },
      {
        q: 'A clinic stores UK/global phone numbers like "07700900123" as INTEGER. What silent corruption occurs?',
        ans: 'The leading zero is dropped and very long numbers can overflow the integer range.',
        d: ['Numbers are reversed in memory.', 'Every digit is converted to floating-point scientific notation with decimals.', 'The table automatically splits into 1NF.'] as [string, string, string],
      },
    ]);
    return mcq(rng, err.q, err.ans, err.d, [err.ans]);
  }),

  q('a3-2-07', 'A3.2', 'A3.2.5', 'SL', 'medium', 2, ['normal-form', '1nf-2nf-3nf'], (rng) => {
    const d = pick(rng, DOMAINS);
    const nf = pick(rng, [
      {
        desc: `Table <code>${d.parent}(${d.parentPk}, ${d.parentAttr}, list_of_${d.childPk}s)</code> stores comma-separated values like <code>"C1, C4, C7"</code> in one cell.`,
        ans: '1NF',
        why: 'Repeating groups / non-atomic cells violate First Normal Form (1NF).',
      },
      {
        desc: `Table <code>${d.junction}(${d.parentPk}, ${d.childPk}, ${d.childAttr}, ${d.junctionMetric})</code> has composite PK <code>(${d.parentPk}, ${d.childPk})</code>. <code>${d.childAttr}</code> depends only on <code>${d.childPk}</code>.`,
        ans: '2NF',
        why: 'Partial-key dependency (depends on only part of a composite PK) violates Second Normal Form (2NF).',
      },
      {
        desc: `Table <code>${d.junction}(${d.junction.toLowerCase()}_id, ${d.parentPk}, ${d.parentAttr}, ${d.junctionMetric})</code> has single-attribute PK <code>${d.junction.toLowerCase()}_id</code>. <code>${d.parentAttr}</code> depends on <code>${d.parentPk}</code>, a non-key column.`,
        ans: '3NF',
        why: 'Transitive dependency (non-key → non-key) violates Third Normal Form (3NF).',
      },
    ]);
    return {
      kind: 'short',
      prompt: `${nf.desc}<br>What is the <strong>first</strong> normal form (<code>1NF</code>, <code>2NF</code>, or <code>3NF</code>) that this table violates?`,
      placeholder: 'e.g. 2NF',
      accepted: [nf.ans, nf.ans.toLowerCase()],
      markscheme: [nf.why],
    };
  }),

  q('a3-2-08', 'A3.2', 'A3.2.1', 'SL', 'medium', 4, ['schema-levels', 'explain'], (rng) => {
    const d = pick(rng, DOMAINS);
    return {
      kind: 'structured',
      prompt: `Explain the purpose and typical audience of the <strong>conceptual</strong>, <strong>logical</strong>, and <strong>physical</strong> schema levels when designing a <strong>${d.name}</strong> database.`,
      rubric: [
        {
          point: 'Conceptual: high-level entities and relationships, understood by clients/non-technical stakeholders.',
          keywords: ['conceptual', 'entit', 'relationship', 'client', 'stakeholder', 'manager', 'high-level'],
        },
        {
          point: 'Logical: exact tables, attributes, PK/FK keys, and data types, used by designers/developers.',
          keywords: ['logical', 'table', 'key', 'data type', 'developer', 'designer', 'programmer'],
        },
        {
          point: 'Physical: storage files, indexes, hardware/drives, partitioning, used by DBAs.',
          keywords: ['physical', 'storage', 'index', 'disk', 'drive', 'dba', 'administrator', 'file'],
        },
        {
          point: 'Separation benefit: changing storage/indexes (physical) does not break logical tables or conceptual agreements.',
          keywords: ['independ', 'separat', 'without changing', 'without breaking', 'change'],
        },
      ],
    };
  }),

  q('a3-2-09', 'A3.2', 'A3.2.4', 'SL', 'hard', 2, ['keys', 'concatenated'], (rng) => {
    const year = randInt(rng, 2024, 2027);
    const dept = pick(rng, ['CS', 'BIO', 'MED', 'ENG', 'FIN']);
    const num = randInt(rng, 10, 99);
    const keyVal = `${year}-${dept}-${num}`;
    return mcq(
      rng,
      `A developer builds a primary key <code>"${keyVal}"</code> combining year, department, and sequence number inside a single text column. What is this called, and what is its main drawback?`,
      'A concatenated key — it packs multiple atomic facts into one field, requiring string parsing to query or filter by year or department.',
      [
        'A foreign key — it cannot participate in a JOIN.',
        'A surrogate key — it violates atomicity because it contains digits.',
        'A transitive key — it automatically prevents 3NF.',
      ],
      [
        'A concatenated key joins several values into one string; splitting them into separate columns (or a true composite key) preserves atomicity.',
      ],
    );
  }),

  q('a3-2-10', 'A3.2', 'A3.2.5', 'SL', 'hard', 2, ['2nf-vs-3nf', 'dependencies'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `Suppose <code>${d.junction}(${d.parentPk}, ${d.childPk}, ${d.junctionMetric}, advisor_id, advisor_office)</code> has composite key <code>(${d.parentPk}, ${d.childPk})</code>, and <code>advisor_id → advisor_office</code> (with <code>advisor_id</code> determined by both keys together). Which dependency prevents this table from reaching <strong>3NF</strong> even though it satisfies 2NF?`,
      'Transitive dependency: advisor_office depends on the composite key only through non-key field advisor_id.',
      [
        `Partial-key dependency: advisor_office depends only on ${d.parentPk}.`,
        'Non-atomic value: advisor_office contains a comma-separated list.',
        'Referential integrity violation: advisor_id must be NULL.',
      ],
      [
        'Since advisor_id depends on the WHOLE composite key, 2NF holds. However, non-key → non-key (advisor_id → advisor_office) is a transitive dependency violating 3NF.',
      ],
    );
  }),

  q('a3-2-11', 'A3.2', 'A3.2.6', 'SL', 'hard', 3, ['3nf', 'decomposition-count'], (rng) => {
    const d = pick(rng, DOMAINS);
    const hasRegionLookup = randInt(rng, 0, 1) === 1;
    // Order(order_id PK, date, parent_id -> parent_name, [region_id -> region_name]) + OrderLine(order_id, child_id -> child_name, qty)
    // Tables: Parent, Child, Main, Line [, Region]
    const tableCount = hasRegionLookup ? 5 : 4;
    const fkCount = hasRegionLookup ? 4 : 3; // Main.parent_id, Line.main_id, Line.child_id, [Parent.region_id]
    const askFk = randInt(rng, 0, 1) === 1;
    const ans = askFk ? fkCount : tableCount;
    const extraDesc = hasRegionLookup ? `, where each <code>${d.parent}</code> belongs to one <code>region_id</code> that determines <code>region_name</code>` : '';
    return {
      kind: 'short',
      prompt: `A flat <strong>${d.name}</strong> transaction table is normalized to <strong>3NF</strong>:<br><code>Raw(tx_id, date, ${d.parentPk}, ${d.parentAttr}, ${d.childPk}, ${d.childAttr}, ${d.junctionMetric}${hasRegionLookup ? ', region_id, region_name' : ''})</code><br>Assume each transaction <code>tx_id</code> can include multiple <code>${d.child}</code> rows, <code>${d.parentPk} → ${d.parentAttr}</code>, <code>${d.childPk} → ${d.childAttr}</code>, and <code>tx_id → date, ${d.parentPk}</code>${extraDesc}.<br>How many <strong>${askFk ? 'foreign key columns in total' : 'tables'}</strong> are in the resulting 3NF schema?`,
      placeholder: 'Enter an integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `Tables: <code>${d.parent}</code>, <code>${d.child}</code>, <code>Transaction</code>, <code>TransactionLine</code>${hasRegionLookup ? ', <code>Region</code>' : ''} (${tableCount} tables).`,
        `Foreign keys: <code>Transaction.${d.parentPk}</code>, <code>TransactionLine.tx_id</code>, <code>TransactionLine.${d.childPk}</code>${hasRegionLookup ? `, <code>${d.parent}.region_id</code>` : ''} (${fkCount} FKs).`,
      ],
    };
  }),

  q('a3-2-12', 'A3.2', 'A3.2.2', 'SL', 'hard', 4, ['erd', 'junction-table'], (rng) => {
    const d = pick(rng, DOMAINS);
    return {
      kind: 'structured',
      prompt: `In a <strong>${d.name}</strong> system, a <code>${d.parent}</code> can be linked to many <code>${d.child}</code> records (or none yet), and a <code>${d.child}</code> can be linked to many <code>${d.parent}</code> records (or none yet). Each link records a date and <code>${d.junctionMetric}</code>. Describe how to represent this properly in an ERD and relational tables.`,
      rubric: [
        {
          point: 'Identifies the relationship between the two core entities as many-to-many (M:N).',
          keywords: ['many-to-many', 'many to many', 'm:n', 'm:m'],
        },
        {
          point: `Introduces a junction table (${d.junction}) resolving it into two one-to-many (1:N) relationships.`,
          keywords: ['junction', 'linking', 'associat', 'bridge', 'one-to-many', 'one to many', '1:n', d.junction.toLowerCase()],
        },
        {
          point: 'States modality is optional (zero or many, 0..*) from each core entity to the junction, and mandatory (exactly one, 1) back.',
          keywords: ['optional', 'zero', '0..*', 'mandatory', 'exactly one', 'at least'],
        },
        {
          point: `Places ${d.parentPk}, ${d.childPk} as foreign keys (and composite PK or surrogate PK) plus date and ${d.junctionMetric} in ${d.junction}.`,
          keywords: ['foreign key', d.parentPk.toLowerCase(), d.childPk.toLowerCase(), 'composite', d.junctionMetric.toLowerCase()],
        },
      ],
    };
  }),

  q('a3-2-13', 'A3.2', 'A3.2.3', 'SL', 'brutal', 2, ['float-vs-decimal', 'precision'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `Why does storing money or clinical dosages as binary <code>FLOAT</code> in a <strong>${d.name}</strong> database cause subtle errors such as <code>0.1 + 0.2 = 0.30000000000000004</code>?`,
      'Base-10 fractions like 0.1 repeat infinitely in binary, causing rounding crumbs that accumulate; DECIMAL stores exact base-10 digits.',
      [
        'FLOAT columns randomly truncate values above 100 to save disk space.',
        'SQL engines always round FLOAT arithmetic to the nearest integer.',
        'DECIMAL avoids rounding by converting numbers to VARCHAR text strings.',
      ],
      [
        'Just as 1/3 repeats in base 10, 1/10 (0.1) is 0.000110011… in base 2. Fixed-point DECIMAL stores exact decimal digits.',
      ],
    );
  }),

  q('a3-2-14', 'A3.2', 'A3.2.6', 'SL', 'brutal', 2, ['3nf', 'historical-data'], (rng) => {
    const pct = randInt(rng, 10, 30);
    return mcq(
      rng,
      `An e-commerce 3NF schema has <code>Product(product_id, name, current_price)</code> and <code>OrderLine(order_id, product_id, quantity, price_paid)</code>. Last week a supplier raised prices by ${pct}%. Why is keeping <code>price_paid</code> inside <code>OrderLine</code> <strong>NOT</strong> a 2NF/3NF violation?`,
      'price_paid represents a different fact (the historical price at the time of the order) and depends on the full key (order_id, product_id), not just product_id.',
      [
        'Foreign key tables are exempt from Third Normal Form rules.',
        'Because DECIMAL columns cannot trigger transitive dependencies.',
        'It is a violation and must be deleted so old invoices update to the new price automatically.',
      ],
      [
        'Functional dependency checks ask what determines what: current_price depends on product_id, whereas price_paid depends on the specific order line.',
      ],
    );
  }),

  q('a3-2-15', 'A3.2', 'A3.2.7', 'SL', 'brutal', 3, ['denormalization', 'write-amplification'], (rng) => {
    const d = pick(rng, DOMAINS);
    const readsPerMin = randInt(rng, 400, 900);
    const writesPerMin = randInt(rng, 2, 6);
    const copies = randInt(rng, 5, 12);
    const ratio = Math.round(readsPerMin / writesPerMin);
    const extraWritesPerHr = writesPerMin * 60 * (copies - 1);
    const askExtra = randInt(rng, 0, 1) === 1;
    return {
      kind: 'short',
      prompt: `A <strong>${d.name}</strong> denormalizes <code>${d.parentAttr}</code> into a high-read summary table, creating <strong>${copies}</strong> total copies of that attribute per entity. The system handles <strong>${readsPerMin}</strong> reads/min and <strong>${writesPerMin}</strong> parent-name updates/min.<br>${askExtra ? `How many <strong>extra</strong> attribute writes per <strong>hour</strong> are caused by keeping the redundant copies in sync (beyond updating 1 normalized copy)?` : `What is the rounded <strong>read-to-write ratio</strong> (reads divided by writes, nearest whole number)?`}`,
      placeholder: 'Enter an integer',
      accepted: [String(askExtra ? extraWritesPerHr : ratio)],
      numeric: { value: askExtra ? extraWritesPerHr : ratio, tolerance: 0 },
      markscheme: askExtra
        ? [
            `Each update touches ${copies} − 1 = ${copies - 1} extra copy/copies.`,
            `Updates per hour = ${writesPerMin} × 60 = ${writesPerMin * 60}.`,
            `Extra writes/hr = ${writesPerMin * 60} × ${copies - 1} = <strong>${extraWritesPerHr}</strong>.`,
          ]
        : [
            `Ratio = ${readsPerMin} ÷ ${writesPerMin} ≈ <strong>${ratio}</strong> reads per write.`,
          ],
    };
  }),

  q('a3-2-16', 'A3.2', 'A3.2.6', 'SL', 'brutal', 6, ['3nf', 'decomposition'], (rng) => {
    const d = pick(rng, DOMAINS);
    return {
      kind: 'structured',
      prompt: `A <strong>${d.name}</strong> currently uses one table:<br><code>Record(record_id, date, ${d.parentPk}, ${d.parentAttr}, ${d.parentAttr2}, ${d.childPk}, ${d.childAttr})</code><br>Assume each record connects one <code>${d.parent}</code> with one <code>${d.child}</code>; <code>${d.parentPk}</code> determines <code>${d.parentAttr}</code> and <code>${d.parentAttr2}</code>; <code>${d.childPk}</code> determines <code>${d.childAttr}</code>. Construct a normalized <strong>3NF</strong> schema and explain which dependencies were removed.`,
      rubric: [
        {
          point: `Defines ${d.parent}(${d.parentPk} PK, ${d.parentAttr}, ${d.parentAttr2}).`,
          keywords: [d.parent.toLowerCase(), d.parentPk.toLowerCase(), d.parentAttr.toLowerCase()],
        },
        {
          point: `Defines ${d.child}(${d.childPk} PK, ${d.childAttr}).`,
          keywords: [d.child.toLowerCase(), d.childPk.toLowerCase(), d.childAttr.toLowerCase()],
        },
        {
          point: `Defines Record(record_id PK, date, ${d.parentPk} FK, ${d.childPk} FK).`,
          keywords: ['record', 'record_id', 'date', 'foreign key', 'fk'],
        },
        {
          point: 'Identifies that parent and child details depended on the key only through non-key IDs (transitive dependencies removed to achieve 3NF).',
          keywords: ['transitive', 'non-key', 'non key', '3nf', 'third normal'],
        },
      ],
    };
  }),

  q('a3-2-17', 'A3.2', 'A3.2.5', 'SL', 'nightmare', 2, ['2nf', 'mvd', 'edge-case'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `A 1NF table in a <strong>${d.name}</strong> database has a <strong>single-column primary key</strong> (no composite candidate keys) and stores two independent lists about the same entity (causing every combination to be repeated across rows). Which statements are BOTH true?`,
      'It is automatically in 2NF (no partial-key dependency possible), yet it suffers from a multi-valued dependency that should be split into separate tables.',
      [
        'It violates 2NF because single-column primary keys cannot satisfy 2NF.',
        'It violates 1NF because integers cannot appear twice in separate rows.',
        'It is guaranteed to have zero redundancy in any normal form.',
      ],
      [
        'A partial-key dependency requires a composite key, so single-key 1NF tables satisfy 2NF automatically.',
        'Multi-valued dependencies create Cartesian product duplication and should be separated into one table per independent list.',
      ],
    );
  }),

  q('a3-2-18', 'A3.2', 'A3.2.7', 'SL', 'nightmare', 2, ['denormalization', 'oltp-vs-olap'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `Which <strong>${d.name}</strong> subsystem is the STRONGEST candidate for selective <strong>denormalization</strong> after profiling confirms slow joins?`,
      'A read-heavy dashboard serving pre-aggregated yearly summaries thousands of times per second.',
      [
        'A write-heavy live payment ledger where every balance update must be strictly atomic and consistent.',
        'A brand-new schema whose tables have not yet been designed or normalized.',
        'A tiny 50-row lookup table queried once per day.',
      ],
      [
        'Normalize first; denormalize selectively only for proven read-heavy bottlenecks where slight staleness or extra write maintenance is acceptable.',
      ],
    );
  }),

  q('a3-2-19', 'A3.2', 'A3.2.5', 'SL', 'nightmare', 3, ['functional-dependency', 'candidate-key'], (rng) => {
    const extra = randInt(rng, 2, 4);
    const countAttrsInKey = randInt(rng, 0, 1) === 1 ? 3 : 2;
    const keyAttrs = countAttrsInKey === 3 ? 'A, B, C' : 'A, B';
    const chain = countAttrsInKey === 3
      ? `<code>(A, B, C) → D</code>, <code>D → E</code>, <code>B → F</code>${extra >= 3 ? ', <code>E → G</code>' : ''}`
      : `<code>(A, B) → C</code>, <code>C → D</code>, <code>A → E</code>${extra >= 3 ? ', <code>D → F</code>' : ''}`;
    const numTransitive = countAttrsInKey === 3 ? (extra >= 3 ? 2 : 1) : (extra >= 3 ? 2 : 1);
    const askTrans = randInt(rng, 0, 1) === 1;
    const ans = askTrans ? numTransitive : countAttrsInKey;
    return {
      kind: 'short',
      prompt: `A 1NF relation has functional dependencies:<br>${chain}<br>Assuming no other dependencies hold, how many <strong>${askTrans ? 'attributes are transitively dependent (non-key → non-key, right-hand side) on the candidate key' : 'attributes form the single minimal candidate key'}</strong>?`,
      placeholder: 'Enter an integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `The left-hand sides never determined by any other rule give candidate key <code>(${keyAttrs})</code> (${countAttrsInKey} attributes).`,
        countAttrsInKey === 3
          ? `<code>B → F</code> is partial (2NF); <code>D → E</code>${extra >= 3 ? ' and <code>E → G</code>' : ''} are transitive (${numTransitive}).`
          : `<code>A → E</code> is partial (2NF); <code>C → D</code>${extra >= 3 ? ' and <code>D → F</code>' : ''} are transitive (${numTransitive}).`,
      ],
    };
  }),

  q('a3-2-20', 'A3.2', 'A3.2.7', 'SL', 'nightmare', 6, ['evaluate', 'denormalization'], (rng) => {
    const metric = pick(rng, ['total_likes on each social post', 'average_rating on each product page', 'seat_count on each flight listing', 'loan_count on each library book']);
    return {
      kind: 'structured',
      prompt: `An engineering team proposes adding a denormalized column <code>${metric}</code> so pages display it without running a <code>COUNT</code>/<code>AVG</code> join on every request. <strong>Evaluate</strong> this decision and state the safeguards required if implemented.`,
      rubric: [
        {
          point: 'Benefit: avoids expensive joins/aggregates on every page load, speeding up read-heavy workloads.',
          keywords: ['fast', 'speed', 'join', 'read', 'latency', 'avoid count', 'performance'],
        },
        {
          point: 'Cost/risk: introduces redundancy where the stored value can disagree/drift from the real source rows.',
          keywords: ['redundan', 'disagree', 'out of sync', 'drift', 'inconsisten', 'stale'],
        },
        {
          point: 'Cost: slower/more complex writes because every insert/delete/update must also update the stored summary.',
          keywords: ['write', 'every', 'slower', 'both', 'update', 'maintain'],
        },
        {
          point: 'Safeguard: wrap updates in a transaction/trigger or run periodic recalculation/reconciliation jobs.',
          keywords: ['transaction', 'recalculat', 'reconcil', 'trigger', 'periodic', 'batch', 'sync'],
        },
        {
          point: 'Balanced judgement: normalize first, apply only after measuring a real bottleneck; worthwhile when reads far outnumber writes.',
          keywords: ['balance', 'worth', 'measure', 'normaliz', 'read-heavy', 'far more often', 'trade-off'],
        },
      ],
    };
  }),

  // ===========================================================================
  // SECTION A3.3 — SQL Queries, Aggregates, Views & Transactions (20)
  // EXACT HL flags: A3.3.1–A3.3.3 = SL, A3.3.4–A3.3.6 = HL
  // Diffs: 4 easy, 4 medium, 4 hard, 4 brutal, 4 nightmare
  // Kinds: 9 mcq, 6 short, 5 structured
  // ===========================================================================
  q('a3-3-01', 'A3.3', 'A3.3.1', 'SL', 'easy', 1, ['ddl', 'dml'], (rng) => {
    const stmt = pick(rng, [
      { cmd: 'CREATE TABLE', cat: 'DDL (Data Definition Language)' },
      { cmd: 'ALTER TABLE', cat: 'DDL (Data Definition Language)' },
      { cmd: 'DROP TABLE', cat: 'DDL (Data Definition Language)' },
      { cmd: 'SELECT', cat: 'DML (Data Manipulation Language)' },
      { cmd: 'INSERT INTO', cat: 'DML (Data Manipulation Language)' },
      { cmd: 'UPDATE', cat: 'DML (Data Manipulation Language)' },
      { cmd: 'DELETE FROM', cat: 'DML (Data Manipulation Language)' },
    ]);
    return mcq(
      rng,
      `To which SQL sub-language does <code>${stmt.cmd}</code> belong?`,
      stmt.cat,
      [
        stmt.cat.startsWith('DDL') ? 'DML (Data Manipulation Language)' : 'DDL (Data Definition Language)',
        'TCL (Transaction Control Language)',
        'OLAP (Online Analytical Processing)',
      ],
      [
        'DDL modifies structure (CREATE, ALTER, DROP). DML reads/modifies rows (SELECT, INSERT, UPDATE, DELETE).',
      ],
    );
  }),

  q('a3-3-02', 'A3.3', 'A3.3.2', 'SL', 'easy', 1, ['sql', 'like-wildcard'], (rng) => {
    const words = ['Amber', 'Anchor', 'Bran', 'Clara', 'Cinder', 'Daria', 'Arden'];
    const pat = pick(rng, [
      { pattern: 'A%', matchFn: (w: string) => w.startsWith('A') },
      { pattern: '%ra', matchFn: (w: string) => w.endsWith('ra') },
      { pattern: '%ar%', matchFn: (w: string) => w.toLowerCase().includes('ar') },
    ]);
    const matched = words.filter(pat.matchFn);
    const nonMatched = words.filter((w) => !pat.matchFn(w));
    const correct = pick(rng, matched);
    const d1 = nonMatched[0] ?? 'Zed';
    const d2 = nonMatched[1] ?? 'Otto';
    const d3 = nonMatched[2] ?? 'Milo';
    return mcq(
      rng,
      `Which value matches the SQL condition <code>WHERE name LIKE '${pat.pattern}'</code>?`,
      correct,
      [d1, d2, d3],
      [`In SQL LIKE, <code>%</code> matches zero or more characters. <code>'${pat.pattern}'</code> matches <code>${correct}</code>.`],
    );
  }),

  q('a3-3-03', 'A3.3', 'A3.3.2', 'SL', 'easy', 2, ['sql', 'where', 'count'], (rng) => {
    const d = pick(rng, DOMAINS);
    const n = 7;
    const rows = Array.from({ length: n }, (_, i) => ({
      name: d.sampleParents[i % d.sampleParents.length],
      val: randInt(rng, 2, 10),
    }));
    const threshold = randInt(rng, 4, 8);
    const op = pick(rng, ['>=', '<', '>']);
    const ans = rows.filter((r) => (op === '>=' ? r.val >= threshold : op === '<' ? r.val < threshold : r.val > threshold)).length;
    const tbl = rows.map((r) => `${r.name.padEnd(9)} | ${r.val}`).join('\n');
    const sqlOp = op === '<' ? '<' : op;
    return {
      kind: 'short',
      prompt: `Given table <code>${d.parent}</code>:${codeBlock(`${d.parentAttr} | score\n${tbl}`, 'text')}How many rows are returned by:${codeBlock(`SELECT ${d.parentAttr} FROM ${d.parent}\nWHERE score ${sqlOp} ${threshold};`, 'sql')}`,
      placeholder: 'Enter row count',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `Values matching <code>score ${sqlOp.replace('<', '&lt;').replace('>', '&gt;')} ${threshold}</code>: ${rows.filter((r) => (op === '>=' ? r.val >= threshold : op === '<' ? r.val < threshold : r.val > threshold)).map((r) => `${r.name}(${r.val})`).join(', ') || 'none'}.`,
        `Row count = <strong>${ans}</strong>.`,
      ],
    };
  }),

  q('a3-3-04', 'A3.3', 'A3.3.3', 'SL', 'easy', 1, ['sql', 'update', 'delete'], (rng) => {
    const d = pick(rng, DOMAINS);
    const isDelete = randInt(rng, 0, 1) === 1;
    const stmt = isDelete
      ? `DELETE FROM ${d.parent};`
      : `UPDATE ${d.parent} SET ${d.parentAttr2} = 'X';`;
    return mcq(
      rng,
      `What happens when a developer accidentally executes ${codeBlock(stmt, 'sql')} without a <code>WHERE</code> clause?`,
      isDelete
        ? `Every single row in ${d.parent} is deleted, leaving an empty table structure.`
        : `Every single row in ${d.parent} has its ${d.parentAttr2} overwritten with 'X'.`,
      [
        'SQLite refuses to run and prints a syntax error because WHERE is mandatory.',
        'Only the first row in the table is modified.',
        'The table schema itself is permanently dropped from the database.',
      ],
      [
        `Without <code>WHERE</code>, DML statements act on <strong>all rows</strong> of the table.`,
      ],
    );
  }),

  q('a3-3-05', 'A3.3', 'A3.3.1', 'SL', 'medium', 2, ['ddl-vs-dml', 'delete-vs-drop'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `How does <code>DELETE FROM ${d.junction};</code> differ from <code>DROP TABLE ${d.junction};</code>?`,
      'DELETE (DML) removes all rows while keeping the empty table schema; DROP TABLE (DDL) deletes both the data and the table definition itself.',
      [
        'DELETE removes only duplicate rows; DROP TABLE removes only rows with NULL values.',
        'DELETE is DDL and cannot be rolled back; DROP TABLE is DML.',
        'Both produce the exact same result inside every relational database.',
      ],
      [
        'DELETE empties the table (preserving columns, constraints, and indexes). DROP TABLE removes the table from the database schema entirely.',
      ],
    );
  }),

  q('a3-3-06', 'A3.3', 'A3.3.2', 'SL', 'medium', 2, ['sql', 'between', 'and-or'], (rng) => {
    const d = pick(rng, DOMAINS);
    const rows = Array.from({ length: 8 }, (_, i) => ({
      name: d.sampleParents[i % d.sampleParents.length],
      grp: i % 2 === 0 ? 'A' : 'B',
      val: randInt(rng, 10, 90),
    }));
    const lo = randInt(rng, 20, 40);
    const hi = lo + randInt(rng, 25, 35);
    const ans = rows.filter((r) => r.val >= lo && r.val <= hi && r.grp === 'A').length;
    const tbl = rows.map((r) => `${r.name.padEnd(8)} | ${r.grp} | ${r.val}`).join('\n');
    return {
      kind: 'short',
      prompt: `Consider table <code>${d.parent}</code>:${codeBlock(`name     | grp | val\n${tbl}`, 'text')}Note that <code>BETWEEN</code> is <strong>inclusive</strong> on both ends. What integer is returned by:${codeBlock(`SELECT COUNT(*)\nFROM ${d.parent}\nWHERE grp = 'A' AND val BETWEEN ${lo} AND ${hi};`, 'sql')}`,
      placeholder: 'Enter an integer',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `Matching rows (grp='A' and ${lo} ≤ val ≤ ${hi}): ${rows.filter((r) => r.val >= lo && r.val <= hi && r.grp === 'A').map((r) => `${r.name}(${r.val})`).join(', ') || 'none'}.`,
        `COUNT(*) = <strong>${ans}</strong>.`,
      ],
    };
  }),

  q('a3-3-07', 'A3.3', 'A3.3.4', 'HL', 'medium', 2, ['sql', 'group-by', 'having'], (rng) => {
    const d = pick(rng, DOMAINS);
    const thresh = randInt(rng, 2, 5);
    return mcq(
      rng,
      `Why does this query fail in standard SQL?${codeBlock(`SELECT ${d.childPk}, COUNT(*)\nFROM ${d.junction}\nWHERE COUNT(*) >= ${thresh}\nGROUP BY ${d.childPk};`, 'sql')}`,
      'WHERE filters individual rows before grouping; aggregate conditions like COUNT(*) must go in HAVING.',
      [
        'COUNT(*) cannot be used together with GROUP BY.',
        `${d.childPk} must be wrapped inside SUM(${d.childPk}).`,
        'SQL requires ORDER BY whenever GROUP BY is present.',
      ],
      [
        'Execution order: FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY.',
        'At the WHERE stage, groups do not exist yet, so use <code>HAVING COUNT(*) &gt;= ' + thresh + '</code>.',
      ],
    );
  }),

  q('a3-3-08', 'A3.3', 'A3.3.2', 'SL', 'medium', 4, ['sql', 'join', 'order-by'], (rng) => {
    const d = pick(rng, DOMAINS);
    const thresh = randInt(rng, 3, 7);
    return {
      kind: 'structured',
      prompt: `Given <code>${d.parent}(${d.parentPk}, ${d.parentAttr})</code> and <code>${d.junction}(${d.parentPk}, ${d.childPk}, ${d.junctionMetric})</code>, construct an SQL query that lists each <code>${d.parentAttr}</code> and their <code>${d.junctionMetric}</code> where <code>${d.junctionMetric} &gt;= ${thresh}</code>, ordered from highest <code>${d.junctionMetric}</code> to lowest.`,
      rubric: [
        {
          point: `SELECTs ${d.parentAttr} and ${d.junctionMetric}.`,
          keywords: ['select', d.parentAttr.toLowerCase(), d.junctionMetric.toLowerCase()],
        },
        {
          point: `FROM ${d.parent} JOIN ${d.junction} ON matching ${d.parentPk}.`,
          keywords: ['join', ' on ', d.parentPk.toLowerCase()],
        },
        {
          point: `Filters with WHERE ${d.junctionMetric} >= ${thresh}.`,
          keywords: ['where', `>= ${thresh}`, `>=${thresh}`],
        },
        {
          point: `Orders results with ORDER BY ${d.junctionMetric} DESC.`,
          keywords: ['order by', 'desc'],
        },
      ],
    };
  }),

  q('a3-3-09', 'A3.3', 'A3.3.3', 'SL', 'hard', 2, ['indexes', 'trade-offs'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `A DBA adds B-tree indexes to every column of a heavily written <strong>${d.name}</strong> log table <code>${d.junction}</code>. What is the main consequence?`,
      'SELECT searches on indexed columns speed up, but every INSERT, UPDATE, and DELETE becomes slower because each index must also be updated.',
      [
        'Disk storage drops to zero because indexes compress the original rows.',
        'All foreign key constraints are automatically disabled.',
        'SELECT queries become slower while INSERT queries become O(1).',
      ],
      [
        'Indexes trade extra space and slower writes for faster O(log n) reads. Only index frequently searched/joined columns.',
      ],
    );
  }),

  q('a3-3-10', 'A3.3', 'A3.3.4', 'HL', 'hard', 3, ['sql', 'aggregates', 'sum-avg'], (rng) => {
    const d = pick(rng, DOMAINS);
    const targetGrp = d.sampleChildren[0];
    const otherGrp = d.sampleChildren[1];
    const grpVals = [randInt(rng, 2, 10) * 2, randInt(rng, 2, 10) * 2, randInt(rng, 2, 10) * 2, randInt(rng, 2, 10) * 2];
    const sumTarget = grpVals.reduce((a, b) => a + b, 0);
    const avgTarget = sumTarget / grpVals.length;
    const rows = [
      ...grpVals.map((v) => `${targetGrp.padEnd(11)} | ${v}`),
      `${otherGrp.padEnd(11)} | ${randInt(rng, 5, 25)}`,
      `${otherGrp.padEnd(11)} | ${randInt(rng, 5, 25)}`,
    ];
    const askAvg = randInt(rng, 0, 1) === 1;
    const ans = askAvg ? round2(avgTarget) : sumTarget;
    return {
      kind: 'short',
      prompt: `Given <code>${d.junction}</code>:${codeBlock(`group_name  | ${d.junctionMetric}\n${rows.join('\n')}`, 'text')}What numeric value is returned for <code>${targetGrp}</code> by:${codeBlock(`SELECT ${askAvg ? `AVG(${d.junctionMetric})` : `SUM(${d.junctionMetric})`} FROM ${d.junction}\nGROUP BY group_name\nHAVING group_name = '${targetGrp}';`, 'sql')}`,
      placeholder: 'Enter number',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0.01 },
      markscheme: [
        `Rows for <code>${targetGrp}</code>: ${grpVals.join(', ')}.`,
        askAvg ? `AVG = ${sumTarget} ÷ ${grpVals.length} = <strong>${ans}</strong>.` : `SUM = <strong>${ans}</strong>.`,
      ],
    };
  }),

  q('a3-3-11', 'A3.3', 'A3.3.5', 'HL', 'hard', 2, ['views', 'materialized'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `In a <strong>${d.name}</strong> database, how does a <strong>materialized (snapshot) view</strong> differ from a standard <strong>virtual view</strong>?`,
      'A materialized view stores the computed query results on disk (faster reads, but can be stale until refreshed), whereas a virtual view stores only the query definition.',
      [
        'A materialized view is always 100% up to date without refreshing, while a virtual view caches stale data.',
        'A virtual view requires duplicating every underlying table in RAM.',
        'Materialized views cannot contain JOIN or GROUP BY clauses.',
      ],
      [
        'Virtual view = saved SQL query (fresh, minimal storage, recomputed each read).',
        'Materialized view = stored snapshot (fast reads, extra space, needs refreshing).',
      ],
    );
  }),

  q('a3-3-12', 'A3.3', 'A3.3.4', 'HL', 'hard', 4, ['sql', 'group-by', 'having'], (rng) => {
    const d = pick(rng, DOMAINS);
    const minCount = randInt(rng, 2, 5);
    return {
      kind: 'structured',
      prompt: `Using table <code>${d.junction}(${d.parentPk}, ${d.childPk}, ${d.junctionMetric})</code> in the <strong>${d.name}</strong> database, write an SQL query that displays each <code>${d.childPk}</code> and its total number of rows (aliased as <code>total</code>), but <strong>only</strong> for groups with more than <strong>${minCount}</strong> rows, ordered from highest count to lowest.`,
      rubric: [
        {
          point: `SELECTs ${d.childPk} and COUNT(*) AS total.`,
          keywords: ['select', d.childPk.toLowerCase(), 'count(', 'total'],
        },
        {
          point: `Uses GROUP BY ${d.childPk}.`,
          keywords: ['group by', d.childPk.toLowerCase()],
        },
        {
          point: `Filters groups using HAVING COUNT(*) > ${minCount}.`,
          keywords: ['having', 'count(', `> ${minCount}`, `>${minCount}`],
        },
        {
          point: 'Sorts descending with ORDER BY total DESC (or COUNT(*) DESC).',
          keywords: ['order by', 'desc'],
        },
      ],
    };
  }),

  q('a3-3-13', 'A3.3', 'A3.3.4', 'HL', 'brutal', 3, ['sql', 'having-count'], (rng) => {
    const d = pick(rng, DOMAINS);
    const groups = d.sampleChildren.slice(0, 4);
    const counts = groups.map((g) => ({ g, c: randInt(rng, 1, 4) }));
    const threshold = randInt(rng, 2, 3);
    const ans = counts.filter((x) => x.c >= threshold).length;
    const rows = counts.flatMap(({ g, c }) => Array.from({ length: c }, () => `${g.padEnd(11)} | ${randInt(rng, 1, 9)}`));
    return {
      kind: 'short',
      prompt: `Given <code>${d.junction}</code> (${rows.length} rows total):${codeBlock(`category    | ${d.junctionMetric}\n${rows.join('\n')}`, 'text')}How many <strong>rows (groups)</strong> are returned by:${codeBlock(`SELECT category, COUNT(*) AS n\nFROM ${d.junction}\nGROUP BY category\nHAVING COUNT(*) >= ${threshold};`, 'sql')}`,
      placeholder: 'Enter group count',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [
        `Group counts: ${counts.map((x) => `${x.g}=${x.c}`).join(', ')}.`,
        `Groups with COUNT(*) ≥ ${threshold}: ${counts.filter((x) => x.c >= threshold).map((x) => x.g).join(', ') || 'none'} → <strong>${ans}</strong>.`,
      ],
    };
  }),

  q('a3-3-14', 'A3.3', 'A3.3.5', 'HL', 'brutal', 2, ['views', 'read-only'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `Why is a view defined with <code>GROUP BY ${d.childPk}</code> and <code>AVG(${d.junctionMetric})</code> normally <strong>read-only</strong>?`,
      'The database cannot uniquely determine which underlying source row(s) should change to satisfy an update to an aggregated value.',
      [
        'Views cannot inherit SELECT permissions from base tables.',
        'SQL forbids AVG() inside any table containing a foreign key.',
        'All views are automatically encrypted with a one-way hash.',
      ],
      [
        'Simple single-table views can often be updated, whereas joined/grouped/aggregated views lose the 1-to-1 row mapping and are read-only.',
      ],
    );
  }),

  q('a3-3-15', 'A3.3', 'A3.3.6', 'HL', 'brutal', 2, ['acid', 'transactions'], (rng) => {
    const acidCase = pick(rng, [
      {
        text: 'A power cut hits halfway through moving a booking: the old seat is deleted, but the new seat is never inserted, leaving the transaction half-done.',
        prop: 'Atomicity',
      },
      {
        text: 'A transaction inserts a grade of 99 when the schema enforces a rule that grades must be between 1 and 7.',
        prop: 'Consistency',
      },
      {
        text: 'A concurrent reader sees a student temporarily enrolled in zero courses in the middle of a transfer transaction.',
        prop: 'Isolation',
      },
      {
        text: 'The database reports COMMIT succeeded, then crashes 1 second later and the committed record is gone on reboot.',
        prop: 'Durability',
      },
    ]);
    const dist = ['Atomicity', 'Consistency', 'Isolation', 'Durability'].filter((x) => x !== acidCase.prop) as [string, string, string];
    return mcq(
      rng,
      `Which <strong>ACID</strong> transaction property has been violated?<br><em>${acidCase.text}</em>`,
      acidCase.prop,
      dist,
      [
        'Atomicity = all or nothing; Consistency = integrity rules preserved; Isolation = concurrent transactions do not interfere; Durability = committed writes survive crashes.',
      ],
    );
  }),

  q('a3-3-16', 'A3.3', 'A3.3.6', 'HL', 'brutal', 4, ['acid', 'explain'], (rng) => {
    const scenario = pick(rng, [
      'transferring $500 from savings to checking inside a banking database',
      'switching a student from History to Physics (delete old enrolment, insert new enrolment)',
      'deducting 2 items from Warehouse stock and inserting a CustomerOrder simultaneously',
    ]);
    return {
      kind: 'structured',
      prompt: `Explain how <strong>Atomicity</strong> and <strong>Isolation</strong> protect the database while ${scenario}.`,
      rubric: [
        {
          point: 'Recognizes the operation consists of two or more dependent SQL updates.',
          keywords: ['two', 'step', 'both', 'delete', 'insert', 'deduct', 'subtract'],
        },
        {
          point: 'Atomicity: all steps succeed together (COMMIT) or all are undone (ROLLBACK) — never half-completed.',
          keywords: ['atomicity', 'all or nothing', 'all-or-nothing', 'rollback', 'half', 'neither'],
        },
        {
          point: 'Isolation: concurrent transactions cannot view or depend on the intermediate uncommitted state.',
          keywords: ['isolation', 'other transaction', 'concurren', 'intermediate', 'uncommitted', 'same time'],
        },
        {
          point: 'Gives concrete harm prevented (e.g., lost money/course, double-spending/overselling stock).',
          keywords: ['vanish', 'double', 'missing', 'oversell', 'corrupt', 'inconsisten', 'lose'],
        },
      ],
    };
  }),

  q('a3-3-17', 'A3.3', 'A3.3.3', 'SL', 'nightmare', 3, ['b-tree-index', 'complexity'], (rng) => {
    const exp = pick(rng, [10, 12, 14, 16, 20]);
    const n = 2 ** exp;
    return {
      kind: 'short',
      prompt: `An unindexed table holds <strong>${n.toLocaleString('en-US')}</strong> rows (<code>2<sup>${exp}</sup></code>), so a worst-case linear scan examines all <code>N</code> rows. Assuming a balanced binary search tree model performs <code>log₂(N)</code> comparisons, how many <strong>times fewer</strong> comparisons (rounded to nearest integer) does it take compared to a linear scan?`,
      placeholder: 'Enter an integer',
      accepted: [String(Math.round(n / exp))],
      numeric: { value: Math.round(n / exp), tolerance: 1 },
      markscheme: [
        `Linear scan = ${n.toLocaleString('en-US')}.`,
        `Balanced search ≈ log₂(2<sup>${exp}</sup>) = ${exp}.`,
        `Ratio = ${n.toLocaleString('en-US')} ÷ ${exp} ≈ <strong>${Math.round(n / exp).toLocaleString('en-US')}</strong>× fewer comparisons.`,
      ],
    };
  }),

  q('a3-3-18', 'A3.3', 'A3.3.4', 'HL', 'nightmare', 4, ['sql', 'where-group-having'], (rng) => {
    const d = pick(rng, DOMAINS);
    const grps = d.sampleChildren.slice(0, 3);
    const rows = Array.from({ length: 9 }, (_, i) => ({
      grp: grps[i % grps.length],
      status: randInt(rng, 0, 2) === 0 ? 'Closed' : 'Open',
      val: randInt(rng, 10, 40),
    }));
    const openRows = rows.filter((r) => r.status === 'Open');
    const grouped: Record<string, number[]> = {};
    for (const r of openRows) {
      grouped[r.grp] = grouped[r.grp] ?? [];
      grouped[r.grp].push(r.val);
    }
    const minSum = randInt(rng, 30, 50);
    const surviving = Object.entries(grouped).filter(([, vs]) => vs.reduce((a, b) => a + b, 0) >= minSum);
    const totalSumReturned = surviving.reduce((acc, [, vs]) => acc + vs.reduce((a, b) => a + b, 0), 0);
    const tbl = rows.map((r) => `${r.grp.padEnd(11)} | ${r.status.padEnd(6)} | ${r.val}`).join('\n');
    return {
      kind: 'short',
      prompt: `Given <code>${d.junction}</code>:${codeBlock(`grp         | status | amount\n${tbl}`, 'text')}Compute the <strong>sum of all <code>total</code> values</strong> across every row returned by:${codeBlock(`SELECT grp, SUM(amount) AS total\nFROM ${d.junction}\nWHERE status = 'Open'\nGROUP BY grp\nHAVING SUM(amount) >= ${minSum};`, 'sql')}(If 0 groups survive, enter <code>0</code>.)`,
      placeholder: 'Enter an integer',
      accepted: [String(totalSumReturned)],
      numeric: { value: totalSumReturned, tolerance: 0 },
      markscheme: [
        `Step 1 (WHERE status='Open'): keep ${openRows.length} rows.`,
        `Step 2 (GROUP BY sums): ${Object.entries(grouped).map(([g, vs]) => `${g}=${vs.reduce((a, b) => a + b, 0)}`).join(', ') || 'none'}.`,
        `Step 3 (HAVING sum ≥ ${minSum}): ${surviving.map(([g, vs]) => `${g}=${vs.reduce((a, b) => a + b, 0)}`).join(', ') || 'none'}.`,
        `Combined total = <strong>${totalSumReturned}</strong>.`,
      ],
    };
  }),

  q('a3-3-19', 'A3.3', 'A3.3.5', 'HL', 'nightmare', 5, ['views', 'evaluate'], (rng) => {
    const d = pick(rng, DOMAINS);
    return {
      kind: 'structured',
      prompt: `A <strong>${d.name}</strong> analytics portal exposes a complex 5-table join with monthly aggregates to 200 regional managers, while restricting them from viewing personal names/emails. Evaluate using a <strong>virtual view</strong> versus a <strong>materialized view</strong>.`,
      rubric: [
        {
          point: 'Security benefit: both views expose only aggregated columns and hide personal identifiers.',
          keywords: ['secur', 'hide', 'restrict', 'personal', 'privacy', 'only aggregate'],
        },
        {
          point: 'Virtual view: always real-time/up-to-date and uses minimal extra storage, but re-runs the expensive 5-table join for every manager load.',
          keywords: ['virtual', 'up to date', 'real-time', 'storage', 're-run', 'slow', 'every time'],
        },
        {
          point: 'Materialized view: serves precomputed snapshots very quickly across 200 users, but consumes disk space and can be stale until refreshed.',
          keywords: ['materialized', 'snapshot', 'fast', 'space', 'stale', 'out of date', 'refresh'],
        },
        {
          point: 'Justified recommendation: materialized view refreshed on a schedule (e.g., hourly/nightly) suits monthly management reports well.',
          keywords: ['recommend', 'materialized', 'monthly', 'refresh', 'schedule', 'balance'],
        },
      ],
    };
  }),

  q('a3-3-20', 'A3.3', 'A3.3.6', 'HL', 'nightmare', 2, ['tcl', 'execution-order'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `Inside a SQL transaction for ${/^[aeiou]/i.test(d.name) ? 'an' : 'a'} <strong>${d.name}</strong> database, a script runs:${codeBlock(`BEGIN TRANSACTION;\nDELETE FROM ${d.junction};\nINSERT INTO ${d.junction} VALUES (1, 1, 5);\nROLLBACK;\nSELECT COUNT(*) FROM ${d.junction};`, 'sql')}If <code>${d.junction}</code> originally contained <strong>14</strong> rows, what does the final <code>SELECT COUNT(*)</code> return?`,
      '14 — ROLLBACK undoes every change made since BEGIN TRANSACTION.',
      [
        '1 — ROLLBACK only cancels DELETE, not INSERT.',
        '0 — DELETE auto-commits before ROLLBACK runs.',
        '15 — ROLLBACK restores deleted rows but keeps the newly inserted row.',
      ],
      [
        'ROLLBACK discards all uncommitted changes since BEGIN TRANSACTION, restoring the table to its exact prior state (14 rows).',
      ],
    );
  }),

  // ===========================================================================
  // SECTION A3.4 — Alternative Databases, Data Warehouses & Distributed DBs (20, all HL)
  // Topics: A3.4.1–A3.4.4 | Diffs: 4 easy, 4 medium, 4 hard, 4 brutal, 4 nightmare
  // Kinds: 10 mcq, 5 short, 5 structured
  // ===========================================================================
  q('a3-4-01', 'A3.4', 'A3.4.1', 'HL', 'easy', 1, ['nosql', 'spatial', 'in-memory'], (rng) => {
    const item = pick(rng, [
      { desc: 'finding the 5 nearest EV charging stations within 3 km of a GPS coordinate', ans: 'Spatial database' },
      { desc: 'a live multiplayer game leaderboard requiring sub-millisecond reads/writes in RAM', ans: 'In-memory database' },
      { desc: 'storing millions of flexible user posts where some have photos, some have polls, and some have videos', ans: 'NoSQL document database' },
      { desc: 'a startup renting managed database scaling and automated backups with zero on-site servers', ans: 'Cloud database' },
    ]);
    const dist = ['Spatial database', 'In-memory database', 'NoSQL document database', 'Cloud database'].filter((x) => x !== item.ans) as [string, string, string];
    return mcq(rng, `Which database type BEST fits <em>${item.desc}</em>?`, item.ans, dist, [item.ans]);
  }),

  q('a3-4-02', 'A3.4', 'A3.4.2', 'HL', 'easy', 1, ['data-warehouse', 'properties'], (rng) => {
    const prop = pick(rng, [
      { name: 'Time-variant', def: 'Every record is tied to a timestamp and years of historical snapshots are preserved for trend analysis.' },
      { name: 'Non-volatile', def: 'Once loaded, records are never overwritten or deleted, ensuring repeatable historical reports.' },
      { name: 'Integrated', def: 'Data from multiple operational systems is harmonized into one consistent currency, date format, and naming scheme.' },
      { name: 'Subject-oriented', def: 'Data is organized around analytical topics (e.g., sales, customers) rather than individual operational apps.' },
    ]);
    const dist = ['Time-variant', 'Non-volatile', 'Integrated', 'Subject-oriented'].filter((x) => x !== prop.name) as [string, string, string];
    return mcq(rng, `Which data warehouse characteristic is described below?<br><em>${prop.def}</em>`, prop.name, dist, [`<strong>${prop.name}</strong>: ${prop.def}`]);
  }),

  q('a3-4-03', 'A3.4', 'A3.4.3', 'HL', 'easy', 1, ['olap', 'operations'], (rng) => {
    const op = pick(rng, [
      { name: 'Slice', desc: 'fixing one dimension (e.g., viewing sales for March only)' },
      { name: 'Dice', desc: 'selecting a smaller sub-cube across multiple dimensions (e.g., coffee & tea, two cities, spring)' },
      { name: 'Drill down', desc: 'moving to finer granularity (e.g., from yearly totals to monthly to daily)' },
      { name: 'Roll up', desc: 'aggregating to coarser granularity (e.g., from city sales to country totals)' },
      { name: 'Pivot', desc: 'rotating the cube axes to compare rows and columns from a different angle' },
    ]);
    const dist = ['Slice', 'Dice', 'Drill down', 'Roll up', 'Pivot'].filter((x) => x !== op.name).slice(0, 3) as [string, string, string];
    return mcq(rng, `In OLAP analysis, which operation describes <em>${op.desc}</em>?`, op.name, dist, [`<strong>${op.name}</strong> = ${op.desc}.`]);
  }),

  q('a3-4-04', 'A3.4', 'A3.4.4', 'HL', 'easy', 2, ['replication', 'partitioning', 'math'], (rng) => {
    const baseGb = randInt(rng, 20, 100) * 10; // 200..1000
    const rep = randInt(rng, 2, 4);
    const totalGb = baseGb * rep;
    return {
      kind: 'short',
      prompt: `A distributed database stores <strong>${baseGb} GB</strong> of unique logical data with a replication factor of <strong>${rep}</strong> (every piece of data is kept on ${rep} nodes). What is the <strong>total raw storage</strong> (in GB) occupied across the cluster?`,
      placeholder: 'Enter GB',
      unitLabel: 'GB',
      accepted: [String(totalGb)],
      numeric: { value: totalGb, tolerance: 0 },
      markscheme: [`Total raw storage = ${baseGb} GB × ${rep} = <strong>${totalGb} GB</strong>.`],
    };
  }),

  q('a3-4-05', 'A3.4', 'A3.4.1', 'HL', 'medium', 2, ['nosql', 'json'], (rng) => {
    const d = pick(rng, DOMAINS);
    const user = pick(rng, d.sampleParents).toLowerCase();
    const likes = randInt(rng, 10, 500);
    const doc = `{\n  "user": "${user}",\n  "domain": "${d.name}",\n  "tags": ["live", "2026"],\n  "likes": ${likes}\n}`;
    return mcq(
      rng,
      `A NoSQL document store saves records like:${codeBlock(doc, 'json')}What is the key advantage of storing the next record with an extra <code>"video_url"</code> field and no <code>"tags"</code> field?`,
      'Schema flexibility — each document can have a different structure without altering existing records or running table migrations.',
      [
        'Guaranteed strict referential integrity across foreign keys.',
        'Automatic conversion into 3NF SQL tables in memory.',
        'Stronger multi-table JOIN performance than relational databases.',
      ],
      [
        'Document NoSQL stores lack a rigid schema, so evolving record shapes need no costly ALTER TABLE migration — at the cost of weaker integrity checks.',
      ],
    );
  }),

  q('a3-4-06', 'A3.4', 'A3.4.3', 'HL', 'medium', 2, ['data-mining', 'techniques'], (rng) => {
    const dm = pick(rng, [
      { tech: 'Association rule discovery', ex: 'shoppers who buy pasta frequently buy tomato sauce in the same basket' },
      { tech: 'Sequential pattern discovery', ex: 'buying a smartphone is commonly followed a week later by a case, then earbuds' },
      { tech: 'Anomaly detection', ex: 'flagging a credit card used in two continents within 45 minutes' },
      { tech: 'Clustering', ex: 'grouping unlabelled customers into natural spending segments' },
      { tech: 'Regression', ex: 'predicting next quarter\'s exact revenue figure from past trends' },
    ]);
    const dist = ['Association rule discovery', 'Sequential pattern discovery', 'Anomaly detection', 'Clustering', 'Regression'].filter((x) => x !== dm.tech).slice(0, 3) as [string, string, string];
    return mcq(rng, `Which data mining technique discovers that <em>${dm.ex}</em>?`, dm.tech, dist, [`<strong>${dm.tech}</strong> matches this pattern.`]);
  }),

  q('a3-4-07', 'A3.4', 'A3.4.4', 'HL', 'medium', 2, ['sharding', 'replication', 'math'], (rng) => {
    const nodes = pick(rng, [4, 5, 6, 8]);
    const rep = 2;
    const perNode = randInt(rng, 20, 60);
    const totalLogical = (nodes * perNode) / rep;
    return {
      kind: 'short',
      prompt: `A cluster of <strong>${nodes}</strong> servers holds <strong>${totalLogical} TB</strong> of unique data, evenly partitioned across the cluster with a replication factor of <strong>${rep}</strong>. How many <strong>TB</strong> of data does each server store?`,
      placeholder: 'Enter TB',
      unitLabel: 'TB',
      accepted: [String(perNode)],
      numeric: { value: perNode, tolerance: 0 },
      markscheme: [
        `Total replicated data = ${totalLogical} × ${rep} = ${totalLogical * rep} TB.`,
        `Per server = ${totalLogical * rep} ÷ ${nodes} = <strong>${perNode} TB</strong>.`,
      ],
    };
  }),

  q('a3-4-08', 'A3.4', 'A3.4.2', 'HL', 'medium', 4, ['data-warehouse', 'explain'], (rng) => {
    const d = pick(rng, DOMAINS);
    return {
      kind: 'structured',
      prompt: `Explain what it means to say that a <strong>${d.name}</strong> data warehouse is <strong>time-variant</strong> and <strong>non-volatile</strong>, and why each property matters for analytics.`,
      rubric: [
        {
          point: 'Time-variant: every record is stamped with a point in time and historical years are kept.',
          keywords: ['time-variant', 'time variant', 'timestamp', 'moment', 'histor', 'years'],
        },
        {
          point: 'Benefit of time-variant: enables trend analysis and year-over-year comparisons.',
          keywords: ['trend', 'compar', 'over time', 'pattern', 'season'],
        },
        {
          point: 'Non-volatile: once loaded, records are not updated or deleted (append-only).',
          keywords: ['non-volatile', 'non volatile', 'not changed', 'not deleted', 'append', 'immutable', 'read-only'],
        },
        {
          point: 'Benefit of non-volatile: reports are repeatable, consistent, and auditable.',
          keywords: ['repeat', 'same result', 'audit', 'trust', 'reproduc', 'consisten'],
        },
      ],
    };
  }),

  q('a3-4-09', 'A3.4', 'A3.4.1', 'HL', 'hard', 2, ['spatial', 'r-tree'], (rng) => {
    const km = randInt(rng, 2, 15);
    return mcq(
      rng,
      `A GIS emergency app must answer: <em>"Which clinics lie within ${km} km inside a wildfire smoke polygon?"</em> Why does a <strong>spatial database</strong> outperform storing plain <code>lat</code>/<code>lon</code> columns in a standard relational table?`,
      'It offers native geometry types (points, lines, polygons) and spatial indexes (e.g., R-trees) to answer proximity/containment queries without scanning every row.',
      [
        'It eliminates the need for coordinates by storing only street names as text.',
        'It runs exclusively inside the user\'s web browser with zero storage.',
        'Standard SQL tables cannot store floating-point decimal numbers.',
      ],
      [
        'Spatial databases natively index 2D/3D shapes so "within distance" and "inside polygon" queries run fast without brute-force trigonometry on every row.',
      ],
    );
  }),

  q('a3-4-10', 'A3.4', 'A3.4.3', 'HL', 'hard', 3, ['association-rules', 'lift'], (rng) => {
    const n = 200;
    const countA = randInt(rng, 4, 8) * 10; // 40..80
    const countB = randInt(rng, 5, 10) * 10; // 50..100
    const maxAB = Math.min(countA, countB) - 10;
    const countAB = randInt(rng, 2, Math.max(2, Math.floor(maxAB / 10))) * 10;
    const conf = countAB / countA;
    const pB = countB / n;
    const lift = round2(conf / pB);
    return {
      kind: 'short',
      prompt: `A retail data warehouse analyzes <strong>${n}</strong> baskets:<br>• <strong>${countA}</strong> contain Item A<br>• <strong>${countB}</strong> contain Item B<br>• <strong>${countAB}</strong> contain both A and B<br>Calculate the <strong>Lift</strong> of the association rule <code>A → B</code> (to 2 decimal places).`,
      placeholder: 'e.g. 1.33',
      accepted: [String(lift), lift.toFixed(2)],
      numeric: { value: lift, tolerance: 0.02 },
      markscheme: [
        `Confidence(A → B) = ${countAB} ÷ ${countA} = ${round2(conf)}.`,
        `Support(B) = ${countB} ÷ ${n} = ${round2(pB)}.`,
        `Lift = Confidence ÷ Support(B) = ${round2(conf)} ÷ ${round2(pB)} = <strong>${lift}</strong>.`,
      ],
    };
  }),

  q('a3-4-11', 'A3.4', 'A3.4.4', 'HL', 'hard', 2, ['distributed', 'transparency'], (rng) => {
    const mode = randInt(rng, 0, 1) === 1;
    if (mode) {
      return mcq(
        rng,
        'In a distributed database, users run a single SQL query without knowing that the table has been horizontally partitioned across Tokyo, Frankfurt, and Lima. Which property is this?',
        'Distribution transparency.',
        [
          'Replication factor.',
          'Materialized view caching.',
          'Two-phase commit.',
        ],
        ['Distribution transparency hides the fact that data is split/replicated across multiple nodes.'],
      );
    }
    return mcq(
      rng,
      'A developer connects to <code>db.hospital.org</code> and never has to know which physical continent or datacentre holds the rows. Which property is this?',
      'Location transparency.',
      [
        'Entity integrity.',
        'Non-volatility.',
        'Vertical scaling.',
      ],
      ['Location transparency hides the physical network location of each database fragment.'],
    );
  }),

  q('a3-4-12', 'A3.4', 'A3.4.1', 'HL', 'hard', 4, ['polyglot-persistence', 'justify'], (rng) => {
    const site = pick(rng, ['global ride-hailing app', 'online marketplace', 'smart-city transit platform']);
    return {
      kind: 'structured',
      prompt: `A <strong>${site}</strong> needs: (a) strictly accurate payment ledgers, (b) live GPS vehicle/rider "nearest" queries, and (c) ultra-fast temporary session carts/caches. Suggest a suitable database type for <strong>each</strong> requirement and justify it.`,
      rubric: [
        {
          point: 'Payment ledgers → Relational database (ACID transactions, strong integrity/SQL).',
          keywords: ['relational', 'sql', 'acid', 'transaction', 'integrity', 'ledger'],
        },
        {
          point: 'Live GPS/nearest queries → Spatial database (native point/polygon types, spatial indexes/R-tree).',
          keywords: ['spatial', 'gis', 'gps', 'distance', 'nearest', 'r-tree', 'polygon'],
        },
        {
          point: 'Session carts/caches → In-memory database (stored in RAM for extremely low latency).',
          keywords: ['in-memory', 'in memory', 'ram', 'fast', 'latency', 'cache'],
        },
        {
          point: 'Acknowledges trade-off / polyglot approach (combining engines adds operational complexity).',
          keywords: ['polyglot', 'combin', 'complex', 'trade-off', 'sync', 'hybrid'],
        },
      ],
    };
  }),

  q('a3-4-13', 'A3.4', 'A3.4.2', 'HL', 'brutal', 2, ['etl', 'warehouse'], (rng) => {
    const d = pick(rng, DOMAINS);
    return mcq(
      rng,
      `Why does a <strong>${d.name}</strong> extract, transform, and load (ETL) data into a separate data warehouse instead of running 5-year analytics queries directly on the live operational (OLTP) database?`,
      'Heavy analytical scans slow down live transactions, operational databases purge old history, and ETL cleans/integrates formats from multiple sources.',
      [
        'OLTP databases cannot execute SELECT statements.',
        'Data warehouses automatically remove all timestamps to save memory.',
        'ETL replaces every SQL table with a single CSV file.',
      ],
      [
        'OLTP optimizes fast, atomic current updates; warehouses optimize read-heavy historical queries across cleaned, integrated data.',
      ],
    );
  }),

  q('a3-4-14', 'A3.4', 'A3.4.4', 'HL', 'brutal', 3, ['two-phase-commit', 'fault-tolerance'], (rng) => {
    const n = randInt(rng, 3, 8);
    const rep = randInt(rng, 2, 5);
    const ask2pc = randInt(rng, 0, 1) === 1;
    if (ask2pc) {
      // Coordinator sends Prepare (n), gets Votes (n), sends Commit (n), gets Ack (n) = 4n (or 3n without final ack — state protocol explicitly!)
      const msgs = 3 * n;
      return {
        kind: 'short',
        prompt: `A Two-Phase Commit (2PC) coordinator runs across <strong>${n}</strong> participant nodes. Counting:<br>1. Coordinator → participants: <em>Prepare</em> (${n} messages)<br>2. Participants → coordinator: <em>Vote</em> (${n} messages)<br>3. Coordinator → participants: <em>Commit</em> (${n} messages)<br>How many <strong>total coordination messages</strong> are exchanged for a single distributed transaction (excluding final ACKs)?`,
        placeholder: 'Enter an integer',
        accepted: [String(msgs)],
        numeric: { value: msgs, tolerance: 0 },
        markscheme: [`3 rounds × ${n} participant nodes = <strong>${msgs} messages</strong>.`],
      };
    }
    const maxFailures = rep - 1;
    return {
      kind: 'short',
      prompt: `A distributed database stores every partition with a replication factor of <strong>${rep}</strong> across independent racks. Assuming read-only availability requires at least one healthy copy, how many <strong>simultaneous rack failures</strong> can it survive without losing read access to a partition?`,
      placeholder: 'Enter an integer',
      accepted: [String(maxFailures)],
      numeric: { value: maxFailures, tolerance: 0 },
      markscheme: [`With ${rep} replicas, up to ${rep} − 1 = <strong>${maxFailures}</strong> replicas can fail while 1 remains available.`],
    };
  }),

  q('a3-4-15', 'A3.4', 'A3.4.3', 'HL', 'brutal', 2, ['data-mining', 'bias', 'causation'], (rng) => {
    const ex = pick(rng, [
      'Recorded vandalism and theft co-occur in districts where police already patrol most heavily.',
      'Umbrella sales and slipping accidents rise on the exact same days.',
      'Customers who buy expensive espresso machines also tend to buy organic coffee beans.',
    ]);
    return mcq(
      rng,
      `A data mining rule identifies that <em>${ex}</em> What critical caution must analysts apply before acting on this rule?`,
      'Co-occurrence (correlation) does not prove causation, and historical data may reflect sampling/reporting bias that creates unfair feedback loops.',
      [
        'Data mining rules are always 100% causal because algorithms inspect billions of rows.',
        'Lift values above 1.0 guarantee ethical fairness.',
        'Association rules work only on normalized 3NF transactional tables.',
      ],
      [
        'Association and correlation discover patterns in recorded data; human judgement is required to check confounding causes and feedback-loop bias.',
      ],
    );
  }),

  q('a3-4-16', 'A3.4', 'A3.4.4', 'HL', 'brutal', 4, ['partitioning', 'replication'], (rng) => {
    const d = pick(rng, DOMAINS);
    return {
      kind: 'structured',
      prompt: `Explain the difference between <strong>partitioning (sharding)</strong> and <strong>replication</strong> in a distributed <strong>${d.name}</strong> database, stating one <strong>benefit</strong> and one <strong>limitation/cost</strong> of each.`,
      rubric: [
        {
          point: 'Partitioning splits the dataset so different nodes hold different subsets/rows.',
          keywords: ['partition', 'split', 'shard', 'subset', 'part of the data', 'different'],
        },
        {
          point: 'Partitioning benefit (scalability/shared load) & cost (cross-node joins/rebalancing complexity).',
          keywords: ['scal', 'workload', 'capacity', 'cross', 'join', 'rebalanc'],
        },
        {
          point: 'Replication keeps duplicate copies of the same data on multiple nodes.',
          keywords: ['replicat', 'cop', 'same data', 'multiple node', 'several'],
        },
        {
          point: 'Replication benefit (fault tolerance/local read speed) & cost (extra storage and sync/consistency overhead).',
          keywords: ['fault toleran', 'fail', 'availability', 'nearby', 'sync', 'consisten', 'storage'],
        },
      ],
    };
  }),

  q('a3-4-17', 'A3.4', 'A3.4.4', 'HL', 'nightmare', 2, ['cap', 'network-partition'], (rng) => {
    const cityA = pick(rng, ['Lima', 'London', 'Toronto']);
    const cityB = pick(rng, ['Tokyo', 'Sydney', 'Singapore']);
    return mcq(
      rng,
      `A submarine fibre cable breaks, isolating the <strong>${cityB}</strong> replica from <strong>${cityA}</strong>. Under strict <strong>Two-Phase Commit (ACID)</strong>, what must happen when a user in ${cityA} tries to withdraw funds?`,
      'The transaction must block or abort because the coordinator cannot obtain a unanimous Prepare/Commit vote from every replica.',
      [
        'Both sites silently allow conflicting writes and delete whichever one is smaller later.',
        'Two-Phase Commit automatically switches to NoSQL eventual consistency.',
        'The database duplicates money locally so both sites remain strictly consistent and 100% available.',
      ],
      [
        'During a network partition, a distributed system cannot simultaneously guarantee 100% immediate write availability AND zero stale/divergent reads (CAP trade-off).',
      ],
    );
  }),

  q('a3-4-18', 'A3.4', 'A3.4.2', 'HL', 'nightmare', 3, ['olap', 'cube-cells'], (rng) => {
    const products = randInt(rng, 4, 8);
    const stores = randInt(rng, 3, 6);
    const days = randInt(rng, 10, 30);
    const months = 1; // rolled up from days -> 1 month
    const regions = 2; // rolled up from stores -> 2 regions
    const baseCells = products * stores * days;
    const rolledCells = products * regions * months;
    const reduction = baseCells - rolledCells;
    return {
      kind: 'short',
      prompt: `An OLAP sales cube stores 1 cell per combination of <strong>${products}</strong> products × <strong>${stores}</strong> stores × <strong>${days}</strong> days. Analysts perform two <strong>roll-up</strong> operations: stores → <strong>${regions}</strong> regions, and days → <strong>${months}</strong> month. How many <strong>fewer cells</strong> does the rolled-up view contain compared to the base cube?`,
      placeholder: 'Enter an integer',
      accepted: [String(reduction)],
      numeric: { value: reduction, tolerance: 0 },
      markscheme: [
        `Base cells = ${products} × ${stores} × ${days} = ${baseCells}.`,
        `Rolled-up cells = ${products} × ${regions} × ${months} = ${rolledCells}.`,
        `Difference = ${baseCells} − ${rolledCells} = <strong>${reduction}</strong>.`,
      ],
    };
  }),

  q('a3-4-19', 'A3.4', 'A3.4.4', 'HL', 'nightmare', 6, ['evaluate', '2pc-vs-eventual'], (rng) => {
    const pair = pick(rng, [
      { strict: 'an international bank balance ledger', loose: 'a global social-media "likes" counter' },
      { strict: 'an airline seat-reservation system', loose: 'a collaborative playlist view counter' },
    ]);
    return {
      kind: 'structured',
      prompt: `Compare <strong>strict ACID consistency (Two-Phase Commit)</strong> against <strong>asynchronous eventual consistency</strong> for: (1) <em>${pair.strict}</em>, and (2) <em>${pair.loose}</em>. Explain what happens in each design when a cross-continent network link fails.`,
      rubric: [
        {
          point: 'Strict 2PC/ACID guarantees all replicas agree immediately and prevents double-spending/double-booking.',
          keywords: ['2pc', 'two-phase', 'acid', 'strong', 'immediate', 'double', 'agree'],
        },
        {
          point: 'Network-failure consequence of 2PC: high latency or unavailability (writes block/abort while waiting for the partitioned site).',
          keywords: ['block', 'abort', 'unavailable', 'slow', 'latency', 'wait', 'partition'],
        },
        {
          point: 'Eventual consistency keeps systems fast and available during link cuts by accepting writes locally and syncing later.',
          keywords: ['eventual', 'availab', 'async', 'fast', 'later', 'sync', 'local'],
        },
        {
          point: 'Trade-off: temporary stale/conflicting reads are unacceptable for (1) but acceptable for (2).',
          keywords: ['stale', 'temporary', 'out of date', 'conflict', 'accept', 'unaccept'],
        },
        {
          point: 'Justifies matching strategy to each system\'s risk profile.',
          keywords: [pair.strict.split(' ')[2] ?? 'bank', pair.loose.split(' ')[2] ?? 'social', 'therefore', 'recommend', 'suitable'],
        },
      ],
    };
  }),

  q('a3-4-20', 'A3.4', 'A3.4.3', 'HL', 'nightmare', 2, ['olap', 'multi-step'], (rng) => {
    const yr = randInt(rng, 2023, 2026);
    return mcq(
      rng,
      `Starting from a full sales cube <em>(Year × Region × Product)</em>, an analyst fixes <code>Year = ${yr}</code>, restricts to <em>two</em> regions and <em>three</em> products, expands <code>Year</code> down into individual quarters, and swaps rows with columns. What exact sequence of OLAP operations was performed?`,
      'Slice → Dice → Drill down → Pivot.',
      [
        'Roll up → Slice → Pivot → Dice.',
        'Dice → Roll up → Slice → Drill down.',
        'Drill down → Pivot → Roll up → Slice.',
      ],
      [
        `Fix Year=${yr} = Slice; subset of regions & products = Dice; Year→Quarters = Drill down; swap rows/columns = Pivot.`,
      ],
    );
  }),
];
