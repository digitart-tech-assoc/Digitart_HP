import { WorksPage } from "@/features/works/components/WorksPage";
import { getCustomMetadata } from "@/lib/metadata";

export const metadata = getCustomMetadata({
  title: "Works",
  description: "Digitartのメンバーがつくった作品一覧。",
  path: "/about/works",
});

export default function Page() {
  return <WorksPage />;
}
