import { useMemo, useState } from "react";
import { Concept, LineNotes, Quiz, PracticeBox, TryCode, MistakeMini, Discuss, CheckLine, SL, Controls, useSteps } from "../ui";
import { TupleCompare, ListBoxes } from "../widgets";
import { stableSortBy, compareTuples } from "../engine";

// ================= Stage 8：key 與 lambda =================
type Stu = { name: string; chinese: number; math: number };
const STUDENTS: Stu[] = [{ name: "Wang", chinese: 88, math: 72 }, { name: "Chen", chinese: 75, math: 95 }, { name: "Lin", chinese: 92, math: 80 }, { name: "Huang", chinese: 70, math: 88 }];
const KEYS = {
  name: { label: "姓名", fn: "lambda s: s[0]", def: "def get_name(s):\n    return s[0]", get: (s: Stu) => s.name },
  chinese: { label: "國文", fn: "lambda s: s[1]", def: "def get_chinese(s):\n    return s[1]", get: (s: Stu) => s.chinese },
  math: { label: "數學", fn: "lambda s: s[2]", def: "def get_math(s):\n    return s[2]", get: (s: Stu) => s.math },
  total: { label: "總分", fn: "lambda s: s[1] + s[2]", def: "def get_total(s):\n    return s[1] + s[2]", get: (s: Stu) => s.chinese + s.math },
} as const;
type KK = keyof typeof KEYS;
const pyRows = "students = [\n    ('Wang', 88, 72),\n    ('Chen', 75, 95),\n    ('Lin', 92, 80),\n    ('Huang', 70, 88),\n]";

function KeyLab({ showLambda = true }: { showLambda?: boolean }) {
  const [k, setK] = useState<KK>("math");
  const [rev, setRev] = useState(true);
  const K = KEYS[k];
  const sorted = useMemo(() => {
    const keyed = STUDENTS.map((s) => ({ s, v: K.get(s) }));
    if (typeof keyed[0].v === "string") return [...keyed].sort((a, b) => ((a.v < b.v ? -1 : a.v > b.v ? 1 : 0) * (rev ? -1 : 1)));
    return stableSortBy(keyed, (x) => x.v as number, rev);
  }, [k, rev]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1"><span className="text-sm">排序依據：</span>{(Object.keys(KEYS) as KK[]).map((x) => <button key={x} className={"tab border border-slate-200 dark:border-slate-700 " + (x === k ? "tab-active" : "")} onClick={() => setK(x)}>按{KEYS[x].label}</button>)}
        <label className="ml-2 flex items-center gap-1 text-sm"><input type="checkbox" checked={rev} onChange={(e) => setRev(e.target.checked)} />reverse=True（由大到小）</label></div>
      <pre className="pre text-sm">{`sorted(students, key=${showLambda ? K.fn : "get_" + k}${rev ? ", reverse=True" : ""})`}</pre>
      <div className="grid gap-3 lg:grid-cols-3">
        <div><div className="text-sm font-semibold">① 原始資料</div><table className="w-full text-sm"><thead><tr><th>s[0] 姓名</th><th>s[1] 國文</th><th>s[2] 數學</th></tr></thead><tbody>{STUDENTS.map((s) => <tr key={s.name}><td>{s.name}</td><td>{s.chinese}</td><td>{s.math}</td></tr>)}</tbody></table></div>
        <div><div className="text-sm font-semibold">② 每筆資料丟進 key 函式，得到的排序依據</div><div className="space-y-1">{STUDENTS.map((s) => <div key={s.name} className="flex items-center gap-1 font-mono text-xs"><span className="rounded border px-1 dark:border-slate-600">('{s.name}', {s.chinese}, {s.math})</span>→<span className="rounded bg-violet-100 px-1 dark:bg-violet-900">key</span>→<b className={"rounded border-2 px-1 " + SL.cmp.soft}>{typeof K.get(s) === "string" ? `'${K.get(s)}'` : K.get(s)}</b></div>)}</div></div>
        <div><div className="text-sm font-semibold">③ 依照 key 值排序後的結果</div><ol className="list-decimal pl-5 text-sm">{sorted.map((x) => <li key={x.s.name} className="font-mono">('{x.s.name}', {x.s.chinese}, {x.s.math}) <span className="muted">← key = {String(x.v)}</span></li>)}</ol></div>
      </div>
      <p className="text-sm"><b>重點：</b>Python 只拿「key 函式的回傳值」（中間那一欄）來比大小，但排好後放的是<b>整筆原始資料</b>。</p>
    </div>
  );
}

