import { useMemo, useState } from "react";
import { Concept, LineNotes, Quiz, PracticeBox, TryCode, MistakeMini, Discuss, ArrayCells, CheckLine, Legend } from "../ui";
import { Triangle } from "../widgets";
import AlgoVisualizer from "../AlgoVisualizer";
import { simulate, ALGO_NAMES, SCENARIOS, type AlgoKey } from "../engine";
import { Tex } from "../../components/common/Rich";

/** 手動排序遊戲：在每一個「判斷」步驟讓學生選擇，答錯時說明原因、不會自動跳下一步 */
export function ManualGame({ algo, data, yes, no, why }: { algo: AlgoKey; data: number[]; yes: string; no: string; why: (s: ReturnType<typeof simulate>["steps"][number], yes: boolean) => string }) {
  const sim = useMemo(() => simulate(algo, data), [algo, data]);
  const decisions = useMemo(() => sim.steps.map((s, i) => ({ s, i })).filter((x) => x.s.compareResult !== undefined && x.s.compare), [sim]);
  const [k, setK] = useState(0);
  const [fb, setFb] = useState<{ ok: boolean; text: string } | null>(null);
  const [wrong, setWrong] = useState(0);
  const done = k >= decisions.length;
  const cur = done ? sim.steps[sim.steps.length - 1] : decisions[k].s;
  const special = algo === "selection" ? "min_index" : undefined;
  const answer = (choice: boolean) => {
    const right = cur.compareResult === choice;
    setFb({ ok: right, text: why(cur, !!cur.compareResult) });
    if (right) { setK(k + 1); } else setWrong(wrong + 1);
  };
  return (
    <div className="space-y-2">
      <ArrayCells arr={done ? sim.final : decisions[k].s.arr} step={cur} specialKey={special} />
      <Legend special={special} />
      {!done ? (
        <>
          <div className="text-lg font-medium">{cur.msg.split("→")[0]}</div>
          <div className="flex gap-2"><button className="btn btn-primary" onClick={() => answer(true)}>{yes}</button><button className="btn" onClick={() => answer(false)}>{no}</button></div>
        </>
      ) : <CheckLine ok okText={`完成！排序結果 [${sim.final.join(", ")}]。共判斷 ${decisions.length} 次，答錯 ${wrong} 次。`} />}
      {fb && <div className={fb.ok ? "note-ok" : "note-err"}>{fb.ok ? "✓ 正確！" : "✗ 再想想："}{fb.text}</div>}
      <div className="flex items-center gap-2 text-xs muted"><span>進度 {Math.min(k, decisions.length)} / {decisions.length}</span><button className="btn btn-sm" onClick={() => { setK(0); setFb(null); setWrong(0); }}>重新開始</button></div>
    </div>
  );
}

function Heights() {
  const people = [[5, "小明"], [3, "小華"], [8, "大雄"], [1, "小美"], [4, "阿德"]] as const;
  return (
    <div className="flex items-end gap-4">{people.map(([h, n]) => (
      <div key={n} className="flex flex-col items-center"><span className="text-xs">{h}</span><div className="w-10 rounded-t-full bg-blue-400" style={{ height: 20 + h * 14 }} /><span className="text-xs">{n}</span></div>
    ))}</div>
  );
}

const BUBBLE_BASIC = "numbers = [5, 3, 8, 1, 4]\nn = len(numbers)\nfor i in range(n - 1):\n    for j in range(n - i - 1):\n        if numbers[j] > numbers[j + 1]:\n            numbers[j], numbers[j + 1] = numbers[j + 1], numbers[j]\nprint(numbers)";
const BUBBLE_OPT = "numbers = [5, 3, 8, 1, 4]\nn = len(numbers)\nfor i in range(n - 1):\n    swapped = False\n    for j in range(n - i - 1):\n        if numbers[j] > numbers[j + 1]:\n            numbers[j], numbers[j + 1] = numbers[j + 1], numbers[j]\n            swapped = True\n    if not swapped:\n        break\nprint(numbers)";

