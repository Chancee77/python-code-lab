import { describe, expect, it } from "vitest";
import { diagnose } from "../src/utils/diagnose";

describe("規則式錯誤診斷", () => {
  it("SyntaxError 缺冒號", () => expect(diagnose({ errorType: "SyntaxError", errorMessage: "expected ':'", code: "for i in range(3)" }).join()).toContain("冒號"));
  it("NameError 指出名稱", () => expect(diagnose({ errorType: "NameError", errorMessage: "name 'Count' is not defined", code: "print(Count)" }).join()).toContain("Count"));
  it("EOFError 提示同一行輸入", () => expect(diagnose({ errorType: "EOFError", errorMessage: "EOF when reading a line", code: "a=int(input())\nb=int(input())" }).length).toBeGreaterThan(0));
  it("TypeError 字串加整數", () => expect(diagnose({ errorType: "TypeError", errorMessage: "can only concatenate str (not \"int\") to str", code: "print(input()+1)" }).length).toBeGreaterThan(0));
  it("每一種常見錯誤至少有一句說明", () => {
    for (const t of ["IndentationError", "ValueError", "IndexError", "KeyError", "ZeroDivisionError", "AttributeError"]) {
      expect(diagnose({ errorType: t, errorMessage: "x", code: "x" }).length, t).toBeGreaterThan(0);
    }
  });
});
