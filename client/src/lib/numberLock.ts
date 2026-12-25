/**
 * Number lock: every number in the source must appear in the translation, whatever its format
 * (15万 = 150,000 = 150.000 = 150 ribu). Ported from PlyTranslate's app/checks.py.
 */
export type FoundNumber = { text: string; values: number[]; word: boolean };
export type LockResult = { ok: boolean; numbers: { text: string; value: number; found: boolean }[]; extra: string[] };

const FULLWIDTH: Record<string, string> = Object.fromEntries([..."０１２３４５６７８９．％"].map((c, i) => [c, "0123456789.%"[i]]));
const CN_DIGITS: Record<string, number> = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const CN_UNITS: Record<string, number> = { 十: 10, 百: 100, 千: 1000 };
const CN_BIG: Record<string, number> = { 万: 1e4, 亿: 1e8 };
// A lone Chinese digit only counts when a measure word follows (一台 = 1 machine), so 统一 and 一些 are ignored.
const CN_MEASURE = "台个套件根条张块只次天年月日号小时分钟秒米厘毫公吨度层道元倍名人位组节片段尺寸%";
const MULT: Record<string, number> = {
  百万: 1e6, 万: 1e4, 亿: 1e8, 千: 1e3, thousand: 1e3, million: 1e6, billion: 1e9,
  ribu: 1e3, rb: 1e3, juta: 1e6, jt: 1e6, miliar: 1e9, milyar: 1e9, k: 1e3,
};
const WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, twenty: 20,
  hundred: 100, thousand: 1000, single: 1, double: 2, twice: 2, half: 0.5,
  satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11, seratus: 100, seribu: 1000, setengah: 0.5,
};
const MONTHS: Record<string, number> = {
  January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12,
  Januari: 1, Februari: 2, Maret: 3, Mei: 5, Juni: 6, Juli: 7, Agustus: 8, Oktober: 10, Desember: 12,
};
const multipliers = Object.keys(MULT).sort((a, b) => b.length - a.length).join("|");
const arabicRe = () => new RegExp(`(\\d+(?:[.,]\\d+)*)(?:\\s*(${multipliers})(?![A-Za-z]))?`, "gi");
const chineseRe = () => /[零〇一二两三四五六七八九十百千万亿]+/g;

function chineseToNumber(s: string): number {
  let total = 0, section = 0, digit = 0;
  for (const ch of s) {
    if (ch in CN_DIGITS) digit = CN_DIGITS[ch];
    else if (ch in CN_UNITS) {
      if (digit === 0 && CN_UNITS[ch] === 10) digit = 1; // 十五 = 15
      section += digit * CN_UNITS[ch];
      digit = 0;
    } else if (ch in CN_BIG) {
      total += (section + digit) * CN_BIG[ch];
      section = digit = 0;
    }
  }
  return total + section + digit;
}

/** All plausible values of a digit token, whatever the locale: 1.500 is 1500 or 1.5. */
function arabicValues(token: string): number[] {
  if (token.includes(",") && token.includes(".")) {
    const dec = token.lastIndexOf(",") > token.lastIndexOf(".") ? "," : ".";
    return [Number(token.split(dec === "," ? "." : ",").join("").replace(dec, "."))].filter(Number.isFinite);
  }
  const sep = token.includes(",") ? "," : token.includes(".") ? "." : "";
  if (!sep) return [Number(token)];
  const parts = token.split(sep), out = new Set<number>();
  if (parts.slice(1).every((p) => p.length === 3)) out.add(Number(parts.join("")));
  if (parts.length === 2) out.add(Number(`${parts[0]}.${parts[1]}`));
  if (!out.size) out.add(Number(parts.join("")));
  return [...out];
}

/** 10斤 may be written as 5 kg, and 8尺 as 2440 mm. */
function withUnits(values: number[], unit: string): number[] {
  if (unit === "斤") return [...values, ...values.map((v) => v * 0.5)];
  if (unit === "尺") return [...values, ...values.map((v) => v * 305), ...values.map((v) => v * 304.8)];
  return values;
}

export function extractNumbers(input: string): FoundNumber[] {
  const t = [...input].map((c) => FULLWIDTH[c] ?? c).join("");
  const found: FoundNumber[] = [];
  for (const m of t.matchAll(arabicRe())) {
    if (/[\d.,]/.test(t[m.index - 1] ?? "")) continue; // middle of another number (no look-behind: older Safari lacks it)
    const mult = m[2] ? MULT[m[2].toLowerCase()] ?? MULT[m[2]] : 1;
    const end = m.index + m[0].length;
    found.push({ text: m[0].trim(), values: withUnits(arabicValues(m[1]).map((v) => v * mult), t[end] ?? ""), word: false });
  }
  for (const m of t.matchAll(chineseRe())) {
    const s = m[0], next = t[m.index + s.length] ?? "", prev = t[m.index - 1] ?? "";
    if (["万", "亿", "千", "百"].includes(s) || /[\d.,]/.test(prev)) continue; // already part of an Arabic number
    const percent = t.slice(Math.max(0, m.index - 3), m.index) === "百分之";
    if (!/[十百千万亿]/.test(s) && !percent && !(next && CN_MEASURE.includes(next))) continue;
    found.push({ text: s, values: withUnits([chineseToNumber(s)], next), word: prev === "第" });
  }
  for (const m of t.matchAll(new RegExp(`\\b(${Object.keys(WORDS).join("|")})\\b`, "gi"))) found.push({ text: m[0], values: [WORDS[m[1].toLowerCase()]], word: true });
  for (const m of t.matchAll(new RegExp(`\\b(${Object.keys(MONTHS).join("|")})\\b`, "g"))) found.push({ text: m[0], values: [MONTHS[m[1]]], word: true });
  return found;
}

const close = (a: number, b: number) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

export function checkNumbers(source: string, translation: string): LockResult {
  const src = extractNumbers(source), tgt = extractNumbers(translation);
  const all = (list: FoundNumber[]) => list.flatMap((n) => n.values);
  const inTarget = all(tgt), inSource = all(src);
  const numbers = src.filter((n) => !n.word).map((n) => ({ text: n.text, value: n.values[0], found: n.values.some((v) => inTarget.some((w) => close(v, w))) }));
  const extra = tgt.filter((n) => !n.word && !n.values.some((v) => inSource.some((w) => close(v, w)))).map((n) => n.text);
  return { ok: numbers.every((n) => n.found) && !extra.length, numbers, extra };
}
