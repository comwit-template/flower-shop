import { buildMetadata } from "@/lib/seo";
import Pick from "@/services/app/page/pick";

export const metadata = buildMetadata({
  title: "받는 날 고르기",
  description:
    "날짜와 색을 고르면 그날 보낼 수 있는 꽃만 보여 드려요. 카드에 쓴 글도 바로 볼 수 있어요.",
  path: "/pick",
});

export default function Page() {
  return <Pick />;
}
