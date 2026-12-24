"use client";
import type { ReactNode } from "react";
import { Trash2 } from "lucide-react";
import type { ProductDetail, ProductInput } from "@/lib/commerce";
import { WEEKDAYS } from "@/lib/delivery";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";

const toggle = (items: number[], item: number) =>
  items.includes(item)
    ? items.filter((value) => value !== item)
    : [...items, item];

/** 꽃마다 다른 보내는 날과 정기구독. 달력과 주문이 이 값으로 막는다. */
export function DayFields({
  draft,
  onChange,
}: {
  draft: ProductInput;
  onChange(patch: Partial<ProductDetail>): void;
}) {
  const { leadDays, months, weekdays, plans } = draft.detail;
  const values = [
    ...new Set(
      draft.skus.flatMap((sku) => sku.options.map((option) => option.value)),
    ),
  ].filter((value) => value && !plans.some((plan) => plan.value === value));
  return (
    <>
      <section className="space-y-3">
        <h3 className="text-title-md">보내는 날</h3>
        <TextField
          label="준비에 걸리는 날"
          helperText="0이면 마감 전 주문을 당일에 보냅니다. 가게를 여는 날만 셉니다."
        >
          <Input
            type="number"
            min={0}
            max={14}
            className="max-w-24"
            value={leadDays}
            onChange={(event) =>
              onChange({ leadDays: Number(event.target.value) })
            }
          />
        </TextField>
        <Choices label="나오는 달. 고르지 않으면 일 년 내내">
          {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
            <Choice
              key={month}
              pressed={months.includes(month)}
              onClick={() => onChange({ months: toggle(months, month) })}
            >
              {month}월
            </Choice>
          ))}
        </Choices>
        <Choices label="보내는 요일. 고르지 않으면 가게를 여는 날마다">
          {WEEKDAYS.map((name, day) => (
            <Choice
              key={name}
              pressed={weekdays.includes(day)}
              onClick={() => onChange({ weekdays: toggle(weekdays, day) })}
            >
              {name}
            </Choice>
          ))}
        </Choices>
      </section>

      <section className="space-y-3">
        <h3 className="text-title-md">정기구독</h3>
        {plans.map((plan, index) => (
          <div key={plan.value} className="flex flex-wrap items-center gap-2">
            <span className="min-w-28 text-body">{plan.value}</span>
            <Input
              type="number"
              min={1}
              max={60}
              className="w-20"
              aria-label={`${plan.value} 간격`}
              value={plan.every}
              onChange={(event) =>
                onChange({
                  plans: plans.map((item, i) =>
                    i === index
                      ? { ...item, every: Number(event.target.value) }
                      : item,
                  ),
                })
              }
            />
            일마다
            <Input
              type="number"
              min={2}
              max={12}
              className="w-20"
              aria-label={`${plan.value} 횟수`}
              value={plan.times}
              onChange={(event) =>
                onChange({
                  plans: plans.map((item, i) =>
                    i === index
                      ? { ...item, times: Number(event.target.value) }
                      : item,
                  ),
                })
              }
            />
            번
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={`${plan.value} 구독에서 빼기`}
              onClick={() =>
                onChange({ plans: plans.filter((_, i) => i !== index) })
              }
            >
              <Trash2 />
            </Button>
          </div>
        ))}
        {values.length > 0 && plans.length < 10 && (
          <div className="flex flex-wrap gap-2">
            {values.map((value) => (
              <Button
                key={value}
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  onChange({
                    plans: [...plans, { value, times: 4, every: 14 }],
                  })
                }
              >
                {value} 추가
              </Button>
            ))}
          </div>
        )}
        <p className="text-body-sm text-muted-foreground">
          SKU 옵션 값마다 며칠 간격으로 몇 번 보낼지 정합니다. 값은 횟수를 모두
          더한 가격으로 적으세요. 한 번 결제하고 끝나며 자동으로 다시 결제하지
          않습니다. 하나라도 있으면 「정기구독」 화면에 나옵니다.
        </p>
      </section>
    </>
  );
}

function Choices({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-label">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Choice({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick(): void;
  children: ReactNode;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant={pressed ? "default" : "outline"}
      aria-pressed={pressed}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}
