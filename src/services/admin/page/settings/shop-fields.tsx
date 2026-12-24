"use client";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { WEEKDAYS } from "@/lib/delivery";
import type { StorefrontInput } from "@/lib/storefront";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import { ImageField } from "@/services/admin/_components";

type Fields = Pick<StorefrontInput, "colors" | "delivery" | "card" | "notes">;
const without = <T,>(items: T[], index: number) =>
  items.filter((_, i) => i !== index);
const replace = <T,>(items: T[], index: number, patch: Partial<T>) =>
  items.map((item, i) => (i === index ? { ...item, ...patch } : item));
function up<T>(items: T[], index: number) {
  const next = [...items];
  [next[index - 1], next[index]] = [next[index], next[index - 1]];
  return next;
}

/** 받는 날 규칙, 꽃 색, 카드 사진, 가게의 하루. */
export function ShopFields({
  draft,
  onChange,
}: {
  draft: Fields;
  onChange(patch: Partial<Fields>): void;
}) {
  const { colors, delivery, card, notes } = draft;
  const rule = (patch: Partial<Fields["delivery"]>) =>
    onChange({ delivery: { ...delivery, ...patch } });
  return (
    <>
      <Group
        title="받는 날"
        help="달력과 주문을 함께 막습니다. 바꾸면 그다음 주문부터 적용되고, 이미 받은 주문의 날짜는 그대로입니다."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="주문 마감 시각"
            helperText="한국 시간입니다. 이 시각까지 받은 주문만 그날 준비합니다."
          >
            <Input
              type="time"
              value={delivery.cutoff}
              onChange={(event) => rule({ cutoff: event.target.value })}
              required
            />
          </TextField>
          <TextField
            label="며칠 뒤까지 받을지"
            helperText="7일부터 120일까지입니다."
          >
            <Input
              type="number"
              min={7}
              max={120}
              value={delivery.days}
              onChange={(event) => rule({ days: Number(event.target.value) })}
              required
            />
          </TextField>
        </div>
        <div className="space-y-2">
          <p className="text-label">매주 쉬는 요일</p>
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((name, day) => {
              const closed = delivery.closedWeekdays.includes(day);
              return (
                <Button
                  key={name}
                  type="button"
                  size="sm"
                  variant={closed ? "default" : "outline"}
                  aria-pressed={closed}
                  aria-label={`${name}요일`}
                  onClick={() =>
                    rule({
                      closedWeekdays: closed
                        ? delivery.closedWeekdays.filter((item) => item !== day)
                        : [...delivery.closedWeekdays, day],
                    })
                  }
                >
                  {name}
                </Button>
              );
            })}
          </div>
        </div>
        <TextField label="따로 쉬는 날 추가">
          <Input
            type="date"
            value=""
            onChange={(event) => {
              const date = event.target.value;
              if (date && !delivery.closedDates.includes(date))
                rule({
                  closedDates: [...delivery.closedDates, date].toSorted(),
                });
            }}
          />
        </TextField>
        {delivery.closedDates.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {delivery.closedDates.map((date) => (
              <Button
                key={date}
                type="button"
                size="sm"
                variant="outline"
                aria-label={`${date} 쉬는 날에서 빼기`}
                onClick={() =>
                  rule({
                    closedDates: delivery.closedDates.filter(
                      (item) => item !== date,
                    ),
                  })
                }
              >
                {date} <Trash2 />
              </Button>
            ))}
          </div>
        )}
        <TextField
          label="배송 지역과 방법"
          helperText="구매 단추 위에 나옵니다. 비우면 나오지 않습니다."
        >
          <Input
            value={delivery.area}
            maxLength={120}
            onChange={(event) => rule({ area: event.target.value })}
          />
        </TextField>
      </Group>

      <Group
        title="꽃 색"
        help="홈, 목록, 받는 날 고르기에 나옵니다. 상품 수정에서 같은 이름을 고르면 이어집니다."
      >
        {colors.map((item, index) => (
          <Row
            key={index}
            label={`색 ${index + 1}`}
            first={index === 0}
            last={index === colors.length - 1}
            onUp={() => onChange({ colors: up(colors, index) })}
            onDown={() => onChange({ colors: up(colors, index + 1) })}
            onRemove={() => onChange({ colors: without(colors, index) })}
          >
            <Input
              bare
              type="color"
              aria-label={`색 ${index + 1}`}
              className="size-9 cursor-pointer rounded-control"
              value={item.color}
              onChange={(event) =>
                onChange({
                  colors: replace(colors, index, { color: event.target.value }),
                })
              }
            />
            <Input
              aria-label={`색 ${index + 1} 이름`}
              placeholder="분홍"
              maxLength={20}
              value={item.name}
              onChange={(event) =>
                onChange({
                  colors: replace(colors, index, { name: event.target.value }),
                })
              }
            />
          </Row>
        ))}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={colors.length >= 12}
          onClick={() =>
            onChange({ colors: [...colors, { name: "", color: "#e7b3aa" }] })
          }
        >
          색 추가
        </Button>
      </Group>

      <Group
        title="카드 사진"
        help="빈 카드가 정면으로 놓인 세로 4:5 사진입니다. 카드 글이 이 위에 놓입니다. 없으면 적는 칸만 나옵니다."
      >
        {card && (
          <div className="flex flex-wrap items-start gap-4">
            <div className="relative w-40 shrink-0">
              <img
                src={card.image.thumb ?? card.image.url}
                width={card.image.width}
                height={card.image.height}
                alt=""
                className="w-full"
              />
              <span
                className="absolute h-[34%] border border-dashed border-primary"
                style={{
                  left: `${card.left}%`,
                  top: `${card.top}%`,
                  width: `${card.width}%`,
                }}
              />
            </div>
            <div className="grid flex-1 gap-3">
              {(
                [
                  ["left", "왼쪽에서(%)", 0],
                  ["top", "위에서(%)", 0],
                  ["width", "너비(%)", 20],
                ] as const
              ).map(([key, label, min]) => (
                <TextField key={key} label={label}>
                  <Input
                    type="number"
                    min={min}
                    max={100}
                    value={card[key]}
                    onChange={(event) =>
                      onChange({
                        card: { ...card, [key]: Number(event.target.value) },
                      })
                    }
                  />
                </TextField>
              ))}
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => onChange({ card: undefined })}
              >
                카드 사진 제거
              </Button>
            </div>
          </div>
        )}
        <ImageField
          label={card ? "카드 사진 바꾸기" : "카드 사진"}
          helperText="점선이 글이 놓일 자리입니다. 카드 안에 들어오게 맞추세요."
          onImage={(image) =>
            onChange({ card: { left: 14, top: 49, width: 72, ...card, image } })
          }
        />
      </Group>

      <Group
        title="가게의 하루"
        help="홈 아래쪽에 한 줄로 놓입니다. 첫 사진은 가로 3:2, 나머지는 세로 4:5가 좋습니다."
      >
        {notes.map((note, index) => (
          <Row
            key={note.image.url + index}
            label={`사진 ${index + 1}`}
            first={index === 0}
            last={index === notes.length - 1}
            onUp={() => onChange({ notes: up(notes, index) })}
            onDown={() => onChange({ notes: up(notes, index + 1) })}
            onRemove={() => onChange({ notes: without(notes, index) })}
          >
            <img
              src={note.image.thumb ?? note.image.url}
              width={note.image.width}
              height={note.image.height}
              alt=""
              className="h-20 w-auto rounded-control"
            />
            <div className="flex-1 space-y-2">
              <Input
                aria-label={`사진 ${index + 1} 제목`}
                placeholder="제목"
                maxLength={60}
                value={note.title}
                onChange={(event) =>
                  onChange({
                    notes: replace(notes, index, { title: event.target.value }),
                  })
                }
              />
              <Input
                aria-label={`사진 ${index + 1} 글`}
                placeholder="한 문장"
                maxLength={200}
                value={note.text}
                onChange={(event) =>
                  onChange({
                    notes: replace(notes, index, { text: event.target.value }),
                  })
                }
              />
            </div>
          </Row>
        ))}
        <ImageField
          label="사진 추가"
          disabled={notes.length >= 6}
          onImage={(image) =>
            onChange({ notes: [...notes, { image, title: "", text: "" }] })
          }
        />
      </Group>
    </>
  );
}

function Group({
  title,
  help,
  children,
}: {
  title: string;
  help: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3 rounded-card border border-border p-4">
      <h3 className="text-title-md">{title}</h3>
      <p className="text-body-sm text-muted-foreground">{help}</p>
      {children}
    </section>
  );
}

function Row({
  label,
  first,
  last,
  onUp,
  onDown,
  onRemove,
  children,
}: {
  label: string;
  first: boolean;
  last: boolean;
  onUp(): void;
  onDown(): void;
  onRemove(): void;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center gap-3">
      {children}
      <div className="ml-auto flex shrink-0">
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`${label} 위로`}
          disabled={first}
          onClick={onUp}
        >
          <ArrowUp />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`${label} 아래로`}
          disabled={last}
          onClick={onDown}
        >
          <ArrowDown />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={`${label} 제거`}
          onClick={onRemove}
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}
