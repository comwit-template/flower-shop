"use client";
import { useId, type CSSProperties } from "react";
import { Input } from "@/lib/components/ui/input";
import { Textarea } from "@/lib/components/ui/textarea";
import {
  CARD,
  cardIsEmpty,
  cardProblem,
  letters,
  type Card,
} from "@/lib/delivery";
import { setGift, useGift } from "@/lib/gift";
import type { StorefrontView } from "@/lib/storefront";

/** 카드를 쓰기 전에 사진 위에 옅게 보여 주는 글. */
const EXAMPLE: Card = {
  to: "수아에게",
  text: "생일 축하해.\n창가에 두고 오래 봐.",
  from: "지안",
};

/** 빈 카드 사진 위에 글을 얹는다. 글이 길면 글씨가 작아져 카드 안에 다 들어간다. */
export function CardPhoto({
  photo,
  card,
}: {
  photo: NonNullable<StorefrontView["card"]>;
  card: Card;
}) {
  const empty = cardIsEmpty(card);
  const shown = empty ? EXAMPLE : card;
  // 줄을 바꾼 만큼도 자리를 쓴다. 한 줄에 열다섯 자쯤으로 센다.
  const rows = shown.text
    .split("\n")
    .reduce((sum, line) => sum + Math.max(1, Math.ceil(letters(line) / 15)), 0);
  return (
    <figure className="ls-card-photo">
      <img
        src={photo.image.url}
        width={photo.image.width}
        height={photo.image.height}
        alt="꽃다발 옆에 놓인 카드"
        loading="lazy"
      />
      <figcaption
        data-example={empty || undefined}
        data-rows={rows > 5 ? "many" : rows > 3 ? "some" : undefined}
        style={
          {
            left: `${photo.left}%`,
            top: `${photo.top}%`,
            width: `${photo.width}%`,
          } as CSSProperties
        }
      >
        <span>{shown.to}</span>
        <p>{shown.text}</p>
        <span>{shown.from}</span>
      </figcaption>
    </figure>
  );
}

/** 카드 글을 적는 칸. 적는 대로 이 브라우저에 남고 주문서까지 이어진다. */
export function CardFields() {
  const { card } = useGift();
  const id = useId();
  const change = (patch: Partial<Card>) =>
    setGift({ card: { ...card, ...patch } });
  const problem = cardProblem(card);
  const over = letters(card.text) > CARD.text;
  return (
    <div className="ls-card-fields">
      <label htmlFor={id + "to"}>받는 사람</label>
      <Input
        bare
        id={id + "to"}
        value={card.to}
        placeholder={EXAMPLE.to}
        autoComplete="off"
        onChange={(event) => change({ to: event.target.value })}
      />
      <label htmlFor={id + "text"}>카드 문구</label>
      <Textarea
        bare
        id={id + "text"}
        value={card.text}
        rows={3}
        placeholder={EXAMPLE.text}
        aria-invalid={over || undefined}
        aria-describedby={id + "count"}
        onChange={(event) => change({ text: event.target.value })}
      />
      <label htmlFor={id + "from"}>보내는 사람</label>
      <Input
        bare
        id={id + "from"}
        value={card.from}
        placeholder={EXAMPLE.from}
        autoComplete="off"
        onChange={(event) => change({ from: event.target.value })}
      />
      <p id={id + "count"} data-over={problem ? true : undefined}>
        <span role="status">
          {problem ?? "모두 비우면 카드를 동봉하지 않습니다."}
        </span>
        <span>
          {letters(card.text)} / {CARD.text}
        </span>
      </p>
    </div>
  );
}

/** 카드 사진과 적는 칸을 나란히. */
export function CardWriter({
  photo,
}: {
  photo: StorefrontView["card"] | undefined;
}) {
  const { card } = useGift();
  return (
    <>
      {photo && <CardPhoto photo={photo} card={card} />}
      <CardFields />
    </>
  );
}
