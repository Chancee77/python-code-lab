import { useMemo, useState } from "react";
import { Concept, LineNotes, Quiz, PracticeBox, TryCode, MistakeMini, Think, Discuss } from "../ui";
import { DragCards, ListBoxes, CompareLab, SwapBoxes, PointerWalk, StringCompare } from "../widgets";
import { Inline } from "../../components/common/Rich";

// ================= Stage 0：什麼是排序？ =================
const LIFE = [
  ["📝", "考試成績排名", "老師把全班分數由高到低排，第一名在最上面。"],
  ["💰", "富豪排行榜", "雜誌把富豪的資產由大到小排列。"],
  ["🧍", "身高排隊", "體育課由矮到高排成一列。"],
  ["🛒", "商品價格", "購物網站「價格由低到高」的按鈕。"],
  ["📖", "英文字典", "單字依照字母 a、b、c… 的順序排列。"],
  ["🎵", "熱門排行榜", "歌曲依照播放次數由多到少排列。"],
  ["🃏", "整理撲克牌", "拿到牌後一張一張插到正確的位置。"],
];

export function Stage0() {
  return (
    <div className="space-y-4">
      <Concept id="s0-what" title="什麼是排序？" icon="🔢" parts={{
        life: <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{LIFE.map(([i, t, d]) => <div key={t} className="rounded-xl border p-3 dark:border-slate-700"><div className="text-3xl">{i}</div><div className="font-semibold">{t}</div><div className="text-sm muted">{d}</div></div>)}</div>,
        plain: <div className="space-y-2 text-lg"><p><b>排序</b>就是：把原本沒有特定順序的資料，<b>按照某種規則</b>重新排列。</p><ul className="list-disc pl-6 text-base"><li>「規則」可能是：由小到大（<b>升冪</b>）、由大到小（<b>降冪</b>）、照字母順序……</li><li>排序<b>不會</b>增加或減少資料，只是改變資料的位置。</li><li>排好之後，找第一名、找最小值、找中間值都會變得很容易。</li></ul></div>,
        picture: <div className="space-y-3"><div className="text-sm">排序前（沒有規則）：</div><ListBoxes items={[8, 3, 6, 1, 5]} /><div className="text-sm">由小到大排序後（升冪）：</div><ListBoxes items={[1, 3, 5, 6, 8]} /><div className="text-sm">由大到小排序後（降冪）：</div><ListBoxes items={[8, 6, 5, 3, 1]} /><p className="text-sm muted">注意：三排都是同樣的五個數字，只是位置不同。</p></div>,
        hands: <div className="space-y-4"><DragCards initial={[8, 3, 6, 1, 5]} target="asc" label="① 把卡片排成「由小到大」：" /><DragCards initial={[8, 3, 6, 1, 5]} target="desc" label="② 把卡片排成「由大到小」：" /><Think items={["你是怎麼找到最小值的？是不是一個一個看過去？", "你有沒有拿兩個數字來比較，看哪一個比較小？", "你有沒有把兩張卡片交換位置？", "如果有 1000 張卡片，你還能用同樣的方法嗎？電腦能不能用類似的方法？"]} /></div>,
        syntax: <div className="space-y-2"><p>這個階段先不寫複雜程式。先看看 Python 只用一行就能排序（下一個階段會詳細拆解）：</p><TryCode code={"print(sorted([8, 3, 6, 1, 5]))"} /><p className="text-sm muted">之後我們會學到：電腦其實也是用「比較」和「交換」一步一步完成排序。</p></div>,
        lines: <LineNotes notes={[{ code: "print(sorted([8, 3, 6, 1, 5]))", syntax: "函式呼叫", plain: "`[8, 3, 6, 1, 5]` 是五個數字的串列；`sorted(...)` 把它排好；`print(...)` 把結果顯示出來。", why: "先讓你知道 Python 能做到排序，後面階段再一個一個拆開學。", after: "[1, 3, 5, 6, 8]" }]} />,
        mistakes: <div className="space-y-2 text-sm"><div className="note-warn">❌ 以為排序會「刪掉重複的數字」：<code className="code">sorted([3, 1, 3])</code> 的結果是 <code className="code">[1, 3, 3]</code>，兩個 3 都還在。</div><div className="note-warn">❌ 以為排序後資料會變少或變多：排序只改變位置，數量一定一樣。</div><TryCode code={"print(sorted([3, 1, 3]))"} /></div>,
        quiz: <Quiz items={[
          { id: "s0q1", q: "把 [8, 3, 6, 1, 5] 由小到大排序，第一個數字是？", options: ["8", "1", "3", "5"], answer: 1, why: "由小到大（升冪）時，最小的 1 排最前面。" },
          { id: "s0q2", q: "「由大到小」又叫做？", options: ["升冪", "降冪", "倒序", "亂序"], answer: 1, why: "數值往下降，所以叫降冪。" },
          { id: "s0q3", q: "排序後資料的個數會？", options: ["變少", "變多", "不變", "看情況"], answer: 2, why: "排序只改變位置，不增加也不刪除資料。" },
          { id: "s0q4", q: "英文字典是依照什麼規則排序？", options: ["字母順序", "單字長度", "出現次數", "隨機"], answer: 0, why: "字典依照字母 a→z 的順序排列。" },
          { id: "s0q5", q: "手動排序時，你最常做的兩個動作是？", options: ["加法與減法", "比較與交換", "輸入與輸出", "刪除與新增"], answer: 1, why: "幾乎所有排序方法都是靠「比較兩個資料」和「交換或移動位置」完成。" },
        ]} />,
        practice: <PracticeBox task={{ id: "s0-p1", prompt: "把程式中的串列改成由大到小排序並輸出：只要在 `sorted(...)` 的括號裡，數字串列的後面加上 `, reverse=True`。應該輸出 `[8, 6, 5, 3, 1]`。", starter: "print(sorted([8, 3, 6, 1, 5]))", expected: "[8, 6, 5, 3, 1]", hint: "寫成 `print(sorted([8, 3, 6, 1, 5], reverse=True))`" }} />,
      }} />
      <Discuss items={["生活中還有哪些地方用到排序？它的規則是什麼？", "如果兩個同學分數一樣，排名要怎麼決定？（這會在 Stage 9 討論）"]} />
    </div>
  );
}

