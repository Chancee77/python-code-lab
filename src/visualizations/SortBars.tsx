import type { SortStep } from "../sorting/algorithms";
import { COLORS } from "./shared";

export default function SortBars({ step, labels, height = 170 }: { step: SortStep<number>; labels?: string[]; height?: number }) {
  const max = Math.max(1, ...step.arr);
  return (
    <div className="flex items-end gap-1 overflow-x-auto" style={{ height: height + 36 }}>
      {step.arr.map((v, i) => {
        const sorted = (step.sortedFrom !== undefined && i >= step.sortedFrom) || (step.sortedUntil !== undefined && i < step.sortedUntil);
        const cmp = step.compare?.includes(i);
        const sw = step.swap?.includes(i);
        const color = sw ? COLORS.warn : cmp ? COLORS.cur : i === step.minIdx ? COLORS.math : i === step.key ? COLORS.math : sorted ? COLORS.ok : COLORS.idle;
        return (
          <div key={i} className="flex min-w-7 flex-1 flex-col items-center" style={{ maxWidth: 52 }}>
            <div className="font-mono text-[11px] font-semibold">{v}</div>
            <div className="w-full rounded-t transition-all duration-200" style={{ height: Math.max(3, (v / max) * height), background: color }} />
            <div className="text-[10px] muted">{labels?.[i] ?? i}</div>
          </div>
        );
      })}
    </div>
  );
}

export function SortLegend() {
  return (
    <div className="flex flex-wrap gap-3 text-xs">
      <span style={{ color: COLORS.cur }}>■ 藍：正在比較</span><span style={{ color: COLORS.warn }}>■ 橘：交換</span>
      <span style={{ color: COLORS.math }}>■ 紫：候選／正在插入</span><span style={{ color: COLORS.ok }}>■ 綠：已確定位置</span><span style={{ color: COLORS.idle }}>■ 灰：未排序</span>
    </div>
  );
}
