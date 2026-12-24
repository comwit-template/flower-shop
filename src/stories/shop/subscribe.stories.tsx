/* oxlint-disable custom/kebab-case-filename -- Storybook CSF convention. */
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import DetailLayout from "@/app/(app)/(detail)/layout";
import { DetailScreen } from "@/lib/components/ui/app-screen";
import Subscribe from "@/services/app/page/subscribe";
import { sampleStore } from "../fixtures";

const meta = {
  title: "쇼핑몰/정기구독",
  parameters: {
    nextjs: { appDirectory: true, navigation: { pathname: "/subscribe" } },
    apiMock: { data: sampleStore },
  },
  render: () => (
    <DetailLayout>
      <DetailScreen fallback="/" title="정기구독">
        <Subscribe />
      </DetailScreen>
    </DetailLayout>
  ),
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Sample: Story = { name: "견본 상점" };
export const Empty: Story = {
  name: "구독 상품 없음",
  parameters: { apiMock: { mode: "empty" } },
};
