// 排序互動實驗室的「教學模擬」引擎。
// 每一步都對應畫面上 Python 程式「正在執行的那一行」，並記錄執行完這一行後的變數狀態。
// 正確性：tests/sortlab.test.ts 會用 Pyodide 真正逐行追蹤同一段 Python 程式，
// 確認這裡產生的「行號順序」與最後結果完全相同。

export type AlgoKey = "bubble" | "bubbleOpt" | "selection" | "insertion";
export type Order = "asc" | "desc";

export interface SimStep {
  line: number;                 // 正在執行的程式行（1 起算）
  arr: number[];                // 執行完這一行後的串列
  vars: Record<string, string>; // 變數追蹤表（已格式化成字串）
  msg: string;                  // 白話說明
  compare?: [number, number];   // 正在比較的兩個位置（黃色）
  swap?: [number, number];      // 正在交換／移動的位置（紅色）
  sorted: boolean[];            // 已確定位置（綠色）
  pointers: Record<string, number>; // i、j、min_index… 指標位置
  held?: { value: number; at: number } | null; // 插入排序：手上拿著的值
  compareResult?: boolean;
  swapped?: boolean;
  comparisons: number;
  swaps: number;
  moves: number;                // 寫入串列元素的次數
}

export interface SimResult { code: string; steps: SimStep[]; final: number[]; comparisons: number; swaps: number; moves: number }

const fmtList = (a: number[]) => "[" + a.join(", ") + "]";

export function algoCode(algo: AlgoKey, data: number[], order: Order = "asc"): string {
  const L = fmtList(data);
  const gt = order === "asc" ? ">" : "<";
  const idx = order === "asc" ? "min_index" : "max_index";
  switch (algo) {
    case "bubble":
      return [
        `numbers = ${L}`,
        "n = len(numbers)",
        "for i in range(n - 1):",
        "    for j in range(n - i - 1):",
        `        if numbers[j] ${gt} numbers[j + 1]:`,
        "            numbers[j], numbers[j + 1] = numbers[j + 1], numbers[j]",
        "print(numbers)",
      ].join("\n");
    case "bubbleOpt":
      return [
        `numbers = ${L}`,
        "n = len(numbers)",
        "for i in range(n - 1):",
        "    swapped = False",
        "    for j in range(n - i - 1):",
        `        if numbers[j] ${gt} numbers[j + 1]:`,
        "            numbers[j], numbers[j + 1] = numbers[j + 1], numbers[j]",
        "            swapped = True",
        "    if not swapped:",
        "        break",
        "print(numbers)",
      ].join("\n");
    case "selection":
      return [
        `numbers = ${L}`,
        "n = len(numbers)",
        "for i in range(n - 1):",
        `    ${idx} = i`,
        "    for j in range(i + 1, n):",
        `        if numbers[j] ${order === "asc" ? "<" : ">"} numbers[${idx}]:`,
        `            ${idx} = j`,
        `    numbers[i], numbers[${idx}] = numbers[${idx}], numbers[i]`,
        "print(numbers)",
      ].join("\n");
    case "insertion":
      return [
        `numbers = ${L}`,
        "n = len(numbers)",
        "for i in range(1, n):",
        "    key_value = numbers[i]",
        "    j = i - 1",
        `    while j >= 0 and numbers[j] ${gt} key_value:`,
        "        numbers[j + 1] = numbers[j]",
        "        j -= 1",
        "    numbers[j + 1] = key_value",
        "print(numbers)",
      ].join("\n");
  }
}

class Rec {
  steps: SimStep[] = [];
  c = 0; s = 0; m = 0;
  sorted: boolean[];
  constructor(public a: number[]) { this.sorted = a.map(() => false); }
  push(line: number, msg: string, extra: Partial<SimStep> & { vars?: Record<string, string> } = {}) {
    this.steps.push({
      line, msg, arr: [...this.a], sorted: [...this.sorted], pointers: {}, vars: {},
      comparisons: this.c, swaps: this.s, moves: this.m, ...extra,
    } as SimStep);
  }
}

