import { AoyamaPage } from "@/features/aoyama/components/AoyamaPage";
import { AOYAMA_INITIATIVE_PATH, AOYAMA_INITIATIVE_TITLE } from "@/lib/constants";
import { getCustomMetadata } from "@/lib/metadata";

export const metadata = getCustomMetadata({
  title: AOYAMA_INITIATIVE_TITLE,
  description:
    "2027年春、Digitart テクノロジー愛好会は青山キャンパスでも活動を始めます。統計データサイエンス学環の人にも、文系学部の人にも。青山での1年目の予定と、入学前からの仮入会の案内。",
  keywords: ["青山キャンパス", "統計データサイエンス学環", "青山学院大学", "サークル", "Digitart"],
  path: AOYAMA_INITIATIVE_PATH,
});

export default function Page() {
  return <AoyamaPage />;
}
