"use client";
import { useSyncExternalStore } from "react";
import { read, write } from "./browser-store";
import { emptyCard, type Card } from "./delivery";

/** 손님이 고른 받는 날과 카드 글. 홈에서 고른 날이 목록, 상세, 장바구니, 주문서까지 이어진다. */
export type Gift = { date: string; card: Card };
const KEY = "shop:gift";
const EMPTY: Gift = { date: "", card: emptyCard };

let current: Gift | null = null;
const listeners = new Set<() => void>();
function snapshot(): Gift {
  if (!current) {
    const saved = read<Partial<Gift>>(KEY, {});
    current = {
      date: typeof saved.date === "string" ? saved.date : "",
      card: { ...emptyCard, ...saved.card },
    };
  }
  return current;
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function setGift(patch: Partial<Gift>) {
  current = { ...snapshot(), ...patch };
  write(KEY, current);
  for (const listener of listeners) listener();
}

/** 서버가 그린 첫 화면에서는 비어 있고, 맞춘 다음 저장해 둔 값이 나온다. */
export const useGift = () =>
  useSyncExternalStore(subscribe, snapshot, () => EMPTY);
