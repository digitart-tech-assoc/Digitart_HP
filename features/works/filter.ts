import { type Work, WORK_KINDS, type WorkKind } from "@/features/works/data";

/** 一覧の絞り込み。"all" はすべての作品 */
export type WorkFilter = "all" | WorkKind;

/** 選んだ種類の作品だけを、元の順番のまま返す */
export function filterWorks(works: Work[], filter: WorkFilter): Work[] {
  return filter === "all" ? works : works.filter((work) => work.kind === filter);
}

/** 絞り込みのボタン（すべて・種類ごと）と、それぞれの作品数 */
export function workFilterOptions(
  works: Work[],
): { id: WorkFilter; label: string; count: number }[] {
  return [
    { id: "all", label: "すべて", count: works.length },
    ...WORK_KINDS.map((kind) => ({
      id: kind.id,
      label: kind.label,
      count: filterWorks(works, kind.id).length,
    })),
  ];
}

/** 作品を開くボタンの文言（ゲームは「遊ぶ」、Webアプリは「使ってみる」） */
export function workVerb(kind: WorkKind): string {
  return WORK_KINDS.find((k) => k.id === kind)?.verb ?? "見る";
}
