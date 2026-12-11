// 教材內容（受信任的題庫文字）的小型排版器：段落、清單、表格、程式區塊、粗體、行內程式、KaTeX 公式。
// 注意：只用於網站本身的教材，不可用來顯示學生或匯入的內容。
import katex from "katex";
import React from "react";

function tex(s: string, display: boolean) {
  try { return katex.renderToString(s, { displayMode: display, throwOnError: false, strict: false }); } catch { return s; }
}

function inline(text: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /(\$[^$]+\$|`[^`]+`|\*\*[^*]+\*\*)/g;
  let last = 0; let m: RegExpExecArray | null; let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    if (t.startsWith("$")) out.push(<span key={k++} dangerouslySetInnerHTML={{ __html: tex(t.slice(1, -1), false) }} />);
    else if (t.startsWith("`")) out.push(<code key={k++} className="code">{t.slice(1, -1)}</code>);
    else out.push(<strong key={k++}>{t.slice(2, -2)}</strong>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Inline({ text }: { text: string }) { return <>{inline(text)}</>; }

export function Tex({ children, display = false }: { children: string; display?: boolean }) {
  return <span dangerouslySetInnerHTML={{ __html: tex(children, display) }} />;
}

export default function Rich({ text, className = "" }: { text: string; className?: string }) {
  const blocks: React.ReactNode[] = [];
  const lines = text.split("\n");
  let i = 0; let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const buf: string[] = []; i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      blocks.push(<pre key={k++} className="pre my-2">{buf.join("\n")}</pre>);
    } else if (line.startsWith("$$")) {
      const buf: string[] = [line.slice(2)];
      if (!line.slice(2).endsWith("$$")) { i++; while (i < lines.length && !lines[i].endsWith("$$")) buf.push(lines[i++]); buf.push(lines[i] ?? ""); }
      i++;
      const src = buf.join("\n").replace(/\$\$\s*$/, "");
      blocks.push(<div key={k++} dangerouslySetInnerHTML={{ __html: tex(src, true) }} />);
    } else if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        const cells = lines[i].split("|").slice(1, -1).map((c) => c.trim());
        if (!cells.every((c) => /^-+$/.test(c))) rows.push(cells);
        i++;
      }
      blocks.push(<div key={k++} className="overflow-x-auto"><table><thead><tr>{rows[0].map((c, j) => <th key={j}>{inline(c)}</th>)}</tr></thead>
        <tbody>{rows.slice(1).map((r, a) => <tr key={a}>{r.map((c, j) => <td key={j}>{inline(c)}</td>)}</tr>)}</tbody></table></div>);
    } else if (/^- /.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^- /.test(lines[i])) items.push(lines[i++].slice(2));
      blocks.push(<ul key={k++}>{items.map((t, j) => <li key={j}>{inline(t)}</li>)}</ul>);
    } else if (line.trim() === "") { i++; }
    else {
      const buf: string[] = [];
      while (i < lines.length && lines[i].trim() !== "" && !/^(- |\||```|\$\$)/.test(lines[i])) buf.push(lines[i++]);
      blocks.push(<p key={k++}>{inline(buf.join(" "))}</p>);
    }
  }
  return <div className={"rich " + className}>{blocks}</div>;
}