export function Stage8() {
  return (
    <div className="space-y-4">
      <Concept id="s8-key" title="為什麼需要 key？" icon="🔑" parts={{
        life: <p className="text-lg">老師手上有一疊學生資料卡，每張寫著姓名、國文、數學。「幫我排序」——要依照什麼排？姓名？國文？數學？總分？<b>你必須告訴對方「排序依據」</b>。key 就是用來告訴 Python 這件事。</p>,
        plain: <div className="space-y-2"><p>當每筆資料有很多欄位（例如 <code className="code">('Wang', 88, 72)</code>），Python 不知道要比哪一個。</p><p><code className="code">key=</code> 要放一個<b>函式</b>：Python 會把<b>每一筆資料</b>丟進這個函式，用函式的<b>回傳值</b>來排序。</p></div>,
        picture: <KeyLab showLambda={false} />,
        hands: <KeyChooseGame />,
        syntax: <TryCode height="300px" code={pyRows + "\n\ndef get_math(s):\n    return s[2]\n\nprint(sorted(students, key=get_math, reverse=True))"} />,
        lines: <LineNotes full notes={[
          { code: "def get_math(s):", syntax: "def 定義函式", plain: "定義一個叫 get_math 的函式。s 是**參數**：呼叫時傳進來的那一筆學生資料。", why: "把「怎麼取得排序依據」寫成一個小工具。" },
          { code: "    return s[2]", syntax: "return 回傳", plain: "回傳這筆資料的索引 2，也就是數學成績。", vars: "s = ('Wang', 88, 72) → 回傳 72", ifDeleted: "沒有 return，函式會回傳 None，排序時會出現 TypeError。" },
          { code: "sorted(students, key=get_math, reverse=True)", syntax: "key 參數", plain: "把函式**本身**交給 sorted，讓它對每一筆資料呼叫。", why: "注意是 `key=get_math`，**沒有括號**。寫成 `get_math()` 是「立刻呼叫一次」，而且沒有給參數，會出錯。", mistake: "`key=get_math()` → TypeError: missing 1 required positional argument" },
        ]} />,
        mistakes: <MistakeMini items={[{ wrong: pyRows + "\ndef get_math(s):\n    return s[2]\nprint(sorted(students, key=get_math()))", right: pyRows + "\ndef get_math(s):\n    return s[2]\nprint(sorted(students, key=get_math))", why: "key 要的是「函式本身」，不能加括號立刻呼叫。" }]} />,
        quiz: <Quiz items={[
          { id: "s8q1", q: "key 參數要放什麼？", options: ["一個數字", "一個函式", "一個串列", "True 或 False"], answer: 1, why: "key 放函式，Python 會對每筆資料呼叫它。" },
          { id: "s8q2", q: "s = ('Lin', 92, 80)，s[1] 是？", options: ["'Lin'", "92", "80", "錯誤"], answer: 1, why: "索引 1 是第二個元素，國文 92。" },
          { id: "s8q3", q: "sorted(students, key=get_math) 排好後的每個元素是？", options: ["數學成績", "整筆學生資料", "姓名", "索引"], answer: 1, why: "key 只用來比較，結果放的還是整筆資料。" },
          { id: "s8q4", q: "key=get_math() 錯在哪裡？", options: ["沒有錯", "多了括號，變成立刻呼叫", "要寫 Key", "要加 reverse"], answer: 1, why: "要傳函式本身。" },
          { id: "s8q5", q: "依總分排序，key 函式應該回傳？", options: ["s[0]", "s[1] + s[2]", "s[1], s[2]", "len(s)"], answer: 1, why: "總分 = 國文 + 數學。" },
        ]} />,
        practice: <PracticeBox height="240px" task={{ id: "s8-p1", prompt: "用 def 寫一個 `get_chinese` 函式，依**國文**由高到低排序，印出每位學生的姓名（一行一個）。應該輸出 Lin、Wang、Chen、Huang。", starter: pyRows + "\n\n# 寫 get_chinese 函式\n\n# 排序並印出姓名\n", expected: "Lin\nWang\nChen\nHuang", hint: "def get_chinese(s):\n    return s[1]\nfor s in sorted(students, key=get_chinese, reverse=True):\n    print(s[0])" }} />,
      }} />

      <Concept id="s8-lambda" title="lambda：一行寫完的小函式" icon="λ" parts={{
        life: <p className="text-lg">便利貼和筆記本：def 像是在筆記本寫一整頁、還取了標題；<b>lambda</b> 像是一張<b>便利貼</b>，用一次就好，不用取名字。</p>,
        plain: <div className="space-y-2"><p className="font-mono text-lg">lambda 參數: 運算式</p><p>意思是：「給我一個<b>參數</b>，我回傳<b>冒號後面運算式</b>的結果」。不用寫 def、不用寫 return、也不用取名字。</p></div>,
        picture: <div className="grid gap-3 md:grid-cols-2"><div><div className="text-sm font-semibold">一般函式</div><pre className="pre text-sm">{"def get_math(s):\n    return s[2]\n\nsorted(students, key=get_math)"}</pre></div><div><div className="text-sm font-semibold">lambda（意思完全一樣）</div><pre className="pre text-sm">{"\n\n\nsorted(students, key=lambda s: s[2])"}</pre></div>
          <div className="md:col-span-2 grid grid-cols-3 gap-2 text-center text-sm"><div className="rounded border p-1 dark:border-slate-700"><code className="code">lambda</code><br />「我是小函式」</div><div className="rounded border p-1 dark:border-slate-700"><code className="code">s</code><br />參數（每筆資料）</div><div className="rounded border p-1 dark:border-slate-700"><code className="code">: s[2]</code><br />回傳值（排序依據）</div></div></div>,
        hands: <KeyLab />,
        syntax: <TryCode height="260px" code={pyRows + "\n\nprint(sorted(students, key=lambda s: s[2], reverse=True))\nprint(sorted(students, key=lambda s: s[1] + s[2], reverse=True))\n\nf = lambda s: s[2]\nprint(f(('Wang', 88, 72)))"} />,
        lines: <LineNotes notes={[
          { code: "key=lambda s: s[2]", syntax: "lambda 運算式", plain: "對每一筆 s，回傳 s[2]（數學）。", vars: "('Wang',88,72)→72\n('Chen',75,95)→95\n('Lin',92,80)→80\n('Huang',70,88)→88" },
          { code: "key=lambda s: s[1] + s[2]", syntax: "lambda 運算式", plain: "回傳國文＋數學的總分。" },
          { code: "f = lambda s: s[2]\nprint(f(('Wang', 88, 72)))", syntax: "呼叫 lambda", plain: "把 lambda 存起來也可以像函式一樣呼叫，印出 72。", why: "幫助你看見「資料丟進去，回傳排序依據」。" },
        ]} />,
        mistakes: <MistakeMini items={[{ wrong: pyRows + "\nprint(sorted(students, key=lambda s: return s[2]))", right: pyRows + "\nprint(sorted(students, key=lambda s: s[2]))", why: "lambda 冒號後面直接寫運算式，**不能**寫 return → SyntaxError。" }]} />,
        quiz: <Quiz items={[
          { id: "s8l1", q: "lambda x: x * 2 傳入 5 會回傳？", options: ["5", "10", "x * 2", "錯誤"], answer: 1, why: "回傳 5 * 2 = 10。" },
          { id: "s8l2", q: "lambda s: s[0] 是依照什麼排序？", options: ["第一個欄位", "第二個欄位", "長度", "總和"], answer: 0, why: "s[0] 是索引 0。" },
          { id: "s8l3", q: "lambda 裡可以寫 return 嗎？", options: ["可以", "不可以，冒號後面就是回傳值"], answer: 1, why: "lambda 自動回傳運算式結果。" },
          { id: "s8l4", q: "預測輸出", code: "data = [(1, 'b'), (2, 'a')]\nprint(sorted(data, key=lambda t: t[1]))", options: ["[(1, 'b'), (2, 'a')]", "[(2, 'a'), (1, 'b')]", "['a', 'b']", "錯誤"], answer: 1, why: "依照第二欄 'a' < 'b' 排序，結果放整筆 tuple。" },
          { id: "s8l5", q: "key=lambda s: s[2] 和下列哪個等價？", options: ["def f(s): return s[2]", "s[2]", "sorted(s[2])", "lambda: s[2]"], answer: 0, why: "lambda 就是沒有名字的小函式。" },
        ]} />,
        practice: <PracticeBox task={{ id: "s8-p2", prompt: "words = ['banana', 'kiwi', 'apple', 'fig']。用 `key=lambda w: len(w)` 依照字串長度由短到長排序並印出串列。", starter: "words = ['banana', 'kiwi', 'apple', 'fig']\n", expected: "['fig', 'kiwi', 'apple', 'banana']", hint: "print(sorted(words, key=lambda w: len(w)))" }} />,
      }} />
      <Discuss items={["什麼時候用 def 比較好？什麼時候用 lambda 比較好？", "key 函式回傳的值，會出現在排序結果裡嗎？"]} />
    </div>
  );
}

