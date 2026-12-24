/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import TopLevelLayout from "@/app/(app)/(top-level)/layout";
import { setGift } from "@/lib/gift";
import { emptyCard } from "@/lib/delivery";
import Pick from "@/services/app/page/pick";
import { product, sampleStore } from "../fixtures";

const meta = {
  title: "쇼핑몰/받는 날 고르기",
  parameters: {
    nextjs: { navigation: { pathname: "/pick" } },
    apiMock: { data: sampleStore },
  },
  beforeEach: () => setGift({ date: "", card: emptyCard }),
  render: () => (
    <TopLevelLayout>
      <Pick />
    </TopLevelLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = { name: "견본 상점" };
export const PickAndWrite: Story = {
  name: "꽃을 고르고 카드 쓰기",
  // 언제 돌려도 받을 수 있는 꽃 하나만 둔다.
  parameters: { apiMock: { data: { ...sampleStore, products: [product] } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: new RegExp(product.name) }),
    );
    await userEvent.type(canvas.getByLabelText("카드 글"), "고마워요.");
    await expect(
      within(canvas.getByRole("figure")).getByText("고마워요."),
    ).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "담기" }));
    await expect(
      await canvas.findByRole("link", { name: "장바구니 보기" }),
    ).toBeVisible();
  },
};
export const CardTooLong: Story = {
  name: "카드 글이 길 때",
  parameters: { apiMock: { data: { ...sampleStore, products: [product] } } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(
      await canvas.findByRole("button", { name: new RegExp(product.name) }),
    );
    await userEvent.click(canvas.getByLabelText("카드 글"));
    await userEvent.paste("가".repeat(81));
    await expect(canvas.getByRole("button", { name: "담기" })).toBeDisabled();
  },
};
export const Empty: Story = {
  name: "등록 콘텐츠 없음",
  parameters: { apiMock: { mode: "empty" } },
};
