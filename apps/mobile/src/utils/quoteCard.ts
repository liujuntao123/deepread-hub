export function stripInlineMarkdown(text: string): string {
  return text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/`(.+?)`/g, '$1').trim();
}

export function wrapTextByChars(
  text: string,
  maxWeightedUnitsPerLine: number,
  maxLines: number
): string[] {
  const clean = stripInlineMarkdown(text).replace(/\s+/g, ' ').trim();
  if (!clean || maxLines <= 0) return [];

  const lines: string[] = [];
  let current = '';
  let weight = 0;
  let truncated = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    const chWeight = ch.charCodeAt(0) > 255 ? 1 : 0.54;

    if (weight + chWeight > maxWeightedUnitsPerLine && current.length > 0) {
      lines.push(current);
      if (lines.length >= maxLines) {
        truncated = true;
        break;
      }
      current = ch === ' ' ? '' : ch;
      weight = ch === ' ' ? 0 : chWeight;
    } else {
      current += ch;
      weight += chWeight;
    }
  }

  if (!truncated && current.length > 0 && lines.length < maxLines) {
    lines.push(current);
  }

  if (truncated && lines.length > 0) {
    const lastIdx = lines.length - 1;
    lines[lastIdx] = `${lines[lastIdx].slice(0, Math.max(1, lines[lastIdx].length - 1))}…`;
  }

  return lines;
}

export function estimateRemainingMinutes(
  totalMinutes: number,
  scrollPercent: number
): number {
  if (totalMinutes <= 0) return 0;
  const clamped = Math.min(100, Math.max(0, scrollPercent));
  if (clamped >= 95) return 0;
  return Math.max(1, Math.ceil((totalMinutes * (100 - clamped)) / 100));
}
