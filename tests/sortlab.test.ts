import { describe, it, expect } from "vitest";
import { simulate, type AlgoKey, type Order, compareStrings, compareTuples, stableSortBy } from "../src/sortlab/engine";
import { loadCore } from "./helpers";

const DATA: number[][] = [[5, 3, 8, 1, 4], [8, 3, 6, 1, 5], [1, 2, 3, 4, 5], [5, 4, 3, 2, 1], [7, 3, 7, 1, 3], [42], [2, 1], [1, 2, 4, 3, 5, 6], [9, 9, 9]];
const ALGOS: AlgoKey[] = ["bubble", "bubbleOpt", "selection", "insertion"];

describe("排序教學模擬與真正的 Python 逐行執行一致", () => {
  for (const algo of ALGOS) for (const order of ["asc", "desc"] as Order[]) for (const d of DATA) {
    it(`${algo} ${order} ${d.join(",")}`, async () => {
      const core = await loadCore();
      const sim = simulate(algo, d, order);
      const t = core.trace(sim.code, "", 5000);
      expect(t.status).toBe("ok");
      const pyLines = t.steps.filter((s: any) => s.event === "line").map((s: any) => s.line);
      expect(sim.steps.map((s) => s.line)).toEqual(pyLines);
      const expected = [...d].sort((a, b) => (order === "asc" ? a - b : b - a));
      expect(sim.final).toEqual(expected);
      expect(t.stdout.trim()).toBe("[" + expected.join(", ") + "]");
      expect(sim.steps.at(-1)!.arr).toEqual(expected);
    });
  }
});

describe("計數定義", () => {
  it("氣泡排序基礎版 n=5 一定比較 10 次", () => { for (const d of DATA.filter((x) => x.length === 5)) expect(simulate("bubble", d).comparisons).toBe(10); });
  it("提早結束版在已排序資料只比較 n-1 次", () => expect(simulate("bubbleOpt", [1, 2, 3, 4, 5]).comparisons).toBe(4));
  it("選擇排序比較次數固定 n(n-1)/2", () => { for (const d of DATA) expect(simulate("selection", d).comparisons).toBe((d.length * (d.length - 1)) / 2); });
  it("插入排序只移動不交換", () => { const r = simulate("insertion", [5, 4, 3, 2, 1]); expect(r.swaps).toBe(0); expect(r.comparisons).toBe(10); expect(r.moves).toBe(10 + 4); });
  it("交換次數 = 交換兩個不同位置的次數，移動 = 寫入串列的次數", () => { const r = simulate("bubble", [2, 1]); expect(r.swaps).toBe(1); expect(r.moves).toBe(2); });
});

describe("字串與 tuple 比較（與 Python 相同）", () => {
  it("'10' < '2'", () => expect(compareStrings("10", "2").less).toBe(true));
  it("'Amy' < 'amy'", () => expect(compareStrings("Amy", "amy").less).toBe(true));
  it("'Ann' < 'Anna'（較短的前綴較小）", () => expect(compareStrings("Ann", "Anna").less).toBe(true));
  it("tuple 逐項比較", () => { expect(compareTuples([400, 90], [400, 85]).result).toBe(1); expect(compareTuples([390, 100], [400, 85]).result).toBe(-1); });
  it("reverse=True 仍是穩定排序", () => {
    const rows = [{ id: 1, s: 5 }, { id: 2, s: 7 }, { id: 3, s: 5 }];
    expect(stableSortBy(rows, (r) => r.s, true).map((r) => r.id)).toEqual([2, 1, 3]);
  });
  it("Python 的 reverse=True 穩定性實測", async () => {
    const core = await loadCore();
    const r = core.run("rows=[(1,5),(2,7),(3,5)]\nprint([r[0] for r in sorted(rows, key=lambda r: r[1], reverse=True)])", "");
    expect(r.stdout.trim()).toBe("[2, 1, 3]");
  });
});
