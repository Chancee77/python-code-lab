// 把 node_modules/pyodide 的核心檔案複製到 public/pyodide/，供學校內網或離線環境自架使用。
// 用法：npm run pyodide:local，然後以 VITE_PYODIDE_BASE=./pyodide/ npm run build 建置。
import { cpSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const src = join(process.cwd(), "node_modules", "pyodide");
const dst = join(process.cwd(), "public", "pyodide");
const files = ["pyodide.mjs", "pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json"];
mkdirSync(dst, { recursive: true });
for (const f of files) {
  if (!existsSync(join(src, f))) { console.error(`找不到 ${f}，請先執行 npm ci`); process.exit(1); }
  cpSync(join(src, f), join(dst, f));
  console.log("複製", f);
}
console.log("完成：public/pyodide/（已列在 .gitignore，不會被提交）");
