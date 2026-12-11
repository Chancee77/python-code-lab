"""以 CPython 執行每一題資料夾中的所有參考答案（*.py），比對 tests.json。
alt_math_* 是「入門版」浮點數寫法，結果另列，不視為失敗（詳見 docs/SOURCE_REVIEW.md）。
"""
import json, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent / "src" / "lessons"
sys.path.insert(0, str(Path(__file__).resolve().parent))
from judge_compare import compare

fail = 0
for d in sorted(ROOT.glob("lesson*")):
    cases = json.loads((d / "tests.json").read_text(encoding="utf-8"))
    mode = "strict" if d.name in ("lesson01", "lesson02", "lesson04") else "lines"
    for py in sorted(d.glob("*.py")):
        bad = []
        for c in cases:
            r = subprocess.run([sys.executable, "-I", str(py)], input=c["input"], capture_output=True, text=True, timeout=20,
                               env={"PYTHONIOENCODING": "utf-8", "PYTHONINTMAXSTRDIGITS": "0"})
            if r.returncode != 0 or not compare(r.stdout, c["expected"], mode):
                bad.append(c["name"])
        intro = py.name.startswith("alt_math_")
        status = "OK" if not bad else ("入門版-有誤差" if intro else "FAIL")
        if bad and not intro:
            fail += 1
        print(f"{d.name}/{py.name:24s} {len(cases)-len(bad)}/{len(cases)} {status} {bad if bad else ''}")
print("全部通過" if not fail else f"{fail} 個參考答案失敗")
sys.exit(1 if fail else 0)
