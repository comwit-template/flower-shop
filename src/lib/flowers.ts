import {
  dateProblem,
  firstDate,
  type DateProblem,
  type DeliveryRules,
  type FlowerDays,
} from "@/lib/delivery";
import type { ProductView, SkuView } from "@/lib/commerce";

/** 받는 날로 거를 때 쓰는 전체 상품. 홈, 받는 날, 정기구독이 같은 캐시를 쓴다. */
export const ALL_PRODUCTS = {
  filter: { search: "", status: "" },
  pageable: { page: 1, limit: 100 },
};

/** 가장 싼 것부터, 지금 살 수 있는 것을 고른다. */
export const buyableSku = (product: ProductView): SkuView | undefined =>
  product.skus.find((sku) => sku.active && sku.available > 0);

export const isPlan = (product: ProductView) => product.detail.plans.length > 0;

/** 이 날 받을 수 있는 꽃과, 받을 수 없는 꽃과 그 이유. 정기구독은 따로 판다. */
export function sortByDate(
  products: ProductView[],
  rules: DeliveryRules,
  date: string,
  now: number,
  color = "",
) {
  const open: ProductView[] = [];
  const shut: { product: ProductView; problem: DateProblem | "sold" }[] = [];
  for (const product of products) {
    if (isPlan(product)) continue;
    if (color && !product.detail.colors.includes(color)) continue;
    const problem = buyableSku(product)
      ? dateProblem(rules, date, now, product.detail)
      : "sold";
    if (problem) shut.push({ product, problem });
    else open.push(product);
  }
  return { open, shut };
}

/** 여러 꽃을 같은 날 보낼 때 처음 걸리는 이유. */
export function sharedProblem(
  rules: DeliveryRules,
  date: string,
  now: number,
  flowers: FlowerDays[],
): DateProblem | null {
  for (const flower of flowers.length ? flowers : [undefined]) {
    const problem = dateProblem(rules, date, now, flower);
    if (problem) return problem;
  }
  return null;
}

/** 손님이 고른 날이 아직 괜찮으면 그 날, 아니면 가장 빠른 날. */
export const usableDate = (
  rules: DeliveryRules,
  now: number,
  picked: string,
  flower?: FlowerDays,
) =>
  picked && !dateProblem(rules, picked, now, flower)
    ? picked
    : firstDate(rules, now, flower);
