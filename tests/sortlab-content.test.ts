import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadCore } from "./helpers";
import { MISTAKES } from "../src/sortlab/mistakes";

const norm = (s: string) => s.replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/\s+$/, "")).join("\n").replace(/\n+$/, "");
const SRC = ["S0to3", "S4to7", "S8to10", "S11"].map((f) => readFileSync(join(__dirname, "../src/sortlab/stages", f + ".tsx"), "utf8")).join("\n");

// 從原始碼取出實作練習的設定（物件字面值），確保測試的就是畫面上的那一份
const tasks: { id: string; starter: string; stdin?: string; expected: string }[] = [];
const pyRows = new Function("return " + SRC.match(/const pyRows = ("[^\n]*");/)![1])();
for (const m of SRC.matchAll(/task=\{(\{ id: "[^"]+",[\s\S]*?\})\} \/>/g)) tasks.push(new Function("pyRows", "return " + m[1])(pyRows));

// 每一題的參考解答（只在測試中，用來證明 expected 是正確、可達成的）
const SOLUTIONS: Record<string, string> = {
  "s0-p1": "print(sorted([8, 3, 6, 1, 5], reverse=True))",
  "s1-p1": "numbers = [8, 3, 6, 1, 5]\nnumbers.append(7)\nfor x in numbers:\n    print(x)",
  "s1-p2": "a = 7\nb = 12\nif a > b:\n    print('a')\nelse:\n    print('b')",
  "s1-p3": "numbers = [5, 3, 8]\nnumbers[0], numbers[1] = numbers[1], numbers[0]\nprint(numbers)",
  "s1-p4": "numbers = [4, 9, 2, 7]\nfor i in range(len(numbers) - 1):\n    print(numbers[i] > numbers[i + 1])",
  "s2-p1": "numbers = [5, 2, 9, 1, 7]\nprint(sorted(numbers, reverse=True))\nprint(numbers)",
  "s3-p1": "data = list(map(int, input().split()))\ndata.sort()\nprint(data)",
  "s3-p2": "data = list(map(int, input().split()))\nprint(*sorted(data[1:]))",
  "s4-p1": "numbers = [9, 4, 7, 1]\nn = len(numbers)\nfor i in range(n - 1):\n    for j in range(n - i - 1):\n        if numbers[j] < numbers[j + 1]:\n            numbers[j], numbers[j + 1] = numbers[j + 1], numbers[j]\nprint(numbers)",
  "s4-p2": "n = 8\ncount = 0\nfor i in range(n - 1):\n    for j in range(n - i - 1):\n        count += 1\nprint(count)",
  "s5-p1": "numbers = [7, 2, 9, 4]\nn = len(numbers)\nfor i in range(n - 1):\n    min_index = i\n    for j in range(i + 1, n):\n        if numbers[j] < numbers[min_index]:\n            min_index = j\n    numbers[i], numbers[min_index] = numbers[min_index], numbers[i]\nprint(numbers)",
  "s6-p1": "numbers = [6, 2, 9, 3]\nn = len(numbers)\nfor i in range(1, n):\n    key_value = numbers[i]\n    j = i - 1\n    while j >= 0 and numbers[j] > key_value:\n        numbers[j + 1] = numbers[j]\n        j -= 1\n    numbers[j + 1] = key_value\nprint(numbers)",
  "s8-p1": "students = [('Wang', 88, 72), ('Chen', 75, 95), ('Lin', 92, 80), ('Huang', 70, 88)]\ndef get_chinese(s):\n    return s[1]\nfor s in sorted(students, key=get_chinese, reverse=True):\n    print(s[0])",
  "s8-p2": "words = ['banana', 'kiwi', 'apple', 'fig']\nprint(sorted(words, key=lambda w: len(w)))",
  "s9-p1": "print((400, 90) > (400, 85))\nprint((390, 100) > (400, 85))\nprint((400, 85) == (400, 85))",
  "s9-p2": "data = [[1, 70, 70, 70, 70, 70], [2, 80, 80, 90, 80, 70], [3, 90, 80, 80, 80, 70]]\nfor s in sorted(data, key=lambda x: (sum(x[1:]), x[3]), reverse=True):\n    print(s[0])",
  "s10-p1": "votes = ['A', 'B', 'A', 'C', 'A', 'B']\ncounts = {}\nfor v in votes:\n    counts[v] = counts.get(v, 0) + 1\nbest = max(counts, key=counts.get)\nprint(best, counts[best])",
};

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
