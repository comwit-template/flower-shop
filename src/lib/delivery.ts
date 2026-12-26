import { z } from "zod";

/**
 * 받는 날과 카드의 규칙. 화면, 견본 주문, 서버 주문이 모두 이 파일로 판단한다.
 * 날짜는 한국 시간의 `YYYY-MM-DD`, 지금은 밀리초로 받는다. 손님 컴퓨터의 시간대는 쓰지 않는다.
 */
const DAY = 86_400_000;
const KST = 9 * 3_600_000;
const utc = (date: string) => Date.parse(date + "T00:00:00Z");

export const addDays = (date: string, days: number) =>
  new Date(utc(date) + days * DAY).toISOString().slice(0, 10);
export const weekdayOf = (date: string) => new Date(utc(date)).getUTCDay();
export const monthOf = (date: string) => Number(date.slice(5, 7));
export const kstToday = (now: number) =>
  new Date(now + KST).toISOString().slice(0, 10);

export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "받는 날을 골라 주세요.")
  .refine(
    (date) => !Number.isNaN(utc(date)) && addDays(date, 0) === date,
    "유효한 날짜를 선택해 주세요.",
  );
const weekdays = z.array(z.number().int().min(0).max(6));

/** 가게가 정하는 배송 규칙. 홈 문서에 저장하고 관리자 「연결 설정」에서 고친다. */
export const deliverySchema = z.object({
  /** 이 시각까지 받은 주문만 그날 준비한다(한국 시간). */
  cutoff: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .default("14:00"),
  /** 매주 쉬는 요일. 0 이 일요일이다. */
  closedWeekdays: weekdays.max(6, "하루는 열어야 해요.").default([]),
  /** 따로 쉬는 날. */
  closedDates: z.array(dateSchema).max(100).default([]),
  /** 오늘부터 며칠 뒤까지 고를 수 있는지. */
  days: z.number().int().min(7).max(120).default(45),
  /** 배송하는 지역과 방법. 비우면 나오지 않는다. */
  area: z.string().trim().max(120).default(""),
});
export type DeliveryRules = z.infer<typeof deliverySchema>;

/** 꽃마다 다른 조건. 비운 배열은 제한이 없다는 뜻이다. */
export type FlowerDays = {
  leadDays: number;
  months: number[];
  weekdays: number[];
};

export const isOpen = (rules: DeliveryRules, date: string) =>
  !rules.closedWeekdays.includes(weekdayOf(date)) &&
  !rules.closedDates.includes(date);

/** 이 날 받으려면 언제까지 주문해야 하는지. 준비에 걸리는 날은 가게를 여는 날만 센다. */
export function orderBy(rules: DeliveryRules, date: string, leadDays = 0) {
  let day = date;
  for (let left = leadDays, tries = 0; left > 0 && tries < 400; tries++) {
    day = addDays(day, -1);
    if (isOpen(rules, day)) left -= 1;
  }
  return Date.parse(`${day}T${rules.cutoff}:00+09:00`);
}

export type DateProblem =
  "past" | "far" | "closed" | "season" | "weekday" | "cutoff";

/** 이 날 받을 수 없는 이유. 받을 수 있으면 null. */
export function dateProblem(
  rules: DeliveryRules,
  date: string,
  now: number,
  flower?: FlowerDays,
): DateProblem | null {
  const today = kstToday(now);
  if (date < today) return "past";
  if (date > addDays(today, rules.days)) return "far";
  if (!isOpen(rules, date)) return "closed";
  if (flower?.months.length && !flower.months.includes(monthOf(date)))
    return "season";
  if (flower?.weekdays.length && !flower.weekdays.includes(weekdayOf(date)))
    return "weekday";
  if (now >= orderBy(rules, date, flower?.leadDays)) return "cutoff";
  return null;
}

/** 가장 빨리 받을 수 있는 날. 고를 수 있는 기간 안에 없으면 null. */
export function firstDate(
  rules: DeliveryRules,
  now: number,
  flower?: FlowerDays,
): string | null {
  const today = kstToday(now);
  for (let i = 0; i <= rules.days; i++) {
    const date = addDays(today, i);
    if (!dateProblem(rules, date, now, flower)) return date;
  }
  return null;
}

/** 정기구독이 가는 날. 쉬는 날이면 다음 여는 날로 미룬다. */
export function planDates(
  rules: DeliveryRules,
  first: string,
  plan: { times: number; every: number } | undefined,
): string[] {
  const dates = [first];
  for (let i = 1; i < (plan?.times ?? 1); i++) {
    let next = addDays(first, i * plan!.every);
    if (next <= dates[i - 1]) next = addDays(dates[i - 1], 1);
    for (let tries = 0; !isOpen(rules, next) && tries < 400; tries++)
      next = addDays(next, 1);
    dates.push(next);
  }
  return dates;
}

export const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"] as const;
export const dateLabel = (date: string) =>
  `${monthOf(date)}월 ${Number(date.slice(8))}일 ${WEEKDAYS[weekdayOf(date)]}요일`;
