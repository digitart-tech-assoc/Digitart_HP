import { JOIN_DEPARTMENTS, type JoinDepartment, joinPageHref } from "@/lib/joinQuery";

/**
 * 青山強化宣言のページ（/aoyama-initiative）の文言とデータ。
 * 2027年度の青山キャンパスでの活動は計画の段階なので、決まっていないことは約束として書かない。
 * 未確定だと書くのは5月の講座（ROADMAP）にまとめる。
 */

/** 体験会・仮入会の案内を「入学前」から「4月以降」の表示に切り替える日（日本時間） */
export const APRIL_SWITCH_DATE = "2027-04-01";

/** 入学前（3月まで）か、4月以降か */
export type Phase = "before" | "after";

export function getPhase(today: string): Phase {
  return today >= APRIL_SWITCH_DATE ? "after" : "before";
}

/** 入学前（3月まで）か、4月以降かで変わる文言とリンク */
export type PhaseCopy = {
  /** ヒーローのボタン */
  cta: { main: string; href: string };
};

/**
 * 入会のボタンで選んだ所属を、入会案内のページ（/join）の `?d=` に付けて、仮入会フォームへ引き継ぐ。
 * 学環は青山の理系、その他の学部は相模原として扱う
 */
export const JOIN_DEPARTMENT_OF: Record<Door | "other", JoinDepartment> = {
  gakkan: JOIN_DEPARTMENTS.aoyamaScience,
  bunkei: JOIN_DEPARTMENTS.aoyamaHumanities,
  other: JOIN_DEPARTMENTS.other,
};

/** 4月からは体験会に来てほしいので、ヒーローのボタンの行き先を年間行事（体験会の日程）に変える */
export const PHASE_COPY: Record<Phase, PhaseCopy> = {
  before: {
    cta: { main: "仮入会する", href: joinPageHref() },
  },
  after: {
    cta: { main: "体験会の日程を見る", href: "/about/events" },
  },
};

/** 今日（YYYY-MM-DD）に合わせた文言を返す */
export function getPhaseCopy(today: string): PhaseCopy {
  return PHASE_COPY[getPhase(today)];
}

/**
 * 1年目の流れ（ROADMAP）のうち、今日がどこにあたるか。
 * index より前の項目は終わったものとして説明を畳み、index の項目に「いまここ」を付ける
 */
export function getRoadmapPosition(today: string): { index: number; label: string } {
  if (getPhase(today) === "before") return { index: 0, label: "入学前" };
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));
  const label = `${year}年${month}月`;
  // 2028年以降は、最後の「青山祭に出展」に留める
  if (year > 2027 || month >= 10) return { index: 5, label };
  if (month <= 4) return { index: 1, label };
  if (month === 5) return { index: 2, label };
  if (month <= 7) return { index: 3, label };
  return { index: 4, label };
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

/** 立ち上げメンバーの募集の、話を聞く申し込み先。オンライン相談の日程を個別に決めるため、問い合わせフォームにする */
export const FOUNDING_APPLY_URL = "https://auth.digitart.jp/contact";

/** 所属ごとの案内の先頭に書く文章。byPhase は text と rest の間に入る、入学前（3月まで）か4月からかで変わる一文 */
type DoorLead = { text: string; byPhase?: Record<Phase, string>; rest?: string };

export const DOOR_LEADS: Record<Door, DoorLead> = {
  gakkan: {
    text: "統計や機械学習で気になることは、Discordで相模原の先輩に相談できます。",
    byPhase: {
      before: "4月からは青山の定例で直接話せます。",
      after: "青山の定例活動では直接話せます。",
    },
    rest: "講義で扱った手法を実データやアプリで動かす応用会も予定しています。上の学年がいない分、学び方も集まり方も、1期生が自分たちで決められます。",
  },
  bunkei: {
    text: "何をつくるか決める人。どう見せるかを設計する人。人前で伝える人。チームには企画・デザイン・発表の担当も必要です。コードを書きたくなったら新入生講座の1行目から始められます。",
  },
};

/** 「あなたは、どちら？」の下に書く、すでに在学している人（新2年生以上）への案内 */
export const CURRENT_STUDENTS_NOTE = "新2年生以上の方は、今日からDiscordに参加できます。";

