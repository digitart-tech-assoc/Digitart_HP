import "server-only";

import fs from "node:fs";
import path from "node:path";

/**
 * ヒーローのイラストの SVG。正本は public/images/aoyama-initiative/ に置き、ビルド時に読み込んで HTML に直接埋め込む。
 * <img> で読み込むと SVG の中の要素を CSS で動かせないため、インラインで描画する（components/ui/InlineLogo.tsx と同じ方法）。
 * 定数にすると、開発サーバーが起動中ずっと古い SVG を使い、CSS だけが新しくなって表示が崩れるため、描画のたびに読む
 */
function readSvg(file: string): string {
  return fs.readFileSync(
    path.join(process.cwd(), "public", "images", "aoyama-initiative", file),
    "utf8",
  );
}

/**
 * 校舎のイラスト。真っ白な青山の街並みの中で、青山キャンパスの大学の校舎と、その間に建つ法人本部・間島記念館などだけが色づく。
 * 国土交通省 PLATEAU の3D都市モデル（渋谷区・2025年度）から、建物の輪郭と高さ、道路の範囲を取り出して作った。
 * 出典の記載が必要なため、差し替えるときは HeroStage.tsx の出典も見直す
 */
export const readCampusSvg = () => readSvg("campus.svg");

/** 「青山強化宣言」のタイトル。部品（.pc）が集まって文字になる */
export const readDeclarationTitleSvg = () => readSvg("declaration-title.svg");
