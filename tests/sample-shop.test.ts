import { existsSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { productDetailSchema } from "@/lib/commerce";
import {
  sampleCart,
  sampleCatalog,
  sampleData,
  sampleOrders,
} from "@/lib/sample-shop";
import {
  addDays,
  dateProblem,
  firstDate,
  isOpen,
  kstToday,
} from "@/lib/delivery";
import { isPlan, sortByDate } from "@/lib/flowers";
import { SETUP_PROMPT } from "@/lib/setup-prompt";
import { samplePhotos } from "../scripts/seed/catalog";

vi.mock("@/server/repository", () => ({}));

function browser(blocked = false) {
  const saved = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem(key: string, value: string) {
      if (blocked) throw new Error("storage is blocked");
      saved.set(key, value);
    },
  };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
}
beforeEach(() => browser());
afterEach(() => vi.unstubAllGlobals());

const { products, categories, home } = sampleData;

it("links every banner, section, category and swatch to something that exists", async () => {
  const links = [
    "/products",
    "/pick",
    "/subscribe",
    ...categories.map((category) => "/products?category=" + category.id),
    ...products.map((product) => "/products/" + product.id),
  ];
  for (const banner of home.banners) expect(links).toContain(banner.href);
  for (const section of home.collections)
    expect(section.products.length).toBeGreaterThan(0);
  for (const category of categories)
    expect(products.some((p) => p.categoryId === category.id)).toBe(true);
  for (const product of products) {
    const values = product.skus.flatMap((sku) =>
      sku.options.map((option) => option.value),
    );
    for (const { value, image } of product.detail.swatches) {
      expect(values).toContain(value);
      if (image) expect(product.images.map((i) => i.url)).toContain(image);
    }
  }
  expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
});

it("has every picture file and stays inside the limits of the admin form", () => {
  for (const file of Object.values(samplePhotos()))
    expect(existsSync(file), file).toBe(true);
  const absolute = JSON.stringify(products.map((p) => p.detail)).replaceAll(
    '"/sample/',
    '"https://assets.invalid/',
  );
  for (const detail of JSON.parse(absolute))
    expect(productDetailSchema.parse(detail)).toEqual(detail);
});

it("ties every color to flowers and every plan to an option", async () => {
  const names = home.colors.map((color) => color.name);
  for (const { detail, skus } of products) {
    for (const color of detail.colors) expect(names).toContain(color);
    const values = skus.flatMap((sku) => sku.options.map((o) => o.value));
    for (const plan of detail.plans) expect(values).toContain(plan.value);
  }
  for (const color of names) {
    const { items } = await sampleCatalog.findAll(
      { search: "", status: "", color },
      { page: 1, limit: 50 },
    );
    expect(items.length, color).toBeGreaterThan(0);
  }
});

it("leaves only the flowers that can go on the chosen day", () => {
  const now = Date.now();
  const rules = home.delivery;
  const today = kstToday(now);
  for (let i = 0; i <= rules.days; i++) {
    const date = addDays(today, i);
    if (dateProblem(rules, date, now)) continue;
    const { open, shut } = sortByDate(products, rules, date, now);
    expect(open.length + shut.length).toBe(
      products.filter((product) => !isPlan(product)).length,
    );
    for (const { detail } of open)
      expect(dateProblem(rules, date, now, detail)).toBeNull();
    const [color] = home.colors;
    for (const { detail } of sortByDate(products, rules, date, now, color.name)
      .open)
      expect(detail.colors).toContain(color.name);
  }
});

it("uses each photo at the ratio of its place", async () => {
  for (const [url, file] of Object.entries(samplePhotos())) {
    const { width, height } = await sharp(file).metadata();
    expect(width! / height!, url).toBeCloseTo(
      url.includes("banner") && !url.includes("-m.")
        ? 5 / 2
        : url.includes("hand-cut")
          ? 3 / 2
          : 4 / 5,
      1,
    );
  }
});

it("filters by category and searches names without spaces", async () => {
  const find = async (search: string, categoryId?: string) =>
    (
      await sampleCatalog.findAll(
        { search, categoryId, status: "" },
        { page: 1, limit: 50 },
      )
    ).items;
  const [first] = products;
  expect((await find(first.name.replaceAll(" ", ""))).map((p) => p.id)).toEqual(
    [first.id],
  );
  expect(await find("", first.categoryId!)).toEqual(
    products.filter((p) => p.categoryId === first.categoryId),
  );
  expect(await sampleCatalog.find("없는 상품")).toBeNull();
});

it.each([
  ["saved", false],
  ["blocked", true],
])(
  "keeps the cart and orders in the browser when storage is %s",
  async (_name, blocked) => {
    browser(blocked);
    // 상품을 바꿔도 돌아가게, 지금 받을 수 있는 꽃을 견본에서 고른다.
    const now = Date.now();
    const rules = home.delivery;
    const flower = products.find((p) => firstDate(rules, now, p.detail))!;
    const date = firstDate(rules, now, flower.detail)!;
    const skuId = flower.skus[0].id;
    await sampleCart.setQuantity(skuId, 2);
    const cart = await sampleCart.find();
    expect(cart.items).toMatchObject([
      { productId: flower.id, quantity: 2, purchasable: true },
    ]);
    expect(cart.total).toBe(cart.subtotal + cart.shippingFee);
    await expect(sampleCart.setQuantity(skuId, 1000)).rejects.toThrow(
      "까지 담을 수 있어요",
    );

    // 견본 주문도 실제 주문과 같은 규칙으로 막는다.
    const card = { to: "", text: "고마워요.", from: "" };
    await expect(
      sampleOrders.place({ date: addDays(kstToday(now), -1), card }),
    ).rejects.toThrow("지난 날짜");
    const closed = Array.from({ length: rules.days }, (_, i) =>
      addDays(kstToday(now), i + 1),
    ).find((day) => !isOpen(rules, day));
    if (closed)
      await expect(
        sampleOrders.place({ date: closed, card: null }),
      ).rejects.toThrow("쉬는 날");
    await expect(
      sampleOrders.place({ date, card: { ...card, text: "가".repeat(81) } }),
    ).rejects.toThrow("80자");
    expect((await sampleCart.find()).items).toHaveLength(1);

    const id = await sampleOrders.place({ date, card });
    expect((await sampleCart.find()).items).toEqual([]);
    expect(await sampleOrders.find(id)).toMatchObject({
      total: cart.total,
      paymentLabel: "결제 없음",
      card,
      items: [{ name: flower.name, quantity: 2 }],
    });
    await expect(sampleOrders.place({ date, card })).rejects.toThrow(
      "장바구니",
    );
  },
);

it("shows the same setup message in the admin guide, README and AGENTS", () => {
  for (const file of ["README.md", "AGENTS.md"]) {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    const text = readFileSync(file, "utf8").replaceAll(/^ *> ?/gm, "");
    expect(text, file).toContain(SETUP_PROMPT);
  }
  // 작업 화면의 입력칸에 그대로 들어간다. 채울 빈칸이 줄마다 하나씩 있어야 한다.
  expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000);
  const blanks = SETUP_PROMPT.split("\n").filter((line) => line.endsWith(":"));
  expect(blanks.length).toBeGreaterThanOrEqual(5);
  expect(blanks.length).toBeLessThanOrEqual(8);
});
