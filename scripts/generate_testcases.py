"""產生 16 題的測資 tests.json。
預期輸出由「獨立的精確計算 oracle」產生（不是用參考答案），
再由 verify_references.py 確認所有參考答案都與 oracle 一致。
執行：python3 scripts/generate_testcases.py
"""
import json, random, sys, os
from pathlib import Path

sys.set_int_max_str_digits(0)
ROOT = Path(__file__).resolve().parent.parent / "src" / "lessons"
rng = random.Random(20261211)

def tc(name, inp, out, note="", hidden=False):
    if not inp.endswith("\n"):
        inp += "\n"
    return {"name": name, "input": inp, "expected": out, "note": note, "hidden": hidden}

# ---------- oracles ----------
def o01(n):
    return "\n".join("".join("#" if (j - i) % 4 == 0 else "." for j in range(n)) for i in range(n)) + "\n"

def o02(r, c):
    return "\n".join(" ".join(f"{j}x{i}={j*i:3d}" for j in range(1, c + 1)) for i in range(1, r + 1)) + "\n"

def o03(s):
    a, op, b = int(s[:2]), s[2], int(s[3:])
    return str({"+": a + b, "-": a - b, "*": a * b}[op]) + "\n"

def o04(s):
    t = s[-5:]
    return "[*****" + "*" * (5 - len(t)) + t + "]\n"

def o05(p):
    from decimal import Decimal, getcontext
    getcontext().prec = 40
    x1, y1, z1, x2, y2, z2 = [Decimal(v) for v in p.split()]
    d = ((x2 - x1) ** 2 + (y2 - y1) ** 2 + (z2 - z1) ** 2).sqrt()
    return f"{d.quantize(Decimal('0.01'))}\n"

def o06(a, b):
    return f"{len(str(a ** b))}\n"

def o07(a, b):
    return f"{(a ** b).bit_length()}\n"

def o08(nums):
    return " ".join(map(str, nums[::-1])) + "\n"

def o09(nums):
    m = min(nums)
    return f"{nums.index(m) + 1} {m}\n"

def o10(scores, m):
    p = sum(1 for s in scores if s >= m)
    return f"{p} {len(scores) - p}\n"

def o11(n, ret):
    miss = [x for x in range(101, 101 + n) if x not in ret]
    return " ".join(map(str, miss)) + "\n"

def o12(items):
    from collections import Counter
    c = Counter(items)
    best = sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))[0]
    return f"{best[0]} {best[1]}\n"

def o13(items):
    from collections import Counter
    c = Counter(items)
    top = max(c.values())
    winners = [k for k, v in c.items() if v == top]
    assert len(winners) == 1, "b005 測資不可有最高次數並列"
    return f"{winners[0]} {top}\n"

def o14(nums):
    return " ".join(map(str, sorted(nums, reverse=True))) + "\n"

def o15(names):
    low = [n.lower() for n in names]
    # 測資必須在「區分大小寫」與「忽略大小寫」兩種解讀下結果相同，避免歧義
    assert sorted(names) == sorted(names, key=str.lower), "b020 測資大小寫有歧義"
    return "\n".join(sorted(names)) + "\n"

def o16(rows):
    keys = [(sum(r[1:]), r[3]) for r in rows]
    assert len(set(keys)) == len(keys), "b021 測資不可有總分與數學都相同的情況"
    order = sorted(rows, key=lambda r: (-sum(r[1:]), -r[3]))
    return "\n".join(str(r[0]) for r in order) + "\n"

def line(*xs):
    return " ".join(map(str, xs))

T = {}
T["01"] = [tc("原始範例", "6", o01(6)), tc("最小值 N=1", "1", o01(1), "只有一格，(0-0)%4==0"),
           tc("N=4（剛好一個週期）", "4", o01(4)), tc("N=5", "5", o01(5)), tc("N=2", "2", o01(2)),
           tc("N=8", "8", o01(8), "檢查第 5 列重新出現 #"), tc("N=13", "13", o01(13), hidden=True),
           tc("最大值 N=30", "30", o01(30), hidden=True)]
