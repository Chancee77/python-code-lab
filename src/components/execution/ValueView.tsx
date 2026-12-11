import type { SerValue } from "../../services/pythonRunner";

const TYPE_ZH: Record<string, string> = { int: "整數 int", float: "浮點數 float", str: "字串 str", bool: "布林 bool", list: "串列 list", tuple: "元組 tuple", dict: "字典 dict", set: "集合 set", NoneType: "None", function: "函數", Decimal: "Decimal" };
export const typeZh = (t: string) => TYPE_ZH[t] ?? t;

export function valueText(v: SerValue): string {
  if (v.r !== undefined) return v.r;
  if (v.items) {
    const inner = v.items.map(valueText).join(", ") + (v.more ? ", …" : "");
    return v.t === "tuple" ? `(${inner}${v.items.length === 1 ? "," : ""})` : v.t === "list" ? `[${inner}]` : `{${inner}}`;
  }
  if (v.entries) return "{" + v.entries.map(([k, x]) => `${valueText(k)}: ${valueText(x)}`).join(", ") + (v.more ? ", …" : "") + "}";
  return "";
}

export default function ValueView({ v, highlight }: { v: SerValue; highlight?: boolean }) {
  if (v.items && (v.t === "list" || v.t === "tuple")) {
    return (
      <div className="flex flex-wrap gap-0.5">
        {v.items.map((x, i) => (
          <div key={i} className="flex flex-col items-center">
            <div className={"min-w-8 rounded border px-1.5 py-0.5 text-center font-mono text-xs " + (highlight ? "border-blue-400 bg-blue-50 dark:bg-blue-950" : "border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800")}>{valueText(x)}</div>
            <div className="text-[10px] muted">{i}</div>
          </div>
        ))}
        {v.items.length === 0 && <span className="font-mono text-xs muted">{v.t === "list" ? "[]（空串列）" : "()"}</span>}
        {!!v.more && <span className="self-center text-xs muted">…還有 {v.more} 個</span>}
      </div>
    );
  }
  if (v.entries) {
    return (
      <table className="text-xs">
        <tbody>
          <tr className="muted"><td className="pr-2">Key</td>{v.entries.map(([k], i) => <td key={i} className="border border-slate-300 px-1.5 text-center font-mono dark:border-slate-600">{valueText(k)}</td>)}</tr>
          <tr><td className="pr-2 muted">Value</td>{v.entries.map(([, x], i) => <td key={i} className="border border-slate-300 bg-violet-50 px-1.5 text-center font-mono dark:border-slate-600 dark:bg-violet-950">{valueText(x)}</td>)}</tr>
        </tbody>
      </table>
    );
  }
  return <span className={"font-mono text-sm " + (v.t === "str" ? "text-emerald-700 dark:text-emerald-300" : "")}>{valueText(v)}</span>;
}