export const shortDate = (date: string) =>
  `${monthOf(date)}.${Number(date.slice(8))} ${WEEKDAYS[weekdayOf(date)]}`;
export const weekdaysLabel = (days: number[]) =>
  days
    .toSorted((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
    .map((day) => WEEKDAYS[day])
    .join("·");
export function timeLabel(time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return `${hour < 12 ? "오전" : "오후"} ${hour % 12 || 12}시${minute ? ` ${minute}분` : ""}`;
}
/** 이어진 달을 묶는다. [12, 1, 2, 3] → "12월–3월" */
export function monthsLabel(months: number[]) {
  if (!months.length || months.length === 12) return "";
  const has = (month: number) => months.includes(((month + 11) % 12) + 1);
  return months
    .filter((month) => !has(month - 1))
    .toSorted((a, b) => a - b)
    .map((start) => {
      let end = start;
      while (has(end + 1)) end += 1;
      const last = ((end - 1) % 12) + 1;
      return start === last ? `${start}월` : `${start}월–${last}월`;
    })
    .join(", ");
}

export function problemLabel(
  problem: DateProblem,
  rules: DeliveryRules,
  flower?: FlowerDays,
): string {
  switch (problem) {
    case "past":
      return "이미 지난 날짜입니다";
    case "far":
      return `${rules.days}일 이내의 날짜만 선택할 수 있습니다`;
    case "closed":
      return "매장이 쉬는 날입니다";
    case "season":
      return `${monthsLabel(flower?.months ?? [])}에만 받을 수 있습니다`;
    case "weekday":
      return `${weekdaysLabel(flower?.weekdays ?? [])}요일에만 받을 수 있습니다`;
    case "cutoff":
      return "선택한 수령일의 주문 마감 시간이 지났습니다";
  }
}

/** 달력 아래와 주문서에 쓰는 가게 규칙 한 줄. */
export const rulesLabel = (rules: DeliveryRules) =>
  [
    `당일 수령 주문 마감 ${timeLabel(rules.cutoff)}`,
    rules.closedWeekdays.length &&
      `${weekdaysLabel(rules.closedWeekdays)}요일 휴무`,
  ]
    .filter(Boolean)
    .join(" · ");

/** 수령일과 구별해 주문 마감 일시를 표시한다. */
export function orderByLabel(
  rules: DeliveryRules,
  date: string,
  leadDays: number,
) {
  const day = kstToday(orderBy(rules, date, leadDays));
  return `주문 마감 ${dateLabel(day)} ${timeLabel(rules.cutoff)}`;
}

/** 카드에 쓸 수 있는 글자 수. 카드 사진 위에 다 들어가는 만큼이다. */
export const CARD = { text: 80, lines: 4, name: 12 } as const;
export const letters = (text: string) => [...text].length;
const cardName = z
  .string()
  .trim()
  .refine(
    (text) => letters(text) <= CARD.name && !text.includes("\n"),
    `이름은 각각 ${CARD.name}자까지 입력할 수 있습니다.`,
  );
export const cardSchema = z.object({
  to: cardName.default(""),
  text: z
    .string()
    .transform((text) => text.replaceAll(/\r\n?/g, "\n").trim())
    .refine((text) => text.length > 0, "카드에 쓸 글을 적어 주세요.")
    .refine(
      (text) => letters(text) <= CARD.text,
      `카드 문구는 ${CARD.text}자까지 입력할 수 있습니다.`,
    )
    .refine(
      (text) => text.split("\n").length <= CARD.lines,
      `카드 문구는 ${CARD.lines}줄까지 입력할 수 있습니다.`,
    ),
  from: cardName.default(""),
});
export type Card = z.infer<typeof cardSchema>;
export const emptyCard: Card = { to: "", text: "", from: "" };
export const cardIsEmpty = (card: Card) =>
  !card.to.trim() && !card.text.trim() && !card.from.trim();
/** 카드가 비었거나 규칙에 맞으면 null, 아니면 고칠 점. */
export const cardProblem = (card: Card): string | null =>
  cardIsEmpty(card)
    ? null
    : (cardSchema.safeParse(card).error?.issues[0]?.message ?? null);

/** 주문에 함께 보내는 받는 날과 카드. 카드를 쓰지 않으면 null. */
export const giftSchema = z.object({
  date: dateSchema,
  card: cardSchema.nullable().default(null),
});
export type GiftInput = z.infer<typeof giftSchema>;

/** 주문한 꽃을 모두 이 날 보낼 수 있는지. 처음 걸리는 이유를 돌려준다. */
export function giftProblem(
  rules: DeliveryRules,
  date: string,
  now: number,
  flowers: ({ name: string } & FlowerDays)[],
): string | null {
  const shop = dateProblem(rules, date, now);
  if (shop) return `${problemLabel(shop, rules)}. 받는 날을 다시 골라 주세요.`;
  for (const flower of flowers) {
    const problem = dateProblem(rules, date, now, flower);
    if (problem)
      return `${flower.name}: ${problemLabel(problem, rules, flower)}. 받는 날을 바꿔 주세요.`;
  }
  return null;
}
