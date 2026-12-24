"use client";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ALL_PRODUCTS, isPlan } from "@/lib/flowers";
import {
  ProductName,
  ProductPhoto,
} from "@/services/app/_components/product-card";
import { useCatalog } from "@/services/app/state/catalog";

/** 정기구독 상품이 있을 때만 나온다. */
export function SubscriptionBand() {
  const { data } = useCatalog((s) => s.list.suspend(ALL_PRODUCTS));
  const plans = data.items.filter(isPlan).slice(0, 2);
  if (!plans.length) return null;
  return (
    <section className="ls-plans">
      <div>
        <h2>
          시들 때쯤
          <br />
          다음 꽃이 와요
        </h2>
        <p>한 번 결제하면 정한 횟수만 보내요. 저절로 다시 결제되지 않아요.</p>
        <Link href="/subscribe" className="ls-more">
          정기구독 보기 <ArrowRight />
        </Link>
      </div>
      {plans.map((product) => (
        <Link key={product.id} href="/subscribe" className="ls-card">
          <ProductPhoto product={product} />
          <ProductName product={product} />
          <span className="ls-card-price">
            {product.skus[0]?.priceLabel}
            <small>{product.skus[0]?.optionLabel}</small>
          </span>
        </Link>
      ))}
    </section>
  );
}
