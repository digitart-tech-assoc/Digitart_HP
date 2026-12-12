/**
 * 青山強化宣言のページ（/aoyama-initiative）の文言とデータ。
 * 2027年度の青山キャンパスでの活動は計画の段階なので、日程・内容は「予定」として書き、決まったらここを直す。
 */

/** 体験会・仮入会の案内を「入学前」から「4月以降」の文言に切り替える日（日本時間） */
export const APRIL_SWITCH_DATE = "2027-04-01";

/** 入学前（3月まで）か、4月以降かで変わる文言 */
export type JoinCopy = {
  /** ボタンの上の小さな補足 */
  ctaSub: string;
  /** ボタンの文言 */
  ctaMain: string;
  /** 最後の入会案内のセクションの見出し */
  joinTitle: string;
};

/**
 * 今日（YYYY-MM-DD）に合わせた入会の文言を返す。
 * ページは静的に生成されるため、ビルドした日で判定する（4月以降の最初の main へのマージによる再ビルドから切り替わる）
 */
export function getJoinCopy(today: string): JoinCopy {
  if (today >= APRIL_SWITCH_DATE) {
    return {
      ctaSub: "体験会の日程は Discord でお知らせ",
      ctaMain: "Discord に参加して、体験会へ",
      joinTitle: "Discord に参加して、体験会へ。",
    };
  }
  return {
    ctaSub: "仮入会・合格後からOK",
    ctaMain: "入学前から Discord に参加する",
    joinTitle: "入学前から、Discord に参加する。",
  };
}

/** 入り口を分ける所属。URL の ?door= と #for-<所属> に使う */
export const DOORS = ["gakkan", "bunkei"] as const;
export type Door = (typeof DOORS)[number];

/**
 * URL の ?door= と #for-<所属> から、最初に開く所属を決める。
 * どちらもないとき・知らない値のときは undefined（呼び出し側で既定の所属を使う）
 */
