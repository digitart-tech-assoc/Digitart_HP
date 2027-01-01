"use client";

import { useSyncExternalStore } from "react";

import { todayInTokyo } from "@/lib/date";

// 日付はページを開いている間に変わることがまれで、変わっても次に開いたときに直れば十分なので、変化は通知しない
const subscribe = () => () => {};

/**
 * 閲覧者の端末で、日本時間の今日の日付（YYYY-MM-DD）を返す。
 * ページは静的に生成されるため、サーバーで描画したとき（とハイドレーションのとき）はビルドした日を使い、
 * そのあと閲覧した日に描き直す。再ビルドしなくても「いまここ」や4月からの文言が切り替わる
 */
export function useTokyoToday(builtOn: string): string {
  return useSyncExternalStore(
    subscribe,
    () => todayInTokyo(),
    () => builtOn,
  );
}