T["02"] = [tc("原始範例", "3 5", o02(3, 5)), tc("最小值 1 1", "1 1", o02(1, 1)),
           tc("單列 1 9", "1 9", o02(1, 9), "只有一列"), tc("單欄 9 1", "9 1", o02(9, 1), "只有一欄"),
           tc("長方形 2 4", "2 4", o02(2, 4), "R 與 C 不同，檢查 i/j 順序"),
           tc("長方形 4 2", "4 2", o02(4, 2), "R 與 C 對調"), tc("乘積出現兩位數 5 5", "5 5", o02(5, 5)),
           tc("最大值 9 9", "9 9", o02(9, 9), "乘積 81 佔三格", hidden=True)]
T["03"] = [tc("原始範例", "24*13", o03("24*13")), tc("邊界：結果為負", "10-99", o03("10-99")),
           tc("加法", "45+37", o03("45+37")), tc("減法結果為 0", "55-55", o03("55-55")),
           tc("最大乘積", "99*99", o03("99*99")), tc("最小加法", "10+10", o03("10+10")),
           tc("減法", "99-10", o03("99-10")), tc("乘法", "12*10", o03("12*10"), hidden=True),
           tc("加法最大", "99+99", o03("99+99"), hidden=True)]
T["04"] = [tc("原始範例", "987654321", o04("987654321")), tc("邊界：兩位數", "12", o04("12")),
           tc("一位數", "1", o04("1")), tc("剛好五位", "12345", o04("12345")),
           tc("六位數", "123456", o04("123456"), "只取最後五位"), tc("四位數", "9999", o04("9999")),
           tc("末五位含 0", "1000000", o04("1000000"), "末五位是 00000"),
           tc("很長的數字", "31415926535897932384", o04("31415926535897932384"), hidden=True),
           tc("三位數", "100", o04("100"), hidden=True)]
T["05"] = [tc("原始範例", "1 2 3 4 6 8", o05("1 2 3 4 6 8")), tc("邊界：同一點", "1 2 3 1 2 3", o05("1 2 3 1 2 3")),
           tc("只有 x 方向", "0 0 0 5 0 0", o05("0 0 0 5 0 0")), tc("負座標", "-1 -2 -3 2 2 9", o05("-1 -2 -3 2 2 9")),
           tc("小數座標", "0.5 1.5 2.5 3.5 5.5 2.5", o05("0.5 1.5 2.5 3.5 5.5 2.5")),
           tc("只有 z 方向", "0 0 -4 0 0 4", o05("0 0 -4 0 0 4"), "不能忽略 z 軸"),
           tc("單位立方體對角線", "0 0 0 1 1 1", o05("0 0 0 1 1 1")),
           tc("B 在 A 之前", "10 10 10 7 6 -2", o05("10 10 10 7 6 -2"), "座標差是負數時，平方後仍為正", hidden=True),
           tc("較大數值", "100 200 300 -100 -200 -300", o05("100 200 300 -100 -200 -300"), hidden=True)]
T["06"] = [tc("原始範例", "3 25", o06(3, 25)), tc("邊界：10 的整數次方", "10 3", o06(10, 3), "1000 有 4 位"),
           tc("a=1", "1 10000", o06(1, 10000), "1 的任何次方都是 1"), tc("2 的 10 次方", "2 10", o06(2, 10), "1024 有 4 位"),
           tc("一次方", "9999 1", o06(9999, 1)), tc("100 的 1 次方", "100 1", o06(100, 1), "臨界點 100"),
           tc("最大值", "10000 10000", o06(10000, 10000), "10^40000 有 40001 位"),
           tc("一般", "7 1234", o06(7, 1234), hidden=True), tc("接近臨界", "9 1", o06(9, 1), hidden=True),
           tc("大底數大次方", "9999 10000", o06(9999, 10000), hidden=True)]
