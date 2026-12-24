"use client";
import { Button } from "@/lib/components/ui/button";
import type { StorefrontView } from "@/lib/storefront";

/** 꽃 색 고르기. 고른 색을 한 번 더 누르면 풀린다. */
export function ColorPicker({
  colors,
  value,
  onChange,
}: {
  colors: StorefrontView["colors"];
  value: string;
  onChange(color: string): void;
}) {
  if (!colors.length) return null;
  return (
    <div className="ls-colors" role="group" aria-label="꽃 색">
      {colors.map(({ name, color }) => (
        <Button
          key={name}
          variant="plain"
          size="none"
          aria-pressed={value === name}
          onClick={() => onChange(value === name ? "" : name)}
        >
          <i aria-hidden="true" style={{ background: color }} />
          {name}
        </Button>
      ))}
    </div>
  );
}
