# Python Code Lab 2.0 — 在 Pyodide 中執行學生程式的核心
# 這個檔案同時被 Web Worker（瀏覽器）與 tests/pyCore.test.ts（Node + Pyodide）載入。
import sys, io, ast, json, time, builtins, traceback, linecache, types

FILENAME = "<student>"
_real_import = builtins.__import__
_BLOCKED_ROOTS = {"js", "pyodide", "pyodide_js", "_pyodide", "micropip", "pyodide_http"}


class _OutputLimit(Exception):
    pass


class _StepLimit(Exception):
    pass


class _LimitedWriter(io.TextIOBase):
    def __init__(self, limit):
        self.parts = []
        self.size = 0
        self.limit = limit

    def writable(self):
        return True

    def write(self, s):
        s = str(s)
        if self.size + len(s) > self.limit:
            self.parts.append(s[: max(0, self.limit - self.size)])
            self.size = self.limit
            raise _OutputLimit()
        self.parts.append(s)
        self.size += len(s)
        return len(s)

    def getvalue(self):
        return "".join(self.parts)


def _guarded_import(name, globals=None, locals=None, fromlist=(), level=0):
    if name.split(".")[0] in _BLOCKED_ROOTS:
        raise ImportError(f"基於安全考量，本網站不允許在作業程式中匯入「{name}」模組")
    return _real_import(name, globals, locals, fromlist, level)


def _split_stdin(stdin):
    stdin = stdin.replace("\r\n", "\n").replace("\r", "\n")
    lines = stdin.split("\n")
    if lines and lines[-1] == "":
        lines.pop()
    return lines


class _Input:
    def __init__(self, lines, out):
        self.lines = lines
        self.i = 0
        self.out = out
        self.disabled = False

    def __call__(self, prompt=""):
        if self.disabled:
            raise RuntimeError("（追蹤器計算條件時不呼叫 input）")
        if prompt:
            self.out.write(str(prompt))
        if self.i >= len(self.lines):
            raise EOFError("EOF when reading a line")
        v = self.lines[self.i]
        self.i += 1
        return v


def _fresh_namespace(inp):
    b = dict(builtins.__dict__)
    b["__import__"] = _guarded_import
    b["input"] = inp
    b["exit"] = b["quit"] = sys.exit
    return {"__name__": "__main__", "__builtins__": b}


def _student_tb(tb):
    while tb is not None and tb.tb_frame.f_code.co_filename != FILENAME:
        tb = tb.tb_next
    return tb


def _error_info(e):
    et = type(e).__name__
    if isinstance(e, SyntaxError):
        line = e.lineno or 0
        text = "".join(traceback.format_exception_only(type(e), e))
        return {"errorType": et, "errorLine": line, "errorMessage": str(e.msg), "traceback": text}
    tb = _student_tb(e.__traceback__)
    line = 0
    t = tb
    while t is not None:
        if t.tb_frame.f_code.co_filename == FILENAME:
            line = t.tb_lineno
        t = t.tb_next
    text = "".join(traceback.format_exception(type(e), e, tb))
    return {"errorType": et, "errorLine": line, "errorMessage": str(e), "traceback": text}


def _compile(code):
    linecache.cache[FILENAME] = (len(code), None, [l + "\n" for l in code.split("\n")], FILENAME)
    return compile(code, FILENAME, "exec")


def run(code, stdin, max_out=100000):
    out = _LimitedWriter(max_out)
    err = _LimitedWriter(20000)
    res = {"status": "ok", "stdout": "", "stderr": "", "timeMs": 0}
    t0 = time.perf_counter()
    try:
        compiled = _compile(code)
    except SyntaxError as e:
        res.update(_error_info(e))
        res["status"] = "syntax_error"
        res["stderr"] = res["traceback"]
        return json.dumps(res, ensure_ascii=False)
    inp = _Input(_split_stdin(stdin), out)
    ns = _fresh_namespace(inp)
    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout, sys.stderr = out, err
    try:
        exec(compiled, ns)
    except _OutputLimit:
        res["status"] = "output_limit"
    except SystemExit:
        pass
    except BaseException as e:  # noqa
        res.update(_error_info(e))
        res["status"] = "runtime_error"
    finally:
        sys.stdout, sys.stderr = old_out, old_err
    res["timeMs"] = round((time.perf_counter() - t0) * 1000, 2)
    res["stdout"] = out.getvalue()
    res["stderr"] = err.getvalue() + (res.get("traceback") or "")
    return json.dumps(res, ensure_ascii=False)


# ---------------- 逐行追蹤器（真正的 Python sys.settrace） ----------------
def _ser(v, depth=0):
    t = type(v).__name__
    try:
        if v is None or isinstance(v, (bool, int, float, complex, str)):
            r = repr(v)
            if len(r) > 300:
                r = r[:300] + "…"
            return {"t": t, "r": r}
        if isinstance(v, types.FunctionType):
            return {"t": "function", "r": f"函數 {v.__name__}()"}
        if isinstance(v, types.ModuleType):
            return {"t": "module", "r": f"模組 {v.__name__}"}
        if depth >= 2:
            r = repr(v)
            return {"t": t, "r": r[:200] + ("…" if len(r) > 200 else "")}
        if isinstance(v, (list, tuple)):
            return {"t": t, "items": [_ser(x, depth + 1) for x in v[:60]], "more": max(0, len(v) - 60)}
        if isinstance(v, (set, frozenset)):
            items = list(v)
            try:
                items.sort()
            except Exception:
                pass
            return {"t": t, "items": [_ser(x, depth + 1) for x in items[:60]], "more": max(0, len(items) - 60)}
        if isinstance(v, dict):
            ent = list(v.items())[:60]
            return {"t": t, "entries": [[_ser(k, depth + 1), _ser(x, depth + 1)] for k, x in ent], "more": max(0, len(v) - 60)}
        r = repr(v)
        return {"t": t, "r": r[:200]}
    except Exception:
        return {"t": t, "r": "<無法顯示>"}