// ================= Stage 1：Python 基礎 =================
export function Stage1() {
  const [idx, setIdx] = useState(0);
  const nums = [8, 3, 6, 1, 5];
  return (
    <div className="space-y-4">
      <Concept id="s1-list" title="串列 List" icon="📦" parts={{
        life: <p className="text-lg">想像一排<b>置物櫃</b>：每一格都可以放東西，櫃子上有<b>編號</b>。一般變數像<b>一個</b>盒子只能放一個值；串列像<b>一整排</b>置物櫃，可以放很多個值。</p>,
        plain: <ul className="list-disc space-y-1 pl-6"><li><b>串列（List）</b>：用一個名字保存「很多個資料」，寫在中括號 <code className="code">[ ]</code> 裡，用逗號隔開。</li><li><b>元素（Element）</b>：串列裡的每一個資料。</li><li><b>索引（Index）</b>：元素的位置編號，<b>從 0 開始</b>。</li><li><b>len()</b>：算出串列有幾個元素。</li></ul>,
        picture: <div className="space-y-2"><ListBoxes items={nums} pointers={{ [`numbers[${idx}]`]: idx }} hl={[idx]} /><label className="flex items-center gap-2 text-sm">選一個索引：<input type="range" min={0} max={4} value={idx} onChange={(e) => setIdx(Number(e.target.value))} className="accent-blue-600" /> <code className="code">numbers[{idx}]</code> = <b className="font-mono">{nums[idx]}</b></label><div className="note-info text-sm"><b>為什麼從 0 開始？</b> 索引代表「從開頭往後走幾步」。第一個元素就在開頭，走 0 步；第二個元素走 1 步……所以 5 個元素的索引是 0～4，<b>最後一個索引是 len − 1 = 4</b>。</div></div>,
        hands: <div className="space-y-2"><p>點選格子，猜猜它的索引：</p><IndexGame /></div>,
        syntax: <TryCode code={"numbers = [8, 3, 6, 1, 5]\nprint(numbers[0])      # 讀取第一個元素\nprint(len(numbers))    # 有幾個元素\nnumbers[1] = 30        # 修改索引 1 的元素\nnumbers.append(9)      # 在最後面加上 9\nprint(numbers)\nfor x in numbers:      # 走訪每一個元素\n    print(x)"} />,
        lines: <LineNotes notes={[
          { code: "numbers = [8, 3, 6, 1, 5]", syntax: "建立串列", plain: "建立一個叫 numbers 的串列，裡面有 5 個元素。", after: "numbers = [8, 3, 6, 1, 5]" },
          { code: "print(numbers[0])", syntax: "索引讀取", plain: "中括號裡的 0 是索引，讀取第一個元素 8。", mistake: "寫成 `numbers(0)`（小括號是呼叫函式，不是讀取元素）。" },
          { code: "print(len(numbers))", syntax: "len() 函式", plain: "len 是 length（長度），回傳元素個數 5。" },
          { code: "numbers[1] = 30", syntax: "指定運算", plain: "把索引 1 的元素改成 30。", before: "[8, 3, 6, 1, 5]", after: "[8, 30, 6, 1, 5]" },
          { code: "numbers.append(9)", syntax: "append() 方法", plain: "append 是「附加」：把 9 加到串列最後面。", before: "[8, 30, 6, 1, 5]", after: "[8, 30, 6, 1, 5, 9]", mistake: "寫成 `numbers = numbers.append(9)`，append 回傳 None，numbers 會變成 None。" },
          { code: "for x in numbers:\n    print(x)", syntax: "for 迴圈走訪", plain: "x 會依序等於每一個元素，每一圈印出一個。", why: "要對每個元素做同樣的事時，用迴圈就不用寫很多行。" },
        ]} full />,
        mistakes: <MistakeMini items={[
          { wrong: "numbers = [8, 3, 6, 1, 5]\nprint(numbers[5])", right: "numbers = [8, 3, 6, 1, 5]\nprint(numbers[4])", why: "5 個元素的最後一個索引是 4，讀取 [5] 會出現 **IndexError**。" },
          { wrong: "numbers = [8, 3]\nnumbers = numbers.append(5)\nprint(numbers)", right: "numbers = [8, 3]\nnumbers.append(5)\nprint(numbers)", why: "append() 直接修改串列、回傳 None。把它的結果指定回 numbers，numbers 就變成 None 了。" },
        ]} />,
        quiz: <Quiz items={[
          { id: "s1q1", q: "numbers = [8, 3, 6, 1, 5]，numbers[2] 是？", options: ["3", "6", "8", "1"], answer: 1, why: "索引從 0 開始：[0]=8、[1]=3、[2]=6。" },
          { id: "s1q2", q: "len([8, 3, 6, 1, 5]) 是？", options: ["4", "5", "6", "0"], answer: 1, why: "有 5 個元素。" },
          { id: "s1q3", q: "5 個元素的串列，最後一個索引是？", options: ["5", "4", "0", "-0"], answer: 1, why: "最後一個索引 = len − 1 = 4。" },
          { id: "s1q4", q: "執行 a = [1, 2]; a.append(3) 後，a 是？", options: ["[1, 2]", "[3, 1, 2]", "[1, 2, 3]", "None"], answer: 2, why: "append 加在最後面。" },
          { id: "s1q5", q: "預測輸出", code: "a = [5, 7]\na[0] = 9\nprint(a)", options: ["[5, 7]", "[9, 7]", "[5, 9]", "[9, 5, 7]"], answer: 1, why: "a[0] = 9 把索引 0 的 5 改成 9。" },
        ]} />,
        practice: <PracticeBox task={{ id: "s1-p1", prompt: "建立串列 `numbers = [8, 3, 6, 1, 5]`，用 append() 加上 7，再用 for 迴圈把每個元素印在不同行。", starter: "numbers = [8, 3, 6, 1, 5]\n# 在這裡加上 7\n\n# 用 for 迴圈印出每個元素\n", expected: "8\n3\n6\n1\n5\n7", hint: "`numbers.append(7)`，然後 `for x in numbers:` 下一行縮排 `print(x)`。" }} />,
      }} />

      <Concept id="s1-compare" title="比較運算子" icon="⚖️" parts={{
        life: <p className="text-lg">比身高、比價錢、比分數——排序的每一步都在問：「<b>這兩個誰比較大？</b>」</p>,
        plain: <div className="overflow-x-auto"><table><thead><tr><th>符號</th><th>讀法</th><th>例子</th><th>結果</th></tr></thead><tbody>{[[">", "大於", "8 > 3", "True"], ["<", "小於", "8 < 3", "False"], ["==", "等於（兩個等號！）", "3 == 3", "True"], [">=", "大於或等於", "3 >= 3", "True"], ["<=", "小於或等於", "5 <= 3", "False"], ["!=", "不等於", "8 != 3", "True"]].map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={i} className="font-mono">{c}</td>)}</tr>)}</tbody></table><p className="mt-2">比較的結果只有兩種：<b>True（真）</b>或 <b>False（假）</b>，這種值叫做「布林值」。</p></div>,
        picture: <div className="flex flex-wrap items-center gap-4 text-2xl font-mono"><span className="rounded-lg border-2 border-blue-500 px-3 py-1">8</span><span>&gt;</span><span className="rounded-lg border-2 border-blue-500 px-3 py-1">3</span><span>→</span><span className="rounded-lg bg-emerald-100 px-3 py-1 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">✓ True</span></div>,
        hands: <CompareLab />,
        syntax: <TryCode code={"a = 8\nb = 3\nprint(a > b)\nprint(a < b)\nprint(a == b)\nprint(a != b)\nif a > b:\n    print('a 比較大')"} />,
        lines: <LineNotes notes={[
          { code: "print(a > b)", syntax: "比較運算", plain: "比較 8 > 3，成立，所以印出 True。" },
          { code: "print(a == b)", syntax: "相等比較", plain: "兩個等號是「問是否相等」，8 不等於 3，印出 False。", mistake: "寫成一個等號 `a = b` 是「把 b 放進 a」，意思完全不同。" },
          { code: "if a > b:", syntax: "if 判斷式", plain: "如果比較結果是 True，就執行下面縮排的程式。", why: "排序時就是用 if 決定要不要交換。" },
        ]} />,
        mistakes: <MistakeMini items={[{ wrong: "a = 8\nb = 3\nif a = b:\n    print('一樣')", right: "a = 8\nb = 3\nif a == b:\n    print('一樣')\nelse:\n    print('不一樣')", why: "if 裡面判斷相等要用 `==`。一個 `=` 是指定，放在 if 裡會出現 **SyntaxError**。" }]} />,
        quiz: <Quiz items={[
          { id: "s1c1", q: "5 >= 5 的結果是？", options: ["True", "False"], answer: 0, why: "「大於或等於」，5 等於 5，所以成立。" },
          { id: "s1c2", q: "判斷 x 是否等於 3 的正確寫法？", options: ["x = 3", "x == 3", "x === 3", "x =< 3"], answer: 1, why: "Python 用兩個等號判斷相等。" },
          { id: "s1c3", q: "預測輸出", code: "print(2 != 2)", options: ["True", "False"], answer: 1, why: "2 等於 2，「不等於」不成立。" },
          { id: "s1c4", q: "升冪排序時，若左邊 > 右邊，代表？", options: ["順序正確", "順序錯了，要交換", "兩個相等", "程式錯誤"], answer: 1, why: "由小到大時左邊應該比較小，左邊比較大就是順序錯了。" },
          { id: "s1c5", q: "比較運算的結果是哪一種型態？", options: ["整數", "字串", "布林值 True/False", "串列"], answer: 2, why: "比較的結果只有 True 或 False。" },
        ]} />,
        practice: <PracticeBox task={{ id: "s1-p2", prompt: "a = 7、b = 12。寫一個 if：如果 a 大於 b 就印出 `a`，否則印出 `b`（也就是印出比較大的變數名稱）。", starter: "a = 7\nb = 12\n", expected: "b", hint: "if a > b:\n    print('a')\nelse:\n    print('b')" }} />,
      }} />

      <Concept id="s1-swap" title="交換兩個變數" icon="🔁" parts={{
        life: <p className="text-lg">左手拿可樂、右手拿果汁，想要交換：直接換會掉！要先把可樂<b>放在桌上（暫存）</b>，右手的果汁交給左手，再把桌上的可樂拿到右手。</p>,
        plain: <p>電腦的變數一次只能裝一個值。如果直接寫 <code className="code">a = b</code>，a 原本的值就被蓋掉、找不回來了。所以需要第三個變數 <code className="code">temp</code>（temporary，暫時的）先保管。</p>,
        picture: <SwapBoxes />,
        hands: <SwapGuess />,
        syntax: <div className="space-y-2"><TryCode code={"a = 8\nb = 3\ntemp = a\na = b\nb = temp\nprint(a, b)"} /><p>Python 還有更短的寫法：</p><TryCode code={"a = 8\nb = 3\na, b = b, a\nprint(a, b)\n\nnumbers = [8, 3, 6]\nnumbers[0], numbers[1] = numbers[1], numbers[0]\nprint(numbers)"} /></div>,
        lines: <LineNotes notes={[
          { code: "temp = a", syntax: "指定運算", plain: "把 a 的值複製一份到 temp。", before: "a=8, b=3", after: "a=8, b=3, temp=8", ifDeleted: "a 的 8 會在下一行被蓋掉，最後 a、b 都變成 3。" },
          { code: "a = b", syntax: "指定運算", plain: "把 b 的值放進 a（a 原本的 8 被覆蓋）。", after: "a=3, b=3, temp=8" },
          { code: "b = temp", syntax: "指定運算", plain: "把保管的 8 放進 b。", after: "a=3, b=8" },
          { code: "a, b = b, a", syntax: "多重指定（tuple 打包與拆開）", plain: "Python 會先算出右邊 (b, a) = (3, 8)，**算完之後**才一次放進左邊的 a、b，所以不需要 temp。", why: "右邊先完整計算好，就不會有「先被蓋掉」的問題。" },
          { code: "numbers[0], numbers[1] = numbers[1], numbers[0]", syntax: "交換串列元素", plain: "同樣的方法可以交換串列中兩個位置的元素——排序時最常用。", before: "[8, 3, 6]", after: "[3, 8, 6]" },
        ]} full />,
        mistakes: <MistakeMini items={[{ wrong: "a = 8\nb = 3\na = b\nb = a\nprint(a, b)", right: "a = 8\nb = 3\na, b = b, a\nprint(a, b)", why: "`a = b` 先把 a 蓋成 3，接著 `b = a` 又把 3 放回 b，結果兩個都是 3。" }]} />,
        quiz: <Quiz items={[
          { id: "s1s1", q: "預測輸出", code: "a = 1\nb = 2\na = b\nb = a\nprint(a, b)", options: ["2 1", "2 2", "1 1", "1 2"], answer: 1, why: "a 先被改成 2，b 再拿到 a 的 2。" },
          { id: "s1s2", q: "預測輸出", code: "a = 1\nb = 2\na, b = b, a\nprint(a, b)", options: ["2 1", "2 2", "1 2", "錯誤"], answer: 0, why: "右邊先算好 (2, 1)，再一次放進 a、b。" },
          { id: "s1s3", q: "用 temp 交換需要幾個指定敘述？", options: ["1", "2", "3", "4"], answer: 2, why: "temp = a、a = b、b = temp 共 3 行。" },
          { id: "s1s4", q: "交換 lst 的索引 0 和 2？", options: ["lst[0] = lst[2]", "lst[0], lst[2] = lst[2], lst[0]", "swap(lst, 0, 2)", "lst[0, 2] = lst[2, 0]"], answer: 1, why: "使用多重指定交換串列元素。" },
          { id: "s1s5", q: "temp 的用途是？", options: ["讓程式變快", "暫時保管會被覆蓋的值", "計算總和", "沒有用途"], answer: 1, why: "temp 先保管 a 的值，避免被蓋掉。" },
        ]} />,
        practice: <PracticeBox task={{ id: "s1-p3", prompt: "numbers = [5, 3, 8]。交換索引 0 和索引 1 的元素，然後印出 numbers。應該輸出 `[3, 5, 8]`。", starter: "numbers = [5, 3, 8]\n\nprint(numbers)", expected: "[3, 5, 8]", hint: "`numbers[0], numbers[1] = numbers[1], numbers[0]`" }} />,
      }} />

      <Concept id="s1-loop" title="迴圈與索引" icon="🔄" parts={{
        life: <p className="text-lg">老師點名：從 0 號開始，一個一個往下叫。<b>for 迴圈</b>就是讓電腦自動「一個一個做」。比較相鄰兩個人時，要看「你」和「你右邊那位」，也就是 i 和 i+1。</p>,
        plain: <div className="overflow-x-auto"><table><thead><tr><th>寫法</th><th>產生的數字（n = 5）</th><th>用途</th></tr></thead><tbody>
          <tr><td className="font-mono">range(n)</td><td className="font-mono">0, 1, 2, 3, 4</td><td>走訪每一個索引</td></tr>
          <tr><td className="font-mono">range(n-1)</td><td className="font-mono">0, 1, 2, 3</td><td>比較相鄰兩個（i 和 i+1）時，最後一個 i 只能到 3</td></tr>
          <tr><td className="font-mono">range(1, n)</td><td className="font-mono">1, 2, 3, 4</td><td>從第二個開始（插入排序會用到）</td></tr></tbody></table>
          <p className="mt-2">記住：<b>range 不包含結尾那個數字</b>。range(5) 到 4 為止。</p></div>,
        picture: <PointerWalk />,
        hands: <RangeGame />,
        syntax: <TryCode code={"numbers = [8, 3, 6, 1, 5]\nn = len(numbers)\nfor i in range(n - 1):\n    print(i, numbers[i], numbers[i + 1])"} />,
        lines: <LineNotes notes={[
          { code: "n = len(numbers)", syntax: "len()", plain: "n = 5。", why: "用變數記住長度，之後的 range 會用到。" },
          { code: "for i in range(n - 1):", syntax: "for 迴圈 + range", plain: "i 會依序是 0、1、2、3（共 4 圈）。", why: "每一圈都要看 i+1，所以 i 最多到 n−2。", ifDeleted: "改成 range(n) 時，i = 4 那圈會讀 numbers[5] → IndexError。" },
          { code: "    print(i, numbers[i], numbers[i + 1])", syntax: "索引運算", plain: "印出目前位置和右邊鄰居。", vars: "i=0: 8 3\ni=1: 3 6\ni=2: 6 1\ni=3: 1 5" },
        ]} full />,
        mistakes: <MistakeMini items={[{ wrong: "numbers = [8, 3, 6, 1, 5]\nfor i in range(len(numbers)):\n    print(numbers[i], numbers[i + 1])", right: "numbers = [8, 3, 6, 1, 5]\nfor i in range(len(numbers) - 1):\n    print(numbers[i], numbers[i + 1])", why: "最後一圈 i = 4，numbers[i + 1] 是 numbers[5]，不存在 → **IndexError**。" }]} />,
        quiz: <Quiz items={[
          { id: "s1l1", q: "list(range(4)) 是？", options: ["[1, 2, 3, 4]", "[0, 1, 2, 3]", "[0, 1, 2, 3, 4]", "[4]"], answer: 1, why: "range(4) 從 0 開始，不含 4。" },
          { id: "s1l2", q: "list(range(1, 4)) 是？", options: ["[1, 2, 3]", "[1, 2, 3, 4]", "[0, 1, 2, 3]", "[2, 3]"], answer: 0, why: "從 1 開始，不含 4。" },
          { id: "s1l3", q: "5 個元素要比較相鄰兩個，總共要比較幾對？", options: ["5", "4", "6", "10"], answer: 1, why: "(0,1)(1,2)(2,3)(3,4) 共 4 對 = n − 1。" },
          { id: "s1l4", q: "IndexError 的意思是？", options: ["縮排錯誤", "索引超出範圍", "型態錯誤", "名字打錯"], answer: 1, why: "list index out of range：讀取了不存在的位置。" },
          { id: "s1l5", q: "預測輸出", code: "for i in range(3):\n    print(i, end=' ')", options: ["1 2 3", "0 1 2", "0 1 2 3", "3"], answer: 1, why: "range(3) 產生 0、1、2。" },
        ]} />,
        practice: <PracticeBox task={{ id: "s1-p4", prompt: "numbers = [4, 9, 2, 7]。用 for 迴圈和 range(len(numbers) - 1)，對每一對相鄰元素印出比較結果 `numbers[i] > numbers[i + 1]`。", starter: "numbers = [4, 9, 2, 7]\n", expected: "False\nTrue\nFalse", hint: "for i in range(len(numbers) - 1):\n    print(numbers[i] > numbers[i + 1])" }} />,
      }} />
      <Discuss items={["為什麼程式設計師喜歡從 0 開始編號？", "如果要比較「每一個和它右邊兩格的元素」，range 要怎麼寫？"]} />
    </div>
  );
}

