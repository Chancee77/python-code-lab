"""用官方 nbformat 套件驗證 tests/out/ 下由 vitest 產生的 Notebook。
用法：python scripts/validate_notebooks.py（需先 pip install nbformat 並執行 npm test）"""
import json, pathlib, sys
import nbformat

out = pathlib.Path(__file__).resolve().parent.parent / "tests" / "out"
files = sorted(out.glob("*.ipynb"))
if not files:
    sys.exit("找不到 tests/out/*.ipynb，請先執行 npm test")
bad = 0
for f in files:
    try:
        nb = nbformat.read(f, as_version=nbformat.NO_CONVERT)
        nbformat.validate(nb)
        ids = [c.get("id") for c in nb.cells]
        assert len(ids) == len(set(ids)), "cell id 重複"
        assert (nb.nbformat, nb.nbformat_minor) == (4, 5), "版本不是 4.5"
        print(f"✓ {f.name}：nbformat {nb.nbformat}.{nb.nbformat_minor}，{len(nb.cells)} 個儲存格")
    except Exception as e:
        bad += 1
        print(f"✗ {f.name}：{e}")
print(f"\n共 {len(files)} 個檔案，{len(files) - bad} 個通過驗證")
sys.exit(1 if bad else 0)
