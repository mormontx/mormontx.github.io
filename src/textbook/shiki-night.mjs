/** Code colours for the textbook: the night-purple page of the lab listings. */
const rule = (scope, foreground, fontStyle) => ({ scope, settings: { foreground, ...(fontStyle ? { fontStyle } : {}) } });

export const nightTheme = {
  name: 'tb-night',
  type: 'dark',
  colors: { 'editor.background': '#1a0f2e', 'editor.foreground': '#e9e0f7' },
  tokenColors: [
    rule(['comment', 'punctuation.definition.comment'], '#a796c4', 'italic'),
    rule(['string', 'punctuation.definition.string', 'constant.character'], '#b9f6a5'),
    rule(['constant.numeric', 'constant.language'], '#ffd479'),
    rule(['keyword', 'storage', 'keyword.operator.logical.python', 'support.type.primitive'], '#39ff14'),
    rule(['keyword.operator', 'punctuation'], '#cbb8ea'),
    rule(['entity.name.function', 'support.function', 'meta.function-call.generic'], '#d9b8ff'),
    rule(['entity.name.type', 'entity.name.class', 'support.class', 'storage.type.java', 'support.type'], '#8fe3ff'),
    rule(['variable.language', 'variable.parameter'], '#f3c6ff'),
  ],
};
