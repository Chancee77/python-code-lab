import { describe, expect, it } from "vitest";
import { compareOutput, firstDiff, visibleWhitespace } from "../src/services/judgeCompare";
import { verdictOf } from "../src/services/judgeService";

describe("judge compare（與 scripts/judge_compare.py 相同規則）", () => {
  it("strict：只忽略最後的換行", () => {
    expect(compareOutput("a\n", "a", "strict")).toBe(true);
    expect(compareOutput("a\r\n", "a\n", "strict")).toBe(true);
    expect(compareOutput("a ", "a", "strict")).toBe(false);
    expect(compareOutput("1x1=  1", "1x1= 1", "strict")).toBe(false);
  });
  it("lines：忽略行尾空白與最後空行，但行內空白要相同", () => {
    expect(compareOutput("2 9 9 \n\n", "2 9 9", "lines")).toBe(true);
    expect(compareOutput("2  9 9", "2 9 9", "lines")).toBe(false);
    expect(compareOutput("2 9 9", "2\n9\n9", "lines")).toBe(false);
  });
  it("firstDiff 指出第一個不同的行與欄", () => {
    expect(firstDiff("abc\nxyz", "abc\nxYz", "strict")).toMatchObject({ line: 2, col: 2 });
    expect(firstDiff("a", "a\nb", "lines")).toMatchObject({ line: 2, actualLine: "（沒有這一行）" });
    expect(firstDiff("same", "same", "strict")).toBeUndefined();
  });
  it("visibleWhitespace", () => expect(visibleWhitespace("a b\n")).toBe("a·b⏎\n"));
  it("verdictOf 對應六種結果", () => {
    expect(verdictOf("runtime_error")).toBe("Runtime Error");
    expect(verdictOf("syntax_error")).toBe("Syntax Error");
    expect(verdictOf("timeout")).toBe("Time Limit Exceeded");
    expect(verdictOf("output_limit")).toBe("Output Limit Exceeded");
  });
});
