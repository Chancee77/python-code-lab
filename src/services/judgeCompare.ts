import type { JudgeMode } from "../types";

/** 與 scripts/judge_compare.py 相同的規則。
 *  strict：除了「輸出最後的換行」之外，所有空白（含欄位寬度、行尾空白）都必須完全相同。
 *  lines ：逐行比較，忽略每行行尾空白與最後多餘的空行；行內空白、換行位置仍須相同。
 *  兩種模式都不會用 split() 把所有空白混在一起比較。 */
export function normNewlines(s: string) {
  return s.replace(/\r\n/g, "\n");
}

export function compareOutput(actual: string, expected: string, mode: JudgeMode): boolean {
  const a = normNewlines(actual);
  const e = normNewlines(expected);
  if (mode === "strict") return a.replace(/\n+$/, "") === e.replace(/\n+$/, "");
  const al = a.replace(/\s+$/, "").split("\n").map((x) => x.replace(/\s+$/, ""));
  const el = e.replace(/\s+$/, "").split("\n").map((x) => x.replace(/\s+$/, ""));
  return al.length === el.length && al.every((x, i) => x === el[i]);
}

/** 找出第一個不同的位置（行、欄皆從 1 起算） */
export function firstDiff(actual: string, expected: string, mode: JudgeMode) {
  const a = normNewlines(actual).replace(/\n+$/, "").split("\n");
  const e = normNewlines(expected).replace(/\n+$/, "").split("\n");
  const n = Math.max(a.length, e.length);
  for (let i = 0; i < n; i++) {
    let al = a[i] ?? "";
    let el = e[i] ?? "";
    if (mode === "lines") { al = al.replace(/\s+$/, ""); el = el.replace(/\s+$/, ""); }
    if (al !== el || (i >= a.length) !== (i >= e.length)) {
      let c = 0;
      while (c < al.length && c < el.length && al[c] === el[c]) c++;
      return { line: i + 1, col: c + 1, expectedLine: i < e.length ? el : "（沒有這一行）", actualLine: i < a.length ? al : "（沒有這一行）" };
    }
  }
  return undefined;
}

/** 顯示不可見字元：空格→·、行尾→⏎ */
export function visibleWhitespace(s: string) {
  return s.replace(/ /g, "·").replace(/\t/g, "→").replace(/\n/g, "⏎\n");
}
