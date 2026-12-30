import { box, btn, buttons, C, line, note, readouts, row, seg, svg, text } from '../kit';

/** Global 3-node distributed database: Partitioning vs Replication, 2-Phase Commit vs Eventual Consistency, under link cuts. */
export default function (host: HTMLElement) {
  type Arch = 'sync' | 'async' | 'shard';
  let arch: Arch = 'sync';
  let cut = false; // sever Atlantic/Pacific link to Tokyo
  let vals = { lima: 500, oslo: 500, tokyo: 500 };
  let ver = 1;
  let staleTokyo = false;

  const pic = svg(680, 210, 'Three database nodes in Lima, Oslo and Tokyo connected by global links', 480);
  const r = readouts('Write latency', 'Lima & Oslo', 'Tokyo node', 'Consistency & Faults');
  const n = note();
  let lastLatency = '—';
  let lastState = 'All 3 replicas agree';

  const NODES: [keyof typeof vals, string, number, number, string][] = [
    ['lima', 'Lima (Americas)', 60, 72, 'Users A–H'],
    ['oslo', 'Oslo (Europe)', 275, 36, 'Users I–P'],
    ['tokyo', 'Tokyo (Asia)', 490, 72, 'Users Q–Z'],
  ];

  const draw = () => {
    let o = '';
    // Links: Lima <-> Oslo (95 ms), Oslo <-> Tokyo (130 ms, can be cut), Lima <-> Tokyo (150 ms, can be cut)
    o += line(190, 102, 275, 68, C.green, 3) + text(224, 72, '95 ms', 'small');
    o += line(405, 68, 490, 102, cut ? C.amber : C.green, cut ? 2.5 : 3, cut ? '6 4' : '');
    o += text(456, 72, cut ? 'LINK CUT ✕' : '130 ms', cut ? 'mono small' : 'small');
    o += line(190, 122, 490, 122, cut ? C.amber : C.line, 1.8, cut ? '6 4' : '');
    o += text(340, 138, cut ? 'Pacific link unreachable' : '150 ms submarine fibre', 'small');

    for (const [key, label, x, y, shardRange] of NODES) {
      const isCut = cut && key === 'tokyo';
      const isStale = staleTokyo && key === 'tokyo';
      o += box(x, y, 130, 82, isCut ? '#fef3c7' : C.night, isStale || isCut ? C.amber : C.neon, 2, 10);
      o += text(x + 65, y + 22, label, isCut ? 'small' : 'small neon');
      if (arch === 'shard') {
        o += text(x + 65, y + 46, shardRange, isCut ? 'mono' : 'mono pale');
        o += text(x + 65, y + 66, isCut ? 'partition offline' : '1/3 of rows', 'small');
      } else {
        o += text(x + 65, y + 48, `balance = ${vals[key]}`, isCut ? 'mono' : 'mono neon');
        o += text(x + 65, y + 68, isStale ? 'stale replica!' : `v${ver}`, isCut ? 'small' : 'small pale');
      }
    }
    o += text(340, 194, 'Light in glass travels ~200,000 km/s: global coordination always pays the speed-of-light tax.', 'small');
    pic.draw(o);

    r.set({
      'Write latency': lastLatency,
      'Lima & Oslo': arch === 'shard' ? 'Shards A–P online' : `${vals.lima} / ${vals.oslo}`,
      'Tokyo node': arch === 'shard' ? (cut ? 'Shard Q–Z unreachable' : 'Shard Q–Z online') : `${vals.tokyo}${staleTokyo ? ' (stale)' : ''}`,
      'Consistency & Faults': lastState,
    });
  };

  const writeLima = () => {
    if (arch === 'shard') {
      lastLatency = '4 ms (local shard)';
      lastState = cut ? 'Users A–P work; Q–Z fail' : 'Fast local writes; global query spans 3 sites';
      n.set('<strong>Partitioning (sharding).</strong> Ana’s record lives only in Lima, so writing it takes 4 ms locally! Even with Tokyo cut off, Americas and Europe carry on—but nobody can read or update Asian accounts (Q–Z), and a global report must query all three sites.');
      draw();
      return;
    }
    if (arch === 'sync') {
      if (cut) {
        lastLatency = 'ABORTED (timeout)';
        lastState = 'ROLLED BACK (strict ACID)';
        n.set('<strong>Two-Phase Commit (strict ACID) blocked!</strong> Coordinator in Lima asked Oslo and Tokyo “Ready to commit −100?”. Tokyo could not answer across the cut cable, so Lima sent <code>ROLLBACK</code>. Zero inconsistency—at the price of refusing writes during a network outage.');
      } else {
        vals = { lima: vals.lima - 100, oslo: vals.oslo - 100, tokyo: vals.tokyo - 100 };
        ver += 1;
        staleTokyo = false;
        lastLatency = '300 ms (2 global round-trips)';
        lastState = 'Strict ACID across 3 continents';
        n.set('<strong>Two-Phase Commit succeeded.</strong> Phase 1: Lima asked all replicas to lock and prepare. Phase 2: all voted Yes, so all committed <code>' + vals.lima + '</code>. Every reader on Earth sees the exact same balance—after waiting 300 ms for light to cross the oceans twice.');
      }
      draw();
      return;
    }
    // async replication
    vals.lima -= 100;
    vals.oslo = vals.lima;
    ver += 1;
    if (cut) {
      staleTokyo = true;
      lastLatency = '5 ms (ack immediately)';
      lastState = 'AVAILABLE, EVENTUALLY CONSISTENT';
      n.set(`<strong>Asynchronous replication under a link cut.</strong> Lima committed <code>${vals.lima}</code> in 5 ms and queued Tokyo’s update. Someone reading in Tokyo right now sees the old value (<code>${vals.tokyo}</code>)—fine for social-media likes, dangerous for a bank withdrawal!`);
    } else {
      vals.tokyo = vals.lima;
      staleTokyo = false;
      lastLatency = '5 ms (background sync 150 ms)';
      lastState = 'Converged (eventual consistency)';
      n.set('<strong>Asynchronous replication.</strong> Lima answered the user in 5 ms and forwarded the change in the background; 150 ms later Tokyo caught up.');
    }
    draw();
  };

  const toggleCut = () => {
    cut = !cut;
    if (!cut && staleTokyo) {
      vals.tokyo = vals.lima;
      staleTokyo = false;
      lastState = 'Healed & converged!';
      n.set('<strong>Link repaired!</strong> Queued replication logs streamed to Tokyo, bringing all three replicas back into agreement.');
    } else {
      n.set(cut ? 'Submarine cable to Tokyo severed. Now press <strong>Write in Lima</strong> to see how this architecture reacts.' : 'All global links healthy.');
    }
    draw();
  };

  host.append(
    row(
      seg('Strategy', [['sync', 'Replicated · 2-Phase Commit (ACID)'], ['async', 'Replicated · Async (Eventual)'], ['shard', 'Partitioned (Sharded)']], arch, (v) => {
        arch = v;
        vals = { lima: 500, oslo: 500, tokyo: 500 };
        staleTokyo = false;
        ver = 1;
        lastLatency = '—';
        lastState = 'Switched strategy';
        n.set('Press <strong>Write in Lima</strong> with links healthy, then cut the Tokyo cable and test again.');
        draw();
      }),
    ),
    pic.wrap,
    buttons(
      btn('Write in Lima (−100)', writeLima, true),
      btn(cut ? 'Repair Tokyo cable' : 'Cut cable to Tokyo', toggleCut),
    ),
    r.el,
    n.el,
  );
  n.set('Choose a distributed strategy, perform a write in Lima, then cut the submarine cable to Tokyo to experience the fundamental trade-off between <strong>consistency</strong>, <strong>availability</strong> and <strong>latency</strong>.');
  draw();
}
