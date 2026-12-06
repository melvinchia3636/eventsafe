import { cn } from "./cn";

export function ToggleSwitch({
  checked,
  onChange,
  label,
  disabled,
  className,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center border border-ink transition-colors focus:outline-none focus:ring-2 focus:ring-ink/20 disabled:cursor-not-allowed disabled:opacity-40",
        checked ? "bg-ink" : "bg-white",
        className,
      )}
    >
      <span
        className={cn(
          "pointer-events-none block h-4 w-4 transition-transform",
          checked ? "translate-x-6 bg-white" : "translate-x-1 bg-ink",
        )}
      />
    </button>
  );
}
