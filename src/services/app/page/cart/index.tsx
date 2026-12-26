"use client";
import Link from "next/link";
import { X } from "lucide-react";
import { formatMoney } from "@/lib/commerce";
import { useHydrated } from "@/lib/use-hydrated";
import { setGift } from "@/lib/gift";
import { CardWriter } from "@/services/app/_components/card-writer";
import { DateField } from "@/services/app/_components/date-field";
import { useGiftCheck } from "@/services/app/_components/use-gift-check";
import { useCatalog } from "@/services/app/state/catalog";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";
import { Stepper } from "@/services/app/_components/stepper";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";

export default function Cart() {
  const me = useUser((s) => s.me.data);
  return (
    <AppScreen>
      <main className="shop-section ls-narrow">
        <h1 className="shop-page-title">장바구니</h1>
        {me ? (
          <CartItems userId={me.id} />
        ) : (
          <div className="shop-empty">
            <p>로그인 후 장바구니를 확인할 수 있습니다.</p>
            <Button size="lg" asChild>
              <Link href="/login">로그인</Link>
            </Button>
          </div>
        )}
      </main>
    </AppScreen>
  );
}

function CartItems({ userId }: { userId: string }) {
  const state = useCart((s) => ({
    cart: s.cart.load(userId),
    error: s.error,
    busy: s.isSaving,
    actions: s.actions,
  }));
  const { card } = useCatalog((s) => s.home.load()).data ?? {};
  const hydrated = useHydrated();
  const cart = state.cart.data;
  const gift = useGiftCheck(cart?.items ?? []);
  if (state.cart.isError)
    return (
      <Alert tone="destructive">
        장바구니를 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!cart || !hydrated) return <p role="status">장바구니를 불러오는 중…</p>;
  if (cart.items.length === 0)
    return (
      <div className="shop-empty">
        <p>장바구니가 비어 있습니다.</p>
        <div>
          <Button size="lg" asChild>
            <Link href="/pick">받는 날 고르기</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/products">꽃 둘러보기</Link>
          </Button>
        </div>
      </div>
    );
  return (
    <div className="ls-cart">
      <div>
        {state.error && <Alert tone="destructive">{state.error}</Alert>}
        <ul className="shop-cart-list">
          {cart.items.map((item) => (
            <li key={item.skuId}>
              <Link href={`/products/${item.productId}`} className="ls-thumb">
                {item.image && (
                  <img
                    src={item.image.thumb ?? item.image.url}
                    width={item.image.width}
                    height={item.image.height}
                    alt=""
                  />
                )}
              </Link>
              <div>
                <h2>
                  <Link href={`/products/${item.productId}`}>{item.name}</Link>
                </h2>
                <p>{item.optionLabel}</p>
                {item.detail.caution && (
                  <p className="ls-caution">{item.detail.caution}</p>
                )}
                {!item.purchasable && (
                  <p className="text-destructive">품절 또는 구매 불가</p>
                )}
                <Stepper
                  label={item.name}
                  count={item.quantity}
                  max={item.available}
                  disabled={state.busy}
                  onChange={(quantity) =>
                    void state.actions.setQuantity(item.skuId, quantity)
                  }
                />
              </div>
              <strong>{formatMoney(item.unitPrice * item.quantity)}</strong>
              <Button
                variant="plain"
                size="none"
                aria-label={`${item.name} 빼기`}
                disabled={state.busy}
                onClick={() => void state.actions.setQuantity(item.skuId, 0)}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
        <section className="ls-cart-card">
          <h2>카드</h2>
          <CardWriter photo={card} />
        </section>
      </div>
      <div className="shop-cart-total">
        <div className="ls-arrival">
          <span>받는 날</span>
          {gift.rules && (
            <DateField
              rules={gift.rules}
              date={gift.date}
              check={gift.check}
              onChange={(date) => setGift({ date })}
            />
          )}
          <p>
            {cart.items.some((item) => item.detail.plans.length > 0)
              ? "구독 꽃은 이날 처음 받고, 이후에는 선택한 주기에 맞춰 받습니다."
              : "한 주문에 담은 꽃은 모두 같은 날 받습니다."}
          </p>
        </div>
        <dl>
          <div>
            <dt>상품 금액</dt>
            <dd>{formatMoney(cart.subtotal)}</dd>
          </div>
          <div>
            <dt>배송비</dt>
            <dd>{cart.shippingFee ? formatMoney(cart.shippingFee) : "무료"}</dd>
          </div>
          <div>
            <dt>총 주문 금액</dt>
            <dd>{cart.totalLabel}</dd>
          </div>
        </dl>
        {gift.rules && gift.problem && (
          <p role="alert" className="ls-problem">
            {gift.problem}
          </p>
        )}
        {state.busy ||
        !gift.ready ||
        cart.items.some((item) => !item.purchasable) ? (
          <Button size="lg" disabled>
            주문서 보기
          </Button>
        ) : (
          <Button size="lg" asChild>
            <Link href="/checkout">주문서 보기</Link>
          </Button>
        )}
      </div>
    </div>
  );
}
