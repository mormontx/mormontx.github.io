import { box, btn, buttons, C, note, readouts, row, seg, svg, text } from '../kit';

/** OOP Single Class Lab: Class blueprint vs Object instances on the heap, static vs instance fields, and private encapsulation. */
export default function (host: HTMLElement) {
  let priv = true;
  interface Acc { name: string; balance: number; broken?: boolean }
  let objs: Acc[] = [
    { name: 'Ana', balance: 120 },
    { name: 'Ben', balance: 50 },
  ];

  const pic = svg(680, 210, 'Class Account blueprint holding static count alongside individual Account object instances on the heap', 500);
  const r = readouts('Access modifier', 'Account.count (static)', 'Ana’s instance', 'Invariant (balance ≥ 0)');
  const n = note();

  const draw = () => {
    // Left: Class blueprint with static member
    let o = box(14, 18, 195, 174, C.night, C.purple, 2, 12);
    o += text(111, 40, 'class Account', 'mono neon');
    o += box(26, 54, 171, 48, '#281845', C.neon, 1.5, 8);
    o += text(111, 72, 'static count (shared)', 'small pale');
    o += text(111, 93, String(objs.length), 'mono neon');
    o += text(28, 126, `${priv ? '- balance (private)' : '+ balance (PUBLIC!)'}`, 'mono small pale', 'start');
    o += text(28, 148, '+ deposit(amt)', 'mono small pale', 'start');
    o += text(28, 168, '+ withdraw(amt)', 'mono small pale', 'start');

    // Right: Heap with object instances
    o += box(228, 18, 438, 174, C.paper, C.line, 1.5, 12) + text(242, 38, 'Object Heap (each instance owns its attributes)', 'small', 'start');
    objs.forEach((acc, idx) => {
      const x = 242 + idx * 140;
      const bad = acc.balance < 0;
      o += box(x, 52, 126, 124, bad ? '#fef3c7' : '#fff', bad ? C.amber : C.green, 2, 10);
      o += text(x + 63, 73, `acc${idx + 1}: Account`, 'mono small');
      o += text(x + 63, 98, `owner = "${acc.name}"`, 'mono small');
      o += box(x + 12, 112, 102, 48, bad ? '#fde68a' : C.mint, bad ? C.amber : C.green, 1.5, 7);
      o += text(x + 63, 130, priv ? '__balance' : 'balance', 'mono small');
      o += text(x + 63, 150, String(acc.balance), 'mono');
    });
    pic.draw(o);

    const anyBad = objs.some((a) => a.balance < 0);
    r.set({
      'Access modifier': priv ? 'private (encapsulated)' : 'public (exposed!)',
      'Account.count (static)': `${objs.length} (1 shared copy)`,
      'Ana’s instance': `balance = ${objs[0].balance}`,
      'Invariant (balance ≥ 0)': anyBad ? 'CORRUPTED!' : 'Protected',
    });
  };

  const instantiate = () => {
    if (objs.length >= 3) {
      n.set('Three instances are already on the heap; notice how <code>Account.count</code> rose to 3 in the single class box while each object got its own <code>balance</code>.');
      return;
    }
    objs.push({ name: 'Cem', balance: 0 });
    n.set('<strong>Constructor ran:</strong> <code>new Account("Cem")</code> allocated a third independent object on the heap with <code>balance = 0</code>, and incremented the single shared static counter <code>Account.count</code> to 3.');
    draw();
  };

  const safeWithdraw = () => {
    if (objs[0].balance >= 80) {
      objs[0].balance -= 80;
      n.set(`<code>acc1.withdraw(80)</code> checked <code>80 &lt;= balance</code>, succeeded, and changed only <strong>Ana’s</strong> balance to ${objs[0].balance}. Ben’s object was untouched.`);
    } else {
      n.set(`<strong>Guard refused!</strong> <code>acc1.withdraw(80)</code> checked <code>80 &lt;= ${objs[0].balance}</code>, returned <code>False</code>, and kept Ana’s state valid.`);
    }
    draw();
  };

  const rogueWrite = () => {
    if (priv) {
      n.set('<strong>Information hiding worked!</strong> Outside code tried <code>acc1.balance = -500</code>, which fails with a compile/attribute error because <code>balance</code> is <code>private</code>. Outside code can only ask through <code>deposit()</code> and <code>withdraw()</code>.');
    } else {
      objs[0].balance = -500;
      n.set('<strong>Object state corrupted!</strong> Because <code>balance</code> was <code>public</code>, outside code bypassed <code>withdraw()</code> and set <code>acc1.balance = -500</code> directly, breaking the bank’s rules.');
    }
    draw();
  };

  host.append(
    row(
      seg('Attribute visibility', [['priv', 'private (information hiding)'], ['pub', 'public (no protection)']], 'priv', (v) => {
        priv = v === 'priv';
        objs = [{ name: 'Ana', balance: 120 }, { name: 'Ben', balance: 50 }];
        n.set(priv ? 'Switched to <code>private</code>: attributes can only change via checked methods.' : 'Switched to <code>public</code>: any external line of code can overwrite <code>balance</code> directly.');
        draw();
      }),
    ),
    pic.wrap,
    buttons(
      btn('Instantiate Cem', instantiate, true),
      btn('acc1.withdraw(80)', safeWithdraw),
      btn('Direct hack: acc1.balance = -500', rogueWrite),
      btn('Reset', () => { objs = [{ name: 'Ana', balance: 120 }, { name: 'Ben', balance: 50 }]; n.set('Heap reset to 2 objects.'); draw(); }),
    ),
    r.el,
    n.el,
  );
  n.set('Compare the <strong>one shared static variable</strong> on the Class blueprint (left) with the <strong>separate instance variables</strong> inside each Object on the heap (right), then test why attributes are made <code>private</code>.');
  draw();
}
