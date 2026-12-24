"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const Clock = createContext<number | null>(null);

/**
 * 서버의 지금 시각에서 시작하는 시계. 서버가 그린 화면과 브라우저의 첫 화면이 같은 시각을 써서 마감 직전에도 어긋나지 않고,
 * 컴퓨터 시계가 늦은 손님에게 이미 지난 날을 보여 주지 않는다. 주문은 서버 시각으로 다시 막는다.
 */
export function ClockProvider({
  start,
  children,
}: {
  start: number;
  children: ReactNode;
}) {
  const [now, setNow] = useState(start);
  useEffect(() => {
    const mounted = Date.now();
    const tick = () => {
      const local = Date.now();
      setNow(Math.max(start + local - mounted, local));
    };
    const timer = window.setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [start]);
  return <Clock value={now}>{children}</Clock>;
}

/** 지금(밀리초). 30초마다 바뀐다. */
export function useNow(): number {
  const [fallback] = useState(() => Date.now());
  return useContext(Clock) ?? fallback;
}