function IndexGame() {
  const items = [8, 3, 6, 1, 5];
  const [ask, setAsk] = useState(() => Math.floor(Math.random() * 5));
  const [res, setRes] = useState<null | boolean>(null);
  return (
    <div className="space-y-2">
      <div>請點選 <code className="code text-lg">numbers[{ask}]</code> 所在的格子：</div>
      <div className="flex gap-2">{items.map((v, i) => <button key={i} className="btn text-lg font-mono" onClick={() => setRes(i === ask)}>{v}</button>)}</div>
      {res !== null && <div className={res ? "note-ok" : "note-err"}>{res ? `✓ 正確！numbers[${ask}] = ${items[ask]}` : "✗ 還不對。提醒：最左邊那格是索引 0。"}{res && <button className="btn btn-sm ml-2" onClick={() => { setAsk(Math.floor(Math.random() * 5)); setRes(null); }}>再來一題</button>}</div>}
    </div>
  );
}

function SwapGuess() {
  const [pick, setPick] = useState<number | null>(null);
  const opts = ["a = b\nb = a", "temp = a\na = b\nb = temp", "a = temp\nb = a"];
  return (
    <div className="space-y-2">
      <p>a = 8、b = 3。哪一段程式能<b>正確交換</b> a 和 b？</p>
      <div className="grid gap-2 md:grid-cols-3">{opts.map((o, i) => <button key={i} className={"rounded-lg border-2 p-2 text-left " + (pick === i ? (i === 1 ? "border-emerald-500" : "border-red-500") : "border-slate-300 dark:border-slate-600")} onClick={() => setPick(i)}><pre className="font-mono text-sm">{o}</pre>{pick === i && <div className="mt-1 text-sm">{i === 1 ? "✓ 正確" : i === 0 ? "✗ a、b 最後都是 3" : "✗ temp 還沒有值，會出現 NameError"}</div>}</button>)}</div>
    </div>
  );
}

