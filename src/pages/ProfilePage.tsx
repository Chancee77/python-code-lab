import { useState } from "react";
import { useStore } from "../hooks/useStore";
import { clearAllLocalData, markProfileSeen } from "../services/storageService";
import { notebookFileName } from "../services/notebookExporter";
import { Save, Trash2 } from "lucide-react";
import { Modal } from "../components/common/ui";

export default function ProfilePage() {
  const { profile, setProfile, flush } = useStore();
  const [f, setF] = useState(profile);
  const [msg, setMsg] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const set = (k: keyof typeof f, v: string) => setF({ ...f, [k]: v });
  const warn: string[] = [];
  if (!f.className.trim()) warn.push("尚未填寫班級");
  if (!f.seat.trim()) warn.push("尚未填寫座號");
  else if (!/^\d+$/.test(f.seat.trim())) warn.push("座號建議只用數字");
  if (!f.name.trim()) warn.push("尚未填寫姓名");
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <section className="card space-y-3">
        <h1 className="h2">學生基本資料</h1>
        <p className="text-sm muted">這些資料只存在這台電腦的瀏覽器中，不會上傳到任何伺服器。匯出作業 Notebook 時會自動帶入檔名與檔案開頭。</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm">班級<input className="input" value={f.className} onChange={(e) => set("className", e.target.value)} placeholder="例如 101" /></label>
          <label className="text-sm">座號（保留前導零，例如 05）<input className="input" inputMode="numeric" value={f.seat} onChange={(e) => set("seat", e.target.value)} placeholder="例如 05" /></label>
          <label className="text-sm">姓名<input className="input" value={f.name} onChange={(e) => set("name", e.target.value)} /></label>
          <label className="text-sm">課程名稱<input className="input" value={f.course} onChange={(e) => set("course", e.target.value)} /></label>
          <label className="text-sm sm:col-span-2">作業名稱<input className="input" value={f.assignmentName} onChange={(e) => set("assignmentName", e.target.value)} placeholder="例如 第二次段考練習" /></label>
        </div>
        {warn.length > 0 && <div className="note-warn text-sm">{warn.join("、")}（仍可儲存）</div>}
        <div className="text-sm">匯出檔名預覽：<code className="code">{notebookFileName(f, f.assignmentName || "Python課堂作業")}</code></div>
        <div className="flex items-center gap-2">
          <button className="btn btn-primary" onClick={async () => { setProfile({ ...f, seat: f.seat.trim(), className: f.className.trim(), name: f.name.trim() }); markProfileSeen(); await flush(); setMsg("已儲存"); setTimeout(() => setMsg(""), 2000); }}><Save size={14} />儲存</button>
          {msg && <span className="chip bg-emerald-100 text-emerald-800">{msg}</span>}
        </div>
      </section>
      <section className="card space-y-2">
        <h2 className="h2">共用電腦：清除本機資料</h2>
        <p className="text-sm">在電腦教室使用共用電腦時，下課前請先到「作業中心」下載 Notebook 備份，再清除本機資料，避免下一位同學看到你的作答。</p>
        <p className="text-sm muted">這個動作會刪除這個瀏覽器中本網站的所有資料（基本資料、16 題程式、草稿、判題結果、設定），<strong>無法復原</strong>。若只想重設某一題的程式，請到該題的實作區按「重設程式碼」。</p>
        <button className="btn btn-danger" onClick={() => { setTyped(""); setConfirmOpen(true); }}><Trash2 size={14} />清除本機所有資料</button>
      </section>
      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} title="確認清除所有本機資料">
        <p className="mb-2 text-sm">將刪除這個瀏覽器中的全部作答與設定，無法復原。請先確認已下載 Notebook 備份。</p>
        <label className="text-sm">請輸入「清除」兩個字以確認：<input className="input" value={typed} onChange={(e) => setTyped(e.target.value)} /></label>
        <div className="mt-3 flex justify-end gap-2">
          <button className="btn" onClick={() => setConfirmOpen(false)}>取消</button>
          <button className="btn btn-danger" disabled={typed.trim() !== "清除"} onClick={async () => { await clearAllLocalData(); location.hash = "#/home"; location.reload(); }}>確定清除</button>
        </div>
      </Modal>
    </div>
  );
}
