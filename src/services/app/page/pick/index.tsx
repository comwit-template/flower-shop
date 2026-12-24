"use client";
import { Suspense } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { Picker } from "./picker";

export default function Pick() {
  return (
    <AppScreen>
      <main className="ls-pick">
        <Suspense
          fallback={
            <div className="shop-loading" role="status">
              달력을 펴는 중…
            </div>
          }
        >
          <Picker />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
