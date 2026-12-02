import type { ReactNode } from "react";
import { cn } from "./cn";

type FieldProps = {
  label?: ReactNode;
  right?: ReactNode;
  hint?: ReactNode;
  error?: string;
  htmlFor?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
};

export function Field({
  label,
  right,
  hint,
  error,
  htmlFor,
  required,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {(label || right) && (
        <div className="flex items-center justify-between gap-2">
          {label ? (
            <label htmlFor={htmlFor} className="text-[12px] font-medium">
              {label}
              {required ? (
                <span className="ml-0.5 text-danger" aria-hidden="true">
                  *
                </span>
              ) : null}
            </label>
          ) : (
            <span />
          )}
          {right}
        </div>
      )}
      {children}
      {hint && !error ? <span className="text-[11px] text-muted">{hint}</span> : null}
      {error ? (
        <span className="flex items-center gap-1 text-[11px] font-medium text-danger" role="alert">
          <span aria-hidden="true">⚠</span> {error}
        </span>
      ) : null}
    </div>
  );
}
