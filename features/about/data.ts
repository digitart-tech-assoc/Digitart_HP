import {
  BarChart3,
  Briefcase,
  Calendars,
  CodeXml,
  Gamepad2,
  Heart,
  History,
  Palette,
} from "lucide-react";

/** About 配下の各ページへの案内カード */
export const GUIDE_CARDS = [
  {
    num: "01",
    title: "年間行事",
    subtitle: "Events",
    desc: "作品制作や交流を深める、年間の定例イベントや特別イベントをご紹介します。",
    icon: Calendars,
    to: "/about/events",
    image: "/images/about/events-hero.jpg",
  },
  {
    num: "02",
    title: "作品紹介",
    subtitle: "Works",
    desc: "メンバーが生み出した作品の数々をご紹介。",
    icon: Briefcase,
    to: "/about/works",
    image: "/images/about/works-hero.jpg",
  },
  {
    num: "03",
    title: "団体の歩み",
    subtitle: "History",
    desc: "設立からの成長と、団体の挑戦の歴史をご紹介します。",
    icon: History,
    to: "/about/history",
    image: "/images/about/history-hero.jpg",
  },
  {
    num: "04",
    title: "活動データ",
    subtitle: "Data",
    desc: "メンバー数やプロジェクト数など、数字でDigitartを知る。",
    icon: BarChart3,
    to: "/about/data",
    image: "/images/about/data-hero.jpg",
  },
  {
    num: "05",
    title: "幹部紹介",
    subtitle: "Supporters",
    desc: "団体を支えるメンバーやサポーターにフォーカス。",
    icon: Heart,
    to: "/about/supporter",
    image: "/images/about/supporters-hero.jpg",
  },
];

/** ページ上部に並べる活動の写真 */
export const HERO_PHOTOS = [
  { src: "/images/events/wakaba-create.jpg", alt: "対面活動でパソコンに向かうメンバー" },
  { src: "/images/events/sagamihara-fes.jpg", alt: "相模原祭の展示会場で集まったメンバー" },
  { src: "/images/events/summer-camp.jpg", alt: "夏合宿の集合写真" },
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

/** 活動分野の紹介 */
export const DOMAIN_CARDS = [
  {
    icon: CodeXml,
    title: "Webアプリ・AI",
    desc: "Webアプリ開発に加え、生成AIや機械学習を組み込んだ作品づくりに取り組んでいます。",
  },
  {
    icon: Gamepad2,
    title: "ゲーム開発",
    desc: "Unity や Unreal Engine でオリジナルゲームを制作し、学園祭で来場者に遊んでもらっています。",
  },
  {
    icon: Palette,
    title: "デザイン",
    desc: "UI/UX、グラフィック、3Dモデリングなど、作品の見た目と使い心地をつくります。",
  },
];
