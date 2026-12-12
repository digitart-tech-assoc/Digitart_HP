type Period = {
  /** 第何期か */
  period: number;
  /** 期が始まる年（期は年度の途中から翌年度にまたがるため「2019–2020」のように表示する） */
  year: number;
  title: string;
  desc: string;
  image: string;
  imageAlt: string;
  /** ロゴなど、切り抜かずに全体を見せたい画像のときは contain にする */
  imageFit?: "cover" | "contain";
};

/** 団体の歩み（期ごとの出来事）。古い順に並べる */
export const TIMELINE: Period[] = [
  {
    period: 1,
    year: 2019,
    title: "設立",
    desc: "有志の学生が「PiedPiper青山テック愛好会」を設立。5名のプログラミング勉強会から始まりました。",
    image: "/images/history/period-1.webp",
    imageAlt: "第1期の様子",
  },
  {
    period: 2,
    year: 2020,
    title: "初の公式HP開設と、オンライン化の挑戦",
    desc: "コロナ禍での活動制限を乗り越え、初の公式HPを立ち上げ(閉鎖済み)。noteでの新入生向け発信など、オンラインの基盤を整えました。",
    image: "/images/history/period-2.webp",
    imageAlt: "第2期の勉強会の様子",
  },
  {
    period: 3,
    year: 2021,
    title: "部員30名へ。自由な開発スタイルの確立",
    desc: "「言語の縛りなし・未経験歓迎」の文化が定着し、外部メディアにも掲載。講座や進捗発表を軸に、30名規模へと成長しました。",
    image: "/images/history/period-3.webp",
    imageAlt: "第3期の様子",
  },
  {
    period: 4,
    year: 2022,
    title: "Discord活用と、外部への広がり",
    desc: "曜日を問わず交流ができるDiscord中心の体制を確立。外部コミュニティへの加盟も進み、活動の幅が一気に広がりました。",
    image: "/images/history/period-4.webp",
    imageAlt: "第4期の様子",
  },
  {
    period: 5,
    year: 2023,
    title: "企業とのコラボを開始",
    desc: "プログラミング学習サービスの企業と連携してハッカソンを開催。開発経験を積む機会が大きく広がりました。",
    image: "/images/history/period-5.webp",
    imageAlt: "第5期の様子",
  },
  {
    period: 6,
    year: 2024,
    title: "行事とプロジェクトが活発に",
    desc: "初めての夏合宿、規模を広げたBBQ、夏休みの講座などを開催。プロジェクト数も過去最多になりました。",
    image: "/images/history/period-6.webp",
    imageAlt: "第6期の様子",
  },
  {
    period: 7,
    year: 2025,
    title: "「Digitart」に改称",
    desc: "「Digitart テクノロジー愛好会」に名前を変え、テクノロジーとクリエイティビティを掛け合わせた活動を続けています。",
    image: "/images/history/period-7.webp",
    imageAlt: "Digitart テクノロジー愛好会のロゴ",
    imageFit: "contain",
  },
];

/** いまの期（歩みの最後の期の次）。ページの末尾に「第8期は、ここから。」として表示する */
export const CURRENT_PERIOD = {
  period: TIMELINE[TIMELINE.length - 1].period + 1,
  year: TIMELINE[TIMELINE.length - 1].year + 1,
};

/**
 * 設立時と現在のメンバー数。
 * 活動データ（features/stats/data.ts）と同じ値にする
 */
export const MEMBER_COUNT = {
  founded: 5,
  current: 105,
  currentAsOf: "2026年5月",
};

/** 「第1期　2019–2020」の形式の表記 */
export function periodLabel({ period, year }: { period: number; year: number }): string {
  return `第${period}期　${year}–${year + 1}`;
}