function KeyChooseGame() {
  const qs = [{ q: "要依照數學成績排序，key 函式要回傳？", opts: ["s[0]", "s[1]", "s[2]"], a: 2 }, { q: "要依照姓名排序，key 函式要回傳？", opts: ["s[0]", "s[1]", "s[2]"], a: 0 }, { q: "要依照總分排序，key 函式要回傳？", opts: ["s[1] + s[2]", "s[1], s[2]", "s"], a: 0 }];
  const [k, setK] = useState(0); const [c, setC] = useState<number | null>(null);
  return (
    <div className="space-y-2"><div className="font-mono text-sm">s = ('Wang', 88, 72)　→　s[0] 姓名、s[1] 國文、s[2] 數學</div><div>{qs[k].q}</div>
      <div className="flex gap-1">{qs[k].opts.map((o, i) => <button key={i} className="btn font-mono" onClick={() => setC(i)}>{o}</button>)}</div>
      {c !== null && <CheckLine ok={c === qs[k].a} okText="正確！" badText="再對照一下欄位的索引。" />}
      <button className="btn btn-sm" onClick={() => { setK((k + 1) % qs.length); setC(null); }}>下一題</button></div>
  );
}

// ================= Stage 9：多條件排序 =================
type Row = { id: number; s: number[] }; // 國英數物化
const SUBJ = ["國文", "英文", "數學", "物理", "化學"];
const INIT: Row[] = [
  { id: 1, s: [80, 80, 90, 75, 75] }, { id: 2, s: [85, 85, 85, 72, 73] }, { id: 3, s: [90, 70, 100, 70, 60] },
  { id: 4, s: [70, 90, 95, 70, 70] }, { id: 5, s: [60, 75, 88, 80, 77] },
];
const total = (r: Row) => r.s.reduce((a, b) => a + b, 0);
const RULES = {
  total: { label: "只看總分", key: (r: Row) => [total(r)], py: "key=lambda x: x[6]" },
  math: { label: "只看數學", key: (r: Row) => [r.s[2]], py: "key=lambda x: x[3]" },
  totalMath: { label: "總分優先、數學次之", key: (r: Row) => [total(r), r.s[2]], py: "key=lambda x: (x[6], x[3])" },
  mathTotal: { label: "數學優先、總分次之", key: (r: Row) => [r.s[2], total(r)], py: "key=lambda x: (x[3], x[6])" },
} as const;
type RK = keyof typeof RULES;

