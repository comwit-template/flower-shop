"use client";
import { useOrders } from "@/services/app/state/orders";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
export { OrderDetailSkeleton } from "./skeleton";
export default function OrderDetail({ orderId }: { orderId: string }) {
  const state = useOrders((s) => ({
    detail: s.detail.load(orderId),
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const order = state.detail.data;
  if (state.detail.isError)
    return (
      <Alert tone="destructive">
        주문을 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!order)
    return (
      <p role="status" className="shop-loading">
        주문을 불러오는 중…
      </p>
    );
  return (
    <main className="shop-section ls-narrow">
      <h1 className="shop-page-title">주문 상세</h1>
      <p>
        {order.number} · {order.createdLabel}
      </p>
      <p className="mt-1 mb-8">
        {order.statusLabel} · {order.paymentLabel} · {order.fulfillmentLabel}
      </p>
      <ul className="shop-cart-list">
        {order.items.map((item) => (
          <li key={item.id}>
            {item.image && (
              <span className="ls-thumb">
                <img
                  src={item.image.thumb ?? item.image.url}
                  width={item.image.width}
                  height={item.image.height}
                  alt=""
                />
              </span>
            )}
            <div>
              <h2>{item.name}</h2>
              <p>
                {item.optionLabel} · {item.quantity}개
              </p>
              {item.planLabels.length > 0 && (
                <p>회차별 수령일 · {item.planLabels.join(", ")}</p>
              )}
            </div>
            <strong>{item.priceLabel}</strong>
          </li>
        ))}
      </ul>
      <dl className="ls-facts my-8">
        {order.deliveryLabel && (
          <div>
            <dt>받는 날</dt>
            <dd>{order.deliveryLabel}</dd>
          </div>
        )}
        {order.card && (
          <div>
            <dt>카드</dt>
            <dd className="whitespace-pre-line">
              {[order.card.to, order.card.text, order.card.from]
                .filter(Boolean)
                .join("\n")}
            </dd>
          </div>
        )}
        <div>
          <dt>상품 금액</dt>
          <dd>{order.subtotalLabel}</dd>
        </div>
        <div>
          <dt>배송비</dt>
          <dd>{order.shippingLabel}</dd>
        </div>
        <div>
          <dt>총 주문 금액</dt>
          <dd>{order.totalLabel}</dd>
        </div>
        <div>
          <dt>{order.status === "sample" ? "주문 저장" : "배송지"}</dt>
          <dd>
            {order.status === "sample"
              ? "이 브라우저에만 저장했습니다. 매장에 주문을 전송하지 않았습니다."
              : [order.address.address, order.address.detail]
                  .filter(Boolean)
                  .join(" ")}
          </dd>
        </div>
        {order.shipment && (
          <div>
            <dt>배송 조회</dt>
            <dd>
              {order.shipment.carrier} {order.shipment.trackingNumber} ·{" "}
              {order.shipment.statusLabel}
            </dd>
          </div>
        )}
      </dl>
      {state.error && <Alert tone="destructive">{state.error}</Alert>}
      {order.paymentStatus === "unpaid" && order.status !== "cancelled" && (
        <Button
          variant="outline"
          disabled={state.busy}
          onClick={() => void state.actions.cancel(order.id)}
        >
          미결제 주문 취소
        </Button>
      )}
    </main>
  );
}
