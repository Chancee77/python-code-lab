import { describe, expect, it } from "vitest";
import { bubbleSteps, selectionSteps, insertionSteps } from "../src/sorting/algorithms";
import { tilePattern, pyMod } from "../src/visualizations/TilePattern";
import { table, fmtD } from "../src/visualizations/MultiplicationTable";
import { calc } from "../src/visualizations/StringCalculator";
import { display } from "../src/visualizations/DigitalDisplay";
import { dist3 } from "../src/visualizations/Distance3D";
import { exactDigits, logDigits } from "../src/visualizations/DecimalDigits";
import { exactBits } from "../src/visualizations/BinaryBits";
import { rank, parseStudents } from "../src/visualizations/StudentRanking";
import { MATH_UNITS } from "../src/data/mathUnits";
import { PY_CONCEPTS } from "../src/data/pythonConcepts";
import { ERROR_TYPES } from "../src/data/errorTypes";
import { testsFor } from "./helpers";

describe("排序演算法步驟產生器", () => {
  const cases = [[1, 7, 4, 6, 9], [5, 5, 3, 9, 3, 1], [1], [], [3, 2, 1], [1, 2, 3, 4]];
  for (const [name, f] of [["bubble", bubbleSteps], ["selection", selectionSteps], ["insertion", insertionSteps]] as const) {
    it(`${name} 最後一步為正確排序（遞增、遞減）`, () => {
      for (const c of cases) {
        expect(f(c, (a, b) => a < b).at(-1)!.arr).toEqual([...c].sort((a, b) => a - b));
        expect(f(c, (a, b) => a > b).at(-1)!.arr).toEqual([...c].sort((a, b) => b - a));
      }
    });
  }
  it("泡沫排序在已排序資料提早結束；選擇排序比較次數固定", () => {
    expect(bubbleSteps([1, 2, 3, 4, 5], (a, b) => a < b).at(-1)!.comparisons).toBe(4);
    expect(selectionSteps([1, 2, 3, 4, 5], (a, b) => a < b).at(-1)!.comparisons).toBe(10);
    expect(bubbleSteps([5, 4, 3, 2, 1], (a, b) => a < b).at(-1)!.swaps).toBe(10);
  });
  it("插入排序是穩定的", () => {
    const names = ["b1", "a", "b2"];
    const r = insertionSteps([0, 1, 2], (x, y) => names[x][0] < names[y][0]).at(-1)!.arr.map((i) => names[i]);
    expect(r).toEqual(["a", "b1", "b2"]);
  });
});

describe("各題視覺化的計算與官方測資一致", () => {
  it("01 斜紋磁磚", () => { for (const t of testsFor("01")) expect(tilePattern(Number(t.input)).join("\n")).toBe(t.expected.trimEnd()); expect(pyMod(-1, 4)).toBe(3); });
  it("02 乘法表", () => { for (const t of testsFor("02")) { const [r, c] = t.input.trim().split(/\s+/).map(Number); expect(table(r, c)).toBe(t.expected.trimEnd()); } expect(fmtD(7, "^5d")).toBe("  7  "); });
  it("03 計算器", () => { for (const t of testsFor("03")) expect(String(calc(t.input.trim()).result)).toBe(t.expected.trim()); expect(calc("24/13").ok).toBe(false); });
  it("04 顯示器", () => { for (const t of testsFor("04")) expect(display(t.input.trim())).toBe(t.expected.trim()); });
  it("05 距離", () => { for (const t of testsFor("05")) expect(dist3(t.input.trim().split(/\s+/).map(Number)).toFixed(2)).toBe(t.expected.trim()); });
  it("06 位數：BigInt 與官方測資一致", () => { for (const t of testsFor("06")) { const [a, b] = t.input.trim().split(/\s+/).map(Number); const ex = exactDigits(a, b); if (ex !== null) expect(String(ex)).toBe(t.expected.trim()); expect(String(logDigits(a, b))).toBe(t.expected.trim()); } });
  it("07 位元：BigInt 與官方測資一致", () => { for (const t of testsFor("07")) { const [a, b] = t.input.trim().split(/\s+/).map(Number); const ex = exactBits(a, b); if (ex !== null) expect(String(ex)).toBe(t.expected.trim()); } });
  it("16 排名", () => { for (const t of testsFor("16")) expect(rank(parseStudents(t.input), "totalMath").map((s) => s.id).join("\n")).toBe(t.expected.trim()); });
});

describe("教室資料", () => {
  it("數學教室有 28 個單元，key 不重複，計算器不會丟出例外", () => {
    expect(MATH_UNITS.length).toBe(28);
    expect(new Set(MATH_UNITS.map((u) => u.key)).size).toBe(28);
    for (const u of MATH_UNITS) {
      const v = Object.fromEntries(u.inputs.map((i) => [i.name, i.def]));
      expect(() => u.calc(v), u.key).not.toThrow();
      expect(u.quiz.answer).toBeLessThan(u.quiz.options.length);
    }
  });
  it("Python 教室與錯誤中心資料完整", () => {
    expect(new Set(PY_CONCEPTS.map((c) => c.key)).size).toBe(PY_CONCEPTS.length);
    expect(ERROR_TYPES.length).toBe(15);
    for (const c of PY_CONCEPTS) expect(c.quiz.answer).toBeLessThan(c.quiz.options.length);
  });
});
