import { useEffect, useState } from "react";
import type { LessonContent, LessonId } from "../types";
import { loadLesson } from "../lessons";

export function useLesson(id: LessonId | null) {
  const [content, setContent] = useState<LessonContent | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!id) return;
    let alive = true;
    setContent(null); setError("");
    loadLesson(id).then((c) => alive && setContent(c)).catch((e) => alive && setError(String(e?.message ?? e)));
    return () => { alive = false; };
  }, [id]);
  return { content, error };
}
