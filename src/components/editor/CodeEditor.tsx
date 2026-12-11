import { useEffect, useRef, useState } from "react";
import { EditorView, keymap, Decoration, type DecorationSet } from "@codemirror/view";
import { EditorState, Compartment, StateEffect, StateField } from "@codemirror/state";
import { basicSetup } from "codemirror";
import { python } from "@codemirror/lang-python";
import { indentWithTab, undo, redo } from "@codemirror/commands";
import { openSearchPanel } from "@codemirror/search";
import { oneDarkish, lightTheme } from "./themes";
import { Copy, Maximize2, Minimize2, Search, Undo2, Redo2, Minus, Plus, Check } from "lucide-react";
import { useStore } from "../../hooks/useStore";

const setMark = StateEffect.define<{ line: number | null; cls: string }>();
function markField(cls: string) {
  return StateField.define<DecorationSet>({
    create: () => Decoration.none,
    update(deco, tr) {
      deco = deco.map(tr.changes);
      for (const e of tr.effects) {
        if (e.is(setMark) && e.value.cls === cls) {
          if (e.value.line && e.value.line >= 1 && e.value.line <= tr.state.doc.lines) {
            const l = tr.state.doc.line(e.value.line);
            deco = Decoration.set([Decoration.line({ class: cls }).range(l.from)]);
          } else deco = Decoration.none;
        }
      }
      return deco;
    },
    provide: (f) => EditorView.decorations.from(f),
  });
}
const errorField = markField("cm-error-line");
const traceField = markField("cm-trace-line");

interface Props {
  value: string;
  onChange?: (v: string) => void;
  readOnly?: boolean;
  errorLine?: number | null;
  traceLine?: number | null;
  height?: string;
  label?: string;
  toolbar?: boolean;
}

export default function CodeEditor({ value, onChange, readOnly = false, errorLine, traceLine, height = "320px", label, toolbar = true }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const theme = useRef(new Compartment());
  const ro = useRef(new Compartment());
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const { ui, setUi } = useStore();
  const [full, setFull] = useState(false);
  const [copied, setCopied] = useState(false);
  const fontSize = ui.editorFontSize;

  useEffect(() => {
    const state = EditorState.create({
      doc: value,
      extensions: [
        basicSetup, python(), keymap.of([indentWithTab]), EditorState.tabSize.of(4),
        errorField, traceField,
        theme.current.of(ui.theme === "dark" ? oneDarkish : lightTheme),
        ro.current.of([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]),
        EditorView.updateListener.of((u) => { if (u.docChanged) onChangeRef.current?.(u.state.doc.toString()); }),
        EditorView.contentAttributes.of({ "aria-label": label ?? "Python 程式碼編輯器", spellcheck: "false" }),
      ],
    });
    view.current = new EditorView({ state, parent: host.current! });
    return () => { view.current?.destroy(); view.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);
  useEffect(() => { view.current?.dispatch({ effects: theme.current.reconfigure(ui.theme === "dark" ? oneDarkish : lightTheme) }); }, [ui.theme]);
  useEffect(() => { view.current?.dispatch({ effects: ro.current.reconfigure([EditorState.readOnly.of(readOnly), EditorView.editable.of(!readOnly)]) }); }, [readOnly]);
  useEffect(() => { view.current?.dispatch({ effects: setMark.of({ line: errorLine ?? null, cls: "cm-error-line" }) }); }, [errorLine, value]);
  useEffect(() => {
    const v = view.current; if (!v) return;
    v.dispatch({ effects: setMark.of({ line: traceLine ?? null, cls: "cm-trace-line" }) });
    if (traceLine && traceLine <= v.state.doc.lines) {
      v.dispatch({ effects: EditorView.scrollIntoView(v.state.doc.line(traceLine).from, { y: "center" }) });
    }
  }, [traceLine]);
  useEffect(() => {
    if (!full) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [full]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(view.current?.state.doc.toString() ?? ""); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch { /* ignore */ }
  };

  return (
    <div className={"flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-900 " + (full ? "editor-fullscreen" : "")}>
      {toolbar && (
        <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2 py-1 dark:border-slate-800 dark:bg-slate-900/60">
          <span className="mr-auto text-xs font-medium muted">{label ?? "Python"}{readOnly ? "（唯讀）" : ""}</span>
          {!readOnly && <button className="btn btn-sm" title="復原 (Ctrl/⌘+Z)" onClick={() => view.current && undo(view.current)}><Undo2 size={14} /></button>}
          {!readOnly && <button className="btn btn-sm" title="重做 (Ctrl/⌘+Shift+Z)" onClick={() => view.current && redo(view.current)}><Redo2 size={14} /></button>}
          <button className="btn btn-sm" title="搜尋 (Ctrl/⌘+F)" onClick={() => view.current && openSearchPanel(view.current)}><Search size={14} /></button>
          <button className="btn btn-sm" title="縮小字體" onClick={() => setUi({ editorFontSize: Math.max(11, fontSize - 1) })}><Minus size={14} /></button>
          <span className="w-6 text-center text-xs muted">{fontSize}</span>
          <button className="btn btn-sm" title="放大字體" onClick={() => setUi({ editorFontSize: Math.min(28, fontSize + 1) })}><Plus size={14} /></button>
          <button className="btn btn-sm" title="複製程式碼" onClick={copy}>{copied ? <Check size={14} /> : <Copy size={14} />}</button>
          <button className="btn btn-sm" title={full ? "離開全螢幕 (Esc)" : "全螢幕編輯"} onClick={() => setFull(!full)}>{full ? <Minimize2 size={14} /> : <Maximize2 size={14} />}</button>
        </div>
      )}
      <div ref={host} style={{ height: full ? "100%" : height, fontSize }} className="min-h-0 flex-1 overflow-auto" />
    </div>
  );
}
