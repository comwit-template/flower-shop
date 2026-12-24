"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  formatMoney,
  planOf,
  type ProductView,
  type SkuView,
} from "@/lib/commerce";
import { useNow } from "@/lib/clock";
import {
  dateLabel,
  dateProblem,
  monthsLabel,
  orderByLabel,
  planDates,
  problemLabel,
  shortDate,
  type DeliveryRules,
} from "@/lib/delivery";
import { buyableSku, usableDate } from "@/lib/flowers";
import { setGift, useGift } from "@/lib/gift";
import { useCart } from "@/services/app/state/cart";
import { useCatalog } from "@/services/app/state/catalog";
import { useUser } from "@/services/app/state/user";
import { DateField } from "./date-field";
import { Stepper } from "./stepper";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";

const swatchColor = (product: ProductView, sku: SkuView) =>
  product.detail.swatches.find(
    ({ value, color }) =>
      color && sku.options.some((option) => option.value === value),
  )?.color;

/** 옵션, 받는 날, 수량을 고르고 담는다. `bar` 면 화면 아래에 붙는 구매 바와 시트로 나온다. */
export function Purchase({
  product,
  bar,
  onSelect,
}: {
  product: ProductView;
  bar?: boolean;
  onSelect?(sku: SkuView): void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [skuId, setSkuId] = useState(() => buyableSku(product)?.id ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  const rules = useCatalog((s) => s.home.suspend()).data?.delivery;
  const now = useNow();
  const gift = useGift();

  const sku = product.skus.find((item) => item.id === skuId);
  const inStock = Boolean(buyableSku(product));
  const date = rules ? usableDate(rules, now, gift.date, product.detail) : null;
  const canBuy = inStock && Boolean(date);
  const blocked =
    !sku ||
    !date ||
    !sku.active ||
    cart.busy ||
    quantity > Math.min(99, sku.available);
  async function submit(buy: boolean) {
    if (!sku || !date || blocked) return;
    if (await cart.actions.add(sku.id, quantity)) {
      setGift({ date });
      setAdded(true);
      setOpen(false);
      if (buy) router.push("/cart");
    }
  }
  const season = monthsLabel(product.detail.months);
  const stopped = !inStock
    ? "품절"
    : season
      ? `${season}에 다시 나와요`
      : "지금은 보낼 수 없어요";
  const addedNote = added && (
    <p role="status" className="ls-added">
      장바구니에 담았어요. <Link href="/cart">장바구니 보기</Link>
    </p>
  );
  const options = (
    <div className="shop-options">
      <fieldset disabled={cart.busy}>
        <legend>{product.skus[0]?.options[0]?.name ?? "상품 옵션"}</legend>
        <div className="ls-sizes">
          {product.skus.map((item) => {
            const soldOut = !item.active || item.available < 1;
            const color = swatchColor(product, item);
            return (
              <Button
                key={item.id}
                variant="plain"
                size="none"
                aria-pressed={skuId === item.id}
                disabled={soldOut}
                onClick={() => {
                  setSkuId(item.id);
                  setQuantity(1);
                  setAdded(false);
                  onSelect?.(item);
                }}
              >
                <span>
                  {color && (
                    <i aria-hidden="true" style={{ background: color }} />
                  )}
                  {item.optionLabel || item.code}
                </span>
                <span>{soldOut ? "품절" : item.priceLabel}</span>
              </Button>
            );
          })}
        </div>
      </fieldset>
      {rules && date && (
        <Arrival
          product={product}
          sku={sku}
          rules={rules}
          date={date}
          asked={gift.date}
          now={now}
        />
      )}
      {product.detail.caution && (
        <p className="ls-caution">{product.detail.caution}</p>
      )}
      {canBuy && (
        <div className="ls-sum">
          <Stepper
            label={product.name}
            count={quantity}
            max={sku?.available ?? 1}
            disabled={!sku || cart.busy}
            onChange={setQuantity}
          />
          <strong>{formatMoney((sku?.price ?? 0) * quantity)}</strong>
        </div>
      )}
      {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
      {!canBuy ? (
        <Button size="lg" disabled>
          {stopped}
        </Button>
      ) : !me ? (
        <Button size="lg" asChild>
          <Link href="/login">로그인하고 구매하기</Link>
        </Button>
      ) : (
        <div className="shop-purchase-actions">
          <Button
            size="lg"
            variant="outline"
            disabled={blocked}
            onClick={() => void submit(false)}
          >
            장바구니
          </Button>
          <Button
            size="lg"
            disabled={blocked}
            onClick={() => void submit(true)}
          >
            구매하기
          </Button>
        </div>
      )}
      {!bar && addedNote}
    </div>
  );
  return bar ? (
    <>
      {addedNote}
      <div className="shop-buy-bar">
        <span>
          {sku?.priceLabel ?? product.priceLabel}
          {date && <small>{shortDate(date)}에 받아요</small>}
        </span>
        <Button size="lg" disabled={!canBuy} onClick={() => setOpen(true)}>
          {canBuy ? "구매하기" : stopped}
        </Button>
      </div>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent aria-describedby={undefined}>
          <BottomSheetHeader>
            <BottomSheetTitle>{product.name}</BottomSheetTitle>
          </BottomSheetHeader>
          <div className="min-h-0 overflow-y-auto px-5 pb-6">{options}</div>
        </BottomSheetContent>
      </BottomSheet>
    </>
  ) : (
    options
  );
}

/** 이 꽃을 받는 날. 앞서 고른 날에 못 보내는 꽃이면 이유와 함께 가장 빠른 날을 보여 준다. */
function Arrival({
  product: { detail },
  sku,
  rules,
  date,
  asked,
  now,
}: {
  product: ProductView;
  sku: SkuView | undefined;
  rules: DeliveryRules;
  date: string;
  asked: string;
  now: number;
}) {
  const plan = sku && planOf(detail, sku.options);
  const problem = asked ? dateProblem(rules, asked, now, detail) : null;
  return (
    <div className="ls-arrival">
      <span>{plan ? "첫 번째 받는 날" : "받는 날"}</span>
      <DateField
        rules={rules}
        date={date}
        check={(day) => dateProblem(rules, day, now, detail)}
        onChange={(day) => setGift({ date: day })}
      />
      <p>
        {problem && problem !== "past"
          ? `${dateLabel(asked)}: ${problemLabel(problem, rules, detail)}. 가장 빠른 날로 골랐어요.`
          : orderByLabel(rules, date, detail.leadDays)}
        {rules.area && (
          <>
            <br />
            배송 · {rules.area}
          </>
        )}
      </p>
      {plan && (
        <ol aria-label="보내는 날">
          {planDates(rules, date, plan).map((day) => (
            <li key={day}>{shortDate(day)}</li>
          ))}
        </ol>
      )}
    </div>
  );
}
