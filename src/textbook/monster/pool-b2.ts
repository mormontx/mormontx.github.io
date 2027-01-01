import { codeBlock, mcq, pick, q, randInt, type MonsterTemplate } from './types';

function uniqDist(correct: number, deltas: number[]): [string, string, string] {
  const out: string[] = [];
  for (const d of deltas) {
    const v = correct + d;
    if (v !== correct && !out.includes(String(v))) out.push(String(v));
    if (out.length === 3) break;
  }
  let k = 1;
  while (out.length < 3) {
    const v = correct + k;
    if (v !== correct && !out.includes(String(v))) out.push(String(v));
    k++;
  }
  return [out[0], out[1], out[2]];
}

function bubblePass(arr: number[], passes: number): { out: number[]; swaps: number; comparisons: number } {
  const a = [...arr];
  let swaps = 0;
  let comparisons = 0;
  for (let p = 0; p < passes; p++) {
    let swapped = false;
    for (let i = 0; i < a.length - 1 - p; i++) {
      comparisons++;
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        swaps++;
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return { out: a, swaps, comparisons };
}

function selectionPass(arr: number[], passes: number): number[] {
  const a = [...arr];
  for (let i = 0; i < passes && i < a.length - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[minIdx]) minIdx = j;
    }
    if (minIdx !== i) [a[i], a[minIdx]] = [a[minIdx], a[i]];
  }
  return a;
}

function listVariants(arr: number[]): string[] {
  const comma = arr.join(', ');
  const tight = arr.join(',');
  const space = arr.join(' ');
  return [comma, tight, space, `[${comma}]`, `[${tight}]`, `{${comma}}`];
}

function binSearchTrace(arr: number[], target: number): { found: boolean; comparisons: number; mids: number[]; log: string[] } {
  let low = 0;
  let high = arr.length - 1;
  let comparisons = 0;
  const mids: number[] = [];
  const log: string[] = [];
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons++;
    mids.push(mid);
    log.push(`low=${low}, high=${high}, mid=${mid}, val=${arr[mid]}`);
    if (arr[mid] === target) return { found: true, comparisons, mids, log };
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return { found: false, comparisons, mids, log };
}

function evalPostfix(tokens: string[]): number {
  const st: number[] = [];
  for (const tok of tokens) {
    if (tok === '+' || tok === '-' || tok === '*') {
      const b = st.pop()!;
      const a = st.pop()!;
      st.push(tok === '+' ? a + b : tok === '-' ? a - b : a * b);
    } else {
      st.push(Number(tok));
    }
  }
  return st[0];
}

function sortedUnique(rng: () => number, count: number, min: number, max: number): number[] {
  const set = new Set<number>();
  while (set.size < count) set.add(randInt(rng, min, max));
  return [...set].sort((a, b) => a - b);
}

function unsortedUnique(rng: () => number, count: number, min: number, max: number): number[] {
  const out: number[] = [];
  while (out.length < count) {
    const v = randInt(rng, min, max);
    if (!out.includes(v)) out.push(v);
  }
  return out;
}

