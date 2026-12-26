"use client";

import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import { buyableSku } from "@/lib/flowers";
import { useNow } from "@/lib/clock";
import {
  dateProblem,
  firstDate,
  monthsLabel,
  shortDate,
  type DeliveryRules,
} from "@/lib/delivery";
import { useGift } from "@/lib/gift";
import { Skeleton } from "@/lib/components/ui/skeleton";

/**
 * 상품 카드(목록·홈 공용). `rules` 를 주면 고른 날에 받을 수 있는지, 없으면 언제부터 되는지 함께 적는다.
 * 정식 상세 주소로 가는 평범한 `<Link>` 다 — 클릭 액션이 없다. 상세는 detail 모델의 `seed` 가 list 캐시에서 이 항목을 찾아
 * 바로 그린다(state.ai.md → Detail seed).
 */
export function ProductCard({
  product,
  rules,
  eager,
}: {
  product: ProductView;
  rules?: DeliveryRules;
  eager?: boolean;
}) {
  const sku = buyableSku(product);
  return (
    <Link href={`/products/${product.id}`} className="ls-card">
      <ProductPhoto product={product} eager={eager} />
      <ProductName product={product} />
      <span className="ls-card-price">
        {sku?.priceLabel ?? product.priceLabel}
        {!sku ? (
          <small>품절</small>
        ) : rules ? (
          <Arrival product={product} rules={rules} />
        ) : (
          <small>{sku.optionLabel}</small>
        )}
      </span>
    </Link>
  );
}

function Arrival({
  product,
  rules,
}: {
  product: ProductView;
  rules: DeliveryRules;
}) {
  const now = useNow();
  const { date } = useGift();
  if (date && !dateProblem(rules, date, now, product.detail))
    return <small>{shortDate(date)} 수령</small>;
  const first = firstDate(rules, now, product.detail);
  const season = monthsLabel(product.detail.months);
  return (
    <small>
      {first
        ? `${shortDate(first)}부터`
        : season
          ? `${season} 제철`
          : "수령 가능일 없음"}
    </small>
  );
}

export function ProductPhoto({
  product,
  eager,
}: {
  product: ProductView;
  eager?: boolean;
}) {
  const [image] = product.images;
  return (
    <span className="ls-shot">
      {image && (
        <img
          src={image.thumb ?? image.url}
          width={image.width}
          height={image.height}
          alt=""
          loading={eager ? "eager" : "lazy"}
          decoding="async"
        />
      )}
    </span>
  );
}

/** 기울인 영어 이름과 한글 이름. 영어 이름이 없으면 한글만 나온다. */
export function ProductName({ product }: { product: ProductView }) {
  return (
    <span className="ls-name">
      {product.detail.label && (
        <span className="ls-latin" aria-hidden="true">
          {product.detail.label}
        </span>
      )}
      <span>{product.name}</span>
    </span>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return (
    <div aria-hidden>
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <Skeleton className="mt-4 h-6 w-1/2" />
      <Skeleton className="mt-2 h-4 w-3/4" />
      <Skeleton className="mt-2 h-4 w-16" />
    </div>
  );
}
