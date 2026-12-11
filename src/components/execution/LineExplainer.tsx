import { useState } from "react";
import type { LineExplanation } from "../../types";
import CodeEditor from "../editor/CodeEditor";

const FIELDS: [keyof LineExplanation, string, string][] = [
  ["what", "① 這一行在做什麼", "text-blue-700 dark:text-blue-300"],
  ["syntax", "② 使用的語法", "text-violet-700 dark:text-violet-300"],
  ["vars", "③ 變數與執行前後狀態", "text-slate-700 dark:text-slate-200"],
  ["why", "④ 為什麼需要這一行", "text-emerald-700 dark:text-emerald-300"],
  ["ifDeleted", "⑤ 如果刪除這一行", "text-red-700 dark:text-red-300"],
  ["ifChanged", "⑥ 如果改變這一行", "text-amber-700 dark:text-amber-300"],
  ["pitfalls", "⑦ 學生容易犯的錯", "text-red-700 dark:text-red-300"],
];

export default function LineExplainer({ code, explanations }: { code: string; explanations: LineExplanation[] }) {
  const lines = code.replace(/\n$/, "").split("\n");
  const [sel, setSel] = useState(explanations[0]?.line ?? 1);
  const e = explanations.find((x) => x.line === sel);
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      <div>
        <div className="overflow-hidden rounded-xl border border-slate-300 dark:border-slate-700">
          {lines.map((l, i) => {
            const n = i + 1;
            const has = explanations.some((x) => x.line === n);
            return (
              <button key={i} disabled={!has} onClick={() => setSel(n)}
                className={"flex w-full items-start gap-2 px-2 py-0.5 text-left font-mono text-sm " + (sel === n ? "bg-blue-600 text-white" : has ? "hover:bg-blue-50 dark:hover:bg-slate-800" : "opacity-60")}>
                <span className="w-6 shrink-0 text-right opacity-60">{n}</span><span className="whitespace-pre">{l || " "}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-1 text-xs muted">點選任一行，右側顯示完整說明。</p>
      </div>
      <div className="space-y-2">
        {e ? (
          <>
            <div className="pre">{lines[e.line - 1]}</div>
            {FIELDS.map(([k, label, cls]) => e[k] ? (
              <div key={k} className="rounded-lg border border-slate-200 p-2 dark:border-slate-700">
                <div className={"text-xs font-bold " + cls}>{label}</div>
                <div className="text-sm leading-relaxed">{String(e[k])}</div>
              </div>
            ) : null)}
          </>
        ) : <p className="muted">這一行是空行，用來分隔程式段落，讓程式更容易閱讀。</p>}
      </div>
    </div>
  );
}
export { CodeEditor };
