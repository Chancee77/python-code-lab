import { Lightbulb, Eye } from "lucide-react";
import CodeEditor from "../editor/CodeEditor";

const LEVEL = ["題目要求", "需要的觀念", "演算法步驟", "部分程式碼骨架", "完整參考答案"];

export default function Hints({ hints, answer, shown: shown0, onShow, allowAnswer = false }: { hints: string[]; answer: string; shown: number; onShow: (n: number) => void; allowAnswer?: boolean }) {
  const max = allowAnswer ? 5 : 4;
  const shown = Math.min(shown0, max);
  return (
    <div className="space-y-2">
      {Array.from({ length: shown }).map((_, i) => (
        <div key={i} className={i === 4 ? "note-warn" : "note-info"}>
          <div className="mb-1 flex items-center gap-1 text-xs font-bold"><Lightbulb size={12} />第 {i + 1} 層提示：{LEVEL[i]}</div>
          {i < 4 ? (i === 3 ? <pre className="pre text-xs">{hints[i]}</pre> : <p className="text-sm">{hints[i]}</p>) : (
            <>
              <p className="mb-1 text-sm">以下是教師參考答案，只供閱讀。查看答案不代表完成作業，系統也不會把它放進你的作答區。</p>
              <CodeEditor value={answer} readOnly height="220px" label="教師參考答案（唯讀）" />
            </>
          )}
        </div>
      ))}
      {!allowAnswer && shown >= 4 && <p className="text-xs muted">完整參考答案只在教師模式（需要老師的密碼）中顯示。</p>}
      {shown < max && (
        <button className="btn" onClick={() => onShow(shown + 1)}>
          {shown === 4 ? <><Eye size={14} />顯示完整參考答案（第 5 層）</> : <><Lightbulb size={14} />顯示第 {shown + 1} 層提示：{LEVEL[shown]}</>}
        </button>
      )}
    </div>
  );
}
