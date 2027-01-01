import { AoyamaPage } from "@/features/aoyama/components/AoyamaPage";
import { AOYAMA_INITIATIVE_PATH } from "@/lib/constants";
import { getCustomMetadata } from "@/lib/metadata";

export const metadata = getCustomMetadata({
  title: "青学・青山キャンパスの技術系サークル",
  description:
    "青山学院大学公認の技術系サークル。2027年4月から青山キャンパスでも毎週集まります。コードを書く人も、企画やデザインが好きな人もいる、テクノロジーに興味がある人の自由なコミュニティです。統計データサイエンス学環や文系学部の人も、経験を問わず参加できます。",
  keywords: ["青山キャンパス", "統計データサイエンス学環", "青山学院大学", "サークル", "Digitart"],
  path: AOYAMA_INITIATIVE_PATH,
});

export default function Page() {
  return <AoyamaPage />;
}