export function Stage4() {
  return (
    <div className="space-y-4">
      <Concept id="s4-bubble" title="氣泡排序法 Bubble Sort" icon="🫧" parts={{
        life: <div className="space-y-2"><p className="text-lg">五個人排成一排，想要由矮到高。規則只有一個：<b>每次只看相鄰的兩個人，如果左邊比較高，兩個人就交換位置。</b>從最左邊一直做到最右邊——最高的人一定會被一路換到最右邊，就像水裡的氣泡一路往上冒。</p><Heights /></div>,
        plain: <ol className="list-decimal space-y-1 pl-6"><li>從左邊開始，比較第 1、2 個；順序錯就交換。</li><li>再比較第 2、3 個……一直到最後一對。這叫做<b>一輪</b>。</li><li>一輪結束，<b>最大的數字一定到了最右邊</b>，它的位置確定了（綠色）。</li><li>下一輪只需要處理剩下還沒確定的部分。</li><li>5 個數字最多做 4 輪就排好了。</li></ol>,
        picture: <AlgoVisualizer algos={["bubble", "bubbleOpt"]} initial={[5, 3, 8, 1, 4]} />,
        hands: <div className="space-y-2"><p>你來當電腦！每次比較相鄰兩個數字，決定要不要交換（由小到大）：</p><ManualGame algo="bubble" data={[5, 3, 8, 1, 4]} yes="交換" no="不交換" why={(s, y) => { const [a, b] = s.compare!; return y ? `左邊的 ${s.arr[a]} 比右邊的 ${s.arr[b]} 大，由小到大時大的要在右邊，所以要交換。` : `左邊的 ${s.arr[a]} 沒有比右邊的 ${s.arr[b]} 大，順序已經正確，不用交換。`; }} /></div>,
        syntax: <div className="space-y-3"><div className="font-semibold">① 基礎版（先學這個）</div><TryCode code={BUBBLE_BASIC} /><div className="font-semibold">② 提早結束版（使用 swapped 變數）</div><TryCode code={BUBBLE_OPT} /><p className="text-sm">兩個版本的動畫（含程式逐行高亮與變數追蹤表）在「③ 圖像示範」，可以切換比較。</p></div>,
        lines: <div className="space-y-3"><LineNotes full notes={[
          { code: "n = len(numbers)", syntax: "len()", plain: "n = 5，記住總共有幾個數字。", why: "range 需要知道要跑幾次。" },
          { code: "for i in range(n - 1):", syntax: "外層 for 迴圈", plain: "控制「第幾輪」。i = 0 是第 1 輪，i = 3 是第 4 輪。", why: "每一輪確定一個最大值的位置；5 個數字確定 4 個後，最後 1 個自然也對了，所以是 n − 1 輪。", vars: "i：0 → 1 → 2 → 3" },
          { code: "    for j in range(n - i - 1):", syntax: "內層 for 迴圈（巢狀迴圈）", plain: "控制「這一輪比較到哪個位置」。j 是目前比較的左邊位置。", why: "每過一輪，右邊就多一個已確定的數字，不必再比；所以比較次數是 n − i − 1：第 1 輪 4 次、第 2 輪 3 次……", ifDeleted: "沒有內層迴圈就只能比較一對，排不完。", mistake: "寫成 range(n) → j+1 會超出範圍 IndexError；寫成 range(n - 1) 雖然對，但會多做不必要的比較。" },
          { code: "        if numbers[j] > numbers[j + 1]:", syntax: "if 判斷＋比較運算", plain: "左邊（j）比右邊（j+1）大嗎？", why: "決定要不要交換。", mistake: "降冪要改成 `<`。" },
          { code: "            numbers[j], numbers[j + 1] = numbers[j + 1], numbers[j]", syntax: "交換串列元素", plain: "左右兩個交換位置。", before: "例：[5, 3, 8, 1, 4]（j = 0）", after: "[3, 5, 8, 1, 4]" },
          { code: "print(numbers)", syntax: "輸出", plain: "印出排好的結果。", after: "[1, 3, 4, 5, 8]" },
        ]} />
          <div className="note-info text-sm"><b>為什麼需要巢狀迴圈？</b> 一次「從左掃到右」只能把<b>一個</b>最大值送到最右邊。要把所有數字都送到正確位置，需要重複做很多次掃描——「重複做很多次（外層）」的每一次裡面又是「從左到右比較很多對（內層）」，所以是迴圈裡面再放一個迴圈。</div>
          <LineNotes notes={[
            { code: "    swapped = False", syntax: "布林旗標", plain: "每一輪開始先假設「這一輪不會交換」。" },
            { code: "            swapped = True", syntax: "更新旗標", plain: "只要交換過一次，就記下 True。" },
            { code: "    if not swapped:\n        break", syntax: "not 運算＋break", plain: "一整輪都沒有交換，代表已經排好 → 用 break 跳出外層迴圈，提早結束。", why: "對「幾乎排好」的資料可以省下很多比較。" },
          ]} /></div>,
        mistakes: <MistakeMini items={[
          { wrong: "numbers = [5, 3, 8, 1, 4]\nn = len(numbers)\nfor i in range(n - 1):\n    for j in range(n):\n        if numbers[j] > numbers[j + 1]:\n            numbers[j], numbers[j + 1] = numbers[j + 1], numbers[j]\nprint(numbers)", right: BUBBLE_BASIC, why: "內層 range(n) 讓 j 跑到 4，numbers[j + 1] 讀取 numbers[5] → **IndexError**。比較範圍要是 `n - i - 1`。" },
          { wrong: "numbers = [5, 3, 8, 1, 4]\nn = len(numbers)\nfor i in range(n - 1):\n    for j in range(n - i - 1):\n        if numbers[j] > numbers[j + 1]:\n            numbers[j] = numbers[j + 1]\n            numbers[j + 1] = numbers[j]\nprint(numbers)", right: BUBBLE_BASIC, why: "分兩行交換時，第一行就把 numbers[j] 蓋掉了，第二行拿到的是新值——數字會「複製」而不是「交換」。" },
        ]} />,
        quiz: <Quiz items={[
          { id: "s4q1", q: "[5, 3, 8, 1, 4] 做完第 1 輪氣泡排序後是？", options: ["[3, 5, 1, 4, 8]", "[1, 3, 4, 5, 8]", "[3, 5, 8, 1, 4]", "[5, 3, 1, 4, 8]"], answer: 0, why: "一路比較相鄰兩個並交換，最大的 8 被送到最右邊。" },
          { id: "s4q2", q: "n = 5 時，第 2 輪（i = 1）內層比較幾次？", options: ["4", "3", "2", "5"], answer: 1, why: "n − i − 1 = 5 − 1 − 1 = 3。" },
          { id: "s4q3", q: "外層迴圈的 i 代表？", options: ["目前比較的位置", "第幾輪", "最大值", "交換次數"], answer: 1, why: "i 控制第幾輪；j 才是比較的位置。" },
          { id: "s4q4", q: "提早結束版在什麼時候 break？", options: ["交換一次後", "一整輪都沒有交換", "i 等於 0", "比較 10 次後"], answer: 1, why: "整輪都沒交換代表已經排好。" },
          { id: "s4q5", q: "降冪（由大到小）要改哪裡？", options: ["range(n - 1) 改 range(n)", "> 改成 <", "刪掉 swapped", "j + 1 改 j - 1"], answer: 1, why: "左邊比右邊小時才交換，大的就會往左。" },
        ]} />,
        practice: <PracticeBox height="240px" task={{ id: "s4-p1", prompt: "完成氣泡排序，把 `numbers = [9, 4, 7, 1]` 由**大到小**排列後印出。應該輸出 `[9, 7, 4, 1]`。（請用兩層 for 迴圈，不要用 sort）", starter: "numbers = [9, 4, 7, 1]\nn = len(numbers)\nfor i in range(n - 1):\n    for j in range(____):\n        if numbers[j] ____ numbers[j + 1]:\n            numbers[j], numbers[j + 1] = numbers[j + 1], numbers[j]\nprint(numbers)", expected: "[9, 7, 4, 1]", hint: "內層是 `range(n - i - 1)`；由大到小時，左邊「小於」右邊才交換：`<`。" }} />,
      }} />

      <Concept id="s4-math" title="巢狀迴圈的數學：要比較幾次？" icon="📐" parts={{
        life: <p className="text-lg">班上 5 個人要兩兩握手，每兩個人只握一次，總共握幾次？第 1 個人和其他 4 人握，第 2 個人再和剩下 3 人握……答案是 4 + 3 + 2 + 1 = 10 次。氣泡排序的比較次數也是這樣算！</p>,
        plain: <div className="space-y-1"><p>5 個數字的氣泡排序（基礎版）：</p><ul className="list-disc pl-6"><li>第一輪比較 <b>4</b> 次（最大的到最右邊）</li><li>第二輪比較 <b>3</b> 次（右邊 1 個已確定，不用比）</li><li>第三輪比較 <b>2</b> 次</li><li>第四輪比較 <b>1</b> 次</li></ul><p>總共 4 + 3 + 2 + 1 = <b>10</b> 次。</p></div>,
        picture: <Triangle n={5} />,
        hands: <SumGame />,
        syntax: <TryCode code={"n = 5\ncount = 0\nfor i in range(n - 1):\n    for j in range(n - i - 1):\n        count += 1\nprint('實際比較次數', count)\nprint('公式 n(n-1)/2 =', n * (n - 1) // 2)"} />,
        lines: <div className="space-y-2">
          <p><b>從國中的方法開始：</b>1 + 2 + 3 + 4 可以頭尾配對。把同一個階梯寫兩次，一次正、一次反：</p>
          <pre className="pre text-sm">{"  1 + 2 + 3 + 4\n+ 4 + 3 + 2 + 1\n= 5 + 5 + 5 + 5  → 4 個 5 = 20\n一個階梯 = 20 ÷ 2 = 10"}</pre>
          <p>一般化：比較次數是 1 + 2 + … + (n − 1)。頭尾配對，每一對加起來都是 n，共有 (n − 1) 對，所以兩倍是 (n − 1) × n：</p>
          <div className="text-center text-lg"><Tex display>{"1 + 2 + \\cdots + (n-1) = \\frac{n(n-1)}{2}"}</Tex></div>
          <div className="overflow-x-auto"><table><thead><tr><th>n</th><th>n(n−1)/2</th><th>n²</th></tr></thead><tbody>{[5, 10, 100, 1000].map((n) => <tr key={n}><td>{n}</td><td>{(n * (n - 1)) / 2}</td><td>{n * n}</td></tr>)}</tbody></table></div>
          <div className="note-info"><b>O(n²) 是什麼？</b> 當 n 變成 10 倍，比較次數大約變成 100 倍——它「成長的趨勢」和 n² 一樣，所以說氣泡排序的時間複雜度是 <b>O(n²)</b>。注意：這是<b>成長趨勢</b>，不代表剛好要做 n² 次（5 個數字是 10 次，不是 25 次）；提早結束版遇到已排好的資料甚至只要 n − 1 次。</div>
        </div>,
        mistakes: <div className="space-y-2 text-sm"><div className="note-warn">❌ 以為 O(n²) 就是「剛好 n² 次」：n = 5 時是 10 次，不是 25 次。</div><div className="note-warn">❌ 把「動畫播放秒數」當成演算法效率：動畫速度是你設定的，真正要比的是比較與交換的次數。</div><div className="note-warn">❌ 以為每一輪都比較 n − 1 次：已確定的部分不用再比，所以每輪少 1 次。</div></div>,
        quiz: <Quiz items={[
          { id: "s4m1", q: "n = 6 時，氣泡排序（基礎版）比較幾次？", options: ["36", "30", "15", "21"], answer: 2, why: "5 + 4 + 3 + 2 + 1 = 15 = 6 × 5 ÷ 2。" },
          { id: "s4m2", q: "1 + 2 + … + 9 = ?", options: ["45", "50", "81", "90"], answer: 0, why: "9 × 10 ÷ 2 = 45。" },
          { id: "s4m3", q: "n 變成 2 倍，O(n²) 的工作量大約變成？", options: ["2 倍", "4 倍", "一樣", "n 倍"], answer: 1, why: "(2n)² = 4n²。" },
          { id: "s4m4", q: "O(n²) 的意思是？", options: ["剛好 n² 次", "工作量成長的趨勢和 n² 相同", "需要 n² 秒", "只能排 n² 個數字"], answer: 1, why: "描述成長趨勢，而不是精確次數。" },
          { id: "s4m5", q: "100 個數字的氣泡排序（基礎版）比較幾次？", options: ["100", "4950", "10000", "5050"], answer: 1, why: "100 × 99 ÷ 2 = 4950。" },
        ]} />,
        practice: <PracticeBox task={{ id: "s4-p2", prompt: "用兩層迴圈數一數：n = 8 時，氣泡排序（基礎版）總共比較幾次？印出那個數字。", starter: "n = 8\ncount = 0\n", expected: "28", hint: "for i in range(n - 1):\n    for j in range(n - i - 1):\n        count += 1\nprint(count)" }} />,
      }} />
      <Discuss items={["為什麼最大的數字一輪就能到最右邊，最小的數字卻要很多輪才能到最左邊？", "如果資料已經排好，基礎版和提早結束版各比較幾次？"]} />
    </div>
  );
}

