/**
 * ヒーローのオープニング（「青山強化宣言」の文字が組み上がり、校舎が色づく演出）の出し分け。
 *
 * JS の読み込みを待ってから演出の有無を決めると、読み込みまでの間に完成形のイラストが一瞬見えたり、
 * 2 回目以降の表示でオープニングの幕が一瞬見えたりする。
 * そこで、ヒーローの直前に置いたインラインスクリプトで <html data-aoyama-hero="..."> を付け、CSS で最初の状態を決める。
 * JS が動かないとき・視差効果を減らす設定のときは属性を付けないので、完成形のイラストがそのまま表示される。
 */

/** sessionStorage のキー。同じセッションでは、2 回目以降はオープニングを飛ばす */
export const OPENING_SEEN_STORAGE_KEY = "digitart:aoyama-opening-seen";

/**
 * <html> に付ける data-aoyama-hero の値。
 * - opening: オープニングから再生する（そのセッションで初めて開いたとき）
 * - kv: オープニングを飛ばし、校舎が色づくアニメーションだけを再生する
 */
export type HeroMode = "opening" | "kv";

/** オープニングの各段階に入るまでの時間（ミリ秒）。段階の意味は HeroStage を参照 */
export const OPENING_TIMELINE = { draw: 250, live: 3392, end: 4642 } as const;

const KEY = JSON.stringify(OPENING_SEEN_STORAGE_KEY);

/**
 * サイト内の移動で開いたときの HeroMode を決め、表示済みの印を残す。演出を出さないとき（視差効果を減らす設定）は undefined。
 * 移動してきたときは、React が描画したインラインスクリプトが実行されないため、HeroStage から呼ぶ。
 * 判定は HERO_MODE_SCRIPT と同じにする（opening.test.ts で両方を確かめている）
 */
export function decideHeroMode(): HeroMode | undefined {
  // lib/reducedMotion.ts は React のフックを含み、このファイルを読み込むサーバーコンポーネント（AoyamaPage）では使えない
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
  try {
    const seen = sessionStorage.getItem(OPENING_SEEN_STORAGE_KEY);
    sessionStorage.setItem(OPENING_SEEN_STORAGE_KEY, "1");
    return seen ? "kv" : "opening";
  } catch {
    return "opening";
  }
}

/**
 * ヒーローの直前で実行するスクリプト。HeroMode を決めて <html> に付け、表示済みの印を残す。
 * 視差効果を減らす設定のときは何も付けない（完成形を表示する）。
 * sessionStorage が使えない（プライベートブラウズの一部など）ときは、毎回オープニングを再生する
 */
export const HERO_MODE_SCRIPT = `(function(){try{var d=document.documentElement;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var s=null;try{s=sessionStorage.getItem(${KEY});sessionStorage.setItem(${KEY},"1")}catch(e){}d.dataset.aoyamaHero=s?"kv":"opening"}catch(e){}})();`;
