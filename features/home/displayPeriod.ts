import type { PickupItem } from "@/features/home/components/PickupPages";
import { HERO_NOTICE, type HeroNotice, PICKUP_ITEMS } from "@/features/home/data";
import { todayInTokyo } from "@/lib/date";

/** 期間限定の告知の掲載期限 */
export type DisplayPeriod = {
  /** この日（日本時間、YYYY-MM-DD）まで表示する。省略すると期限なし */
  until?: string;
};

/** `today`（YYYY-MM-DD）の時点で掲載期限内か */
export function isOnDisplay(item: DisplayPeriod, today: string): boolean {
  return item.until === undefined || today <= item.until;
}

/*
 * トップページは静的に生成されるため、ここでの「今日」はビルドした日になる。
 * 期限を過ぎた告知は、期限後の最初の main へのマージによる再ビルドで消える（次の変更がマージされるまでは残る）。
 * 告知はイベント後の次の更新で外れれば十分で、日付が変わった瞬間に消す必要はないため、
 * 直近のイベントのようにクライアント側で絞り込み直すことはしていない
 */

/** ヒーローに出すお知らせ。掲載期限を過ぎていれば null */
export function getHeroNotice(today: string = todayInTokyo()): HeroNotice | null {
  return HERO_NOTICE && isOnDisplay(HERO_NOTICE, today) ? HERO_NOTICE : null;
}

/** トピックスに並べるページ。掲載期限を過ぎたものを除く */
export function getPickupItems(today: string = todayInTokyo()): PickupItem[] {
  return PICKUP_ITEMS.filter((item) => isOnDisplay(item, today));
}
