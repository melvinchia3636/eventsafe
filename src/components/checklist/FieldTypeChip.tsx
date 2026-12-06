import { FIELD_TYPES, ChecklistFieldTypeRegistry } from "../../lib/data";
import { Chip, Icon, cn } from "../ui";

export function FieldTypeChip({
  type,
  className,
  showLabel = true,
}: {
  type: string;
  className?: string;
  showLabel?: boolean;
}) {
  const meta = ChecklistFieldTypeRegistry.get(FIELD_TYPES, type);
  return (
    <Chip className={cn("text-[10px]", className)}>
      <Icon icon={meta?.icon ?? "tabler:box"} className="h-3 w-3" />
      {showLabel ? (meta?.label ?? type) : null}
    </Chip>
  );
}
