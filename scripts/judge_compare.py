"""與 src/services/judgeCompare.ts 相同的比對規則（Python 版）。"""
def norm_newlines(s):
    return s.replace("\r\n", "\n")

def compare(actual, expected, mode):
    a, e = norm_newlines(actual), norm_newlines(expected)
    if mode == "strict":
        # 只容許「最後多或少一個換行」，其他空白（含行尾空白）都要完全相同
        return a.rstrip("\n") == e.rstrip("\n")
    al = [x.rstrip() for x in a.rstrip().split("\n")]
    el = [x.rstrip() for x in e.rstrip().split("\n")]
    return al == el
