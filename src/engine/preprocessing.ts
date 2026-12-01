/**
 * Text preprocessing and boundary-safe technical term matching.
 * Preserves critical technical tokens such as C++, C#, Node.js, CI/CD, Next.js.
 */

const ACTION_VERBS = new Set([
  'architected', 'automated', 'built', 'collaborated', 'configured', 'created',
  'debugged', 'delivered', 'deployed', 'designed', 'developed', 'engineered',
  'enhanced', 'established', 'executed', 'expanded', 'implemented', 'improved',
  'increased', 'integrated', 'launched', 'led', 'maintained', 'managed',
  'mentored', 'migrated', 'optimized', 'orchestrated', 'owned', 'planned',
  'produced', 'reduced', 'refactored', 'researched', 'resolved', 'scaled',
  'shipped', 'spearheaded', 'streamlined', 'tested', 'trained', 'transformed',
  'upgraded', 'utilized', 'wrote',
]);

export function normalizeWhitespace(text: string): string {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00A0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function cleanBulletPrefix(line: string): string {
  return line.replace(/^\s*(?:[•▪◦‣⁃–—*-]|\d+[.)])\s*/, '').trim();
}

export function splitLines(text: string): string[] {
  return normalizeWhitespace(text)
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function splitSentences(text: string): string[] {
  const lines = splitLines(text);
  const sentences: string[] = [];

  for (const rawLine of lines) {
    const cleaned = cleanBulletPrefix(rawLine);
    if (!cleaned) continue;
    // Split on sentence boundaries while preserving abbreviations / Node.js / Next.js / e.g.
    const parts = cleaned.split(/(?<=[.!?])\s+(?=[A-Z0-9])/);
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed) sentences.push(trimmed);
    }
  }

  return sentences;
}

export function countWords(text: string): number {
  const trimmed = normalizeWhitespace(text);
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Builds a boundary-aware regex for technical terms so that:
 * - "Java" does NOT match "JavaScript"
 * - "SQL" does NOT match "NoSQL" or "MySQL"
 * - "C++" and "C#" match properly even though '+' and '#' are non-word chars
 * - "Node.js" and "CI/CD" match accurately
 */
export function buildTechTermRegex(term: string, caseSensitive = false): RegExp {
  const escaped = escapeRegex(term);
  const flags = caseSensitive ? 'g' : 'gi';
  // Left boundary: cannot be preceded by alphanumeric, underscore, +, #, or dot
  // Right boundary: cannot be followed by alphanumeric, underscore, +, #, or dot followed by word char
  return new RegExp(
    `(?<![A-Za-z0-9_+#.])${escaped}(?![A-Za-z0-9_+#]|\\.[A-Za-z0-9])`,
    flags,
  );
}

export function findTermMatches(text: string, term: string, caseSensitive = false): RegExpMatchArray[] {
  const regex = buildTechTermRegex(term, caseSensitive);
  return Array.from(text.matchAll(regex));
}

export function hasActionVerb(line: string): boolean {
  const cleaned = cleanBulletPrefix(line).toLowerCase();
  const firstWord = cleaned.split(/\s+/)[0]?.replace(/[^a-z]/g, '') ?? '';
  if (ACTION_VERBS.has(firstWord)) return true;
  const words = cleaned.split(/\s+/).slice(0, 4).map((w) => w.replace(/[^a-z]/g, ''));
  return words.some((w) => ACTION_VERBS.has(w));
}

export function hasQuantifiedOutcome(line: string): boolean {
  return /\b\d+(?:\.\d+)?%|\b\d+\+?\s*(?:users|requests|ms|seconds|hrs|hours|days|projects|endpoints|tables|pages|clients|members|students|x)\b|\$\d+/i.test(
    line,
  );
}

export function getActionVerbSet(): Set<string> {
  return ACTION_VERBS;
}
