// Tiny PHP-ish highlighter for the homepage code panels. Returns class names
// (t-s string, t-v variable, t-k keyword, t-c comment, t-f function call,
// t-p plain) so light and dark palettes live in home4.css.
export interface Seg {
  t: string;
  c: string;
}
export interface Line {
  n: number;
  segs: Seg[];
}

const re = /('[^']*')|(\$[a-zA-Z_]+)|\b(class|extends|public|protected|function|return|namespace|use)\b|([a-zA-Z_]+)(?=\()|(<\?php|\/\/.*$)/g;

export function tokens(line: string): Seg[] {
  const out: Seg[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  re.lastIndex = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push({ t: line.slice(last, m.index), c: 't-p' });
    const c = m[1] ? 't-s' : m[2] ? 't-v' : m[3] ? 't-k' : m[5] ? 't-c' : 't-f';
    out.push({ t: m[0], c });
    last = m.index + m[0].length;
  }
  if (last < line.length || out.length === 0) out.push({ t: line.slice(last) || ' ', c: 't-p' });
  return out;
}

export function toLines(src: string): Line[] {
  return src.split('\n').map((l, i) => ({ n: i + 1, segs: tokens(l) }));
}
