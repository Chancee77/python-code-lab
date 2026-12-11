import { useMemo, useState } from "react";
import type { QuizQuestion } from "../../types";
import { ArrowUp, ArrowDown, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import Rich from "../common/Rich";

const KIND: Record<string, string> = { single: "單選題", tf: "是非題", predict: "輸出預測", fill: "程式填空", bug: "找出錯誤", order: "程式排序", math: "數學填空" };
const norm = (s: string) => s.replace(/\s+/g, "").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").toLowerCase();

function shuffle<T>(a: T[], seed: number) {
  const r = [...a]; let s = seed;
  for (let i = r.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  if (r.join("\n") === a.join("\n") && r.length > 1) [r[0], r[1]] = [r[1], r[0]];
  return r;
}

function Question({ q, n, onResult, prev }: { q: QuizQuestion; n: number; onResult: (ok: boolean) => void; prev?: boolean }) {
  const [choice, setChoice] = useState<number | null>(null);
  const [text, setText] = useState("");
  const initial = useMemo(() => (q.kind === "order" ? shuffle(q.answer as string[], n * 7 + 3) : []), [q, n]);
  const [ord, setOrd] = useState<string[]>(initial);
  const [checked, setChecked] = useState<boolean | null>(null);
  const check = () => {
    let ok = false;
    if (q.kind === "fill" || q.kind === "math") ok = (q.answer as string[]).some((a) => norm(a) === norm(text));
    else if (q.kind === "order") ok = ord.join("\n") === (q.answer as string[]).join("\n");
    else ok = choice === q.answer;
    setChecked(ok); onResult(ok);
  };
  const move = (i: number, d: number) => { const r = [...ord]; const j = i + d; if (j < 0 || j >= r.length) return; [r[i], r[j]] = [r[j], r[i]]; setOrd(r); setChecked(null); };
  return (
    <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
      <div className="mb-2 flex items-center gap-2">
        <span className="chip bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-200">{KIND[q.kind]}</span>
        <span className="font-medium">第 {n} 題</span>
        {prev !== undefined && checked === null && <span className="text-xs muted">（上次{prev ? "答對" : "答錯"}）</span>}
      </div>
      <Rich text={q.prompt} />
      {q.code && <pre className="pre my-2">{q.code}</pre>}
      {(q.kind === "single" || q.kind === "tf" || q.kind === "predict" || q.kind === "bug") && (
        <div className="grid gap-1 sm:grid-cols-2">
          {q.options!.map((o, i) => (
            <label key={i} className={"flex cursor-pointer items-start gap-2 rounded-lg border p-2 text-sm dark:border-slate-700 " + (choice === i ? "border-blue-500 bg-blue-50 dark:bg-blue-950" : "")}>
              <input type="radio" name={q.id} checked={choice === i} onChange={() => { setChoice(i); setChecked(null); }} className="mt-1" />
              <span className="font-mono whitespace-pre-wrap">{o}</span>
            </label>
          ))}
        </div>
      )}
      {(q.kind === "fill" || q.kind === "math") && <input className="input font-mono" value={text} onChange={(e) => { setText(e.target.value); setChecked(null); }} placeholder="輸入答案" />}
      {q.kind === "order" && (
        <div className="space-y-1">
          {ord.map((l, i) => (
            <div key={i} className="flex items-center gap-1">
              <button className="btn btn-sm" onClick={() => move(i, -1)} aria-label="上移"><ArrowUp size={12} /></button>
              <button className="btn btn-sm" onClick={() => move(i, 1)} aria-label="下移"><ArrowDown size={12} /></button>
              <pre className="min-w-0 flex-1 overflow-x-auto rounded border border-slate-300 bg-slate-50 px-2 py-1 font-mono text-sm dark:border-slate-600 dark:bg-slate-800">{l}</pre>
            </div>
          ))}
        </div>
      )}
      <div className="mt-2 flex items-center gap-2">
        <button className="btn btn-primary btn-sm" onClick={check} disabled={(q.kind === "single" || q.kind === "tf" || q.kind === "predict" || q.kind === "bug") && choice === null}>檢查答案</button>
        {q.kind === "order" && <button className="btn btn-sm" onClick={() => { setOrd(initial); setChecked(null); }}><RotateCcw size={12} />重新排列</button>}
      </div>
      {checked !== null && (
        <div className={"mt-2 " + (checked ? "note-ok" : "note-err")}>
          <div className="flex items-center gap-1 font-semibold">{checked ? <><CheckCircle2 size={14} />答對了！</> : <><XCircle size={14} />還不對，看看解析再試一次。</>}</div>
          {!checked && (q.kind === "fill" || q.kind === "math") && <div className="text-sm">參考答案：<code className="code">{(q.answer as string[])[0]}</code></div>}
          {!checked && q.kind === "order" && <pre className="pre mt-1">{(q.answer as string[]).join("\n")}</pre>}
          {!checked && q.options && <div className="text-sm">正確答案：{q.options[q.answer as number]}</div>}
          <div className="mt-1 text-sm"><Rich text={"**解析：** " + q.explanation} /></div>
        </div>
      )}
    </div>
  );
}

export default function Quiz({ questions, results, onResult }: { questions: QuizQuestion[]; results: Record<string, boolean>; onResult: (id: string, ok: boolean) => void }) {
  const correct = questions.filter((q) => results[q.id]).length;
  return (
    <div className="space-y-3">
      <div className="text-sm">目前答對 <strong>{correct}</strong> / {questions.length} 題（答對 5 題以上視為完成觀念測驗）</div>
      {questions.map((q, i) => <Question key={q.id} q={q} n={i + 1} prev={results[q.id]} onResult={(ok) => onResult(q.id, ok)} />)}
    </div>
  );
}
