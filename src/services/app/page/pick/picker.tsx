"use client";
import Link from "next/link";
import { useState } from "react";
import { formatMoney, type ProductView } from "@/lib/commerce";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { useNow } from "@/lib/clock";
import {
  cardProblem,
  dateLabel,
  dateProblem,
  orderByLabel,
  problemLabel,
} from "@/lib/delivery";
import {
  ALL_PRODUCTS,
  buyableSku,
  sortByDate,
  usableDate,
} from "@/lib/flowers";
import { setGift, useGift } from "@/lib/gift";
import { shopInfo } from "@/lib/shop-info";
import { storefrontText as text } from "@/lib/ui-text";
import { usePageParams } from "@/lib/use-page-params";
import { Calendar } from "@/services/app/_components/calendar";
import { CardWriter } from "@/services/app/_components/card-writer";
import { ColorPicker } from "@/services/app/_components/color-picker";
import {
  ProductName,
  ProductPhoto,
} from "@/services/app/_components/product-card";
import { useCart } from "@/services/app/state/cart";
import { useCatalog } from "@/services/app/state/catalog";
import { useUser } from "@/services/app/state/user";

/** 날짜 → 색 → 꽃 → 카드. 날짜와 카드는 장바구니와 주문서까지 이어진다. */
export function Picker() {
  const params = usePageParams("/pick");
  const { home, list } = useCatalog((s) => ({
    home: s.home.suspend(),
    list: s.list.suspend(ALL_PRODUCTS),
  }));
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  const now = useNow();
  const gift = useGift();
  const [picked, setPicked] = useState({ product: "", sku: "" });
  const [added, setAdded] = useState("");
  if (!home.data || !list.data.items.length)
    return <p className="shop-empty">{text.empty}</p>;

  const { delivery: rules, colors, card } = home.data;
  const products = list.data.items;
  const color =
    colors.find(({ name }) => name === params.get("color"))?.name ?? "";
  const date = usableDate(rules, now, gift.date);
  const { open, shut } = date
    ? sortByDate(products, rules, date, now, color)
    : { open: [], shut: [] };
  // 날짜나 색을 바꿔 고른 꽃이 빠지면 고른 것도 풀린다.
  const flower = open.find((product) => product.id === picked.product);
  const sku =
    flower &&
    (flower.skus.find(
      (item) => item.id === picked.sku && item.active && item.available > 0,
    ) ??
      buyableSku(flower));
  const wrongCard = cardProblem(gift.card);
  const key = `${date}/${sku?.id}`;
  const choose = (product: ProductView) =>
    setPicked({ product: product.id, sku: buyableSku(product)?.id ?? "" });

  return (
    <>
      <div className="ls-pick-side">
        <div>
        <h1 className="shop-page-title">{text.pages.pick}</h1>
        <Calendar
          rules={rules}
          date={date}
          check={(day) => dateProblem(rules, day, now)}
          note={(day) =>
            `${sortByDate(products, rules, day, now, color).open.length}가지`
          }
          onChange={(day) => setGift({ date: day })}
        />
        <ColorPicker
          colors={colors}
          value={color}
          onChange={(name) =>
            window.history.replaceState(
              null,
              "",
              name ? "/pick?color=" + encodeURIComponent(name) : "/pick",
            )
          }
        />
        </div>
      </div>
      <section className="ls-pick-flowers" aria-live="polite">
        <h2>
          {date ? dateLabel(date) : "받을 수 있는 날이 없어요"}
          {date && <small>{open.length}가지를 받을 수 있어요</small>}
        </h2>
        {open.length > 0 ? (
          <ul className="shop-product-grid">
            {open.map((product) => (
              <li key={product.id}>
                <Button
                  variant="plain"
                  size="none"
                  className="ls-card"
                  aria-pressed={product === flower}
                  onClick={() => choose(product)}
                >
                  <ProductPhoto product={product} />
                  <ProductName product={product} />
                  <span className="ls-card-price">
                    {buyableSku(product)?.priceLabel}
                    <small>{buyableSku(product)?.optionLabel}</small>
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="ls-none">
            이 날은 {color && `${color} `}꽃이 없어요. 날짜나 색을 바꿔 보세요.
          </p>
        )}
        {date && shut.length > 0 && (
          <div className="ls-shut">
            <h3>이 날은 못 보내는 꽃</h3>
            <ul>
              {shut.map(({ product, problem }) => (
                <li key={product.id}>
                  <Link href={`/products/${product.id}`}>
                    <ProductPhoto product={product} />
                    <span>
                      <b>{product.name}</b>
                      {problem === "sold"
                        ? "품절이에요"
                        : problemLabel(problem, rules, product.detail)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
      <section className="ls-letter" id="card">
        <CardWriter photo={card} />
        <div className="ls-letter-text">
          <h2>카드 쓰기</h2>
          <p>
            적는 대로 카드에 보여요.{" "}
            {shopInfo.freshNote}
          </p>
        </div>
      </section>
      <div className="ls-pick-buy" aria-label="고른 꽃">
        {flower && sku && date ? (
          <>
            <ProductPhoto product={flower} />
            <div>
              <b>{flower.name}</b>
              <small>
                {orderByLabel(rules, date, flower.detail.leadDays)}
              </small>
              {flower.detail.caution && (
                <small className="ls-caution">{flower.detail.caution}</small>
              )}
            </div>
            {flower.skus.length > 1 && (
              <div className="ls-choices" role="group" aria-label="옵션">
                {flower.skus.map((item) => (
                  <Button
                    key={item.id}
                    variant="plain"
                    size="none"
                    aria-pressed={item === sku}
                    disabled={!item.active || item.available < 1}
                    onClick={() =>
                      setPicked({ product: flower.id, sku: item.id })
                    }
                  >
                    {item.optionLabel}
                  </Button>
                ))}
              </div>
            )}
            <strong>{formatMoney(sku.price)}</strong>
            {!me ? (
              <Button size="lg" asChild>
                <Link href="/login">로그인하고 담기</Link>
              </Button>
            ) : added === key ? (
              <Button size="lg" variant="outline" asChild>
                <Link href="/cart">장바구니 보기</Link>
              </Button>
            ) : (
              <Button
                size="lg"
                disabled={cart.busy || Boolean(wrongCard)}
                onClick={async () => {
                  setGift({ date });
                  if (await cart.actions.add(sku.id, 1)) setAdded(key);
                }}
              >
                담기
              </Button>
            )}
          </>
        ) : (
          <p>꽃을 하나 골라 주세요.</p>
        )}
        {(cart.error || (flower && wrongCard)) && (
          <Alert tone="destructive">{cart.error || wrongCard}</Alert>
        )}
      </div>
    </>
  );
}
