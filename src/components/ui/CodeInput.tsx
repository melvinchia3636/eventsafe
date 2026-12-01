import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { cn } from "./cn";
import { Field } from "./Field";

export function CodeInput({
  value,
  onChange,
  length = 6,
  label,
  hint,
  error,
  autoFocus,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  length?: number;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: string;
  autoFocus?: boolean;
  className?: string;
}) {
  const generated = useId();
  const [digits, setDigits] = useState<string[]>(() =>
    Array.from({ length }, (_, index) => value[index] ?? ""),
  );
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    setDigits((current) => {
      if (current.join("") === value) return current;
      return Array.from({ length }, (_, index) => value[index] ?? "");
    });
  }, [value, length]);

  const commit = (next: string[]) => {
    setDigits(next);
    onChange(next.join(""));
  };

  const handleChange = (index: number, rawValue: string) => {
    const raw = rawValue.replace(/\D/g, "");
    const next = [...digits];
    if (!raw) {
      next[index] = "";
      commit(next);
      return;
    }
    let cursor = index;
    for (const digit of raw) {
      if (cursor >= length) break;
      next[cursor] = digit;
      cursor += 1;
    }
    commit(next);
    refs.current[Math.min(cursor, length - 1)]?.focus();
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      const next = [...digits];
      if (next[index]) {
        next[index] = "";
        commit(next);
      } else if (index > 0) {
        next[index - 1] = "";
        commit(next);
        refs.current[index - 1]?.focus();
      }
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      refs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < length - 1) {
      event.preventDefault();
      refs.current[index + 1]?.focus();
    } else if (event.key === "Delete") {
      event.preventDefault();
      const next = [...digits];
      next[index] = "";
      commit(next);
    }
  };

  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      htmlFor={`${generated}-0`}
      className={className}
    >
      <div className="flex gap-2">
        {digits.map((digit, index) => (
          <input
            key={index}
            id={`${generated}-${index}`}
            ref={(element) => {
              refs.current[index] = element;
            }}
            value={digit}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onFocus={(event) => event.target.select()}
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={Boolean(error)}
            autoFocus={Boolean(autoFocus) && index === 0}
            className={cn(
              "h-12 w-full min-w-0 border bg-white text-center text-[18px] font-semibold focus:outline-none focus:ring-2",
              error
                ? "border-danger text-danger focus:ring-danger/20"
                : "border-ink text-ink focus:ring-ink/10",
            )}
          />
        ))}
      </div>
    </Field>
  );
}
