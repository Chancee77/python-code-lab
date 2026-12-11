import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { LESSONS } from "../lessons/catalog";
import { useStore } from "../hooks/useStore";
import { useExport } from "../hooks/useExport";
import { lessonStatus, fmtTime } from "../utils/progress";
import { isStale, notebookFileName } from "../services/notebookExporter";
import { parseNotebook, type ImportResult } from "../services/notebookImporter";
import { Modal } from "../components/common/ui";
import type { LessonId } from "../types";
import { Download, Upload, FileCheck2, Info } from "lucide-react";

const PRESETS: [string, LessonId[]][] = [
  ["第 13～16 題（預設）", ["13", "14", "15", "16"]],
  ["第 01～12 題（段考題庫）", ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"]],
  ["全部 16 題", LESSONS.map((l) => l.id)],
  ["排序單元（14～16）", ["14", "15", "16"]],
  ["清空", []],
];

type Conflict = "keep" | "overwrite" | "draft";

export default function AssignmentPage() {
  const { progress, update, assignment, setAssignment, profile, setProfile } = useStore();
  const exportNb = useExport();
  const [preview, setPreview] = useState<null | { ids: LessonId[]; kind: "selected" | "all" | "blank" }>(null);
  const [msg, setMsg] = useState("");
  const [imp, setImp] = useState<ImportResult | null>(null);
  const [impName, setImpName] = useState("");
  const [mapping, setMapping] = useState<Record<number, LessonId | "">>({});
  const [conflict, setConflict] = useState<Conflict>("draft");
  const fileRef = useRef<HTMLInputElement>(null);
  const sel = assignment.selected;
  const setSel = (ids: LessonId[]) => setAssignment({ ...assignment, selected: [...ids].sort() as LessonId[] });
  const totalScore = sel.reduce((s, id) => s + (assignment.scores[id] ?? 0), 0);
  const assignmentName = profile.assignmentName || "Python課堂作業";

  const warnings = (ids: LessonId[], kind: string) => {
    const w: string[] = [];
    if (kind === "blank") return ["空白作業：所有程式碼儲存格都是空的，不含任何作答。"];
    if (!profile.className || !profile.seat || !profile.name) w.push("基本資料不完整（班級／座號／姓名），檔名與檔案開頭會顯示「未填寫」。");
    ids.forEach((id) => {
      const m = LESSONS.find((l) => l.id === id)!; const p = progress[id]; const s = lessonStatus(m, p);
      if (!s.written) w.push(`第 ${id} 題尚未作答（會匯出空白程式儲存格）。`);
      else if (!p.judge) w.push(`第 ${id} 題尚未提交判題。`);
      else if (!s.judgeFresh) w.push(`第 ${id} 題判題後程式已修改，判題結果已過期。`);
      else if (!s.allPassed) w.push(`第 ${id} 題測資未全部通過（${s.passed}/${s.total}）。`);
      if (assignment.includeOutputs && s.written && isStale(p)) w.push(`第 ${id} 題的執行輸出已過期，不會匯出輸出。`);
    });
    return w;
  };

  const doExport = async () => {
    if (!preview) return;
    const name = await exportNb(preview.ids, preview.kind);
    setPreview(null);
    setMsg(`已下載：${name}`);
  };

  const onFile = async (f: File) => {
    setImpName(f.name);
    const text = await f.text();
    const r = parseNotebook(text);
    setImp(r);
    const m: Record<number, LessonId | ""> = {};
    r.cells.forEach((c) => { m[c.index] = c.lessonId ?? ""; });
    setMapping(m);
  };

  const applyImport = () => {
    if (!imp) return;
    const used = new Set<string>();
    let count = 0;
    for (const c of imp.cells) {
      const id = mapping[c.index];
      if (!id || used.has(id)) continue;
      used.add(id);
      const cur = progress[id];
      const now = Date.now();
      if (!cur.answerCode.trim()) { update(id, { answerCode: c.code, codeUpdatedAt: now }); count++; }
      else if (cur.answerCode === c.code) continue;
      else if (conflict === "overwrite") { update(id, (q) => ({ drafts: [{ code: q.answerCode, at: now, source: "匯入覆蓋前自動備份" }, ...q.drafts].slice(0, 10), answerCode: c.code, codeUpdatedAt: now })); count++; }
      else if (conflict === "draft") { update(id, (q) => ({ drafts: [{ code: c.code, at: now, source: `匯入自 ${impName}` }, ...q.drafts].slice(0, 10) })); count++; }
    }
    if (imp.fromCodeLab && imp.profile && !profile.name && imp.profile.name) setProfile({ ...profile, ...imp.profile, seat: String(imp.profile.seat ?? "") });
    setImp(null);
    setMsg(`匯入完成，共處理 ${count} 題（匯入的程式碼沒有被執行）。`);
  };

  const dupTargets = useMemo(() => {
    const seen: Record<string, number> = {};
    Object.values(mapping).forEach((v) => { if (v) seen[v] = (seen[v] ?? 0) + 1; });
    return new Set(Object.keys(seen).filter((k) => seen[k] > 1));
  }, [mapping]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">作業中心</h1>
      {msg && <div className="note-ok">{msg}</div>}
      <section className="card space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="h2">本次作業題目</h2>
          <span className="text-sm muted">已選 {sel.length} 題・總分 {totalScore} 分</span>
          <div className="ml-auto flex flex-wrap gap-1">{PRESETS.map(([l, ids]) => <button key={l} className="btn btn-sm" onClick={() => setSel(ids)}>{l}</button>)}</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left muted"><th className="p-1">選</th><th>題號</th><th>題目</th><th>配分</th><th>教學</th><th>測驗</th><th>程式</th><th>判題</th><th>最後修改</th><th>提示</th><th></th></tr></thead>
            <tbody>
              {LESSONS.map((m) => {
                const p = progress[m.id]; const s = lessonStatus(m, p); const on = sel.includes(m.id);
                return (
                  <tr key={m.id} className={"border-t border-slate-100 dark:border-slate-800 " + (on ? "bg-blue-50/50 dark:bg-blue-950/30" : "")}>
                    <td className="p-1"><input type="checkbox" checked={on} aria-label={`選擇第 ${m.id} 題`} onChange={() => setSel(on ? sel.filter((x) => x !== m.id) : [...sel, m.id])} /></td>
                    <td className="font-mono">{m.id}</td><td>{m.title}</td>
                    <td><input type="number" min={0} max={100} className="input w-16 !py-0.5" value={assignment.scores[m.id] ?? 0} onChange={(e) => setAssignment({ ...assignment, scores: { ...assignment.scores, [m.id]: Math.max(0, Math.min(100, Number(e.target.value) || 0)) } })} /></td>
                    <td className="text-xs">{s.readCount}/12</td>
                    <td className="text-xs">{s.quizCorrect} 對</td>
                    <td className="text-xs">{s.written ? "✓ 已寫" : "○ 未寫"}</td>
                    <td className="text-xs">{!p.judge ? "—" : !s.judgeFresh ? "⚠ 已過期" : s.allPassed ? "✓ 全對" : `✗ ${s.passed}/${s.total}`}</td>
                    <td className="text-xs muted">{fmtTime(p.codeUpdatedAt)}</td>
                    <td className="text-xs">{p.hintsShown ? `${p.hintsShown} 層${p.viewedAnswer ? "（看過答案）" : ""}` : "—"}</td>
                    <td><Link className="btn btn-sm" to={`/practice/${m.id}`}>作答</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
      <section className="card space-y-3">
        <h2 className="h2">匯出作業 Notebook（.ipynb）</h2>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-sm">作業名稱<input className="input" value={profile.assignmentName} onChange={(e) => setProfile({ ...profile, assignmentName: e.target.value })} placeholder="Python課堂作業" /></label>
          <div className="text-sm">檔名：<code className="code break-all">{notebookFileName(profile, assignmentName)}</code></div>
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-1"><input type="checkbox" checked={assignment.includeRecord} onChange={(e) => setAssignment({ ...assignment, includeRecord: e.target.checked })} />附上學習紀錄（判題結果、提示使用、反思）</label>
          <label className="flex items-center gap-1"><input type="checkbox" checked={assignment.includeOutputs} onChange={(e) => setAssignment({ ...assignment, includeOutputs: e.target.checked })} />附上最近一次執行輸出（程式修改後的過期輸出不會匯出）</label>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-primary" disabled={sel.length === 0} onClick={() => setPreview({ ids: sel, kind: "selected" })}><Download size={14} />下載本次作業（{sel.length} 題）</button>
          <button className="btn" onClick={() => setPreview({ ids: LESSONS.map((l) => l.id), kind: "all" })}><Download size={14} />下載全部 16 題</button>
          <button className="btn" disabled={sel.length === 0} onClick={() => setPreview({ ids: sel, kind: "blank" })}><Download size={14} />下載空白作業</button>
        </div>
        <p className="text-xs muted">單題下載請到各題實作區按「下載單題 Notebook」。每一題的程式碼儲存格只包含你在「獨立實作」區寫的程式，教師參考答案永遠不會被放進去。</p>
        <div className="note-info text-sm">
          <div className="flex items-center gap-1 font-semibold"><Info size={14} />如何繳交到 Google Classroom</div>
          <ol className="list-decimal pl-5">
            <li>按上方按鈕下載 .ipynb 檔（會存到電腦的「下載」資料夾）。</li>
            <li>（建議）在 Google Colab 開啟檔案，按「執行全部」確認結果。</li>
            <li>到 Google Classroom 的作業頁面 → 新增或建立 → 檔案 → 選擇剛剛下載的 .ipynb。</li>
            <li>按「繳交」。本網站<strong>不會</strong>自動上傳，一定要自己完成這一步。</li>
          </ol>
        </div>
      </section>
      <section className="card space-y-3">
        <h2 className="h2">匯入 Notebook（還原備份）</h2>
        <p className="text-sm">可以匯入之前下載的作業 Notebook，把程式碼放回正式作業區。<strong>匯入的程式碼不會被自動執行</strong>，Notebook 裡的輸出（包含 HTML）也不會被顯示。</p>
        <input ref={fileRef} type="file" accept=".ipynb,application/json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
        <button className="btn" onClick={() => fileRef.current?.click()}><Upload size={14} />選擇 .ipynb 檔案</button>
      </section>

      <Modal open={!!preview} onClose={() => setPreview(null)} title="下載前檢查" wide>
        {preview && (
          <div className="space-y-3">
            <div className="text-sm">檔名：<code className="code break-all">{notebookFileName(profile, assignmentName, preview.kind === "blank" ? "空白作業" : "")}</code></div>
            <div className="text-sm">題目：{preview.ids.join("、")}（共 {preview.ids.length} 題）</div>
            {(() => { const w = warnings(preview.ids, preview.kind); return w.length ? <div className="note-warn"><div className="font-semibold">提醒（不影響下載）</div><ul className="list-disc pl-5 text-sm">{w.map((x) => <li key={x}>{x}</li>)}</ul></div> : <div className="note-ok">檢查完成，沒有需要注意的地方。</div>; })()}
            <div className="max-h-72 space-y-2 overflow-auto rounded-lg border p-2 dark:border-slate-700">
              <div className="rounded bg-slate-50 p-2 text-xs dark:bg-slate-800">📝 作業資訊：{profile.className || "（未填寫）"} {profile.seat || ""} {profile.name || ""}・{assignmentName}</div>
              {preview.ids.map((id) => {
                const m = LESSONS.find((l) => l.id === id)!; const code = preview.kind === "blank" ? "" : progress[id].answerCode;
                return (
                  <div key={id} className="text-xs">
                    <div className="font-semibold">📄 第 {id} 題 {m.title}（{assignment.scores[id] ?? 0} 分）</div>
                    <pre className="pre max-h-24 text-xs">{code || "（空白程式儲存格）"}</pre>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end gap-2"><button className="btn" onClick={() => setPreview(null)}>取消</button><button className="btn btn-primary" onClick={doExport}><FileCheck2 size={14} />確認下載</button></div>
          </div>
        )}
      </Modal>

      <Modal open={!!imp} onClose={() => setImp(null)} title={`匯入預覽：${impName}`} wide>
        {imp && !imp.ok && <div className="note-err">{imp.error}</div>}
        {imp && imp.ok && (
          <div className="space-y-3">
            <div className={imp.fromCodeLab ? "note-ok" : "note-warn"}>{imp.fromCodeLab ? `這是 Python Code Lab 匯出的 Notebook（${imp.profile?.className ?? ""} ${imp.profile?.seat ?? ""} ${imp.profile?.name ?? ""}・${imp.assignmentName ?? ""}），已自動對應題號。` : "這個 Notebook 沒有本網站的題號資料，請手動選擇每個程式儲存格要放到哪一題（依標題「第XX題」推測的建議需要你確認）。"}</div>
            {imp.cells.length === 0 && <p className="muted">沒有找到任何程式碼儲存格。</p>}
            <div className="max-h-96 space-y-2 overflow-auto">
              {imp.cells.map((c) => (
                <div key={c.index} className="rounded-lg border p-2 text-xs dark:border-slate-700">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <span className="muted">儲存格 #{c.index + 1}{c.heading ? `・上方標題：${c.heading}` : ""}</span>
                    <select className="input ml-auto w-48 !py-0.5" value={mapping[c.index] ?? ""} onChange={(e) => setMapping({ ...mapping, [c.index]: e.target.value as LessonId | "" })} aria-label="對應題號">
                      <option value="">不匯入</option>
                      {LESSONS.map((l) => <option key={l.id} value={l.id}>第 {l.id} 題 {l.title}</option>)}
                    </select>
                    {!c.lessonId && c.suggested && mapping[c.index] !== c.suggested && <button className="btn btn-sm" onClick={() => setMapping({ ...mapping, [c.index]: c.suggested! })}>採用建議：第 {c.suggested} 題</button>}
                    {mapping[c.index] && dupTargets.has(mapping[c.index] as string) && <span className="text-red-600">⚠ 多個儲存格對應到同一題，只會匯入第一個</span>}
                    {mapping[c.index] && progress[mapping[c.index] as LessonId].answerCode.trim() && progress[mapping[c.index] as LessonId].answerCode !== c.code && <span className="text-amber-600">⚠ 此題已有不同的程式</span>}
                  </div>
                  <pre className="pre max-h-28 text-xs">{c.code || "（空白）"}</pre>
                </div>
              ))}
            </div>
            <fieldset className="text-sm"><legend className="font-semibold">若該題已經有程式：</legend>
              {([["draft", "保留目前程式，匯入的存成草稿（建議）"], ["keep", "保留目前程式，略過匯入"], ["overwrite", "用匯入的程式覆蓋（原本的會先存成草稿）"]] as const).map(([v, l]) => <label key={v} className="mr-4 inline-flex items-center gap-1"><input type="radio" name="conflict" checked={conflict === v} onChange={() => setConflict(v)} />{l}</label>)}
            </fieldset>
            <div className="flex justify-end gap-2"><button className="btn" onClick={() => setImp(null)}>取消</button><button className="btn btn-primary" onClick={applyImport} disabled={!Object.values(mapping).some(Boolean)}>確認匯入</button></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
