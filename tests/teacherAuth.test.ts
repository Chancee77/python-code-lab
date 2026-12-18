import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { checkTeacherPassword, hashPassword, TEACHER_HASH } from "../src/services/teacherAuth";

// 公開的 Repository 裡不放密碼原文：本機測試時用環境變數 TEACHER_PASSWORD 提供
const PWD = process.env.TEACHER_PASSWORD;

describe("教師模式密碼", () => {
  it.skipIf(!PWD)("正確密碼可以解鎖（需要 TEACHER_PASSWORD）", async () => {
    expect(await checkTeacherPassword(PWD!)).toBe(true);
    expect(await checkTeacherPassword(` ${PWD} `)).toBe(true);
    expect(await checkTeacherPassword(PWD! + "0")).toBe(false);
    expect(await checkTeacherPassword(PWD!.slice(0, -1))).toBe(false);
  });
  it("錯誤密碼不能解鎖", async () => { for (const p of ["", "0", "teacher", "12345678"]) expect(await checkTeacherPassword(p)).toBe(false); });
  it("雜湊格式正確", async () => { expect(TEACHER_HASH).toMatch(/^[0-9a-f]{64}$/); expect(await hashPassword("x")).toMatch(/^[0-9a-f]{64}$/); });
  it.skipIf(!PWD)("原始碼與測試中沒有密碼原文", () => {
    const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? (f === "out" ? [] : walk(p)) : [p]; });
    for (const f of [...walk(join(__dirname, "../src")), ...walk(__dirname), ...walk(join(__dirname, "../docs"))]) expect(readFileSync(f, "utf8").includes(PWD!), f).toBe(false);
  });
});
