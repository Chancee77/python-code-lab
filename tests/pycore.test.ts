import { describe, expect, it, beforeAll } from "vitest";
import { LESSONS } from "../src/lessons/catalog";
import { loadLesson } from "../src/lessons";
import { compareOutput } from "../src/services/judgeCompare";
import { loadCore, pyFiles, testsFor } from "./helpers";

let core: Awaited<ReturnType<typeof loadCore>>;
beforeAll(async () => { core = await loadCore(); }, 120000);

describe("pyCore.run（與瀏覽器相同的 Pyodide 0.26.4 核心）", () => {
  it("一般輸出、stdin、乾淨命名空間", () => {
    expect(core.run("x = int(input())\nprint(x * 2)", "21\n").stdout).toBe("42\n");
    expect(core.run("print(x)", "").errorType).toBe("NameError");
  });
  it("語法錯誤、執行錯誤帶行號", () => {
    const s = core.run("for i in range(3)\n    print(i)", "");
    expect(s.status).toBe("syntax_error"); expect(s.errorLine).toBe(1);
    const r = core.run("a = [1]\nprint(a[5])", "");
    expect(r.status).toBe("runtime_error"); expect(r.errorType).toBe("IndexError"); expect(r.errorLine).toBe(2);
  });
  it("輸入不足 → EOFError；輸出過多 → output_limit", () => {
    expect(core.run("input()\ninput()", "1").errorType).toBe("EOFError");
    expect(core.run("while True:\n    print('#' * 100)", "").status).toBe("output_limit");
  });
  it("封鎖 js / pyodide 模組", () => {
    expect(core.run("import js", "").status).toBe("runtime_error");
    expect(core.run("import pyodide", "").status).toBe("runtime_error");
    expect(core.run("import math\nprint(math.sqrt(4))", "").stdout).toBe("2.0\n");
  });
});

describe("pyCore.check_power（第 06、07 題 AST 限制）", () => {
  it("偵測常見的完整次方寫法", () => {
    for (const c of ["a, b = 3, 25\nprint(a ** b)", "a,b=3,25\nprint(pow(a, b))", "import math\na,b=3,2\nprint(math.pow(a,b))", "a,b=3,2\nx=a\nx **= b"]) expect(core.checkPower(c).length, c).toBeGreaterThan(0);
  });
  it("不誤判小常數次方與參考答案", () => {
    expect(core.checkPower("x = 5\nprint(x ** 2, x ** 0.5)")).toEqual([]);
    for (const id of ["06", "07"] as const) for (const f of pyFiles(id)) if (!f.name.startsWith("alt_math")) expect(core.checkPower(f.code), f.name).toEqual([]);
  });
});

describe("pyCore.trace 真正逐行追蹤", () => {
  it("記錄行號、變數變化、if 條件與輸出", () => {
    const t = core.trace("x = 3\nif x > 2:\n    print('big')\ny = x + 1", "");
    const lines = t.steps.map((s: any) => s.line);
    expect(lines).toEqual(expect.arrayContaining([1, 2, 3, 4]));
    const cond = t.steps.find((s: any) => s.cond);
    expect(cond.cond.result).toBe("True");
    expect(t.stdout).toBe("big\n");
    expect(t.steps.at(-1).frames[0].vars.y.r).toBe("4");
  });
  it("函數呼叫與回傳（第 05 題）", async () => {
    const c = await loadLesson("05");
    const t = core.trace(c.referenceCodes[0].code, "1 2 3 4 6 8");
    expect(t.steps.some((s: any) => s.event === "call")).toBe(true);
    expect(t.steps.some((s: any) => s.event === "return")).toBe(true);
  });
  it("超過步數上限會截斷", () => expect(core.trace("i = 0\nwhile i < 100000:\n    i += 1", "", 200).truncated).toBe(true));
});

describe("所有參考程式在 Pyodide 中通過全部測資", () => {
  for (const meta of LESSONS) {
    it(`第 ${meta.id} 題`, () => {
      const tests = testsFor(meta.id);
      for (const f of pyFiles(meta.id)) {
        if (f.name.startsWith("alt_math")) continue; // 入門版（浮點數 log），不保證所有邊界，見 SOURCE_REVIEW
        for (const t of tests) {
          const r = core.run(f.code, t.input);
          expect(r.status, `${f.name} / ${t.name}`).toBe("ok");
          expect(compareOutput(r.stdout, t.expected, meta.judgeMode), `${f.name} / ${t.name}\n實際：${r.stdout}\n預期：${t.expected}`).toBe(true);
        }
      }
    });
  }
});

describe("常見錯誤：錯誤版本與修正版本真的有差異", () => {
  for (const meta of LESSONS) {
    it(`第 ${meta.id} 題`, async () => {
      const c = await loadLesson(meta.id);
      for (const e of c.commonErrors) {
        const input = e.sampleInput ?? meta.examples[0].input;
        const w = core.run(e.wrongCode, input), f = core.run(e.fixedCode, input);
        expect(f.status, `修正版應可執行：${e.title}\n${f.traceback ?? ""}`).toBe("ok");
        if (e.kind === "違反題目限制") expect(core.checkPower(e.wrongCode).length, e.title).toBeGreaterThan(0);
        else expect(w.status !== "ok" || w.stdout !== f.stdout, `錯誤版應出錯或輸出不同：${e.title}`).toBe(true);
        if (["SyntaxError", "IndentationError", "NameError", "TypeError", "ValueError", "IndexError", "KeyError", "ZeroDivisionError", "EOFError", "AttributeError"].includes(e.kind)) expect(w.errorType, e.title).toBe(e.kind);
      }
    });
  }
});