/** 所属ごとの入り口に書く Q&A。founding が true の答えの下に、立ち上げメンバーの募集への案内を付ける */
type DoorQa = {
  q: string;
  a: string;
  /** 答えの後に続ける、入学前（3月まで）か4月からかで変わる一文 */
  aByPhase?: Record<Phase, string>;
  /** 答えの下に「先輩の紹介を見る」を付ける */
  senpaiLink?: boolean;
};

export const DOOR_FAQ: Record<Door, DoorQa[]> = {
  gakkan: [
    {
      q: "上級生がいないけど、相談できる人はいる？",
      a: "統計や機械学習のことを、Discordで相模原の先輩に相談できます。",
      aByPhase: {
        before: "4月からは、青山の定例でも先輩と直接話せます。",
        after: "青山の定例でも、先輩と直接話せます。",
      },
      senpaiLink: true,
    },
    {
      q: "プログラミングはどこから始める？",
      a: "書いたことがなければ新入生講座の1行目から。もう書けるなら最初からチーム制作へ。",
    },
    {
      q: "授業の勉強とつながる？",
      a: "講義で扱った手法を実データやアプリで試す応用会を開く予定です。自分の手で確かめながら理解を深められます。",
    },
    {
      q: "1期生として、何ができる？",
      a: "先輩のいない課程で学び方や集まり方を自分たちで決められます。青山支部の立ち上げに加わることもできます。",
    },
  ],
  bunkei: [
    {
      q: "プログラミングが初めての人は？",
      a: "全く問題ないです。新入生の多くがプログラミング未経験から始めていて、いろいろな学部のメンバーがいます。",
      senpaiLink: true,
    },
    {
      q: "コードを書かない役割もある？",
      a: "あります。チームには、企画やデザイン、発表の担当もいます。コードは新入生講座でゼロから覚えられます。",
    },
    {
      q: "何がつくれるようになる？",
      a: "生成AIを使ったアプリや、自分のWebページなど。体験会や講座で、実際に手を動かして試す機会を用意します。",
    },
    {
      q: "入って、何が得られる？",
      a: "仲間と一緒に何かをつくる経験です。やりたい人は、チームでひとつの作品を最後までつくることもできます。",
    },
  ],
};

/**
 * 所属ごとの案内に載せる、先輩のひとこと。
 * どちらも本人に確認する前の仮の文面なので、provisional の間はページに表示しない。決まったら差し替え、provisional を false にする
 */
export const DOOR_VOICES: Record<Door, { quote: string; by: string; provisional: boolean }> = {
  gakkan: { quote: "（未定）", by: "相模原の先輩", provisional: true },
  bunkei: {
    quote: "学部は関係なく、最初の1作から一緒につくれます。",
    by: "くろむ（文理融合の学部）",
    provisional: true,
  },
};

/** 所属ごとの案内の「今できること」 */
export const DOOR_NOW = "いま：Discord で先輩に質問できます";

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

/** 青山での1年目の流れ */
export const ROADMAP = [
  {
    when: "12〜3月",
    tag: "入学前",
    title: "仮入会して、Discordへ",
    desc: "合格したら入学前から仮入会できます。仮入会したらすぐにDiscordで先輩に相談できます。",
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
    desc: "AIや統計を学ぶ講座を開く予定です。何を扱うかは、参加するみなさんの興味を聞きながら一緒に決めていきます。",
  },
  {
    when: "6〜7月",
    tag: "つくる",
    title: "わかば創作会",
    desc: "学環生と文系学部生がまざったチームで、作品をつくります。BBQでは相模原のメンバーとも交流します。",
  },
  {
    when: "8〜9月",
    tag: "話す",
    title: "夏季輪講・夏合宿",
    desc: "オンラインの輪講や合宿で、青山・相模原を問わず発表や交流に参加できます。",
  },
  {
    when: "11月",
    tag: "見せる",
    title: "青山祭に出展",
    desc: "青山のチームでつくった作品を、青山祭で展示します。",
  },
] as const;