function RankingLab() {
  const [rows, setRows] = useState<Row[]>(INIT);
  const [rule, setRule] = useState<RK>("totalMath");
  const R = RULES[rule];
  const ranked = useMemo(() => stableSortBy(rows, (r) => R.key(r), true), [rows, rule]); // eslint-disable-line react-hooks/exhaustive-deps
  const pos = new Map(ranked.map((r, i) => [r.id, i]));
  const ties: string[] = [];
  for (let i = 1; i < ranked.length; i++) {
    const a = R.key(ranked[i - 1]), b = R.key(ranked[i]);
    if (a[0] === b[0]) {
      const c = compareTuples(a, b);
      if (c.result === 0) ties.push(`編號 ${ranked[i - 1].id} 和編號 ${ranked[i].id} 的所有排序條件都相同 → Python 的穩定排序會保留它們原本（輸入）的先後順序。原題沒有規定這種情況，不能自行加上「再比編號」的規則。`);
      else if (a.length > 1) ties.push(`編號 ${ranked[i - 1].id} 和編號 ${ranked[i].id} 第一條件都是 ${a[0]} → 比第二條件：${a[1]} > ${b[1]}，所以編號 ${ranked[i - 1].id} 在前。`);
      else ties.push(`編號 ${ranked[i - 1].id} 和編號 ${ranked[i].id} 都是 ${a[0]}，只有一個條件 → 保留原本順序（穩定排序）。`);
    }
  }
  const setScore = (id: number, k: number, v: number) => setRows(rows.map((r) => r.id === id ? { ...r, s: r.s.map((x, i) => (i === k ? Math.max(0, Math.min(100, v)) : x)) } : r));
  const ROW_H = 40;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1">{(Object.keys(RULES) as RK[]).map((k) => <button key={k} className={"tab border border-slate-200 dark:border-slate-700 " + (k === rule ? "tab-active" : "")} onClick={() => setRule(k)}>{RULES[k].label}</button>)}<button className="btn btn-sm ml-2" onClick={() => setRows(INIT)}>還原資料</button></div>
      <pre className="pre text-sm">{`sorted(students, ${R.py}, reverse=True)   # x = [編號, 國, 英, 數, 物, 化, 總分]`}</pre>
      <div className="grid gap-3 xl:grid-cols-2">
        <div className="min-w-0 overflow-x-auto"><div className="text-sm font-semibold">可編輯的成績表（輸入順序）</div>
          <table className="text-sm"><thead><tr><th>編號</th>{SUBJ.map((s) => <th key={s}>{s}</th>)}<th>總分</th></tr></thead><tbody>
            {rows.map((r) => <tr key={r.id}><td className="font-mono">{r.id}</td>{r.s.map((v, k) => <td key={k}><input type="number" min={0} max={100} className={"w-14 rounded border px-1 text-center dark:border-slate-600 dark:bg-slate-800 " + (k === 2 ? "font-bold" : "")} value={v} onChange={(e) => setScore(r.id, k, Number(e.target.value))} aria-label={`編號 ${r.id} ${SUBJ[k]}`} /></td>)}<td className="font-mono font-bold">{total(r)}</td></tr>)}
          </tbody></table></div>
        <div className="min-w-0"><div className="text-sm font-semibold">排名（會用動畫移動到新名次）</div>
          <div className="relative" style={{ height: rows.length * ROW_H }}>
            {rows.map((r) => { const p = pos.get(r.id)!; const k = R.key(r); return (
              <div key={r.id} className="sl-row absolute left-0 right-0 flex items-center gap-2 rounded-lg border bg-white px-2 dark:border-slate-700 dark:bg-slate-800" style={{ height: ROW_H - 4, transform: `translateY(${p * ROW_H}px)` }}>
                <b className="w-16 shrink-0 whitespace-nowrap">第 {p + 1} 名</b><span className="font-mono">編號 {r.id}</span><span className="ml-auto truncate font-mono text-xs">排序依據 ({k.join(", ")})</span>
              </div>); })}
          </div></div>
      </div>
      {ties.length > 0 && <div className="note-info space-y-1 text-sm">{ties.map((t, i) => <div key={i}>⚖️ {t}</div>)}</div>}
      <p className="text-xs muted">試試看：把編號 1 的數學改成 80，看看它和編號 2 誰在前面；或把兩個人的分數改成完全一樣。</p>
    </div>
  );
}