function SumGame() {
  const [n, setN] = useState(5); const [v, setV] = useState("");
  const ans = (n * (n - 1)) / 2;
  return (
    <div className="space-y-2">
      <div>n = <b>{n}</b> 個數字，氣泡排序（基礎版）總共要比較幾次？</div>
      <div className="flex items-center gap-2"><input className="input w-24" value={v} onChange={(e) => setV(e.target.value)} inputMode="numeric" /><button className="btn btn-sm" onClick={() => { setN(3 + Math.floor(Math.random() * 8)); setV(""); }}>換一題</button></div>
      {v && <CheckLine ok={Number(v) === ans} okText={`正確！${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(" + ")} = ${ans}`} badText={`提示：${Array.from({ length: n - 1 }, (_, i) => n - 1 - i).join(" + ")} = ?`} />}
    </div>
  );
}

const SEL = "numbers = [5, 3, 8, 1, 4]\nn = len(numbers)\nfor i in range(n - 1):\n    min_index = i\n    for j in range(i + 1, n):\n        if numbers[j] < numbers[min_index]:\n            min_index = j\n    numbers[i], numbers[min_index] = numbers[min_index], numbers[i]\nprint(numbers)";

export function Stage5() {
  return (
    <div className="space-y-4">
      <Concept id="s5-selection" title="選擇排序法 Selection Sort" icon="🎯" parts={{
        life: <p className="text-lg">體育老師要大家由矮到高排隊：先從<b>所有人</b>中找出最矮的，請他站到第 1 個位置；再從<b>剩下的人</b>中找最矮的，站第 2 個位置……每一輪「選」出一個最小的，所以叫<b>選擇排序</b>。</p>,
        plain: <div className="space-y-2"><ol className="list-decimal pl-6"><li>i 是「這一輪要決定的位置」。</li><li>先假設位置 i 的數字最小：<code className="code">min_index = i</code>。</li><li>用 j 往右搜尋，發現更小的就更新 <code className="code">min_index = j</code>。</li><li>搜尋完，把最小值和位置 i 交換。位置 i 確定了。</li></ol>
          <div className="overflow-x-auto"><table><thead><tr><th></th><th>氣泡排序</th><th>選擇排序</th></tr></thead><tbody><tr><td>怎麼比較</td><td>反覆比較<b>相鄰</b>兩個</td><td>在未排序區找<b>最小值</b></td></tr><tr><td>何時交換</td><td>每次順序錯就交換（可能很多次）</td><td>一輪搜尋完才交換<b>一次</b></td></tr><tr><td>每輪確定</td><td>右邊的最大值</td><td>左邊的最小值</td></tr></tbody></table></div></div>,
        picture: <AlgoVisualizer algos={["selection"]} initial={[5, 3, 8, 1, 4]} />,
        hands: <div className="space-y-2"><p>你是搜尋者：j 指到的數字（黃色）比目前的最小值候選（紫色 ★）還小嗎？</p><ManualGame algo="selection" data={[5, 3, 8, 1, 4]} yes="比較小，更新 min_index" no="沒有比較小" why={(s, y) => { const [j, m] = s.compare!; return y ? `${s.arr[j]} < ${s.arr[m]}，找到更小的，min_index 要改成 ${j}。` : `${s.arr[j]} 沒有小於目前最小的 ${s.arr[m]}，不用更新。`; }} /></div>,
        syntax: <TryCode code={SEL} />,
        lines: <LineNotes full notes={[
          { code: "for i in range(n - 1):", syntax: "外層迴圈", plain: "i 是這一輪要放最小值的位置：0、1、2、3。", why: "前 n − 1 個位置確定後，最後一個自動正確。" },
          { code: "    min_index = i", syntax: "指定運算", plain: "先假設位置 i 就是最小的。記的是「位置」不是「值」，因為最後要交換位置。", mistake: "寫成 `min_index = numbers[i]`（存成值），交換時索引就錯了。" },
          { code: "    for j in range(i + 1, n):", syntax: "內層迴圈 range(起點, 終點)", plain: "從 i 的下一個位置搜尋到最後。", vars: "i=0 時 j：1,2,3,4\ni=1 時 j：2,3,4" },
          { code: "        if numbers[j] < numbers[min_index]:", syntax: "比較", plain: "j 位置的數字比目前最小的還小嗎？" },
          { code: "            min_index = j", syntax: "更新索引", plain: "記住新的最小值位置。", ifDeleted: "永遠不會更新，等於沒有排序。" },
          { code: "    numbers[i], numbers[min_index] = numbers[min_index], numbers[i]", syntax: "交換", plain: "把最小值換到位置 i。注意這行在內層迴圈**外面**（縮排 4 格）。", mistake: "縮排成 8 格（放進內層迴圈）會在搜尋途中就亂交換。" },
        ]} />,
        mistakes: <MistakeMini items={[{ wrong: SEL.replace("            min_index = j\n", "            pass\n"), right: SEL, why: "忘記更新 min_index，最後只是「自己和自己交換」，串列完全沒有改變。" }]} />,
        quiz: <Quiz items={[
          { id: "s5q1", q: "[5, 3, 8, 1, 4] 第 1 輪選擇排序後是？", options: ["[1, 3, 8, 5, 4]", "[3, 5, 1, 4, 8]", "[1, 3, 4, 5, 8]", "[5, 3, 8, 1, 4]"], answer: 0, why: "找到最小值 1（位置 3），和位置 0 的 5 交換。" },
          { id: "s5q2", q: "min_index 存的是？", options: ["最小值本身", "最小值的索引", "交換次數", "目前的 j"], answer: 1, why: "存位置，才能交換。" },
          { id: "s5q3", q: "選擇排序每一輪最多交換幾次？", options: ["0", "1", "n", "n − 1"], answer: 1, why: "搜尋完才交換一次。" },
          { id: "s5q4", q: "內層迴圈從哪裡開始？", options: ["0", "i", "i + 1", "n − 1"], answer: 2, why: "位置 i 已經是候選，從下一個開始比。" },
          { id: "s5q5", q: "已排序的資料，選擇排序的比較次數會減少嗎？", options: ["會，變成 n − 1 次", "不會，一樣是 n(n−1)/2 次", "變成 0 次"], answer: 1, why: "選擇排序一定要掃完未排序區才知道誰最小。" },
        ]} />,
        practice: <PracticeBox height="240px" task={{ id: "s5-p1", prompt: "完成選擇排序，把 `[7, 2, 9, 4]` 由小到大排序後印出。", starter: "numbers = [7, 2, 9, 4]\nn = len(numbers)\nfor i in range(n - 1):\n    min_index = i\n    for j in range(i + 1, n):\n        if numbers[j] < numbers[min_index]:\n            ____\n    numbers[i], numbers[min_index] = numbers[min_index], numbers[i]\nprint(numbers)", expected: "[2, 4, 7, 9]", hint: "找到更小的要記住它的位置：`min_index = j`" }} />,
      }} />
      <Discuss items={["選擇排序和氣泡排序，哪一個交換次數比較少？為什麼？", "如果要由大到小，min_index 應該改成記什麼？"]} />
    </div>
  );
}

