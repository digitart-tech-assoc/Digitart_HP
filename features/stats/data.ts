import { describePace, type PaceUnit } from "@/features/stats/chart";

/**
 * 活動データ（/about/data）に表示する数値。
 * 値を更新するときは、基準日・集計期間と、注記（STATS_NOTES）の説明もあわせて直す。
 * メンバー数は /about の団体概要（features/about/data.ts）、定例活動は年間行事（features/events/data.ts）と同じ値にする
 */

/** 学部・学年の構成比の基準日 */
const COMPOSITION_AS_OF = "2026年5月17日";

/** 2025年度の対面活動の回数・イベント数・Discord の発言数（発言数は速報値） */
const MEETUPS = 54;
const EVENTS = 11;
const MESSAGES = 41200;
/** 2026年度の Discord の通話参加時間（年度途中の速報値） */
const VOICE_HOURS = 1504;

/** 対面の定例活動の曜日と開始時刻 */
export const WEEKLY_MEETUP = {
  days: ["月", "木"],
  start: "18:30",
};

export const WEEKDAYS = ["月", "火", "水", "木", "金", "土", "日"];

/** メンバー数の比較（設立時と現在） */
export const MEMBER_GROWTH = {
  founded: { label: "2019年 設立時", count: 5 },
  current: { label: "2026年5月", count: 105 },
};

const STATS_NOTE_DEFINITIONS = [
  {
    key: "members",
    text: `メンバー数：${MEMBER_GROWTH.current.label}時点。設立時（2019年）は${MEMBER_GROWTH.founded.count}名。`,
  },
  {
    key: "meetups",
    text: `対面活動の回数：2025年度の実績。週あたりは${describePace(MEETUPS, "week", "回")}で算出。`,
  },
  {
    key: "events",
    text: `イベント数：2025年度の実績。月あたりは${describePace(EVENTS, "month", "件")}で算出。`,
  },
  {
    key: "messages",
    text: `Discord 発言数：2025年度の速報値。1日あたりは${describePace(MESSAGES, "day", "件")}で算出。`,
  },
  {
    key: "voice",
    text: "Discord 通話参加時間：2026年度の速報値（年度途中の値のため、ペースは算出していません）。",
  },
  {
    key: "composition",
    text: `学部・学年の構成比：${COMPOSITION_AS_OF}時点。端数処理のため、合計が100%にならない場合があります。`,
  },
] as const;

export type StatsNoteKey = (typeof STATS_NOTE_DEFINITIONS)[number]["key"];

/** ページ末尾の注記。本文側の番号もこの並び順から自動で引くため、追加や並び替えをしても番号がずれない */
export const STATS_NOTES: readonly { key: StatsNoteKey; number: number; text: string }[] =
  STATS_NOTE_DEFINITIONS.map((note, index) => ({ ...note, number: index + 1 }));

/** 本文中に添える注記の参照（例: 「（注1）」）をキーから引く */
export function noteRef(key: StatsNoteKey): string {
  return `（注${STATS_NOTES.findIndex((note) => note.key === key) + 1}）`;
}

/** 1週間の紹介の下に並べる数値 */
export const HIGHLIGHT_STATS = [
  {
    value: MEETUPS,
    suffix: "回",
    label: "対面で集まった回数",
    note: `2025年度${noteRef("meetups")}`,
  },
  {
    value: MESSAGES,
    suffix: "件",
    label: "Discord の累計メッセージ",
    note: `2025年度 速報値${noteRef("messages")}`,
  },
  {
    value: VOICE_HOURS,
    suffix: "時間",
    label: "Discord の累計VC接続時間",
    note: `2026年度 速報値${noteRef("voice")}`,
  },
];

type ActivityRow = {
  label: string;
  value: number;
  /** 実績の単位（例: 「回」） */
  counter: string;
  /** 実績の後ろに付ける期間（例: 「／年」） */
  per: string;
  /** 年度途中の値などで、ペースを出さないときは null */
  pace: PaceUnit | null;
  period: string;
};

/** 活動量の表 */
export const ACTIVITY_ROWS: ActivityRow[] = [
  {
    label: "対面活動",
    value: MEETUPS,
    counter: "回",
    per: "／年",
    pace: "week",
    period: `2025年度${noteRef("meetups")}`,
  },
  {
    label: "イベント",
    value: EVENTS,
    counter: "件",
    per: "／年",
    pace: "month",
    period: `2025年度${noteRef("events")}`,
  },
  {
    label: "Discord 発言",
    value: MESSAGES,
    counter: "件",
    per: "／年",
    pace: "day",
    period: `2025年度 速報値${noteRef("messages")}`,
  },
  {
    label: "Discord 通話",
    value: VOICE_HOURS,
    counter: "時間",
    per: "",
    pace: null,
    period: `2026年度 速報値${noteRef("voice")}`,
  },
];

/**
 * 所属学部の構成比（%）。
 * 理工学部・社会情報学部の色は、青山学院大学公式サイトの学部カラーに合わせている（app/globals.css の --color-faculty-*）
 */
export const FACULTIES = {
  asOf: COMPOSITION_AS_OF,
  items: [
    { label: "理工学部", pct: 69, color: "var(--color-faculty-science)" },
    { label: "社会情報学部", pct: 17, color: "var(--color-faculty-social)" },
    { label: "相模原キャンパスの他学部", pct: 8, color: "var(--color-slate-300)" },
    { label: "青山キャンパスの学部", pct: 5, color: "var(--color-gray-500)" },
  ],
};

/** 学年の構成比（%）。highlight の学年は濃い色で示し、合計を表示する */
export const GRADES = {
  asOf: COMPOSITION_AS_OF,
  items: [
    { label: "1年生", pct: 27, highlight: true },
    { label: "2年生", pct: 31, highlight: true },
    { label: "3年生", pct: 24, highlight: false },
    { label: "4年生", pct: 13, highlight: false },
    { label: "院生", pct: 4, highlight: false },
  ],
};
