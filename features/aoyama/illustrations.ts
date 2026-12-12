import "server-only";

import fs from "node:fs";
import path from "node:path";

/**
 * ヒーローのイラストの SVG。正本は public/images/aoyama-initiative/ に置き、ビルド時に読み込んで HTML に直接埋め込む。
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
