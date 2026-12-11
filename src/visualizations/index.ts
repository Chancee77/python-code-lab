import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { LessonId } from "../types";

type Pair = { Manual: LazyExoticComponent<ComponentType>; Tool: LazyExoticComponent<ComponentType> };
const mk = (f: () => Promise<{ Manual: ComponentType; Tool: ComponentType }>): Pair => ({
  Manual: lazy(() => f().then((m) => ({ default: m.Manual }))),
  Tool: lazy(() => f().then((m) => ({ default: m.Tool }))),
});

export const VIS: Record<LessonId, Pair & { name: string }> = {
  "01": { name: "斜紋磁磚產生器", ...mk(() => import("./TilePattern")) },
  "02": { name: "乘法表與格式化實驗室", ...mk(() => import("./MultiplicationTable")) },
  "03": { name: "字串計算器", ...mk(() => import("./StringCalculator")) },
  "04": { name: "電子顯示器", ...mk(() => import("./DigitalDisplay")) },
  "05": { name: "距離視覺化（數線→平面→空間）", ...mk(() => import("./Distance3D")) },
  "06": { name: "十進位位數與 log10", ...mk(() => import("./DecimalDigits")) },
  "07": { name: "二進位位元與 log2", ...mk(() => import("./BinaryBits")) },
  "08": { name: "倒序出貨", ...mk(() => import("./ReverseList")) },
  "09": { name: "最低溫搜尋", ...mk(() => import("./MinimumFinder")) },
  "10": { name: "成績分類", ...mk(() => import("./GradeClassifier")) },
  "11": { name: "設備集合差集", ...mk(() => import("./MissingEquipment")) },
  "12": { name: "商品次數統計", ...mk(() => import("./ProductFrequency")) },
  "13": { name: "點播次數統計", ...mk(() => import("./SongFrequency")) },
  "14": { name: "富豪資產泡沫排序", ...mk(() => import("./WealthSorting")) },
  "15": { name: "名字字母排序", ...mk(() => import("./NameSorting")) },
  "16": { name: "指考多條件排名", ...mk(() => import("./StudentRanking")) },
};
