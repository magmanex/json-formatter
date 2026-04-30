export type FormatterStrategy = 'strict' | 'lenient' | 'heuristic' | 'raw';

export interface FormatterResult {
  formatted: string;
  strategy: FormatterStrategy;
  warnings: string[];
}

function tryStrict(input: string): string | null {
  try {
    const parsed = JSON.parse(input);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return null;
  }
}

function tryLenient(input: string, warnings: string[]): string | null {
  let s = input;

  const blockComments = s.match(/\/\*[\s\S]*?\*\//g) ?? [];
  if (blockComments.length > 0) {
    s = s.replace(/\/\*[\s\S]*?\*\//g, '');
    warnings.push(`Removed ${blockComments.length} block comment(s)`);
  }

  const lineComments = s.match(/\/\/[^\n]*/g) ?? [];
  if (lineComments.length > 0) {
    s = s.replace(/\/\/[^\n]*/g, '');
    warnings.push(`Removed ${lineComments.length} line comment(s)`);
  }

  const trailingCommas = s.match(/,(\s*[}\]])/g) ?? [];
  if (trailingCommas.length > 0) {
    s = s.replace(/,(\s*[}\]])/g, '$1');
    warnings.push(`Removed ${trailingCommas.length} trailing comma(s)`);
  }

  const singleQuotes = s.match(/'(?:[^'\\]|\\.)*'/g) ?? [];
  if (singleQuotes.length > 0) {
    s = s.replace(/'(?:[^'\\]|\\.)*'/g, (match) => {
      const inner = match.slice(1, -1)
        .replace(/\\'/g, "'")
        .replace(/"/g, '\\"');
      return `"${inner}"`;
    });
    warnings.push(`Converted ${singleQuotes.length} single-quoted string(s) to double quotes`);
  }

  const unquotedKeys = s.match(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)(\s*:)/g) ?? [];
  if (unquotedKeys.length > 0) {
    s = s.replace(/([{,]\s*)([a-zA-Z_$][a-zA-Z0-9_$]*)(\s*:)/g, '$1"$2"$3');
    warnings.push(`Quoted ${unquotedKeys.length} unquoted key(s)`);
  }

  try {
    const parsed = JSON.parse(s);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return null;
  }
}

function heuristicIndent(input: string): string {
  const INDENT = '  ';
  const lines: string[] = [];
  let depth = 0;
  let currentLine = '';
  let inString = false;
  let escape = false;

  for (const ch of input.replace(/\r\n/g, '\n')) {
    if (escape) {
      currentLine += ch;
      escape = false;
      continue;
    }
    if (ch === '\\' && inString) {
      currentLine += ch;
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      currentLine += ch;
      continue;
    }
    if (inString) {
      currentLine += ch;
      continue;
    }

    if (ch === '{' || ch === '[') {
      currentLine += ch;
      lines.push(INDENT.repeat(depth) + currentLine.trim());
      currentLine = '';
      depth++;
    } else if (ch === '}' || ch === ']') {
      if (currentLine.trim()) {
        lines.push(INDENT.repeat(depth) + currentLine.trim());
        currentLine = '';
      }
      depth = Math.max(0, depth - 1);
      lines.push(INDENT.repeat(depth) + ch);
    } else if (ch === ',') {
      currentLine += ch;
      lines.push(INDENT.repeat(depth) + currentLine.trim());
      currentLine = '';
    } else if (ch === '\n') {
      if (currentLine.trim()) {
        lines.push(INDENT.repeat(depth) + currentLine.trim());
        currentLine = '';
      }
    } else {
      currentLine += ch;
    }
  }

  if (currentLine.trim()) {
    lines.push(INDENT.repeat(depth) + currentLine.trim());
  }

  return lines.filter((l) => l.trim() !== '').join('\n');
}

export function formatJson(input: string): FormatterResult {
  const trimmed = input.trim();

  if (!trimmed) {
    return { formatted: '', strategy: 'raw', warnings: [] };
  }

  const strict = tryStrict(trimmed);
  if (strict !== null) {
    return { formatted: strict, strategy: 'strict', warnings: [] };
  }

  const lenientWarnings: string[] = [];
  const lenient = tryLenient(trimmed, lenientWarnings);
  if (lenient !== null) {
    return { formatted: lenient, strategy: 'lenient', warnings: lenientWarnings };
  }

  try {
    const heuristic = heuristicIndent(trimmed);
    if (heuristic) {
      return {
        formatted: heuristic,
        strategy: 'heuristic',
        warnings: ['Could not parse as JSON — showing best-effort indentation only'],
      };
    }
  } catch {
    // fall through
  }

  return {
    formatted: trimmed,
    strategy: 'raw',
    warnings: ['Input could not be interpreted as JSON — showing raw input'],
  };
}
