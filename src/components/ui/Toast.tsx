import { useStore, type ToastVariant } from "../../lib/react/store";
import { Icon } from "./Icon";
import { cn } from "./cn";

const VARIANTS: Record<ToastVariant, { icon: string; className: string }> = {
  info: { icon: "tabler:info-circle", className: "border-info bg-info-soft text-info" },
  success: { icon: "tabler:circle-check", className: "border-success bg-success-soft text-success" },
  warning: { icon: "tabler:alert-triangle", className: "border-warning bg-warning-soft text-warning" },
  error: { icon: "tabler:alert-triangle", className: "border-danger bg-danger-soft text-danger" },
};

export function Toast() {
  const { toast } = useStore();
  if (!toast) return null;
  const meta = VARIANTS[toast.variant];
  return (
    <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
      <div
        role="status"
        className={cn(
          "flex items-center gap-2 border px-5 py-3 text-sm shadow-lg",
          meta.className,
        )}
      >
        <Icon icon={meta.icon} className="h-4 w-4 shrink-0" />
        {toast.message}
      </div>
    </div>
  );
}
