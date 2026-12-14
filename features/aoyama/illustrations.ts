import "server-only";

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

/**
 * ページのイラストの SVG。正本は public/images/aoyama-initiative/ に置く。
 * 定数にすると、開発サーバーが起動中ずっと古い SVG を使い、CSS だけが新しくなって表示が崩れるため、描画のたびに読む
 */
function readSvg(file: string): string {
  return fs.readFileSync(
    path.join(process.cwd(), "public", "images", "aoyama-initiative", file),
    "utf8",
  );
}

/**
 * SVG の URL。画像はブラウザに 1 日キャッシュされる（public/_headers）ので、差し替えたときに
 * 古い SVG に新しい CSS が当たって表示が崩れないよう、内容のハッシュを付ける
 */
function versionedSrc(file: string): string {
  const hash = createHash("sha256").update(readSvg(file)).digest("hex").slice(0, 8);
  return `/images/aoyama-initiative/${file}?v=${hash}`;
}

/** 校舎のイラストの URL。画面の幅に合うほうだけを読み込む（CampusIllustration） */
export type CampusSources = {
  /** PC 用。幅 2560px の画面まで途切れない */
  wide: string;
  /** スマホ用。校舎のあたりだけを 3:2 で切り出したもの */
  narrow: string;
};

/**
 * 校舎のイラスト。真っ白な青山の街並みの中で、青山キャンパスの敷地内の建物だけが色づく（大学の校舎は濃く、ほかは薄い緑）。
 * 国土交通省 PLATEAU の3D都市モデル（渋谷区・2025年度）から、建物の輪郭と高さ、道路の範囲を取り出して作った。
 * 出典の記載が必要なため、差し替えるときは HeroStage.tsx の出典も見直す
 */
export function getCampusSources(): CampusSources {
  return { wide: versionedSrc("campus-wide.svg"), narrow: versionedSrc("campus.svg") };
}

/** 「青山強化宣言」のタイトル。部品（.pc）が集まって文字になる。最初に表示するものなので HTML に埋め込む */
export const readDeclarationTitleSvg = () => readSvg("declaration-title.svg");

/*
 * ここから下は、ヒーローより下のイラスト。HTML に埋め込み（<img> では SVG の中の要素を CSS で動かせないため）、
 * 動きは features/aoyama/components/aoyamaIllustrations.css に書いている
 */

/** 所属のカードを開いたときに見える小さな積み木と、所属ごとの案内に添えるイラスト（学環: 伸びていく棒グラフと折れ線、文系学部: 画面の横に積み上がるブロック） */
export const readDoorSvgs = () => ({
  card: { gakkan: readSvg("door-gakkan-card.svg"), bunkei: readSvg("door-bunkei-card.svg") },
  panel: { gakkan: readSvg("door-gakkan.svg"), bunkei: readSvg("door-bunkei.svg") },
});

/** 1年目の流れの上に置く、芽から旗の立つ柱まで、少しずつ伸びていくブロック */
export const readRoadmapSvg = () => readSvg("roadmap.svg");

/** 相模原での実績の数字に添えるアイコン */
export const readStatSvgs = () => ({
  members: readSvg("stat-members.svg"),
  meetings: readSvg("stat-meetings.svg"),
  discord: readSvg("stat-discord.svg"),
  history: readSvg("stat-history.svg"),
});

/** 先輩のカードの顔（本人のアイコンができるまでの仮のもの） */
export const readSenpaiSvg = () => readSvg("senpai.svg");

/** 最後の入会案内の、明かりのついた入口に向かう人 */
export const readJoinSvg = () => readSvg("join.svg");