T["07"] = [tc("原始範例", "5 12", o07(5, 12)), tc("邊界：2 的整數次方", "8 4", o07(8, 4), "8^4=2^12，需要 13 位元"),
           tc("a=1", "1 5000", o07(1, 5000), "1 只需要 1 個位元"), tc("a=2, b=1", "2 1", o07(2, 1), "2 = 10₂"),
           tc("a=3, b=1", "3 1", o07(3, 1), "3 = 11₂"), tc("1024 的次方", "1024 3", o07(1024, 3)),
           tc("最大值", "10000 10000", o07(10000, 10000)), tc("4096 次方", "4096 10000", o07(4096, 10000), hidden=True),
           tc("一般", "7 999", o07(7, 999), hidden=True), tc("接近 2 的次方", "1023 2", o07(1023, 2), hidden=True)]
T["08"] = [tc("原始範例", "5 18 -3 9 9 2", o08([18, -3, 9, 9, 2])), tc("邊界：一個數", "1 -7", o08([-7])),
           tc("兩個數", "2 1 2", o08([1, 2])), tc("已排序的資料", "4 1 2 3 4", o08([1, 2, 3, 4]), "反轉≠排序"),
           tc("全部相同", "3 5 5 5", o08([5, 5, 5])), tc("含 0 與負數", "6 0 -1 -2 3 0 7", o08([0, -1, -2, 3, 0, 7])),
           tc("最大 N=15", line(15, *range(1, 16)), o08(list(range(1, 16))), hidden=True),
           tc("亂序", "7 42 -8 15 4 23 16 0", o08([42, -8, 15, 4, 23, 16, 0]), hidden=True)]
T["09"] = [tc("原始範例", "6 12 -2 8 -2 5 0", o09([12, -2, 8, -2, 5, 0])), tc("邊界：全部相同", "3 5 5 5", o09([5, 5, 5]), "並列保留第一次"),
           tc("一個數", "1 30", o09([30])), tc("最小在最後", "4 9 8 7 6", o09([9, 8, 7, 6])),
           tc("最小在最前", "4 -10 0 5 -3", o09([-10, 0, 5, -3])), tc("全部為負", "5 -1 -5 -3 -5 -2", o09([-1, -5, -3, -5, -2])),
           tc("全部為正", "3 25 30 21", o09([25, 30, 21]), "初始值不能設成 0"),
           tc("最大 N=15", line(15, *[rng.randint(-30, 40) for _ in range(15)]), None, hidden=True)]
nums = list(map(int, T["09"][-1]["input"].split()))[1:]
T["09"][-1]["expected"] = o09(nums)
T["10"] = [tc("原始範例", "6 60 85 40 60 92 59 60", o10([60, 85, 40, 60, 92, 59], 60)),
           tc("邊界：全部等於門檻", "3 60 60 60 60", o10([60, 60, 60], 60), "等於門檻算達標"),
           tc("全部不及格", "3 10 20 30 50", o10([10, 20, 30], 50)), tc("門檻 0", "4 0 0 100 50 0", o10([0, 0, 100, 50], 0)),
           tc("門檻 100", "4 100 99 100 0 100", o10([100, 99, 100, 0], 100)), tc("一個人", "1 59 60", o10([59], 60)),
           tc("最大 N=20", line(20, *[rng.randint(0, 100) for _ in range(20)], 70), None, hidden=True),
           tc("門檻與 N 相同數字", "5 5 4 6 5 3 5", o10([5, 4, 6, 5, 3], 5), "最後一個才是門檻", hidden=True)]
