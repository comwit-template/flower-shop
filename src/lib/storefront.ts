import { z } from "zod";
import { deliverySchema } from "@/lib/delivery";
import type { ImageAsset } from "@/lib/image";
import {
  imageSchema,
  entityId,
  type ProductView,
  type CategoryView,
} from "@/lib/commerce";
// Keep links inside this shop; reject protocol-relative and script URLs.
export const storefrontHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => /^\/(?!\/)/.test(value) && !/[\\\u0000-\u0020]/.test(value),
    "쇼핑몰 내부 주소를 입력해주세요.",
  );
export const storefrontSchema = z.object({
  banners: z
    .array(
      z.object({
        image: imageSchema,
        /** 휴대폰에서 보여 줄 세로 사진(4:5). 비우면 가로 사진을 쓴다. */
        mobileImage: imageSchema.optional(),
        alt: z.string().trim().min(1).max(160),
        href: storefrontHref,
        enabled: z.boolean(),
        /** 사진 위에 얹는 문구. 제목을 비우면 사진만 나온다(글자가 들어간 사진). */
        title: z.string().trim().max(60).optional(),
        text: z.string().trim().max(120).optional(),
        /** 사진 배경색. 문구 자리의 바탕을 여기에 맞춘다. */
        color: z
          .string()
          .regex(/^#[0-9a-f]{6}$/i)
          .optional(),
      }),
    )
    .max(12)
    .default([]),
  collections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        productIds: z.array(entityId).max(24),
        /** 상품과 함께 놓는 큰 사진. 비우면 상품만 나온다. */
        image: imageSchema.optional(),
      }),
    )
    .max(24)
    .default([]),
  /** 꽃의 색. 상품의 색과 이름으로 잇는다. */
  colors: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(20),
        color: z.string().regex(/^#[0-9a-f]{6}$/i),
      }),
    )
    .max(12)
    .default([]),
  /** 마감 시각, 쉬는 날, 배송 지역. 화면과 서버가 함께 쓴다. */
  delivery: deliverySchema.default(() => deliverySchema.parse({})),
  /** 카드 글을 얹어 보여 줄 빈 카드 사진. `left`, `top`, `width` 는 사진 안에서 카드가 놓인 자리(%)다. */
  card: z
    .object({
      image: imageSchema,
      left: z.number().min(0).max(100),
      top: z.number().min(0).max(100),
      width: z.number().min(20).max(100),
    })
    .optional(),
  /** 가게의 하루처럼 사진과 짧은 글로 이어지는 줄. */
  notes: z
    .array(
      z.object({
        image: imageSchema,
        title: z.string().trim().max(60).default(""),
        text: z.string().trim().max(200).default(""),
      }),
    )
    .max(6)
    .default([]),
});
export type StorefrontInput = z.infer<typeof storefrontSchema>;
export type StorefrontView = {
  name: string;
  banners: StorefrontInput["banners"];
  collections: {
    title: string;
    image?: ImageAsset;
    products: ProductView[];
  }[];
  categories: CategoryView[];
} & Pick<StorefrontInput, "colors" | "delivery" | "card" | "notes">;
export const emptyStorefront = (): StorefrontInput =>
  storefrontSchema.parse({});
