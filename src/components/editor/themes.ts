import { EditorView } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";

const base = { "&": { height: "100%" }, ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.6" } };

const darkHl = HighlightStyle.define([
  { tag: t.keyword, color: "#c678dd" }, { tag: [t.string], color: "#98c379" }, { tag: t.number, color: "#d19a66" },
  { tag: t.comment, color: "#7f8a99", fontStyle: "italic" }, { tag: [t.function(t.variableName)], color: "#61afef" },
  { tag: t.bool, color: "#d19a66" }, { tag: t.operator, color: "#56b6c2" }, { tag: t.definition(t.variableName), color: "#e5c07b" },
]);

export const oneDarkish = [
  EditorView.theme({ ...base, "&": { backgroundColor: "#0f172a", color: "#e2e8f0", height: "100%" }, ".cm-gutters": { backgroundColor: "#0f172a", color: "#64748b", border: "none" },
    ".cm-activeLine": { backgroundColor: "#1e293b80" }, ".cm-activeLineGutter": { backgroundColor: "#1e293b" }, ".cm-cursor": { borderLeftColor: "#e2e8f0" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "#334155 !important" },
    ".cm-panels": { backgroundColor: "#1e293b", color: "#e2e8f0" }, ".cm-searchMatch": { backgroundColor: "#ca8a0466" } }, { dark: true }),
  syntaxHighlighting(darkHl),
];

export const lightTheme = [EditorView.theme({ ...base, ".cm-gutters": { backgroundColor: "#f8fafc", color: "#94a3b8", border: "none" } })];
