"use client";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { BannerRail } from "./banner-rail";
import { SubscriptionBand } from "./subscription-band";
import { useCatalog } from "@/services/app/state/catalog";
import { CardWriter } from "@/services/app/_components/card-writer";
import { ProductCard } from "@/services/app/_components/product-card";
import { ShopFooter } from "@/services/app/_components/shop-footer";

export function HomeContent({ dayPicks }: { dayPicks: ReactNode }) {
  const home = useCatalog((s) => s.home.suspend()).data;
  if (!home) return null;
  const { banners, notes, card, collections } = home;
  return (
    <main className="shop-home">
      {banners.length > 0 && <BannerRail banners={banners} />}
      {dayPicks}
      <Suspense>
        <SubscriptionBand />
      </Suspense>
      {card && (
        <section className="ls-letter">
          <CardWriter photo={card} />
          <div className="ls-letter-text">
            <h2>꽃다발에 더하는 한마디</h2>
            <p>카드 문구는 장바구니에서 주문 전까지 수정할 수 있습니다.</p>
            <Link href="/pick" className="ls-more">
              받는 날과 꽃 고르기 <ArrowRight />
            </Link>
          </div>
        </section>
      )}
      {notes.length > 0 && (
        <section className="ls-notes" aria-label="꽃을 준비하는 방법">
          <ul>
            {notes.map(({ image, title, text }, index) => (
              <li
                key={image.url + index}
                style={{ flexGrow: image.width / image.height, flexBasis: 0 }}
              >
                <img
                  src={image.url}
                  width={image.width}
                  height={image.height}
                  alt=""
                  loading="lazy"
                />
                {title && <h3>{title}</h3>}
                {text && <p>{text}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
      {collections.map((collection, index) => (
        <section
          key={collection.title + index}
          className="shop-section ls-collection"
          data-photo={collection.image ? true : undefined}
        >
          {collection.image && (
            <img
              className="ls-collection-photo"
              src={collection.image.url}
              width={collection.image.width}
              height={collection.image.height}
              alt=""
              loading="lazy"
            />
          )}
          <div>
            <h2>{collection.title}</h2>
            <ul className="shop-product-grid">
              {collection.products.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} rules={home.delivery} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <ShopFooter />
    </main>
  );
}
