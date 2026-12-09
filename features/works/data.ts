/** 作品の種類。一覧の絞り込みとボタンの文言に使う */
export const WORK_KINDS = [
  { id: "game", label: "ゲーム", verb: "遊ぶ" },
  { id: "web", label: "Webアプリ", verb: "使ってみる" },
] as const;

export type WorkKind = (typeof WORK_KINDS)[number]["id"];

export type Work = {
  title: string;
  desc: string;
  kind: WorkKind;
  /** ブラウザで遊べる・使える公開ページ。このページには、公開ページがある作品だけを載せる */
  url: string;
  image: string;
  /** 制作者の表示名。分からない作品は「メンバー作品」と表示する */
  creator?: string;
  /** 相模原祭2026で展示した作品 */
  festival2026?: boolean;
  /** 「はじめの3本」に載せる作品の、見出しの上のひとこと（tag）と紹介文 */
  pickup?: { tag: string; desc: string };
};

/**
 * ブラウザで遊べる・使えるメンバーの作品。
 * 相模原祭2026の展示作品は content/sagamihara-fes-2026.json と同じ作品（機能をまたぐ import ができないため、ここにも書いている）
 */
export const WORKS: Work[] = [
  {
    title: "it's bow",
    desc: "的を射るシンプルな弓矢のゲーム。動く的は2点、合計10点でクリア。",
    kind: "game",
    url: "https://unityroom.com/games/is_it_bowgame",
    image: "/images/sagamihara-fes/2026/works/its-bow.png",
    creator: "SYOKUN",
    festival2026: true,
    pickup: {
      tag: "ルールはひとつだけ",
      desc: "動く的は2点、合計10点でクリア。弓を引いて、的を射るだけのシンプルなゲームです。",
    },
  },
  {
    title: "hit & blow",
    desc: "数字を当て合うゲーム。対戦相手のAIを強化学習でつくりました。",
    kind: "game",
    url: "https://www.chrom.jp/hit-and-blow",
    image: "/images/sagamihara-fes/2026/works/hit-and-blow.png",
    creator: "くろむ",
    festival2026: true,
    pickup: {
      tag: "AIと対戦",
      desc: "数字を当て合うゲーム。対戦相手のAIは、強化学習でつくりました。",
    },
  },
  {
    title: "CONTINUITY PROTOCOL（体験版）",
    desc: "移動基地を守りながら、拠点を広げて生き延びるゲーム。",
    kind: "game",
    url: "https://unityroom.com/games/continuity_protocol_demo",
    image: "/images/sagamihara-fes/2026/works/continuity-protocol.png",
    creator: "SHIPPU",
    festival2026: true,
    pickup: {
      tag: "じっくり遊ぶ",
      desc: "移動基地を守りながら、拠点を広げて生き延びるゲーム。相模原祭2026で展示した体験版です。",
    },
  },
  {
    title: "よけるんだ！Ninjaくん！",
    desc: "Ninjaを操作して、前から飛んでくるモノたちを避けるゲーム。",
    kind: "game",
    url: "https://unityroom.com/games/yokerundaninjakun",
    image: "/images/sagamihara-fes/2026/works/escape-from-ninjakun.png",
    creator: "りんちゃん",
    festival2026: true,
  },
  {
    title: "Aeterna",
    desc: "ゴシックファンタジーをテーマにした音楽ゲーム。",
    kind: "game",
    url: "https://unityroom.com/games/aeterna",
    image: "/images/works/aterna.png",
  },
  {
    title: "引き放て！スライムディフェンス！",
    desc: "スライムが弓とスキルを駆使して、迫りくる敵を迎え撃つタワーディフェンス。",
    kind: "game",
    url: "https://unityroom.com/games/slimedefence",
    image: "/images/works/slime-defence.png",
  },
  {
    title: "チョコミント よりも あ・な・た♡【非公式】",
    desc: "好きなものを「矛盾なく」発表するゲーム。",
    kind: "game",
    url: "https://unityroom.com/games/chocomint_yorimo_anata",
    image: "/images/works/choco-mint.png",
  },
  {
    title: "AirCursor",
    desc: "Webカメラで手の動きを認識し、触れずにWebを操作できるアプリケーション。",
    kind: "web",
    url: "https://ritsuki-i.github.io/AirCursor/",
    image: "/images/sagamihara-fes/2026/works/air-cursor.png",
    creator: "りつき",
    festival2026: true,
  },
  {
    title: "AGU Drink Finder",
    desc: "相模原キャンパスで飲み物に困る人をゼロにするWebアプリ。",
    kind: "web",
    url: "https://mae14828.github.io/drink-finder/",
    image: "/images/sagamihara-fes/2026/works/agu-drink-finder.png",
    creator: "みぎ",
    festival2026: true,
  },
  {
    title: "推し活を助ける推し管理アプリ",
    desc: "推しの情報を登録・管理できるWebアプリ。デザインの切り替えも楽しめます。",
    kind: "web",
    url: "https://vtuber-frontend-wfae.onrender.com/",
    image: "/images/sagamihara-fes/2026/works/oshi-kanri-app.png",
    creator: "なつ",
    festival2026: true,
  },
  {
    title: "AI-VOICEVOX",
    desc: "生成AI同士を討論させたり、質問したりできるWebアプリ。",
    kind: "web",
    url: "https://ai-voicevox.vercel.app/",
    image: "/images/works/ai-voicevox.png",
  },
];

/** ページ上部に重ねて表示する作品の画面（装飾なので alt は付けない） */
export const HERO_IMAGES = [
  "/images/sagamihara-fes/2026/works/escape-from-ninjakun.png",
  "/images/sagamihara-fes/2026/works/air-cursor.png",
  "/images/sagamihara-fes/2026/works/its-bow.png",
];
