"use client";

import { AppShell } from "@/lib/components/ui/app-shell";
import { ClockProvider } from "@/lib/clock";
import { APP_TABS } from "./app-tabs";

import { useUser, type User } from "@/services/app/state/user";

/**
 * AppLayoutClient Component
 *
 * App service client layout:
 * - Hydrate server-resolved basic user data before the first state read.
 * - Render app UI such as the header and navigation.
 *
 * Storefront UI lives in the child page and shell components.
 */
export function AppLayoutClient({
  children,
  initialUser,
  now,
}: {
  children: React.ReactNode;
  initialUser: User | null;
  /** 서버의 지금 시각. 받는 날과 마감을 이 시각으로 계산한다. */
  now: number;
}) {
  // Do not subscribe to user state in this adapter; children own subscriptions and UI.
  // null is a successful confirmed anonymous result; do not skip it with hydrate(null).
  useUser.hydrate({ me: { data: initialUser } });

  return (
    <ClockProvider start={now}>
      <AppShell tabs={APP_TABS}>{children}</AppShell>
    </ClockProvider>
  );
}
