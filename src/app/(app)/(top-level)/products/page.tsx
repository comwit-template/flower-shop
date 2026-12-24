import { buildMetadata } from "@/lib/seo";
import Products from "@/services/app/page/products";

export const metadata = buildMetadata({
  title: "꽃",
  description:
    "튤립, 장미, 카라, 델피니움까지 줄기가 긴 꽃을 종류와 색으로 골라 보세요.",
  path: "/products",
});

export default function Page() {
  return <Products />;
}