function RangeGame() {
  const qs: [string, string][] = [["range(5)", "0 1 2 3 4"], ["range(5 - 1)", "0 1 2 3"], ["range(1, 5)", "1 2 3 4"], ["range(2, 5)", "2 3 4"]];
  const [k, setK] = useState(0);
  const [v, setV] = useState("");
  const ok = v.trim().split(/[\s,]+/).join(" ") === qs[k][1];
  return (
    <div className="space-y-2">
      <div>輸入 <code className="code text-lg">{qs[k][0]}</code> 會產生哪些數字？（用空格分開）</div>
      <input className="input w-60 font-mono" value={v} onChange={(e) => setV(e.target.value)} />
      {v && <div className={ok ? "note-ok" : "note-warn"}>{ok ? "✓ 正確！" : "還不對：記得從起點開始，不包含結尾。"}</div>}
      <button className="btn btn-sm" onClick={() => { setK((k + 1) % qs.length); setV(""); }}>下一題</button>
    </div>
  );
}

// ================= Stage 2：Python 內建排序 =================
export function Stage2() {
  return (
    <div className="space-y-4">
      <Concept id="s2-sort" title="sort()、sorted() 與 reverse=True" icon="🧰" parts={{
        life: <p className="text-lg">兩種整理考卷的方式：<b>sort()</b> 像是把<b>原本那疊考卷</b>直接重新排好（原來的順序就不見了）；<b>sorted()</b> 像是<b>影印一份</b>再排序，原本那疊保持不動。</p>,
        plain: <div className="overflow-x-auto"><table><thead><tr><th>語法</th><th>會不會改變原串列</th><th>回傳什麼</th></tr></thead><tbody>
          <tr><td className="font-mono">numbers.sort()</td><td>✔ 會，直接改原串列</td><td className="font-mono">None（什麼都不回傳）</td></tr>
          <tr><td className="font-mono">sorted(numbers)</td><td>✘ 不會</td><td>一個<b>新的</b>排好的串列</td></tr></tbody></table>
          <p className="mt-2"><b>reverse=True</b>：reverse 是「反轉」，True 是「是、要」。預設 reverse=False 代表由小到大；設成 True 就變成由大到小。</p></div>,
        picture: <ReverseExplain />,
        hands: <SortVsSortedLab />,
        syntax: <TryCode code={"numbers = [5, 2, 9, 1, 7]\nnumbers.sort()\nprint(numbers)\nnumbers.sort(reverse=True)\nprint(numbers)\n\nscores = [5, 2, 9, 1, 7]\nresult = sorted(scores)\nprint(scores, result)\nprint(sorted(scores, reverse=True))"} />,
        lines: <LineNotes notes={[
          { code: "numbers.sort()", syntax: "串列方法 sort()", plain: "直接把 numbers 排成由小到大。", before: "[5, 2, 9, 1, 7]", after: "[1, 2, 5, 7, 9]", mistake: "寫成 `print(numbers.sort())` 會印出 None。" },
          { code: "numbers.sort(reverse=True)", syntax: "關鍵字參數 reverse", plain: "reverse=True 表示要「反過來」，變成由大到小。", after: "[9, 7, 5, 2, 1]", why: "題目要「從大到小」時使用（例如 b019 富豪榜）。", mistake: "寫成 `reverse=true`（小寫）會出現 NameError，True 第一個字母要大寫。" },
          { code: "result = sorted(scores)", syntax: "內建函式 sorted()", plain: "產生一個新的排好序的串列，存到 result；scores 不變。", before: "scores = [5, 2, 9, 1, 7]", after: "scores = [5, 2, 9, 1, 7]\nresult = [1, 2, 5, 7, 9]" },
          { code: "print(sorted(scores, reverse=True))", syntax: "sorted + reverse", plain: "直接印出由大到小的新串列。", after: "[9, 7, 5, 2, 1]" },
        ]} full />,
        mistakes: <MistakeMini items={[
          { wrong: "numbers = [5, 2, 9]\nprint(numbers.sort())", right: "numbers = [5, 2, 9]\nnumbers.sort()\nprint(numbers)", why: "sort() 會修改串列但**回傳 None**，所以要先排序，再印出串列本身。" },
          { wrong: "numbers = [5, 2, 9]\nnumbers = numbers.sort()\nprint(numbers)", right: "numbers = [5, 2, 9]\nnumbers = sorted(numbers)\nprint(numbers)", why: "把 sort() 的回傳值 None 存回 numbers，資料就不見了。" },
        ]} />,
        quiz: <Quiz items={[
          { id: "s2q1", q: "預測輸出", code: "a = [3, 1, 2]\nb = a.sort()\nprint(b)", options: ["[1, 2, 3]", "None", "[3, 1, 2]", "錯誤"], answer: 1, why: "sort() 回傳 None。" },
          { id: "s2q2", q: "預測輸出", code: "a = [3, 1, 2]\nb = sorted(a)\nprint(a)", options: ["[1, 2, 3]", "[3, 1, 2]", "None", "[3, 2, 1]"], answer: 1, why: "sorted() 不會修改原串列。" },
          { id: "s2q3", q: "要由大到小，要加上？", options: ["reverse=False", "reverse=True", "desc=True", "big=True"], answer: 1, why: "reverse=True 代表反轉預設的由小到大。" },
          { id: "s2q4", q: "沒有寫 reverse 時，預設是？", options: ["由小到大", "由大到小", "隨機", "不排序"], answer: 0, why: "預設 reverse=False，由小到大。" },
          { id: "s2q5", q: "想保留原本的順序，又要得到排序結果，應該用？", options: ["sort()", "sorted()", "reverse()", "append()"], answer: 1, why: "sorted() 會回傳新串列。" },
        ]} />,
        practice: <PracticeBox task={{ id: "s2-p1", prompt: "numbers = [5, 2, 9, 1, 7]。先用 sorted() 印出由大到小的結果，再印出 numbers 本身（證明沒有被改變）。", starter: "numbers = [5, 2, 9, 1, 7]\n", expected: "[9, 7, 5, 2, 1]\n[5, 2, 9, 1, 7]", hint: "print(sorted(numbers, reverse=True))\nprint(numbers)" }} />,
      }} />
      <Discuss items={["什麼情況下你會想保留原本的順序？（例如：要同時顯示「報名順序」和「成績排名」）", "如果寫了 reverse=False，結果會怎樣？"]} />
    </div>
  );
}

