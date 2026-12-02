import { useId } from "react";
import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";
import { Field } from "./Field";
import { inputClass } from "./inputStyles";

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: ReactNode;
  right?: ReactNode;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  fieldClassName?: string;
};

export function TextInput({
  label,
  right,
  hint,
  error,
  required,
  fieldClassName,
  id,
  className,
  ...props
}: TextInputProps) {
  const generated = useId();
  const inputId = id ?? generated;
  return (
    <Field
      label={label}
      right={right}
      hint={hint}
      error={error}
      required={required}
      htmlFor={inputId}
      className={fieldClassName}
    >
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        className={cn(
          inputClass,
          error && "border-danger text-danger placeholder:text-danger/60 focus:ring-danger/20",
          className,
        )}
        {...props}
      />
    </Field>
  );
}