export const POOL_B2: MonsterTemplate[] = [
  // =========================================================================
  // B2.1 PROGRAMMING FUNDAMENTALS (20 templates, all SL)
  // =========================================================================
  // --- Easy (4) ---
  q('b2-1-01', 'B2.1', 'B2.1.1', 'SL', 'easy', 2, ['arithmetic', 'modulo', 'division'], (rng, lang) => {
    const a = randInt(rng, 17, 59);
    const b = randInt(rng, 3, 9);
    const qVal = Math.floor(a / b);
    const rVal = a % b;
    const ans = qVal * 10 + rVal;
    const code =
      lang === 'python'
        ? `q = ${a} // ${b}\nr = ${a} % ${b}\nprint(q * 10 + r)`
        : `int q = ${a} / ${b};\nint r = ${a} % ${b};\nSystem.out.println(q * 10 + r);`;
    return {
      kind: 'short',
      prompt: `<p>What integer does the code below output?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 42',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Integer division: ${a} ÷ ${b} = ${qVal}.`, `Remainder: ${a} % ${b} = ${rVal}.`, `${qVal} × 10 + ${rVal} = ${ans}.`],
    };
  }),

  q('b2-1-02', 'B2.1', 'B2.1.2', 'SL', 'easy', 1, ['strings', 'indexing'], (rng, lang) => {
    const word = pick(rng, ['algorithm', 'computer', 'variable', 'protocol', 'compiler', 'database', 'recursion']);
    const idx = randInt(rng, 1, word.length - 2);
    const ans = `${word[idx]}${word.length}`;
    const code =
      lang === 'python'
        ? `s = "${word}"\nprint(s[${idx}] + str(len(s)))`
        : `String s = "${word}";\nSystem.out.println("" + s.charAt(${idx}) + s.length());`;
    return {
      kind: 'short',
      prompt: `<p>What exact text is printed by this ${lang === 'python' ? 'Python' : 'Java'} snippet?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. l9',
      accepted: [ans],
      markscheme: [`Zero-based index ${idx} in "${word}" is '${word[idx]}'.`, `Length of "${word}" is ${word.length}.`, `Output: ${ans}.`],
    };
  }),

  q('b2-1-03', 'B2.1', 'B2.1.3', 'SL', 'easy', 1, ['exceptions', 'types'], (rng, lang) => {
    const py = lang === 'python';
    const cases = [
      {
        code: py ? 'x = 12 / 0' : 'int x = 12 / 0;',
        ok: py ? 'ZeroDivisionError' : 'ArithmeticException',
        bad: py ? ['ValueError', 'IndexError', 'TypeError'] : ['NumberFormatException', 'ArrayIndexOutOfBoundsException', 'NullPointerException'],
      },
      {
        code: py ? 'n = int("forty")' : 'int n = Integer.parseInt("forty");',
        ok: py ? 'ValueError' : 'NumberFormatException',
        bad: py ? ['ZeroDivisionError', 'IndexError', 'FileNotFoundError'] : ['ArithmeticException', 'NullPointerException', 'IOException'],
      },
      {
        code: py ? 'arr = [4, 7, 9]\nprint(arr[5])' : 'int[] arr = {4, 7, 9};\nSystem.out.println(arr[5]);',
        ok: py ? 'IndexError' : 'ArrayIndexOutOfBoundsException',
        bad: py ? ['KeyError', 'ValueError', 'ZeroDivisionError'] : ['ArithmeticException', 'NullPointerException', 'NumberFormatException'],
      },
      {
        code: py ? 'f = open("missing.txt", "r")' : 'FileReader f = new FileReader("missing.txt");',
        ok: py ? 'FileNotFoundError' : 'FileNotFoundException',
        bad: py ? ['IndexError', 'ValueError', 'SyntaxError'] : ['ArithmeticException', 'NumberFormatException', 'ArrayIndexOutOfBoundsException'],
      },
    ];
    const c = pick(rng, cases);
    return mcq(
      rng,
      `<p>Which exception is raised when this ${py ? 'Python' : 'Java'} code runs?</p>${codeBlock(c.code, lang)}`,
      c.ok,
      c.bad as [string, string, string],
      [`Raises ${c.ok}.`],
    );
  }),

  q('b2-1-04', 'B2.1', 'B2.1.4', 'SL', 'easy', 1, ['debugging', 'error-types'], (rng, lang) => {
    const py = lang === 'python';
    const cases = [
      {
        code: py ? 'if x == 5\n    print("five")' : 'if (x == 5) {\n    System.out.println("five")\n}',
        ok: 'Syntax error',
        why: py ? 'Missing colon `:` at the end of the `if` header.' : 'Missing semicolon `;` at the end of the statement.',
      },
      {
        code: py ? 'nums = [2, 4, 6]\nprint(nums[3])' : 'int[] nums = {2, 4, 6};\nSystem.out.println(nums[3]);',
        ok: 'Runtime error',
        why: 'Valid syntax, but index 3 is out of bounds while the program executes.',
      },
      {
        code: py ? 'def average(a, b):\n    return a + b / 2' : 'double average(double a, double b) {\n    return a + b / 2;\n}',
        ok: 'Logic error',
        why: 'Runs without crashing, but missing parentheses means only `b` is divided by 2.',
      },
    ];
    const c = pick(rng, cases);
    return mcq(
      rng,
      `<p>Classify the error in the following ${py ? 'Python' : 'Java'} snippet:</p>${codeBlock(c.code, lang)}`,
      c.ok,
      ['Syntax error', 'Runtime error', 'Logic error', 'Linker error'].filter((x) => x !== c.ok).slice(0, 3) as [string, string, string],
      [c.ok, c.why],
    );
  }),

  // --- Medium (4) ---
  q('b2-1-05', 'B2.1', 'B2.1.1', 'SL', 'medium', 2, ['scope', 'variables'], (rng, lang) => {
    const g = randInt(rng, 5, 15);
    const local = randInt(rng, 20, 40);
    const code =
      lang === 'python'
        ? `x = ${g}\n\ndef f():\n    x = ${local}\n    return x\n\nf()\nprint(x)`
        : `class Demo {\n    static int x = ${g};\n    static int f() {\n        int x = ${local};\n        return x;\n    }\n    public static void main(String[] args) {\n        f();\n        System.out.println(x);\n    }\n}`;
    return mcq(
      rng,
      `<p>What does the program print?</p>${codeBlock(code, lang)}`,
      String(g),
      [String(local), String(g + local), 'Error: duplicate variable x'],
      [`Inside f(), assigning to x creates/updates a local variable (${local}) that shadows the outer/global x.`, `The outer x remains ${g}.`],
    );
  }),

  q('b2-1-06', 'B2.1', 'B2.1.2', 'SL', 'medium', 2, ['strings', 'substring'], (rng, lang) => {
    const word = pick(rng, ['PROGRAMMING', 'COMPUTING', 'ALGORITHM', 'FUNCTIONS', 'ITERATION', 'DEBUGGING']);
    const start = randInt(rng, 1, 4);
    const end = start + randInt(rng, 3, 5);
    const ans = word.slice(start, end);
    const code =
      lang === 'python'
        ? `text = "${word}"\nprint(text[${start}:${end}])`
        : `String text = "${word}";\nSystem.out.println(text.substring(${start}, ${end}));`;
    return {
      kind: 'short',
      prompt: `<p>State the exact output of this substring operation (remember the end index is exclusive):</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. ROGR',
      accepted: [ans, ans.toLowerCase()],
      markscheme: [`Start index ${start} is inclusive ('${word[start]}').`, `End index ${end} is exclusive.`, `Result: "${ans}".`],
    };
  }),

  q('b2-1-07', 'B2.1', 'B2.1.3', 'SL', 'medium', 2, ['exceptions', 'finally'], (rng, lang) => {
    const fail = rng() < 0.5;
    const val = fail ? '"abc"' : String(randInt(rng, 10, 40));
    const expected = fail ? 'E-F' : 'T-F';
    const code =
      lang === 'python'
        ? `out = ""\ntry:\n    n = int(${val})\n    out += "T"\nexcept ValueError:\n    out += "E"\nfinally:\n    out += "-F"\nprint(out)`
        : `String out = "";\ntry {\n    int n = Integer.parseInt(${fail ? '"abc"' : `"${val}"`});\n    out += "T";\n} catch (NumberFormatException e) {\n    out += "E";\n} finally {\n    out += "-F";\n}\nSystem.out.println(out);`;
    return mcq(
      rng,
      `<p>What does this exception-handling block print?</p>${codeBlock(code, lang)}`,
      expected,
      [fail ? 'T-F' : 'E-F', fail ? 'E' : 'T', 'T-E-F'],
      [fail ? 'Parsing "abc" throws an exception, so the catch/except branch runs ("E").' : 'Parsing succeeds, so the try branch finishes ("T").', 'The finally block ALWAYS runs ("-F").'],
    );
  }),

  q('b2-1-08', 'B2.1', 'B2.1.4', 'SL', 'medium', 2, ['debugging', 'off-by-one'], (rng, lang) => {
    const n = randInt(rng, 4, 8);
    // Intended sum 1..n, buggy stops at n-1
    let buggySum = 0;
    for (let i = 1; i < n; i++) buggySum += i;
    const intended = (n * (n + 1)) / 2;
    const code =
      lang === 'python'
        ? `# Intended: sum integers from 1 to ${n} inclusive\ntotal = 0\nfor i in range(1, ${n}):\n    total += i\nprint(total)`
        : `// Intended: sum integers from 1 to ${n} inclusive\nint total = 0;\nfor (int i = 1; i < ${n}; i++) {\n    total += i;\n}\nSystem.out.println(total);`;
    return {
      kind: 'short',
      prompt: `<p>The code below has an <strong>off-by-one bug</strong>. What value does the <strong>buggy code</strong> actually print?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 10',
      accepted: [String(buggySum)],
      numeric: { value: buggySum, tolerance: 0 },
      markscheme: [`The loop stops at ${n - 1}, omitting ${n}.`, `Buggy output: ${buggySum} (intended was ${intended}).`],
    };
  }),

  // --- Hard (4) ---
  q('b2-1-09', 'B2.1', 'B2.1.1', 'SL', 'hard', 3, ['casting', 'types', 'expressions'], (rng, lang) => {
    const a = randInt(rng, 5, 11);
    const b = randInt(rng, 2, 4);
    const c = randInt(rng, 1, 5);
    const py = lang === 'python';
    // Compare carefully: int(a / b) + int("c" + "2") or similar
    const div = Math.floor(a / b);
    const strNum = Number(`${c}${b}`);
    const ans = div + strNum;
    const code = py
      ? `a = ${a}\nb = ${b}\ns = "${c}" + str(b)\nprint(int(a / b) + int(s))`
      : `int a = ${a};\nint b = ${b};\nString s = "${c}" + b;\nSystem.out.println((int)((double) a / b) + Integer.parseInt(s));`;
    return {
      kind: 'short',
      prompt: `<p>Trace the type conversions carefully. What integer is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 24',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`s is string "${c}${b}", parsed to integer ${strNum}.`, `Integer part of ${a} / ${b} is ${div}.`, `${div} + ${strNum} = ${ans}.`],
    };
  }),

  q('b2-1-10', 'B2.1', 'B2.1.2', 'SL', 'hard', 3, ['strings', 'parsing'], (rng, lang) => {
    const cat = pick(rng, ['BK', 'CS', 'HW', 'LB']);
    const yr = randInt(rng, 2021, 2028);
    const seq = String(randInt(rng, 10, 999)).padStart(4, '0');
    const codeStr = `${cat}-${yr}-${seq}`;
    const add = randInt(rng, 1, 5);
    const ans = yr + add;
    const code =
      lang === 'python'
        ? `code = "${codeStr}"\nyear = int(code[3:7])\nprint(year + ${add})`
        : `String code = "${codeStr}";\nint year = Integer.parseInt(code.substring(3, 7));\nSystem.out.println(year + ${add});`;
    return {
      kind: 'short',
      prompt: `<p>Trace this product-code parser (${lang === 'python' ? 'Python' : 'Java'}). What exact integer is output?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 2027',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Substring [3..7) extracts "${yr}".`, `Parsed integer + ${add} = ${ans}.`],
    };
  }),

  q('b2-1-11', 'B2.1', 'B2.1.3', 'SL', 'hard', 4, ['exceptions', 'finally', 'structured'], (rng, lang) => {
    const res = pick(rng, ['a file handle reading `scores.txt`', 'a database connection executing a query', 'a network socket downloading telemetry']);
    return {
      kind: 'structured',
      prompt: `<p>Explain the purpose of a <code>finally</code> block in ${lang === 'python' ? 'Python' : 'Java'} using the example of ${res}.</p>`,
      rubric: [
        { point: 'States that `finally` executes regardless of whether an exception occurred.', keywords: ['always', 'whether', 'regardless', 'either', 'error', 'exception', 'both'] },
        { point: 'Identifies a realistic failure that could happen inside `try`.', keywords: ['fail', 'missing', 'corrupt', 'timeout', 'disconnect', 'permission', 'io', 'error', 'not found'] },
        { point: 'States the cleanup action placed in `finally` (closing/releasing the resource).', keywords: ['close', 'release', 'free', 'clean', 'unlock', 'flush'] },
        { point: 'Explains the consequence of skipping cleanup (resource leak, lock held, lost buffered data).', keywords: ['leak', 'other program', 'lock', 'memory', 'corrupt', 'unavailable', 'exhaust'] },
      ],
    };
  }),

  q('b2-1-12', 'B2.1', 'B2.1.4', 'SL', 'hard', 2, ['debugging', 'tools'], (rng) => {
    const scenarios = [
      {
        s: 'A loop runs 10,000 times and produces the wrong sum only on iteration 7,412.',
        ok: 'Set a conditional breakpoint (e.g. `i == 7412`) and inspect variables in the Watch pane',
        bad: ['Remove all comments from the file', 'Reinstall the compiler/interpreter', 'Add 10,000 print statements and scroll manually'] as [string, string, string],
      },
      {
        s: 'You suspect a helper function returns the wrong value, so you want to inspect each line inside that helper when it is called.',
        ok: 'Pause at the call site and use Step Into',
        bad: ['Use Step Over to skip past the call without entering it', 'Delete the helper and paste it everywhere', 'Catch all exceptions silently'] as [string, string, string],
      },
      {
        s: 'A logic error persists across 200 lines of unfamiliar code, with no runtime crash.',
        ok: 'Trace variable states with a trace table or rubber-duck explain each line against expected postconditions',
        bad: ['Wrap the entire program in `try/except: pass`', 'Rename every variable to single letters', 'Ignore the bug if unit tests sometimes pass'] as [string, string, string],
      },
    ];
    const c = pick(rng, scenarios);
    return mcq(rng, `<p>Which debugging technique is most appropriate for this situation?</p><p>${c.s}</p>`, c.ok, c.bad, [c.ok]);
  }),

  // --- Brutal (4) ---
  q('b2-1-13', 'B2.1', 'B2.1.1', 'SL', 'brutal', 4, ['scope', 'shadowing', 'trace'], (rng, lang) => {
    const a = randInt(rng, 2, 6);
    const b = randInt(rng, 3, 7);
    const c = randInt(rng, 1, 5);
    const r1 = a + b;
    const r2 = r1 + c;
    const ans = r2 * 10 + a;
    const code =
      lang === 'python'
        ? `x = ${a}\n\ndef outer(y):\n    x = y + ${b}\n    def inner():\n        return x + ${c}\n    return inner()\n\nres = outer(x)\nprint(res * 10 + x)`
        : `class Scope {\n    static int x = ${a};\n    static int helper(int y) {\n        int x = y + ${b};\n        return x + ${c};\n    }\n    public static void main(String[] args) {\n        int res = helper(x);\n        System.out.println(res * 10 + x);\n    }\n}`;
    return {
      kind: 'short',
      prompt: `<p>Trace the nested scopes carefully (${lang === 'python' ? 'Python' : 'Java'}). What exact integer is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 124',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Call passes outer x = ${a} into y.`, `Local x inside function becomes ${a} + ${b} = ${r1}.`, `Returned res = ${r1} + ${c} = ${r2}, while global/static x is still ${a}.`, `${r2} × 10 + ${a} = ${ans}.`],
    };
  }),

  q('b2-1-14', 'B2.1', 'B2.1.2', 'SL', 'brutal', 3, ['strings', 'methods', 'trace'], (rng, lang) => {
    const item = pick(rng, [
      { base: '  ib-cs-2027  ', sep: '-' },
      { base: '  py/java/27  ', sep: '/' },
      { base: '  data.code.99  ', sep: '.' },
    ]);
    const cleaned = item.base.trim().toUpperCase().split(item.sep).join('_');
    const parts = cleaned.split('_');
    const ans = `${parts[0]}-${parts[2].length}`;
    const code =
      lang === 'python'
        ? `s = "${item.base}"\nparts = s.strip().upper().replace("${item.sep}", "_").split("_")\nprint(parts[0] + "-" + str(len(parts[2])))`
        : `String s = "${item.base}";\nString[] parts = s.trim().toUpperCase().replace("${item.sep}", "_").split("_");\nSystem.out.println(parts[0] + "-" + parts[2].length());`;
    return {
      kind: 'short',
      prompt: `<p>What exact text is printed after chaining these string operations?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. IB-4',
      accepted: [ans],
      markscheme: [`After strip/trim + upper + replace: "${cleaned}".`, `parts = [${parts.map((p) => `"${p}"`).join(', ')}].`, `parts[0] = "${parts[0]}", len(parts[2]) = ${parts[2].length} -> "${ans}".`],
    };
  }),

  q('b2-1-15', 'B2.1', 'B2.1.3', 'SL', 'brutal', 3, ['exceptions', 'return', 'finally'], (rng, lang) => {
    const divisor = pick(rng, [0, 2]);
    const py = lang === 'python';
    const ans = divisor === 0 ? 'EF' : 'TF';
    const code = py
      ? `log = []\ndef run(d):\n    try:\n        x = 10 // d\n        log.append("T")\n        return x\n    except ZeroDivisionError:\n        log.append("E")\n        return -1\n    finally:\n        log.append("F")\n\nrun(${divisor})\nprint("".join(log))`
      : `static String run(int d) {\n    String log = "";\n    try {\n        int x = 10 / d;\n        log += "T";\n        return log;\n    } catch (ArithmeticException e) {\n        log += "E";\n        return log;\n    } finally {\n        log += "F";\n        System.out.print("F");\n    }\n}\n// Output of System.out.println(run(${divisor})):\n// (Note: Java returns the value captured BEFORE finally appends to local String 'log'!)`;
    if (py) {
      return {
        kind: 'short',
        prompt: `<p>Trace <code>try/except/finally</code> with early <code>return</code>. What exact string is printed?</p>${codeBlock(code, lang)}`,
        placeholder: 'e.g. EF',
        accepted: [ans, ans.toLowerCase()],
        markscheme: [divisor === 0 ? '10 // 0 raises ZeroDivisionError -> appends "E".' : '10 // 2 succeeds -> appends "T".', '`finally` runs even after `return` -> appends "F".', `Result: "${ans}".`],
      };
    }
    const javaPrinted = divisor === 0 ? 'FE' : 'FT';
    return {
      kind: 'short',
      prompt: `<p>Trace Java's subtle <code>return</code> + <code>finally</code> interaction carefully! What two characters appear on stdout in order?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. FE',
      accepted: [javaPrinted, javaPrinted.toLowerCase()],
      markscheme: [
        divisor === 0 ? 'Catch sets log="E" and prepares return value "E".' : 'Try sets log="T" and prepares return value "T".',
        'Before returning, finally executes System.out.print("F") FIRST.',
        `Then caller prints the returned string "${divisor === 0 ? 'E' : 'T'}", giving "${javaPrinted}".`,
      ],
    };
  }),

  q('b2-1-16', 'B2.1', 'B2.1.4', 'SL', 'brutal', 4, ['debugging', 'trace', 'logic-bug'], (rng, lang) => {
    const arr = Array.from({ length: 6 }, () => randInt(rng, 2, 12));
    // Bug: resets acc = 0 when v is even instead of skipping
    let buggy = 0;
    for (const v of arr) {
      if (v % 2 === 0) buggy = 0;
      else buggy += v;
    }
    const intended = arr.filter((v) => v % 2 !== 0).reduce((s, v) => s + v, 0);
    const code =
      lang === 'python'
        ? `# Intended: sum only odd numbers\nvals = [${arr.join(', ')}]\nacc = 0\nfor v in vals:\n    if v % 2 == 0:\n        acc = 0\n    else:\n        acc += v\nprint(acc)`
        : `// Intended: sum only odd numbers\nint[] vals = {${arr.join(', ')}};\nint acc = 0;\nfor (int v : vals) {\n    if (v % 2 == 0) {\n        acc = 0;\n    } else {\n        acc += v;\n    }\n}\nSystem.out.println(acc);`;
    return {
      kind: 'short',
      prompt: `<p>What is the difference <code>intended - buggy</code> between the intended sum of odd numbers and what this buggy code actually prints?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 9',
      accepted: [String(intended - buggy)],
      numeric: { value: intended - buggy, tolerance: 0 },
      markscheme: [`Intended sum of odds = ${intended}.`, `Buggy output (resets to 0 on every even number) = ${buggy}.`, `Difference = ${intended} − ${buggy} = ${intended - buggy}.`],
    };
  }),

  // --- Nightmare (4) ---
  q('b2-1-17', 'B2.1', 'B2.1.1', 'SL', 'nightmare', 6, ['scope', 'global', 'structured'], (rng) => {
    const dom = pick(rng, ['an air-traffic radar tracker', 'a multi-user bank ledger', 'a multiplayer physics server']);
    return {
      kind: 'structured',
      prompt: `<p>In ${dom}, 40 different functions directly read and mutate shared global variables. <strong>(a)</strong> Explain two serious engineering defects this causes, and <strong>(b)</strong> explain how to refactor it safely using local scope, parameters, and return values.</p>`,
      rubric: [
        { point: 'Defect 1: unintended side effects / hidden coupling between distant functions.', keywords: ['side effect', 'coupling', 'modify', 'alter', 'unexpected', 'overwrite', 'hidden', 'corrupt'] },
        { point: 'Defect 2: hard to test, debug, or reason about order/concurrency.', keywords: ['test', 'debug', 'trace', 'reproduc', 'thread', 'race', 'concurren', 'order'] },
        { point: 'Refactor: pass required state explicitly via parameters.', keywords: ['parameter', 'argument', 'pass', 'input'] },
        { point: 'Refactor: produce updated values via return statements / pure functions.', keywords: ['return', 'pure', 'immutable', 'new value', 'avoid mutating'] },
        { point: 'Use constants (`const`/`final`) only for truly unchanging global configuration.', keywords: ['constant', 'final', 'read-only', 'unchang', 'config'] },
        { point: 'Connects refactoring to easier unit testing / isolated verification.', keywords: ['unit test', 'isolat', 'predict', 'repeatable', 'mock'] },
      ],
    };
  }),

  q('b2-1-18', 'B2.1', 'B2.1.2', 'SL', 'nightmare', 4, ['strings', 'caesar', 'trace'], (rng, lang) => {
    const word = pick(rng, ['CODE', 'JAVA', 'BYTE', 'LOOP', 'NODE', 'DATA']);
    const shift = randInt(rng, 2, 5);
    const enc = word
      .split('')
      .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65))
      .join('');
    const code =
      lang === 'python'
        ? `s = "${word}"\nout = ""\nfor ch in s:\n    pos = (ord(ch) - 65 + ${shift}) % 26\n    out += chr(pos + 65)\nprint(out)`
        : `String s = "${word}";\nString out = "";\nfor (int i = 0; i < s.length(); i++) {\n    int pos = (s.charAt(i) - 'A' + ${shift}) % 26;\n    out += (char)(pos + 'A');\n}\nSystem.out.println(out);`;
    return {
      kind: 'short',
      prompt: `<p>Trace this Caesar-shift string transformation (${lang === 'python' ? 'Python' : 'Java'}). What exact 4-letter string is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. EQFG',
      accepted: [enc, enc.toLowerCase()],
      markscheme: [`Shifts each uppercase letter forward by ${shift} positions modulo 26.`, `"${word}" -> "${enc}".`],
    };
  }),

  q('b2-1-19', 'B2.1', 'B2.1.3', 'SL', 'nightmare', 6, ['exceptions', 'design', 'structured'], (rng) => {
    const sys = pick(rng, ['a hospital dosage calculator', 'a CSV bank-transfer importer', 'an automated exam-mark uploader']);
    return {
      kind: 'structured',
      prompt: `<p>Critique a programmer who wraps all of ${sys} in a single empty <code>try { ... } catch (Exception e) {}</code> (Python: <code>except: pass</code>), and design a defensive exception-handling strategy instead.</p>`,
      rubric: [
        { point: 'Explains why swallowing all exceptions is dangerous (hides bugs, silent data loss/wrong results).', keywords: ['silent', 'hide', 'swallow', 'mask', 'invisible', 'lose', 'wrong', 'debug'] },
        { point: 'Recommends catching specific exception types rather than broad base Exception.', keywords: ['specific', 'exact', 'narrow', 'ValueError', 'NumberFormatException', 'IOException', 'type'] },
        { point: 'Uses input validation / guard clauses proactively before risky ops.', keywords: ['validat', 'check', 'guard', 'before', 'range', 'empty', 'format', 'null'] },
        { point: 'Logs context or raises/reports actionable error message without crashing entire batch silently.', keywords: ['log', 'message', 'report', 'record', 'alert', 'context', 'line'] },
        { point: 'Ensures resource cleanup using `finally` / `with` / `try-with-resources`.', keywords: ['finally', 'with', 'close', 'resource', 'try-with-resources'] },
        { point: 'Preserves safe failure state (fail-closed / rollback / reject invalid record).', keywords: ['rollback', 'reject', 'abort', 'safe', 'atomic', 'partial', 'fail'] },
      ],
    };
  }),

  q('b2-1-20', 'B2.1', 'B2.1.4', 'SL', 'nightmare', 3, ['strings', 'equality', 'trap'], (rng, lang) => {
    const word = pick(rng, ['cat', 'sun', 'bit', 'map', 'key']);
    const py = lang === 'python';
    if (py) {
      const n1 = randInt(rng, 2, 5);
      const n2 = randInt(rng, 1, 3);
      // Float precision trap in Python or slicing negative step
      const s = `${word}123`;
      const reversed = s.split('').reverse().join('').slice(0, n1);
      const ans = `${reversed.length}-${reversed[n2 - 1] ?? reversed[0]}`;
      const code = `s = "${s}"\nr = s[::-1][:${n1}]\nprint(f"{len(r)}-{r[${Math.min(n2 - 1, reversed.length - 1)}]}")`;
      return {
        kind: 'short',
        prompt: `<p>Trace the reversed Python slice carefully. What exact text is printed?</p>${codeBlock(code, lang)}`,
        placeholder: 'e.g. 3-2',
        accepted: [ans],
        markscheme: [`s[::-1] reverses "${s}" to "${s.split('').reverse().join('')}".`, `Taking [:${n1}] yields "${reversed}".`, `Output: "${ans}".`],
      };
    }
    const code = `String a = new String("${word}");\nString b = new String("${word}");\nint score = 0;\nif (a == b) score += 10;\nif (a.equals(b)) score += 3;\nSystem.out.println(score);`;
    return {
      kind: 'short',
      prompt: `<p>Trace this classic Java string-comparison trap. What integer is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 3',
      accepted: ['3'],
      numeric: { value: 3, tolerance: 0 },
      markscheme: ['`new String(...)` creates two distinct objects, so `a == b` compares references -> false.', '`a.equals(b)` compares character contents -> true (+3).', 'Output: 3.'],
    };
  }),

  // =========================================================================
  // B2.2 DATA STRUCTURES (20 templates, all SL)
  // =========================================================================
  // --- Easy (4) ---
  q('b2-2-01', 'B2.2', 'B2.2.1', 'SL', 'easy', 1, ['static', 'dynamic'], (rng) => {
    const cases = [
      { s: 'Storing the 24 hourly temperature readings for exactly one calendar day', ok: 'Static array', bad: ['Dynamic list', 'Stack', 'Queue'] as [string, string, string], why: 'The exact count (24) is known in advance and fixed.' },
      { s: 'Storing a chat app’s incoming messages where users may send 0 or 50,000 messages', ok: 'Dynamic list', bad: ['Static 10-element array', 'Boolean flag', 'Fixed 2D array'] as [string, string, string], why: 'Size grows unpredictably at runtime.' },
    ];
    const c = pick(rng, cases);
    return mcq(rng, `<p>Which data structure is the best fit for: ${c.s}?</p>`, c.ok, c.bad, [c.ok, c.why]);
  }),

  q('b2-2-02', 'B2.2', 'B2.2.2', 'SL', 'easy', 1, ['arrays', '2d'], (rng, lang) => {
    const grid = [
      [randInt(rng, 1, 9), randInt(rng, 1, 9), randInt(rng, 1, 9)],
      [randInt(rng, 1, 9), randInt(rng, 1, 9), randInt(rng, 1, 9)],
      [randInt(rng, 1, 9), randInt(rng, 1, 9), randInt(rng, 1, 9)],
    ];
    const r = randInt(rng, 0, 2);
    const c = randInt(rng, 0, 2);
    const val = grid[r][c];
    const code =
      lang === 'python'
        ? `grid = [\n    [${grid[0].join(', ')}],\n    [${grid[1].join(', ')}],\n    [${grid[2].join(', ')}]\n]\nprint(grid[${r}][${c}])`
        : `int[][] grid = {\n    {${grid[0].join(', ')}},\n    {${grid[1].join(', ')}},\n    {${grid[2].join(', ')}}\n};\nSystem.out.println(grid[${r}][${c}]);`;
    return {
      kind: 'short',
      prompt: `<p>What integer is printed by this 2D array lookup?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 5',
      accepted: [String(val)],
      numeric: { value: val, tolerance: 0 },
      markscheme: [`Row index ${r}, column index ${c} (zero-based) holds ${val}.`],
    };
  }),

  q('b2-2-03', 'B2.2', 'B2.2.3', 'SL', 'easy', 1, ['stack', 'lifo'], (rng) => {
    const items = unsortedUnique(rng, 4, 1, 9).map(String);
    return mcq(
      rng,
      `<p>Items <strong>${items.join(', ')}</strong> are pushed onto an empty stack in that order. Which item is removed by the <strong>first</strong> <code>pop()</code>?</p>`,
      items[3],
      [items[0], items[1], items[2]],
      ['A stack is LIFO (Last In, First Out).', `The last item pushed (${items[3]}) is popped first.`],
    );
  }),

  q('b2-2-04', 'B2.2', 'B2.2.4', 'SL', 'easy', 1, ['queue', 'fifo'], (rng) => {
    const items = unsortedUnique(rng, 4, 1, 9).map(String);
    return mcq(
      rng,
      `<p>Items <strong>${items.join(', ')}</strong> are enqueued into an empty queue in that order. Which item is removed by the <strong>first</strong> <code>dequeue()</code>?</p>`,
      items[0],
      [items[3], items[2], items[1]],
      ['A queue is FIFO (First In, First Out).', `The first item enqueued (${items[0]}) is dequeued first.`],
    );
  }),

  // --- Medium (4) ---
  q('b2-2-05', 'B2.2', 'B2.2.1', 'SL', 'medium', 2, ['dynamic-list', 'shifting'], (rng) => {
    const ask = rng() < 0.5;
    return mcq(
      rng,
      ask
        ? '<p>Why is inserting a new element at index <code>0</code> of a contiguous array/list much slower than appending at the end?</p>'
        : '<p>What happens internally when a dynamic array/ArrayList runs out of backing capacity during an append?</p>',
      ask
        ? 'Every existing element must be shifted one slot to the right — O(n) work.'
        : 'A larger contiguous array is allocated, existing elements are copied into it, and the new item is added.',
      ask
        ? [
            'The operating system must restart the program to free index 0.',
            'Arrays are sorted automatically on every insertion.',
            'Index 0 is stored on disk rather than RAM.',
          ]
        : [
            'Only the newly added element is stored in a separate disk file.',
            'The oldest element is overwritten silently.',
            'The array converts itself into a hash table.',
          ],
      [ask ? 'Contiguous indexing requires shifting all n elements right.' : 'Dynamic arrays resize by allocating a bigger block and copying elements.'],
    );
  }),

  q('b2-2-06', 'B2.2', 'B2.2.2', 'SL', 'medium', 2, ['arrays', '2d', 'sum'], (rng, lang) => {
    const grid = [
      [randInt(rng, 1, 9), randInt(rng, 1, 9), randInt(rng, 1, 9)],
      [randInt(rng, 1, 9), randInt(rng, 1, 9), randInt(rng, 1, 9)],
      [randInt(rng, 1, 9), randInt(rng, 1, 9), randInt(rng, 1, 9)],
    ];
    const isRow = rng() < 0.5;
    const idx = randInt(rng, 0, 2);
    const sum = isRow ? grid[idx].reduce((a, b) => a + b, 0) : grid[0][idx] + grid[1][idx] + grid[2][idx];
    const code =
      lang === 'python'
        ? `grid = [\n    [${grid[0].join(', ')}],\n    [${grid[1].join(', ')}],\n    [${grid[2].join(', ')}]\n]\ntotal = 0\nfor i in range(3):\n    total += ${isRow ? `grid[${idx}][i]` : `grid[i][${idx}]`}\nprint(total)`
        : `int[][] grid = {\n    {${grid[0].join(', ')}},\n    {${grid[1].join(', ')}},\n    {${grid[2].join(', ')}}\n};\nint total = 0;\nfor (int i = 0; i < 3; i++) {\n    total += ${isRow ? `grid[${idx}][i]` : `grid[i][${idx}]`};\n}\nSystem.out.println(total);`;
    return {
      kind: 'short',
      prompt: `<p>What sum is output by this 2D traversal?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 16',
      accepted: [String(sum)],
      numeric: { value: sum, tolerance: 0 },
      markscheme: [`Sums ${isRow ? `row ${idx}` : `column ${idx}`}: ${isRow ? grid[idx].join(' + ') : `${grid[0][idx]} + ${grid[1][idx]} + ${grid[2][idx]}`} = ${sum}.`],
    };
  }),

  q('b2-2-07', 'B2.2', 'B2.2.3', 'SL', 'medium', 2, ['stack', 'trace'], (rng) => {
    const nums = unsortedUnique(rng, 5, 10, 90);
    const st: number[] = [];
    const popped: number[] = [];
    st.push(nums[0], nums[1], nums[2]);
    popped.push(st.pop()!);
    st.push(nums[3]);
    popped.push(st.pop()!);
    st.push(nums[4]);
    const top = st[st.length - 1];
    const sumPopped = popped[0] + popped[1];
    const askTop = rng() < 0.5;
    const ans = askTop ? top : sumPopped;
    return {
      kind: 'short',
      prompt: `<p>Trace these operations on an empty stack:</p><p><code>push(${nums[0]})</code>, <code>push(${nums[1]})</code>, <code>push(${nums[2]})</code>, <code>pop()</code>, <code>push(${nums[3]})</code>, <code>pop()</code>, <code>push(${nums[4]})</code>.</p><p>State ${askTop ? 'the value returned by <code>peek()</code>' : 'the sum of the two popped values'}.</p>`,
      placeholder: 'e.g. 42',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Popped values: ${popped.join(', ')} (sum = ${sumPopped}).`, `Remaining stack bottom→top: [${st.join(', ')}], top = ${top}.`],
    };
  }),

  q('b2-2-08', 'B2.2', 'B2.2.4', 'SL', 'medium', 2, ['queue', 'trace'], (rng) => {
    const nums = unsortedUnique(rng, 5, 10, 90);
    const qArr: number[] = [];
    qArr.push(nums[0], nums[1], nums[2]);
    const d1 = qArr.shift()!;
    qArr.push(nums[3]);
    const d2 = qArr.shift()!;
    qArr.push(nums[4]);
    return {
      kind: 'short',
      prompt: `<p>Trace these operations on an empty FIFO queue:</p><p><code>enqueue(${nums[0]})</code>, <code>enqueue(${nums[1]})</code>, <code>enqueue(${nums[2]})</code>, <code>dequeue()</code>, <code>enqueue(${nums[3]})</code>, <code>dequeue()</code>, <code>enqueue(${nums[4]})</code>.</p><p>What integer is currently at the <strong>front</strong> of the queue?</p>`,
      placeholder: 'e.g. 33',
      accepted: [String(qArr[0])],
      numeric: { value: qArr[0], tolerance: 0 },
      markscheme: [`Dequeued: ${d1}, then ${d2}.`, `Remaining queue front→rear: [${qArr.join(', ')}].`, `Front element: ${qArr[0]}.`],
    };
  }),

  // --- Hard (4) ---
  q('b2-2-09', 'B2.2', 'B2.2.2', 'SL', 'hard', 3, ['arrays', '2d', 'diagonal'], (rng, lang) => {
    const n = 4;
    const grid = Array.from({ length: n }, () => Array.from({ length: n }, () => randInt(rng, 1, 9)));
    const anti = rng() < 0.5;
    let sum = 0;
    const elems: number[] = [];
    for (let i = 0; i < n; i++) {
      const v = anti ? grid[i][n - 1 - i] : grid[i][i];
      elems.push(v);
      sum += v;
    }
    const code =
      lang === 'python'
        ? `grid = [\n${grid.map((r) => `    [${r.join(', ')}]`).join(',\n')}\n]\ntotal = 0\nfor i in range(${n}):\n    total += grid[i][${anti ? `${n - 1} - i` : 'i'}]\nprint(total)`
        : `int[][] grid = {\n${grid.map((r) => `    {${r.join(', ')}}`).join(',\n')}\n};\nint total = 0;\nfor (int i = 0; i < ${n}; i++) {\n    total += grid[i][${anti ? `${n - 1} - i` : 'i'}];\n}\nSystem.out.println(total);`;
    return {
      kind: 'short',
      prompt: `<p>Compute the output of this ${anti ? 'anti-diagonal' : 'main-diagonal'} loop:</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 19',
      accepted: [String(sum)],
      numeric: { value: sum, tolerance: 0 },
      markscheme: [`Elements accessed: ${elems.join(' + ')} = ${sum}.`],
    };
  }),

  q('b2-2-10', 'B2.2', 'B2.2.3', 'SL', 'hard', 3, ['stack', 'postfix', 'rpn'], (rng) => {
    const a = randInt(rng, 2, 9);
    const b = randInt(rng, 2, 9);
    const c = randInt(rng, 2, 6);
    const op1 = pick(rng, ['+', '-']);
    const tokens = [String(a), String(b), op1, String(c), '*'];
    const ans = evalPostfix(tokens);
    return {
      kind: 'short',
      prompt: `<p>Evaluate this postfix (Reverse Polish Notation) expression using a stack:</p><p><code>${tokens.join(' ')}</code></p>`,
      placeholder: 'e.g. 28',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Push ${a}, push ${b}.`, `Apply ${op1}: ${a} ${op1} ${b} = ${op1 === '+' ? a + b : a - b}.`, `Push ${c}, apply *: (${op1 === '+' ? a + b : a - b}) × ${c} = ${ans}.`],
    };
  }),

  q('b2-2-11', 'B2.2', 'B2.2.4', 'SL', 'hard', 3, ['queue', 'circular', 'modulo'], (rng) => {
    const cap = pick(rng, [5, 6, 7]);
    const enq1 = randInt(rng, 3, cap - 1);
    const deq = randInt(rng, 2, enq1 - 1);
    const enq2 = randInt(rng, 2, cap - (enq1 - deq));
    const front = deq % cap;
    const rear = (enq1 + enq2) % cap; // next free write index
    const askFront = rng() < 0.5;
    const ans = askFront ? front : rear;
    return {
      kind: 'short',
      prompt: `<p>A circular queue backed by an array of capacity <strong>${cap}</strong> starts empty with <code>front = 0</code> and <code>rear = 0</code> (pointing to the next free write slot).</p><p>Perform: <strong>${enq1} enqueues</strong>, then <strong>${deq} dequeues</strong>, then <strong>${enq2} enqueues</strong>.</p><p>What is the final value of <code>${askFront ? 'front' : 'rear'}</code>?</p>`,
      placeholder: 'e.g. 2',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`front = (0 + ${deq}) % ${cap} = ${front}.`, `rear = (0 + ${enq1} + ${enq2}) % ${cap} = ${rear}.`],
    };
  }),

  q('b2-2-12', 'B2.2', 'B2.2.1', 'SL', 'hard', 4, ['static', 'dynamic', 'structured'], (rng) => {
    const s = pick(rng, [
      'storing the 7 daily step-count totals for a single week',
      'storing 64 chessboard squares inside a fast game engine',
      'storing sensor readings from 12 fixed weather stations over 24 hours (1 reading/hour)',
    ]);
    return {
      kind: 'structured',
      prompt: `<p>Compare a <strong>static array</strong> and a <strong>dynamic list</strong> for ${s}, and justify which structure is the better choice.</p>`,
      rubric: [
        { point: 'States that the number of elements is fixed and known in advance.', keywords: ['known', 'fixed', 'exact', 'constant', 'advance', '7', '64', '288'] },
        { point: 'Notes static array allocates exact contiguous memory with no extra overhead.', keywords: ['memory', 'overhead', 'exact', 'wast', 'contiguous', 'fast', 'predict'] },
        { point: 'Notes dynamic list adds resizing/pointer overhead not needed here.', keywords: ['dynamic', 'grow', 'resize', 'overhead', 'extra', 'unnecessary'] },
        { point: 'Concludes clearly that the static array is preferred.', keywords: ['static', 'array', 'better', 'prefer', 'best'] },
      ],
    };
  }),

  // --- Brutal (4) ---
  q('b2-2-13', 'B2.2', 'B2.2.2', 'SL', 'brutal', 3, ['arrays', 'shifting', 'trace'], (rng, lang) => {
    const arr = unsortedUnique(rng, 6, 10, 50);
    const insIdx = randInt(rng, 1, 3);
    const insVal = randInt(rng, 60, 99);
    const delIdx = randInt(rng, 2, 4);
    const work = [...arr];
    work.splice(insIdx, 0, insVal);
    work.splice(delIdx, 1);
    const code =
      lang === 'python'
        ? `a = [${arr.join(', ')}]\na.insert(${insIdx}, ${insVal})\na.pop(${delIdx})\nprint(a[${delIdx}] + a[${insIdx}])`
        : `ArrayList<Integer> a = new ArrayList<>(List.of(${arr.join(', ')}));\na.add(${insIdx}, ${insVal});\na.remove(${delIdx});\nSystem.out.println(a.get(${delIdx}) + a.get(${insIdx}));`;
    const ans = work[delIdx] + work[insIdx];
    return {
      kind: 'short',
      prompt: `<p>Trace the insertion and deletion shifts carefully. What integer is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 92',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`After inserting ${insVal} at index ${insIdx} and removing index ${delIdx}: [${work.join(', ')}].`, `a[${delIdx}] = ${work[delIdx]}, a[${insIdx}] = ${work[insIdx]} -> sum = ${ans}.`],
    };
  }),

  q('b2-2-14', 'B2.2', 'B2.2.3', 'SL', 'brutal', 3, ['stack', 'brackets', 'depth'], (rng) => {
    const samples = [
      { expr: '(([]){})', ok: true, maxDepth: 3 },
      { expr: '({[()]})', ok: true, maxDepth: 4 },
      { expr: '([)]', ok: false, maxDepth: 2 },
      { expr: '((()())', ok: false, maxDepth: 3 },
      { expr: '[({}){[]}]', ok: true, maxDepth: 3 },
    ];
    const s = pick(rng, samples);
    const correct = s.ok ? `Balanced; max stack depth ${s.maxDepth}` : 'Unbalanced bracket sequence';
    return mcq(
      rng,
      `<p>A bracket checker scans <code>${s.expr}</code> left to right using a stack. What is the result?</p>`,
      correct,
      [
        s.ok ? `Balanced; max stack depth ${s.maxDepth + 1}` : 'Balanced; max stack depth 2',
        s.ok ? 'Unbalanced bracket sequence' : `Balanced; max stack depth ${s.maxDepth}`,
        s.ok ? `Balanced; max stack depth ${s.maxDepth - 1}` : 'Causes division by zero',
      ],
      [s.ok ? `Every closing bracket matches the top of the stack; peak size is ${s.maxDepth}.` : `Mismatched or unclosed bracket prevents a valid empty stack at the end.`],
    );
  }),

  q('b2-2-15', 'B2.2', 'B2.2.4', 'SL', 'brutal', 4, ['stack', 'queue', 'transfer'], (rng) => {
    const vals = unsortedUnique(rng, 5, 1, 20);
    const qArr = [...vals];
    const k = randInt(rng, 2, 4);
    const st: number[] = [];
    for (let i = 0; i < k; i++) st.push(qArr.shift()!);
    while (st.length > 0) qArr.push(st.pop()!);
    const ans = qArr.join(', ');
    return {
      kind: 'short',
      prompt: `<p>A queue contains <code>[${vals.join(', ')}]</code> (front on the left). You dequeue the first <strong>${k}</strong> items onto a stack, then pop all items from the stack and enqueue them back into the queue.</p><p>Write the final queue from front to rear (comma-separated).</p>`,
      placeholder: 'e.g. 4, 5, 3, 2, 1',
      accepted: listVariants(qArr),
      markscheme: [`Dequeued to stack (top on right): [${vals.slice(0, k).join(', ')}].`, `Popped back in reverse order: [${vals.slice(0, k).reverse().join(', ')}].`, `Final queue: ${ans}.`],
    };
  }),

  q('b2-2-16', 'B2.2', 'B2.2.2', 'SL', 'brutal', 5, ['arrays', '2d', 'structured'], (rng, lang) => {
    const metric = pick(rng, ['highest', 'lowest']);
    return {
      kind: 'structured',
      prompt: `<p>Construct ${lang === 'python' ? 'a Python function' : 'a Java method'} <code>bestRow(grid)</code> that accepts a non-empty 2D integer array <code>grid</code> and returns the index of the row with the <strong>${metric}</strong> total sum.</p>`,
      rubric: [
        { point: 'Outer loop iterates over all rows of `grid` with index.', keywords: ['for', 'row', 'len(', '.length', 'range'] },
        { point: 'Initialises row total to 0 inside the outer loop (fresh for each row).', keywords: ['= 0', 'total', 'sum'] },
        { point: 'Inner loop sums all values across the current row.', keywords: ['for', '+=', 'grid[', 'col', 'val'] },
        { point: `Initialises bestSum using row 0 (not 0) so negative rows work correctly.`, keywords: ['best', 'max', 'min', 'row 0', '0', 'first', 'inf'] },
        { point: `Compares row total using ${metric === 'highest' ? '>' : '<'} and returns bestIndex.`, keywords: [metric === 'highest' ? '>' : '<', 'return', 'index', 'best'] },
      ],
    };
  }),

  // --- Nightmare (4) ---
  q('b2-2-17', 'B2.2', 'B2.2.3', 'SL', 'nightmare', 4, ['stack', 'postfix', 'evaluation'], (rng) => {
    const a = randInt(rng, 3, 9);
    const b = randInt(rng, 1, 6);
    const c = randInt(rng, 2, 7);
    const d = randInt(rng, 1, 5);
    const tokens = [String(a), String(b), '+', String(c), String(d), '-', '*'];
    const ans = evalPostfix(tokens);
    return {
      kind: 'short',
      prompt: `<p>Evaluate this 7-token postfix expression with a stack:</p><p><code>${tokens.join(' ')}</code></p>`,
      placeholder: 'e.g. 24',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`${a} ${b} + -> ${a + b}.`, `${c} ${d} - -> ${c - d}.`, `Multiply: ${a + b} × ${c - d} = ${ans}.`],
    };
  }),

  q('b2-2-18', 'B2.2', 'B2.2.4', 'SL', 'nightmare', 4, ['queue', 'circular', 'overflow'], (rng) => {
    const cap = 4;
    const ops = [
      { type: 'enq', val: randInt(rng, 1, 9) },
      { type: 'enq', val: randInt(rng, 1, 9) },
      { type: 'enq', val: randInt(rng, 1, 9) },
      { type: 'deq', val: 0 },
      { type: 'enq', val: randInt(rng, 10, 19) },
      { type: 'enq', val: randInt(rng, 20, 29) },
      { type: 'enq', val: randInt(rng, 30, 39) }, // rejected if full!
      { type: 'deq', val: 0 },
    ];
    const buf: (number | null)[] = Array(cap).fill(null);
    let front = 0;
    let rear = 0;
    let size = 0;
    let rejected = 0;
    for (const op of ops) {
      if (op.type === 'enq') {
        if (size === cap) {
          rejected++;
        } else {
          buf[rear] = op.val;
          rear = (rear + 1) % cap;
          size++;
        }
      } else if (size > 0) {
        buf[front] = null;
        front = (front + 1) % cap;
        size--;
      }
    }
    const ans = buf[front]!;
    const opStr = ops.map((o) => (o.type === 'enq' ? `enq(${o.val})` : 'deq()')).join(', ');
    return {
      kind: 'short',
      prompt: `<p>A bounded circular queue of capacity <strong>${cap}</strong> silently rejects enqueues when full (<code>size == ${cap}</code>). Execute:</p><p><code>${opStr}</code></p><p>What value is at the <strong>front</strong> of the queue at the end?</p>`,
      placeholder: 'e.g. 7',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Rejected overflows: ${rejected}.`, `Final front index: ${front}, rear index: ${rear}, size: ${size}.`, `Value at front: ${ans}.`],
    };
  }),

  q('b2-2-19', 'B2.2', 'B2.2.1', 'SL', 'nightmare', 6, ['dynamic-list', 'amortized', 'structured'], (rng) => {
    const n = pick(rng, [10000, 100000]);
    return {
      kind: 'structured',
      prompt: `<p>Compare growing a dynamic array’s capacity by <strong>+1 slot</strong> versus <strong>doubling (×2)</strong> when appending <strong>${n.toLocaleString()}</strong> items one at a time.</p>`,
      rubric: [
        { point: 'Explains +1 growth copies 1 + 2 + … + (n−1) elements total.', keywords: ['copy', 'every', '1 + 2', 'quadratic', 'each'] },
        { point: 'Identifies +1 total cost as O(n²) (slow for large n).', keywords: ['n^2', 'n²', 'quadratic', 'o(n^2)', 'o(n²)', 'slow'] },
        { point: 'Explains doubling copies roughly n + n/2 + n/4 + … < 2n elements total.', keywords: ['double', '2x', '×2', 'geometric', '2n', 'fewer'] },
        { point: 'States amortized append time for doubling is O(1) (total O(n)).', keywords: ['amortized', 'o(1)', 'constant', 'o(n)', 'linear'] },
        { point: 'Notes memory trade-off: doubling may leave up to ~50% unused slack capacity.', keywords: ['waste', 'unused', 'slack', '50%', 'half', 'memory', 'space'] },
        { point: 'Concludes doubling is standard for speed unless memory is tightly constrained.', keywords: ['standard', 'prefer', 'trade-off', 'tradeoff', 'tight', 'embedded'] },
      ],
    };
  }),

  q('b2-2-20', 'B2.2', 'B2.2.3', 'SL', 'nightmare', 6, ['stack', 'queue', 'structured'], (rng) => {
    const task = pick(rng, ['Undo/Redo in a text editor', 'a FIFO queue']);
    return {
      kind: 'structured',
      prompt: `<p>Explain how <strong>two stacks</strong> can be used together to implement <strong>${task}</strong>, including how the key edge case is handled.</p>`,
      rubric: task.startsWith('Undo')
        ? [
            { point: 'Names two stacks: Undo stack and Redo stack.', keywords: ['undo', 'redo', 'two stack', 'stack'] },
            { point: 'New edit pushes onto Undo and clears Redo.', keywords: ['push', 'clear', 'empty', 'redo', 'new action'] },
            { point: 'Undo pops from Undo stack, reverses it, and pushes to Redo stack.', keywords: ['pop', 'undo', 'push', 'redo', 'reverse'] },
            { point: 'Redo pops from Redo stack, re-applies it, and pushes back to Undo stack.', keywords: ['pop', 'redo', 're-apply', 'push', 'undo'] },
            { point: 'Handles empty-stack edge case via `isEmpty` check to avoid underflow.', keywords: ['isempty', 'empty', 'underflow', 'check', 'nothing'] },
            { point: 'Notes LIFO naturally matches reverse chronological action order.', keywords: ['lifo', 'last in', 'reverse', 'recent'] },
          ]
        : [
            { point: 'Uses an `inStack` for enqueueing and an `outStack` for dequeueing.', keywords: ['instack', 'outstack', 'in', 'out', 'two stack', 'push', 'pop'] },
            { point: 'Enqueue pushes directly onto `inStack` in O(1).', keywords: ['enqueue', 'push', 'o(1)'] },
            { point: 'Dequeue transfers all items from `inStack` to `outStack` ONLY when `outStack` is empty.', keywords: ['transfer', 'move', 'empty', 'only', 'outstack'] },
            { point: 'Explains why double reversal restores FIFO order.', keywords: ['reverse', 'fifo', 'first in', 'order'] },
            { point: 'Handles empty queue edge case (both stacks empty -> underflow/error).', keywords: ['both', 'empty', 'underflow', 'error', 'isempty'] },
            { point: 'Notes each item moves at most once, giving amortized O(1) per operation.', keywords: ['amortized', 'once', 'o(1)', 'constant'] },
          ],
    };
  }),

  // =========================================================================
  // B2.3 PROGRAMMING CONSTRUCTS (20 templates, all SL)
  // =========================================================================
  // --- Easy (4) ---
  q('b2-3-01', 'B2.3', 'B2.3.1', 'SL', 'easy', 1, ['sequence', 'swap'], (rng, lang) => {
    const a = randInt(rng, 2, 19);
    const b = randInt(rng, 20, 49);
    const code =
      lang === 'python'
        ? `a = ${a}\nb = ${b}\na = b\nb = a\nprint(a + b)`
        : `int a = ${a};\nint b = ${b};\na = b;\nb = a;\nSystem.out.println(a + b);`;
    return {
      kind: 'short',
      prompt: `<p>A student tried to swap <code>a</code> and <code>b</code> without a temporary variable. What does this buggy code print?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 60',
      accepted: [String(b * 2)],
      numeric: { value: b * 2, tolerance: 0 },
      markscheme: [`Line \`a = b\` overwrites ${a} with ${b}.`, `Line \`b = a\` sets b to ${b}, so a + b = ${b * 2}.`],
    };
  }),

  q('b2-3-02', 'B2.3', 'B2.3.2', 'SL', 'easy', 1, ['selection', 'elif'], (rng, lang) => {
    const age = randInt(rng, 8, 75);
    const price = age < 16 ? 6 : age >= 65 ? 8 : 12;
    const code =
      lang === 'python'
        ? `age = ${age}\nif age < 16:\n    price = 6\nelif age >= 65:\n    price = 8\nelse:\n    price = 12\nprint(price)`
        : `int age = ${age};\nint price;\nif (age < 16) price = 6;\nelse if (age >= 65) price = 8;\nelse price = 12;\nSystem.out.println(price);`;
    return {
      kind: 'short',
      prompt: `<p>What ticket price is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 12',
      accepted: [String(price)],
      numeric: { value: price, tolerance: 0 },
      markscheme: [`age = ${age} -> price = ${price}.`],
    };
  }),

  q('b2-3-03', 'B2.3', 'B2.3.3', 'SL', 'easy', 1, ['iteration', 'for-loop'], (rng, lang) => {
    const start = randInt(rng, 1, 4);
    const end = start + randInt(rng, 4, 7);
    const step = pick(rng, [1, 2]);
    let total = 0;
    for (let i = start; i < end; i += step) total += i;
    const code =
      lang === 'python'
        ? `total = 0\nfor i in range(${start}, ${end}, ${step}):\n    total += i\nprint(total)`
        : `int total = 0;\nfor (int i = ${start}; i < ${end}; i += ${step}) {\n    total += i;\n}\nSystem.out.println(total);`;
    return {
      kind: 'short',
      prompt: `<p>What value is printed by this counted loop?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 15',
      accepted: [String(total)],
      numeric: { value: total, tolerance: 0 },
      markscheme: [`Total = ${total}.`],
    };
  }),

  q('b2-3-04', 'B2.3', 'B2.3.4', 'SL', 'easy', 1, ['functions', 'return'], (rng, lang) => {
    const x = randInt(rng, 3, 9);
    const code =
      lang === 'python'
        ? `def double(n):\n    print(n * 2)\n\ny = double(${x})`
        : `static void showDouble(int n) {\n    System.out.println(n * 2);\n}\n// Suppose someone writes: int y = showDouble(${x});`;
    return mcq(
      rng,
      `<p>What is the key problem with trying to assign the result of this function to <code>y</code>?</p>${codeBlock(code, lang)}`,
      lang === 'python' ? '`double` prints instead of returning, so `y` becomes `None`.' : '`showDouble` is `void` (prints instead of returning), causing a compile error.',
      [
        'Functions cannot accept integer arguments.',
        `The parameter \`n\` must be renamed to \`${x}\`.`,
        'Multiplication cannot occur inside a function body.',
      ],
      ['`print` displays output to the console; `return` sends a value back to the caller.'],
    );
  }),

  // --- Medium (4) ---
  q('b2-3-05', 'B2.3', 'B2.3.1', 'SL', 'medium', 2, ['sequence', 'dependency'], (rng, lang) => {
    const py = lang === 'python';
    const ok = py ? '`total = price * qty` and `tax = total * 0.1`' : '`int total = price * qty;` and `double tax = total * 0.1;`';
    return mcq(
      rng,
      '<p>Which pair of statements in a checkout program <strong>cannot</strong> be swapped without breaking the program?</p>',
      ok,
      [
        py ? '`name = "Ava"` and `qty = 3`' : '`String name = "Ava";` and `int qty = 3;`',
        py ? '`print("Thank you")` and `print("Receipt ready")`' : '`System.out.println("Thank you");` and `System.out.println("Receipt ready");`',
        py ? '`discount = 5` and `shipping = 4`' : '`int discount = 5;` and `int shipping = 4;`',
      ],
      ['The second line depends on the value computed by the first line (`total`).'],
    );
  }),

  q('b2-3-06', 'B2.3', 'B2.3.2', 'SL', 'medium', 2, ['boolean', 'demorgan'], (rng, lang) => {
    const py = lang === 'python';
    const notOp = py ? 'not ' : '!';
    const andOp = py ? ' and ' : ' && ';
    const orOp = py ? ' or ' : ' || ';
    const useAnd = rng() < 0.5;
    const orig = useAnd ? `${notOp}(a${andOp}b)` : `${notOp}(a${orOp}b)`;
    const equiv = useAnd ? `(${notOp}a)${orOp}(${notOp}b)` : `(${notOp}a)${andOp}(${notOp}b)`;
    return mcq(
      rng,
      `<p>By De Morgan’s laws, which expression is logically identical to <code>${orig}</code>?</p>`,
      equiv,
      [
        useAnd ? `(${notOp}a)${andOp}(${notOp}b)` : `(${notOp}a)${orOp}(${notOp}b)`,
        useAnd ? `a${orOp}b` : `a${andOp}b`,
        `(${notOp}a)${useAnd ? orOp : andOp}b`,
      ],
      [`Negating an ${useAnd ? 'AND flips it to OR' : 'OR flips it to AND'} and negates each operand.`],
    );
  }),

  q('b2-3-07', 'B2.3', 'B2.3.3', 'SL', 'medium', 2, ['iteration', 'while'], (rng, lang) => {
    const start = randInt(rng, 2, 6);
    const limit = randInt(rng, 60, 200);
    let val = start;
    let count = 0;
    while (val < limit) {
      val *= 2;
      count++;
    }
    const code =
      lang === 'python'
        ? `val = ${start}\ncount = 0\nwhile val < ${limit}:\n    val *= 2\n    count += 1\nprint(count)`
        : `int val = ${start};\nint count = 0;\nwhile (val < ${limit}) {\n    val *= 2;\n    count++;\n}\nSystem.out.println(count);`;
    return {
      kind: 'short',
      prompt: `<p>How many times does the loop body execute?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 5',
      accepted: [String(count)],
      numeric: { value: count, tolerance: 0 },
      markscheme: [`Final val = ${val} (first value >= ${limit}), reached in ${count} doublings.`],
    };
  }),

  q('b2-3-08', 'B2.3', 'B2.3.4', 'SL', 'medium', 2, ['functions', 'composition'], (rng, lang) => {
    const m = randInt(rng, 2, 4);
    const k = randInt(rng, 1, 6);
    const x = randInt(rng, 2, 7);
    const g = (v: number) => v + k;
    const f = (v: number) => v * m - 1;
    const ans = f(g(x));
    const code =
      lang === 'python'
        ? `def g(v):\n    return v + ${k}\n\ndef f(v):\n    return v * ${m} - 1\n\nprint(f(g(${x})))`
        : `static int g(int v) { return v + ${k}; }\nstatic int f(int v) { return v * ${m} - 1; }\n// Prints:\nSystem.out.println(f(g(${x})));`;
    return {
      kind: 'short',
      prompt: `<p>What integer is printed by this nested function call?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 19',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`g(${x}) = ${x} + ${k} = ${g(x)}.`, `f(${g(x)}) = ${g(x)} × ${m} − 1 = ${ans}.`],
    };
  }),

  // --- Hard (4) ---
  q('b2-3-09', 'B2.3', 'B2.3.2', 'SL', 'hard', 3, ['selection', 'branch-order'], (rng, lang) => {
    const score = randInt(rng, 82, 97);
    const code =
      lang === 'python'
        ? `score = ${score}\nif score >= 50:\n    grade = "C"\nelif score >= 70:\n    grade = "B"\nelif score >= 85:\n    grade = "A"\nelse:\n    grade = "F"\nprint(grade)`
        : `int score = ${score};\nString grade;\nif (score >= 50) grade = "C";\nelse if (score >= 70) grade = "B";\nelse if (score >= 85) grade = "A";\nelse grade = "F";\nSystem.out.println(grade);`;
    return {
      kind: 'short',
      prompt: `<p>This grading chain checks conditions in the wrong order. What grade does it <strong>actually</strong> print?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. C',
      accepted: ['C', 'c'],
      markscheme: [`${score} >= 50 is evaluated FIRST and is true, so "C" is selected immediately.`, 'The `>= 70` and `>= 85` branches are unreachable!'],
    };
  }),

  q('b2-3-10', 'B2.3', 'B2.3.3', 'SL', 'hard', 3, ['iteration', 'nested-loops'], (rng, lang) => {
    const r = randInt(rng, 3, 6);
    const c = randInt(rng, 3, 6);
    let acc = 0;
    for (let i = 1; i <= r; i++) {
      for (let j = 1; j <= c; j++) {
        if ((i + j) % 2 === 0) acc += i;
      }
    }
    const code =
      lang === 'python'
        ? `acc = 0\nfor i in range(1, ${r + 1}):\n    for j in range(1, ${c + 1}):\n        if (i + j) % 2 == 0:\n            acc += i\nprint(acc)`
        : `int acc = 0;\nfor (int i = 1; i <= ${r}; i++) {\n    for (int j = 1; j <= ${c}; j++) {\n        if ((i + j) % 2 == 0) acc += i;\n    }\n}\nSystem.out.println(acc);`;
    return {
      kind: 'short',
      prompt: `<p>Trace this nested loop carefully. What integer is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 20',
      accepted: [String(acc)],
      numeric: { value: acc, tolerance: 0 },
      markscheme: [`Adds i whenever i + j is even across ${r}×${c} pairs.`, `Final acc = ${acc}.`],
    };
  }),

  q('b2-3-11', 'B2.3', 'B2.3.4', 'SL', 'hard', 4, ['functions', 'selection', 'structured'], (rng, lang) => {
    const under = randInt(rng, 12, 16);
    const half = randInt(rng, 5, 8);
    const senior = randInt(rng, 60, 67);
    const senPrice = half + 2;
    const stdPrice = half * 2;
    return {
      kind: 'structured',
      prompt: `<p>Construct a ${lang === 'python' ? 'Python function' : 'Java method'} <code>price(age)</code>: under-${under}s pay ${half}, anyone aged ${senior} or over pays ${senPrice}, and everyone else pays ${stdPrice}.</p>`,
      rubric: [
        { point: 'Correct function/method signature taking `age` parameter.', keywords: ['def price', 'int price', 'age'] },
        { point: `Condition for age < ${under} returning ${half}.`, keywords: [`< ${under}`, `<=${under - 1}`, String(half), 'return'] },
        { point: `Condition for age >= ${senior} returning ${senPrice}.`, keywords: ['elif', 'else if', `>= ${senior}`, String(senPrice)] },
        { point: `Else branch returning ${stdPrice} (returns value rather than printing).`, keywords: ['else', `return ${stdPrice}`, String(stdPrice)] },
      ],
    };
  }),

  q('b2-3-12', 'B2.3', 'B2.3.3', 'SL', 'hard', 5, ['iteration', 'while', 'structured'], (rng) => {
    const minLen = pick(rng, [8, 10, 12]);
    return {
      kind: 'structured',
      prompt: `<p>Construct code that repeatedly prompts for a password until the user enters one with at least <strong>${minLen}</strong> characters, then outputs how many attempts it took.</p>`,
      rubric: [
        { point: 'Uses a conditional (`while` / `do-while`) loop because attempt count is unknown.', keywords: ['while', 'do'] },
        { point: 'Initialises attempt counter to 0 before the loop.', keywords: ['count', 'tries', 'attempt', '= 0'] },
        { point: 'Reads password input inside the loop.', keywords: ['input(', 'scanner', 'nextline', 'read'] },
        { point: `Loops while length is less than ${minLen} and increments counter on each try.`, keywords: [`< ${minLen}`, 'len(', '.length', '+= 1', '++'] },
        { point: 'Outputs the attempt counter after the loop terminates.', keywords: ['print', 'println', 'count', 'tries', 'attempt'] },
      ],
    };
  }),

  // --- Brutal (4) ---
  q('b2-3-13', 'B2.3', 'B2.3.1', 'SL', 'brutal', 3, ['precedence', 'sequence'], (rng, lang) => {
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, 3, 7);
    const c = randInt(rng, 2, 4);
    const x1 = a + b * c;
    const x2 = x1 % (a + 2) + Math.floor(x1 / (c + 1));
    const code =
      lang === 'python'
        ? `x = ${a} + ${b} * ${c}\ny = x % ${a + 2} + x // ${c + 1}\nprint(y)`
        : `int x = ${a} + ${b} * ${c};\nint y = x % ${a + 2} + x / ${c + 1};\nSystem.out.println(y);`;
    return {
      kind: 'short',
      prompt: `<p>Apply operator precedence strictly. What integer is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 9',
      accepted: [String(x2)],
      numeric: { value: x2, tolerance: 0 },
      markscheme: [`x = ${a} + (${b} × ${c}) = ${x1}.`, `${x1} % ${a + 2} = ${x1 % (a + 2)}, ${x1} // ${c + 1} = ${Math.floor(x1 / (c + 1))}.`, `y = ${x2}.`],
    };
  }),

  q('b2-3-14', 'B2.3', 'B2.3.2', 'SL', 'brutal', 2, ['short-circuit', 'selection'], (rng, lang) => {
    const py = lang === 'python';
    const arr = [randInt(rng, 5, 12), randInt(rng, 5, 12)];
    const code = py
      ? `nums = [${arr.join(', ')}]\ni = 2\nif i < len(nums) and nums[i] > 5:\n    print("YES")\nelse:\n    print("NO")`
      : `int[] nums = {${arr.join(', ')}};\nint i = 2;\nif (i < nums.length && nums[i] > 5) {\n    System.out.println("YES");\n} else {\n    System.out.println("NO");\n}`;
    return mcq(
      rng,
      `<p>What happens when this code runs?</p>${codeBlock(code, lang)}`,
      'Prints NO safely because short-circuit evaluation skips the array lookup.',
      [
        'Crashes with an out-of-bounds index error.',
        'Prints YES because `nums[2]` defaults to 10.',
        'Fails to compile / syntax error.',
      ],
      ['`i < length` (2 < 2) is false, so `and` / `&&` stops immediately and never evaluates `nums[2]`.'],
    );
  }),

  q('b2-3-15', 'B2.3', 'B2.3.3', 'SL', 'brutal', 4, ['iteration', 'break', 'continue'], (rng, lang) => {
    const skip = pick(rng, [2, 3]);
    const stopSum = randInt(rng, 9, 15);
    let sum = 0;
    const hit: number[] = [];
    for (let i = 1; i <= 8; i++) {
      if (i % skip === 0) continue;
      sum += i;
      hit.push(i);
      if (sum >= stopSum) break;
    }
    const code =
      lang === 'python'
        ? `s = 0\nfor i in range(1, 9):\n    if i % ${skip} == 0:\n        continue\n    s += i\n    if s >= ${stopSum}:\n        break\nprint(s)`
        : `int s = 0;\nfor (int i = 1; i <= 8; i++) {\n    if (i % ${skip} == 0) continue;\n    s += i;\n    if (s >= ${stopSum}) break;\n}\nSystem.out.println(s);`;
    return {
      kind: 'short',
      prompt: `<p>Trace <code>continue</code> and <code>break</code> precisely. What integer is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 12',
      accepted: [String(sum)],
      numeric: { value: sum, tolerance: 0 },
      markscheme: [`Added values (skipping multiples of ${skip}): ${hit.join(', ')}.`, `Stops once s >= ${stopSum} -> s = ${sum}.`],
    };
  }),

  q('b2-3-16', 'B2.3', 'B2.3.4', 'SL', 'brutal', 4, ['functions', 'mutation', 'parameters'], (rng, lang) => {
    const x = randInt(rng, 3, 9);
    const a0 = randInt(rng, 2, 7);
    const delta = randInt(rng, 4, 8);
    const ans = x + (a0 + delta);
    const code =
      lang === 'python'
        ? `def tweak(n, arr):\n    n = n + 100\n    arr[0] = arr[0] + ${delta}\n\nx = ${x}\ndata = [${a0}, 5]\ntweak(x, data)\nprint(x + data[0])`
        : `static void tweak(int n, int[] arr) {\n    n = n + 100;\n    arr[0] = arr[0] + ${delta};\n}\n// In main:\nint x = ${x};\nint[] data = {${a0}, 5};\ntweak(x, data);\nSystem.out.println(x + data[0]);`;
    return {
      kind: 'short',
      prompt: `<p>Trace primitive reassignment vs mutating an array/list element inside a function. What is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 15',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Reassigning local parameter n does NOT change caller's x (still ${x}).`, `Mutating arr[0] modifies the shared array/list object (data[0] becomes ${a0 + delta}).`, `${x} + ${a0 + delta} = ${ans}.`],
    };
  }),

  // --- Nightmare (4) ---
  q('b2-3-17', 'B2.3', 'B2.3.3', 'SL', 'nightmare', 4, ['iteration', 'triangular-loop'], (rng, lang) => {
    const n = randInt(rng, 4, 6);
    let total = 0;
    for (let i = 1; i <= n; i++) {
      for (let j = i; j <= n; j++) {
        total += j - i;
      }
    }
    const code =
      lang === 'python'
        ? `total = 0\nfor i in range(1, ${n + 1}):\n    for j in range(i, ${n + 1}):\n        total += (j - i)\nprint(total)`
        : `int total = 0;\nfor (int i = 1; i <= ${n}; i++) {\n    for (int j = i; j <= ${n}; j++) {\n        total += (j - i);\n    }\n}\nSystem.out.println(total);`;
    return {
      kind: 'short',
      prompt: `<p>Trace this triangular nested loop carefully. What exact integer is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 20',
      accepted: [String(total)],
      numeric: { value: total, tolerance: 0 },
      markscheme: [`Sums (j − i) for all 1 <= i <= j <= ${n}.`, `Output: ${total}.`],
    };
  }),

  q('b2-3-18', 'B2.3', 'B2.3.2', 'SL', 'nightmare', 4, ['boolean', 'precedence', 'selection'], (rng, lang) => {
    const a = rng() < 0.5;
    const b = rng() < 0.5;
    const c = rng() < 0.5;
    // Note precedence: not > and > or
    const exprVal = (!a && b) || c;
    const ans = exprVal ? 1 : 0;
    const py = lang === 'python';
    const boolLit = (v: boolean) => (py ? (v ? 'True' : 'False') : v ? 'true' : 'false');
    const code = py
      ? `a, b, c = ${boolLit(a)}, ${boolLit(b)}, ${boolLit(c)}\nif not a and b or c:\n    print(1)\nelse:\n    print(0)`
      : `boolean a = ${boolLit(a)}, b = ${boolLit(b)}, c = ${boolLit(c)};\nif (!a && b || c) System.out.println(1);\nelse System.out.println(0);`;
    return {
      kind: 'short',
      prompt: `<p>Evaluate the compound boolean condition respecting precedence (<code>NOT</code> &gt; <code>AND</code> &gt; <code>OR</code>). What integer is printed?</p>${codeBlock(code, lang)}`,
      placeholder: '0 or 1',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Parsed as ((NOT ${a}) AND ${b}) OR ${c} = (${!a && b}) OR ${c} = ${exprVal}.`, `Output: ${ans}.`],
    };
  }),

  q('b2-3-19', 'B2.3', 'B2.3.4', 'SL', 'nightmare', 6, ['functions', 'modularity', 'structured'], (rng) => {
    const app = pick(rng, ['a 900-line `processOrder()` function handling UI prompts, tax math, inventory updates, and email sending', 'a single 1,200-line `runExam()` function mixing file parsing, grading, PDF layout, and SMS alerts']);
    return {
      kind: 'structured',
      prompt: `<p>A codebase contains ${app}. Explain <strong>two benefits</strong> of decomposing it into focused functions/modules using the principles of <strong>cohesion</strong> and <strong>coupling</strong>.</p>`,
      rubric: [
        { point: 'Defines high cohesion (each function performs one clear, focused job).', keywords: ['cohesion', 'single', 'one task', 'focused', 'clear purpose'] },
        { point: 'Defines low coupling (modules communicate through minimal, clean interfaces).', keywords: ['coupling', 'depend', 'minimal', 'interface', 'isolat'] },
        { point: 'Benefit 1: reuse — logic written once, bug fixed in one place.', keywords: ['reuse', 'once', 'duplicat', 'maintain', 'fix'] },
        { point: 'Benefit 2: independent unit testing & easier debugging.', keywords: ['test', 'unit', 'isolat', 'debug', 'easier'] },
        { point: 'Benefit 3: parallel team collaboration / readability.', keywords: ['team', 'parallel', 'read', 'understand', 'collaborat'] },
        { point: 'Names 3+ concrete decomposed functions suited to the scenario.', keywords: ['parse', 'calc', 'tax', 'grade', 'send', 'email', 'update', 'validat'] },
      ],
    };
  }),

  q('b2-3-20', 'B2.3', 'B2.3.1', 'SL', 'nightmare', 5, ['loops', 'termination', 'structured'], (rng, lang) => {
    const target = pick(rng, ['exact floating-point equality `while x != 1.0: x += 0.1`', 'a loop checking `while count != 10: count += 3`']);
    return {
      kind: 'structured',
      prompt: `<p>Explain why ${target} creates an <strong>infinite loop</strong> in ${lang === 'python' ? 'Python' : 'Java'}, and show how to rewrite the termination condition safely.</p>`,
      rubric: [
        { point: 'Identifies exact reason equality check is skipped/never satisfied.', keywords: ['skip', 'binary', 'precision', '0.1', '9', '12', 'never', 'exact', 'round'] },
        { point: 'Explains consequence: condition stays true forever / program hangs.', keywords: ['forever', 'infinite', 'hang', 'true', 'never end', 'never false'] },
        { point: 'Rewrites condition using inequality (`<` or `>=`) or epsilon tolerance (`abs(x - 1.0) < 1e-9`).', keywords: ['<', '<=', '>', '>=', 'abs', 'epsilon', 'tolerance'] },
        { point: 'States general rule for guaranteeing loop termination (progress toward bound).', keywords: ['variant', 'bound', 'progress', 'towards', 'terminat', 'state'] },
        { point: 'Mentions adding a maximum-iteration safety guard if appropriate.', keywords: ['max', 'limit', 'guard', 'cap', 'safety', 'counter'] },
      ],
    };
  }),

  // =========================================================================
  // B2.4 PROGRAMMING ALGORITHMS (20 templates: 4 each B2.4.1–B2.4.5; HL for .4/.5)
  // =========================================================================
  // --- Easy (4: .1, .2, .3, .4) ---
  q('b2-4-01', 'B2.4', 'B2.4.1', 'SL', 'easy', 1, ['big-o', 'complexity'], (rng, lang) => {
    const py = lang === 'python';
    const items = [
      { code: py ? 'return arr[0] + arr[-1]' : 'return arr[0] + arr[arr.length - 1];', ok: 'O(1)', bad: ['O(log n)', 'O(n)', 'O(n²)'] as [string, string, string] },
      { code: py ? 'for x in arr:\n    total += x' : 'for (int x : arr) total += x;', ok: 'O(n)', bad: ['O(1)', 'O(log n)', 'O(n²)'] as [string, string, string] },
      { code: py ? 'for a in arr:\n    for b in arr:\n        pairs += 1' : 'for (int a : arr)\n    for (int b : arr) pairs++;', ok: 'O(n²)', bad: ['O(n)', 'O(n log n)', 'O(2^n)'] as [string, string, string] },
      { code: py ? 'while n > 1:\n    n //= 2' : 'while (n > 1) n /= 2;', ok: 'O(log n)', bad: ['O(1)', 'O(n)', 'O(n²)'] as [string, string, string] },
    ];
    const c = pick(rng, items);
    return mcq(rng, `<p>What is the worst-case time complexity of this snippet?</p>${codeBlock(c.code, lang)}`, c.ok, c.bad, [`Complexity: ${c.ok}.`]);
  }),

  q('b2-4-02', 'B2.4', 'B2.4.2', 'SL', 'easy', 1, ['binary-search', 'precondition'], (rng) => {
    const exp = randInt(rng, 8, 20);
    const n = 2 ** exp;
    const askPre = rng() < 0.5;
    return askPre
      ? mcq(
          rng,
          '<p>Which precondition <strong>must</strong> hold before running binary search on a list?</p>',
          'The list must be sorted in a known order.',
          ['All numbers in the list must be positive.', 'The list length must be a power of 2.', 'The list must contain no even integers.'],
          ['Binary search discards half the search space by comparing with the middle element, which only works on sorted data.'],
        )
      : mcq(
          rng,
          `<p>Approximately how many comparisons does binary search need in the <strong>worst case</strong> on a sorted array of <strong>${n.toLocaleString()}</strong> items?</p>`,
          String(exp + 1),
          uniqDist(exp + 1, [-1, 10, exp]),
          [`log₂(${n.toLocaleString()}) = ${exp}, so at most ${exp + 1} comparisons.`],
        );
  }),

  q('b2-4-03', 'B2.4', 'B2.4.3', 'SL', 'easy', 2, ['bubble-sort', 'pass-1'], (rng) => {
    const arr = unsortedUnique(rng, 5, 1, 15);
    const res = bubblePass(arr, 1).out;
    return {
      kind: 'short',
      prompt: `<p>State the array after <strong>1 full pass</strong> of ascending bubble sort on:</p><p><code>${arr.join(', ')}</code></p>`,
      placeholder: 'e.g. 2, 5, 1, 4, 8',
      accepted: listVariants(res),
      markscheme: [`Largest element bubbles to the final position.`, `After pass 1: ${res.join(', ')}.`],
    };
  }),

  q('b2-4-04', 'B2.4', 'B2.4.4', 'HL', 'easy', 1, ['recursion', 'base-case', 'hl'], (rng) => {
    const ask = rng() < 0.5;
    return mcq(
      rng,
      ask
        ? '<p>What happens if a recursive function is written <strong>without</strong> a reachable base case?</p>'
        : '<p>Which memory structure stores each pending recursive call until it returns?</p>',
      ask ? 'Infinite recursion leading to a stack overflow error.' : 'The call stack',
      ask
        ? ['It automatically converts itself into a for loop.', 'It returns 0 on the first call.', 'It sorts the input array instead.']
        : ['The FIFO print queue', 'The DNS cache', 'The CPU arithmetic logic unit'],
      [ask ? 'Each recursive call adds a frame to the call stack until memory runs out.' : 'Each invocation pushes a stack frame holding local variables and return address.'],
    );
  }),

  // --- Medium (4: .1, .2, .3, .5) ---
  q('b2-4-05', 'B2.4', 'B2.4.1', 'SL', 'medium', 2, ['big-o', 'scaling'], (rng) => {
    const t = randInt(rng, 2, 5);
    const k = pick(rng, [10, 20, 100]);
    const isQuad = rng() < 0.7;
    const ans = isQuad ? t * k * k : t * k;
    return {
      kind: 'short',
      prompt: `<p>An <strong>${isQuad ? 'O(n²)' : 'O(n)'}</strong> algorithm takes <strong>${t} seconds</strong> to process 1,000 items. Approximately how many seconds will it take to process <strong>${(1000 * k).toLocaleString()}</strong> items?</p>`,
      placeholder: 'e.g. 200',
      unitLabel: 'seconds',
      accepted: [String(ans), `${ans}s`, `${ans} seconds`],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Input grows by a factor of ${k}.`, isQuad ? `Time grows by ${k}² = ${k * k}× -> ${t} × ${k * k} = ${ans} s.` : `Time grows by ${k}× -> ${t} × ${k} = ${ans} s.`],
    };
  }),

  q('b2-4-06', 'B2.4', 'B2.4.2', 'SL', 'medium', 3, ['binary-search', 'trace'], (rng) => {
    const arr = sortedUnique(rng, 7, 3, 60);
    const target = pick(rng, arr);
    const trace = binSearchTrace(arr, target);
    return {
      kind: 'short',
      prompt: `<p>Using <code>mid = (low + high) // 2</code>, trace a binary search for <strong>${target}</strong> in:</p><p><code>[${arr.join(', ')}]</code></p><p>How many element comparisons are made before finding ${target}?</p>`,
      placeholder: 'e.g. 3',
      accepted: [String(trace.comparisons)],
      numeric: { value: trace.comparisons, tolerance: 0 },
      markscheme: [...trace.log, `Found after ${trace.comparisons} comparison(s).`],
    };
  }),

  q('b2-4-07', 'B2.4', 'B2.4.3', 'SL', 'medium', 3, ['selection-sort', 'trace'], (rng) => {
    const arr = unsortedUnique(rng, 6, 2, 25);
    const passes = pick(rng, [1, 2]);
    const res = selectionPass(arr, passes);
    return {
      kind: 'short',
      prompt: `<p>State the array after <strong>${passes} pass${passes > 1 ? 'es' : ''}</strong> of ascending selection sort on:</p><p><code>${arr.join(', ')}</code></p>`,
      placeholder: 'e.g. 2, 4, 15, 9, 18, 21',
      accepted: listVariants(res),
      markscheme: [`Selection sort finds the minimum of the unsorted suffix and swaps it into position i.`, `After pass ${passes}: ${res.join(', ')}.`],
    };
  }),

  q('b2-4-08', 'B2.4', 'B2.4.5', 'HL', 'medium', 3, ['recursion', 'trace', 'hl'], (rng, lang) => {
    const b = randInt(rng, 2, 4);
    const n = randInt(rng, 3, 5);
    const power = (base: number, exp: number): number => (exp === 0 ? 1 : base * power(base, exp - 1));
    const ans = power(b, n);
    const code =
      lang === 'python'
        ? `def power(b, n):\n    if n == 0:\n        return 1\n    return b * power(b, n - 1)\n\nprint(power(${b}, ${n}))`
        : `static int power(int b, int n) {\n    if (n == 0) return 1;\n    return b * power(b, n - 1);\n}\n// Prints:\nSystem.out.println(power(${b}, ${n}));`;
    return {
      kind: 'short',
      prompt: `<p>What integer does this recursive function return?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 81',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Computes ${b}^${n} via ${n} recursive multiplications down to base case n=0 -> 1.`, `Result: ${ans}.`],
    };
  }),

  // --- Hard (4: .1, .2, .4, .5) ---
  q('b2-4-09', 'B2.4', 'B2.4.1', 'SL', 'hard', 2, ['big-o', 'simplification'], (rng) => {
    const a = randInt(rng, 2, 9);
    const b = randInt(rng, 10, 500);
    const c = randInt(rng, 5, 50);
    const items = [
      { expr: `${a}n² + ${b}n + ${c}`, ok: 'O(n²)', bad: ['O(n)', 'O(n³)', 'O(n log n)'] as [string, string, string] },
      { expr: `${a}n log n + ${b}n + ${c}`, ok: 'O(n log n)', bad: ['O(n)', 'O(n²)', 'O(log n)'] as [string, string, string] },
      { expr: `${b} + ${a} · 2ⁿ + ${c}n³`, ok: 'O(2ⁿ)', bad: ['O(n³)', 'O(n log n)', 'O(n²)'] as [string, string, string] },
    ];
    const s = pick(rng, items);
    return mcq(
      rng,
      `<p>An algorithm performs <code>T(n) = ${s.expr}</code> primitive steps. Simplify this expression to Big O notation:</p>`,
      s.ok,
      s.bad,
      ['Drop constant multipliers and lower-order terms; keep only the fastest-growing dominant term.', `Dominant term: ${s.ok}.`],
    );
  }),

  q('b2-4-10', 'B2.4', 'B2.4.2', 'SL', 'hard', 3, ['binary-search', 'worst-case'], (rng) => {
    const n = randInt(rng, 50, 2000);
    const worst = Math.floor(Math.log2(n)) + 1;
    return {
      kind: 'short',
      prompt: `<p>What is the <strong>maximum</strong> number of comparisons binary search can perform when searching for a missing target in a sorted array of <strong>${n.toLocaleString()}</strong> elements?</p>`,
      placeholder: 'e.g. 10',
      accepted: [String(worst)],
      numeric: { value: worst, tolerance: 0 },
      markscheme: [`Worst-case comparisons = ⌊log₂(${n})⌋ + 1 = ${Math.floor(Math.log2(n))} + 1 = ${worst}.`],
    };
  }),

  q('b2-4-11', 'B2.4', 'B2.4.4', 'HL', 'hard', 4, ['recursion', 'tradeoffs', 'hl', 'structured'], (rng) => {
    const ex = pick(rng, ['traversing a binary tree', 'walking nested filesystem folders', 'evaluating nested arithmetic syntax trees']);
    return {
      kind: 'structured',
      prompt: `<p>Explain <strong>one advantage</strong> and <strong>one limitation</strong> of recursion, referring to ${ex}.</p>`,
      rubric: [
        { point: 'Advantage: concise, natural, readable expression of self-similar / hierarchical problems.', keywords: ['short', 'clear', 'concise', 'clean', 'natural', 'smaller', 'self-similar', 'tree', 'folder'] },
        { point: 'Links advantage explicitly to the given example.', keywords: ['tree', 'node', 'folder', 'directory', 'subtree', 'nested', 'branch'] },
        { point: 'Limitation: each call consumes memory on the call stack (overhead per frame).', keywords: ['memory', 'call stack', 'stack', 'frame', 'overhead', 'slower'] },
        { point: 'Notes risk of stack overflow for deep recursion compared with an iterative loop.', keywords: ['stack overflow', 'overflow', 'deep', 'loop', 'iterat', 'crash'] },
      ],
    };
  }),

  q('b2-4-12', 'B2.4', 'B2.4.5', 'HL', 'hard', 3, ['recursion', 'digits', 'trace', 'hl'], (rng, lang) => {
    const num = randInt(rng, 234, 9876);
    const sumDigits = (x: number): number => (x < 10 ? x : (x % 10) + sumDigits(Math.floor(x / 10)));
    const ans = sumDigits(num);
    const code =
      lang === 'python'
        ? `def mystery(n):\n    if n < 10:\n        return n\n    return (n % 10) + mystery(n // 10)\n\nprint(mystery(${num}))`
        : `static int mystery(int n) {\n    if (n < 10) return n;\n    return (n % 10) + mystery(n / 10);\n}\n// Prints:\nSystem.out.println(mystery(${num}));`;
    return {
      kind: 'short',
      prompt: `<p>Trace this recursive function and state the printed integer.</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 18',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`It sums the decimal digits of ${num}: ${String(num).split('').join(' + ')} = ${ans}.`],
    };
  }),

  // --- Brutal (4: .1, .3, .4, .5) ---
  q('b2-4-13', 'B2.4', 'B2.4.1', 'SL', 'brutal', 4, ['big-o', 'exact-count'], (rng, lang) => {
    const k = pick(rng, [4, 5, 6]);
    const n = 2 ** k;
    let ops = 0;
    for (let i = n; i >= 1; i = Math.floor(i / 2)) {
      for (let j = 0; j < i; j++) ops++;
    }
    const code =
      lang === 'python'
        ? `ops = 0\ni = ${n}\nwhile i >= 1:\n    for j in range(i):\n        ops += 1\n    i //= 2\nprint(ops)`
        : `int ops = 0;\nint i = ${n};\nwhile (i >= 1) {\n    for (int j = 0; j < i; j++) ops++;\n    i /= 2;\n}\nSystem.out.println(ops);`;
    return {
      kind: 'short',
      prompt: `<p>Determine the exact final value of <code>ops</code> (geometric sum — notice why this loop is <strong>O(n)</strong>, not O(n log n)!):</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 63',
      accepted: [String(ops)],
      numeric: { value: ops, tolerance: 0 },
      markscheme: [`Sum: ${n} + ${n / 2} + … + 1 = 2×${n} − 1 = ${ops}.`],
    };
  }),

  q('b2-4-14', 'B2.4', 'B2.4.3', 'SL', 'brutal', 4, ['bubble-sort', 'swaps'], (rng) => {
    const arr = unsortedUnique(rng, 5, 1, 20);
    const full = bubblePass(arr, arr.length);
    return {
      kind: 'short',
      prompt: `<p>How many total element <strong>swaps</strong> does ascending bubble sort perform to fully sort:</p><p><code>[${arr.join(', ')}]</code></p>`,
      placeholder: 'e.g. 6',
      accepted: [String(full.swaps)],
      numeric: { value: full.swaps, tolerance: 0 },
      markscheme: [`Bubble sort swaps equal the number of inversions in the array.`, `Exact swap count = ${full.swaps}.`],
    };
  }),

  q('b2-4-15', 'B2.4', 'B2.4.4', 'HL', 'brutal', 3, ['recursion', 'fibonacci', 'calls', 'hl'], (rng, lang) => {
    const n = randInt(rng, 4, 6);
    const countCalls = (k: number): number => (k <= 1 ? 1 : 1 + countCalls(k - 1) + countCalls(k - 2));
    const total = countCalls(n);
    const code =
      lang === 'python'
        ? `def fib(n):\n    if n <= 1:\n        return n\n    return fib(n - 1) + fib(n - 2)`
        : `static int fib(int n) {\n    if (n <= 1) return n;\n    return fib(n - 1) + fib(n - 2);\n}`;
    return mcq(
      rng,
      `<p>Including the initial call, how many <strong>total calls</strong> to <code>fib</code> occur when evaluating <code>fib(${n})</code>?</p>${codeBlock(code, lang)}`,
      String(total),
      uniqDist(total, [-2, 2, -n]),
      [`Recurrence: C(0)=1, C(1)=1, C(k)=1+C(k−1)+C(k−2).`, `For n = ${n}, total calls = ${total}.`],
    );
  }),

  q('b2-4-16', 'B2.4', 'B2.4.5', 'HL', 'brutal', 5, ['recursion', 'construct', 'hl', 'structured'], (rng, lang) => {
    const choice = pick(rng, [
      { sig: 'gcd(a, b)', desc: 'computes the greatest common divisor of positive integers a and b using Euclid’s modulo algorithm', base: 'if b == 0: return a', rec: 'return gcd(b, a % b)' },
      { sig: 'reverse(s)', desc: 'returns string s reversed without loops or slice-step shortcuts', base: 'if len(s) <= 1: return s', rec: 'return reverse(s[1:]) + s[0]' },
    ]);
    return {
      kind: 'structured',
      prompt: `<p>Construct a recursive ${lang === 'python' ? 'Python function' : 'Java method'} <code>${choice.sig}</code> that ${choice.desc}.</p>`,
      rubric: [
        { point: 'Correct function/method signature with parameters.', keywords: [choice.sig.split('(')[0], 'def ', 'static '] },
        { point: `Valid base case (${choice.base}).`, keywords: ['if', 'return', '== 0', '<= 1', 'empty'] },
        { point: `Correct recursive call (${choice.rec}).`, keywords: [choice.sig.split('(')[0], '%', 'substring', '[1:]', '+'] },
        { point: 'Arguments strictly shrink toward the base case on every call.', keywords: ['small', 'shrink', 'reduc', 'terminat', 'progress', 'base case'] },
        { point: 'No loops used; returns value rather than printing.', keywords: ['return'] },
      ],
    };
  }),

  // --- Nightmare (4: .2, .3, .4, .5) ---
  q('b2-4-17', 'B2.4', 'B2.4.2', 'SL', 'nightmare', 3, ['search', 'sort', 'tradeoff'], (rng) => {
    const n = pick(rng, [1024, 4096, 16384]);
    const lg = Math.log2(n);
    const k = pick(rng, [1, 2, 5]);
    return mcq(
      rng,
      `<p>An <strong>unsorted</strong> array holds <strong>${n.toLocaleString()}</strong> items. You need to perform only <strong>${k} search${k > 1 ? 'es' : ''}</strong>. Which strategy performs strictly fewer operations asymptotically?</p>`,
      `Run ${k} linear scan(s): O(n) total beats sorting O(n log n) first.`,
      [
        `Sort first (O(n log n)), then run ${k} binary search(es) (O(log n)).`,
        `Both take O(log n) total time.`,
        `Binary search works directly on unsorted data in ${lg} steps.`,
      ],
      [`Sorting costs ~${n.toLocaleString()} × ${lg} steps up front — far worse than ${k} linear pass(es) of ${n.toLocaleString()} steps.`],
    );
  }),

  q('b2-4-18', 'B2.4', 'B2.4.3', 'SL', 'nightmare', 4, ['bubble-sort', 'early-exit', 'comparisons'], (rng) => {
    const base = sortedUnique(rng, 5, 2, 30);
    // Swap exactly one adjacent pair so early-exit stops after pass 2!
    const swapPos = randInt(rng, 0, base.length - 2);
    const arr = [...base];
    [arr[swapPos], arr[swapPos + 1]] = [arr[swapPos + 1], arr[swapPos]];
    const res = bubblePass(arr, arr.length);
    return {
      kind: 'short',
      prompt: `<p>An optimised bubble sort uses a <code>swapped</code> flag (early exit when a full pass makes 0 swaps) and shrinks the inner loop bound by <code>p</code> each pass (<code>n - 1 - p</code>).</p><p>How many <strong>total comparisons</strong> does it perform on <code>[${arr.join(', ')}]</code>?</p>`,
      placeholder: 'e.g. 7',
      accepted: [String(res.comparisons)],
      numeric: { value: res.comparisons, tolerance: 0 },
      markscheme: [`Pass 1: 4 comparisons (1 swap).`, `Pass 2: 3 comparisons (0 swaps -> early exit!).`, `Total = ${res.comparisons} comparisons.`],
    };
  }),

  q('b2-4-19', 'B2.4', 'B2.4.4', 'HL', 'nightmare', 6, ['recursion', 'memoization', 'hl', 'structured'], (rng) => {
    const prob = pick(rng, ['computing `fib(45)`', 'counting grid paths across a 30×30 lattice']);
    return {
      kind: 'structured',
      prompt: `<p>Evaluate <strong>naive recursion</strong>, <strong>memoized recursion</strong>, and <strong>bottom-up iteration</strong> for ${prob}, comparing time complexity and space usage (including call stack).</p>`,
      rubric: [
        { point: 'Explains why naive recursion is exponential O(2ⁿ) due to overlapping subproblems.', keywords: ['exponential', '2^n', '2ⁿ', 'repeat', 'overlapping', 'recomput'] },
        { point: 'Defines memoization (caching previously computed results by argument).', keywords: ['memoiz', 'cache', 'store', 'table', 'dict', 'hashmap', 'array'] },
        { point: 'States memoized time drops to O(n) / linear (or polynomial for grid).', keywords: ['o(n)', 'linear', 'once', 'polynomial'] },
        { point: 'Notes memoized recursion still uses O(n) call stack + cache space (risk of stack overflow for huge n).', keywords: ['stack', 'space', 'overflow', 'cache', 'memory'] },
        { point: 'Explains iteration eliminates call-stack overhead and can achieve O(1) extra space for Fibonacci.', keywords: ['iterat', 'loop', 'o(1)', 'no stack', 'constant space'] },
        { point: 'Concludes with a justified engineering choice (e.g. iteration for production, memoization when natural).', keywords: ['prefer', 'choose', 'best', 'production', 'readable'] },
      ],
    };
  }),

  q('b2-4-20', 'B2.4', 'B2.4.5', 'HL', 'nightmare', 4, ['recursion', 'double-recursion', 'hl'], (rng, lang) => {
    const n = randInt(rng, 4, 6);
    const k = randInt(rng, 1, 3);
    const f = (x: number): number => (x <= 1 ? x + k : f(x - 1) + f(x - 2) + 1);
    const ans = f(n);
    const code =
      lang === 'python'
        ? `def f(x):\n    if x <= 1:\n        return x + ${k}\n    return f(x - 1) + f(x - 2) + 1\n\nprint(f(${n}))`
        : `static int f(int x) {\n    if (x <= 1) return x + ${k};\n    return f(x - 1) + f(x - 2) + 1;\n}\n// Prints:\nSystem.out.println(f(${n}));`;
    const table = Array.from({ length: n + 1 }, (_, i) => `f(${i})=${f(i)}`).join(', ');
    return {
      kind: 'short',
      prompt: `<p>Compute the exact return value of this double-recursive function:</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 24',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Bottom-up values: ${table}.`, `f(${n}) = ${ans}.`],
    };
  }),

  // =========================================================================
  // B2.5 FILE PROCESSING (20 templates, all SL, topic B2.5.1)
  // =========================================================================
  // --- Easy (4) ---
  q('b2-5-01', 'B2.5', 'B2.5.1', 'SL', 'easy', 1, ['files', 'modes'], (rng, lang) => {
    const py = lang === 'python';
    return mcq(
      rng,
      `<p>A program must keep all previous log entries in <code>events.log</code> and add new entries at the end. How should the file be opened?</p>`,
      py ? 'Append mode: `open("events.log", "a")`' : 'Append mode: `new FileWriter("events.log", true)`',
      py
        ? ['Write mode: `open("events.log", "w")`', 'Read mode: `open("events.log", "r")`', 'Create-exclusive read: `open("events.log", "x")`']
        : ['Overwrite mode: `new FileWriter("events.log")`', 'Read mode: `new FileReader("events.log")`', 'Delete mode: `new File("events.log").delete()`'],
      ['Write mode erases existing content; append mode preserves existing content and writes at EOF.'],
    );
  }),

  q('b2-5-02', 'B2.5', 'B2.5.1', 'SL', 'easy', 1, ['files', 'close'], (rng, lang) => {
    const py = lang === 'python';
    return mcq(
      rng,
      `<p>Why is closing a file (or using ${py ? '`with open(...) as f:`' : '`try-with-resources`'}) essential after writing?</p>`,
      'It flushes buffered data to disk and releases the OS file handle.',
      ['It encrypts the file with AES-256 automatically.', 'It sorts all lines alphabetically.', 'It compresses the file to half size.'],
      ['Unclosed write buffers can lose data and lock the resource from other programs.'],
    );
  }),

  q('b2-5-03', 'B2.5', 'B2.5.1', 'SL', 'easy', 2, ['files', 'write-append'], (rng) => {
    const w1 = randInt(rng, 2, 5);
    const a1 = randInt(rng, 1, 4);
    const w2 = randInt(rng, 2, 4);
    const a2 = randInt(rng, 1, 5);
    const ans = w2 + a2;
    return {
      kind: 'short',
      prompt: `<p>A program opens <code>log.txt</code> four times in order:</p><ol><li>Write mode (<code>w</code>): writes ${w1} lines, closes.</li><li>Append mode (<code>a</code>): adds ${a1} lines, closes.</li><li>Write mode (<code>w</code>): writes ${w2} lines, closes.</li><li>Append mode (<code>a</code>): adds ${a2} lines, closes.</li></ol><p>How many lines are in <code>log.txt</code> at the end?</p>`,
      placeholder: 'e.g. 5',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Step 3 (write mode) truncates all earlier ${w1 + a1} lines.`, `Then ${w2} + ${a2} = ${ans} lines remain.`],
    };
  }),

  q('b2-5-04', 'B2.5', 'B2.5.1', 'SL', 'easy', 1, ['files', 'missing'], (rng, lang) => {
    const py = lang === 'python';
    return mcq(
      rng,
      `<p>What happens when you open a file that does <strong>not</strong> exist yet in <strong>read</strong> mode?</p>`,
      py ? 'A `FileNotFoundError` exception is raised.' : 'A `FileNotFoundException` is thrown.',
      ['An empty file is silently created.', 'The program reads the previous deleted file.', 'It opens in append mode automatically.'],
      ['Read mode requires the file to already exist; write/append modes create a new file.'],
    );
  }),

  // --- Medium (4) ---
  q('b2-5-05', 'B2.5', 'B2.5.1', 'SL', 'medium', 2, ['files', 'read', 'threshold'], (rng) => {
    const scores = Array.from({ length: 6 }, () => randInt(rng, 20, 95));
    const thr = randInt(rng, 45, 70);
    const count = scores.filter((s) => s >= thr).length;
    return {
      kind: 'short',
      prompt: `<p>The file <code>scores.txt</code> holds one integer per line:</p>${codeBlock(scores.join('\n'), 'txt')}<p>A program counts how many scores are <strong>>= ${thr}</strong>. What integer does it output?</p>`,
      placeholder: 'e.g. 3',
      accepted: [String(count)],
      numeric: { value: count, tolerance: 0 },
      markscheme: [`Scores >= ${thr}: ${scores.filter((s) => s >= thr).join(', ') || '(none)'}.`, `Count = ${count}.`],
    };
  }),

  q('b2-5-06', 'B2.5', 'B2.5.1', 'SL', 'medium', 3, ['files', 'csv', 'split'], (rng, lang) => {
    const rows = [
      ['Pen', randInt(rng, 2, 5), randInt(rng, 1, 4)],
      ['Pad', randInt(rng, 3, 6), randInt(rng, 2, 5)],
      ['Bag', randInt(rng, 1, 3), randInt(rng, 5, 9)],
    ] as const;
    const total = rows.reduce((s, r) => s + r[1] * r[2], 0);
    const csv = rows.map((r) => r.join(',')).join('\n');
    const code =
      lang === 'python'
        ? `total = 0\nwith open("cart.csv") as f:\n    for line in f:\n        parts = line.strip().split(",")\n        total += int(parts[1]) * int(parts[2])\nprint(total)`
        : `int total = 0;\ntry (BufferedReader br = new BufferedReader(new FileReader("cart.csv"))) {\n    String line;\n    while ((line = br.readLine()) != null) {\n        String[] parts = line.trim().split(",");\n        total += Integer.parseInt(parts[1]) * Integer.parseInt(parts[2]);\n    }\n}\nSystem.out.println(total);`;
    return {
      kind: 'short',
      prompt: `<p>Given <code>cart.csv</code>:</p>${codeBlock(csv, 'csv')}<p>What value is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 32',
      accepted: [String(total)],
      numeric: { value: total, tolerance: 0 },
      markscheme: [`Products: ${rows.map((r) => `${r[1]}×${r[2]}=${r[1] * r[2]}`).join(', ')}.`, `Sum = ${total}.`],
    };
  }),

  q('b2-5-07', 'B2.5', 'B2.5.1', 'SL', 'medium', 1, ['files', 'strip', 'newline'], (rng, lang) => {
    const py = lang === 'python';
    return mcq(
      rng,
      `<p>Why do programmers call <code>${py ? 'line.strip()' : 'line.trim()'}</code> after reading a line from a text file?</p>`,
      'To remove trailing newline characters (`\\n`, `\\r\\n`) and accidental outer whitespace before comparing or parsing.',
      ['To convert the entire line to uppercase.', 'To delete the line from the file on disk.', 'To split the line on every comma automatically.'],
      ['Leftover newline characters break exact string comparisons and can trigger parsing issues.'],
    );
  }),

  q('b2-5-08', 'B2.5', 'B2.5.1', 'SL', 'medium', 2, ['files', 'sequence'], (rng) => {
    const a = randInt(rng, 2, 9);
    const b = randInt(rng, 10, 19);
    const c = randInt(rng, 20, 29);
    const d = randInt(rng, 1, 9);
    const ans = c + d;
    return {
      kind: 'short',
      prompt: `<p>A program writes <code>${a}</code> in <code>w</code> mode, appends <code>${b}</code> in <code>a</code> mode, overwrites with <code>${c}</code> in <code>w</code> mode, then appends <code>${d}</code> in <code>a</code> mode (one number per line). What is the <strong>sum</strong> of all integers stored in the file at the end?</p>`,
      placeholder: 'e.g. 30',
      accepted: [String(ans)],
      numeric: { value: ans, tolerance: 0 },
      markscheme: [`Second write mode overwrites ${a} and ${b}.`, `Remaining values: ${c} and ${d} -> sum = ${ans}.`],
    };
  }),

  // --- Hard (4) ---
  q('b2-5-09', 'B2.5', 'B2.5.1', 'SL', 'hard', 5, ['files', 'max', 'structured'], (rng, lang) => {
    const fname = pick(rng, ['scores.txt', 'temps.txt', 'times.txt']);
    return {
      kind: 'structured',
      prompt: `<p>The file <code>${fname}</code> holds one integer per line. Construct ${lang === 'python' ? 'Python' : 'Java'} code to output the <strong>highest value</strong> and the <strong>total count</strong> of values.</p>`,
      rubric: [
        { point: `Opens \`${fname}\` safely for reading (preferably \`with\` or \`try-with-resources\`).`, keywords: ['open', 'filereader', 'bufferedreader', 'scanner', 'with ', fname] },
        { point: 'Reads line by line and parses each line into an integer.', keywords: ['int(', 'parseint', 'nextint', 'line', 'for ', 'while'] },
        { point: 'Initialises highest safely from the first value (handles negative numbers).', keywords: ['first', 'none', 'min_value', 'highest', 'max', 'best'] },
        { point: 'Maintains a counter incremented once per record.', keywords: ['count', '+= 1', '++', 'total'] },
        { point: 'Closes the file and outputs both highest and count.', keywords: ['close', 'with ', 'try (', 'print', 'println'] },
      ],
    };
  }),

  q('b2-5-10', 'B2.5', 'B2.5.1', 'SL', 'hard', 3, ['files', 'csv', 'filter'], (rng) => {
    const data = [
      { item: 'A', cat: 'HW', price: randInt(rng, 10, 40) },
      { item: 'B', cat: 'SW', price: randInt(rng, 10, 40) },
      { item: 'C', cat: 'HW', price: randInt(rng, 10, 40) },
      { item: 'D', cat: 'SW', price: randInt(rng, 10, 40) },
      { item: 'E', cat: 'HW', price: randInt(rng, 10, 40) },
    ];
    const targetCat = pick(rng, ['HW', 'SW']);
    const sum = data.filter((d) => d.cat === targetCat).reduce((s, d) => s + d.price, 0);
    const csv = ['item,category,price', ...data.map((d) => `${d.item},${d.cat},${d.price}`)].join('\n');
    return {
      kind: 'short',
      prompt: `<p>Skipping the header row, compute the total <code>price</code> of rows where <code>category == "${targetCat}"</code>:</p>${codeBlock(csv, 'csv')}`,
      placeholder: 'e.g. 58',
      accepted: [String(sum)],
      numeric: { value: sum, tolerance: 0 },
      markscheme: [`Matching ${targetCat} rows: ${data.filter((d) => d.cat === targetCat).map((d) => d.price).join(' + ')} = ${sum}.`],
    };
  }),

  q('b2-5-11', 'B2.5', 'B2.5.1', 'SL', 'hard', 2, ['files', 'format', 'comparison'], (rng) => {
    const example = pick(rng, ['"London, UK"', '"Smith, Jane"', '"Berlin, DE"']);
    return mcq(
      rng,
      `<p>What is a major limitation of storing structured records in a plain CSV text file when a field itself contains a comma (e.g. <code>${example}</code>)?</p>`,
      'A naive `line.split(",")` splits the field in two unless proper quoting/escaping CSV parsing is used.',
      [
        'Plain text files cannot store letters from the English alphabet.',
        'CSV files automatically delete rows containing spaces.',
        'Operating systems refuse to open CSV files larger than 1 KB.',
      ],
      ['Unquoted/naive comma splitting breaks column alignment whenever a value contains the delimiter.'],
    );
  }),

  q('b2-5-12', 'B2.5', 'B2.5.1', 'SL', 'hard', 3, ['files', 'exceptions', 'malformed'], (rng, lang) => {
    const valid = [randInt(rng, 5, 20), randInt(rng, 5, 20), randInt(rng, 5, 20)];
    const lines = [String(valid[0]), 'N/A', '', String(valid[1]), 'err', String(valid[2])];
    const sum = valid.reduce((a, b) => a + b, 0);
    const code =
      lang === 'python'
        ? `total = 0\nfor line in lines:\n    try:\n        total += int(line.strip())\n    except ValueError:\n        pass\nprint(total)`
        : `int total = 0;\nfor (String line : lines) {\n    try {\n        total += Integer.parseInt(line.trim());\n    } catch (NumberFormatException e) {\n        // skip malformed line\n    }\n}\nSystem.out.println(total);`;
    return {
      kind: 'short',
      prompt: `<p>Given file lines:</p>${codeBlock(lines.map((l) => (l === '' ? '(blank line)' : l)).join('\n'), 'txt')}<p>What integer is printed?</p>${codeBlock(code, lang)}`,
      placeholder: 'e.g. 34',
      accepted: [String(sum)],
      numeric: { value: sum, tolerance: 0 },
      markscheme: [`Non-numeric/blank lines trigger ValueError/NumberFormatException and are skipped.`, `Valid integers: ${valid.join(' + ')} = ${sum}.`],
    };
  }),

  // --- Brutal (4) ---
  q('b2-5-13', 'B2.5', 'B2.5.1', 'SL', 'brutal', 5, ['files', 'defensive', 'structured'], (rng, lang) => {
    const fname = pick(rng, ['readings.csv', 'sales.csv', 'grades.csv']);
    return {
      kind: 'structured',
      prompt: `<p>Design a defensive ${lang === 'python' ? 'Python' : 'Java'} file reader for <code>${fname}</code> that safely handles missing files, malformed numeric lines, header rows, and guaranteed resource closing.</p>`,
      rubric: [
        { point: 'Uses context manager (`with`) or `try-with-resources` / `finally` to guarantee closing.', keywords: ['with ', 'try-with-resources', 'finally', 'close', 'try ('] },
        { point: 'Catches missing file / IO exception specifically.', keywords: ['filenotfound', 'ioexception', 'except', 'catch'] },
        { point: 'Skips header row explicitly before numeric processing.', keywords: ['header', 'skip', 'first', 'readline', 'next('] },
        { point: 'Validates/catches malformed row conversions without crashing the whole loop.', keywords: ['valueerror', 'numberformatexception', 'try', 'skip', 'continue', 'invalid'] },
        { point: 'Logs or counts skipped/bad rows for auditing.', keywords: ['log', 'warn', 'bad', 'skipped', 'error', 'count'] },
      ],
    };
  }),

  q('b2-5-14', 'B2.5', 'B2.5.1', 'SL', 'brutal', 4, ['files', 'csv', 'aggregation'], (rng) => {
    const days = [1, 2, 3, 4].map((d) => ({
      d,
      low: randInt(rng, 4, 12),
      high: randInt(rng, 16, 28),
    }));
    const diffs = days.map((x) => x.high - x.low);
    const maxDiff = Math.max(...diffs);
    const csv = ['day,low,high', ...days.map((x) => `${x.d},${x.low},${x.high}`)].join('\n');
    return {
      kind: 'short',
      prompt: `<p>Parse <code>weather.csv</code> and output the <strong>largest temperature swing</strong> (<code>high - low</code>) recorded on any single day:</p>${codeBlock(csv, 'csv')}`,
      placeholder: 'e.g. 14',
      accepted: [String(maxDiff)],
      numeric: { value: maxDiff, tolerance: 0 },
      markscheme: [`Daily swings: ${days.map((x) => `Day ${x.d}: ${x.high}−${x.low}=${x.high - x.low}`).join(', ')}.`, `Maximum swing = ${maxDiff}.`],
    };
  }),

  q('b2-5-15', 'B2.5', 'B2.5.1', 'SL', 'brutal', 2, ['files', 'buffering', 'bug'], (rng, lang) => {
    const py = lang === 'python';
    return mcq(
      rng,
      `<p>A program writes three words using ${py ? '`f.write("one"); f.write("two"); f.write("three")`' : '`bw.write("one"); bw.write("two"); bw.write("three");`'} without newline characters, then reads lines back. How many lines does the reader get?</p>`,
      '1 line containing "onetwothree"',
      ['3 lines: "one", "two", "three"', '0 lines because strings cannot be concatenated in files', '4 lines including an automatic header'],
      ['`write` does NOT append `\\n` automatically — you must write explicit newline separators.'],
    );
  }),

  q('b2-5-16', 'B2.5', 'B2.5.1', 'SL', 'brutal', 4, ['files', 'dedup', 'pipeline'], (rng) => {
    const pool = ['ID10', 'ID12', 'ID14', 'ID15', 'ID18'];
    const raw = Array.from({ length: 8 }, () => pick(rng, pool));
    const uniqueCount = new Set(raw).size;
    return {
      kind: 'short',
      prompt: `<p>A deduplication script reads <code>visits.txt</code>, keeps only the first occurrence of each ID in a set, and writes the unique IDs to <code>unique.txt</code>:</p>${codeBlock(raw.join('\n'), 'txt')}<p>How many lines are written to <code>unique.txt</code>?</p>`,
      placeholder: 'e.g. 4',
      accepted: [String(uniqueCount)],
      numeric: { value: uniqueCount, tolerance: 0 },
      markscheme: [`Unique IDs: ${[...new Set(raw)].join(', ')}.`, `Count = ${uniqueCount}.`],
    };
  }),

  // --- Nightmare (4) ---
  q('b2-5-17', 'B2.5', 'B2.5.1', 'SL', 'nightmare', 6, ['files', 'concurrency', 'atomicity', 'structured'], (rng) => {
    const fname = pick(rng, ['config.txt', 'accounts.csv', 'state.json']);
    return {
      kind: 'structured',
      prompt: `<p>Two independent processes both open and rewrite <code>${fname}</code> at the exact same moment, and power may fail mid-write. Explain the resulting corruption risks and design a safe update strategy.</p>`,
      rubric: [
        { point: 'Identifies interleaved writes / race condition corrupting file contents.', keywords: ['race', 'interleav', 'corrupt', 'mix', 'overwrite', 'lost update', 'simultaneous'] },
        { point: 'Identifies partial/truncated file risk on mid-write crash or power loss.', keywords: ['partial', 'truncat', 'half', 'incomplete', 'crash', 'power'] },
        { point: 'Proposes writing new content to a temporary file first.', keywords: ['temp', 'temporary', '.tmp', 'staging', 'copy'] },
        { point: 'Flushes/syncs (`fsync`) and atomically renames temp file over target.', keywords: ['atomic', 'rename', 'replace', 'fsync', 'flush', 'swap'] },
        { point: 'Uses file locking / mutex / database transaction to serialize concurrent writers.', keywords: ['lock', 'mutex', 'queue', 'single writer', 'transaction', 'database'] },
        { point: 'Explains why relational databases / append-only journals improve reliability over raw text files.', keywords: ['database', 'acid', 'journal', 'wal', 'sql', 'backup'] },
      ],
    };
  }),

  q('b2-5-18', 'B2.5', 'B2.5.1', 'SL', 'nightmare', 4, ['files', 'logs', 'streak'], (rng) => {
    const seq = Array.from({ length: 10 }, () => (rng() < 0.55 ? 'ERR' : 'OK'));
    let cur = 0;
    let best = 0;
    for (const s of seq) {
      if (s === 'ERR') {
        cur++;
        if (cur > best) best = cur;
      } else {
        cur = 0;
      }
    }
    const log = seq.map((s, i) => `10:${String(i).padStart(2, '0')} ${s}`).join('\n');
    return {
      kind: 'short',
      prompt: `<p>A log analyser reads <code>server.log</code> sequentially and reports the <strong>longest consecutive streak of <code>ERR</code> lines</strong>:</p>${codeBlock(log, 'txt')}`,
      placeholder: 'e.g. 3',
      accepted: [String(best)],
      numeric: { value: best, tolerance: 0 },
      markscheme: [`Longest contiguous run of ERR = ${best}.`],
    };
  }),

  q('b2-5-19', 'B2.5', 'B2.5.1', 'SL', 'nightmare', 2, ['files', 'streaming', 'memory'], (rng, lang) => {
    const py = lang === 'python';
    const gb = pick(rng, [12, 20, 40]);
    return mcq(
      rng,
      `<p>A server has <strong>4 GB of RAM</strong> and must count error lines in a <strong>${gb} GB</strong> text log file. Which approach is best?</p>`,
      py ? 'Stream line by line with `for line in f:` (O(1) extra memory).' : 'Stream line by line using `BufferedReader.readLine()` (O(1) extra memory).',
      py
        ? ['Call `lines = f.readlines()` to load the whole file into a list first.', 'Read the whole file with `f.read().split("\\n")`.', 'Copy the file 10 times before scanning.']
        : ['Call `Files.readAllLines(path)` to load the whole file into a `List<String>`.', 'Read every byte into a single `StringBuilder` first.', 'Sort the entire file in RAM before counting.'],
      [`Loading ${gb} GB into 4 GB RAM triggers MemoryError/OutOfMemoryError; streaming processes one line at a time.`],
    );
  }),

  q('b2-5-20', 'B2.5', 'B2.5.1', 'SL', 'nightmare', 4, ['files', 'join', 'reconciliation'], (rng) => {
    const ids = ['O1', 'O2', 'O3', 'O4', 'O5'];
    const orders = ids.map((id) => ({ id, amt: randInt(rng, 10, 45) }));
    const paid = ids.filter(() => rng() < 0.55);
    if (paid.length === ids.length) paid.pop();
    if (paid.length === 0) paid.push(ids[0]);
    const paidSet = new Set(paid);
    const unpaidSum = orders.filter((o) => !paidSet.has(o.id)).reduce((s, o) => s + o.amt, 0);
    return {
      kind: 'short',
      prompt: `<p>A billing script loads paid IDs from <code>paid.txt</code> into a set, then sums amounts from <code>orders.csv</code> for all orders <strong>NOT</strong> in <code>paid.txt</code>.</p><p><code>paid.txt</code>:</p>${codeBlock(paid.join('\n'), 'txt')}<p><code>orders.csv</code>:</p>${codeBlock(orders.map((o) => `${o.id},${o.amt}`).join('\n'), 'csv')}<p>What total unpaid amount is output?</p>`,
      placeholder: 'e.g. 52',
      accepted: [String(unpaidSum)],
      numeric: { value: unpaidSum, tolerance: 0 },
      markscheme: [`Unpaid orders: ${orders.filter((o) => !paidSet.has(o.id)).map((o) => `${o.id}(${o.amt})`).join(', ')}.`, `Total unpaid = ${unpaidSum}.`],
    };
  }),
];
