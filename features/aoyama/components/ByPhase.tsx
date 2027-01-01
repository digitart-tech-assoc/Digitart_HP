"use client";

import { useTokyoToday } from "@/features/aoyama/components/useTokyoToday";
import { getPhase } from "@/features/aoyama/data";

type ByPhaseProps = {
  /** ページをビルドした日（YYYY-MM-DD）。サーバーで描画するときは、この日で選ぶ */
  builtOn: string;
  /** 3月まで（入学前）に表示するもの */
  before: React.ReactNode;
  /** 4月から表示するもの */
  after: React.ReactNode;
};

/** 閲覧した日が4月より前か後かで、表示を切り替える */
export function ByPhase({ builtOn, before, after }: ByPhaseProps) {
  const today = useTokyoToday(builtOn);
  return getPhase(today) === "after" ? after : before;
}
