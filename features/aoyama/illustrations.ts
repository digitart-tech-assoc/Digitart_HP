import "server-only";

import fs from "node:fs";
import path from "node:path";

/**
 * ページのイラストの SVG。正本は public/images/aoyama-initiative/ に置き、ビルド時に読み込んで HTML に直接埋め込む。
 * <img> で読み込むと SVG の中の要素を CSS で動かせないため、インラインで描画する（components/ui/InlineLogo.tsx と同じ方法）
 */
function readSvg(file: string): string {
  return fs.readFileSync(
    path.join(process.cwd(), "public", "images", "aoyama-initiative", file),
    "utf8",
  );
}

/** 校舎のイラスト。真っ白な青山の街並みの中で、青山キャンパスの校舎だけが色づく */
export const CAMPUS_SVG = readSvg("campus.svg");

/** 「青山強化宣言」のタイトル。部品（.pc）が集まって文字になる */
export const DECLARATION_TITLE_SVG = readSvg("declaration-title.svg");

/*
 * ここから下は、ヒーローより下のイラスト。動きは features/aoyama/components/aoyamaIllustrations.css に書いている
 */

/** 所属のカードを開いたときに見える、小さな積み木 */
export const DOOR_CARD_SVG = {
  gakkan: readSvg("door-gakkan-card.svg"),
  bunkei: readSvg("door-bunkei-card.svg"),
} as const;

/** 所属ごとの案内に添えるイラスト（学環: 伸びていく棒グラフと折れ線、文系学部: 画面の横に積み上がるブロック） */
export const DOOR_SVG = {
  gakkan: readSvg("door-gakkan.svg"),
  bunkei: readSvg("door-bunkei.svg"),
} as const;

/** 1年目の流れの上に置く、芽から旗の立つ柱まで、少しずつ伸びていくブロック */
export const ROADMAP_SVG = readSvg("roadmap.svg");

/** 相模原での実績の数字に添えるアイコン */
export const STAT_SVG = {
  members: readSvg("stat-members.svg"),
  meetings: readSvg("stat-meetings.svg"),
  discord: readSvg("stat-discord.svg"),
  history: readSvg("stat-history.svg"),
} as const;

/** 先輩のカードの顔（本人のアイコンができるまでの仮のもの） */
export const SENPAI_SVG = readSvg("senpai.svg");

/** 最後の入会案内の、明かりのついた入口に向かう人 */
export const JOIN_SVG = readSvg("join.svg");