const better = (order: Order) => (x: number, y: number) => (order === "asc" ? x > y : x < y); // 「x 應該排在 y 後面」

function bubble(data: number[], order: Order, opt: boolean): SimResult {
  const r = new Rec([...data]); const a = r.a; const n = a.length; const after = better(order);
  const L = opt ? { init: 1, n: 2, fi: 3, sw0: 4, fj: 5, cmp: 6, swap: 7, sw1: 8, chk: 9, brk: 10, out: 11 }
                : { init: 1, n: 2, fi: 3, sw0: 0, fj: 4, cmp: 5, swap: 6, sw1: 0, chk: 0, brk: 0, out: 7 };
  const base = (i?: number, j?: number, extra: Record<string, string> = {}) => {
    const v: Record<string, string> = { numbers: fmtList(a), n: String(n) };
    if (i !== undefined) v.i = String(i);
    if (j !== undefined) { v.j = String(j); if (j + 1 < n) { v["numbers[j]"] = String(a[j]); v["numbers[j+1]"] = String(a[j + 1]); } }
    return { ...v, ...extra };
  };
  r.push(L.init, `建立串列 numbers，共有 ${n} 個數字。`, { vars: { numbers: fmtList(a) } });
  r.push(L.n, `n = len(numbers) = ${n}：記下總共有幾個數字。`, { vars: base() });
  let i = 0; let broke = false; let swapped = false;
  for (i = 0; ; i++) {
    if (i >= n - 1) { r.push(L.fi, `外層迴圈 range(n - 1) 已經跑完 ${n - 1} 輪，離開迴圈。`, { vars: base() }); break; }
    r.push(L.fi, `第 ${i + 1} 輪開始：i = ${i}。這一輪要把「剩下的最大值」推到右邊。`, { vars: base(i), pointers: {} });
    if (opt) { swapped = false; r.push(L.sw0, "swapped = False：先假設這一輪不會交換。", { vars: base(i, undefined, { swapped: "False" }) }); }
    const lim = n - i - 1;
    for (let j = 0; ; j++) {
      if (j >= lim) {
        r.push(L.fj, `內層迴圈 range(${lim}) 跑完了，這一輪比較了 ${lim} 次。`, { vars: base(i, undefined, opt ? { swapped: swapped ? "True" : "False" } : {}) });
        break;
      }
      r.push(L.fj, `j = ${j}：準備比較位置 ${j} 和 ${j + 1}。`, { vars: base(i, j, opt ? { swapped: swapped ? "True" : "False" } : {}), pointers: { j, "j+1": j + 1 }, compare: [j, j + 1] });
      r.c++;
      const need = after(a[j], a[j + 1]);
      r.push(L.cmp, `比較 numbers[${j}]=${a[j]} ${order === "asc" ? ">" : "<"} numbers[${j + 1}]=${a[j + 1]} → ${need ? "True，順序錯了，要交換" : "False，順序正確，不交換"}`,
        { vars: base(i, j, { "比較結果": need ? "True" : "False", ...(opt ? { swapped: swapped ? "True" : "False" } : {}) }), pointers: { j, "j+1": j + 1 }, compare: [j, j + 1], compareResult: need });
      if (need) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]]; r.s++; r.m += 2;
        r.push(L.swap, `交換！現在位置 ${j} 是 ${a[j]}，位置 ${j + 1} 是 ${a[j + 1]}。`, { vars: base(i, j, { "是否交換": "是", ...(opt ? { swapped: swapped ? "True" : "False" } : {}) }), pointers: { j, "j+1": j + 1 }, swap: [j, j + 1], swapped: true });
        if (opt) { swapped = true; r.push(L.sw1, "swapped = True：記錄這一輪有交換過。", { vars: base(i, j, { swapped: "True" }), pointers: { j, "j+1": j + 1 } }); }
      }
    }
    r.sorted[n - 1 - i] = true;
    if (i === n - 2) r.sorted[0] = true;
    if (opt) {
      r.push(L.chk, `檢查這一輪有沒有交換：swapped = ${swapped ? "True" : "False"}，not swapped = ${swapped ? "False" : "True"}。位置 ${n - 1 - i} 已確定。`, { vars: base(i, undefined, { swapped: swapped ? "True" : "False" }) });
      if (!swapped) {
        r.sorted = r.sorted.map(() => true);
        r.push(L.brk, "這一輪完全沒有交換 → 代表已經排好了，break 提早結束！", { vars: base(i, undefined, { swapped: "False" }) });
        broke = true; break;
      }
    } else {
      // 基礎版：位置已確定的訊息放在下一次外層迴圈那一步
    }
  }
  void broke;
  r.sorted = r.sorted.map(() => true);
  r.push(L.out, `輸出結果：${fmtList(a)}`, { vars: base() });
  return { code: algoCode(opt ? "bubbleOpt" : "bubble", data, order), steps: r.steps, final: [...a], comparisons: r.c, swaps: r.s, moves: r.m };
}

