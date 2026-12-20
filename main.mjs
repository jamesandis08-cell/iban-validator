import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const T = Buffer.allocUnsafe(35);

function check(buf, s, e) {
  let n = 0;
  for (let i = s; i < e; i++) {
    let c = buf[i];
    if (c === 32) continue;
    if (c >= 97 && c <= 122) c -= 32;
    if (n < 35) T[n++] = c;
    else { n = 36; break; }
  }
  let a = 88, b = 88;
  if (n >= 2 && T[0] >= 65 && T[0] <= 90 && T[1] >= 65 && T[1] <= 90) { a = T[0]; b = T[1]; }
  if (n < 15 || n > 34) return { a, b, ok: false };
  // Pattern ^[A-Z]{2}\d{2}[A-Z0-9]+$: first two must be A-Z
  if (T[0] < 65 || T[0] > 90 || T[1] < 65 || T[1] > 90) return { a, b, ok: false };
  if (T[2] < 48 || T[2] > 57 || T[3] < 48 || T[3] > 57) return { a, b, ok: false };
  for (let i = 4; i < n; i++) { const c = T[i]; if (!((c >= 65 && c <= 90) || (c >= 48 && c <= 57))) return { a, b, ok: false }; }
  let r = 0;
  for (let i = 4; i < n; ++i) { const c = T[i]; const t = r * (c >= 65 ? 100 : 10); r = (t + (c >= 65 ? c - 55 : c - 48)) % 97; }
  for (let i = 0; i < 4; ++i) { const c = T[i]; const t = r * (c >= 65 ? 100 : 10); r = (t + (c >= 65 ? c - 55 : c - 48)) % 97; }
  return { a, b, ok: r === 1 };
}

function solve(buf) {
  const segs = [];
  let ls = 0;
  for (let i = 0; i < buf.length; i++) if (buf[i] === 10) { segs.push([ls, i]); ls = i + 1; }
  if (ls < buf.length) segs.push([ls, buf.length]);
  const out = Buffer.allocUnsafe(segs.length * 11);
  let op = 0;
  for (const [s, e] of segs) {
    const { a, b, ok } = check(buf, s, e);
    out[op++] = a; out[op++] = b; out[op++] = 32;
    if (ok) { out[op++] = 86; out[op++] = 65; out[op++] = 76; out[op++] = 73; out[op++] = 68; }
    else { out[op++] = 73; out[op++] = 78; out[op++] = 86; out[op++] = 65; out[op++] = 76; out[op++] = 73; out[op++] = 68; }
    out[op++] = 10;
  }
  return out.subarray(0, op);
}

function main() {
  try {
    const files = readdirSync('/input').filter(f => f.endsWith('.in')).sort();
    if (files.length) {
      mkdirSync('/output', { recursive: true });
      for (const f of files) writeFileSync(join('/output', f.replace(/\.in$/, '.out')), solve(readFileSync(join('/input', f))));
      return;
    }
  } catch {}
  let buf = Buffer.alloc(0);
  try { buf = readFileSync(0); } catch {}
  process.stdout.write(solve(buf));
}

main();
