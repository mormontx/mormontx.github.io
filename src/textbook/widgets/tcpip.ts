import { box, btn, buttons, C, note, svg, text } from '../kit';

export default function (host: HTMLElement) {
  const L = ['Application', 'Transport', 'Internet', 'Network interface'];
  const steps: [number, string, number, string][] = [
    [0, 'send', 1, '<strong>Application.</strong> The browser writes an HTTP request: “send me this page”.'],
    [1, 'send', 2, '<strong>Transport.</strong> TCP cuts the data into segments and adds a header with port numbers and a sequence number, so nothing gets lost or mixed up.'],
    [2, 'send', 3, '<strong>Internet.</strong> IP adds the source and destination IP addresses. The segment is now a packet that routers can forward.'],
    [3, 'send', 4, '<strong>Network interface.</strong> The packet goes in a frame with MAC addresses for the next hop, and is sent as bits: electrical, light or radio signals.'],
    [3, 'get', 4, 'The bits arrive. The server’s <strong>network interface</strong> layer checks the frame for errors and removes the frame header.'],
    [2, 'get', 3, '<strong>Internet.</strong> IP checks that the packet is addressed to this machine and removes the IP header.'],
    [1, 'get', 2, '<strong>Transport.</strong> TCP puts segments back in order, asks again for any that are missing, and uses the port number to choose the right program.'],
    [0, 'get', 1, '<strong>Application.</strong> The web server reads exactly the request the browser wrote. Each layer only ever dealt with its partner on the other side.'],
  ];
  const parts: [string, string][] = [['data', '#e9d5ff'], ['TCP', '#bbf7d0'], ['IP', '#fde68a'], ['MAC', '#bfdbfe']];
  let i = 0;
  const pic = svg(680, 290, 'A message passing down four layers on one machine and up four on another', 540);
  const n = note();
  const draw = () => {
    const [layer, side, k, msg] = steps[i];
    let o = text(120, 20, 'Your laptop (sending)') + text(560, 20, 'Web server (receiving)');
    L.forEach((name, j) => {
      for (const [x, s] of [[20, 'send'], [460, 'get']] as [number, string][]) {
        const on = s === side && j === layer;
        o += box(x, 34 + j * 48, 200, 40, on ? C.night : C.paper, on ? C.neon : C.line, on ? 2.5 : 1.5) + text(x + 100, 59 + j * 48, name, on ? 'neon' : '');
      }
    });
    const shown = parts.slice(0, k).reverse();
    const w = shown.reduce((a, [p]) => a + (p === 'data' ? 110 : 52), 0);
    let x = 340 - w / 2;
    const y = 242;
    for (const [p, c] of shown) {
      const pw = p === 'data' ? 110 : 52;
      o += box(x, y, pw - 3, 34, c, C.night, 1.2, 4) + text(x + pw / 2 - 1, y + 22, p, 'mono');
      x += pw;
    }
    pic.draw(o + text(340, 232, ['data', 'segment', 'packet', 'frame'][k - 1], 'small'));
    n.set(msg);
    back.disabled = i === 0;
    next.disabled = i === steps.length - 1;
  };
  const back = btn('Back', () => { i -= 1; draw(); });
  const next = btn('Next layer', () => { i += 1; draw(); }, true);
  host.append(pic.wrap, buttons(back, next, btn('Start again', () => { i = 0; draw(); })), n.el);
  draw();
}
