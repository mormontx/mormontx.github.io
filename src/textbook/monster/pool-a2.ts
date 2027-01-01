import { codeBlock, mcq, pick, q, randInt, type MonsterTemplate } from './types';

// --- Pure math helpers for exact verification ---
const ipToInt = (a: number, b: number, c: number, d: number): number =>
  (((a << 24) >>> 0) + (b << 16) + (c << 8) + d) >>> 0;

const intToIp = (x: number): string =>
  `${(x >>> 24) & 255}.${(x >>> 16) & 255}.${(x >>> 8) & 255}.${x & 255}`;

const prefixMask = (p: number): number => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0);

function modPow(base: number, exp: number, mod: number): number {
  let result = 1;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0) {
    if (e & 1) result = (result * b) % mod;
    e = Math.floor(e / 2);
    b = (b * b) % mod;
  }
  return result;
}

function modInv(a: number, m: number): number {
  for (let d = 1; d < m; d++) {
    if ((a * d) % m === 1) return d;
  }
  return -1;
}

function dijkstra(nodes: string[], edges: Array<[string, string, number]>, start: string, end: string): { dist: number; path: string[] } {
  const adj: Record<string, Array<{ to: string; w: number }>> = {};
  for (const n of nodes) adj[n] = [];
  for (const [u, v, w] of edges) {
    adj[u].push({ to: v, w });
    adj[v].push({ to: u, w });
  }
  const dist: Record<string, number> = {};
  const prev: Record<string, string | null> = {};
  const visited = new Set<string>();
  for (const n of nodes) {
    dist[n] = Infinity;
    prev[n] = null;
  }
  dist[start] = 0;

  while (visited.size < nodes.length) {
    let u: string | null = null;
    for (const n of nodes) {
      if (!visited.has(n) && (u === null || dist[n] < dist[u])) u = n;
    }
    if (!u || dist[u] === Infinity) break;
    visited.add(u);
    for (const e of adj[u]) {
      const nd = dist[u] + e.w;
      if (nd < dist[e.to]) {
        dist[e.to] = nd;
        prev[e.to] = u;
      }
    }
  }
  const path: string[] = [];
  let cur: string | null = end;
  while (cur) {
    path.unshift(cur);
    cur = prev[cur];
  }
  return { dist: dist[end], path };
}

const fmtNum = (n: number): string => n.toLocaleString('en-US');