/** 5月の講座で何を扱うかの案 */
export const PLAN_IDEAS = [
  "AIでアプリをつくる",
  "機械学習で法則を見つける",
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
    image: "/images/sagamihara-fes/2026/works/continuity-protocol.webp",
    action: "遊ぶ",
  },
  {
    title: "AirCursor",
    kind: "Webアプリ",
    creator: "りつき",
    desc: "Webカメラで手の動きを認識し、触れずにWebを操作できるアプリケーション。",
    url: "https://ritsuki-i.github.io/AirCursor/",
    image: "/images/sagamihara-fes/2026/works/air-cursor.webp",
    action: "開く",
  },
] as const;

/** 団体を設立した年 */
const FOUNDED_YEAR = 2019;

/** 設立からの経過年数（2026年は7。「○年目」ではない）。today は YYYY-MM-DD */
export function getYearsSinceFounded(today: string): number {
  return Number(today.slice(0, 4)) - FOUNDED_YEAR;
}

/** 現在のメンバー数。実績の見出しと数字の両方に使う */
export const MEMBER_COUNT = "105";

/**
 * 相模原での実績。features/stats/data.ts と同じ値を書いているので、あちらを直したらここも直す。
 * value がない「歴史」は、設立からの年数（getYearsSinceFounded）を表示する
 */
export const TRACK_RECORD = [
  { value: MEMBER_COUNT, unit: "名", label: "メンバー", note: "2026年5月時点", icon: "members" },
  { value: "54", unit: "回", label: "対面で集まった回数", note: "2025年度", icon: "meetings" },
  {
    value: "4.1",
    unit: "万件",
    label: "Discordでのやりとり",
    note: "2025年度・キャンパスをこえて",
    icon: "discord",
  },
  {
    unit: "年",
    label: "相模原での歴史",
    note: "2019年、5人の勉強会から",
    icon: "history",
  },
] as const;

export const ALUMNI_NOTE =
  "卒業生は、IT企業・インターネットインフラ企業・コンサルティングファームなどへ。";

export type Senpai = {
  name: string;
  role: string;
  faculty: string;
  /** 得意なこと。本人に確認できるまでは書かず、行ごと表示しない */
  skill?: string;
  /** 作品。まだないときは「—」を表示する */
  work?: { title: string; href: string };
  /** 本人から寄稿してもらった一言。まだのときは NOT_CONTRIBUTED */
  quote: string;
  /** カードと紹介の色。先輩ごとに変えて、どのカードの紹介かを見分けやすくする */
  tone: "green" | "teal" | "bunkei";
};

/** 先輩の一言を、まだ寄稿してもらっていないときの仮の文言（PR が draft の間の仮置き） */
export const NOT_CONTRIBUTED = "未寄稿";

/**
 * 青山の定例で講座を担当する先輩。氏名は出さず、サイトで公開しているハンドルネームだけを書く。
 */
export const SENPAI: Senpai[] = [
  {
    name: "くろむ",
    role: "青山の定例で講座を担当",
    faculty: "社会情報学部",
    skill: "Webアプリ開発・サーバー構築",
    work: { title: "hit & blow", href: "/about/works" },
    tone: "green",
    quote:
      "「これ作ってみたい」を形にするのが好きで、Webアプリ開発やサーバー構築などをやっています。自分で色々試しながら、気づいたことや面白かったことを気軽に共有し合えるのがDigitartの魅力です。青山キャンパスで会えるのを楽しみにしています！",
  },
  {
    name: "みぎ",
    role: "青山の定例で講座を担当",
    faculty: "理工学部",
    skill: "Web制作・デザイン",
    work: { title: "AGU Drink Finder", href: "/about/works" },
    tone: "teal",
    quote: NOT_CONTRIBUTED,
  },
  {
    name: "Raito",
    role: "青山キャンパスの先輩",
    faculty: "青山キャンパス・文系学部",
    skill: "機械学習",
    tone: "bunkei",
    quote:
      "入学当初はほとんど知識がない状態でした。ですが先輩方と一緒にPythonと機械学習の基礎を勉強し、今は大会に出す作品の制作をしています！趣味や興味が似ているのでみんなともすぐに打ち解けられました！せっかくの大学生生活、一緒に面白いものを作りましょう！",
  },
];

/** 立ち上げメンバーになると、できること */
export const FOUNDING_PROMISES = [
  "何をやるかを自分たちで決める",
  "組織を立ち上げた経験になる",
  "相模原の先輩が伴走します",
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
