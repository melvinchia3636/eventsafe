import { useId } from "react";
import type { ReactNode, SelectHTMLAttributes } from "react";
import { cn } from "./cn";
import { Field } from "./Field";
import { Icon } from "./Icon";
import { selectClass } from "./inputStyles";

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label?: ReactNode;
  right?: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  fieldClassName?: string;
};

export function SelectField({
  label,
  right,
  hint,
  error,
  required,
  fieldClassName,
  id,
  className,
  children,
  ...props
}: SelectFieldProps) {
  const generated = useId();
  const selectId = id ?? generated;
  return (
    <Field
      label={label}
      right={right}
      hint={hint}
      error={error}
      required={required}
      htmlFor={selectId}
      className={fieldClassName}
    >
      <div className="relative w-full">
        <select
          id={selectId}
          aria-invalid={Boolean(error)}
          className={cn(
            selectClass,
            "pr-9",
            error && "border-danger text-danger focus:ring-danger/20",
            className,
          )}
          {...props}
        >
          {children}
        </select>
        <Icon
          icon="tabler:chevron-down"
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
        />
      </div>
    </Field>
  );
}
