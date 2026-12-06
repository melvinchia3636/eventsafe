import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  BackLink,
  Button,
  Chip,
  Count,
  EmptyState,
  EventIdBadge,
  Icon,
  Modal,
  TextareaField,
} from "../../components/ui";
import { FieldTypeChip } from "../../components/checklist/FieldTypeChip";
import type { OrgChecklistItem } from "../../lib/models";
import { ChecklistProgress } from "../../lib/react/checklistProgress";
import { useStore } from "../../lib/react/store";

const STATE_META = {
  NOT_CONFIRMED: { label: "Not confirmed", tone: "muted" },
  CONFIRMED: { label: "Awaiting verification", tone: "warning" },
  VERIFIED: { label: "Verified", tone: "success" },
  REJECTED: { label: "Rejected", tone: "danger" },
} as const;

function ItemStateChip({ item }: { item: OrgChecklistItem }) {
  const meta =
    STATE_META[(item.state as keyof typeof STATE_META) ?? "NOT_CONFIRMED"] ??
    STATE_META.NOT_CONFIRMED;
  return (
    <Chip tone={meta.tone}>
      <Icon
        icon={
          item.state === "VERIFIED"
            ? "tabler:checks"
            : item.state === "REJECTED"
              ? "tabler:circle-x"
              : item.state === "CONFIRMED"
                ? "tabler:clock"
                : "tabler:circle"
        }
        className="h-3 w-3"
      />
      {meta.label}
    </Chip>
  );
}

