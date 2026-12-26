"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useHydrated } from "@/lib/use-hydrated";
import { useCart } from "@/services/app/state/cart";
import { useCheckout } from "@/services/app/state/checkout";
import { useUser } from "@/services/app/state/user";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import { emptyCard } from "@/lib/delivery";
import { setGift } from "@/lib/gift";
import { useGiftCheck } from "@/services/app/_components/use-gift-check";
import { OrderGift, OrderLines } from "./order-lines";

/** 견본 상점의 주문서. 배송지와 결제를 묻지 않고 이 브라우저에만 주문을 남긴다. */
export function SampleCheckout() {
  const router = useRouter();
  const shopper = useUser((s) => s.me.data);
  const { cart, cartActions } = useCart((s) => ({
    cart: shopper ? s.cart.load(shopper.id) : s.cart,
    cartActions: s.actions,
  }));
  const { actions, pending, error } = useCheckout((s) => ({
    actions: s.actions,
    pending: s.isSaving,
    error: s.error,
  }));
  const hydrated = useHydrated();
  const gift = useGiftCheck(cart.data?.items ?? []);
  if (!cart.data || !hydrated) return null;
  if (!cart.data.items.length)
    return (
      <div className="mx-auto max-w-xl space-y-5 px-5 py-12 break-keep">
        <Link href="/cart">장바구니로 돌아가기</Link>
      </div>
    );
  return (
    <section className="mx-auto max-w-xl space-y-5 px-5 py-12 break-keep">
      <h1 className="shop-page-title">주문서</h1>
      <OrderLines items={cart.data.items} shippingFee={cart.data.shippingFee} />
      <OrderGift gift={gift} />
      <p className="rounded-card bg-muted p-4 text-body-sm">
        견본 주문은 이 브라우저에만 저장합니다. 매장에 주문을 전송하지 않으며
        결제와 배송도 없습니다.
      </p>
      {error && <Alert tone="destructive">{error}</Alert>}
      <Button
        className="h-[52px] w-full"
        size="lg"
        disabled={
          pending ||
          !gift.ready ||
          cart.data.items.some((line) => !line.purchasable)
        }
        onClick={async () => {
          const id = await actions.placeSample(gift.input);
          if (!id) return;
          router.replace("/account/orders/" + id);
          setGift({ date: "", card: emptyCard });
          await cartActions.refresh();
        }}
      >
        {cart.data.totalLabel} 견본 주문 저장
      </Button>
    </section>
  );
}
