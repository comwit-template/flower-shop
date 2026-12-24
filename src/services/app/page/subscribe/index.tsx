"use client";
import { Suspense } from "react";
import { useMobile } from "@comwit/ui";
import { ALL_PRODUCTS, isPlan } from "@/lib/flowers";
import { shopInfo } from "@/lib/shop-info";
import { storefrontText as text } from "@/lib/ui-text";
import { ProductPhoto } from "@/services/app/_components/product-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";
import { Purchase } from "@/services/app/_components/purchase";

export default function Subscribe() {
  const { isMobile } = useMobile();
  return (
    <>
      <main className="ls-subscribe">
        <header>
          <h1 className="shop-page-title">{text.pages.subscribe}</h1>
          <p>
            한 번 결제하면 고른 횟수만 보내고 끝나요. 저절로 다시 결제되지
            않아요. 쉬는 날과 겹치면 다음 여는 날에 보내요.
          </p>
        </header>
        <Suspense
          fallback={
            <div className="shop-loading" role="status">
              구독을 불러오는 중…
            </div>
          }
        >
          <Plans />
        </Suspense>
      </main>
      {!isMobile && <ShopFooter />}
    </>
  );
}

function Plans() {
  const { data } = useCatalog((s) => s.list.suspend(ALL_PRODUCTS));
  const plans = data.items.filter(isPlan);
  if (!plans.length)
    return <p className="shop-empty">아직 정기구독이 없어요.</p>;
  return plans.map((product) => (
    <section key={product.id}>
      <ProductPhoto product={product} eager />
      <div>
        {product.detail.label && (
          <p className="ls-latin" aria-hidden="true">
            {product.detail.label}
          </p>
        )}
        <h2>{product.name}</h2>
        <p className="shop-description">{product.description}</p>
        <Purchase product={product} />
        {shopInfo.freshNote && (
          <p className="ls-fresh">
            보내는 꽃은 그때그때 달라요. {shopInfo.freshNote}
          </p>
        )}
      </div>
    </section>
  ));
}
