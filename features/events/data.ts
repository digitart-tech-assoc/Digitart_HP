/** 時期の一覧（年間スケジュール）の区切り。年度の順（4月始まり）に並べる */
export const SCHEDULE_TERMS = [
  { id: "first", label: "前期", months: "4–7月", className: "bg-brand-100" },
  { id: "summer", label: "夏休み", months: "8–9月", className: "bg-amber-100" },
  { id: "second", label: "後期", months: "10–1月", className: "bg-sky-100" },
  { id: "spring", label: "春休み", months: "2–3月", className: "bg-slate-100" },
] as const;

/** 「1年の流れ」の4つの段階 */
export const FLOW_STEPS = [
  {
    id: "learn",
    label: "学ぶ",
    period: "4–5月",
    heading: "まずは、楽しむところから。",
    image: "/images/events/welcome-lecture.jpg",
    imageAlt: "新入生向け講座の様子",
    // 新歓の予定は年度ごとにお知らせで告知する。新しい年度の告知を出したらリンク先を差し替える
    link: { href: "/news/2026-03-26-welcomeschedule", label: "4月の新歓イベントの情報を見る" },
  },
  {
    id: "make",
    label: "つくる",
    period: "6–9月",
    heading: "はじめての制作、そして夏合宿。",
    image: "/images/events/wakaba-create.jpg",
    imageAlt: "わかば創作会の様子",
    link: { href: "/about/works", label: "わかば創作会の作品を見る" },
  },
  {
    id: "show",
    label: "見せる",
    period: "10–12月",
    heading: "自分の『好き』を形に。",
    image: "/images/events/aoyama-fes.jpg",
    imageAlt: "学園祭出展（青山祭）の様子",
    // 年ごとのページは /sagamihara-fes から最新年へリダイレクトされるので、年が変わってもリンクを直さなくてよい
    link: { href: "/sagamihara-fes", label: "相模原祭の特設ページへ" },
  },
  {
    id: "reflect",
    label: "ふり返る",
    period: "1–2月",
    heading: "成長を実感して、次の1年へ。",
    image: "/images/events/lt.jpg",
    imageAlt: "LT会の様子",
    link: { href: "/join", label: "入会案内を見る" },
  },
] as const;

type ScheduleTermId = (typeof SCHEDULE_TERMS)[number]["id"];
type FlowStepId = (typeof FLOW_STEPS)[number]["id"];

type AnnualEvent = {
  /** 例年の時期の目安。範囲は「4–5月」のように en dash でつなぐ */
  month: string;
  title: string;
  desc: string;
  term: ScheduleTermId;
  step: FlowStepId;
};

/**
 * 年間行事（年度の順）。「1年の流れ」と「時期の一覧」の両方をここから作る
 */
export const ANNUAL_EVENTS: AnnualEvent[] = [
  {
    month: "4月",
    title: "新歓イベント",
    desc: "新入生にDigitartの活動を紹介する、最初のイベント。ゲーム大会や交流会で、同級生や先輩と知り合えます。",
    term: "first",
    step: "learn",
  },
  {
    month: "4–5月",
    title: "新入生向け講座",
    desc: "プログラミングとチーム開発の基礎を、手を動かしながら数週間かけて学びます。",
    term: "first",
    step: "learn",
  },
  {
    month: "6月",
    title: "BBQ",
    desc: "食事をしながら、活動や趣味の話で交流を深めます。",
    term: "first",
    step: "make",
  },
  {
    month: "6–7月",
    title: "わかば創作会",
    desc: "講座で学んだことを使って、チームで作品をつくります。完成作は学園祭やオンラインで発表します。",
    term: "first",
    step: "make",
  },
  {
    month: "8–9月",
    title: "夏季輪講",
    desc: "メンバーがAI・Web開発・ゲームなど得意分野を紹介し合います。家から参加できます。",
    term: "summer",
    step: "make",
  },
  {
    month: "9月",
    title: "夏合宿",
    desc: "サークル最大級の行事。過去には伊豆半島で開催しました。",
    term: "summer",
    step: "make",
  },
  {
    month: "10月",
    title: "学園祭出展（相模原祭）",
    desc: "VRゲームなど、メンバーの作品を来場者に体験してもらいます。",
    term: "second",
    step: "show",
  },
  {
    month: "10月末–11月",
    title: "学園祭出展（青山祭）",
    desc: "相模原祭の作品を、来場者の声をもとに改良して出展することが多いです。",
    term: "second",
    step: "show",
  },
  {
    month: "11–12月",
    title: "ハッカソン",
    desc: "テーマを決めて、1か月で作品をつくります。",
    term: "second",
    step: "show",
  },
  {
    month: "1月",
    title: "LT会",
    desc: "技術ネタから趣味の話まで、1人5分のライトニングトーク。毎年1月の恒例行事です。",
    term: "second",
    step: "reflect",
  },
  {
    month: "2月",
    title: "追い出し会",
    desc: "1年間の活動を振り返り、卒業するメンバーを送り出します。",
    term: "spring",
    step: "reflect",
  },
];

/** 「注目の3行事」 */
export const FEATURED_EVENTS = [
  {
    title: "夏合宿",
    lead: "サークル最大級の行事・9月",
    desc: "サークル最大級のイベント。過去には伊豆半島で開催しました。",
    image: "/images/events/summer-camp.jpg",
  },
  {
    title: "学園祭出展（相模原祭）",
    lead: "作品を発表する場・10月",
    desc: "VRゲームやオリジナルゲームなど、メンバーの作品を来場者に体験してもらいます。",
    image: "/images/events/sagamihara-fes.jpg",
  },
  {
    title: "ハッカソン",
    lead: "1か月でつくる・11–12月",
    desc: "テーマを決めて1ヶ月で作品をつくります。過去のテーマは「circle」。",
    image: "/images/events/hackathon.jpg",
  },
];

/**
 * ページ上部の数値。
 * メンバー数は活動データ（features/stats/data.ts）、創立年は About（features/about/data.ts）と同じ値にする
 */
export const HERO_FACTS = [
  { label: "メンバー", value: "105名", note: "2026年5月時点" },
  { label: "年間行事", value: `${ANNUAL_EVENTS.length}件`, note: "2025年度" },
  { label: "創立", value: "2019年", note: "5人の勉強会から" },
];

/** ページ上部の写真（PC 幅で3枚を重ねて表示する） */
export const HERO_PHOTOS = [
  { src: "/images/events/welcome-event.jpg", alt: "新歓イベントの様子" },
  { src: "/images/events/bbq.jpg", alt: "BBQの様子" },
  { src: "/images/events/graduation.jpg", alt: "追い出し会の様子" },
];

/** 定例活動。About の団体概要（features/about/data.ts）の定例活動・活動拠点と同じ内容にする */
export const REGULAR_ACTIVITIES = [
  { label: "対面活動", value: "毎週 月・木", note: "18:30–21:00" },
  { label: "活動場所", value: "相模原キャンパス F棟", note: "＋ オンライン" },
  { label: "Discord", value: "24時間", note: "いつでも誰かがいます" },
];