function ReverseExplain() {
  const [rev, setRev] = useState(false);
  const data = [5, 2, 9, 1, 7];
  const out = [...data].sort((a, b) => (rev ? b - a : a - b));
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 font-mono text-lg">sorted(numbers, reverse=<button className={"btn " + (rev ? "btn-primary" : "")} onClick={() => setRev(!rev)} aria-pressed={rev}>{rev ? "True" : "False"}</button>)</div>
      <ListBoxes items={out} name="結果" />
      <p className="text-sm">按按看中間的按鈕：<b>False</b>（預設，不反轉）→ 由小到大；<b>True</b>（要反轉）→ 由大到小。</p>
    </div>
  );
}

function SortVsSortedLab() {
  const [text, setText] = useState("5 2 9 1 7");
  const [ran, setRan] = useState(false);
  const [rev, setRev] = useState(false);
  const data = useMemo(() => text.split(/[\s,]+/).filter(Boolean).map(Number).filter((x) => Number.isFinite(x)).slice(0, 10), [text]);
  const sortedData = [...data].sort((a, b) => (rev ? b - a : a - b));
  const fmt = (a: number[]) => "[" + a.join(", ") + "]";
  const R = rev ? "reverse=True" : "";
  const Panel = ({ title, code, origAfter, ret, retNote, changed }: { title: string; code: string; origAfter: number[]; ret: string; retNote: string; changed: boolean }) => (
    <div className="min-w-0 space-y-2 rounded-xl border p-3 dark:border-slate-700">
      <div className="font-semibold">{title}</div>
      <pre className="pre text-sm">{code}</pre>
      <table className="w-full text-sm"><tbody>
        <tr><td className="pr-2">原始串列（執行前）</td><td className="font-mono">{fmt(data)}</td></tr>
        <tr><td className="pr-2">原始串列（執行後）</td><td className="font-mono">{ran ? fmt(origAfter) : "—"}</td></tr>
        <tr><td className="pr-2">函式回傳值</td><td className="font-mono">{ran ? ret : "—"}</td></tr>
        <tr><td className="pr-2">排序結果在哪裡</td><td>{ran ? retNote : "—"}</td></tr>
        <tr><td className="pr-2">原始串列被修改了嗎？</td><td>{ran ? (changed ? "✔ 是，被修改了" : "✘ 沒有，保持原樣") : "—"}</td></tr>
      </tbody></table>
    </div>
  );
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2"><label className="text-sm">輸入數字：<input className="input inline-block w-48 font-mono" value={text} onChange={(e) => { setText(e.target.value); setRan(false); }} /></label>
        <label className="flex items-center gap-1 text-sm"><input type="checkbox" checked={rev} onChange={(e) => { setRev(e.target.checked); setRan(false); }} />reverse=True</label>
        <button className="btn btn-primary btn-sm" onClick={() => setRan(true)}>執行</button><button className="btn btn-sm" onClick={() => setRan(false)}>回到執行前</button></div>
      <div className="grid gap-2 md:grid-cols-2">
        <Panel title="左：sort()" code={`numbers = ${fmt(data)}\nresult = numbers.sort(${R})`} origAfter={sortedData} ret="None" retNote="在 numbers 本身（result 是 None）" changed={fmt(data) !== fmt(sortedData)} />
        <Panel title="右：sorted()" code={`numbers = ${fmt(data)}\nresult = sorted(numbers${R ? ", " + R : ""})`} origAfter={data} ret={fmt(sortedData)} retNote="在新的串列 result" changed={false} />
      </div>
      <p className="text-xs muted">上面的表格是教學模擬；按下方用真正的 Python 驗證：</p>
      <TryCode code={`numbers = ${fmt(data)}\nresult = numbers.sort(${R})\nprint("sort():   numbers =", numbers, " result =", result)\n\nnumbers = ${fmt(data)}\nresult = sorted(numbers${R ? ", " + R : ""})\nprint("sorted(): numbers =", numbers, " result =", result)`} />
    </div>
  );
}

