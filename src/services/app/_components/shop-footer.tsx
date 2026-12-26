import Link from "next/link";
import { shopInfo } from "@/lib/shop-info";
import { sampleShop } from "@/lib/shop-mode";

/** 가게 정보. 내용은 `src/lib/shop-info.ts` 에서 고친다. */
export function ShopFooter() {
  return (
    <footer className="shop-footer">
      <p className="ls-footer-mark" aria-hidden="true">
        {shopInfo.wordmark}
      </p>
      <nav aria-label="하단 메뉴">
        <Link href="/products">꽃</Link>
        <Link href="/pick">받는 날 고르기</Link>
        <Link href="/subscribe">정기구독</Link>
        <Link href="/account/orders">주문 내역</Link>
      </nav>
      <p>
        {shopInfo.email && (
          <>
            <a href={`mailto:${shopInfo.email}`}>{shopInfo.email}</a>
            <br />
          </>
        )}
        {[shopInfo.phone, shopInfo.hours].filter(Boolean).join(" · ")}
      </p>
      <p>
        {[
          shopInfo.company,
          shopInfo.owner && `대표 ${shopInfo.owner}`,
          shopInfo.businessNumber &&
            `사업자등록번호 ${shopInfo.businessNumber}`,
          shopInfo.mailOrderNumber && `통신판매업 ${shopInfo.mailOrderNumber}`,
          shopInfo.address,
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      {sampleShop && (
        <p>견본 주문은 매장에 전송하지 않으며 결제와 배송도 없습니다.</p>
      )}
    </footer>
  );
}
