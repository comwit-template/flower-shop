"use client";
import type { CartView } from "@/lib/commerce";
import { useNow } from "@/lib/clock";
import {
  cardIsEmpty,
  cardProblem,
  giftProblem,
  type DateProblem,
  type GiftInput,
} from "@/lib/delivery";
import { sharedProblem } from "@/lib/flowers";
import { useGift } from "@/lib/gift";
import { useCatalog } from "@/services/app/state/catalog";

/** 담은 꽃을 고른 날에 모두 보낼 수 있는지, 카드 글이 규칙에 맞는지. 장바구니와 주문서가 함께 쓴다. */
export function useGiftCheck(items: CartView["items"]) {
  const rules = useCatalog((s) => s.home.load()).data?.delivery;
  const now = useNow();
  const { date, card } = useGift();
  const flowers = items.map(({ name, detail }) => ({ name, ...detail }));
  const problem = !date
    ? "받는 날을 골라 주세요."
    : ((rules && giftProblem(rules, date, now, flowers)) ?? cardProblem(card));
  const input: GiftInput = { date, card: cardIsEmpty(card) ? null : card };
  return {
    rules,
    date: date || null,
    card,
    problem,
    input,
    ready: Boolean(rules) && !problem,
    check: (day: string): DateProblem | null =>
      rules ? sharedProblem(rules, day, now, flowers) : "closed",
  };
}