d = list(map(int, T["10"][6]["input"].split())); T["10"][6]["expected"] = o10(d[1:-1], d[-1])
T["11"] = [tc("原始範例", "6 3 106 102 104", o11(6, {106, 102, 104})), tc("邊界：M=0", "3 0", o11(3, set()), "沒有人歸還"),
           tc("只差一台", "5 4 101 102 103 105", o11(5, {101, 102, 103, 105})), tc("N=1, M=0", "1 0", o11(1, set())),
           tc("歸還順序打亂", "8 4 108 101 105 103", o11(8, {108, 101, 105, 103})),
           tc("最大 N=30", line(30, 10, *rng.sample(range(101, 131), 10)), None, hidden=True),
           tc("只剩最後一台", "4 3 101 102 103", o11(4, {101, 102, 103})),
           tc("只剩第一台", "4 3 104 103 102", o11(4, {104, 103, 102}), hidden=True)]
d = list(map(int, T["11"][5]["input"].split())); T["11"][5]["expected"] = o11(d[0], set(d[2:]))
T["12"] = [tc("原始範例", "8 90 20 90 20 5 90 20 7", o12([90, 20, 90, 20, 5, 90, 20, 7]), "90 與 20 並列，輸出較小的 20"),
           tc("邊界：並列", "4 9 2 9 2", o12([9, 2, 9, 2])), tc("一個商品", "1 100000000", o12([100000000])),
           tc("沒有重複", "3 30 10 20", o12([30, 10, 20]), "全部 1 次，輸出最小編號"),
           tc("大編號", "5 99999999 1 99999999 2 99999999", o12([99999999, 1, 99999999, 2, 99999999])),
           tc("最多不在最前", "6 7 8 8 9 9 9", o12([7, 8, 8, 9, 9, 9])),
           tc("三方並列", "6 50 40 30 30 40 50", o12([50, 40, 30, 30, 40, 50]), hidden=True),
           tc("最大 N=30", line(30, *[rng.choice([11, 22, 33, 44, 55]) for _ in range(30)]), None, hidden=True)]
d = list(map(int, T["12"][-1]["input"].split())); T["12"][-1]["expected"] = o12(d[1:])
T["13"] = [tc("範例 1", "3 10 20 20", o13([10, 20, 20])), tc("範例 2", "6 55 33 44 33 22 33", o13([55, 33, 44, 33, 22, 33])),
           tc("最小 N=1", "1 7", o13([7])), tc("最熱門在最前", "4 5 5 1 2", o13([5, 5, 1, 2])),
           tc("大編號", "5 100000000 3 100000000 4 100000000", o13([100000000, 3, 100000000, 4, 100000000])),
           tc("編號最大的不是答案", "5 999 1 1 2 1", o13([999, 1, 1, 2, 1]), "要找次數最多，不是編號最大"),
           tc("次數等於 N", "3 8 8 8", o13([8, 8, 8])),
           tc("最大 N=20", "20 4 7 7 1 7 9 7 2 7 3 7 7 5 6 7 8 7 7 10 7", o13([4, 7, 7, 1, 7, 9, 7, 2, 7, 3, 7, 7, 5, 6, 7, 8, 7, 7, 10, 7]), hidden=True)]
T["14"] = [tc("範例 1", "3 12 35 99", o14([12, 35, 99])), tc("範例 2", "5 1 7 4 6 9", o14([1, 7, 4, 6, 9])),
           tc("最小 N=1", "1 42", o14([42])), tc("重複數字", "5 3 9 3 9 1", o14([3, 9, 3, 9, 1])),
           tc("已由大到小", "4 9 7 5 1", o14([9, 7, 5, 1])), tc("由小到大", "4 1 2 3 4", o14([1, 2, 3, 4]), "reverse() 只是反轉，不是排序"),
           tc("位數不同", "4 2 100 10 9", o14([2, 100, 10, 9]), "字串排序會出錯"),
           tc("最大 N=100", line(100, *[rng.randint(1, 3000) for _ in range(100)]), None, hidden=True)]