def _visible(name, value):
    if name.startswith("__"):
        return False
    if isinstance(value, types.ModuleType):
        return False
    if isinstance(value, type):
        return False
    if callable(value) and not isinstance(value, types.FunctionType):
        return False
    return True


def _cond_map(tree, code):
    m = {}
    for n in ast.walk(tree):
        if isinstance(n, (ast.If, ast.While)):
            seg = ast.get_source_segment(code, n.test)
            if seg:
                names = sorted({x.id for x in ast.walk(n.test) if isinstance(x, ast.Name)})
                m[n.lineno] = (" ".join(seg.split()), names, "while" if isinstance(n, ast.While) else "if")
    return m


def trace(code, stdin, max_steps=1500, max_out=20000):
    out = _LimitedWriter(max_out)
    res = {"status": "ok", "steps": [], "stdout": "", "truncated": False}
    try:
        compiled = _compile(code)
        tree = ast.parse(code)
    except SyntaxError as e:
        res.update(_error_info(e))
        res["status"] = "syntax_error"
        return json.dumps(res, ensure_ascii=False)
    conds = _cond_map(tree, code)
    inp = _Input(_split_stdin(stdin), out)
    ns = _fresh_namespace(inp)
    steps = res["steps"]

    def snapshot(frame):
        frames = []
        f = frame
        while f is not None and f.f_code.co_filename == FILENAME:
            name = f.f_code.co_name
            if name == "<module>":
                vars_ = {k: _ser(v) for k, v in f.f_globals.items() if _visible(k, v)}
            else:
                vars_ = {k: _ser(v) for k, v in f.f_locals.items() if _visible(k, v)}
            frames.append({"name": "全域（主程式）" if name == "<module>" else name, "vars": vars_})
            f = f.f_back
        frames.reverse()
        return frames

    def evaluate_cond(frame, lineno):
        info = conds.get(lineno)
        if not info:
            return None
        expr, names, kind = info
        vals = {}
        for n in names:
            if n in frame.f_locals:
                vals[n] = _ser(frame.f_locals[n])["r"] if "r" in _ser(frame.f_locals[n]) else repr(frame.f_locals[n])[:120]
            elif n in frame.f_globals and _visible(n, frame.f_globals[n]):
                s = _ser(frame.f_globals[n])
                vals[n] = s.get("r") or repr(frame.f_globals[n])[:120]
        inp.disabled = True
        old = sys.gettrace()
        sys.settrace(None)
        try:
            r = bool(eval(expr, frame.f_globals, frame.f_locals))
            result = "True" if r else "False"
        except Exception as e:  # noqa
            result = f"無法計算（{type(e).__name__}）"
        finally:
            inp.disabled = False
            sys.settrace(old)
        return {"expr": expr, "kind": kind, "result": result, "values": vals}

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != FILENAME:
            return None
        if event in ("line", "return"):
            if len(steps) >= max_steps:
                raise _StepLimit()
            rec = {"line": frame.f_lineno, "event": event, "func": frame.f_code.co_name,
                   "frames": snapshot(frame), "outLen": out.size}
            if event == "line":
                c = evaluate_cond(frame, frame.f_lineno)
                if c:
                    rec["cond"] = c
            if event == "return":
                if frame.f_code.co_name == "<module>":
                    rec["event"] = "end"
                else:
                    rec["ret"] = _ser(arg)
            steps.append(rec)
        elif event == "call":
            steps.append({"line": frame.f_lineno, "event": "call", "func": frame.f_code.co_name,
                          "frames": snapshot(frame), "outLen": out.size}) if len(steps) < max_steps else None
        return tracer

    old_out, old_err = sys.stdout, sys.stderr
    sys.stdout = out
    sys.stderr = io.StringIO()
    sys.settrace(tracer)
    try:
        exec(compiled, ns)
    except _StepLimit:
        res["truncated"] = True
    except _OutputLimit:
        res["status"] = "output_limit"
    except SystemExit:
        pass
    except BaseException as e:  # noqa
        res.update(_error_info(e))
        res["status"] = "runtime_error"
    finally:
        sys.settrace(None)
        sys.stdout, sys.stderr = old_out, old_err
    res["stdout"] = out.getvalue()
    return json.dumps(res, ensure_ascii=False)


# ---------------- 第 06、07 題：靜態檢查是否直接計算完整次方 ----------------
def check_power(code):
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return json.dumps([])
    found = []

    def small_const(node):
        return isinstance(node, ast.Constant) and isinstance(node.value, (int, float)) and abs(node.value) <= 64

    for n in ast.walk(tree):
        if isinstance(n, ast.BinOp) and isinstance(n.op, ast.Pow) and not small_const(n.right):
            found.append({"line": n.lineno, "message": "使用 ** 計算次方，而且次方不是固定的小常數（例如 a ** b）"})
        elif isinstance(n, ast.AugAssign) and isinstance(n.op, ast.Pow) and not small_const(n.value):
            found.append({"line": n.lineno, "message": "使用 **= 計算次方"})
        elif isinstance(n, ast.Call):
            f = n.func
            fname = f.id if isinstance(f, ast.Name) else (f.attr if isinstance(f, ast.Attribute) else "")
            if fname == "pow" and len(n.args) >= 2 and not small_const(n.args[1]):
                found.append({"line": n.lineno, "message": "使用 pow(a, b) 計算完整次方"})
    return json.dumps(found, ensure_ascii=False)
