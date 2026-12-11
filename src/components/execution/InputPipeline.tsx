// Step 3：輸入資料視覺化（純 JavaScript 示範 Python 的字串處理步驟，標示為示範）
import { useState } from "react";
import type { InputPipeline as P } from "../../types";

function Boxes({ items, color = "slate", indexes, labels }: { items: string[]; color?: "slate" | "blue" | "amber" | "violet" | "emerald"; indexes?: (number | string)[]; labels?: string[] }) {
  const cls = { slate: "border-slate-300 bg-white dark:bg-slate-800 dark:border-slate-600", blue: "border-blue-400 bg-blue-50 dark:bg-blue-950", amber: "border-amber-400 bg-amber-50 dark:bg-amber-950", violet: "border-violet-400 bg-violet-50 dark:bg-violet-950", emerald: "border-emerald-400 bg-emerald-50 dark:bg-emerald-950" }[color];
  return (
    <div className="flex flex-wrap gap-1">
      {items.map((s, i) => (
        <div key={i} className="flex flex-col items-center">
          <div className={"min-w-9 rounded border-2 px-2 py-1 text-center font-mono text-sm " + cls + (labels?.[i] === "N" ? " !border-amber-500 !bg-amber-100 dark:!bg-amber-900" : "")}>{s === "" ? "␣" : s}</div>
          {indexes && <div className="text-[10px] muted">{indexes[i]}</div>}
          {labels?.[i] && <div className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">{labels[i]}</div>}
        </div>
      ))}
    </div>
  );
}

function Stage({ code, type, children, note }: { code: string; type: string; children: React.ReactNode; note?: string }) {
  return (
    <div className="grid gap-2 border-l-4 border-blue-400 pl-3 md:grid-cols-[240px_1fr]">
      <div><code className="code">{code}</code><div className="mt-1 text-xs muted">型態：{type}</div>{note && <div className="text-xs muted">{note}</div>}</div>
      <div className="overflow-x-auto">{children}</div>
    </div>
  );
}

const q = (s: string) => `'${s}'`;

export default function InputPipeline({ text, pipeline, note }: { text: string; pipeline: P; note: string }) {
  const [t, setT] = useState(text);
  const lines = t.replace(/\r/g, "").split("\n").filter((x, i, a) => !(i === a.length - 1 && x === ""));
  const first = lines[0] ?? "";
  const parts = first.split(/\s+/).filter(Boolean);
  const toInt = (s: string) => (/^-?\d+$/.test(s) ? String(parseInt(s, 10)) : "✗ ValueError");
  const toFloat = (s: string) => (/^-?\d+(\.\d+)?$/.test(s) ? String(parseFloat(s)) + (s.includes(".") ? "" : ".0") : "✗ ValueError");
  let body: React.ReactNode = null;
  if (pipeline === "oneLineInts") {
    const ints = parts.map(toInt);
    body = <>
      <Stage code="input()" type="str 字串"><span className="font-mono">{q(first)}</span></Stage>
      <Stage code=".split()" type="list 串列（裡面是字串）" note="依空白切開"><Boxes items={parts.map(q)} /></Stage>
      <Stage code="map(int, …) → list()" type="list 串列（裡面是整數）" note="每個字串轉成整數"><Boxes items={ints} color="blue" indexes={ints.map((_, i) => i)} labels={ints.map((_, i) => (i === 0 ? "N" : ""))} /></Stage>
      <Stage code="data[0]" type="int"><span className="font-mono">N = {ints[0]}</span>（資料數量，不是要處理的資料）</Stage>
      <Stage code="data[1:]" type="list 串列" note="切片：從索引 1 到最後"><Boxes items={ints.slice(1)} color="emerald" indexes={ints.slice(1).map((_, i) => i)} /></Stage>
    </>;
  } else if (pipeline === "twoInts") {
    body = <>
      <Stage code="input()" type="str"><span className="font-mono">{q(first)}</span></Stage>
      <Stage code=".split()" type="list[str]"><Boxes items={parts.map(q)} /></Stage>
      <Stage code="map(int, …)" type="兩個 int"><Boxes items={parts.map(toInt)} color="blue" /></Stage>
      <Stage code="a, b = …" type="多重指定" note="左右數量必須相同"><span className="font-mono">{parts.length === 2 ? `第一個變數 = ${toInt(parts[0])}，第二個變數 = ${toInt(parts[1])}` : `✗ 有 ${parts.length} 個值，無法拆成兩個變數（ValueError）`}</span></Stage>
    </>;
  } else if (pipeline === "oneInt") {
    body = <>
      <Stage code="input()" type="str"><span className="font-mono">{q(first)}</span></Stage>
      <Stage code="int(…)" type="int"><Boxes items={[toInt(first.trim())]} color="blue" /></Stage>
    </>;
  } else if (pipeline === "expression" || pipeline === "digitString") {
    const s = first.trim();
    const chars = [...s];
    body = <>
      <Stage code="input().strip()" type="str"><span className="font-mono">{q(s)}</span>（長度 {chars.length}）</Stage>
      <Stage code="正索引" type="每個字元一格"><Boxes items={chars} indexes={chars.map((_, i) => i)} /></Stage>
      <Stage code="負索引" type="從後面數回來"><Boxes items={chars} indexes={chars.map((_, i) => i - chars.length)} color="violet" /></Stage>
      {pipeline === "expression" ? <>
        <Stage code="s[:2]" type="str → int()"><Boxes items={chars.slice(0, 2)} color="blue" /> <span className="font-mono text-sm">→ {toInt(s.slice(0, 2))}</span></Stage>
        <Stage code="s[2]" type="str"><Boxes items={[chars[2] ?? ""]} color="amber" /></Stage>
        <Stage code="s[3:]" type="str → int()"><Boxes items={chars.slice(3)} color="blue" /> <span className="font-mono text-sm">→ {toInt(s.slice(3))}</span></Stage>
      </> : <Stage code="s[-5:]" type="str" note="不足五個就全部取"><Boxes items={chars.slice(-5)} color="emerald" /></Stage>}
    </>;
  } else if (pipeline === "floats") {
    body = <>
      <Stage code="input().split()" type="list[str]"><Boxes items={parts.map(q)} /></Stage>
      <Stage code="map(float, …)" type="六個 float"><Boxes items={parts.map(toFloat)} color="blue" labels={["x1", "y1", "z1", "x2", "y2", "z2"]} /></Stage>
    </>;
  } else if (pipeline === "multiLineNames") {
    body = <>
      <Stage code="第 1 次 input()" type="str → int()"><span className="font-mono">{q(first)} → N = {toInt(first.trim())}</span></Stage>
      {lines.slice(1).map((l, i) => <Stage key={i} code={`第 ${i + 2} 次 input()`} type="str（名字，不轉換）"><Boxes items={[q(l)]} color="emerald" /></Stage>)}
      <Stage code="names" type="list[str]"><Boxes items={lines.slice(1).map(q)} color="blue" indexes={lines.slice(1).map((_, i) => i)} /></Stage>
    </>;
  } else if (pipeline === "multiLineRows") {
    body = <>
      <Stage code="第 1 次 input()" type="int"><span className="font-mono">N = {toInt(first.trim())}</span></Stage>
      {lines.slice(1).map((l, i) => {
        const r = l.split(/\s+/).filter(Boolean).map(toInt);
        return <Stage key={i} code={`第 ${i + 2} 次 input().split() → map(int)`} type="list[int]（row）"><Boxes items={r} color="blue" indexes={r.map((_, j) => `row[${j}]`)} labels={["編號", "國", "英", "數", "物", "化"]} /></Stage>;
      })}
    </>;
  }
  return (
    <div className="space-y-3">
      <p className="text-sm">{note}</p>
      <label className="block text-sm font-medium">試著修改輸入資料，下方每個步驟會立即更新：</label>
      <textarea className="input h-24 font-mono" value={t} onChange={(e) => setT(e.target.value)} spellCheck={false} />
      <div className="space-y-3">{body}</div>
      <p className="text-xs muted">※ 這個區塊以示範方式說明 Python 每一步會得到什麼資料；真正執行請到「程式執行視覺化」或「實作」。</p>
    </div>
  );
}
