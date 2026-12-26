"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { storefrontText } from "@/lib/ui-text";
import { useNow } from "@/lib/clock";
import { dateProblem } from "@/lib/delivery";
import { ALL_PRODUCTS, sortByDate, usableDate } from "@/lib/flowers";
import { setGift, useGift } from "@/lib/gift";
import { ColorPicker } from "@/services/app/_components/color-picker";
import { DateField } from "@/services/app/_components/date-field";
import { ProductCard } from "@/services/app/_components/product-card";
import { useCatalog } from "@/services/app/state/catalog";

/** PC 에서 두 줄. */
const SHOWN = 10;

/** 배너 바로 아래. 날짜와 색을 바꾸면 그날 받을 수 있는 꽃만 남는다. */
export function DayPicks() {
  const { list, home } = useCatalog((state) => ({
    list: state.list.suspend(ALL_PRODUCTS),
    home: state.home.suspend(),
  }));
  const now = useNow();
  const gift = useGift();
  const [color, setColor] = useState("");
  if (list.isError)
    return <p className="mt-4 text-body text-destructive">{list.error}</p>;
  if (!home.data || !list.data.items.length) return null;
  const { delivery: rules, colors } = home.data;
  const date = usableDate(rules, now, gift.date);
  const { open } = date
    ? sortByDate(list.data.items, rules, date, now, color)
    : { open: [] };
  return (
    <section className="shop-section ls-day" aria-label="받는 날로 고르기">
      <div className="ls-day-head">
        <h2>
          <DateField
            rules={rules}
            date={date}
            check={(day) => dateProblem(rules, day, now)}
            onChange={(day) => setGift({ date: day })}
          >
            <span>에 받는 꽃</span>
          </DateField>
        </h2>
        <ColorPicker colors={colors} value={color} onChange={setColor} />
      </div>
      {open.length > 0 ? (
        <ul className="shop-product-grid">
          {open.slice(0, SHOWN).map((product) => (
            <li key={product.id}>
              <ProductCard product={product} eager />
            </li>
          ))}
        </ul>
      ) : (
        <p className="ls-none">{storefrontText.noDelivery}</p>
      )}
      <Link
        href={color ? "/pick?color=" + encodeURIComponent(color) : "/pick"}
        className="ls-more"
      >
        받는 날 고르고 카드 쓰기 <ArrowRight />
      </Link>
    </section>
  );
}
