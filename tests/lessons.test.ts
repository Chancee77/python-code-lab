import { describe, expect, it } from "vitest";
import { LESSONS } from "../src/lessons/catalog";
import { loadLesson } from "../src/lessons";
import { MATH_UNITS } from "../src/data/mathUnits";
import { PY_CONCEPTS } from "../src/data/pythonConcepts";
import { testsFor } from "./helpers";

const mathKeys = new Set(MATH_UNITS.map((u) => u.key));
const pyKeys = new Set(PY_CONCEPTS.map((c) => c.key));

describe("16 題教材結構", () => {
  it("共 16 題，題號 01～16", () => expect(LESSONS.map((l) => l.id).join()).toBe(Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, "0")).join()));
  for (const meta of LESSONS) {
    it(`第 ${meta.id} 題 ${meta.title}`, async () => {
      const c = await loadLesson(meta.id);
      const tests = testsFor(meta.id);
      expect(tests.length, "至少 8 組測資").toBeGreaterThanOrEqual(8);
      expect(c.testCases.length).toBe(tests.length);
      expect(c.commonErrors.length, "至少 5 個常見錯誤").toBeGreaterThanOrEqual(5);
      expect(c.quizzes.length, "至少 5 題測驗").toBeGreaterThanOrEqual(5);
      expect(new Set(c.quizzes.map((q) => q.kind)).size, "題型多樣").toBeGreaterThanOrEqual(3);
      expect(c.hints.length).toBe(4);
      expect(c.starterCode).toContain("____");
      for (const q of c.quizzes) {
        if (typeof q.answer === "number") expect(q.answer, q.id).toBeLessThan(q.options!.length);
        else expect(q.answer.length, q.id).toBeGreaterThan(0);
      }
      const ref = c.referenceCodes[0].code.replace(/\n$/, "").split("\n");
      const nonBlank = ref.map((l, i) => (l.trim() ? i + 1 : 0)).filter(Boolean);
      const explained = new Set(c.lineExplanations.map((e) => e.line));
      for (const n of nonBlank) if (!/^\s*[)\]]\s*$/.test(ref[n - 1])) expect(explained.has(n), `第 ${n} 行有講解：${ref[n - 1]}`).toBe(true);
      for (const e of c.lineExplanations) { expect(e.line).toBeLessThanOrEqual(ref.length); for (const k of ["what", "syntax", "why", "ifDeleted", "ifChanged", "pitfalls"] as const) expect(e[k], `${e.line}.${k}`).toBeTruthy(); }
      for (const n of c.flow.nodes) for (const l of n.lines ?? []) expect(l).toBeLessThanOrEqual(ref.length);
      const ids = new Set(c.flow.nodes.map((n) => n.id));
      for (const e of c.flow.edges) { expect(ids.has(e.from), e.from).toBe(true); expect(ids.has(e.to), e.to).toBe(true); }
      for (const l of c.concepts) {
        const [, kind, key] = l.to.split("/");
        if (kind === "math-lab") expect(mathKeys.has(key), l.to).toBe(true);
        else if (kind === "python") expect(pyKeys.has(key), l.to).toBe(true);
        else expect(l.to).toBe("/sorting-lab");
      }
    });
  }
  it("Q13 測資沒有最高次數並列；Q16 沒有總分與數學皆相同；Q15 沒有混合大小寫歧義", () => {
    for (const t of testsFor("13")) {
      const d = t.input.trim().split(/\s+/).map(Number).slice(1); const c = new Map<number, number>(); d.forEach((x) => c.set(x, (c.get(x) ?? 0) + 1));
      const top = Math.max(...c.values()); expect([...c.values()].filter((v) => v === top).length, t.name).toBe(1);
    }
    for (const t of testsFor("16")) {
      const rows = t.input.trim().split("\n").slice(1).map((l) => l.trim().split(/\s+/).map(Number));
      const keys = rows.map((r) => `${r.slice(1).reduce((a, b) => a + b, 0)}-${r[3]}`); expect(new Set(keys).size, t.name).toBe(keys.length);
    }
    for (const t of testsFor("15")) {
      const names = t.input.trim().split("\n").slice(1);
      const lower = names.map((n) => n.toLowerCase()); const a = [...names].sort(), b = [...names].sort((x, y) => (x.toLowerCase() < y.toLowerCase() ? -1 : 1));
      expect(a, t.name).toEqual(b); expect(new Set(lower).size, `${t.name}：只有大小寫不同的名字`).toBe(new Set(names).size);
    }
  });
});
