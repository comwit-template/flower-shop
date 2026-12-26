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
          원하는 주기로
          <br />
          받는 제철 꽃
        </h2>
        <p>
          구독료는 한 번만 결제합니다. 신청한 횟수만큼 배송하면 구독이 끝납니다.
        </p>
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
