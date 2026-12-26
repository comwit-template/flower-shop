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
            표시 가격은 전체 구독료입니다. 한 번만 결제하며 자동으로 갱신하지
            않습니다. 수령일이 휴무일과 겹치면 다음 영업일에 받습니다.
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
    return (
      <p className="shop-empty">현재 신청할 수 있는 구독 상품이 없습니다.</p>
    );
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
            꽃 구성은 계절에 따라 달라집니다. {shopInfo.freshNote}
          </p>
        )}
      </div>
    </section>
  ));
}