export function Stage9() {
  return (
    <div className="space-y-4">
      <Concept id="s9-rule" title="排名規則：先比總分，同分再比數學" icon="🏆" parts={{
        life: <p className="text-lg">大學分發（b021 指考分發）：<b>第一優先</b>比總分，總分高的先錄取；<b>總分一樣</b>時，才比數學，數學高的優先。就像賽跑同秒數時，再看誰的腳先過線。</p>,
        plain: <div className="space-y-2"><ul className="list-disc pl-6"><li>第一條件：總分<b>由高到低</b>。</li><li>第二條件：<b>只有總分相同時</b>才看，數學由高到低。</li><li>總分不同時，數學再高也沒用！</li></ul><table className="text-sm"><thead><tr><th>學生</th><th>總分</th><th>數學</th><th>名次</th></tr></thead><tbody><tr><td>A</td><td>400</td><td>90</td><td>1</td></tr><tr><td>B</td><td>400</td><td>85</td><td>2（同分，數學較低）</td></tr><tr><td>C</td><td>390</td><td>100</td><td>3（總分較低，數學 100 也沒用）</td></tr></tbody></table></div>,
        picture: <div className="space-y-3"><div className="text-sm font-semibold">A = (400, 90) 和 B = (400, 85)：</div><TupleCompare a={[400, 90]} b={[400, 85]} names={["總分", "數學"]} /><div className="text-sm font-semibold">A = (390, 100) 和 B = (400, 85)：</div><TupleCompare a={[390, 100]} b={[400, 85]} names={["總分", "數學"]} /></div>,
        hands: <OrderGame />,
        syntax: <TryCode height="250px" code={"t = (400, 90)\nprint(t[0], t[1])\nprint((400, 90) > (400, 85))\nprint((390, 100) > (400, 85))\nprint((400, 90) == (400, 90))\n# tuple 不能修改：\n# t[0] = 500  → TypeError"} />,
        lines: <LineNotes full notes={[
          { code: "t = (400, 90)", syntax: "Tuple 元組", plain: "用小括號把好幾個值包成一組。和串列很像，但**建立後不能修改**。", why: "很適合表示「一組排序依據」。" },
          { code: "print(t[0], t[1])", syntax: "tuple 索引", plain: "和串列一樣用索引讀取：t[0] = 400、t[1] = 90。" },
          { code: "print((400, 90) > (400, 85))", syntax: "tuple 比較", plain: "先比第一項 400 和 400，一樣 → 比第二項 90 > 85 → True。", mistake: "以為會把 400 + 90 和 400 + 85 加總再比 → 不會！" },
          { code: "print((390, 100) > (400, 85))", syntax: "tuple 比較", plain: "第一項 390 < 400，已經分出大小 → False，第二項根本不看。" },
        ]} />,
        mistakes: <MistakeMini items={[{ wrong: "print((390, 100) > (400, 85))\nprint(390 + 100 > 400 + 85)", right: "print((390, 100) > (400, 85))", why: "tuple 比較**不會**把數字加總。第二行加總的結果是 True，但 tuple 逐項比較的結果是 False——兩者意思不同。" }]} />,
        quiz: <Quiz items={[
          { id: "s9q1", q: "(400, 85) 和 (400, 90) 誰比較大？", options: ["(400, 85)", "(400, 90)", "一樣大"], answer: 1, why: "第一項相同，第二項 90 > 85。" },
          { id: "s9q2", q: "(399, 100) > (400, 0) 的結果？", options: ["True", "False"], answer: 1, why: "第一項 399 < 400，直接決定。" },
          { id: "s9q3", q: "Tuple 和 List 最大的差異？", options: ["tuple 用中括號", "tuple 建立後不能修改", "tuple 不能用索引", "沒有差異"], answer: 1, why: "tuple 是不可變的。" },
          { id: "s9q4", q: "tuple 比較什麼時候會看第二項？", options: ["每次都看", "第一項相同時", "第一項不同時", "從不"], answer: 1, why: "第一項分不出大小才看下一項。" },
          { id: "s9q5", q: "總分 380、數學 100 的學生，和總分 381、數學 0 的學生，誰排前面？", options: ["380 那位", "381 那位"], answer: 1, why: "第一條件總分 381 較高，數學不用比。" },
        ]} />,
        practice: <PracticeBox task={{ id: "s9-p1", prompt: "印出三個比較結果（一行一個）：`(400, 90) > (400, 85)`、`(390, 100) > (400, 85)`、`(400, 85) == (400, 85)`。", starter: "", expected: "True\nFalse\nTrue", hint: "print((400, 90) > (400, 85)) …" }} />,
      }} />

      <Concept id="s9-multikey" title="多條件 key 與成績排名實驗室" icon="🧮" parts={{
        life: <p className="text-lg">把「總分」和「數學」寫在同一張<b>號碼牌</b>上：(總分, 數學)。排序時只要比號碼牌，Python 就會自動「先比總分，同分再比數學」。</p>,
        plain: <div className="space-y-2"><p><code className="code">key=lambda x: (x[1], x[2])</code>：key 函式回傳一個 <b>tuple</b>，Python 用 tuple 的逐項比較來排序。</p><p><code className="code">reverse=True</code> 會讓<b>每一項都</b>變成由大到小。</p><p>如果第一條件要由大到小、第二條件要由小到大，可以把要「反過來」的那一項加上<b>負號</b>，然後<b>不用</b> reverse：<code className="code">key=lambda x: (-x[1], x[2])</code>。因為 -400 &lt; -390，總分越高的負數越小，就會排在前面。</p></div>,
        picture: <RankingLab />,
        hands: <NegGame />,
        syntax: <TryCode height="300px" code={"students = [\n    [1, 80, 80, 90, 75, 75],\n    [2, 85, 85, 85, 72, 73],\n    [3, 90, 70, 100, 70, 60],\n]\nfor s in students:\n    s.append(sum(s[1:6]))   # 索引 6 = 總分\nresult = sorted(students, key=lambda x: (x[6], x[3]), reverse=True)\nfor s in result:\n    print(s[0], '總分', s[6], '數學', s[3])\n\n# 總分高到低、數學「低到高」：用負號\nprint([s[0] for s in sorted(students, key=lambda x: (-x[6], x[3]))])"} />,
        lines: <LineNotes full notes={[
          { code: "s.append(sum(s[1:6]))", syntax: "sum() + 切片", plain: "s[1:6] 是索引 1～5 的五科成績（**不含**索引 0 的編號），加總後附加到最後（索引 6）。", mistake: "寫成 sum(s) 會把編號也加進總分！" },
          { code: "key=lambda x: (x[6], x[3])", syntax: "多條件 key（tuple）", plain: "每筆資料回傳 (總分, 數學)。", vars: "編號1 → (395, 90)\n編號2 → (400, 85)\n編號3 → (390, 100)", why: "數學在原始資料的索引是 3（編號 0、國文 1、英文 2、數學 3）。" },
          { code: "reverse=True", syntax: "反轉", plain: "總分與數學都由大到小。" },
          { code: "key=lambda x: (-x[6], x[3])", syntax: "負號技巧", plain: "總分取負號後「越高越小」，就會排前面；數學沒取負號，仍是由小到大。" },
        ]} />,
        mistakes: <MistakeMini items={[
          { wrong: "data = [[1, 90, 90, 80, 80, 60], [2, 80, 80, 90, 90, 60]]\nprint([s[0] for s in sorted(data, key=lambda x: (x[3], sum(x[1:])), reverse=True)])", right: "data = [[1, 90, 90, 80, 80, 60], [2, 80, 80, 90, 90, 60]]\nprint([s[0] for s in sorted(data, key=lambda x: (sum(x[1:]), x[3]), reverse=True)])", why: "優先順序寫反了：題目是「先比總分、再比數學」，tuple 的第一項要放總分。" },
        ]} />,
        quiz: <Quiz items={[
          { id: "s9m1", q: "資料 [編號, 國, 英, 數, 物, 化]，數學的索引是？", options: ["2", "3", "4", "1"], answer: 1, why: "編號在 0，所以數學是 3。" },
          { id: "s9m2", q: "總分應該怎麼算？", options: ["sum(x)", "sum(x[1:])", "sum(x[0:5])", "x[1] + x[5]"], answer: 1, why: "去掉索引 0 的編號，加總五科。" },
          { id: "s9m3", q: "key=lambda x: (x[6], x[3]), reverse=True 的意思？", options: ["總分低到高", "總分高到低，同分數學高到低", "數學優先", "只比總分"], answer: 1, why: "tuple 第一項是總分，reverse 讓每一項都由大到小。" },
          { id: "s9m4", q: "總分由高到低、數學由低到高，key 怎麼寫？", options: ["(x[6], x[3]), reverse=True", "(-x[6], x[3])", "(x[6], -x[3])", "(x[3], x[6])"], answer: 1, why: "總分取負號就會高的在前，數學保持由小到大。" },
          { id: "s9m5", q: "兩位學生總分和數學都相同，Python 會？", options: ["隨機排", "再比編號", "保留原本的輸入順序（穩定排序）", "出錯"], answer: 2, why: "Python 的排序是穩定的；原題並沒有規定要再比編號。" },
        ]} />,
        practice: <PracticeBox height="260px" task={{ id: "s9-p2", prompt: "data 每筆是 [編號, 國, 英, 數, 物, 化]。依總分由高到低、同分數學由高到低，印出編號（一行一個）。應該輸出 2、3、1。", starter: "data = [\n    [1, 70, 70, 70, 70, 70],\n    [2, 80, 80, 90, 80, 70],\n    [3, 90, 80, 80, 80, 70],\n]\n", expected: "2\n3\n1", hint: "for s in sorted(data, key=lambda x: (sum(x[1:]), x[3]), reverse=True):\n    print(s[0])" }} />,
      }} />
      <Discuss items={["如果題目改成「總分相同時比國文」，程式要改哪裡？", "為什麼不能自己加上「再比編號」的規則？"]} />
    </div>
  );
}