d = list(map(int, T["14"][-1]["input"].split())); T["14"][-1]["expected"] = o14(d[1:])
names_big = ["Zoe", "Yuki", "Xavier", "Will", "Victor", "Uma", "Tom", "Sara", "Ray", "Quinn", "Paul", "Olivia", "Nick", "Mia", "Leo",
             "Kate", "John", "Ivy", "Henry", "Grace", "Frank", "Eva", "David", "Cindy", "Bob", "Amy", "Ann", "Anna", "Alice", "Al"]
def nm(names): return "\n".join([str(len(names))] + names)
T["15"] = [tc("原始範例", nm(["John", "Mary", "Amy"]), o15(["John", "Mary", "Amy"])),
           tc("最小 N=1", nm(["Oskar"]), o15(["Oskar"])),
           tc("第一個字母相同", nm(["Amy", "Anna", "Alice"]), o15(["Amy", "Anna", "Alice"]), "比較第二個字母"),
           tc("前綴", nm(["Anna", "Ann", "An"]), o15(["Anna", "Ann", "An"]), "較短的前綴排前面"),
           tc("已排序", nm(["Adam", "Ben", "Carl"]), o15(["Adam", "Ben", "Carl"])),
           tc("反向", nm(["Zack", "Yvonne", "Xena", "Will"]), o15(["Zack", "Yvonne", "Xena", "Will"])),
           tc("重複姓名", nm(["Lily", "Emma", "Lily"]), o15(["Lily", "Emma", "Lily"])),
           tc("30 人", nm(names_big), o15(names_big), hidden=True)]
def st(rows): return "\n".join([str(len(rows))] + [line(*r) for r in rows])
s16 = [[1, 91, 73, 87, 71, 67], [2, 50, 57, 65, 92, 90], [3, 92, 87, 76, 49, 48], [4, 61, 46, 51, 92, 55], [5, 99, 59, 52, 63, 95]]
tie = [[101, 80, 80, 90, 75, 75], [102, 90, 90, 70, 75, 75], [103, 80, 80, 100, 65, 65]]
tie2 = [[7, 70, 70, 60, 70, 70], [8, 60, 70, 70, 70, 70], [9, 70, 60, 80, 65, 65]]
one = [[42, 100, 100, 100, 100, 100]]
zeros = [[3, 0, 0, 0, 0, 0], [1, 0, 0, 1, 0, 0], [2, 1, 0, 0, 0, 0]]
idnot = [[30, 50, 50, 50, 50, 50], [10, 60, 60, 40, 40, 40], [20, 40, 40, 60, 60, 40]]
big = []
used = set()
for sid in range(1, 101):
    while True:
        r = [sid] + [rng.randint(0, 100) for _ in range(5)]
        k = (sum(r[1:]), r[3])
        if k not in used:
            used.add(k); big.append(r); break
rev = [[1, 10, 10, 10, 10, 10], [2, 20, 20, 20, 20, 20], [3, 30, 30, 30, 30, 30], [4, 40, 40, 40, 40, 40]]
T["16"] = [tc("原始範例", st(s16), o16(s16)),
           tc("總分相同比數學", st(tie), o16(tie), "101 與 102 總分都是 400，數學 90 > 70"),
           tc("最小 N=1", st(one), o16(one)),
           tc("三人總分相同", st(tie2), o16(tie2), "總分都 340，依數學 80>70>60"),
           tc("含 0 分", st(zeros), o16(zeros), "總分都 1，比數學"),
           tc("編號不是成績", st(idnot), o16(idnot), "編號不能算進總分"),
           tc("輸入由低到高", st(rev), o16(rev)),
           tc("最大 N=100", st(big), o16(big), hidden=True)]

for k, cases in T.items():
    assert len(cases) >= 8, k
    for c in cases:
        assert c["expected"] is not None, (k, c["name"])
    (ROOT / f"lesson{k}" / "tests.json").write_text(json.dumps(cases, ensure_ascii=False, indent=1), encoding="utf-8")
    print(k, len(cases), "組")