function selection(data: number[], order: Order): SimResult {
  const r = new Rec([...data]); const a = r.a; const n = a.length;
  const idx = order === "asc" ? "min_index" : "max_index"; const word = order === "asc" ? "最小" : "最大";
  const pick = (x: number, y: number) => (order === "asc" ? x < y : x > y);
  const base = (i?: number, j?: number, m?: number) => {
    const v: Record<string, string> = { numbers: fmtList(a), n: String(n) };
    if (i !== undefined) v.i = String(i);
    if (m !== undefined) { v[idx] = String(m); v[`numbers[${idx}]`] = String(a[m]); }
    if (j !== undefined) { v.j = String(j); v["numbers[j]"] = String(a[j]); }
    return v;
  };
  r.push(1, `建立串列 numbers，共有 ${n} 個數字。`, { vars: { numbers: fmtList(a) } });
  r.push(2, `n = ${n}`, { vars: base() });
  for (let i = 0; ; i++) {
    if (i >= n - 1) { r.push(3, "外層迴圈跑完，離開。", { vars: base() }); break; }
    r.push(3, `第 ${i + 1} 輪：i = ${i}，要找出「位置 ${i} 之後」${word}的數字，放到位置 ${i}。`, { vars: base(i), pointers: { i } });
    let m = i;
    r.push(4, `先假設位置 ${i} 的 ${a[i]} 是${word}的：${idx} = ${i}。`, { vars: base(i, undefined, m), pointers: { i, [idx]: m } });
    for (let j = i + 1; ; j++) {
      if (j >= n) { r.push(5, `搜尋完畢，${word}值是位置 ${m} 的 ${a[m]}。`, { vars: base(i, undefined, m), pointers: { i, [idx]: m } }); break; }
      r.push(5, `j = ${j}：看看位置 ${j}。`, { vars: base(i, j, m), pointers: { i, j, [idx]: m }, compare: [j, m] });
      r.c++;
      const b = pick(a[j], a[m]);
      r.push(6, `比較 numbers[${j}]=${a[j]} ${order === "asc" ? "<" : ">"} numbers[${idx}]=${a[m]} → ${b ? "True，找到更" + (order === "asc" ? "小" : "大") + "的！" : "False，不用更新"}`, { vars: { ...base(i, j, m), "比較結果": b ? "True" : "False" }, pointers: { i, j, [idx]: m }, compare: [j, m], compareResult: b });
      if (b) { m = j; r.push(7, `更新 ${idx} = ${j}（目前${word}的是 ${a[m]}）。`, { vars: base(i, j, m), pointers: { i, j, [idx]: m } }); }
    }
    const diff = m !== i;
    [a[i], a[m]] = [a[m], a[i]]; r.m += 2; if (diff) r.s++;
    r.sorted[i] = true; if (i === n - 2) r.sorted[n - 1] = true;
    r.push(8, diff ? `把${word}值 ${a[i]} 和位置 ${i} 交換。位置 ${i} 確定了！` : `${word}值本來就在位置 ${i}，自己和自己交換（內容不變）。位置 ${i} 確定了！`, { vars: { ...base(i, undefined, m), "是否交換": diff ? "是" : "否（同一位置）" }, pointers: { i, [idx]: m }, swap: [i, m], swapped: diff });
  }
  r.sorted = r.sorted.map(() => true);
  r.push(n >= 1 ? 9 : 9, `輸出結果：${fmtList(a)}`, { vars: base() });
  return { code: algoCode("selection", data, order), steps: r.steps, final: [...a], comparisons: r.c, swaps: r.s, moves: r.m };
}

