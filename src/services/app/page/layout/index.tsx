import { connection } from "next/server";
import { user } from "@/services/app/state/source";
import { AppLayoutClient } from "./client";

/**
 * Await basic user data below the parent App Router Suspense(fallback=null).
 * Read the installed shop authentication session through getMe (the sample shop returns its sample visitor).
 * Load separate member/business tables lazily through separate queries, without awaiting them here.
 */
export async function AppLayout({ children }: { children: React.ReactNode }) {
  // 견본에는 세션이 없어 화면이 빌드 때 만들어지는데, 그러면 본문이 빠진 HTML 이 나간다.
  // 실제 상점처럼 요청 때 그려 첫 응답에 배너와 상품이 들어가게 한다.
  // 받는 날은 지금 시각으로 계산하므로 실제 상점에서도 요청 때 그린다.
  const now = await requestTime();
  const initialUser = await user.getMe();
  return (
    <AppLayoutClient initialUser={initialUser} now={now}>
      {children}
    </AppLayoutClient>
  );
}

/** 요청을 기다린 다음의 서버 시각. */
async function requestTime() {
  await connection();
  return Date.now();
}