export function parseDoor(search: string, hash: string): Door | undefined {
  const fromHash = hash.match(/^#for-(\w+)$/)?.[1];
  const fromQuery = new URLSearchParams(search).get("door");
  return DOORS.find((door) => door === fromHash) ?? DOORS.find((door) => door === fromQuery);
}

/** 入会のリンク。どこから来たかと所属を、入会案内のページへのアクセスから区別できるよう、クエリに付ける */
export function joinHref(from: string, aff?: Door | "other"): string {
  const params = new URLSearchParams();
  if (aff) params.set("aff", aff);
  params.set("from", from);
  return `/join?${params.toString()}`;
}

/** 立ち上げメンバーへの応募先。カジュアル面談の日程を相談するため、問い合わせフォームにする */
export const FOUNDING_APPLY_URL = "https://auth.digitart.jp/contact";

/** 学環の人に向けた、統計・機械学習の記事（content/news のコラム） */
export const GAKKAN_ARTICLES = [
  {
    href: "/news/2026-12-02-tabpfn-4",
    title: "TabPFN-4 を試したコラム",
    desc: "表形式データの機械学習モデルを、先輩が実際に動かして検証しました。",
  },
  {
    href: "/news/2026-12-01-llm-dice",
    title: "Gemini の乱数を検証したコラム",
    desc: "生成AIが出す「1〜100のランダムな数」がどれだけ偏るかを、統計で確かめました。",
  },
] as const;

/** 文系学部の人に向けた Q&A */
export const BUNKEI_FAQ = [
  {
    q: "理系じゃないけど、大丈夫？",
    a: "いろいろな学部のメンバーがいます。相模原でも、新入生の多くがプログラミング未経験から始めています。",
  },
  {
    q: "コードを書かない役割もある？",
    a: "あります。デザイン・企画・広報も、プロダクトづくりの大事な役割です。",
  },
  {
    q: "何がつくれるようになる？",
    a: "生成AIを使ったアプリや、自分のWebページなど。1回でひとつ持ち帰れる体験会を準備しています。",
  },
  {
    q: "就活の役に立つ？",
    a: "仲間とひとつのものをつくりきった経験は、面接で話せる具体的なエピソードになります。",
  },
  {
    q: "ほかのサークルと掛け持ちできる？",
    a: "できます。入会費1,000円のみで、年会費はかかりません。",
  },
] as const;

/** 青山の定例の概要。相模原の活動日は lib/faq.ts・features/events/data.ts と同じ値を書いているので、あちらを直したらここも直す */
export const WEEKLY_FACTS = [
  { label: "いつ", value: "週1回・放課後", note: "曜日は時間割を見て決めます" },
  { label: "どこで", value: "青山キャンパスの教室", note: "放課後の教室を使います" },
  {
    label: "相模原では",
    value: "毎週 月・木 18:30〜",
    note: "相模原キャンパスF棟・Discordはいつでも",
  },
  { label: "費用", value: "入会費1,000円のみ", note: "年会費なし・掛け持ちOK" },
] as const;

/** 青山での1年目の流れ（すべて予定） */
export const ROADMAP = [
  {
    when: "12〜3月",
    tag: "入学前",
    title: "仮入会して、Discordへ",
    desc: "合格したら、入学前から仮入会できます。2〜3月には、合格者向けのオンラインPython入門・質問会を予定しています。",
  },
  {
    when: "4月",
    tag: "新歓",
    title: "体験会と、青山の定例がスタート",
    desc: "体験会を4〜6回開く予定です。放課後の教室で、週1回の定例も始めます。",
  },
  {
    when: "5月",
    tag: "学ぶ",
    title: "青山版の新入生講座",
    desc: "統計・Pythonの授業とつながる内容で開く予定です。",
  },
  {
    when: "6〜7月",
    tag: "つくる",
    title: "わかば創作会",
    desc: "学環生と文系学部生がまざったチームで、作品をつくります。6月のBBQでは相模原のメンバーとも交流します。",
  },
  {
    when: "8〜9月",
    tag: "話す",
    title: "夏季輪講・夏合宿",
    desc: "オンラインの輪講で、青山の新入生も発表します。",
  },
  {
    when: "11月",
    tag: "見せる",
    title: "青山祭に出展",
    desc: "青山のチームでつくった作品を、青山祭で展示します。",
  },
] as const;

/** 5月以降の企画案 */
export const PLAN_IDEAS = [
  "AIでアプリをつくる",
  "機械学習で分類をする",
  "JS・Web開発講習（相模原で実施中）",
] as const;

/**
 * 紹介する作品。features/works/data.ts と同じ内容を書いている（機能をまたいで import できないため）。
 * 作品一覧の内容を直したら、ここも直す
 */
export const FEATURED_WORKS = [
  {
    title: "CONTINUITY PROTOCOL（体験版）",
    kind: "ゲーム",
    creator: "SHIPPU",
    desc: "移動基地を守りながら、拠点を広げて生き延びるゲーム。",
    url: "https://unityroom.com/games/continuity_protocol_demo",
    image: "/images/sagamihara-fes/2026/works/continuity-protocol.png",
    action: "遊ぶ",
  },
  {
    title: "AirCursor",
    kind: "Webアプリ",
    creator: "りつき",
    desc: "Webカメラで手の動きを認識し、触れずにWebを操作できるアプリケーション。",
    url: "https://ritsuki-i.github.io/AirCursor/",
    image: "/images/sagamihara-fes/2026/works/air-cursor.png",
    action: "開く",
  },
] as const;

/** 相模原での実績。features/stats/data.ts と同じ値を書いているので、あちらを直したらここも直す */
export const TRACK_RECORD = [
  { value: "105", unit: "名", label: "メンバー", note: "2026年5月時点" },
  { value: "54", unit: "回", label: "対面で集まった回数", note: "2025年度" },
  {
    value: "4.1",
    unit: "万件",
    label: "Discordでのやりとり",
    note: "2025年度・キャンパスをこえて",
  },
  { value: "7", unit: "年", label: "相模原での歴史", note: "2019年、5人の勉強会から" },
] as const;

export type Senpai = {
  name: string;
  role: string;
  faculty: string;
  skill: string;
  work: { title: string; href: string };
  /** 本人から寄稿してもらった一言。まだのときは出さない */
  quote?: string;
};

/** 青山の定例で講座を担当する先輩。氏名は出さず、サイトで公開しているハンドルネームだけを書く */
export const SENPAI: Senpai[] = [
  {
    name: "くろむ",
    role: "青山の定例で講座を担当",
    faculty: "文理融合の学部",
    skill: "Webアプリ開発・サーバー構築",
    work: { title: "hit & blow", href: "/about/works" },
    quote:
      "純粋な理系ではない学部から、技術の世界に入りました。学部や経験を問わず、ゼロから作品をつくれる場所です。一緒に面白いものをつくりましょう。",
  },
  {
    name: "みぎ",
    role: "青山の定例で講座を担当",
    faculty: "理系学部",
    skill: "Web制作・デザイン",
    work: { title: "AGU Drink Finder", href: "/about/works" },
  },
];

export const TRUST_BADGES = [
  "青山学院大学 公認学生団体",
  "会則を公開しています",
  "メンバー105名・対面54回（2025年度）",
] as const;

/** 立ち上げメンバーに「お願いしたいこと」と「得られること」 */
export const FOUNDING_ASKS = [
  "週1回の定例に来る",
  "役割を1つ持つ（司会・教室申請・SNS・講座の補助・会計の補助など）",
  "11月から、青山支部の運営を担う",
  "自分も手を動かして、つくる",
] as const;

export const FOUNDING_GAINS = [
  "新しい組織を、ゼロから立ち上げる経験",
  "企画や予算を、自分たちで決める裁量",
  "幹部会への参加",
] as const;

export const FOUNDING_SCHEDULE = [
  { when: "2〜3月", what: "募集開始・入学前のオンライン企画" },
  { when: "4月", what: "応募受付・カジュアル面談" },
  { when: "5月末", what: "立ち上げメンバー5〜6名が決定" },
  { when: "11月", what: "青山支部の役職へ" },
] as const;

/** 最後の入会案内で選ぶ所属 */
export const JOIN_AFFILIATIONS = [
  { aff: "gakkan", label: "統計データサイエンス学環" },
  { aff: "bunkei", label: "青山の文系学部" },
  { aff: "other", label: "その他の学部" },
] as const;

export const RELATED_LINKS = [
  { href: "/join", label: "入会案内・よくある質問" },
  { href: "/about/events", label: "年間行事" },
  { href: "/about/works", label: "作品紹介" },
  { href: "/bylaws", label: "会則" },
] as const;