function insertion(data: number[], order: Order): SimResult {
  const r = new Rec([...data]); const a = r.a; const n = a.length; const after = better(order);
  const sym = order === "asc" ? ">" : "<";
  const base = (i?: number, j?: number, key?: number) => {
    const v: Record<string, string> = { numbers: fmtList(a), n: String(n) };
    if (i !== undefined) v.i = String(i);
    if (key !== undefined) v.key_value = String(key);
    if (j !== undefined) { v.j = String(j); v["numbers[j]"] = j >= 0 ? String(a[j]) : "（j < 0，不讀取）"; }
    return v;
  };
  const sortedUpTo = (k: number) => a.map((_, t) => t <= k);
  r.push(1, `建立串列 numbers，共有 ${n} 個數字。`, { vars: { numbers: fmtList(a) } });
  r.push(2, `n = ${n}`, { vars: base() });
  for (let i = 1; ; i++) {
    if (i >= n) { r.push(3, "外層迴圈跑完，離開。", { vars: base(), sorted: a.map(() => true) }); break; }
    r.push(3, `第 ${i} 輪：i = ${i}。左邊位置 0～${i - 1} 已經排好，現在處理位置 ${i}。`, { vars: base(i), pointers: { i }, sorted: sortedUpTo(i - 1) });
    const key = a[i];
    r.push(4, `把 numbers[${i}] = ${key} 拿在手上（key_value = ${key}），它的格子可以被覆蓋了。`, { vars: base(i, undefined, key), pointers: { i }, held: { value: key, at: i }, sorted: sortedUpTo(i - 1) });
    let j = i - 1;
    r.push(5, `j = i - 1 = ${j}：從左邊最近的一張牌開始比較。`, { vars: base(i, j, key), pointers: { i, j }, held: { value: key, at: j + 1 }, sorted: sortedUpTo(i - 1) });
    for (;;) {
      const inRange = j >= 0;
      let need = false;
      if (inRange) { r.c++; need = after(a[j], key); }
      r.push(6, inRange ? `檢查 j >= 0（${j} >= 0 → True）and numbers[${j}]=${a[j]} ${sym} ${key} → ${need ? "True，要把 " + a[j] + " 往右移" : "False，找到位置了"}`
        : `j = ${j}，j >= 0 是 False → 已經到最左邊，and 後面不再檢查（不會讀取 numbers[-1]）`,
        { vars: { ...base(i, j, key), "條件結果": need ? "True" : "False" }, pointers: { i, j }, compare: inRange ? [j, j + 1] : undefined, compareResult: need, held: { value: key, at: j + 1 }, sorted: sortedUpTo(i - 1) });
      if (!need) break;
      a[j + 1] = a[j]; r.m++;
      r.push(7, `把 ${a[j]} 往右移一格（複製到位置 ${j + 1}）。注意這是「移動」不是「交換」。`, { vars: base(i, j, key), pointers: { i, j }, swap: [j, j + 1], held: { value: key, at: j }, sorted: sortedUpTo(i - 1) });
      j -= 1;
      r.push(8, `j -= 1 → j = ${j}，繼續往左看。`, { vars: base(i, j, key), pointers: { i, j }, held: { value: key, at: j + 1 }, sorted: sortedUpTo(i - 1) });
    }
    a[j + 1] = key; r.m++;
    r.push(9, `把手上的 ${key} 放進位置 j + 1 = ${j + 1}。現在位置 0～${i} 都排好了。`, { vars: base(i, j, key), pointers: { i, "j+1": j + 1 }, swap: [j + 1, j + 1], held: null, sorted: sortedUpTo(i) });
  }
  r.push(10, `輸出結果：${fmtList(a)}`, { vars: base(), sorted: a.map(() => true) });
  return { code: algoCode("insertion", data, order), steps: r.steps, final: [...a], comparisons: r.c, swaps: r.s, moves: r.m };
}