function OrderGame() {
  const items = [{ n: "A", t: 400, m: 85 }, { n: "B", t: 390, m: 100 }, { n: "C", t: 400, m: 90 }, { n: "D", t: 395, m: 70 }];
  const want = ["C", "A", "D", "B"];
  const [pick, setPick] = useState<string[]>([]);
  const ok = pick.length === 4 ? pick.join() === want.join() : null;
  return (
    <div className="space-y-2"><p>依「總分高到低，同分數學高到低」依序點選學生：</p>
      <div className="flex flex-wrap gap-2">{items.map((s) => <button key={s.n} className="btn" disabled={pick.includes(s.n)} onClick={() => setPick([...pick, s.n])}>{s.n}：總分 {s.t}、數學 {s.m}</button>)}</div>
      <div className="font-mono">你的排名：{pick.join(" → ") || "（尚未選擇）"}</div>
      <CheckLine ok={ok} okText="正確！C、A 同分 400，C 數學較高；D 395；B 390（數學 100 也贏不了總分）。" badText="再檢查：先看總分，只有總分一樣才看數學。" />
      <button className="btn btn-sm" onClick={() => setPick([])}>重選</button></div>
  );
}

function NegGame() {
  const data = [[1, 400, 90], [2, 400, 85], [3, 390, 70]];
  const [mode, setMode] = useState(0);
  const modes = [
    { k: "(x[1], x[2]), reverse=True", f: (r: number[]) => [-r[1], -r[2]] },
    { k: "(-x[1], x[2])", f: (r: number[]) => [-r[1], r[2]] },
    { k: "(x[1], x[2])", f: (r: number[]) => [r[1], r[2]] },
  ];
  const out = stableSortBy(data, (r) => modes[mode].f(r));
  return (
    <div className="space-y-2"><div className="font-mono text-sm">資料 [編號, 總分, 數學]：[1, 400, 90]、[2, 400, 85]、[3, 390, 70]</div>
      <div className="flex flex-wrap gap-1">{modes.map((m, i) => <button key={i} className={"tab border font-mono " + (i === mode ? "tab-active" : "")} onClick={() => setMode(i)}>key={m.k}</button>)}</div>
      <ListBoxes items={out.map((r) => r[0])} name="編號順序" />
      <p className="text-sm">{["總分、數學都由大到小", "總分由大到小、同分時數學由小到大（2 號的 85 排在 1 號的 90 前面）", "都由小到大"][mode]}</p></div>
  );
}

