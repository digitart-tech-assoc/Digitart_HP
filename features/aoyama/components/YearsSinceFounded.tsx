"use client";

import { useTokyoToday } from "@/features/aoyama/components/useTokyoToday";
import { getYearsSinceFounded } from "@/features/aoyama/data";

/** 設立からの経過年数。年が明けたとき、再ビルドしなくても変わるように、閲覧した日で計算する */
export function YearsSinceFounded({ builtOn }: { builtOn: string }) {
  return getYearsSinceFounded(useTokyoToday(builtOn));
}
