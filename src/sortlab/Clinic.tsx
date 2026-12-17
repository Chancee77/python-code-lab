import { useState } from "react";
import { MISTAKES } from "./mistakes";
import { TryCode, PracticeBox } from "./ui";
import { useSortLab } from "./store";

function DiffView({ wrong, right }: { wrong: string; right: string }) {
  const w = wrong.split("\n"), r = right.split("\n");
  const ws = new Set(w), rs = new Set(r);
  return (
    <div className="grid gap-2 md:grid-cols-2">
      <div><div className="text-xs font-semibold">修改前</div><pre className="pre text-xs">{w.map((l, i) => <div key={i} className={rs.has(l) ? "" : "bg-red-100 dark:bg-red-950"}>{rs.has(l) ? "  " : "− "}{l}</div>)}</pre></div>
      <div><div className="text-xs font-semibold">修改後</div><pre className="pre text-xs">{r.map((l, i) => <div key={i} className={ws.has(l) ? "" : "bg-emerald-100 dark:bg-emerald-950"}>{ws.has(l) ? "  " : "+ "}{l}</div>)}</pre></div>
    </div>
  );
}

export default function Clinic() {
  const [sel, setSel] = useState(1);
  const [kind, setKind] = useState("全部");
  const { lab } = useSortLab();
  const kinds = ["全部", ...Array.from(new Set(MISTAKES.map((m) => m.kind)))];
  const list = MISTAKES.filter((m) => kind === "全部" || m.kind === kind);
  const m = MISTAKES.find((x) => x.id === sel)!;
  const fixed = MISTAKES.filter((x) => lab.tasks["mistake" + x.id]).length;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1"><span className="text-sm">分類：</span>{kinds.map((k) => <button key={k} className={"tab border border-slate-200 dark:border-slate-700 " + (k === kind ? "tab-active" : "")} onClick={() => setKind(k)}>{k}</button>)}<span className="ml-auto text-sm">已修好 {fixed} / {MISTAKES.length}</span></div>
      <div className="grid gap-3 lg:grid-cols-[260px_minmax(0,1fr)]">
        <nav className="card max-h-[70vh] space-y-1 overflow-y-auto !p-2" aria-label="錯誤清單">{list.map((x) => (
          <button key={x.id} className={"block w-full rounded-lg px-2 py-1 text-left text-sm " + (x.id === sel ? "bg-blue-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800")} onClick={() => setSel(x.id)}>
            {lab.tasks["mistake" + x.id] ? "✓ " : ""}{x.id}. {x.title}</button>))}</nav>
        <article key={m.id} className="card min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2"><h2 className="h2">{m.id}. {m.title}</h2><span className="chip bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200">{m.kind}</span></div>
          <div className="grid gap-3 md:grid-cols-2">
            <div><div className="text-sm font-semibold text-red-600">✗ 錯誤程式（按執行看真正的結果或錯誤訊息）</div><TryCode code={m.wrong} stdin={m.stdin} /></div>
            <div><div className="text-sm font-semibold text-emerald-600">✓ 修正後的程式</div><TryCode code={m.right} stdin={m.stdin} /></div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="note-warn"><b>錯誤原因：</b>{m.cause}</div>
            <div className="note-ok"><b>修正方式：</b>{m.fix}</div>
          </div>
          <div><div className="text-sm font-semibold">圖解</div><pre className="pre text-sm">{m.picture}</pre></div>
          <div><div className="text-sm font-semibold">修改前後比較（− 刪除、+ 新增）</div><DiffView wrong={m.wrong} right={m.right} /></div>
          <div><div className="text-sm font-semibold">🛠 修正練習：自己把錯誤程式改對</div>
            <PracticeBox height="200px" task={{ id: "mistake" + m.id, prompt: "下面是錯誤的程式，請修改到 Python 真正執行的輸出和「應該輸出」一樣。", starter: m.wrong, stdin: m.stdin || undefined, expected: m.expected, hint: m.fix }} /></div>
        </article>
      </div>
    </div>
  );
}