// ================= Stage 3：整數排序與字串排序 =================
export function Stage3() {
  return (
    <div className="space-y-4">
      <Concept id="s3-strint" title="整數排序 vs 字串排序" icon="🔤" parts={{
        life: <p className="text-lg">在字典裡，「<b>ab</b>」排在「<b>b</b>」前面，因為先看第一個字母 a &lt; b。電腦看「字串」的數字也是這樣<b>一個字一個字</b>比，所以 "10" 會排在 "2" 前面！</p>,
        plain: <div className="space-y-2"><div className="grid gap-2 md:grid-cols-2"><div className="rounded-lg border p-2 dark:border-slate-700"><b>整數</b> <code className="code">[2, 10, 3]</code><br />比「數值大小」→ <code className="code">[2, 3, 10]</code></div><div className="rounded-lg border p-2 dark:border-slate-700"><b>字串</b> <code className="code">["2", "10", "3"]</code><br />逐字比「字元編碼」→ <code className="code">["10", "2", "3"]</code></div></div><p><b>重點：</b><code className="code">input()</code> 讀進來的資料<b>一定是字串</b>，要用 <code className="code">int()</code> 轉成整數，才會照數值大小排序。</p></div>,
        picture: <StringCompare a="10" b="2" />,
        hands: <div className="space-y-3"><p>自己輸入兩個字串比比看（試試 "Amy" 和 "amy"、"Ann" 和 "Anna"）：</p><StringCompare a="Amy" b="amy" /></div>,
        syntax: <TryCode code={"print(sorted([2, 10, 3]))\nprint(sorted(['2', '10', '3']))\nprint(sorted(['banana', 'Apple', 'cherry']))\nprint(sorted(['banana', 'Apple', 'cherry'], key=str.lower))"} />,
        lines: <LineNotes notes={[
          { code: "print(sorted([2, 10, 3]))", syntax: "整數排序", plain: "依數值大小。", after: "[2, 3, 10]" },
          { code: "print(sorted(['2', '10', '3']))", syntax: "字串排序", plain: "先比第一個字元：'1'(49) < '2'(50) < '3'(51)。", after: "['10', '2', '3']", why: "讓你看到「字串」和「整數」排序結果不同。" },
          { code: "print(sorted(['banana', 'Apple', 'cherry']))", syntax: "字串排序（區分大小寫）", plain: "大寫字母的編碼（65～90）比小寫（97～122）小，所以大寫開頭的排前面。", after: "['Apple', 'banana', 'cherry']" },
          { code: "print(sorted([...], key=str.lower))", syntax: "不區分大小寫排序", plain: "比較前先把每個字串轉成小寫來比，但輸出的還是原本的字串。", why: "需要「字典順序、不管大小寫」時使用。" },
        ]} />,
        mistakes: <MistakeMini items={[{ wrong: "data = input().split()\ndata.sort()\nprint(data)", right: "data = list(map(int, input().split()))\ndata.sort()\nprint(data)", why: "沒有轉成整數時，'10' 會排在 '2' 前面。", stdin: "2 10 3" }]} />,
        quiz: <Quiz items={[
          { id: "s3q1", q: "sorted(['2', '10', '3']) 的結果？", options: ["['2', '3', '10']", "['10', '2', '3']", "['3', '2', '10']", "錯誤"], answer: 1, why: "字串逐字比較，'1' < '2'。" },
          { id: "s3q2", q: "input() 讀到的資料型態是？", options: ["int", "str", "list", "看輸入什麼"], answer: 1, why: "input() 一律回傳字串。" },
          { id: "s3q3", q: "'Zoo' 和 'apple' 誰排前面（預設排序）？", options: ["'Zoo'", "'apple'"], answer: 0, why: "大寫 Z(90) < 小寫 a(97)。" },
          { id: "s3q4", q: "'Ann' 和 'Anna' 誰比較小？", options: ["'Ann'", "'Anna'", "一樣"], answer: 0, why: "前三個字一樣，'Ann' 先用完，較短的比較小。" },
          { id: "s3q5", q: "要不分大小寫排序，可以用？", options: ["key=str.lower", "reverse=True", "int()", "len()"], answer: 0, why: "key=str.lower 讓 Python 用小寫版本來比較。" },
        ]} />,
        practice: <PracticeBox task={{ id: "s3-p1", prompt: "輸入一行數字 `12 9 100 3`。把它們轉成整數後由小到大排序，印出串列。", stdin: "12 9 100 3", starter: "data = input().split()\n", expected: "[3, 9, 12, 100]", hint: "data = list(map(int, input().split()))\ndata.sort()\nprint(data)" }} />,
      }} />

      <Concept id="s3-input" title="輸入資料拆解實驗室" icon="🧪" parts={{
        life: <p className="text-lg">收到一張寫著「5 12 35 99 6 20」的紙條。你要先<b>看懂第一個數字是「有幾筆」</b>，再把後面的數字一個一個拿出來排序。</p>,
        plain: <p><code className="code">list(map(int, input().split()))</code> 其實是四個動作串在一起：讀取 → 切開 → 轉整數 → 變成串列。下一步會一個一個拆開看。</p>,
        picture: <InputPipeline />,
        hands: <InputPipeline editable />,
        syntax: <TryCode code={"line = input()\nparts = line.split()\nnums = map(int, parts)\ndata = list(nums)\nN = data[0]\narr = data[1:]\nprint(line, parts, data, N, arr, sep='\\n')"} stdin={"5 12 35 99 6 20"} />,
        lines: <LineNotes full notes={[
          { code: "line = input()", syntax: "input() 讀取一行", plain: "把整行文字讀進來，型態是 str。", before: "（鍵盤輸入 5 12 35 99 6 20）", after: "line = '5 12 35 99 6 20'（str）", ifDeleted: "沒有資料可以處理。" },
          { code: "parts = line.split()", syntax: "字串方法 split()", plain: "依照空白切開，變成字串串列。", after: "['5', '12', '35', '99', '6', '20']（list of str）", mistake: "忘記 split() 直接 int(line) → ValueError。" },
          { code: "nums = map(int, parts)", syntax: "map(函式, 資料)", plain: "把 int 套用到每一個字串上，轉成整數。map 會「等到需要時才轉換」。", after: "map 物件（還沒變成串列）" },
          { code: "data = list(nums)", syntax: "list() 轉成串列", plain: "把 map 的結果變成真正的串列，才能用索引和排序。", after: "[5, 12, 35, 99, 6, 20]（list of int）" },
          { code: "N = data[0]", syntax: "索引", plain: "第一個數字是資料筆數 N。", after: "N = 5" },
          { code: "arr = data[1:]", syntax: "切片 slicing", plain: "`[1:]` 表示「從索引 1 到最後」，也就是去掉 N。", after: "arr = [12, 35, 99, 6, 20]", ifDeleted: "若直接排序 data，N 也會被排進去。" },
        ]} />,
        mistakes: <MistakeMini items={[{ wrong: "data = list(map(int, input().split()))\ndata.sort(reverse=True)\nprint(*data)", right: "data = list(map(int, input().split()))\narr = data[1:]\narr.sort(reverse=True)\nprint(*arr)", why: "把資料筆數 N 也一起排序了！要先用 `data[1:]` 去掉 N。", stdin: "3 12 35 99" }]} />,
        quiz: <Quiz items={[
          { id: "s3i1", q: "'3 12 35'.split() 的結果？", options: ["['3 12 35']", "['3', '12', '35']", "[3, 12, 35]", "'31235'"], answer: 1, why: "split() 依空白切開，結果是字串串列。" },
          { id: "s3i2", q: "data = [5, 12, 35]，data[1:] 是？", options: ["[5]", "[12, 35]", "[5, 12]", "12"], answer: 1, why: "從索引 1 到最後。" },
          { id: "s3i3", q: "map(int, ['1', '2']) 的作用？", options: ["把整數變字串", "把每個字串轉成整數", "排序", "加總"], answer: 1, why: "把 int 套用到每個元素。" },
          { id: "s3i4", q: "int('3.5') 會？", options: ["得到 3", "得到 4", "ValueError", "得到 3.5"], answer: 2, why: "int() 不能直接轉含小數點的字串。" },
          { id: "s3i5", q: "為什麼需要 list(...)？", options: ["讓 map 的結果變成可以排序、用索引的串列", "讓程式變快", "沒有用", "轉成字串"], answer: 0, why: "map 物件不能用索引，要先變成串列。" },
        ]} />,
        practice: <PracticeBox task={{ id: "s3-p2", prompt: "輸入 `4 8 1 6 3`（第一個是筆數）。印出去掉筆數後、由小到大排好的數字，用空格分開：`1 3 6 8`。", stdin: "4 8 1 6 3", starter: "data = list(map(int, input().split()))\n", expected: "1 3 6 8", hint: "arr = sorted(data[1:])\nprint(*arr)　（`*arr` 會把串列拆開，用空格分隔印出）" }} />,
      }} />
      <Discuss items={["為什麼 input() 不自動轉成整數？（提示：輸入也可能是名字）", "\"10\" 排在 \"2\" 前面，在什麼情況反而是我們要的？"]} />
    </div>
  );
}