const INS = "numbers = [5, 3, 8, 1, 4]\nn = len(numbers)\nfor i in range(1, n):\n    key_value = numbers[i]\n    j = i - 1\n    while j >= 0 and numbers[j] > key_value:\n        numbers[j + 1] = numbers[j]\n        j -= 1\n    numbers[j + 1] = key_value\nprint(numbers)";

function CardsView() {
  const sim = useMemo(() => simulate("insertion", [5, 3, 8, 1, 4]), []);
  const marks = sim.steps.map((s, i) => ({ s, i })).filter((x) => x.s.line === 4 || x.s.line === 9);
  const [k, setK] = useState(0);
  const st = marks[k].s;
  const i = st.pointers.i ?? 0;
  const picked = st.line === 4;
  const left = picked ? st.arr.slice(0, i) : st.arr.slice(0, i + 1);
  const right = st.arr.slice(i + 1);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-end gap-6">
        <div><div className="mb-1 text-xs font-semibold">左手（已排序區）</div><div className="flex gap-1">{left.map((v, t) => <Card key={t} v={v} color="green" />)}</div></div>
        {picked && <div><div className="mb-1 text-xs font-semibold">手上拿著（key_value）</div><Card v={st.arr[i]} color="violet" /></div>}
        <div><div className="mb-1 text-xs font-semibold">桌上（未排序區）</div><div className="flex gap-1">{right.length ? right.map((v, t) => <Card key={t} v={v} color="blue" />) : <span className="text-xs muted">（沒有了）</span>}</div></div>
      </div>
      <div className="note-info text-sm">{st.msg}</div>
      <div className="flex gap-1"><button className="btn btn-sm" disabled={k === 0} onClick={() => setK(k - 1)}>上一步</button><button className="btn btn-sm btn-primary" disabled={k >= marks.length - 1} onClick={() => setK(k + 1)}>下一步</button></div>
    </div>
  );
}
function Card({ v, color }: { v: number; color: "green" | "violet" | "blue" }) {
  const c = { green: "border-emerald-500", violet: "border-violet-500 -translate-y-2", blue: "border-blue-400" }[color];
  return <div className={"sl-cell flex h-16 w-12 flex-col items-center justify-between rounded-lg border-2 bg-white p-1 font-mono font-bold shadow dark:bg-slate-800 " + c}><span className="self-start text-xs">♠</span><span className="text-xl">{v}</span><span className="self-end text-xs">♠</span></div>;
}

