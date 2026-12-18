import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadCore } from "./helpers";
import { MISTAKES } from "../src/sortlab/mistakes";
import { SOLUTIONS } from "../src/sortlab/solutions";

const norm = (s: string) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");
const SRC = ["S0to3", "S4to7", "S8to10", "S11"].map((f) => readFileSync(join(__dirname, "../src/sortlab/stages", f + ".tsx"), "utf8")).join("\n");

// 從原始碼取出實作練習的設定（物件字面值），確保測試的就是畫面上的那一份
const tasks: { id: string; starter: string; stdin?: string; expected: string }[] = [];
const pyRows = new Function("return " + SRC.match(/const pyRows = ("[^\n]*");/)![1])();
for (const m of SRC.matchAll(/task=\{(\{ id: "[^"]+",[\s\S]*?\})\} \/>/g)) tasks.push(new Function("pyRows", "return " + m[1])(pyRows));


describe("排序實驗室：實作練習的答案可以真正執行通過", () => {
  it("每一個練習都有參考解答", () => { expect(tasks.length).toBe(Object.keys(SOLUTIONS).length); for (const t of tasks) expect(SOLUTIONS[t.id], t.id).toBeTruthy(); });
  for (const id of Object.keys(SOLUTIONS)) it(id, async () => {
    const core = await loadCore();
    const t = tasks.find((x) => x.id === id)!;
    const ok = core.run(SOLUTIONS[id], t.stdin ?? "");
    expect(ok.status).toBe("ok");
    expect(norm(ok.stdout)).toBe(norm(t.expected));
    const st = core.run(t.starter, t.stdin ?? "");
    expect(st.status === "ok" && norm(st.stdout) === norm(t.expected), "起始程式不應該已經通過").toBe(false);
  });
});

describe("常見錯誤診療室：錯誤程式與修正程式真正執行的結果不同", () => {
  it("共 22 個", () => expect(MISTAKES.map((m) => m.id)).toEqual(Array.from({ length: 22 }, (_, i) => i + 1)));
  for (const m of MISTAKES) it(`${m.id}. ${m.title}`, async () => {
    const core = await loadCore();
    const right = core.run(m.right, m.stdin);
    expect(right.status).toBe("ok");
    expect(norm(right.stdout)).toBe(norm(m.expected));
    const wrong = core.run(m.wrong, m.stdin);
    if (["TypeError", "ValueError", "IndexError", "SyntaxError", "IndentationError"].includes(m.kind)) {
      expect(wrong.errorType).toBe(m.kind);
    } else {
      expect(wrong.status).toBe("ok");
      expect(norm(wrong.stdout)).not.toBe(norm(m.expected));
    }
  });
});

describe("「預測輸出」小測驗的正確選項和 Python 真正的輸出相同", () => {
  const items: { id: string; code: string; options: string[]; answer: number }[] = [];
  for (const m of SRC.matchAll(/\{ id: "[^"]+", q: "預測輸出", code: "[^\n]*?why: "[^"\n]*" \}/g)) items.push(new Function("return " + m[0])());
  it("找到預測題", () => expect(items.length).toBeGreaterThanOrEqual(10));
  for (const q of items) it(q.id, async () => {
    const core = await loadCore();
    const r = core.run(q.code, "");
    expect(r.status).toBe("ok");
    expect(r.stdout.trim()).toBe(q.options[q.answer]);
  });
});
