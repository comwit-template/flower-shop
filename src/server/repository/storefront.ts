import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "@/server/db";
import { storefrontContent } from "@/server/db/schema";
import {
  emptyStorefront,
  storefrontSchema,
  type StorefrontInput,
} from "@/lib/storefront";
import { ensureUploaded, stamp, updated } from "./commerce-support";
import { uuid } from "./id";

export async function find() {
  const db = await getDb();
  const [row] = await db
    .select()
    .from(storefrontContent)
    .where(
      and(
        eq(storefrontContent.slug, "home"),
        isNull(storefrontContent.deletedAt),
      ),
    );
  return row?.content ?? null;
}
/** 저장된 배송 규칙. 홈을 저장하지 않았으면 기본값이다. 주문은 화면이 보낸 규칙을 믿지 않고 이것을 쓴다. */
export async function findDelivery() {
  const raw = await find();
  return raw
    ? storefrontSchema.parse(JSON.parse(raw)).delivery
    : emptyStorefront().delivery;
}
export async function save(input: StorefrontInput) {
  const db = await getDb();
  await ensureUploaded(db, [
    ...input.banners.flatMap(({ image, mobileImage }) => [
      image,
      ...(mobileImage ? [mobileImage] : []),
    ]),
    ...input.collections.flatMap((section) => section.image ?? []),
    ...(input.card ? [input.card.image] : []),
    ...input.notes.map((note) => note.image),
  ]);
  await db
    .insert(storefrontContent)
    .values({
      id: uuid(),
      slug: "home",
      content: JSON.stringify(input),
      ...stamp(),
    })
    .onConflictDoUpdate({
      target: storefrontContent.slug,
      set: { content: JSON.stringify(input), ...updated(), deletedAt: null },
    });
}