function VerificationRow({
  item,
  code,
  onVerify,
  onReject,
}: {
  item: OrgChecklistItem;
  code?: string;
  onVerify: () => void;
  onReject: () => void;
}) {
  const pending = item.state === "CONFIRMED";
  return (
    <div className="border-b border-ink/10 px-4 py-3 last:border-b-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          {code ? <div className="text-[11px] text-muted">{code}</div> : null}
          <div className="text-[13px] font-medium">{item.text}</div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
            <FieldTypeChip type={item.type} />
            {item.weight ? <span>weight {item.weight}/10</span> : null}
            {item.confirmedBy ? (
              <span className="inline-flex items-center gap-1">
                <Icon icon="tabler:check" className="h-3 w-3 text-success" />
                {item.confirmedBy}
              </span>
            ) : null}
          </div>
          {item.response ? (
            <div className="mt-2 border border-ink/15 px-3 py-2 text-[12px]">
              <span className="text-muted">Response: </span>
              {item.response}
            </div>
          ) : null}
          {item.state === "REJECTED" && item.reason ? (
            <div className="mt-2 text-[11px] text-danger">
              Rejected: {item.reason}
              {item.rejectedBy ? ` • ${item.rejectedBy}` : ""}
            </div>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-col items-end gap-2">
          <ItemStateChip item={item} />
          <div className="flex items-center gap-2">
            {pending ? (
              <>
                <Button
                  variant="primary"
                  className="h-9 px-3 text-[12px]"
                  onClick={onVerify}
                >
                  <Icon icon="tabler:checks" className="h-3.5 w-3.5" />
                  Verify
                </Button>
                <Button
                  variant="danger-ghost"
                  className="h-9 px-3 text-[12px]"
                  onClick={onReject}
                >
                  Reject…
                </Button>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function EventVerificationPage() {
  const { eventId } = useParams();
  const { orgEvents, orgChecklists, verifyOrgItem, verifyOrgItems, rejectOrgItem } =
    useStore();
  const [bulkOpen, setBulkOpen] = useState(false);
  const [rejectItem, setRejectItem] = useState<OrgChecklistItem | null>(null);
  const [reason, setReason] = useState("");

  const event = orgEvents.find((row) => row.id === eventId);
  const checklist = orgChecklists.find((row) => row.eventId === eventId);

  const progress = useMemo(
    () => (checklist ? new ChecklistProgress(checklist) : null),
    [checklist],
  );

  if (!event || !checklist) {
    return (
      <div>
        <BackLink to="/" className="mb-3">
          Back to review queues
        </BackLink>
        <EmptyState
          icon={<Icon icon="tabler:clipboard-x" className="h-8 w-8" />}
          title="Event not found"
          body="This event has no checklist waiting for verification."
        />
      </div>
    );
  }

  const pendingCount = checklist
    .items()
    .filter((item) => item.state === "CONFIRMED").length;

  return (
    <div>
      <BackLink to="/" className="mb-3">
        Back to review queues
      </BackLink>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <EventIdBadge id={event.id} />
            <Chip tone="muted">{checklist.checklistName}</Chip>
            <Chip tone="muted">{checklist.version}</Chip>
          </div>
          <h1 className="mt-2 text-[30px] font-semibold leading-tight">
            {event.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {event.company.name} • {event.date} • {event.jur}
          </p>
        </div>
        <Button
          variant="primary"
          className="h-10"
          disabled={pendingCount === 0}
          onClick={() => setBulkOpen(true)}
        >
          <Icon icon="tabler:checks" className="h-4 w-4" />
          Verify all confirmed <Count value={pendingCount} />
        </Button>
      </div>

      <section className="mt-5 border border-ink p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <span className="font-medium">
            {progress?.confirmed ?? 0} of {progress?.total ?? 0} items confirmed
            by the organizer
          </span>
          <span className="text-muted">
            {progress?.verified ?? 0} verified by compliance
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
          <span>Awaiting verification: {pendingCount}</span>
          <span>Rejected: {progress?.rejected ?? 0}</span>
          <span>Not confirmed: {progress?.notConfirmed ?? 0}</span>
        </div>
      </section>

      <div className="mt-4 flex flex-col gap-4">
        {checklist.sections.map((section) => (
          <section key={section.id} className="border border-ink">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-ink bg-wash px-4 py-2.5">
              <h2 className="text-[15px] font-semibold">{section.name}</h2>
              <span className="text-[11px] text-muted">
                {
                  section.items.filter((item) => item.state === "CONFIRMED")
                    .length
                }{" "}
                awaiting verification
              </span>
            </header>
            {section.items.map((item) => (
              <VerificationRow
                key={item.id}
                item={item}
                onVerify={() => verifyOrgItem(event.id, item.id)}
                onReject={() => {
                  setRejectItem(item);
                  setReason("");
                }}
              />
            ))}
          </section>
        ))}

        {checklist.customRiskItems.length > 0 ? (
          <section className="border-2 border-ink">
            <header className="flex items-center gap-2 border-b border-ink bg-wash px-4 py-2.5">
              <Icon icon="tabler:shield-exclamation" className="h-4 w-4" />
              <h2 className="text-[15px] font-semibold">
                Custom risk items <Count value={checklist.customRiskItems.length} />
              </h2>
            </header>
            {checklist.customRiskItems.map((item) => (
              <VerificationRow
                key={item.id}
                item={item}
                code={item.code ?? item.id}
                onVerify={() => verifyOrgItem(event.id, item.id)}
                onReject={() => {
                  setRejectItem(item);
                  setReason("");
                }}
              />
            ))}
          </section>
        ) : null}
      </div>

      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title="Verify all confirmed items"
        subtitle={event.name}
        footer={
          <>
            <Button className="h-10" onClick={() => setBulkOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              className="h-10"
              onClick={() => {
                verifyOrgItems(event.id);
                setBulkOpen(false);
              }}
            >
              <Icon icon="tabler:checks" className="h-4 w-4" />
              Verify {pendingCount} item{pendingCount === 1 ? "" : "s"}
            </Button>
          </>
        }
      >
        <p className="text-[12px] leading-5 text-muted">
          Every item the organizer has confirmed will be marked as verified in
          one action. Items that are still not confirmed or were rejected are
          left unchanged. The decisions are written to the event audit log.
        </p>
      </Modal>

      <Modal
        open={Boolean(rejectItem)}
        onClose={() => setRejectItem(null)}
        title="Reject checklist item"
        subtitle={rejectItem?.text}
        footer={
          <>
            <Button className="h-10" onClick={() => setRejectItem(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              className="h-10"
              disabled={!reason.trim()}
              onClick={() => {
                if (!rejectItem) return;
                rejectOrgItem(event.id, rejectItem.id, reason.trim());
                setRejectItem(null);
                setReason("");
              }}
            >
              <Icon icon="tabler:circle-x" className="h-4 w-4" />
              Reject item
            </Button>
          </>
        }
      >
        <p className="text-[12px] leading-5 text-muted">
          The organizer will be asked to revise this item and resubmit it for
          verification.
        </p>
        <TextareaField
          label="Reason for rejection"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="What must the organizer change or provide?"
          rows={4}
          fieldClassName="mt-3"
          autoFocus
        />
      </Modal>
    </div>
  );
}
