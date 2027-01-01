/**
 * Plain text to safe HTML, with Unicode subscript digits (x₁₁) drawn as
 * <sub>: the text face has no subscript glyphs, so they would otherwise
 * fall back to another font and sit apart.
 */
const SUB = '₀₁₂₃₄₅₆₇₈₉';

export function richText(s: string): string {
  const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const codes: string[] = [];
  const withPlaceholders = esc.replace(/`([^`]+)`/g, (_m, inner: string) => {
    codes.push(`<code>${inner}</code>`);
    return `\u0000CODE${codes.length - 1}\u0000`;
  });
  const formatted = withPlaceholders
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/[₀-₉]+/g, (run) => `<sub>${[...run].map((c) => SUB.indexOf(c)).join('')}</sub>`);
  return formatted.replace(/\u0000CODE(\d+)\u0000/g, (_m, idx: string) => codes[Number(idx)]);
}
