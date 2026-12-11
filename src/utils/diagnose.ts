// 規則式診斷：只能提供「可能原因」，無法真正理解任意程式的意圖。
export interface DiagnoseInput {
  errorType?: string;
  errorMessage?: string;
  code: string;
  expected?: string;
  actual?: string;
  stdin?: string;
}

export function diagnose(d: DiagnoseInput): string[] {
  const r: string[] = [];
  const msg = d.errorMessage ?? "";
  const code = d.code ?? "";
  switch (d.errorType) {
    case "SyntaxError":
      if (/expected ':'/.test(msg)) r.push("if、for、while、def 這類敘述的最後要加冒號「:」。");
      if (/was never closed|unmatched|does not match/.test(msg)) r.push("括號沒有成對：檢查 ( )、[ ]、{ } 是否左右數量相同。");
      if (/invalid character/.test(msg)) r.push("程式中出現全形符號（例如全形括號、全形冒號、中文逗號），請改成半形。");
      if (/unterminated string/.test(msg)) r.push("字串的引號沒有成對，例如 \"# 少了右邊的引號。");
      if (/'=' .*'=='|Maybe you meant '=='/.test(msg)) r.push("比較兩個值是否相等要用 ==，= 是「指定（存入）」。");
      if (r.length === 0) r.push("語法錯誤：Python 看不懂這一行的寫法。檢查拼字、冒號、括號、引號。");
      break;
    case "IndentationError":
    case "TabError":
      r.push("縮排錯誤：同一個區塊的程式必須對齊；if/for/def 下一行要比它多縮排 4 個空格。不要混用 Tab 與空格。");
      break;
    case "NameError": {
      const m = msg.match(/name '(.+?)' is not defined/);
      if (m) {
        r.push(`變數或函數「${m[1]}」還沒有被建立就被使用。可能拼錯字，或忘了先指定它的值。`);
        if (/^(prnit|pirnt|Print|pritn)$/.test(m[1])) r.push("看起來是 print 拼錯了。");
        if (m[1] === "math") r.push("使用 math.sqrt() 等函數前，要先寫 import math。");
      }
      break;
    }
    case "TypeError":
      if (/unsupported operand type\(s\) for %: 'tuple'/.test(msg)) r.push("(j, i) 是「元組」，不是 j-i。要計算座標差請寫 (j - i)。");
      if (/can only concatenate str/.test(msg) || /must be str, not int/.test(msg)) r.push("字串與整數不能直接用 + 相加；先用 int() 把字串轉成數字，或用 str() 把數字轉成字串。");
      if (/'NoneType' object is not (iterable|subscriptable)/.test(msg)) r.push("某個變數的值是 None。常見原因：寫成 x = x.sort()，sort() 會回傳 None。");
      if (/'int' object is not subscriptable/.test(msg)) r.push("整數不能用 [ ] 取索引。如果要取某幾位數字，請先保留成字串。");
      if (/'int' object is not iterable/.test(msg)) r.push("整數不能拿來跑 for 迴圈，可能少寫了 range()。");
      if (/takes \d+ positional argument/.test(msg) || /missing \d+ required positional/.test(msg)) r.push("呼叫函數時給的參數數量和 def 定義的不一樣。");
      if (/unsupported operand type\(s\) for \^/.test(msg)) r.push("Python 的次方是 **，^ 是位元 XOR 運算。");
      if (r.length === 0) r.push("型態錯誤：把不適合的資料型態放在一起運算。檢查每個變數是 int、float、str 還是 list。");
      break;
    case "ValueError":
      if (/invalid literal for int\(\) with base 10: '(.*)'/.test(msg)) {
        const s = msg.match(/'(.*)'/)?.[1] ?? "";
        if (s.includes(" ")) r.push("int() 收到一整行含空白的文字。一行有多個數字時，要先 split() 再用 map(int, …) 轉換。");
        else if (/[A-Za-z]/.test(s)) r.push("int() 收到的是文字（例如人名），文字不需要也不能轉成整數。");
        else if (/\./.test(s)) r.push("int() 不能直接轉換有小數點的字串，請改用 float()。");
        else r.push("int() 無法把這段文字轉成整數，檢查輸入格式與切片位置。");
      }
      if (/too many values to unpack/.test(msg)) r.push("等號左邊的變數數量比右邊的資料少。檢查這一行輸入有幾個數字。");
      if (/not enough values to unpack/.test(msg)) r.push("等號左邊的變數數量比右邊的資料多。也許這一題的資料其實分好幾行輸入。");
      if (r.length === 0) r.push("數值錯誤：資料的型態對了，但內容不合理。");
      break;
    case "IndexError":
      r.push("索引超出範圍：串列（或字串）的索引從 0 開始，最後一個是 len-1。檢查 range() 的範圍以及是否把 N 也放進了資料串列。");
      break;
    case "KeyError":
      r.push("字典中沒有這個 Key。第一次遇到某個 Key 時，請用 counts.get(x, 0) + 1 或先判斷 if x in counts。");
      break;
    case "ZeroDivisionError":
      r.push("除數為 0。在除法或 % 之前先確認除數不是 0。");
      break;
    case "EOFError":
      r.push("input() 執行的次數比輸入資料的行數還多。可能是：資料其實都在同一行（應該用一次 input().split()），或迴圈次數算錯。");
      break;
    case "AttributeError":
      if (/'int' object has no attribute 'rjust'/.test(msg)) r.push("rjust() 是字串的方法，整數要先用 str() 轉成字串。");
      if (/'list' object has no attribute 'split'/.test(msg)) r.push("split() 是字串的方法，不能對串列使用。");
      if (r.length === 0) r.push("這個型態沒有你使用的方法，檢查變數的型態。");
      break;
  }
  if (d.expected !== undefined && d.actual !== undefined && !d.errorType) {
    const a = d.actual, e = d.expected;
    if (a.trim() === "") r.push("程式沒有任何輸出：是否忘了 print()？");
    else {
      if (/^\[.*\]\s*$/m.test(a) && !/\[/.test(e)) r.push("輸出含有中括號：可能直接 print 了串列。可改用 print(*串列) 或 ' '.join(...)。");
      if (/^\(.*\)\s*$/m.test(a) && !/\(/.test(e)) r.push("輸出含有小括號：可能直接 print 了元組。");
      if (a.replace(/[ \t]+$/gm, "") === e.replace(/[ \t]+$/gm, "") && a !== e) r.push("只差在行尾空白：行尾多了空格。可用 ' '.join() 取代在迴圈裡 print(x, end=' ')。");
      const at = a.trim().split(/\s+/), et = e.trim().split(/\s+/);
      if (at.join(" ") === et.join(" ") && a.trim() !== e.trim()) r.push("數字都對，但空白或換行的位置不一樣，請檢查輸出格式。");
      if (at.length === et.length && [...at].sort().join() === [...et].sort().join() && at.join() !== et.join()) r.push("輸出的資料都對，但順序不對：檢查排序方向（reverse=True）或排序依據。");
      if (at.length === et.length + 1) r.push("輸出多了一個資料：可能把第一個數字 N 也當成資料處理了。");
      if (at.length === 1 && et.length === 2) r.push("輸出少了一個值：題目要求輸出兩個數字，中間空一格。");
    }
    if (d.stdin && hardcoded(code, d.stdin)) r.push("程式中似乎直接寫了範例資料（寫死）。請用 input() 讀取，讓程式能處理任何測資。");
  }
  return Array.from(new Set(r));
}

function hardcoded(code: string, stdin: string) {
  if (/input\s*\(/.test(code)) return false;
  return stdin.trim().length > 0;
}