export function simulate(algo: AlgoKey, data: number[], order: Order = "asc"): SimResult {
  if (algo === "bubble") return bubble(data, order, false);
  if (algo === "bubbleOpt") return bubble(data, order, true);
  if (algo === "selection") return selection(data, order);
  return insertion(data, order);
}

export const ALGO_NAMES: Record<AlgoKey, string> = {
  bubble: "氣泡排序（基礎版）", bubbleOpt: "氣泡排序（提早結束版）", selection: "選擇排序", insertion: "插入排序",
};

/** 字串比較的逐字過程（Python 依 Unicode 編碼逐字比較） */
export function compareStrings(x: string, y: string) {
  const steps: { pos: number; a?: string; b?: string; ca?: number; cb?: number; verdict: "same" | "less" | "greater" | "shorter" | "longer" | "equal" }[] = [];
  const n = Math.max(x.length, y.length);
  for (let k = 0; k < n; k++) {
    const a = x[k], b = y[k];
    if (a === undefined) { steps.push({ pos: k, b, cb: b!.codePointAt(0), verdict: "shorter" }); return { steps, less: true }; }
    if (b === undefined) { steps.push({ pos: k, a, ca: a.codePointAt(0), verdict: "longer" }); return { steps, less: false }; }
    const ca = a.codePointAt(0)!, cb = b.codePointAt(0)!;
    if (ca === cb) { steps.push({ pos: k, a, b, ca, cb, verdict: "same" }); continue; }
    steps.push({ pos: k, a, b, ca, cb, verdict: ca < cb ? "less" : "greater" });
    return { steps, less: ca < cb };
  }
  steps.push({ pos: n, verdict: "equal" });
  return { steps, less: false };
}

/** Python tuple 的比較：由左到右，第一個不同的元素決定大小 */
export function compareTuples(x: number[], y: number[]) {
  const steps: { pos: number; a: number; b: number; verdict: "same" | "less" | "greater" }[] = [];
  for (let k = 0; k < Math.min(x.length, y.length); k++) {
    if (x[k] === y[k]) { steps.push({ pos: k, a: x[k], b: y[k], verdict: "same" }); continue; }
    steps.push({ pos: k, a: x[k], b: y[k], verdict: x[k] < y[k] ? "less" : "greater" });
    return { steps, result: x[k] < y[k] ? -1 : 1 };
  }
  return { steps, result: x.length === y.length ? 0 : x.length < y.length ? -1 : 1 };
}

/** 穩定排序（與 Python sorted 相同的穩定性），用 key 回傳 number 或 number[] */
export function stableSortBy<T>(items: T[], key: (x: T) => number | number[], reverse = false): T[] {
  const arr = items.map((x, i) => ({ x, i, k: key(x) }));
  const cmp = (p: number | number[], q: number | number[]) => {
    if (typeof p === "number" && typeof q === "number") return p - q;
    return compareTuples(p as number[], q as number[]).result;
  };
  // Python 的 reverse=True 也是穩定的：相等元素維持原本順序
  arr.sort((u, v) => { const c = cmp(u.k, v.k); return c !== 0 ? (reverse ? -c : c) : u.i - v.i; });
  return arr.map((a) => a.x);
}

export const SCENARIOS: Record<string, { label: string; make: (n: number) => number[] }> = {
  random: { label: "隨機排列", make: (n) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 99)) },
  sorted: { label: "已經排序完成", make: (n) => Array.from({ length: n }, (_, i) => (i + 1) * 5) },
  reversed: { label: "完全反向排列", make: (n) => Array.from({ length: n }, (_, i) => (n - i) * 5) },
  nearly: { label: "幾乎排序完成", make: (n) => { const a = Array.from({ length: n }, (_, i) => (i + 1) * 5); if (n > 3) [a[1], a[2]] = [a[2], a[1]]; return a; } },
  dup: { label: "含有重複數字", make: (n) => Array.from({ length: n }, (_, i) => [7, 3, 7, 1, 3, 9, 1, 5][i % 8]) },
};