// ================= Stage 10：計數與排序 =================
const SONGS = [55, 33, 44, 33, 22, 33];
function CountAnim() {
  const steps = useMemo(() => {
    const out: { i: number; counts: [number, number][]; msg: string; isNew: boolean }[] = [{ i: -1, counts: [], msg: "counts = {}：一開始是空字典。", isNew: false }];
    const c = new Map<number, number>();
    SONGS.forEach((s, i) => { const had = c.has(s); c.set(s, (c.get(s) ?? 0) + 1); out.push({ i, counts: [...c.entries()], msg: had ? `讀到 ${s}：字典裡已經有 ${s}，次數加 1 → ${c.get(s)}` : `讀到 ${s}：字典裡還沒有 ${s}，新增 ${s}: 1`, isNew: !had }); });
    const best = [...c.entries()].reduce((a, b) => (b[1] > a[1] ? b : a));
    out.push({ i: SONGS.length, counts: [...c.entries()], msg: `全部讀完。次數最多的是歌曲 ${best[0]}，共 ${best[1]} 次。`, isNew: false });
    return out;
  }, []);
  const s = useSteps(steps.length, "count");
  const st = steps[s.k];
  const max = Math.max(1, ...st.counts.map((x) => x[1]));
  return (
    <div className="space-y-2">
      <Controls s={s} />
      <div className="flex gap-1">{SONGS.map((v, i) => <div key={i} className={"flex h-10 w-12 items-center justify-center rounded border-2 font-mono " + (i === st.i ? SL.cmp.soft : i < st.i ? SL.done.soft : SL.idle.soft)}>{v}{i === st.i ? "?" : i < st.i ? "✓" : ""}</div>)}</div>
      <div className="note-info text-sm">{st.msg}</div>
      <div className="grid gap-3 md:grid-cols-2">
        <div><div className="text-sm font-semibold">字典 counts（鍵 → 值）</div><pre className="pre text-sm">{"{" + st.counts.map(([k, v]) => `${k}: ${v}`).join(", ") + "}"}</pre></div>
        <div><div className="text-sm font-semibold">點播次數長條圖</div>{st.counts.map(([k, v]) => <div key={k} className="flex items-center gap-2 text-sm"><span className="w-16 font-mono">歌曲 {k}</span><div className="sl-bar h-5 rounded" style={{ width: `${(v / max) * 70}%`, background: v === max && st.i === SONGS.length ? "#10b981" : "#3b82f6" }} /><span>{v} 次{v === max && st.i === SONGS.length ? " ★最多" : ""}</span></div>)}</div>
      </div>
    </div>
  );
}

export function Stage10() {
  return (
    <div className="space-y-4">
      <Concept id="s10-count" title="計數：每首歌被點了幾次？" icon="🎵" parts={{
        life: <p className="text-lg">電台收到很多明信片，每張寫一個歌曲編號（b005 熱門點播）。小亮亮一張一張看，看到一半就忘了每首歌點了幾次——他需要一張<b>「歌曲 → 次數」的記錄表</b>。</p>,
        plain: <div className="overflow-x-auto"><table><thead><tr><th>概念</th><th>在做什麼</th><th>例子（55 33 44 33 22 33）</th></tr></thead><tbody>
          <tr><td>排序 Sorting</td><td>重新排列位置</td><td>22 33 33 33 44 55</td></tr>
          <tr><td>計數 Counting</td><td>數每個值出現幾次</td><td>33 出現 3 次</td></tr>
          <tr><td>出現頻率 Frequency</td><td>每個值的次數整理成表</td><td>55:1、33:3、44:1、22:1</td></tr>
          <tr><td>最大值 Maximum</td><td>找最大的那一個</td><td>編號最大是 55；<b>次數</b>最多是 33</td></tr></tbody></table>
          <div className="note-warn mt-2 text-sm">熱門歌曲<b>不一定</b>是編號最大的歌！我們要找的是「次數」的最大值，再回報它的歌曲編號。</div></div>,
        picture: <CountAnim />,
        hands: <TallyGame />,
        syntax: <div className="space-y-3"><div className="font-semibold">方法一：List 的 count()（最直覺）</div><TryCode code={"songs = [55, 33, 44, 33, 22, 33]\nbest = songs[0]\nfor s in songs:\n    if songs.count(s) > songs.count(best):\n        best = s\nprint(best, songs.count(best))"} />
          <div className="font-semibold">方法二：Dictionary 字典（推薦）</div><TryCode code={"songs = [55, 33, 44, 33, 22, 33]\ncounts = {}\nfor s in songs:\n    if s in counts:\n        counts[s] += 1\n    else:\n        counts[s] = 1\nprint(counts)\nbest = max(counts, key=counts.get)\nprint(best, counts[best])"} />
          <div className="font-semibold">方法三：collections.Counter（進階）</div><TryCode code={"from collections import Counter\nsongs = [55, 33, 44, 33, 22, 33]\nc = Counter(songs)\nprint(c)\nsong, times = c.most_common(1)[0]\nprint(song, times)"} /></div>,
        lines: <div className="space-y-2"><LineNotes full notes={[
          { code: "counts = {}", syntax: "建立空字典", plain: "字典用大括號，一開始沒有任何資料。", after: "{}" },
          { code: "for s in songs:", syntax: "for 迴圈", plain: "一首一首讀。" },
          { code: "    if s in counts:", syntax: "in 運算子", plain: "問「s 這個鍵已經在字典裡了嗎？」", why: "第一次出現時字典裡沒有它，不能直接 +1。" },
          { code: "        counts[s] += 1", syntax: "更新值", plain: "已經有了：次數加 1。", before: "{55: 1, 33: 1, 44: 1}（讀到第二個 33）", after: "{55: 1, 33: 2, 44: 1}" },
          { code: "        counts[s] = 1", syntax: "新增鍵值", plain: "第一次出現：新增「s: 1」。", mistake: "只寫 counts[s] += 1 → 第一次遇到時 KeyError。" },
          { code: "best = max(counts, key=counts.get)", syntax: "max + key", plain: "在所有鍵（歌曲）裡找出「次數」最大的那一首。counts.get(歌曲) 會回傳次數。", mistake: "寫成 max(counts) 會找到「編號」最大的 55，不是點播最多的。" },
        ]} />
          <div className="note-info text-sm"><b>字典的基本觀念：</b>鍵（Key）像是「歌曲編號」，值（Value）像是「次數」。用 <code className="code">counts[鍵]</code> 讀寫值；<code className="code">counts.get(鍵, 0)</code> 在鍵不存在時回傳 0，不會出錯，所以也可以寫成一行 <code className="code">counts[s] = counts.get(s, 0) + 1</code>。字典適合計數，因為可以直接「用編號找到它的次數」，不必一個一個找。</div>
          <div className="note-warn text-sm"><b>為什麼不用「計數串列」？</b> 有些題目會開一個串列 <code className="code">cnt = [0] * 101</code>，用 <code className="code">cnt[編號] += 1</code> 計數。但這題歌曲編號最大到 100000000（一億），就要開一億個格子，其中只有 20 格（N ≤ 20）會被用到——非常浪費記憶體。字典只存「真的出現過的歌曲」。</div>
          <div className="overflow-x-auto"><table className="text-sm"><thead><tr><th>方法</th><th>大約要做幾次工作（N 張明信片）</th><th>適合</th></tr></thead><tbody><tr><td>count()</td><td>每首都重新數一遍：約 N × N</td><td>資料很少、最好懂</td></tr><tr><td>字典</td><td>每張看一次：約 N</td><td>一般情況，推薦</td></tr><tr><td>Counter</td><td>約 N（Python 幫你寫好）</td><td>熟悉字典之後</td></tr></tbody></table></div></div>,
        mistakes: <MistakeMini items={[
          { wrong: "songs = [55, 33, 44, 33, 22, 33]\ncounts = {}\nfor s in songs:\n    counts[s] += 1\nprint(counts)", right: "songs = [55, 33, 44, 33, 22, 33]\ncounts = {}\nfor s in songs:\n    counts[s] = counts.get(s, 0) + 1\nprint(counts)", why: "第一次遇到某首歌時字典裡沒有這個鍵 → **KeyError**。" },
          { wrong: "songs = [55, 33, 44, 33, 22, 33]\nprint(max(songs))", right: "songs = [55, 33, 44, 33, 22, 33]\nprint(max(songs, key=songs.count))", why: "max(songs) 找的是**編號**最大的 55，不是點播次數最多的 33。" },
        ]} />,
        quiz: <Quiz items={[
          { id: "s10q1", q: "[55, 33, 44, 33, 22, 33] 中點播最多的是？", options: ["55", "33", "44", "22"], answer: 1, why: "33 出現 3 次。" },
          { id: "s10q2", q: "字典 {33: 3}，33 是什麼？", options: ["值 Value", "鍵 Key", "索引", "長度"], answer: 1, why: "冒號左邊是鍵。" },
          { id: "s10q3", q: "counts.get(99, 0) 在 99 不存在時回傳？", options: ["錯誤", "None", "0", "99"], answer: 2, why: "第二個參數是預設值。" },
          { id: "s10q4", q: "為什麼不開一億格的串列來計數？", options: ["Python 不允許", "太浪費記憶體，大部分格子用不到", "會比較慢", "串列不能存整數"], answer: 1, why: "只有 N ≤ 20 首歌會出現。" },
          { id: "s10q5", q: "max(counts, key=counts.get) 回傳的是？", options: ["最大次數", "次數最多的歌曲編號", "最大的編號", "字典"], answer: 1, why: "max 在鍵中比較 counts.get(鍵)，回傳的是鍵。" },
        ]} />,
        practice: <PracticeBox height="220px" task={{ id: "s10-p1", prompt: "用字典統計 `votes = ['A', 'B', 'A', 'C', 'A', 'B']`，印出得票最多的候選人和票數，中間空一格：`A 3`。", starter: "votes = ['A', 'B', 'A', 'C', 'A', 'B']\ncounts = {}\n", expected: "A 3", hint: "for v in votes:\n    counts[v] = counts.get(v, 0) + 1\nbest = max(counts, key=counts.get)\nprint(best, counts[best])" }} />,
      }} />
      <Discuss items={["如果兩首歌點播次數一樣多，max 會回傳哪一首？（原題說不用考慮這種情況）", "計數和排序可以一起用嗎？例如：依點播次數排出前三名。"]} />
    </div>
  );
}

