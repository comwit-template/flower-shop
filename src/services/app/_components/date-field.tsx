"use client";
import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { useMobile } from "@comwit/ui";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";
import { Button } from "@/lib/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/lib/components/ui/popover";
import {
  dateLabel,
  type DateProblem,
  type DeliveryRules,
} from "@/lib/delivery";
import { Calendar } from "./calendar";

/** 고른 날을 글자로 보여 주고, 누르면 달력을 연다. 휴대폰에서는 아래에서 올라온다. */
export function DateField({
  rules,
  date,
  check,
  onChange,
  children,
}: {
  rules: DeliveryRules;
  date: string | null;
  check(date: string): DateProblem | null;
  onChange(date: string): void;
  children?: ReactNode;
}) {
  const { isMobile } = useMobile();
  const [open, setOpen] = useState(false);
  const label = date ? dateLabel(date) : "받는 날 고르기";
  const trigger = (
    <Button
      variant="plain"
      size="none"
      className="ls-date"
      aria-label={`받는 날 ${label}, 바꾸기`}
      onClick={isMobile ? () => setOpen(true) : undefined}
    >
      {label}
      <ChevronDown aria-hidden="true" />
    </Button>
  );
  const calendar = (
    <Calendar
      rules={rules}
      date={date}
      check={check}
      onChange={(day) => {
        onChange(day);
        setOpen(false);
      }}
    />
  );
  return isMobile ? (
    <>
      {trigger}
      {children}
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent aria-describedby={undefined}>
          <BottomSheetHeader>
            <BottomSheetTitle>받는 날</BottomSheetTitle>
          </BottomSheetHeader>
          <div className="min-h-0 overflow-y-auto px-5 pb-6">{calendar}</div>
        </BottomSheetContent>
      </BottomSheet>
    </>
  ) : (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      {children}
      <PopoverContent
        align="start"
        sideOffset={10}
        className="ls-popover w-[356px] p-5"
      >
        {calendar}
      </PopoverContent>
    </Popover>
  );
}
