import { expect, it } from "vitest";
import {
  cardProblem,
  CARD,
  cardSchema,
  dateProblem,
  dateSchema,
  deliverySchema,
  firstDate,
  giftProblem,
  giftSchema,
  kstToday,
  monthsLabel,
  orderBy,
  orderByLabel,
  planDates,
  timeLabel,
  weekdaysLabel,
} from "@/lib/delivery";

/** 2027-03-10 은 수요일. 일요일은 쉬고 오후 2시에 마감한다. */
const rules = deliverySchema.parse({
  cutoff: "14:00",
  closedWeekdays: [0],
  closedDates: ["2027-03-12"],
  days: 30,
});
const at = (kst: string) => Date.parse(kst + "+09:00");
const flower = (patch = {}) => ({
  leadDays: 0,
  months: [] as number[],
  weekdays: [] as number[],
  ...patch,
});

it("counts days in Korean time whatever the machine's time zone is", () => {
  expect(kstToday(Date.parse("2027-03-09T14:59:59Z"))).toBe("2027-03-09");
  expect(kstToday(Date.parse("2027-03-09T15:00:00Z"))).toBe("2027-03-10");
  // 자정 직후에도 어제는 지난 날이고 오늘은 아직 주문할 수 있다.
  const midnight = at("2027-03-10T00:00:00");
  expect(dateProblem(rules, "2027-03-09", midnight)).toBe("past");
  expect(dateProblem(rules, "2027-03-10", midnight)).toBeNull();
});

it("labels the order deadline separately from the requested arrival date", () => {
  expect(orderByLabel(rules, "2027-03-15", 1)).toBe(
    "주문 마감 3월 13일 토요일 오후 2시",
  );
});

it("closes the day exactly at the cutoff", () => {
  const day = "2027-03-10";
  expect(dateProblem(rules, day, at("2027-03-10T13:59:59"))).toBeNull();
  expect(dateProblem(rules, day, at("2027-03-10T14:00:00"))).toBe("cutoff");
});

it("refuses closed weekdays, closed dates and dates too far ahead", () => {
  const now = at("2027-03-10T10:00:00");
  expect(dateProblem(rules, "2027-03-14", now)).toBe("closed");
  expect(dateProblem(rules, "2027-03-12", now)).toBe("closed");
  expect(dateProblem(rules, "2027-04-09", now)).toBeNull();
  expect(dateProblem(rules, "2027-04-10", now)).toBe("far");
});

it("counts preparation days only on days the shop is open", () => {
  // 금요일(12일)이 쉬는 날이라 토요일 꽃은 목요일 마감까지 주문한다.
  expect(orderBy(rules, "2027-03-13", 1)).toBe(at("2027-03-11T14:00:00"));
  // 월요일 꽃은 일요일을 건너뛰어 토요일 마감까지다.
  expect(orderBy(rules, "2027-03-15", 1)).toBe(at("2027-03-13T14:00:00"));
  const saturdayEvening = at("2027-03-13T18:00:00");
  expect(firstDate(rules, saturdayEvening, flower())).toBe("2027-03-15");
  expect(firstDate(rules, saturdayEvening, flower({ leadDays: 1 }))).toBe(
    "2027-03-16",
  );
});

it("keeps each flower to its months and weekdays", () => {
  const now = at("2027-03-10T10:00:00");
  expect(dateProblem(rules, "2027-03-11", now, flower({ months: [4] }))).toBe(
    "season",
  );
  expect(firstDate(rules, now, flower({ months: [4] }))).toBe("2027-04-01");
  expect(firstDate(rules, now, flower({ months: [9] }))).toBeNull();
  expect(dateProblem(rules, "2027-03-11", now, flower({ weekdays: [6] }))).toBe(
    "weekday",
  );
  expect(firstDate(rules, now, flower({ weekdays: [6] }))).toBe("2027-03-13");
});

it("moves a subscription delivery off a closed day without doubling one", () => {
  // 금요일마다 네 번. 첫 금요일(12일)은 쉬므로 5일에 시작하면 두 번째는 토요일이다.
  expect(planDates(rules, "2027-03-05", { times: 4, every: 7 })).toEqual([
    "2027-03-05",
    "2027-03-13",
    "2027-03-19",
    "2027-03-26",
  ]);
  const holiday = deliverySchema.parse({
    closedDates: ["2027-03-11", "2027-03-12"],
  });
  expect(planDates(holiday, "2027-03-10", { times: 3, every: 1 })).toEqual([
    "2027-03-10",
    "2027-03-13",
    "2027-03-14",
  ]);
  expect(planDates(rules, "2027-03-05", undefined)).toEqual(["2027-03-05"]);
});

it("names the flower that cannot go on the chosen day", () => {
  const now = at("2027-03-10T10:00:00");
  expect(
    giftProblem(rules, "2027-03-11", now, [
      { name: "장미", ...flower() },
      { name: "작약", ...flower({ months: [4, 5] }) },
    ]),
  ).toContain("작약: 4월–5월에만 받을 수 있습니다");
  expect(giftProblem(rules, "2027-03-14", now, [])).toContain("쉬는 날");
  expect(
    giftProblem(rules, "2027-03-11", now, [{ name: "장미", ...flower() }]),
  ).toBeNull();
});

it("accepts only real dates", () => {
  for (const date of ["", "2027-02-30", "2027-3-1", "내일", "2027-03-10T00:00"])
    expect(dateSchema.safeParse(date).success, date).toBe(false);
  expect(dateSchema.safeParse("2028-02-29").success).toBe(true);
  expect(giftSchema.safeParse({ card: null }).success).toBe(false);
});

it("limits the card by visible letters and lines", () => {
  const card = (text: string, name = "") => ({ to: name, text, from: "" });
  expect(cardProblem(card("가".repeat(CARD.text)))).toBeNull();
  expect(cardProblem(card("가".repeat(CARD.text + 1)))).toContain("80자");
  // 그림 문자 하나도 한 글자로 센다.
  expect(cardProblem(card("🌷".repeat(CARD.text)))).toBeNull();
  expect(cardProblem(card("하나\n둘\n셋\n넷"))).toBeNull();
  expect(cardProblem(card("하나\n둘\n셋\n넷\n다섯"))).toContain("4줄");
  expect(cardProblem(card("안녕", "가".repeat(CARD.name + 1)))).toContain(
    "12자",
  );
  expect(cardProblem(card("", "엄마에게"))).toContain("글을 적어");
  expect(cardProblem(card(""))).toBeNull();
  expect(cardSchema.parse(card("  첫 줄\r\n둘째 줄  ")).text).toBe(
    "첫 줄\n둘째 줄",
  );
});

it("writes months, weekdays and times the way people say them", () => {
  expect(monthsLabel([12, 1, 2, 3])).toBe("12월–3월");
  expect(monthsLabel([5])).toBe("5월");
  expect(monthsLabel([3, 4, 9, 10])).toBe("3월–4월, 9월–10월");
  expect(monthsLabel([])).toBe("");
  expect(weekdaysLabel([0, 6, 2])).toBe("화·토·일");
  expect(timeLabel("14:00")).toBe("오후 2시");
  expect(timeLabel("09:30")).toBe("오전 9시 30분");
});
