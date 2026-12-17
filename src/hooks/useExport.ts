import { useStore } from "./useStore";
import type { LessonId } from "../types";
import { LESSONS } from "../lessons/catalog";
import { buildStudentNotebook, downloadNotebook, notebookFileName } from "../services/notebookExporter";

export function useExport() {
  const { profile, progress, assignment, flush } = useStore();
  return async function exportNotebook(ids: LessonId[], kind: "single" | "selected" | "all" | "blank", opts?: { includeOutputs?: boolean; includeRecord?: boolean; scores?: boolean; assignmentName?: string; suffix?: string }) {
    await flush();
    const lessons = LESSONS.filter((l) => ids.includes(l.id));
    const assignmentName = opts?.assignmentName || profile.assignmentName || "Python課堂作業";
    const nb = buildStudentNotebook({
      profile, lessons, progress, kind,
      scores: opts?.scores === false ? undefined : assignment.scores,
      includeOutputs: opts?.includeOutputs ?? assignment.includeOutputs,
      includeRecord: opts?.includeRecord ?? assignment.includeRecord,
      assignmentName, exportedAt: new Date(),
    });
    const suffix = opts?.suffix ?? (kind === "single" ? `第${ids[0]}題` : kind === "blank" ? "空白作業" : "");
    const name = notebookFileName(profile, assignmentName, suffix);
    downloadNotebook(nb, name);
    return name;
  };
}
