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
 * 期限を過ぎた告知は、次の再ビルド（main への変更か、毎週日曜の管理者パスワードの更新）で消える。
 * 告知はイベントの終了後に外れれば十分で、日付が変わった瞬間に消す必要はないため、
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
