export interface InlineToken {
  kind: 'text' | 'bold' | 'code';
  value: string;
}

export function tokenizeInlineRichText(text: string): InlineToken[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  const tokens: InlineToken[] = [];

  for (let i = 0; i < parts.length; i += 1) {
    const part = parts[i];
    if (!part) continue;

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      tokens.push({ kind: 'bold', value: part.slice(2, -2) });
    } else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      tokens.push({ kind: 'code', value: part.slice(1, -1) });
    } else {
      tokens.push({ kind: 'text', value: part });
    }
  }

  return tokens;
}
