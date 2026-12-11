import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import type { LessonId, TestCase } from "../src/types";

export const ROOT = join(__dirname, "..");
export const LESSON_DIR = join(ROOT, "src", "lessons");

export function testsFor(id: LessonId): TestCase[] {
  return JSON.parse(readFileSync(join(LESSON_DIR, `lesson${id}`, "tests.json"), "utf8"));
}
export function pyFiles(id: LessonId): { name: string; code: string }[] {
  const d = join(LESSON_DIR, `lesson${id}`);
  return readdirSync(d).filter((f) => f.endsWith(".py")).map((f) => ({ name: f, code: readFileSync(join(d, f), "utf8") }));
}

let pyPromise: Promise<{ run: (c: string, s: string) => any; trace: (c: string, s: string, n?: number) => any; checkPower: (c: string) => any }> | null = null;
/** 在 Node 中載入與瀏覽器相同版本的 Pyodide，並執行相同的 pyCore.py */
export function loadCore() {
  if (!pyPromise) pyPromise = (async () => {
    const { loadPyodide } = await import("pyodide");
    const py = await loadPyodide();
    const ns = py.globals.get("dict")();
    py.runPython(readFileSync(join(ROOT, "src", "workers", "pyCore.py"), "utf8"), { globals: ns });
    const run = ns.get("run"), trace = ns.get("trace"), cp = ns.get("check_power");
    return {
      run: (c: string, s: string) => JSON.parse(run(c, s, 100000)),
      trace: (c: string, s: string, n = 1500) => JSON.parse(trace(c, s, n)),
      checkPower: (c: string) => JSON.parse(cp(c)),
    };
  })();
  return pyPromise;
}
export { existsSync };
