"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { useNow } from "@/lib/clock";
import {
  addDays,
  dateLabel,
  kstToday,
  problemLabel,
  rulesLabel,
  WEEKDAYS,
  weekdayOf,
  type DateProblem,
  type DeliveryRules,
} from "@/lib/delivery";

const firstOf = (date: string) => date.slice(0, 8) + "01";
const nextMonth = (date: string) => firstOf(addDays(firstOf(date), 31));

/** 받는 날 달력. 쉬는 날, 지난 날, 마감한 날은 눌리지 않는다. */
export function Calendar({
  rules,
  date,
  check,
  note,
  onChange,
}: {
  rules: DeliveryRules;
  date: string | null;
  /** 이 날 받을 수 없는 이유. */
  check(date: string): DateProblem | null;
  /** 날짜 아래에 작게 붙이는 말. */
  note?(date: string): string;
  onChange(date: string): void;
}) {
  const today = kstToday(useNow());
  const last = addDays(today, rules.days);
  const shown = firstOf(date ?? today);
  // 달을 넘겨 보다가 날을 고르면 고른 날의 달로 돌아간다.
  const [turned, setTurned] = useState({ from: shown, month: shown });
  const month = turned.from === shown ? turned.month : shown;
  const turn = (to: string) => setTurned({ from: shown, month: to });
  const next = nextMonth(month);
  const days = Array.from(
    { length: Number(addDays(next, -1).slice(8)) },
    (_, i) => addDays(month, i),
  );
  return (
    <div className="ls-calendar">
      <div className="ls-calendar-head">
        <Button
          variant="plain"
          size="none"
          aria-label="이전 달"
          disabled={month <= firstOf(today)}
          onClick={() => turn(firstOf(addDays(month, -1)))}
        >
          <ArrowLeft />
        </Button>
        <strong aria-live="polite">
          {month.slice(0, 4)}년 {Number(month.slice(5, 7))}월
        </strong>
        <Button
          variant="plain"
          size="none"
          aria-label="다음 달"
          disabled={next > last}
          onClick={() => turn(next)}
        >
          <ArrowRight />
        </Button>
      </div>
      <div className="ls-calendar-week" aria-hidden="true">
        {WEEKDAYS.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <div className="ls-calendar-days" role="group" aria-label="받는 날">
        {days.map((day, index) => {
          const problem = check(day);
          return (
            <Button
              key={day}
              variant="plain"
              size="none"
              style={
                index ? undefined : { gridColumnStart: weekdayOf(day) + 1 }
              }
              aria-pressed={day === date}
              aria-current={day === today ? "date" : undefined}
              aria-label={`${dateLabel(day)}, ${problem ? problemLabel(problem, rules) : "받을 수 있어요"}`}
              disabled={Boolean(problem)}
              onClick={() => onChange(day)}
            >
              <b>{Number(day.slice(8))}</b>
              {note && !problem && <small>{note(day)}</small>}
            </Button>
          );
        })}
      </div>
      <p className="ls-calendar-rules">{rulesLabel(rules)}</p>
    </div>
  );
}
