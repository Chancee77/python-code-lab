// 排序演算法的步驟產生器（純函數，可單元測試）。每一步是一個快照，供動畫使用。
export type Cmp = (a: number, b: number) => number;
export interface SortStep<T> {
  arr: T[];
  compare?: [number, number];
  swap?: [number, number];
  sortedFrom?: number;      // bubble：此索引之後已排好
  sortedUntil?: number;     // selection/insertion：此索引之前已排好
  key?: number;             // insertion 正在插入的值的位置
  minIdx?: number;          // selection 目前最小（或最大）的位置
  msg: string;
  comparisons: number;
  swaps: number;
}

export function bubbleSteps<T>(input: T[], before: (a: T, b: T) => boolean, show: (x: T) => string = String): SortStep<T>[] {
  const a = [...input]; const n = a.length; const out: SortStep<T>[] = [];
  let c = 0, s = 0;
  out.push({ arr: [...a], msg: "開始泡沫排序：每一輪把相鄰兩個比較，順序錯就交換。", comparisons: 0, swaps: 0, sortedFrom: n });
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - i; j++) {
      c++;
      const need = before(a[j + 1], a[j]);
      out.push({ arr: [...a], compare: [j, j + 1], msg: `第 ${i + 1} 輪：比較 ${show(a[j])} 和 ${show(a[j + 1])}，${need ? "順序錯 → 交換" : "順序對 → 不動"}`, comparisons: c, swaps: s, sortedFrom: n - i });
      if (need) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; s++; swapped = true; out.push({ arr: [...a], swap: [j, j + 1], msg: `交換完成`, comparisons: c, swaps: s, sortedFrom: n - i }); }
    }
    out.push({ arr: [...a], msg: `第 ${i + 1} 輪結束：位置 ${n - 1 - i} 已確定。`, comparisons: c, swaps: s, sortedFrom: n - 1 - i });
    if (!swapped) { out.push({ arr: [...a], msg: "這一輪完全沒有交換 → 已經排好，可以提早結束（優化版）。", comparisons: c, swaps: s, sortedFrom: 0 }); break; }
  }
  out.push({ arr: [...a], msg: "排序完成！", comparisons: c, swaps: s, sortedFrom: 0 });
  return out;
}

export function selectionSteps<T>(input: T[], before: (a: T, b: T) => boolean, show: (x: T) => string = String): SortStep<T>[] {
  const a = [...input]; const n = a.length; const out: SortStep<T>[] = [];
  let c = 0, s = 0;
  out.push({ arr: [...a], msg: "開始選擇排序：每一輪從未排序部分選出最前面應該放的那一個。", comparisons: 0, swaps: 0, sortedUntil: 0 });
  for (let i = 0; i < n - 1; i++) {
    let m = i;
    for (let j = i + 1; j < n; j++) {
      c++;
      const better = before(a[j], a[m]);
      out.push({ arr: [...a], compare: [m, j], minIdx: m, msg: `第 ${i + 1} 輪：目前候選 ${show(a[m])}，和 ${show(a[j])} 比較${better ? " → 換成新候選" : ""}`, comparisons: c, swaps: s, sortedUntil: i });
      if (better) m = j;
    }
    if (m !== i) { [a[i], a[m]] = [a[m], a[i]]; s++; }
    out.push({ arr: [...a], swap: m !== i ? [i, m] : undefined, msg: m !== i ? `把 ${show(a[i])} 放到位置 ${i}` : `位置 ${i} 本來就是對的，不用交換`, comparisons: c, swaps: s, sortedUntil: i + 1 });
  }
  out.push({ arr: [...a], msg: "排序完成！", comparisons: c, swaps: s, sortedUntil: n });
  return out;
}

export function insertionSteps<T>(input: T[], before: (a: T, b: T) => boolean, show: (x: T) => string = String): SortStep<T>[] {
  const a = [...input]; const n = a.length; const out: SortStep<T>[] = [];
  let c = 0, s = 0;
  out.push({ arr: [...a], msg: "開始插入排序：像整理撲克牌，把每張新牌插到前面已排好的位置。", comparisons: 0, swaps: 0, sortedUntil: 1 });
  for (let i = 1; i < n; i++) {
    let j = i;
    out.push({ arr: [...a], key: i, msg: `拿起 ${show(a[i])}，準備往前插入`, comparisons: c, swaps: s, sortedUntil: i });
    while (j > 0) {
      c++;
      const need = before(a[j], a[j - 1]);
      out.push({ arr: [...a], compare: [j - 1, j], key: j, msg: `比較 ${show(a[j - 1])} 和 ${show(a[j])}${need ? " → 往前移" : " → 位置找到了"}`, comparisons: c, swaps: s, sortedUntil: i });
      if (!need) break;
      [a[j], a[j - 1]] = [a[j - 1], a[j]]; s++; j--;
      out.push({ arr: [...a], swap: [j, j + 1], key: j, msg: "往前移一格", comparisons: c, swaps: s, sortedUntil: i });
    }
    out.push({ arr: [...a], msg: `前 ${i + 1} 個已排好`, comparisons: c, swaps: s, sortedUntil: i + 1 });
  }
  out.push({ arr: [...a], msg: "排序完成！", comparisons: c, swaps: s, sortedUntil: n });
  return out;
}

/** Python 字串比較（以 Unicode 編碼逐字比較），與 JavaScript 的 < 對 BMP 字元相同 */
export const pyStrLess = (a: string, b: string) => a < b;
