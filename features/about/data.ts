import { BarChart3, Briefcase, Calendars, Heart, History } from "lucide-react";

/** About 配下の各ページへの案内カード */
export const GUIDE_CARDS = [
  {
    num: "01",
    title: "年間行事",
    subtitle: "Events",
    desc: "作品制作や交流を深める、年間の定例イベントや特別イベントをご紹介します。",
    icon: Calendars,
    to: "/about/events",
    image: "/images/about/events-hero.webp",
  },
  {
    num: "02",
    title: "作品紹介",
    subtitle: "Works",
    desc: "メンバーが生み出した作品の数々をご紹介。",
    icon: Briefcase,
    to: "/about/works",
    image: "/images/about/works-hero.webp",
  },
  {
    num: "03",
    title: "団体の歩み",
    subtitle: "History",
    desc: "設立からの成長と、団体の挑戦の歴史をご紹介します。",
    icon: History,
    to: "/about/history",
    image: "/images/about/history-hero.webp",
  },
  {
    num: "04",
    title: "活動データ",
    subtitle: "Data",
    desc: "メンバー数やプロジェクト数など、数字でDigitartを知る。",
    icon: BarChart3,
    to: "/about/data",
    image: "/images/about/data-hero.webp",
  },
  {
    num: "05",
    title: "幹部紹介",
    subtitle: "Supporters",
    desc: "団体を支えるメンバーやサポーターにフォーカス。",
    icon: Heart,
    to: "/about/supporter",
    image: "/images/about/supporters-hero.webp",
  },
];

/**
 * 団体概要の項目。
 * メンバー数は活動データ（features/stats/data.ts）、定例活動は年間行事（features/events/data.ts）と同じ値にする
 */
export const OVERVIEW_FACTS = [
  { label: "設立", value: "2019", unit: "年" },
  { label: "メンバー（2026年5月）", value: "105", unit: "名" },
  { label: "定例活動", value: "週2", unit: "回（月・木）" },
  { label: "活動拠点", lines: ["相模原キャンパス F棟", "オンライン（Discord）"] },
];
