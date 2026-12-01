import { checklistItemTypeMeta } from "../../lib/itemTypes";
import { Chip, Icon, cn } from "../ui";

export function ChecklistItemType({
  type,
  className,
  showLabel = true,
}: {
  type: string;
  className?: string;
  showLabel?: boolean;
}) {
  const meta = checklistItemTypeMeta(type);
  return (
    <Chip className={cn("text-[10px]", className)}>
      <Icon icon={meta?.icon ?? "lucide:box"} className="h-3 w-3" />
      {showLabel ? (meta?.label ?? type) : null}
    </Chip>
  );
}