export function Stage6() {
  return (
    <div className="space-y-4">
      <Concept id="s6-insertion" title="插入排序法 Insertion Sort" icon="🃏" parts={{
        life: <p className="text-lg">玩撲克牌時，左手拿著<b>已經排好</b>的牌，右手從桌上拿起一張新牌，從右往左比，找到正確的位置<b>插進去</b>。每拿一張就插一次，最後左手的牌就全部排好了。</p>,
        plain: <ol className="list-decimal space-y-1 pl-6"><li>左邊是<b>已排序區</b>，一開始只有第一張牌。</li><li>拿起下一張牌，存到 <code className="code">key_value</code>（它原本的格子可以被覆蓋了）。</li><li>從它左邊（<code className="code">j = i - 1</code>）開始往左比：比它大的牌就<b>往右移一格</b>。</li><li>遇到不比它大的牌，或已經到最左邊（j &lt; 0），就停下來。</li><li>把 key_value 放進空出來的位置 <code className="code">j + 1</code>。</li></ol>,
        picture: <div className="space-y-4"><CardsView /><AlgoVisualizer algos={["insertion"]} initial={[5, 3, 8, 1, 4]} /></div>,
        hands: <div className="space-y-2"><p>手上拿著一張牌。左邊那張牌（黃色）比手上的大嗎？大的話要往右移。</p><ManualGame algo="insertion" data={[5, 3, 8, 1, 4]} yes="比較大，往右移" no="沒有比較大，插在這裡" why={(s, y) => { const [j] = s.compare!; const key = s.held?.value; return y ? `${s.arr[j]} > ${key}，大的牌要讓位，往右移一格。` : `${s.arr[j]} 沒有大於 ${key}，所以 ${key} 就放在它的右邊。`; }} /></div>,
        syntax: <TryCode code={INS} />,
        lines: <LineNotes full notes={[
          { code: "for i in range(1, n):", syntax: "range(1, n)", plain: "從第二張牌（索引 1）開始，因為第一張自己就算排好了。" },
          { code: "    key_value = numbers[i]", syntax: "暫存", plain: "把要插入的牌拿在手上。", why: "等一下移動時位置 i 會被覆蓋，先存起來才不會不見。", ifDeleted: "數字會在移動時被蓋掉、消失。" },
          { code: "    j = i - 1", syntax: "指定運算", plain: "從手上這張牌的左邊一張開始比。" },
          { code: "    while j >= 0 and numbers[j] > key_value:", syntax: "while 迴圈＋and 邏輯運算", plain: "兩個條件**都**成立才繼續：還沒到最左邊，**而且**左邊的牌比較大。", why: "`j >= 0` 要放在前面：當 j = -1 時，and 前面已經是 False，Python 就不會再檢查後面，避免讀到 numbers[-1]（Python 的 -1 會變成最後一個元素，造成錯誤結果）。", mistake: "少了 `j >= 0` 時，j 變成 -1 會讀到串列最後一個元素，結果錯誤。" },
          { code: "        numbers[j + 1] = numbers[j]", syntax: "移動元素", plain: "把比較大的牌往右**複製**一格。", why: "**移動**只寫入一格；**交換**要同時改兩格。插入排序用移動，比較省工。", before: "例 [3, 5, 8, 1, 4]，key=1, j=2", after: "[3, 5, 8, 8, 4]（8 被複製到右邊）" },
          { code: "        j -= 1", syntax: "遞減", plain: "j 往左一格，繼續比較。" },
          { code: "    numbers[j + 1] = key_value", syntax: "插入", plain: "迴圈停下時，j 指向「不比 key 大的那張」或 -1，所以要放在它的右邊 j + 1。", mistake: "寫成 `numbers[j] = key_value` 會蓋掉不該動的牌。" },
        ]} />,
        mistakes: <MistakeMini items={[
          { wrong: INS.replace("        numbers[j + 1] = numbers[j]\n", ""), right: INS, why: "忘記移動元素：j 往左走了，但大的牌沒有往右讓位，key_value 插進去時會蓋掉別的數字，有數字消失。" },
          { wrong: INS.replace("while j >= 0 and numbers[j] > key_value", "while numbers[j] > key_value"), right: INS, why: "少了 `j >= 0`：當 j 變成 -1，`numbers[-1]` 會讀到最後一個元素，比較結果錯誤。" },
        ]} />,
        quiz: <Quiz items={[
          { id: "s6q1", q: "插入排序從哪個索引開始拿牌？", options: ["0", "1", "n − 1", "隨便"], answer: 1, why: "索引 0 那張一開始就算排好了。" },
          { id: "s6q2", q: "為什麼需要 key_value？", options: ["加速", "避免要插入的數字在移動時被覆蓋", "計算總和", "記錄索引"], answer: 1, why: "移動時位置 i 會被覆蓋。" },
          { id: "s6q3", q: "while 條件中 j >= 0 的用途？", options: ["避免讀到不該讀的位置", "讓迴圈跑更多次", "沒有用", "排序降冪"], answer: 0, why: "j 變成 -1 時要停下來。" },
          { id: "s6q4", q: "迴圈結束後，key_value 放在？", options: ["j", "j + 1", "i", "0"], answer: 1, why: "j 指向不比它大的那一張（或 -1），要放在右邊。" },
          { id: "s6q5", q: "已排序的資料 [1, 2, 3, 4, 5]，插入排序比較幾次？", options: ["10", "4", "0", "5"], answer: 1, why: "每張新牌只比一次就停（左邊都比它小），共 n − 1 = 4 次。" },
        ]} />,
        practice: <PracticeBox height="240px" task={{ id: "s6-p1", prompt: "完成插入排序，把 `[6, 2, 9, 3]` 由小到大排序後印出。", starter: "numbers = [6, 2, 9, 3]\nn = len(numbers)\nfor i in range(1, n):\n    key_value = numbers[i]\n    j = i - 1\n    while j >= 0 and numbers[j] > key_value:\n        numbers[j + 1] = numbers[j]\n        j -= 1\n    ____\nprint(numbers)", expected: "[2, 3, 6, 9]", hint: "把手上的牌放進空位：`numbers[j + 1] = key_value`（注意縮排 4 格）。" }} />,
      }} />
      <Discuss items={["「移動」和「交換」有什麼不同？各需要寫入幾個格子？", "為什麼插入排序很適合「幾乎排好」的資料？"]} />
    </div>
  );
}

