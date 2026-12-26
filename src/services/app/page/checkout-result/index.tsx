"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect } from "react";
import { entityId } from "@/lib/commerce";
import { emptyCard } from "@/lib/delivery";
import { setGift } from "@/lib/gift";
import { sampleShop } from "@/lib/shop-mode";
import { storefrontText } from "@/lib/ui-text";
import { Button } from "@/lib/components/ui/button";
import { SampleNotice } from "@/services/app/_components/sample-notice";

const title = storefrontText.pages["checkout-result"];

export default function CheckoutResult() {
  if (sampleShop) return <SampleNotice title={title} />;
  return (
    <main className="shop-auth">
      <h1 className="shop-page-title">{title}</h1>
      <Suspense>
        <Result />
      </Suspense>
    </main>
  );
}

/** 주소의 값은 안내에만 쓴다. 실제 결제 여부는 주문 내역에서 확인한다. */
function Result() {
  const params = useSearchParams();
  const order = entityId.safeParse(params.get("order"));
  const failed = params.get("payment") === "failed";
  // 주문을 마치면 다음 주문에 앞 카드가 따라가지 않게 비운다.
  useEffect(() => {
    if (!failed) setGift({ date: "", card: emptyCard });
  }, [failed]);
  return (
    <div className="space-y-6">
      <p className="text-body">
        {failed
          ? "결제를 완료하지 못했습니다. 주문 내역에서 결제 상태를 확인해 주세요."
          : "주문 내역에서 결제 상태를 확인해 주세요."}
      </p>
      <Button asChild>
        <Link
          href={
            order.success ? "/account/orders/" + order.data : "/account/orders"
          }
        >
          주문 확인하기
        </Link>
      </Button>
    </div>
  );
}
