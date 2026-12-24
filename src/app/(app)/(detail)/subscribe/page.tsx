import { DetailScreen } from "@/lib/components/ui/app-screen";
import { buildMetadata } from "@/lib/seo";
import Subscribe from "@/services/app/page/subscribe";

export const metadata = buildMetadata({
  title: "꽃 정기구독",
  description:
    "매주 또는 2주마다 계절 꽃을 보내요. 한 번 결제하면 고른 횟수만 보내고 끝나요.",
  path: "/subscribe",
});

export default function Page() {
  return (
    <DetailScreen fallback="/" title="정기구독">
      <Subscribe />
    </DetailScreen>
  );
}
