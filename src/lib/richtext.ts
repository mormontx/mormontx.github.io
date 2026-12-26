/**
 * Plain text to safe HTML, with Unicode subscript digits (x₁₁) drawn as
 * <sub>: the text face has no subscript glyphs, so they would otherwise
 * fall back to another font and sit apart.
 */
const SUB = '₀₁₂₃₄₅₆₇₈₉';

export function richText(s: string): string {
  const esc = s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return esc.replace(/[₀-₉]+/g, (run) => `<sub>${[...run].map((c) => SUB.indexOf(c)).join('')}</sub>`);
}