function TallyGame() {
  // 用陣列保存，維持「第一次出現」的順序（和 Python 字典相同；JavaScript 物件會把數字鍵重新排序）
  const [counts, setCounts] = useState<[number, number][]>([]);
  const [i, setI] = useState(0);
  const [msg, setMsg] = useState("");
  const cur = SONGS[i];
  const act = (isNew: boolean) => {
    const has = counts.some(([k]) => k === cur);
    if (isNew === has) { setMsg(has ? `✗ ${cur} 已經在表裡了，應該「次數 +1」。` : `✗ 表裡還沒有 ${cur}，應該「新增」。`); return; }
    setCounts(has ? counts.map(([k, v]) => [k, k === cur ? v + 1 : v] as [number, number]) : [...counts, [cur, 1]]); setI(i + 1); setMsg("✓ 正確");
  };
  const done = i >= SONGS.length;
  return (
    <div className="space-y-2"><p>你來當字典！每讀到一首歌，選擇「新增」或「次數 +1」：</p>
      <div className="font-mono">明信片：{SONGS.map((s, k) => <span key={k} className={"mx-0.5 rounded px-1 " + (k === i ? "bg-yellow-200 dark:bg-yellow-800" : k < i ? "text-emerald-600" : "")}>{s}</span>)}</div>
      {!done ? <div className="flex flex-wrap gap-2"><span className="text-lg">讀到 <b>{cur}</b>：</span><button className="btn" onClick={() => act(true)}>新增 {cur}: 1</button><button className="btn" onClick={() => act(false)}>{cur} 的次數 +1</button></div> : <CheckLine ok okText="全部統計完成！" />}
      {msg && <div className="text-sm">{msg}</div>}
      <pre className="pre text-sm">counts = {"{" + counts.map(([k, v]) => `${k}: ${v}`).join(", ") + "}"}</pre>
      <button className="btn btn-sm" onClick={() => { setCounts([]); setI(0); setMsg(""); }}>重來</button></div>
  );
}
