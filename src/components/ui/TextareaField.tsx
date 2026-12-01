import { useId } from "react";
import type { TextareaHTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";
import { Field } from "./Field";
import { inputClass } from "./inputStyles";

type TextareaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: ReactNode;
  right?: ReactNode;
  hint?: ReactNode;
  error?: string;
  fieldClassName?: string;
};

export function TextareaField({
  label,
  right,
  hint,
  error,
  fieldClassName,
  id,
  className,
  ...props
}: TextareaFieldProps) {
  const generated = useId();
  const areaId = id ?? generated;
  return (
    <Field
      label={label}
      right={right}
      hint={hint}
      error={error}
      htmlFor={areaId}
      className={fieldClassName}
    >
      <textarea
        id={areaId}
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