// ================= Stage 7：比較實驗室 =================
export function Stage7() {
  const [scen, setScen] = useState("random");
  const [n, setN] = useState(8);
  const [seed, setSeed] = useState(0);
  const data = useMemo(() => SCENARIOS[scen].make(n), [scen, n, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const algos: AlgoKey[] = ["bubble", "bubbleOpt", "selection", "insertion"];
  const res = algos.map((a) => ({ a, r: simulate(a, data) }));
  const maxV = Math.max(1, ...res.flatMap((x) => [x.r.comparisons, x.r.swaps, x.r.moves]));
  const metrics: [string, "comparisons" | "swaps" | "moves", string][] = [["比較次數", "comparisons", "#eab308"], ["交換次數", "swaps", "#ef4444"], ["寫入（移動）次數", "moves", "#8b5cf6"]];
  return (
    <div className="space-y-4">
      <section className="card space-y-3">
        <h2 className="h2">⚖️ 三種排序演算法比較實驗室</h2>
        <div className="flex flex-wrap items-center gap-1">{Object.entries(SCENARIOS).map(([k, v]) => <button key={k} className={"tab border border-slate-200 dark:border-slate-700 " + (scen === k ? "tab-active" : "")} onClick={() => { setScen(k); setSeed(seed + 1); }}>{v.label}</button>)}
          <label className="ml-2 flex items-center gap-1 text-sm">資料個數<input type="range" min={4} max={12} value={n} onChange={(e) => setN(Number(e.target.value))} className="accent-blue-600" />{n}</label>
          {scen === "random" && <button className="btn btn-sm" onClick={() => setSeed(seed + 1)}>重新隨機</button>}</div>
        <div className="text-sm">四種方法使用<b>完全相同</b>的初始資料：<code className="code">[{data.join(", ")}]</code></div>
        <div className="overflow-x-auto"><table className="w-full"><thead><tr><th className="text-left">演算法</th><th>比較次數</th><th>交換次數</th><th>寫入（移動）次數</th><th>動畫步驟數</th><th>結果正確</th></tr></thead><tbody>
          {res.map(({ a, r }) => <tr key={a}><td className="text-left">{ALGO_NAMES[a]}</td><td>{r.comparisons}</td><td>{r.swaps}</td><td>{r.moves}</td><td>{r.steps.length}</td><td>{r.final.join() === [...data].sort((x, y) => x - y).join() ? "✓" : "✗"}</td></tr>)}
        </tbody></table></div>
        <div className="space-y-3">{metrics.map(([label, key, color]) => (
          <div key={key}><div className="text-sm font-semibold">{label}</div>
            {res.map(({ a, r }) => <div key={a} className="flex items-center gap-2 text-xs"><span className="w-40 shrink-0">{ALGO_NAMES[a]}</span><div className="h-4 rounded" style={{ width: `${(r[key] / maxV) * 60}%`, minWidth: 2, background: color }} /><span className="font-mono">{r[key]}</span></div>)}
          </div>))}</div>
        <div className="note-info text-sm space-y-1">
          <div><b>計數定義（四種方法都相同）：</b></div>
          <div>・<b>比較次數</b>：比較兩個元素大小的次數（if 或 while 裡真正比較元素的那一次）。</div>
          <div>・<b>交換次數</b>：把兩個<b>不同位置</b>的元素互換的次數。插入排序用「移動」不用交換，所以是 0。</div>
          <div>・<b>寫入（移動）次數</b>：程式寫入串列元素的次數。一次交換＝寫入 2 格；插入排序每移動一張牌＝寫入 1 格，最後放下 key_value 也算 1 次。選擇排序每輪都會執行交換那一行（即使是自己和自己），所以仍會寫入 2 格。</div>
          <div>・<b>動畫步驟數</b>只是「教學動畫有幾格」，和你設定的播放速度一樣，<b>不能</b>當作真正的執行效率。</div>
        </div>
      </section>
      <section className="card space-y-2">
        <h2 className="h2">📊 時間複雜度與穩定性</h2>
        <div className="overflow-x-auto"><table><thead><tr><th>演算法</th><th>最佳</th><th>平均</th><th>最差</th><th>穩定？</th><th>說明</th></tr></thead><tbody>
          <tr><td>氣泡排序（基礎版）</td><td>O(n²)</td><td>O(n²)</td><td>O(n²)</td><td>✓ 穩定</td><td>不管資料如何都比較 n(n−1)/2 次</td></tr>
          <tr><td>氣泡排序（提早結束版）</td><td>O(n)</td><td>O(n²)</td><td>O(n²)</td><td>✓ 穩定</td><td>已排序時第一輪就結束</td></tr>
          <tr><td>選擇排序</td><td>O(n²)</td><td>O(n²)</td><td>O(n²)</td><td>✗ 不穩定</td><td>比較次數固定；交換最少（每輪最多 1 次）</td></tr>
          <tr><td>插入排序</td><td>O(n)</td><td>O(n²)</td><td>O(n²)</td><td>✓ 穩定</td><td>幾乎排好的資料非常快</td></tr>
        </tbody></table></div>
        <div className="note-info text-sm"><b>穩定排序</b>：兩筆資料「排序依據」相同時，排序後仍保持原本的前後順序。例：小明和小華都是 80 分，原本小明在前；穩定排序後小明仍在小華前面。選擇排序的「遠距離交換」可能把相同的值換到後面，所以不穩定。</div>
        <StabilityDemo />
        <div className="note-warn text-sm"><b>Python 內建的 sort() / sorted() 用的是哪一種？</b> 都不是！Python 使用一種稱為 <b>Timsort</b> 系列的混合式排序（結合合併排序與插入排序的想法），是<b>穩定</b>的，最差情況是 O(n log n)，比這三種基礎排序快很多。學這三種基礎排序是為了理解「比較、交換、移動」的原理。</div>
      </section>
      <section className="card"><h2 className="h2 mb-2">🎬 逐步觀看</h2><AlgoVisualizer algos={["bubble", "bubbleOpt", "selection", "insertion"]} initial={data} /></section>
      <Discuss items={["哪一種資料情境下，三種方法的差距最大？", "為什麼交換次數少，不一定代表比較快？"]} />
    </div>
  );
}

function StabilityDemo() {
  const rows: [string, number][] = [["A小明", 2], ["B小華", 2], ["C阿德", 1]];
  // 選擇排序依分數由小到大：第 1 輪把 C(1) 和 A 交換 → [C, B, A]，A 跑到 B 後面
  return (
    <div className="grid gap-2 text-sm md:grid-cols-3">
      <div className="rounded-lg border p-2 dark:border-slate-700"><b>原始</b>：{rows.map((r) => `${r[0]}(${r[1]})`).join("、")}</div>
      <div className="rounded-lg border p-2 dark:border-slate-700"><b>穩定排序（插入、Python）</b>：C阿德(1)、<u>A小明(2)、B小華(2)</u> ← A 仍在 B 前</div>
      <div className="rounded-lg border p-2 dark:border-slate-700"><b>選擇排序</b>：第 1 輪把 C 和 A 交換 → C阿德(1)、<u>B小華(2)、A小明(2)</u> ← A 跑到 B 後面</div>
    </div>
  );
}