export const POOL_A2: MonsterTemplate[] = [
  // =========================================================================
  // SECTION A2.1 — Network Fundamentals (20 templates: 4/4/4/4/4)
  // HL: A2.1.5 | SL: A2.1.1–A2.1.4
  // =========================================================================

  // --- EASY (4) ---
  q('a2-1-01', 'A2.1', 'A2.1.1', 'SL', 'easy', 1, ['networks', 'types'], (rng) => {
    const item = pick(rng, [
      {
        desc: 'a wireless earpiece paired over Bluetooth to a smartphone within 10 metres',
        right: 'PAN (Personal Area Network)',
        wrong: ['LAN (Local Area Network)', 'MAN (Metropolitan Area Network)', 'WAN (Wide Area Network)'],
      },
      {
        desc: 'the wired Ethernet computers and printers inside a single school building owned by that school',
        right: 'LAN (Local Area Network)',
        wrong: ['PAN (Personal Area Network)', 'WAN (Wide Area Network)', 'SAN (Storage Area Network)'],
      },
      {
        desc: 'an international bank connecting offices across London, Tokyo, and New York via leased fibre links',
        right: 'WAN (Wide Area Network)',
        wrong: ['PAN (Personal Area Network)', 'WLAN (Wireless LAN)', 'LAN (Local Area Network)'],
      },
      {
        desc: 'an encrypted tunnel allowing a remote employee to access an internal company LAN safely over the public internet',
        right: 'VPN (Virtual Private Network)',
        wrong: ['PAN (Personal Area Network)', 'Hub network', 'MAN (Metropolitan Area Network)'],
      },
    ]);
    return mcq(
      rng,
      `<p>Which network type best describes ${item.desc}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`<strong>${item.right}</strong> matches the geographic scope and ownership described.`],
    );
  }),

  q('a2-1-02', 'A2.1', 'A2.1.2', 'SL', 'easy', 1, ['infrastructure', 'edge', 'cloud'], (rng) => {
    const item = pick(rng, [
      {
        q: 'What is a key benefit of <strong>edge computing</strong> compared with sending every sensor reading to a distant cloud data centre?',
        right: 'Lower latency and continued local operation even when the internet link drops',
        wrong: [
          'Infinite storage capacity inside every lightbulb sensor',
          'Complete elimination of all local power requirements',
          'Automatic replacement of Wi-Fi with coaxial cable',
        ],
      },
      {
        q: 'What is a primary limitation of relying purely on <strong>cloud infrastructure</strong> for real-time industrial control?',
        right: 'Dependence on external internet connectivity, round-trip latency, and third-party availability',
        wrong: [
          'Cloud servers cannot run TCP/IP protocols',
          'Data centres cannot store more than 1 TB of data',
          'Cloud infrastructure requires every laptop to own a static IPv4 address',
        ],
      },
    ]);
    return mcq(rng, `<p>${item.q}</p>`, item.right, item.wrong as [string, string, string], [
      'Edge keeps latency-critical processing close to the source; cloud excels at elastic scale and centralized storage.',
    ]);
  }),

  q('a2-1-03', 'A2.1', 'A2.1.3', 'SL', 'easy', 1, ['hardware', 'switch', 'router'], (rng) => {
    const item = pick(rng, [
      {
        desc: 'connects different IP networks/subnets together and forwards packets using IP addresses and a routing table',
        right: 'Router',
        wrong: ['Hub', 'Layer 2 switch', 'Repeater'],
      },
      {
        desc: 'forwards Ethernet frames inside a single LAN selectively to the correct port using MAC addresses',
        right: 'Switch',
        wrong: ['Router', 'Modem', 'DNS server'],
      },
      {
        desc: 'connects wireless client devices via radio waves to a wired Ethernet LAN',
        right: 'Wireless Access Point (WAP)',
        wrong: ['Modem', 'Proxy server', 'Hardware firewall only'],
      },
      {
        desc: 'converts digital Ethernet signals into carrier signals suitable for an ISP line (DSL, cable, or fibre ONT)',
        right: 'Modem',
        wrong: ['Switch', 'Hub', 'Repeater'],
      },
    ]);
    return mcq(
      rng,
      `<p>Which networking device ${item.desc}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`A <strong>${item.right}</strong> performs this core function.`],
    );
  }),

  q('a2-1-04', 'A2.1', 'A2.1.4', 'SL', 'easy', 1, ['protocols', 'ports'], (rng) => {
    const item = pick(rng, [
      { desc: 'automatically assigning IP addresses, subnet masks, and default gateways to newly joined devices', right: 'DHCP', wrong: ['DNS', 'SMTP', 'HTTP'] },
      { desc: 'translating human-readable domain names into IP addresses', right: 'DNS', wrong: ['DHCP', 'IMAP', 'SFTP'] },
      { desc: 'sending outgoing emails from a mail client to a mail server (and between mail servers)', right: 'SMTP', wrong: ['IMAP', 'DNS', 'DHCP'] },
      { desc: 'encrypted web browsing using TLS over TCP port 443', right: 'HTTPS', wrong: ['HTTP', 'FTP', 'Telnet'] },
      { desc: 'encrypted remote command-line login replacing insecure Telnet', right: 'SSH', wrong: ['SNMP', 'DHCP', 'SMTP'] },
    ]);
    return mcq(
      rng,
      `<p>Which protocol is responsible for ${item.desc}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`<strong>${item.right}</strong> is the standard protocol for this task.`],
    );
  }),

  // --- MEDIUM (4) ---
  q('a2-1-05', 'A2.1', 'A2.1.4', 'SL', 'medium', 1, ['tcp', 'udp'], (rng) => {
    const item = pick(rng, [
      {
        app: 'a live voice-over-IP (VoIP) phone call where a 20 ms late packet is useless',
        right: 'UDP — low overhead and no retransmission stalls',
        wrong: [
          'TCP — guarantees every syllable arrives even if delayed by 3 seconds',
          'SMTP — stores audio for later inbox delivery',
          'ARP — resolves MAC addresses continuously for audio frames',
        ],
      },
      {
        app: 'downloading an executable software update where a single flipped bit corrupts the program',
        right: 'TCP — reliable, ordered delivery with retransmission and checksum verification',
        wrong: [
          'UDP — fastest because dropped chunks are ignored silently',
          'DNS — splits binary files into domain labels',
          'DHCP — transfers software updates via broadcast leases',
        ],
      },
    ]);
    return mcq(
      rng,
      `<p>Which transport protocol is the best fit for ${item.app}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      ['TCP prioritizes reliability and ordering; UDP prioritizes low latency and minimal header overhead.'],
    );
  }),

  q('a2-1-06', 'A2.1', 'A2.1.5', 'HL', 'medium', 1, ['tcpip', 'layers'], (rng) => {
    const item = pick(rng, [
      { term: 'HTTP, SMTP, DNS, TLS', layer: 'Application layer', wrong: ['Transport layer', 'Internet layer', 'Network Access (Link) layer'] },
      { term: 'TCP segments and UDP datagrams (port numbers)', layer: 'Transport layer', wrong: ['Application layer', 'Internet layer', 'Network Access (Link) layer'] },
      { term: 'IP packets, logical addressing, and routing', layer: 'Internet layer', wrong: ['Application layer', 'Transport layer', 'Network Access (Link) layer'] },
      { term: 'Ethernet frames, MAC addresses, and Wi-Fi signals', layer: 'Network Access (Link) layer', wrong: ['Application layer', 'Transport layer', 'Internet layer'] },
    ]);
    return mcq(
      rng,
      `<p>To which layer of the 4-layer <strong>TCP/IP model</strong> do <strong>${item.term}</strong> belong?</p>`,
      item.layer,
      item.wrong as [string, string, string],
      [`<strong>${item.layer}</strong> encapsulates and processes ${item.term}.`],
    );
  }),

  q('a2-1-07', 'A2.1', 'A2.1.3', 'SL', 'medium', 1, ['switch', 'hub', 'mac'], (rng) => {
    return mcq(
      rng,
      `<p>Why does replacing an Ethernet <strong>hub</strong> with a <strong>switch</strong> dramatically improve LAN performance and security?</p>`,
      'A switch learns MAC addresses per port and sends each frame only to its intended destination port, creating separate collision domains',
      [
        'A switch encrypts all traffic using 2048-bit RSA automatically',
        'A switch removes IP addresses from every packet inside the building',
        'A switch broadcasts every frame to all ports at double voltage',
      ],
      ['Hubs repeat every signal to every port (single collision domain, easy eavesdropping). Switches forward selectively via a MAC table.'],
    );
  }),

  q('a2-1-08', 'A2.1', 'A2.1.1', 'SL', 'medium', 2, ['bandwidth', 'transfer-time'], (rng) => {
    const sizeMB = pick(rng, [25, 50, 75, 100, 125, 250]);
    const rateMbps = pick(rng, [10, 20, 25, 50, 100]);
    const bits = sizeMB * 8;
    const secs = bits / rateMbps;
    return {
      kind: 'short',
      prompt: `<p>Assuming decimal units (1 MB = 1,000,000 bytes, 1 Mbps = 1,000,000 bits/s) and zero protocol overhead, how many <strong>seconds</strong> does it take to transfer a <strong>${sizeMB} MB</strong> file over a <strong>${rateMbps} Mbps</strong> connection?</p>`,
      placeholder: `e.g. ${secs}`,
      unitLabel: 's',
      accepted: [String(secs), secs.toFixed(1)],
      numeric: { value: secs, tolerance: 0.05 },
      markscheme: [
        `Convert bytes to bits: ${sizeMB} MB × 8 = ${bits} Mb.`,
        `Time = ${bits} Mb / ${rateMbps} Mbps = <strong>${secs} s</strong>.`,
      ],
    };
  }),

  // --- HARD (4) ---
  q('a2-1-09', 'A2.1', 'A2.1.5', 'HL', 'hard', 2, ['encapsulation', 'overhead'], (rng) => {
    const payload = pick(rng, [100, 200, 400, 500, 1000, 1460]);
    const tcpHdr = 20;
    const ipHdr = 20;
    const ethHdr = 14;
    const ethFcs = 4;
    const totalHdr = tcpHdr + ipHdr + ethHdr + ethFcs;
    const totalFrame = payload + totalHdr;
    const askPct = rng() < 0.5;
    if (askPct) {
      const pct = Math.round((totalHdr / totalFrame) * 1000) / 10;
      return {
        kind: 'short',
        prompt: `<p>An application sends a <strong>${payload}-byte</strong> payload encapsulated inside a 20-byte TCP header, a 20-byte IPv4 header, a 14-byte Ethernet header, and a 4-byte Ethernet FCS trailer. What <strong>percentage (%)</strong> of the total transmitted frame is header/trailer overhead? (Round to 1 decimal place.)</p>`,
        placeholder: `e.g. ${pct}`,
        unitLabel: '%',
        accepted: [String(pct), `${pct}%`],
        numeric: { value: pct, tolerance: 0.1 },
        markscheme: [
          `Total overhead = 20 + 20 + 14 + 4 = ${totalHdr} B.`,
          `Total frame = ${payload} + ${totalHdr} = ${totalFrame} B.`,
          `Overhead % = (${totalHdr} / ${totalFrame}) × 100 = <strong>${pct}%</strong>.`,
        ],
      };
    }
    return {
      kind: 'short',
      prompt: `<p>An application sends a <strong>${payload}-byte</strong> payload encapsulated inside a 20-byte TCP header, a 20-byte IPv4 header, a 14-byte Ethernet header, and a 4-byte Ethernet FCS trailer. What is the <strong>total frame size in bytes</strong> placed on the wire?</p>`,
      placeholder: 'total bytes',
      unitLabel: 'bytes',
      accepted: [String(totalFrame)],
      numeric: { value: totalFrame, tolerance: 0 },
      markscheme: [`${payload} + 20 (TCP) + 20 (IP) + 14 (Eth hdr) + 4 (FCS) = <strong>${totalFrame} bytes</strong>.`],
    };
  }),

  q('a2-1-10', 'A2.1', 'A2.1.4', 'SL', 'hard', 2, ['packets', 'mtu'], (rng) => {
    const fileKB = pick(rng, [12, 18, 25, 30, 45]);
    const fileBytes = fileKB * 1000;
    const maxPayload = pick(rng, [1000, 1200, 1400, 1460]);
    const hdr = pick(rng, [40, 58, 60]);
    const packets = Math.ceil(fileBytes / maxPayload);
    const totalBytes = fileBytes + packets * hdr;
    return {
      kind: 'short',
      prompt: `<p>A <strong>${fmtNum(fileBytes)}-byte</strong> file is split into packets carrying at most <strong>${maxPayload} bytes</strong> of payload each. Every packet adds a <strong>${hdr}-byte</strong> header. Calculate the <strong>total bytes transmitted</strong> (payload + all headers).</p>`,
      placeholder: 'total bytes',
      unitLabel: 'bytes',
      accepted: [String(totalBytes), fmtNum(totalBytes)],
      numeric: { value: totalBytes, tolerance: 0 },
      markscheme: [
        `Packets needed = ceil(${fmtNum(fileBytes)} / ${maxPayload}) = ${packets} packets.`,
        `Total header bytes = ${packets} × ${hdr} = ${fmtNum(packets * hdr)} B.`,
        `Total transmitted = ${fmtNum(fileBytes)} + ${fmtNum(packets * hdr)} = <strong>${fmtNum(totalBytes)} bytes</strong>.`,
      ],
    };
  }),

  q('a2-1-11', 'A2.1', 'A2.1.5', 'HL', 'hard', 4, ['encapsulation', 'tcpip'], (rng) => {
    const appProto = pick(rng, ['HTTPS GET request', 'SMTP email message', 'DNS query']);
    return {
      kind: 'structured',
      prompt: `<p>Trace how an <strong>${appProto}</strong> is <strong>encapsulated</strong> as it moves down all four layers of the TCP/IP model on the sending host, naming the header/addresses added and the Protocol Data Unit (PDU) at each layer. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Application layer: creates the raw message/data payload.',
          keywords: ['application', 'data', 'message', 'payload'],
        },
        {
          point: 'Transport layer: wraps into TCP segment / UDP datagram adding source & destination port numbers (and seq/checksum).',
          keywords: ['transport', 'segment', 'datagram', 'port', 'tcp', 'udp'],
        },
        {
          point: 'Internet layer: wraps into IP packet adding source & destination IP addresses (and TTL).',
          keywords: ['internet', 'packet', 'ip address', 'source ip', 'destination ip', 'ttl'],
        },
        {
          point: 'Network Access (Link) layer: wraps into Ethernet/Wi-Fi frame adding source & destination MAC addresses + trailer/FCS for transmission as bits.',
          keywords: ['link', 'network access', 'frame', 'mac', 'fcs', 'trailer', 'ethernet', 'bit'],
        },
      ],
    };
  }),

  q('a2-1-12', 'A2.1', 'A2.1.2', 'SL', 'hard', 4, ['edge', 'cloud', 'evaluation'], (rng) => {
    const sys = pick(rng, ['smart city emergency traffic lights', 'autonomous warehouse robots', 'hospital bedside patient monitors']);
    return {
      kind: 'structured',
      prompt: `<p>Evaluate whether <strong>${sys}</strong> should process sensor data primarily at the <strong>edge</strong> or in the <strong>cloud</strong>. Address latency, offline resilience, bandwidth/privacy, and hardware maintenance. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Latency: edge gives millisecond local decisions without WAN round-trip delay.',
          keywords: ['latency', 'millisecond', 'real-time', 'delay', 'round-trip', 'fast'],
        },
        {
          point: 'Resilience: edge continues operating safely if internet connectivity fails.',
          keywords: ['offline', 'outage', 'disconnect', 'internet fail', 'resilien', 'reliab'],
        },
        {
          point: 'Bandwidth/privacy: sending only summaries reduces WAN bandwidth and keeps sensitive raw data local.',
          keywords: ['bandwidth', 'privacy', 'local', 'summar', 'sensitive', 'traffic'],
        },
        {
          point: 'Trade-off / hybrid note: edge devices are harder to patch/update and have limited compute vs cloud analytics.',
          keywords: ['hybrid', 'update', 'patch', 'maint', 'limited', 'cost', 'analytics', 'central'],
        },
      ],
    };
  }),

  // --- BRUTAL (4) ---
  q('a2-1-13', 'A2.1', 'A2.1.4', 'SL', 'brutal', 3, ['throughput', 'overhead'], (rng) => {
    const linkMbps = pick(rng, [100, 200, 500, 1000]);
    const payload = pick(rng, [1460, 1400, 1200]);
    const overhead = pick(rng, [40, 58, 60, 100]);
    const eff = Math.round(((payload / (payload + overhead)) * linkMbps) * 10) / 10;
    return {
      kind: 'short',
      prompt: `<p>A <strong>${linkMbps} Mbps</strong> Ethernet link carries packets consisting of <strong>${payload} bytes</strong> of useful application payload plus <strong>${overhead} bytes</strong> of combined protocol headers/trailers. Calculate the <strong>effective application goodput (Mbps)</strong> to 1 decimal place (assuming 100% link utilization and no packet loss).</p>`,
      placeholder: `e.g. ${eff}`,
      unitLabel: 'Mbps',
      accepted: [String(eff), eff.toFixed(1)],
      numeric: { value: eff, tolerance: 0.2 },
      markscheme: [
        `Efficiency ratio = ${payload} / (${payload} + ${overhead}) = ${(payload / (payload + overhead)).toFixed(4)}.`,
        `Effective goodput = ${(payload / (payload + overhead)).toFixed(4)} × ${linkMbps} = <strong>${eff} Mbps</strong>.`,
      ],
    };
  }),

  q('a2-1-14', 'A2.1', 'A2.1.5', 'HL', 'brutal', 2, ['tcp', 'sequence', 'ack'], (rng) => {
    const isn = randInt(rng, 1000, 8000);
    const segCount = pick(rng, [3, 4, 5]);
    const segSize = pick(rng, [500, 1000, 1200, 1460]);
    const ack = isn + segCount * segSize;
    return {
      kind: 'short',
      prompt: `<p>After the TCP handshake, a client starts sending data with initial byte sequence number <code>SEQ = ${isn}</code>. It sends <strong>${segCount} consecutive segments</strong>, each carrying exactly <strong>${segSize} bytes</strong> of payload. Assuming all arrive intact, what <strong>ACK number</strong> should the server return to confirm receipt and request the next byte?</p>`,
      placeholder: 'ACK number',
      accepted: [String(ack), fmtNum(ack)],
      numeric: { value: ack, tolerance: 0 },
      markscheme: [
        `Total payload bytes received = ${segCount} × ${segSize} = ${segCount * segSize}.`,
        `Cumulative TCP ACK = next expected byte = ${isn} + ${segCount * segSize} = <strong>${ack}</strong>.`,
      ],
    };
  }),

  q('a2-1-15', 'A2.1', 'A2.1.4', 'SL', 'brutal', 2, ['tcp', 'handshake'], (rng) => {
    return mcq(
      rng,
      `<p>Which sequence of control flags completes a <strong>TCP three-way handshake</strong> to open a connection?</p>`,
      'Client sends SYN → Server replies SYN-ACK → Client sends ACK',
      [
        'Client sends ACK → Server replies FIN → Client sends SYN',
        'Client sends SYN → Server replies RST → Client sends SYN-ACK',
        'Client sends GET → Server replies HTTP 200 → Client sends SYN',
      ],
      ['TCP synchronizes initial sequence numbers in both directions using SYN, SYN-ACK, ACK before transferring data.'],
    );
  }),

  q('a2-1-16', 'A2.1', 'A2.1.3', 'SL', 'brutal', 2, ['router', 'mac', 'ip'], (rng) => {
    return mcq(
      rng,
      `<p>When an IP packet (without NAT) travels from Host A on LAN 1, through a <strong>router</strong>, to Host B on LAN 2, which header fields are <strong>rewritten</strong> by the router?</p>`,
      'Source and destination MAC addresses change on every hop (and IP TTL decrements); source and destination IP addresses stay unchanged',
      [
        'Source and destination IP addresses are replaced with the router’s own IPs, while MAC addresses stay identical end-to-end',
        'Both TCP port numbers and payload bytes are replaced at every switch',
        'Nothing changes in either the Ethernet frame or the IP header',
      ],
      ['MAC addresses are local to each link layer hop; IP addresses identify end hosts across the whole internet (unless NAT is active).'],
    );
  }),

  // --- NIGHTMARE (4) ---
  q('a2-1-17', 'A2.1', 'A2.1.4', 'SL', 'nightmare', 3, ['tcp', 'bdp', 'window'], (rng) => {
    const rateMbps = pick(rng, [10, 20, 40, 80, 100]);
    const rttMs = pick(rng, [40, 50, 80, 100]);
    const bytes = (rateMbps * 1_000_000 * (rttMs / 1000)) / 8;
    const kb = bytes / 1000;
    return {
      kind: 'short',
      prompt: `<p>Calculate the <strong>Bandwidth–Delay Product (BDP)</strong> — the minimum TCP window size needed to saturate a <strong>${rateMbps} Mbps</strong> link with a round-trip time (RTT) of <strong>${rttMs} ms</strong>. Give your answer in <strong>KB</strong> (decimal: 1 KB = 1,000 bytes).</p>`,
      placeholder: `e.g. ${kb}`,
      unitLabel: 'KB',
      accepted: [String(kb), fmtNum(kb)],
      numeric: { value: kb, tolerance: 0.5 },
      markscheme: [
        `BDP (bits) = (${rateMbps} × 10^6 bit/s) × (${rttMs / 1000} s) = ${fmtNum(bytes * 8)} bits.`,
        `BDP (bytes) = ${fmtNum(bytes)} B = <strong>${kb} KB</strong>.`,
      ],
    };
  }),

  q('a2-1-18', 'A2.1', 'A2.1.5', 'HL', 'nightmare', 2, ['tcpip', 'troubleshooting'], (rng) => {
    const item = pick(rng, [
      {
        log: `PING 8.8.8.8 -> Reply in 14 ms (0% loss)\nCURL https://portal.example.org -> Could not resolve host`,
        right: 'Application layer (DNS resolution failure)',
        wrong: ['Network Access layer (broken Ethernet cable)', 'Internet layer (no IP default gateway)', 'Transport layer (checksum algorithm disabled)'],
      },
      {
        log: `PING 10.2.4.18 -> Reply in 3 ms (0% loss)\nTELNET 10.2.4.18 443 -> Connection refused (TCP RST)`,
        right: 'Transport / Application layer (no service listening or port blocked on 443)',
        wrong: ['Network Access layer (bad Wi-Fi password)', 'Internet layer (subnet mask mismatch)', 'Physical layer (attenuated fibre)'],
      },
      {
        log: `ARP 192.168.10.1 -> Incomplete (no reply)\nPING 192.168.10.1 -> Destination Host Unreachable`,
        right: 'Network Access (Link) layer — local gateway unreachable on the LAN',
        wrong: ['Application layer (expired TLS certificate)', 'Transport layer (TCP window full)', 'Application layer (HTTP 404)'],
      },
    ]);
    return mcq(
      rng,
      `<p>Diagnose which TCP/IP layer is failing from the command output below:</p>${codeBlock(item.log)}`,
      item.right,
      item.wrong as [string, string, string],
      [`Comparing which tests succeeded vs failed isolates the fault to the <strong>${item.right}</strong>.`],
    );
  }),

  q('a2-1-19', 'A2.1', 'A2.1.5', 'HL', 'nightmare', 4, ['tcpip', 'layering', 'modularity'], (rng) => {
    return {
      kind: 'structured',
      prompt: `<p>Explain how the <strong>layered design of the TCP/IP model</strong> allowed Wi-Fi and 5G to replace Ethernet cables, and IPv6 to coexist with IPv4, without rewriting web browsers or email apps. Also evaluate <strong>one disadvantage</strong> of strict layering. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Defines modularity/abstraction: each layer has a well-defined job and standard interface with adjacent layers.',
          keywords: ['modular', 'abstract', 'interface', 'separate', 'independent', 'encapsulat'],
        },
        {
          point: 'Replacing lower link layer (Ethernet → Wi-Fi/5G) does not affect Transport/Application layers above.',
          keywords: ['wi-fi', 'wifi', '5g', 'ethernet', 'link', 'without changing', 'unchanged', 'swap'],
        },
        {
          point: 'Explains IPv4→IPv6 swap at Internet layer leaves HTTP/browsers intact (interoperability across vendors).',
          keywords: ['ipv6', 'ipv4', 'browser', 'http', 'interoperab', 'standard'],
        },
        {
          point: 'One disadvantage: per-layer header overhead, duplicated checks (e.g. checksums), or reduced cross-layer optimization.',
          keywords: ['overhead', 'header', 'duplicat', 'redundant', 'efficien', 'cross-layer', 'slower'],
        },
      ],
    };
  }),

  q('a2-1-20', 'A2.1', 'A2.1.4', 'SL', 'nightmare', 4, ['tcp', 'udp', 'hybrid'], (rng) => {
    const app = pick(rng, ['a competitive multiplayer first-person shooter (FPS)', 'a live esports streaming platform with text chat']);
    return {
      kind: 'structured',
      prompt: `<p>A studio is architecting networking for <strong>${app}</strong>. Explain why using <strong>both TCP and UDP</strong> (each for different data streams) is superior to choosing only one protocol. Compare ordering, retransmission, header overhead, and latency. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Assigns UDP to real-time transient state (player positions/video frames) where latency matters more than perfection.',
          keywords: ['udp', 'position', 'frame', 'video', 'real-time', 'live', 'movement'],
        },
        {
          point: 'Assigns TCP to critical reliable state (chat, login, purchases, scoreboard/match results).',
          keywords: ['tcp', 'chat', 'login', 'purchase', 'reliab', 'score', 'inventory', 'account'],
        },
        {
          point: 'Explains head-of-line blocking / retransmission delay in TCP vs lightweight 8-byte UDP header.',
          keywords: ['retransmi', 'order', 'delay', 'head-of-line', 'overhead', 'header', 'handshake'],
        },
        {
          point: 'Notes packet loss handling at application level (interpolation/skipping stale frame) for UDP.',
          keywords: ['loss', 'drop', 'stale', 'interpolat', 'skip', 'latest'],
        },
      ],
    };
  }),

  // =========================================================================
  // SECTION A2.2 — Network Architecture (20 templates: 4/4/4/4/4)
  // HL: A2.2.2 | SL: A2.2.1, A2.2.3, A2.2.4
  // =========================================================================

  // --- EASY (4) ---
  q('a2-2-01', 'A2.2', 'A2.2.1', 'SL', 'easy', 1, ['topology', 'star', 'mesh'], (rng) => {
    const item = pick(rng, [
      { desc: 'every node connects directly to a single central switch; if one host cable breaks, only that host disconnects, but if the switch fails the whole LAN drops', right: 'Star topology', wrong: ['Full mesh topology', 'Ring topology', 'Bus topology'] },
      { desc: 'every node has a direct point-to-point link to every other node, giving maximum redundancy but very high cabling cost', right: 'Full mesh topology', wrong: ['Star topology', 'Bus topology', 'Line topology'] },
      { desc: 'all devices share a single backbone cable terminated at both ends; a break in the backbone halts communication across the segment', right: 'Bus topology', wrong: ['Star topology', 'Full mesh topology', 'Tree topology'] },
    ]);
    return mcq(
      rng,
      `<p>Identify the network topology described: ${item.desc}.</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`That defines a <strong>${item.right}</strong>.`],
    );
  }),

  q('a2-2-02', 'A2.2', 'A2.2.2', 'HL', 'easy', 1, ['servers', 'dns', 'proxy'], (rng) => {
    const item = pick(rng, [
      { desc: 'sits between internal clients and the public internet, forwarding requests, caching web pages, and hiding client IPs', right: 'Forward proxy server', wrong: ['DHCP server', 'Mail relay', 'File server'] },
      { desc: 'verifies user credentials and enforces central access permissions across a company domain', right: 'Authentication server (e.g. LDAP / Active Directory)', wrong: ['DHCP server', 'Web server', 'Print spooler'] },
      { desc: 'resolves domain names like school.edu into IPv4/IPv6 addresses for clients', right: 'DNS server', wrong: ['Proxy server', 'Database server', 'FTP server'] },
    ]);
    return mcq(
      rng,
      `<p>Which specialized server ${item.desc}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`A <strong>${item.right}</strong> performs that role.`],
    );
  }),

  q('a2-2-03', 'A2.2', 'A2.2.3', 'SL', 'easy', 1, ['client-server', 'p2p'], (rng) => {
    return mcq(
      rng,
      `<p>Which feature distinguishes a <strong>peer-to-peer (P2P)</strong> network from a <strong>client–server</strong> network?</p>`,
      'Each node acts as both client and server, sharing resources directly with no central dedicated server',
      [
        'P2P networks always require fibre-optic cabling between every home',
        'P2P networks prohibit nodes from uploading data to others',
        'Client–server networks cannot use passwords or backups',
      ],
      ['In P2P, responsibilities and files are distributed among equal peers rather than centralized on a dedicated server.'],
    );
  }),

  q('a2-2-04', 'A2.2', 'A2.2.4', 'SL', 'easy', 1, ['segmentation', 'vlan'], (rng) => {
    return mcq(
      rng,
      `<p>What is the main security and performance benefit of <strong>network segmentation</strong> (e.g., placing student, staff, and guest Wi-Fi devices on separate VLANs)?</p>`,
      'It limits broadcast traffic and restricts lateral movement so a compromised device cannot directly reach sensitive servers',
      [
        'It eliminates the need for IP addresses across the entire campus',
        'It doubles the physical length limit of copper Ethernet cables',
        'It automatically converts Wi-Fi into wired fibre optics',
      ],
      ['Segmentation isolates broadcast domains and lets firewalls/ACLs enforce least-privilege crossings between zones.'],
    );
  }),

  // --- MEDIUM (4) ---
  q('a2-2-05', 'A2.2', 'A2.2.1', 'SL', 'medium', 2, ['mesh', 'links'], (rng) => {
    const n = randInt(rng, 5, 16);
    const links = (n * (n - 1)) / 2;
    return {
      kind: 'short',
      prompt: `<p>How many dedicated bidirectional links (cables) are required to build a <strong>full mesh topology</strong> connecting <strong>${n} routers</strong>?</p>`,
      placeholder: 'number of links',
      unitLabel: 'links',
      accepted: [String(links)],
      numeric: { value: links, tolerance: 0 },
      markscheme: [
        `Formula for a full mesh: n(n − 1) / 2.`,
        `= ${n} × ${n - 1} / 2 = <strong>${links} links</strong>.`,
      ],
    };
  }),

  q('a2-2-06', 'A2.2', 'A2.2.4', 'SL', 'medium', 2, ['cidr', 'subnetting', 'hosts'], (rng) => {
    const p = pick(rng, [22, 23, 24, 25, 26, 27, 28, 29]);
    const usable = Math.pow(2, 32 - p) - 2;
    return {
      kind: 'short',
      prompt: `<p>How many <strong>usable host IPv4 addresses</strong> are available inside a <code>/${p}</code> CIDR subnet (excluding the network address and broadcast address)?</p>`,
      placeholder: 'usable hosts',
      unitLabel: 'hosts',
      accepted: [String(usable), fmtNum(usable)],
      numeric: { value: usable, tolerance: 0 },
      markscheme: [
        `Host bits = 32 − ${p} = ${32 - p}.`,
        `Total addresses = 2^${32 - p} = ${fmtNum(usable + 2)}.`,
        `Usable hosts = ${fmtNum(usable + 2)} − 2 = <strong>${fmtNum(usable)}</strong>.`,
      ],
    };
  }),

  q('a2-2-07', 'A2.2', 'A2.2.3', 'SL', 'medium', 1, ['client-server', 'p2p'], (rng) => {
    const item = pick(rng, [
      { s: 'a university exam grading portal needing strict access control, central backups, and an authoritative database', right: 'Client–server', wrong: ['Pure P2P', 'Ad-hoc Bluetooth PAN', 'Unauthenticated bus'] },
      { s: 'distributing a 4 GB open-source Linux ISO worldwide so download bandwidth scales automatically as more users join', right: 'Peer-to-peer (BitTorrent/P2P)', wrong: ['Single-server FTP', 'Static ring topology', 'Star hub LAN'] },
    ]);
    return mcq(
      rng,
      `<p>Which architecture is most appropriate for ${item.s}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`<strong>${item.right}</strong> best matches the authority, security, and scaling requirements.`],
    );
  }),

  q('a2-2-08', 'A2.2', 'A2.2.2', 'HL', 'medium', 1, ['dhcp', 'dora', 'dns'], (rng) => {
    return mcq(
      rng,
      `<p>In what order do the four <strong>DHCP</strong> messages occur when a client obtains a new IPv4 lease?</p>`,
      'Discover → Offer → Request → Acknowledge (DORA)',
      [
        'Offer → Discover → Acknowledge → Request',
        'Request → Offer → Discover → Acknowledge',
        'Discover → Request → Offer → Acknowledge',
      ],
      ['DORA: client broadcasts Discover, servers reply Offer, client broadcasts Request, chosen server sends Acknowledge.'],
    );
  }),

  // --- HARD (4) ---
  q('a2-2-09', 'A2.2', 'A2.2.4', 'SL', 'hard', 2, ['cidr', 'network-address', 'broadcast'], (rng) => {
    const p = pick(rng, [25, 26, 27, 28, 22, 23]);
    const ipBase = p >= 24 ? ipToInt(192, 168, randInt(rng, 1, 50), randInt(rng, 5, 240)) : ipToInt(10, randInt(rng, 1, 40), randInt(rng, 1, 200), randInt(rng, 10, 200));
    const mask = prefixMask(p);
    const net = (ipBase & mask) >>> 0;
    const bcast = (net | (~mask >>> 0)) >>> 0;
    const askBcast = rng() < 0.5;
    const target = askBcast ? intToIp(bcast) : intToIp(net);
    return {
      kind: 'short',
      prompt: `<p>Given the IPv4 host address <code>${intToIp(ipBase)}/${p}</code>, state the <strong>${askBcast ? 'broadcast address' : 'network address'}</strong> of its subnet in dotted-decimal notation.</p>`,
      placeholder: 'e.g. 192.168.10.0',
      accepted: [target],
      markscheme: [
        `Subnet mask for /${p} is <code>${intToIp(mask)}</code>.`,
        `Network address (host AND mask) = <code>${intToIp(net)}</code>.`,
        `Broadcast address (set all host bits to 1) = <code>${intToIp(bcast)}</code>.`,
        `Answer: <strong>${target}</strong>.`,
      ],
    };
  }),

  q('a2-2-10', 'A2.2', 'A2.2.1', 'SL', 'hard', 2, ['mesh', 'star', 'cabling'], (rng) => {
    const n = randInt(rng, 6, 14);
    const existing = pick(rng, ['star', 'ring']);
    const curLinks = existing === 'star' ? n - 1 : n;
    const meshLinks = (n * (n - 1)) / 2;
    const add = meshLinks - curLinks;
    return {
      kind: 'short',
      prompt: `<p>An organization currently links <strong>${n} sites</strong> in a <strong>${existing} topology</strong> (${curLinks} existing links). How many <strong>additional</strong> point-to-point links must be installed to upgrade it to a <strong>full mesh</strong>?</p>`,
      placeholder: 'extra links',
      unitLabel: 'links',
      accepted: [String(add)],
      numeric: { value: add, tolerance: 0 },
      markscheme: [
        `Full mesh links = ${n}(${n - 1})/2 = ${meshLinks}.`,
        `Existing ${existing} links = ${curLinks}.`,
        `Additional links = ${meshLinks} − ${curLinks} = <strong>${add}</strong>.`,
      ],
    };
  }),

  q('a2-2-11', 'A2.2', 'A2.2.3', 'SL', 'hard', 4, ['client-server', 'p2p', 'evaluation'], (rng) => {
    const org = pick(rng, ['a regional hospital network', 'a distributed file-sync app used by remote journalists', 'a small architecture studio of 12 designers']);
    return {
      kind: 'structured',
      prompt: `<p>Compare <strong>client–server</strong> and <strong>peer-to-peer (P2P)</strong> network architectures for <strong>${org}</strong> across cost, security/administration, single point of failure, and scalability. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Cost: P2P avoids expensive dedicated server hardware; client–server has higher upfront/admin cost.',
          keywords: ['cost', 'expensive', 'cheap', 'dedicated server', 'hardware'],
        },
        {
          point: 'Security/administration: client–server centralizes auth, updates, and backups; P2P is harder to police.',
          keywords: ['security', 'backup', 'central', 'auth', 'permission', 'admin', 'update'],
        },
        {
          point: 'Single point of failure (SPOF): server outage halts client–server; P2P remains resilient when peers leave.',
          keywords: ['single point', 'spof', 'outage', 'fail', 'down', 'resilien', 'decentral'],
        },
        {
          point: 'Scalability: P2P scales upload bandwidth organically with peers; client–server bottlenecks at the server unless scaled.',
          keywords: ['scal', 'bottleneck', 'bandwidth', 'load', 'concurrent', 'grow'],
        },
      ],
    };
  }),

  q('a2-2-12', 'A2.2', 'A2.2.4', 'SL', 'hard', 4, ['segmentation', 'vlan', 'design'], (rng) => {
    const venue = pick(rng, ['a large international school', 'a modern hospital', 'a multi-tenant office building']);
    return {
      kind: 'structured',
      prompt: `<p>Design a <strong>network segmentation plan (VLANs/subnets)</strong> for <strong>${venue}</strong>. Specify at least three separate segments, explain how inter-segment traffic is controlled, and describe both a security and a performance benefit. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Names at least 3 distinct logical segments/VLANs suited to the venue (e.g. Guest, Staff/Admin, Servers/IoT/Medical).',
          keywords: ['guest', 'staff', 'admin', 'iot', 'server', 'vlan', 'student', 'medical', 'device', 'dmz'],
        },
        {
          point: 'Explains traffic between segments passes through a router/Layer-3 switch with firewall/ACL rules.',
          keywords: ['acl', 'firewall', 'router', 'layer 3', 'filter', 'rule', 'policy', 'restrict'],
        },
        {
          point: 'Security benefit: reduces blast radius / stops lateral movement from untrusted guests or IoT devices.',
          keywords: ['lateral', 'blast', 'isolat', 'compromis', 'contain', 'security', 'untrusted'],
        },
        {
          point: 'Performance benefit: smaller broadcast domains reduce ARP/broadcast congestion.',
          keywords: ['broadcast', 'congestion', 'domain', 'bandwidth', 'traffic', 'performance'],
        },
      ],
    };
  }),

  // --- BRUTAL (4) ---
  q('a2-2-13', 'A2.2', 'A2.2.4', 'SL', 'brutal', 3, ['cidr', 'prefix', 'design'], (rng) => {
    const hostsNeeded = pick(rng, [18, 30, 45, 70, 120, 180, 260, 420, 600]);
    let hostBits = 1;
    while (Math.pow(2, hostBits) - 2 < hostsNeeded) hostBits++;
    const prefix = 32 - hostBits;
    const usable = Math.pow(2, hostBits) - 2;
    return {
      kind: 'short',
      prompt: `<p>A department needs a single contiguous IPv4 subnet supporting at least <strong>${hostsNeeded} usable host addresses</strong> with minimal wasted space. What <strong>CIDR prefix length</strong> (e.g. <code>/26</code>) should be allocated?</p>`,
      placeholder: 'e.g. 26 or /26',
      accepted: [`/${prefix}`, String(prefix)],
      numeric: { value: prefix, tolerance: 0 },
      markscheme: [
        `Need 2^h − 2 ≥ ${hostsNeeded}.`,
        `Smallest h is ${hostBits} (gives 2^${hostBits} − 2 = ${usable} usable hosts; h−1 gives only ${Math.pow(2, hostBits - 1) - 2}).`,
        `Prefix = 32 − ${hostBits} = <strong>/${prefix}</strong>.`,
      ],
    };
  }),

  q('a2-2-14', 'A2.2', 'A2.2.4', 'SL', 'brutal', 2, ['cidr', 'subnet-match'], (rng) => {
    const p = pick(rng, [25, 26, 27]);
    const third = randInt(rng, 10, 90);
    const block = Math.pow(2, 32 - p);
    const netBase = Math.floor(randInt(rng, 0, 255) / block) * block;
    const same = rng() < 0.5;
    const h1 = netBase + randInt(rng, 1, block - 2);
    let h2 = same ? netBase + randInt(rng, 1, block - 2) : (netBase + block + 1) % 256;
    while (same && h2 === h1) h2 = netBase + randInt(rng, 1, block - 2);
    const ip1 = `192.168.${third}.${h1}`;
    const ip2 = `192.168.${third}.${h2}`;
    const maskStr = intToIp(prefixMask(p));
    const net1 = intToIp((ipToInt(192, 168, third, h1) & prefixMask(p)) >>> 0);
    const net2 = intToIp((ipToInt(192, 168, third, h2) & prefixMask(p)) >>> 0);
    const actualSame = net1 === net2;
    const cfg = `Host A: ${ip1}/${p}\nHost B: ${ip2}/${p}\nMask  : ${maskStr}`;
    return mcq(
      rng,
      `<p>Can Host A and Host B communicate <strong>directly at Layer 2</strong> without passing through a router?</p>${codeBlock(cfg)}`,
      actualSame ? `Yes — both share network ${net1}/${p}` : `No — A is on ${net1}/${p} while B is on ${net2}/${p}`,
      actualSame
        ? [
            `No — Host A and Host B are always separated because /${p} blocks local ARP`,
            `No — they differ in their fourth octet so a router is required`,
            `Cannot be determined without knowing their MAC addresses`,
          ]
        : [
            `Yes — both begin with 192.168.${third}, so they share the same subnet`,
            `Yes — any two hosts with the same mask are always on the same subnet`,
            `Cannot be determined without a DNS server`,
          ],
      [`Block size = ${block}. Host A → ${net1}, Host B → ${net2}.`],
    );
  }),

  q('a2-2-15', 'A2.2', 'A2.2.2', 'HL', 'brutal', 2, ['reverse-proxy', 'cdn', 'load-balancer'], (rng) => {
    return mcq(
      rng,
      `<p>How does a <strong>reverse proxy</strong> placed in front of a pool of web servers differ from a <strong>forward proxy</strong> inside a school LAN?</p>`,
      'A reverse proxy acts on behalf of the servers (TLS termination, load balancing, WAF, hiding origin IPs); a forward proxy acts on behalf of clients',
      [
        'A reverse proxy only encrypts outbound student emails; a forward proxy hosts DNS root zones',
        'A forward proxy balances traffic across cloud backend replicas; a reverse proxy assigns DHCP leases',
        'They are identical terms for a Layer 2 Ethernet repeater',
      ],
      ['Forward proxies represent clients going out to the internet; reverse proxies front backend servers handling incoming requests.'],
    );
  }),

  q('a2-2-16', 'A2.2', 'A2.2.1', 'SL', 'brutal', 2, ['mesh', 'redundancy'], (rng) => {
    const n = randInt(rng, 5, 10);
    return mcq(
      rng,
      `<p>In a <strong>full mesh</strong> of <strong>${n} core routers</strong>, each router has <code>${n - 1}</code> direct links. What is the minimum number of link cuts required to completely disconnect a single router from the rest of the mesh?</p>`,
      String(n - 1),
      ['1', '2', String((n * (n - 1)) / 2)],
      [`Every node in a full mesh has degree n − 1 = ${n - 1}; all ${n - 1} incident links must fail to isolate it.`],
    );
  }),

  // --- NIGHTMARE (4) ---
  q('a2-2-17', 'A2.2', 'A2.2.4', 'SL', 'nightmare', 3, ['vlsm', 'subnetting'], (rng) => {
    const basePrefix = pick(rng, [22, 24]);
    const borrow = pick(rng, [2, 3]);
    const newPrefix = basePrefix + borrow;
    const subCount = Math.pow(2, borrow);
    const blockHosts = Math.pow(2, 32 - newPrefix);
    const usable = blockHosts - 2;
    const k = randInt(rng, 1, subCount - 1);
    const baseInt = basePrefix === 24 ? ipToInt(192, 168, randInt(rng, 10, 90), 0) : ipToInt(172, 16, randInt(rng, 0, 10) * 4, 0);
    const kthNet = intToIp((baseInt + k * blockHosts) >>> 0);
    const askUsable = rng() < 0.45;
    if (askUsable) {
      return {
        kind: 'short',
        prompt: `<p>You are given the block <code>${intToIp(baseInt)}/${basePrefix}</code> and must split it into <strong>${subCount} equal subnets</strong>. How many <strong>usable host addresses</strong> will each subnet contain?</p>`,
        placeholder: 'usable hosts',
        unitLabel: 'hosts',
        accepted: [String(usable), fmtNum(usable)],
        numeric: { value: usable, tolerance: 0 },
        markscheme: [
          `Borrow ${borrow} bits (2^${borrow} = ${subCount} subnets) → new prefix = /${newPrefix}.`,
          `Usable hosts per /${newPrefix} = 2^${32 - newPrefix} − 2 = <strong>${usable}</strong>.`,
        ],
      };
    }
    return {
      kind: 'short',
      prompt: `<p>The block <code>${intToIp(baseInt)}/${basePrefix}</code> is divided into <strong>${subCount} equal subnets</strong> (0-indexed: subnet 0, 1, 2, …). State the <strong>network address</strong> of <strong>subnet #${k}</strong> (no /prefix needed).</p>`,
      placeholder: 'e.g. 192.168.10.128',
      accepted: [kthNet, `${kthNet}/${newPrefix}`],
      markscheme: [
        `New prefix = /${basePrefix} + ${borrow} = /${newPrefix}. Block size = 2^${32 - newPrefix} = ${blockHosts} addresses.`,
        `Subnet #${k} starts at base + ${k} × ${blockHosts} = <strong>${kthNet}</strong>.`,
      ],
    };
  }),

  q('a2-2-18', 'A2.2', 'A2.2.4', 'SL', 'nightmare', 2, ['subnet', 'debugging'], (rng) => {
    const cfg = `Router eth0 (VLAN 10): 10.10.0.1/25   (usable .1 – .126)\nRouter eth1 (VLAN 20): 10.10.0.129/25 (usable .129 – .254)\nHost X (VLAN 10)     : 10.10.0.127/25, GW 10.10.0.1`;
    return mcq(
      rng,
      `<p>A technician reports Host X cannot connect to the network. Identify the exact configuration bug below:</p>${codeBlock(cfg)}`,
      'Host X was assigned 10.10.0.127, which is the broadcast address of 10.10.0.0/25 and cannot be used by a host',
      [
        'VLAN 10 and VLAN 20 overlap on 10.10.0.129',
        'A /25 prefix can only hold 62 usable addresses',
        'The router gateway 10.10.0.1 must always end in .254',
      ],
      ['In 10.10.0.0/25, .0 is network ID, .1–.126 are usable hosts, and .127 is broadcast.'],
    );
  }),

  q('a2-2-19', 'A2.2', 'A2.2.2', 'HL', 'nightmare', 4, ['servers', 'dns', 'dhcp', 'proxy'], (rng) => {
    return {
      kind: 'structured',
      prompt: `<p>A new laptop plugs into a corporate Ethernet wall jack and opens <code>https://intranet.corp</code>. Explain how the <strong>DHCP server</strong>, <strong>DNS server</strong>, <strong>authentication server</strong>, and <strong>reverse proxy</strong> cooperate in sequence — and describe the exact failure mode if the <strong>DNS server</strong> goes offline. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'DHCP assigns IP address, subnet mask, default gateway, and DNS server address.',
          keywords: ['dhcp', 'ip address', 'gateway', 'lease', 'subnet'],
        },
        {
          point: 'DNS resolves intranet.corp into the reverse proxy’s IP address.',
          keywords: ['dns', 'resolve', 'domain', 'ip'],
        },
        {
          point: 'Reverse proxy terminates TLS and forwards to backend; auth server verifies identity/session token.',
          keywords: ['reverse proxy', 'tls', 'load', 'forward', 'auth', 'credential', 'login', 'ldap', 'sso'],
        },
        {
          point: 'Failure mode: users cannot resolve names (URL fails), though direct IP connections or cached DNS records still work briefly.',
          keywords: ['fail', 'cache', 'ttl', 'direct ip', 'resolve', 'unreachable'],
        },
      ],
    };
  }),

  q('a2-2-20', 'A2.2', 'A2.2.1', 'SL', 'nightmare', 4, ['topology', 'hybrid', 'design'], (rng) => {
    const sites = pick(rng, [8, 10, 12]);
    const fullLinks = (sites * (sites - 1)) / 2;
    return {
      kind: 'structured',
      prompt: `<p>A campus must interconnect <strong>${sites} hospital buildings</strong> where network downtime could endanger patients. A pure star leaves a single-point-of-failure core; a pure full mesh requires <strong>${fullLinks} links</strong>. Propose and evaluate a <strong>partial-mesh / hybrid core-access topology</strong> balancing redundancy, cabling cost <code>O(n²)</code>, blast radius, and maintenance. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Proposes redundant core (dual/tri core routers linked in mesh) with buildings dual-homed via star links.',
          keywords: ['partial mesh', 'hybrid', 'dual', 'redundant core', 'two core', 'two link', 'backup link'],
        },
        {
          point: 'Explains eliminating SPOF: any single link or core switch failure fails over automatically.',
          keywords: ['single point', 'failover', 'redundan', 'outage', 'survive', 'continue'],
        },
        {
          point: `Compares link count/cost favourably against ${fullLinks} full-mesh links (O(n) vs O(n²)).`,
          keywords: ['cost', 'cable', 'fewer link', 'o(n', 'scale', 'cheap', 'quadratic'],
        },
        {
          point: 'Evaluates maintenance/configuration complexity (routing protocols, spanning tree/ECMP, physical route diversity).',
          keywords: ['complex', 'maint', 'diversity', 'trench', 'routing', 'config', 'ospf'],
        },
      ],
    };
  }),

  // =========================================================================
  // SECTION A2.3 — Data Transmission (20 templates: 4/4/4/4/4)
  // HL: A2.3.4 | SL: A2.3.1–A2.3.3
  // =========================================================================

  // --- EASY (4) ---
  q('a2-3-01', 'A2.3', 'A2.3.1', 'SL', 'easy', 1, ['ipv4', 'ipv6'], (rng) => {
    const item = pick(rng, [
      { q: 'How many bits long is an <strong>IPv4</strong> address compared with an <strong>IPv6</strong> address?', right: 'IPv4 = 32 bits; IPv6 = 128 bits', wrong: ['IPv4 = 16 bits; IPv6 = 64 bits', 'IPv4 = 32 bits; IPv6 = 64 bits', 'IPv4 = 48 bits; IPv6 = 128 bits'] },
      { q: 'Which address type is permanently burned into a network interface card (NIC) at the factory and operates at the Link layer?', right: 'MAC address (48 bits)', wrong: ['IPv4 address (32 bits)', 'TCP port (16 bits)', 'DNS hostname'] },
    ]);
    return mcq(rng, `<p>${item.q}</p>`, item.right, item.wrong as [string, string, string], [
      'IPv4 is 32-bit, MAC is 48-bit, and IPv6 is 128-bit.',
    ]);
  }),

  q('a2-3-02', 'A2.3', 'A2.3.2', 'SL', 'easy', 1, ['media', 'fibre', 'copper'], (rng) => {
    const item = pick(rng, [
      { s: 'linking two university buildings 4 km apart through high-voltage industrial machinery', right: 'Fibre-optic cable', wrong: ['Cat5e twisted-pair copper', 'Bluetooth PAN', 'Standard 2.4 GHz Wi-Fi'] },
      { s: 'connecting 30 desktop PCs inside one classroom 15 m from the switch on a tight budget', right: 'Twisted-pair copper (Cat6 Ethernet)', wrong: ['Submarine fibre cable', 'Satellite uplink', 'Laser free-space optics'] },
      { s: 'providing mobile connectivity for students moving freely with laptops and tablets across a cafeteria', right: 'Wireless (Wi-Fi)', wrong: ['Fibre-optic patch cords', 'Coaxial backbone', 'Serial RS-232'] },
    ]);
    return mcq(
      rng,
      `<p>Which transmission medium is the best choice for ${item.s}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      ['Fibre excels for long distance & EMI immunity; copper is cheap for <100 m LAN runs; Wi-Fi gives mobility.'],
    );
  }),

  q('a2-3-03', 'A2.3', 'A2.3.3', 'SL', 'easy', 1, ['packet', 'header'], (rng) => {
    return mcq(
      rng,
      `<p>Why does every packet carry a <strong>sequence number</strong> when a large file is sent via packet switching?</p>`,
      'So the receiver can reassemble packets in the exact original order even if they arrive out of order',
      [
        'To encrypt the packet payload automatically',
        'To tell the switch which voltage level to use on copper wires',
        'To permanently stop routers from dropping packets',
      ],
      ['Packets travel independently and may follow different paths; sequence numbers enable correct reassembly and gap detection.'],
    );
  }),

  q('a2-3-04', 'A2.3', 'A2.3.4', 'HL', 'easy', 1, ['routing', 'static', 'dynamic'], (rng) => {
    return mcq(
      rng,
      `<p>What is the defining difference between <strong>static routing</strong> and <strong>dynamic routing</strong>?</p>`,
      'Static routes are manually configured and fixed; dynamic routes are learned and updated automatically via routing protocols',
      [
        'Static routing only works over Wi-Fi; dynamic routing only works over fibre',
        'Dynamic routing never uses a routing table',
        'Static routing requires BGP on every home laptop',
      ],
      ['Dynamic routing protocols (e.g. OSPF, RIP, BGP) adapt automatically when topology changes or links fail.'],
    );
  }),

  // --- MEDIUM (4) ---
  q('a2-3-05', 'A2.3', 'A2.3.1', 'SL', 'medium', 1, ['private-ip', 'rfc1918'], (rng) => {
    const priv = pick(rng, [
      `10.${randInt(rng, 0, 255)}.${randInt(rng, 0, 255)}.${randInt(rng, 1, 254)}`,
      `172.${randInt(rng, 16, 31)}.${randInt(rng, 0, 255)}.${randInt(rng, 1, 254)}`,
      `192.168.${randInt(rng, 0, 255)}.${randInt(rng, 1, 254)}`,
    ]);
    const pubs = ['8.8.8.8', '172.32.5.10', '192.169.1.4', '1.1.1.1'];
    return mcq(
      rng,
      `<p>Which of the following IPv4 addresses belongs to an <strong>RFC 1918 private address range</strong> (non-routable on the public internet without NAT)?</p>`,
      priv,
      [pubs[0], pubs[1], pubs[2]],
      ['Private ranges are 10.0.0.0/8, 172.16.0.0/12 (172.16–172.31), and 192.168.0.0/16.'],
    );
  }),

  q('a2-3-06', 'A2.3', 'A2.3.2', 'SL', 'medium', 2, ['copper', 'attenuation', 'repeaters'], (rng) => {
    const dist = pick(rng, [350, 450, 500, 650, 800]);
    const maxSeg = 100;
    const repeaters = Math.ceil(dist / maxSeg) - 1;
    return {
      kind: 'short',
      prompt: `<p>Standard Cat6 copper Ethernet runs reliably for at most <strong>100 m</strong> per segment before signal attenuation requires regeneration. What is the <strong>minimum number of repeaters/switches</strong> needed in-line to connect two endpoints <strong>${dist} m</strong> apart using Cat6 copper?</p>`,
      placeholder: 'repeaters',
      accepted: [String(repeaters)],
      numeric: { value: repeaters, tolerance: 0 },
      markscheme: [
        `Number of ≤100 m segments = ceil(${dist} / 100) = ${Math.ceil(dist / 100)}.`,
        `Repeaters sit between segments: ${Math.ceil(dist / 100)} − 1 = <strong>${repeaters}</strong>.`,
      ],
    };
  }),

  q('a2-3-07', 'A2.3', 'A2.3.3', 'SL', 'medium', 1, ['packet-switching', 'circuit-switching'], (rng) => {
    return mcq(
      rng,
      `<p>Which advantage does <strong>packet switching</strong> have over traditional <strong>circuit switching</strong> for bursty internet traffic?</p>`,
      'Higher link utilization and resilience: links are shared dynamically without reserving idle capacity, and packets reroute around failed links',
      [
        'Guaranteed constant zero-jitter bandwidth reserved exclusively for every idle browser tab',
        'No headers are ever needed on any data sent across the network',
        'Packets always travel down the exact same dedicated copper wire',
      ],
      ['Circuit switching wastes reserved bandwidth during silences; packet switching multiplexes users efficiently and survives link cuts.'],
    );
  }),

  q('a2-3-08', 'A2.3', 'A2.3.4', 'HL', 'medium', 1, ['rip', 'ospf', 'bgp'], (rng) => {
    const item = pick(rng, [
      { desc: 'uses a distance-vector algorithm measuring only <strong>hop count</strong> (max 15 hops)', right: 'RIP', wrong: ['OSPF', 'BGP', 'ARP'] },
      { desc: 'uses a link-state algorithm (Dijkstra’s shortest path) based on <strong>link cost/bandwidth</strong> inside an organization', right: 'OSPF', wrong: ['RIP', 'DHCP', 'HTTP'] },
      { desc: 'exchanges reachability paths between independent <strong>Autonomous Systems (ISPs)</strong> across the global internet', right: 'BGP', wrong: ['RIP', 'OSPF', 'ICMP'] },
    ]);
    return mcq(
      rng,
      `<p>Which routing protocol ${item.desc}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`<strong>${item.right}</strong> matches that algorithm and scope.`],
    );
  }),

  // --- HARD (4) ---
  q('a2-3-09', 'A2.3', 'A2.3.1', 'SL', 'hard', 2, ['ipv6', 'hex'], (rng) => {
    const hextet = pick(rng, ['0db8', '0042', '0a0f', '1234']);
    const fullGroups = pick(rng, [
      { short: `2001:${hextet}::1`, total: 8, missing: 5 },
      { short: `fe80::${randInt(rng, 10, 99)}:abcd`, total: 8, missing: 5 },
      { short: `2001:${hextet}:0001::ff00:0001`, total: 8, missing: 3 },
    ]);
    return {
      kind: 'short',
      prompt: `<p>An IPv6 address contains <strong>8 groups (hextets)</strong> of 4 hex digits separated by colons. In the compressed address <code>${fullGroups.short}</code>, how many <strong>all-zero groups (<code>0000</code>)</strong> does the double colon <code>::</code> replace?</p>`,
      placeholder: 'count of 0000 groups',
      accepted: [String(fullGroups.missing)],
      numeric: { value: fullGroups.missing, tolerance: 0 },
      markscheme: [
        `Visible non-empty groups = ${fullGroups.total - fullGroups.missing}.`,
        `Zero groups replaced by <code>::</code> = 8 − ${fullGroups.total - fullGroups.missing} = <strong>${fullGroups.missing}</strong>.`,
      ],
    };
  }),

  q('a2-3-10', 'A2.3', 'A2.3.3', 'SL', 'hard', 2, ['latency', 'transmission', 'propagation'], (rng) => {
    const hops = pick(rng, [3, 4, 5]);
    const txMs = pick(rng, [2, 3, 4, 5]);
    const propMs = pick(rng, [1, 2, 3]);
    const procMs = pick(rng, [1, 2]);
    const total = hops * (txMs + propMs) + (hops - 1) * procMs;
    return {
      kind: 'short',
      prompt: `<p>A single packet travels across <strong>${hops} equal links</strong> (separated by <strong>${hops - 1} store-and-forward routers</strong>). Each link has a transmission delay of <strong>${txMs} ms</strong> and a propagation delay of <strong>${propMs} ms</strong>. Each intermediate router adds <strong>${procMs} ms</strong> of processing delay (no queueing). What is the total end-to-end delivery time in <strong>ms</strong>?</p>`,
      placeholder: 'ms',
      unitLabel: 'ms',
      accepted: [String(total)],
      numeric: { value: total, tolerance: 0 },
      markscheme: [
        `Link delays = ${hops} × (${txMs} + ${propMs}) = ${hops * (txMs + propMs)} ms.`,
        `Router processing = ${hops - 1} × ${procMs} = ${(hops - 1) * procMs} ms.`,
        `Total = <strong>${total} ms</strong>.`,
      ],
    };
  }),

  q('a2-3-11', 'A2.3', 'A2.3.1', 'SL', 'hard', 4, ['nat', 'ipv4'], (rng) => {
    const pubIp = `203.0.113.${randInt(rng, 10, 99)}`;
    return {
      kind: 'structured',
      prompt: `<p>Thirty devices inside a home share private IPv4 addresses (<code>192.168.1.x</code>) while the ISP assigns only one public IPv4 address: <code>${pubIp}</code>. Explain step-by-step how <strong>NAT (Network Address Translation)</strong> lets all thirty devices browse the web simultaneously without reply confusion. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Devices use private non-routable RFC 1918 addresses internally.',
          keywords: ['private', '192.168', 'internal', 'local'],
        },
        {
          point: `Outbound: router replaces private source IP (+ source port if collision) with public IP ${pubIp} and a unique port.`,
          keywords: ['replace', 'rewrite', 'public', 'port', 'source ip'],
        },
        {
          point: 'Router records the mapping (private IP:port ↔ public port) in a NAT translation table.',
          keywords: ['table', 'record', 'map', 'store', 'entry'],
        },
        {
          point: 'Inbound: reply arrives at public IP:port; router looks up the table and restores the internal device’s private IP:port.',
          keywords: ['reply', 'return', 'inbound', 'look up', 'lookup', 'restore', 'forward'],
        },
      ],
    };
  }),

  q('a2-3-12', 'A2.3', 'A2.3.3', 'SL', 'hard', 4, ['packet-switching', 'reassembly'], (rng) => {
    const file = pick(rng, ['a 5 MB photograph', 'a 12 MB PDF report', 'a 20 MB audio recording']);
    return {
      kind: 'structured',
      prompt: `<p>Explain how <strong>${file}</strong> is transmitted across the internet using <strong>packet switching</strong>, from splitting on the sender through independent routing to reliable reassembly at the destination. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Sender splits the file into smaller fixed/bounded packets.',
          keywords: ['split', 'divide', 'chunk', 'smaller', 'packet'],
        },
        {
          point: 'Each packet receives a header with source IP, destination IP, sequence number, and error checksum.',
          keywords: ['header', 'source', 'destination', 'sequence', 'checksum'],
        },
        {
          point: 'Routers inspect destination IP and forward packets independently, so they may take different routes and arrive out of order.',
          keywords: ['router', 'independent', 'different route', 'out of order', 'path'],
        },
        {
          point: 'Receiver reorders packets using sequence numbers, verifies checksums, and requests retransmission of missing/corrupt packets.',
          keywords: ['reassembl', 'reorder', 'missing', 'retransmi', 'ack', 'corrupt'],
        },
      ],
    };
  }),

  // --- BRUTAL (4) ---
  q('a2-3-13', 'A2.3', 'A2.3.4', 'HL', 'brutal', 3, ['routing', 'lpm'], (rng) => {
    const hostLast = randInt(rng, 20, 230);
    const third = randInt(rng, 4, 8);
    const dest = `10.20.${third}.${hostLast}`;
    const tbl = `Prefix             Next Hop   Interface\n0.0.0.0/0          203.0.1.1  eth0\n10.20.0.0/16       10.0.0.1   eth1\n10.20.${third}.0/24     10.0.0.2   eth2\n10.20.${third}.128/25   10.0.0.3   eth3`;
    const matches25 = hostLast >= 128;
    const ans = matches25 ? 'eth3' : 'eth2';
    return {
      kind: 'short',
      prompt: `<p>A router receives a packet addressed to <code>${dest}</code>. Using <strong>Longest Prefix Match (LPM)</strong> against the routing table below, which <strong>interface</strong> (e.g. <code>eth0</code>–<code>eth3</code>) will the router forward the packet out of?</p>${codeBlock(tbl)}`,
      placeholder: 'e.g. eth3',
      accepted: [ans, ans.toUpperCase()],
      markscheme: [
        matches25
          ? `All four entries match ${dest} (/0, /16, /24, and /25).`
          : `Three entries match ${dest} (/0, /16, and /24); /25 only covers .128–.255.`,
        `Longest matching prefix is <code>${matches25 ? '/25' : '/24'}</code> → <strong>${ans}</strong>.`,
      ],
    };
  }),

  q('a2-3-14', 'A2.3', 'A2.3.4', 'HL', 'brutal', 3, ['ospf', 'dijkstra', 'cost'], (rng) => {
    const nodes = ['A', 'B', 'C', 'D', 'E'];
    const edges: Array<[string, string, number]> = [
      ['A', 'B', randInt(rng, 2, 5)],
      ['A', 'C', randInt(rng, 4, 9)],
      ['B', 'C', randInt(rng, 1, 4)],
      ['B', 'D', randInt(rng, 5, 11)],
      ['C', 'D', randInt(rng, 2, 5)],
      ['C', 'E', randInt(rng, 7, 13)],
      ['D', 'E', randInt(rng, 2, 6)],
    ];
    const sol = dijkstra(nodes, edges, 'A', 'E');
    const edgeStr = edges.map(([u, v, w]) => `${u} --(${w})-- ${v}`).join('\n');
    return {
      kind: 'short',
      prompt: `<p>An OSPF network runs <strong>Dijkstra’s shortest-path algorithm</strong> on the bidirectional weighted links below. Compute the <strong>minimum total cost</strong> from router <code>A</code> to router <code>E</code>.</p>${codeBlock(edgeStr)}`,
      placeholder: 'minimum cost',
      unitLabel: 'cost',
      accepted: [String(sol.dist)],
      numeric: { value: sol.dist, tolerance: 0 },
      markscheme: [
        `Shortest path: <strong>${sol.path.join(' → ')}</strong>.`,
        `Total minimum cost = <strong>${sol.dist}</strong>.`,
      ],
    };
  }),

  q('a2-3-15', 'A2.3', 'A2.3.2', 'SL', 'brutal', 2, ['media', 'propagation', 'emi'], (rng) => {
    const distKm = pick(rng, [200, 400, 600, 1000]);
    const speedKmS = 200_000;
    const ms = (distKm / speedKmS) * 1000;
    return mcq(
      rng,
      `<p>Light travels through glass optical fibre at roughly <strong>200,000 km/s</strong> (~2/3 the speed of light in vacuum). What is the one-way <strong>propagation delay</strong> across a <strong>${distKm} km</strong> fibre link?</p>`,
      `${ms} ms`,
      [`${ms * 10} ms`, `${ms / 10} ms`, `${distKm} ms`],
      [`t = d / v = ${distKm} / 200,000 = ${distKm / 200000} s = <strong>${ms} ms</strong>.`],
    );
  }),

  q('a2-3-16', 'A2.3', 'A2.3.3', 'SL', 'brutal', 2, ['packet-switching', 'pipelining'], (rng) => {
    return mcq(
      rng,
      `<p>When sending a 10 MB file across <strong>4 store-and-forward routers</strong>, why does splitting it into many small packets finish much sooner than sending one giant 10 MB frame?</p>`,
      'Pipelining: while router 2 forwards packet 1, router 1 can simultaneously forward packet 2 instead of waiting for all 10 MB to arrive first',
      [
        'Small packets travel faster than the speed of light in copper',
        'Routers disable routing tables for small packets',
        'Sending one giant frame requires zero bandwidth',
      ],
      ['Store-and-forward packet switching pipelines transmission across consecutive hops, dramatically lowering end-to-end delay.'],
    );
  }),

  // --- NIGHTMARE (4) ---
  q('a2-3-17', 'A2.3', 'A2.3.4', 'HL', 'nightmare', 2, ['rip', 'distance-vector', 'convergence'], (rng) => {
    const loop = `A --- B --- X (link B–X just failed!)\nBefore failure: A knows X in 2 hops via B; B knows X in 1 hop.\nProblem: B receives A's stale advertisement "X in 2 hops" and sets B->X = 3 hops via A!`;
    return mcq(
      rng,
      `<p>Which classic dynamic routing failure is illustrated below, and which mechanism specifically prevents it in distance-vector protocols?</p>${codeBlock(loop)}`,
      'Count-to-infinity routing loop; mitigated by Split Horizon (do not advertise a route back out the interface it was learned from) and Hold-down timers',
      [
        'TCP SYN flood; mitigated by increasing MTU to 9000 bytes',
        'NAT table exhaustion; mitigated by switching to Cat6A cables',
        'ARP spoofing; mitigated by disabling IPv6 addresses',
      ],
      ['Split horizon prevents a router from advertising a route back to the neighbor that gave it that route, stopping 2-node count-to-infinity loops.'],
    );
  }),

  q('a2-3-18', 'A2.3', 'A2.3.3', 'SL', 'nightmare', 3, ['packet-switching', 'pipeline-math'], (rng) => {
    const packets = pick(rng, [4, 5, 6, 8]);
    const hops = pick(rng, [3, 4, 5]);
    const txMs = pick(rng, [2, 4, 5]);
    const propMs = pick(rng, [1, 2]);
    const total = (packets + hops - 1) * txMs + hops * propMs;
    return {
      kind: 'short',
      prompt: `<p>A message is split into <strong>${packets} packets</strong> sent back-to-back across <strong>${hops} store-and-forward links</strong> (negligible router processing, zero queueing). Each packet has transmission delay <strong>${txMs} ms</strong> per link and each link has propagation delay <strong>${propMs} ms</strong>. Calculate the total time (ms) until the <strong>final bit of the last packet</strong> arrives at the destination.</p>`,
      placeholder: 'ms',
      unitLabel: 'ms',
      accepted: [String(total)],
      numeric: { value: total, tolerance: 0 },
      markscheme: [
        `First packet arrives at destination at: ${hops} × (${txMs} + ${propMs}) = ${hops * (txMs + propMs)} ms.`,
        `Each remaining (${packets} − 1) = ${packets - 1} packet arrives ${txMs} ms later.`,
        `Total = (${packets} + ${hops} − 1) × ${txMs} + ${hops} × ${propMs} = <strong>${total} ms</strong>.`,
      ],
    };
  }),

  q('a2-3-19', 'A2.3', 'A2.3.4', 'HL', 'nightmare', 4, ['routing', 'static', 'dynamic', 'evaluation'], (rng) => {
    const ctx = pick(rng, ['a small 2-router branch office with one ISP link', 'a multi-site banking WAN with 40 redundant routers']);
    return {
      kind: 'structured',
      prompt: `<p>Evaluate <strong>static routing</strong> versus <strong>dynamic routing (e.g. OSPF)</strong> for <strong>${ctx}</strong> across fault tolerance/convergence, bandwidth &amp; CPU overhead, security/predictability, and administrative scalability. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Fault tolerance/convergence: dynamic automatically reroutes around failed links; static stays broken until manually edited.',
          keywords: ['fail', 'converg', 'reroute', 'adapt', 'manual', 'automatic', 'redundan'],
        },
        {
          point: 'Overhead: dynamic exchanges routing updates consuming bandwidth, memory, and CPU; static has zero protocol overhead.',
          keywords: ['overhead', 'bandwidth', 'cpu', 'memory', 'update', 'message', 'zero'],
        },
        {
          point: 'Security/predictability: static gives deterministic paths and resists rogue route injection; dynamic needs authentication.',
          keywords: ['security', 'predict', 'determin', 'inject', 'spoof', 'auth', 'hijack'],
        },
        {
          point: 'Scalability & justified recommendation tailored to the scenario.',
          keywords: ['scal', 'recommend', 'branch', 'large', 'small', 'ospf', 'static', 'dynamic'],
        },
      ],
    };
  }),

  q('a2-3-20', 'A2.3', 'A2.3.2', 'SL', 'nightmare', 4, ['media', 'deployment', 'design'], (rng) => {
    const site = pick(rng, ['a steel manufacturing plant with heavy electromagnetic motors', 'a 3-building coastal research campus']);
    return {
      kind: 'structured',
      prompt: `<p>Recommend a <strong>hybrid physical-layer cabling &amp; wireless plan</strong> for <strong>${site}</strong>, assigning <strong>fibre optic</strong>, <strong>shielded/Cat6A copper</strong>, and <strong>Wi-Fi 6</strong> where each fits best. Justify using distance limits, EMI immunity, bandwidth, security against tapping, and installation cost. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Fibre for long inter-building/backbone links (distance >100 m, immunity to EMI, high bandwidth, hard to tap).',
          keywords: ['fibre', 'fiber', 'emi', 'interference', 'backbone', 'long', 'tap', '100'],
        },
        {
          point: 'Copper Ethernet (Cat6/6A) for short fixed desk/switch drops (<100 m, lower cost, PoE support).',
          keywords: ['copper', 'cat6', 'twisted', 'cheap', 'cost', 'poe', 'desktop', 'short'],
        },
        {
          point: 'Wi-Fi for mobile tablets/scanners/visitors (convenience vs attenuation, shared spectrum, eavesdropping risk).',
          keywords: ['wi-fi', 'wifi', 'wireless', 'mobil', 'shared', 'encrypt', 'wpa3', 'wall'],
        },
        {
          point: 'Balances budget/installation complexity (fibre splicing cost vs performance need).',
          keywords: ['budget', 'splice', 'install', 'cost', 'trade-off', 'hybrid', 'maint'],
        },
      ],
    };
  }),

  // =========================================================================
  // SECTION A2.4 — Network Security (20 templates: 4/4/4/4/4)
  // HL: A2.4.2, A2.4.3 | SL: A2.4.1, A2.4.4
  // =========================================================================

  // --- EASY (4) ---
  q('a2-4-01', 'A2.4', 'A2.4.1', 'SL', 'easy', 1, ['firewall', 'filtering'], (rng) => {
    return mcq(
      rng,
      `<p>Which attributes does a classic <strong>packet-filtering firewall</strong> inspect when deciding to allow or drop network traffic?</p>`,
      'Source/destination IP addresses, port numbers, protocol (TCP/UDP/ICMP), and traffic direction',
      [
        'The spelling and grammar of an email body inside an HTTPS tunnel',
        'The monitor brightness of the sending user’s laptop',
        'The brand of SSD installed in the destination server',
      ],
      ['Packet filters enforce ACL rules based on Layer 3/4 header fields (IP, port, protocol, direction).'],
    );
  }),

  q('a2-4-02', 'A2.4', 'A2.4.2', 'HL', 'easy', 1, ['attacks', 'phishing', 'ddos', 'sqli'], (rng) => {
    const item = pick(rng, [
      { desc: 'deceiving an employee via a forged bank email to trick them into entering credentials on a lookalike site', right: 'Phishing (social engineering)', wrong: ['DDoS attack', 'ARP poisoning', 'Zero-day buffer overflow'] },
      { desc: 'flooding a web server with millions of requests from a botnet so legitimate users cannot access the service', right: 'DDoS (Distributed Denial of Service)', wrong: ['SQL injection', 'Phishing', 'Ransomware'] },
      { desc: 'inserting crafted input like <code>\' OR \'1\'=\'1</code> into a login box to alter a backend database query', right: 'SQL injection', wrong: ['DDoS', 'MitM eavesdropping', 'Brute-force guessing'] },
      { desc: 'malware that encrypts an organization’s files and demands payment for the decryption key', right: 'Ransomware', wrong: ['Phishing', 'Port scan', 'ICMP ping flood'] },
    ]);
    return mcq(
      rng,
      `<p>Which cyberattack is described: ${item.desc}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`<strong>${item.right}</strong> matches that exact attack vector.`],
    );
  }),

  q('a2-4-03', 'A2.4', 'A2.4.3', 'HL', 'easy', 1, ['defences', 'mfa', 'least-privilege'], (rng) => {
    const item = pick(rng, [
      { desc: 'requiring both a password and a one-time authenticator app code before granting login', right: 'Multi-factor authentication (MFA)', wrong: ['Port forwarding', 'DNS caching', 'RAID 0 striping'] },
      { desc: 'giving each user account only the minimum permissions necessary to perform its job', right: 'Principle of least privilege', wrong: ['Security by obscurity', 'Full mesh cabling', 'Broadcast flooding'] },
      { desc: 'keeping an offline, immutable copy of critical data stored separately from the production network', right: 'Air-gapped / offline backup', wrong: ['Open Wi-Fi guest network', 'Plaintext logging', 'Static routing'] },
    ]);
    return mcq(
      rng,
      `<p>Which defensive security practice is described: ${item.desc}?</p>`,
      item.right,
      item.wrong as [string, string, string],
      [`<strong>${item.right}</strong> is a core defense-in-depth control.`],
    );
  }),

  q('a2-4-04', 'A2.4', 'A2.4.4', 'SL', 'easy', 1, ['encryption', 'symmetric', 'asymmetric'], (rng) => {
    return mcq(
      rng,
      `<p>How does <strong>symmetric encryption</strong> differ from <strong>asymmetric encryption</strong>?</p>`,
      'Symmetric uses one shared secret key for both encryption and decryption; asymmetric uses a mathematically linked public/private key pair',
      [
        'Symmetric cannot encrypt text; asymmetric can only encrypt audio',
        'Symmetric uses public keys only; asymmetric uses zero keys',
        'Asymmetric is always 1000× faster than symmetric for large video files',
      ],
      ['AES (symmetric) is very fast for bulk data but needs safe key sharing; RSA/ECC (asymmetric) solves key exchange and signatures.'],
    );
  }),

  // --- MEDIUM (4) ---
  q('a2-4-05', 'A2.4', 'A2.4.1', 'SL', 'medium', 1, ['firewall', 'stateful'], (rng) => {
    return mcq(
      rng,
      `<p>What capability does a <strong>stateful firewall</strong> have that a simple <strong>stateless packet filter</strong> lacks?</p>`,
      'It tracks active connections in a state table and only allows inbound packets that belong to an established, legitimate session',
      [
        'It replaces Ethernet switches with wireless routers automatically',
        'It stops users from ever visiting any website over port 443',
        'It automatically generates RSA key pairs for every website on the internet',
      ],
      ['Stateful inspection distinguishes legitimate reply packets from unsolicited spoofed inbound probes.'],
    );
  }),

  q('a2-4-06', 'A2.4', 'A2.4.4', 'SL', 'medium', 1, ['asymmetric', 'keys', 'signatures'], (rng) => {
    const item = pick(rng, [
      { goal: 'send a confidential message that <strong>only Bob</strong> can read', key: 'Bob’s public key (Bob decrypts with his private key)', wrong: ['Alice’s private key', 'Bob’s private key', 'Alice’s public key'] },
      { goal: 'create a <strong>digital signature</strong> proving Alice sent the message and it was not tampered with', key: 'Alice’s private key (anyone verifies with Alice’s public key)', wrong: ['Bob’s public key', 'Alice’s public key', 'Bob’s private key'] },
    ]);
    return mcq(
      rng,
      `<p>To ${item.goal}, which key does <strong>Alice</strong> use?</p>`,
      item.key,
      item.wrong as [string, string, string],
      ['Confidentiality = recipient’s public key; authenticity/signature = sender’s private key.'],
    );
  }),

  q('a2-4-07', 'A2.4', 'A2.4.3', 'HL', 'medium', 1, ['passwords', 'hashing', 'salt'], (rng) => {
    return mcq(
      rng,
      `<p>Why should user passwords be stored using a slow cryptographic <strong>hash with a unique random salt per user</strong> instead of plain hashing or encryption?</p>`,
      'Hashing is one-way (no key to steal) and unique salts make identical passwords produce different digests, defeating rainbow tables and bulk guessing',
      [
        'Salted hashes let customer support email users their original forgotten password',
        'Hashing compresses passwords so they fit inside a 4-bit register',
        'Salting turns symmetric encryption into asymmetric DNS lookup',
      ],
      ['Per-user random salts prevent precomputed rainbow tables and hide when two users share the same password.'],
    );
  }),

  q('a2-4-08', 'A2.4', 'A2.4.4', 'SL', 'medium', 2, ['rsa', 'totient'], (rng) => {
    const primes = [5, 7, 11, 13, 17, 19];
    const p = pick(rng, primes);
    let qPrime = pick(rng, primes);
    while (qPrime === p) qPrime = pick(rng, primes);
    const phi = (p - 1) * (qPrime - 1);
    return {
      kind: 'short',
      prompt: `<p>In RSA key generation with primes <code>p = ${p}</code> and <code>q = ${qPrime}</code>, calculate Euler’s totient <code>φ(n) = (p − 1)(q − 1)</code>.</p>`,
      placeholder: 'φ(n)',
      accepted: [String(phi)],
      numeric: { value: phi, tolerance: 0 },
      markscheme: [
        `Modulus n = ${p} × ${qPrime} = ${p * qPrime}.`,
        `φ(n) = (${p} − 1)(${qPrime} − 1) = ${p - 1} × ${qPrime - 1} = <strong>${phi}</strong>.`,
      ],
    };
  }),

  // --- HARD (4) ---
  q('a2-4-09', 'A2.4', 'A2.4.1', 'SL', 'hard', 2, ['firewall', 'acl', 'rules'], (rng) => {
    const blockWeb = rng() < 0.5;
    const pktPort = pick(rng, [22, 80, 443, 8080]);
    const pktSrc = pick(rng, ['10.0.5.12', '203.0.113.9']);
    const rules = [
      { id: 1, act: 'DENY', proto: 'TCP', src: '203.0.113.9', port: '22' },
      { id: 2, act: blockWeb ? 'DENY' : 'ALLOW', proto: 'TCP', src: 'ANY', port: '80' },
      { id: 3, act: 'ALLOW', proto: 'TCP', src: 'ANY', port: '443' },
      { id: 4, act: 'ALLOW', proto: 'TCP', src: '10.0.0.0/16', port: 'ANY' },
      { id: 5, act: 'DENY', proto: 'ANY', src: 'ANY', port: 'ANY' },
    ];
    let verdict = 'DENY';
    let matchedRule = 5;
    for (const r of rules) {
      const srcOk = r.src === 'ANY' || r.src === pktSrc || (r.src === '10.0.0.0/16' && pktSrc.startsWith('10.0.'));
      const portOk = r.port === 'ANY' || Number(r.port) === pktPort;
      if (srcOk && portOk) {
        verdict = r.act;
        matchedRule = r.id;
        break;
      }
    }
    const table = rules.map((r) => `Rule ${r.id}: ${r.act.padEnd(5)} ${r.proto.padEnd(3)} src=${r.src.padEnd(11)} dstPort=${r.port}`).join('\n');
    return {
      kind: 'short',
      prompt: `<p>A firewall evaluates rules <strong>top-down (first match wins)</strong>. What action (<code>ALLOW</code> or <code>DENY</code>) applies to an inbound <code>TCP</code> packet from <code>${pktSrc}</code> targeting destination port <code>${pktPort}</code>?</p>${codeBlock(table)}`,
      placeholder: 'ALLOW or DENY',
      accepted: [verdict, verdict.toLowerCase(), verdict === 'DENY' ? 'block' : 'permit'],
      markscheme: [
        `Scanning top-down, the first rule matching src=${pktSrc}, port=${pktPort} is <strong>Rule ${matchedRule}</strong>.`,
        `Action: <strong>${verdict}</strong>.`,
      ],
    };
  }),

  q('a2-4-10', 'A2.4', 'A2.4.4', 'SL', 'hard', 2, ['rsa', 'encryption', 'modular'], (rng) => {
    const sets = [
      { p: 3, q: 11, e: 3 }, // n=33, phi=20, gcd(3,20)=1
      { p: 5, q: 7, e: 5 },  // n=35, phi=24
      { p: 3, q: 11, e: 7 }, // n=33, phi=20
      { p: 5, q: 11, e: 3 }, // n=55, phi=40
      { p: 3, q: 13, e: 5 }, // n=39, phi=24
    ];
    const s = pick(rng, sets);
    const n = s.p * s.q;
    const m = randInt(rng, 2, 9);
    const c = modPow(m, s.e, n);
    return {
      kind: 'short',
      prompt: `<p>Given an RSA public key <code>(e = ${s.e}, n = ${n})</code>, encrypt the integer plaintext message <code>m = ${m}</code> using <code>c = m<sup>e</sup> mod n</code>. Enter the integer ciphertext <code>c</code>.</p>`,
      placeholder: 'ciphertext c',
      accepted: [String(c)],
      numeric: { value: c, tolerance: 0 },
      markscheme: [
        `Compute ${m}^${s.e} = ${Math.pow(m, s.e)}.`,
        `${Math.pow(m, s.e)} mod ${n} = <strong>${c}</strong>.`,
      ],
    };
  }),

  q('a2-4-11', 'A2.4', 'A2.4.4', 'SL', 'hard', 4, ['tls', 'hybrid', 'https'], (rng) => {
    return {
      kind: 'structured',
      prompt: `<p>Explain how <strong>TLS/HTTPS</strong> uses <strong>hybrid encryption</strong> (combining asymmetric and symmetric cryptography) to secure a web session quickly and safely, including why neither method alone is ideal. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Symmetric alone has the key-distribution problem (sharing the secret safely over an insecure network).',
          keywords: ['key exchange', 'key distribution', 'share', 'insecure', 'symmetric alone'],
        },
        {
          point: 'Asymmetric alone is computationally too slow for bulk web/video traffic.',
          keywords: ['slow', 'computational', 'expensive', 'cpu', 'bulk'],
        },
        {
          point: 'Handshake uses asymmetric crypto (plus certificate) to authenticate the server and securely agree/exchange a symmetric session key.',
          keywords: ['handshake', 'certificate', 'session key', 'agree', 'asymmetric', 'authenticate'],
        },
        {
          point: 'Bulk HTTP data is then encrypted with fast symmetric encryption (e.g. AES/ChaCha20).',
          keywords: ['aes', 'symmetric', 'fast', 'bulk', 'encrypt data', 'traffic'],
        },
      ],
    };
  }),

  q('a2-4-12', 'A2.4', 'A2.4.1', 'SL', 'hard', 4, ['firewall', 'limitations', 'waf'], (rng) => {
    const attack = pick(rng, ['SQL injection over HTTPS port 443', 'spear-phishing email attachments', 'stolen employee password login']);
    return {
      kind: 'structured',
      prompt: `<p>Explain why a traditional <strong>packet-filtering firewall</strong> allowing outbound/inbound HTTPS on port 443 <strong>cannot block</strong> <strong>${attack}</strong>. Describe two additional security layers that mitigate this threat. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Packet filter only inspects headers (IP, port, protocol) and allows legitimate port 443/web traffic through.',
          keywords: ['header', 'port 443', 'allow', 'ip', 'protocol', 'layer 3', 'layer 4'],
        },
        {
          point: 'Cannot see encrypted or application-layer payload intent (malicious SQL/phishing/valid credentials look normal to it).',
          keywords: ['encrypt', 'payload', 'application layer', 'inspect', 'content', 'blind', 'legitimate'],
        },
        {
          point: 'Layer 1 mitigation (e.g. parameterized queries/WAF, email sandboxing/DMARC, or MFA/RBAC).',
          keywords: ['waf', 'parameter', 'prepared', 'mfa', 'sandbox', 'dmarc', 'filter', 'training'],
        },
        {
          point: 'Layer 2 mitigation (e.g. IDS/IPS, input validation, least privilege, monitoring/SIEM, patching).',
          keywords: ['ids', 'ips', 'input validat', 'least privilege', 'siem', 'monitor', 'patch', 'awareness'],
        },
      ],
    };
  }),

  // --- BRUTAL (4) ---
  q('a2-4-13', 'A2.4', 'A2.4.4', 'SL', 'brutal', 3, ['rsa', 'private-key'], (rng) => {
    const sets = [
      { p: 3, q: 11, e: 3 },  // phi=20, d=7
      { p: 3, q: 11, e: 7 },  // phi=20, d=3
      { p: 5, q: 7, e: 5 },   // phi=24, d=5
      { p: 5, q: 11, e: 3 },  // phi=40, d=27
      { p: 5, q: 11, e: 7 },  // phi=40, d=23
      { p: 3, q: 13, e: 5 },  // phi=24, d=5
      { p: 5, q: 13, e: 7 },  // phi=48, d=7
    ];
    const s = pick(rng, sets);
    const phi = (s.p - 1) * (s.q - 1);
    const d = modInv(s.e, phi);
    return {
      kind: 'short',
      prompt: `<p>In RSA with primes <code>p = ${s.p}</code>, <code>q = ${s.q}</code>, and public exponent <code>e = ${s.e}</code>, compute the smallest positive <strong>private exponent <code>d</code></strong> such that <code>e × d ≡ 1 (mod φ(n))</code>.</p>`,
      placeholder: 'private key d',
      accepted: [String(d)],
      numeric: { value: d, tolerance: 0 },
      markscheme: [
        `φ(n) = (${s.p} − 1)(${s.q} − 1) = ${phi}.`,
        `Solve ${s.e}d ≡ 1 (mod ${phi}). Check: ${s.e} × ${d} = ${s.e * d} = ${Math.floor((s.e * d) / phi)} × ${phi} + 1.`,
        `Therefore <strong>d = ${d}</strong>.`,
      ],
    };
  }),

  q('a2-4-14', 'A2.4', 'A2.4.1', 'SL', 'brutal', 2, ['firewall', 'shadowed-rule'], (rng) => {
    const port = pick(rng, [22, 23, 3389]);
    const rules = `Rule 1: ALLOW TCP src=ANY         dst=10.0.1.0/24 dstPort=ANY\nRule 2: ALLOW TCP src=192.168.1.5 dst=ANY         dstPort=443\nRule 3: DENY  TCP src=ANY         dst=10.0.1.10   dstPort=${port}\nRule 4: DENY  ANY src=ANY         dst=ANY         dstPort=ANY`;
    return {
      kind: 'short',
      prompt: `<p>A firewall evaluates rules top-down (first match wins). Which <strong>rule number</strong> (1–4) is completely <strong>shadowed (unreachable)</strong> because an earlier rule already catches all traffic it was meant to block?</p>${codeBlock(rules)}`,
      placeholder: 'rule number',
      accepted: ['3', 'Rule 3', 'rule 3'],
      numeric: { value: 3, tolerance: 0 },
      markscheme: [
        `Rule 1 already permits ALL TCP traffic to <code>10.0.1.0/24</code> on any port.`,
        `Therefore <strong>Rule 3</strong> (blocking port ${port} to <code>10.0.1.10</code>) can never be reached.`,
      ],
    };
  }),

  q('a2-4-15', 'A2.4', 'A2.4.2', 'HL', 'brutal', 2, ['attack-chain', 'lateral-movement'], (rng) => {
    const chain = `1. HR assistant clicks fake invoice PDF link -> enters SSO password.\n2. Attacker logs into VPN without MFA prompt.\n3. Attacker scans internal LAN for open SMB port 445.\n4. Attacker encrypts file server backups mounted as R/W.`;
    return mcq(
      rng,
      `<p>In the multi-stage breach below, which <strong>single pair of controls</strong> would have broken the chain earliest AND prevented total recovery failure?</p>${codeBlock(chain)}`,
      'MFA on VPN (stops stolen password reuse) + offline/immutable backups (stops step 4 encryption)',
      [
        'Higher screen resolution + faster Wi-Fi 6 routers',
        'Switching the office printer from USB to Ethernet',
        'Disabling DNS caching on the HR laptop',
      ],
      ['MFA neutralizes compromised credentials before VPN entry; immutable offline backups ensure ransomware cannot destroy recovery copies.'],
    );
  }),

  q('a2-4-16', 'A2.4', 'A2.4.3', 'HL', 'brutal', 2, ['certificates', 'ca', 'mitm'], (rng) => {
    return mcq(
      rng,
      `<p>Why does a browser show a severe TLS warning if a server presents a <strong>self-signed certificate</strong> during a suspected Man-in-the-Middle (MitM) attack?</p>`,
      'The certificate lacks a trusted Certificate Authority’s (CA) digital signature binding the domain name to that public key',
      [
        'Self-signed certificates cannot hold prime numbers longer than 16 bits',
        'Self-signed certificates disable the TCP handshake permanently',
        'Browsers only accept certificates encrypted with a user’s home Wi-Fi password',
      ],
      ['Without a trusted CA signature, any attacker can forge a certificate claiming to be bank.com and substitute their own public key.'],
    );
  }),

  // --- NIGHTMARE (4) ---
  q('a2-4-17', 'A2.4', 'A2.4.4', 'SL', 'nightmare', 3, ['diffie-hellman', 'key-exchange'], (rng) => {
    const p = pick(rng, [11, 13, 17, 19, 23]);
    const g = pick(rng, [2, 3, 5]);
    const a = randInt(rng, 2, 5);
    const b = randInt(rng, 2, 5);
    const A = modPow(g, a, p);
    const shared = modPow(A, b, p);
    return {
      kind: 'short',
      prompt: `<p>Alice and Bob run a <strong>Diffie–Hellman key exchange</strong> using public parameters <code>p = ${p}</code> and <code>g = ${g}</code>. Alice sends her public value <code>A = g<sup>a</sup> mod p = ${A}</code>. Bob chooses secret <code>b = ${b}</code>. Compute the <strong>shared secret key <code>s = A<sup>b</sup> mod p</code></strong>.</p>`,
      placeholder: 'shared secret s',
      accepted: [String(shared)],
      numeric: { value: shared, tolerance: 0 },
      markscheme: [
        `Shared secret s = A^b mod p = ${A}^${b} mod ${p}.`,
        `(${A}^${b} = ${Math.pow(A, b)}) mod ${p} = <strong>${shared}</strong>.`,
        `Cross-check: B = ${g}^${b} mod ${p} = ${modPow(g, b, p)}; B^${a} mod ${p} = ${modPow(modPow(g, b, p), a, p)}.`,
      ],
    };
  }),

  q('a2-4-18', 'A2.4', 'A2.4.1', 'SL', 'nightmare', 2, ['dmz', 'firewall', 'audit'], (rng) => {
    const cfg = `Internet -> [Outer FW] -> DMZ (Web Server 10.1.0.10)\nDMZ      -> [Inner FW] -> Internal LAN (DB Server 10.2.0.50:5432)\nRule on Outer FW: ALLOW TCP src=ANY dst=10.2.0.50 dstPort=5432\nRule on Inner FW: ALLOW TCP src=10.1.0.10 dst=10.2.0.50 dstPort=5432`;
    return mcq(
      rng,
      `<p>Audit the <strong>DMZ dual-firewall architecture</strong> below. Which critical flaw violates DMZ isolation?</p>${codeBlock(cfg)}`,
      'The Outer FW permits direct internet access straight to the internal database port 5432, bypassing the DMZ web tier completely',
      [
        'The Inner FW allows the web server to query the database on port 5432',
        'A DMZ should never contain a public-facing web server',
        'Database traffic must always be broadcast to every host in the LAN',
      ],
      ['Only the DMZ web server should be reachable from the internet (port 443); the database must never accept direct external connections.'],
    );
  }),

  q('a2-4-19', 'A2.4', 'A2.4.2', 'HL', 'nightmare', 4, ['breach', 'cia-triad', 'analysis'], (rng) => {
    const org = pick(rng, ['a regional hospital network', 'a fintech payment processor', 'a municipal water-treatment utility']);
    return {
      kind: 'structured',
      prompt: `<p>Attackers breach <strong>${org}</strong> by spear-phishing a contractor, escalating privileges on an unpatched VPN appliance, and exfiltrating 10 GB of records before deploying ransomware. Map the impacts onto <strong>Confidentiality, Integrity, and Availability</strong> (CIA triad) and prioritise three defensive controls. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Maps Confidentiality (exfiltration/data theft), Integrity (tampering/altered data), and Availability (ransomware lockout).',
          keywords: ['confidential', 'integrity', 'availab'],
        },
        {
          point: 'Control 1: MFA + phishing awareness / zero-trust access against contractor compromise.',
          keywords: ['mfa', 'phish', 'training', 'awareness', 'zero trust'],
        },
        {
          point: 'Control 2: rapid vulnerability patching + least privilege / segmentation to stop lateral privilege escalation.',
          keywords: ['patch', 'least privilege', 'segment', 'vlan', 'rbac', 'update'],
        },
        {
          point: 'Control 3: offline/immutable 3-2-1 backups + IDS/SIEM monitoring / incident response plan.',
          keywords: ['backup', 'offline', 'immutable', '3-2-1', 'ids', 'siem', 'monitor', 'response'],
        },
      ],
    };
  }),

  q('a2-4-20', 'A2.4', 'A2.4.3', 'HL', 'nightmare', 4, ['defense-in-depth', 'architecture'], (rng) => {
    const svc = pick(rng, ['an online national university exam portal', 'a telehealth patient-booking platform', 'a global e-commerce checkout API']);
    return {
      kind: 'structured',
      prompt: `<p>Design a <strong>defense-in-depth security architecture</strong> for <strong>${svc}</strong>. Cover at least four distinct layers — perimeter/network, transport/crypto, identity/application, and monitoring/recovery — and explain why relying on a single layer fails. <em>[4 marks]</em></p>`,
      rubric: [
        {
          point: 'Perimeter/network layer: stateful firewall, WAF, DMZ isolation, DDoS mitigation.',
          keywords: ['firewall', 'waf', 'dmz', 'ddos', 'segment', 'rate limit'],
        },
        {
          point: 'Transport/crypto layer: TLS/HTTPS with CA certificate, encryption at rest, salted password hashing.',
          keywords: ['tls', 'https', 'certificate', 'aes', 'encrypt', 'hash', 'salt'],
        },
        {
          point: 'Identity/application layer: MFA, RBAC/least privilege, parameterized SQL / input validation.',
          keywords: ['mfa', 'rbac', 'least privilege', 'input validat', 'parameter', 'prepared'],
        },
        {
          point: 'Monitoring/recovery & single-layer failure rationale (if one control fails or is bypassed by zero-day/human error, inner layers still contain damage).',
          keywords: ['ids', 'ips', 'siem', 'log', 'backup', 'incident', 'layer', 'zero-day', 'single layer', 'bypass'],
        },
      ],
    };
  }),
];
