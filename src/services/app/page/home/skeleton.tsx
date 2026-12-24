"use client";

import { ProductCardBones } from "@/services/app/_components/product-card";

/** 받는 날로 고르기의 Suspense fallback. DayPicks 와 같은 격자·카드 크기. 순수 UI. */
export function DayPicksSkeleton() {
  return (
    <div aria-busy="true" className="shop-section ls-day">
      <div className="ls-day-head" />
      <ul className="shop-product-grid">
        {Array.from({ length: 10 }, (_, index) => (
          <li key={index}>
            <ProductCardBones />
          </li>
        ))}
      </ul>
    </div>
  );
}
