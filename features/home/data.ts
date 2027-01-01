import type { PickupItem } from "@/features/home/components/PickupPages";
import type { DisplayPeriod } from "@/features/home/displayPeriod";
import { AOYAMA_INITIATIVE_PATH, AOYAMA_INITIATIVE_TITLE } from "@/lib/constants";

export type HeroNotice = DisplayPeriod & { href: string; label: string; detail: string };

/**
 * トップページのヒーローに出すお知らせ（特設ページや学園祭の出展など）。
 * 出さないときは null にする。期間限定のものは `until` を付けると、期限を過ぎたあとのビルドから表示されなくなる
 */
export const HERO_NOTICE: HeroNotice | null = {
  href: AOYAMA_INITIATIVE_PATH,
  label: AOYAMA_INITIATIVE_TITLE,
  detail: "2027年4月、青山キャンパスでも対面活動がスタート",
};

/**
 * トップページの「トピックス」に並べるページ。
 * 期間限定の告知には `until` を付け、期限後のビルドから表示しないようにする
 */
export const PICKUP_ITEMS: PickupItem[] = [
  {
    href: AOYAMA_INITIATIVE_PATH,
    en: "Aoyama Initiative",
    ja: AOYAMA_INITIATIVE_TITLE,
    desc: "講義が終わったらそのまま青山キャンパスで。2027年4月の対面活動スタートに向け、1年目の予定や先輩の声をお届けします。",
    image: "/images/events/aoyama-fes.webp",
    imagePosition: "bg-center",
    wide: true,
  },
  {
    href: "/about",
    en: "About",
    ja: "活動内容",
    desc: "プログラミング・ゲーム・デザインを横断するDigitartの活動を紹介します。",
    image: "/images/about/works-hero.webp",
    imagePosition: "bg-center",
  },
  {
    href: "/about/works",
    en: "Works",
    ja: "制作物",
    desc: "メンバーが生み出した作品・プロジェクトをご覧いただけます。",
    image: "/images/about/history-hero.webp",
    imagePosition: "bg-center",
  },
  {
    href: "/news",
    en: "News",
    ja: "最新情報",
    desc: "サークルの最新情報やコラムをお届けします。",
    image: "/images/events/sagamihara-fes.webp",
    imagePosition: "bg-center",
  },
  {
    href: "/join",
    en: "Join Us",
    ja: "入会案内",
    desc: "Digitartへの入会方法や活動日程を確認できます。",
    image: "/images/about/supporters-hero.webp",
    imagePosition: "bg-center",
  },
];

/** トップページのヒーローで切り替えて表示する背景画像 */
export const HERO_SLIDES = [
  "/images/heros/01.webp",
  "/images/heros/02.webp",
  "/images/heros/03.webp",
  "/images/heros/04.webp",
  "/images/heros/05.webp",
];