export function InputPipeline({ editable = false }: { editable?: boolean }) {
  const [line, setLine] = useState("5 12 35 99 6 20");
  const [k, setK] = useState(editable ? 6 : 0);
  const parts = line.split(/\s+/).filter(Boolean);
  const okInts = parts.every((p) => /^-?\d+$/.test(p));
  const data = okInts ? parts.map(Number) : null;
  const stages: { code: string; value: React.ReactNode; type: string }[] = [
    { code: "input()", value: <code className="code">'{line}'</code>, type: "str（一整行文字）" },
    { code: ".split()", value: <span className="flex flex-wrap gap-1">{parts.map((p, i) => <span key={i} className="rounded border border-amber-500 bg-amber-50 px-1 font-mono dark:bg-amber-950">'{p}'</span>)}</span>, type: "list of str（字串串列）" },
    { code: "map(int, ...)", value: okInts ? <span className="flex flex-wrap gap-1">{parts.map((p, i) => <span key={i} className="font-mono">'{p}'→<b>{Number(p)}</b></span>)}</span> : <span className="text-red-600">ValueError：有不是整數的資料</span>, type: "map 物件（逐一轉換成 int）" },
    { code: "list(...)", value: data ? <ListBoxes items={data} name="data" /> : "—", type: "list of int（整數串列）" },
    { code: "data[0]", value: data ? <b className="font-mono">N = {data[0]}</b> : "—", type: "int（資料筆數）" },
    { code: "data[1:]", value: data ? <ListBoxes items={data.slice(1)} name="arr" /> : "—", type: "list of int（真正要排序的資料）" },
  ];
  return (
    <div className="space-y-2">
      {editable && <label className="flex items-center gap-2 text-sm">自己輸入：<input className="input w-64 font-mono" value={line} onChange={(e) => setLine(e.target.value)} /></label>}
      {stages.slice(0, k + 1).map((s, i) => (
        <div key={i} className="grid items-center gap-2 rounded-lg border p-2 dark:border-slate-700 md:grid-cols-[140px_minmax(0,1fr)_200px]">
          <code className="code">{i + 1}. {s.code}</code><div className="min-w-0">{s.value}</div><span className="chip bg-slate-100 dark:bg-slate-800">型態：{s.type}</span>
        </div>
      ))}
      {!editable && <div className="flex gap-1"><button className="btn btn-sm" onClick={() => setK(0)}>重來</button><button className="btn btn-sm btn-primary" disabled={k >= stages.length - 1} onClick={() => setK(k + 1)}>下一個步驟</button><span className="self-center text-xs muted">{k + 1} / {stages.length}</span></div>}
      {Number.isFinite(1) && <p className="text-xs muted"><Inline text="合起來就是 `data = list(map(int, input().split()))`，再用 `data[0]` 和 `data[1:]` 分開筆數與資料。" /></p>}
    </div>
  );
}
