"use client";
import Link from "next/link";
import { formatMoney, type CartView } from "@/lib/commerce";
import { cardIsEmpty, dateLabel } from "@/lib/delivery";
import type { useGiftCheck } from "@/services/app/_components/use-gift-check";

/** 주문서의 상품과 배송비. 실제 주문서와 견본 주문서가 함께 쓴다. */
export function OrderLines({
  items,
  shippingFee,
}: Pick<CartView, "items" | "shippingFee">) {
  return (
    <>
      {items.map((line) => (
        <div
          key={line.skuId}
          className="flex items-center justify-between gap-4 border-t border-border pt-4"
        >
          {line.image && (
            <span className="ls-thumb">
              <img
                src={line.image.thumb ?? line.image.url}
                width={line.image.width}
                height={line.image.height}
                alt=""
              />
            </span>
          )}
          <span className="flex-1">
            {line.name}
            <small className="block text-muted-foreground">
              {line.optionLabel} × {line.quantity}
            </small>
          </span>
          <b>{formatMoney(line.unitPrice * line.quantity)}</b>
        </div>
      ))}
      <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
        배송비<b>{shippingFee ? formatMoney(shippingFee) : "무료"}</b>
      </div>
    </>
  );
}

/** 받는 날과 카드. 고치는 곳은 장바구니다. */
export function OrderGift({
  gift: { date, card, problem, rules },
}: {
  gift: ReturnType<typeof useGiftCheck>;
}) {
  return (
    <div className="ls-order-gift">
      <dl>
        <div>
          <dt>받는 날</dt>
          <dd>{date ? dateLabel(date) : "고르지 않았어요"}</dd>
        </div>
        <div>
          <dt>카드</dt>
          <dd>
            {cardIsEmpty(card)
              ? "카드 없이 보내요"
              : [card.to, card.text, card.from].filter(Boolean).join("\n")}
          </dd>
        </div>
      </dl>
      {rules && problem && (
        <p role="alert" className="ls-problem">
          {problem}
        </p>
      )}
      <Link href="/cart">받는 날과 카드 바꾸기</Link>
    </div>
  );
}
