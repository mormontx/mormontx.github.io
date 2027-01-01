import { box, C, note, readouts, row, seg, svg, text } from '../kit';

/** A1.1.9 — 3:00 AM Cloud Crisis: see who gets paged and who owns control across Own Servers, IaaS, PaaS and SaaS. */
export default function (host: HTMLElement) {
  type Model = 'onprem' | 'iaas' | 'paas' | 'saas';
  type Crisis = 'kernel' | 'spike' | 'driver' | 'docs';

  const LAYERS = [
    'Application Code',
    'User Data',
    'Runtime & Auto-Scale',
    'OS & Security Patches',
    'Virtualization',
    'Servers, Storage & Net',
  ];

  // How many top layers YOU manage (0..6)
  const YOU_OWN: Record<Model, number> = {
    onprem: 6,
    iaas: 4,
    paas: 2,
    saas: 1, // data only; app managed by provider
  };

  const MODEL_NAME: Record<Model, string> = {
    onprem: 'Own Servers',
    iaas: 'IaaS (VM)',
    paas: 'PaaS (App Host)',
    saas: 'SaaS (Web App)',
  };

  const CRISES: Record<Crisis, { label: string; layer: number; summary: string }> = {
    kernel: {
      label: '3 AM OS Kernel Bug',
      layer: 3,
      summary: 'A zero-day vulnerability hits the Linux kernel. Someone must patch and reboot before attackers break in.',
    },
    spike: {
      label: '100× Viral Traffic Spike',
      layer: 2,
      summary: 'A post goes viral and 100× more users hit the service in 4 minutes. Servers must scale immediately.',
    },
    driver: {
      label: 'Custom Kernel Driver',
      layer: 3,
      summary: 'Your research lab needs a custom GPU kernel driver and a specific legacy OS build.',
    },
    docs: {
      label: 'School Shared Docs',
      layer: 0,
      summary: 'A school with zero IT developers needs collaborative essays and slides ready before Monday morning.',
    },
  };

  let model: Model = 'iaas';
  let crisis: Crisis = 'kernel';

  const pic = svg(700, 260, 'Six-layer cloud responsibility stack showing who manages each layer and which layer a crisis hits', 520);
  const r = readouts('Service Model', 'Who Handles It?', 'Control Level', '3 AM Outcome');
  const n = note();

  const whoOwns = (m: Model, layerIdx: number): 'you' | 'provider' => {
    if (m === 'saas') return layerIdx === 1 ? 'you' : 'provider';
    return layerIdx < YOU_OWN[m] ? 'you' : 'provider';
  };

  const draw = () => {
    const cr = CRISES[crisis];
    let o = text(14, 22, `Scenario: ${cr.summary}`, 'small', 'start');

    const sx = 120;
    const sw = 320;
    LAYERS.forEach((name, i) => {
      const y = 38 + i * 35;
      const owner = whoOwns(model, i);
      const hit = cr.layer === i;
      o += box(
        sx,
        y,
        sw,
        29,
        hit ? '#fef3c7' : owner === 'you' ? C.lilac : C.night,
        hit ? C.neon : owner === 'you' ? C.purple : C.green,
        hit ? 2.5 : 1.3,
        6,
      );
      o += text(sx + sw / 2, y + 19, name, hit ? 'mono' : owner === 'you' ? '' : 'pale');
      o += text(sx + sw + 16, y + 19, owner === 'you' ? 'YOU manage' : 'PROVIDER manages', owner === 'you' ? 'small' : 'mono', 'start');
      if (hit) o += text(sx - 12, y + 19, 'EVENT →', 'mono', 'end');
    });

    pic.draw(o);

    const owner = whoOwns(model, cr.layer);
    let verdict = '';
    let outcome = '';
    let msg = '';

    if (crisis === 'kernel') {
      verdict = owner === 'you' ? 'YOU get paged' : 'PROVIDER patches';
      outcome = owner === 'you' ? 'Wake up & patch!' : 'Sleep soundly';
      msg = owner === 'you'
        ? `Under <strong>${MODEL_NAME[model]}</strong>, the OS belongs to you — so the 3 AM pager wakes your team to patch, test, and reboot.`
        : `Under <strong>${MODEL_NAME[model]}</strong>, the provider patches the OS automatically across its fleet. Note that if the whole provider region crashes, <em>your users still blame you</em>!`;
    } else if (crisis === 'spike') {
      verdict = model === 'onprem' ? 'Out of hardware' : owner === 'you' ? 'YOU auto-scale' : 'PROVIDER auto-scales';
      outcome = model === 'onprem' ? 'Site crashes' : owner === 'you' ? 'Pay + configure' : 'Scales automatically';
      msg = model === 'onprem'
        ? '<strong>Physical limit hit!</strong> You cannot bolt new servers into your cupboard in 4 minutes.'
        : model === 'iaas'
          ? 'With <strong>IaaS</strong>, the cloud has spare servers, but <em>you</em> must configure load balancers and scaling rules.'
          : `With <strong>${MODEL_NAME[model]}</strong>, scaling rules sit on the provider side — traffic spikes are absorbed automatically (for a usage bill).`;
    } else if (crisis === 'driver') {
      verdict = owner === 'you' ? 'SUPPORTED' : 'BLOCKED';
      outcome = owner === 'you' ? 'Full OS control' : 'Locked out of OS';
      msg = owner === 'you'
        ? `<strong>Control wins here.</strong> ${MODEL_NAME[model]} gives root OS access so you can install custom kernel drivers and exact legacy builds.`
        : `<strong>Too little control!</strong> ${MODEL_NAME[model]} hides the operating system, so you cannot install kernel drivers. Switch to IaaS or own servers.`;
    } else {
      verdict = model === 'saas' ? 'READY NOW' : 'Overkill work';
      outcome = model === 'saas' ? 'Best match' : 'Wasted staff time';
      msg = model === 'saas'
        ? '<strong>Optimal match!</strong> Open a browser and start writing — zero code, zero servers, zero OS patching.'
        : `Why build or maintain ${YOU_OWN[model]} layers just to share documents? <strong>SaaS</strong> delivers the finished app immediately.`;
    }

    r.set({
      'Service Model': MODEL_NAME[model],
      'Who Handles It?': verdict,
      'Control Level': model === 'onprem' ? 'Maximum' : model === 'iaas' ? 'High' : model === 'paas' ? 'Medium' : 'Low (App fixed)',
      '3 AM Outcome': outcome,
    });
    n.set(msg);
  };

  host.append(
    row(
      seg('Service model', [['onprem', 'Own Servers'], ['iaas', 'IaaS'], ['paas', 'PaaS'], ['saas', 'SaaS']], model, (v) => {
        model = v;
        draw();
      }),
      seg('Crisis / Need', [['kernel', '3 AM Kernel Bug'], ['spike', '100× Spike'], ['driver', 'Custom Driver'], ['docs', 'School Docs']], crisis, (v) => {
        crisis = v;
        draw();
      }),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
