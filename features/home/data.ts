import type { PickupItem } from "@/features/home/components/PickupPages";
import type { DisplayPeriod } from "@/features/home/displayPeriod";
import { SAGAMIHARA_FES_2026_PATH } from "@/lib/constants";

export type HeroNotice = DisplayPeriod & { href: string; label: string; detail: string };

/**
 * トップページのヒーローに出す期間限定のお知らせ（学園祭の出展など）。
 * 出さないときは null にする。`until` を過ぎると、次のビルドから表示されなくなる
 */
export const HERO_NOTICE: HeroNotice | null = {
  href: SAGAMIHARA_FES_2026_PATH,
  label: "相模原祭 2026 に出展します",
  detail: "10/10(土)・10/11(日) D210教室",
  until: "2026-10-11",
};

/**
 * トップページの「トピックス」に並べるページ。
 * 期間限定の告知には `until` を付け、期限後のビルドから表示しないようにする
 */
export const PICKUP_ITEMS: PickupItem[] = [
  {
    href: SAGAMIHARA_FES_2026_PATH,
    en: "Sagamihara Festival 2026",
    ja: "相模原祭 2026 展示案内",
    desc: "10/10(土)・10/11(日)の相模原祭に出展します。展示場所や作品一覧はこちら。",
    image: "/images/events/sagamihara-fes.webp",
    imagePosition: "bg-center",
    wide: true,
    until: "2026-10-11",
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
