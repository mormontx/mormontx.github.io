import { box, C, h, note, range, readouts, row, svg, text } from '../kit';

/** CIDR subnetting & binary bitmask explorer for 192.168.1.x. */
export default function (host: HTMLElement) {
  let prefix = 26; // /24 .. /30
  let hostA = 25;  // 192.168.1.25
  let hostB = 70;  // 192.168.1.70

  const pic = svg(680, 175, 'The last 8 bits of 192.168.1.x split by the CIDR prefix into subnet bits and host bits, plus a map of the address block', 500);
  const r = readouts('Subnet mask', 'Subnets in /24', 'Usable hosts / subnet', 'A → B path');
  const n = note();

  const inpA = h('input', { class: 'wg-input', type: 'number', min: 0, max: 255, value: hostA, style: 'width:6.5rem', 'aria-label': 'Device A last octet' });
  const inpB = h('input', { class: 'wg-input', type: 'number', min: 0, max: 255, value: hostB, style: 'width:6.5rem', 'aria-label': 'Device B last octet' });

  const draw = () => {
    const borrowed = prefix - 24;
    const hostBits = 32 - prefix;
    const blockSize = 2 ** hostBits;
    const subnets = 2 ** borrowed;
    const maskLast = 256 - blockSize;

    const netA = hostA & maskLast;
    const bcastA = netA + blockSize - 1;
    const netB = hostB & maskLast;
    const same = netA === netB;

    let o = text(14, 20, `Last byte of 192.168.1.${hostA} in binary (${borrowed} borrowed subnet bit${borrowed === 1 ? '' : 's'}, ${hostBits} host bits):`, 'small', 'start');
    for (let b = 0; b < 8; b++) {
      const bitVal = (hostA >> (7 - b)) & 1;
      const isNet = b < borrowed;
      const x = 14 + b * 62;
      o += box(x, 30, 56, 42, isNet ? C.night : C.mint, isNet ? C.purple : C.green, 1.8, 7);
      o += text(x + 28, 47, isNet ? 'NET' : 'HOST', isNet ? 'small pale' : 'small');
      o += text(x + 28, 65, String(bitVal), isNet ? 'mono neon' : 'mono');
    }
    o += text(530, 48, `Mask: 255.255.255.${maskLast}`, 'mono small', 'start');
    o += text(530, 66, `/${prefix} = ${prefix} ones, ${hostBits} zeros`, 'small', 'start');

    // Address bar 0..255 segmented into subnets
    o += text(14, 102, `0..255 address space split into ${subnets} subnet${subnets === 1 ? '' : 's'} of ${blockSize} addresses each:`, 'small', 'start');
    const barW = 650;
    for (let s = 0; s < subnets; s++) {
      const start = s * blockSize;
      const x = 14 + (start / 256) * barW;
      const w = (blockSize / 256) * barW;
      const hasA = start === netA;
      const hasB = start === netB;
      const fill = hasA && hasB ? C.mint : hasA || hasB ? '#f3e8ff' : '#fcfaff';
      o += box(x, 112, Math.max(2, w - 1.5), 32, fill, hasA || hasB ? C.purple : C.line, 1.4, 4);
      if (subnets <= 16) o += text(x + w / 2, 132, `.${start}`, 'mono small');
    }

    // Markers for A and B
    const xa = 14 + ((hostA + 0.5) / 256) * barW;
    const xb = 14 + ((hostB + 0.5) / 256) * barW;
    o += `<circle cx="${xa.toFixed(1)}" cy="156" r="6" fill="${C.green}"/><text x="${xa.toFixed(1)}" y="171" text-anchor="middle" class="mono small">A(.${hostA})</text>`;
    o += `<circle cx="${xb.toFixed(1)}" cy="156" r="6" fill="${C.purple}"/><text x="${xb.toFixed(1)}" y="171" text-anchor="middle" class="mono small">B(.${hostB})</text>`;
    pic.draw(o);

    r.set({
      'Subnet mask': `255.255.255.${maskLast}`,
      'Subnets in /24': subnets,
      'Usable hosts / subnet': `${blockSize - 2} (2^${hostBits} − 2)`,
      'A → B path': same ? 'Direct via Switch' : 'Must cross Router / Firewall',
    });

    const specialA = hostA === netA ? ' (Careful: this is the reserved network address!)' : hostA === bcastA ? ' (Careful: this is the reserved broadcast address!)' : '';
    n.set(
      `Device A (<code>192.168.1.${hostA}</code>) belongs to subnet <strong>192.168.1.${netA}/${prefix}</strong> (usable hosts <code>.${netA + 1}</code> to <code>.${bcastA - 1}</code>, broadcast <code>.${bcastA}</code>)${specialA}. ` +
        (same
          ? `Device B (<code>.${hostB}</code>) shares the exact same network bits, so frames stay inside one broadcast domain.`
          : `Device B sits in <strong>192.168.1.${netB}/${prefix}</strong>: bitwise AND with the mask differs, so A sends packets to its default gateway (router), where firewall rules can inspect them.`),
    );
  };

  inpA.addEventListener('input', () => { hostA = Math.max(0, Math.min(255, Math.trunc(Number(inpA.value) || 0))); draw(); });
  inpB.addEventListener('input', () => { hostB = Math.max(0, Math.min(255, Math.trunc(Number(inpB.value) || 0))); draw(); });

  host.append(
    row(
      range('CIDR prefix', 24, 30, 1, prefix, (v) => { prefix = v; draw(); }, (v) => `/${v}`),
      h('label', { class: 'lab-field' }, h('span', { class: 'lab-field-head' }, 'Device A (192.168.1.x)'), inpA),
      h('label', { class: 'lab-field' }, h('span', { class: 'lab-field-head' }, 'Device B (192.168.1.x)'), inpB),
    ),
    pic.wrap,
    r.el,
    n.el,
  );
  draw();
}
