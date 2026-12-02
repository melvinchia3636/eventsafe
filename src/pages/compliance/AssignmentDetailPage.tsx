import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FieldTypeChip } from "../../components/checklist/FieldTypeChip";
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
import { useStore } from "../../lib/react/store";

export function AssignmentDetailPage() {
  const { assignmentId } = useParams();
  const {
    checklistAssignments,
    apps,
    approveAssignment,
    rejectAssignment,
  } = useStore();
  const navigate = useNavigate();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");
  const assignment = checklistAssignments.find(
    (row) => row.id === assignmentId,
  );

  const event = apps.find((row) => row.id === assignment?.appId);
  const eventName = event?.name ?? assignment?.appId ?? "";
  const jurisdiction = event?.jur ?? "—";
  const companyName = event?.company.name ?? "—";

  if (!assignment) {
    return (
      <div>
        <BackLink to="/" className="mb-3">
          Back to review queues
        </BackLink>
        <EmptyState
          icon={<Icon icon="tabler:clipboard-x" className="h-8 w-8" />}
          title="Assignment not found"
          body="This event checklist is no longer waiting for approval."
        />
      </div>
    );
  }

  const pending = assignment.status === "PENDING";

  return (
    <div>
      <BackLink to="/" className="mb-3">
        Back to review queues
      </BackLink>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <EventIdBadge id={assignment.appId} />
            <Chip>
              <Icon icon="tabler:list-check" className="h-3 w-3" />
              Event checklist
            </Chip>
          </div>
          <h1 className="mt-2 text-[30px] font-semibold leading-tight">
            {eventName}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {companyName} • {assignment.eventDate ?? "Date not set"} •{" "}
            {jurisdiction}
          </p>
        </div>
        <Chip
          tone={
            assignment.status === "APPROVED"
              ? "success"
              : assignment.status === "REJECTED"
                ? "danger"
                : "warning"
          }
        >
          <Icon
            icon={
              assignment.status === "APPROVED"
                ? "tabler:rosette-discount-check"
                : assignment.status === "REJECTED"
                  ? "tabler:circle-x"
                  : "tabler:clock"
            }
            className="h-3 w-3"
          />
          {assignment.status === "APPROVED"
            ? "Approved and assigned"
            : assignment.status === "REJECTED"
              ? "REJECTED"
              : "Awaiting approval"}
        </Chip>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-5">
          <section className="border border-ink">
            <header className="flex items-center justify-between gap-2 border-b border-ink bg-wash px-3 py-2">
              <h2 className="text-[15px] font-medium">Assigned checklist</h2>
            </header>
            <div className="px-3 py-3">
              <div className="text-[15px] font-medium">
                {assignment.checklistName}
                <span className="ml-2 font-mono text-[11px] font-normal text-muted">
                  {assignment.checklistVersion}
                </span>
              </div>
              <p className="mt-1 text-[12px] text-muted">
                Assigned to {eventName} by {assignment.submittedBy}. The
                checklist and its custom risk items are published to the organizer only
                after compliance approval.
              </p>
            </div>
          </section>

          <section className="border border-ink">
            <header className="flex items-center justify-between gap-2 border-b border-ink bg-wash px-3 py-2">
              <h2 className="flex items-center gap-1 text-[15px] font-medium">
                <Icon icon="tabler:shield-exclamation" className="h-4 w-4" />
                Custom risk items
                <Count value={assignment.customItems.length} />
              </h2>
            </header>
            {assignment.customItems.length === 0 ? (
              <p className="px-3 py-3 text-sm text-muted">
                No custom risk items for this event.
              </p>
            ) : (
              assignment.customItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-4 border-b border-ink/10 px-3 py-3 last:border-b-0"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] text-muted">
                        {assignment.appId}-{item.code ?? item.id}
                      </span>
                      <FieldTypeChip type={item.type} />
                    </div>
                    <div className="mt-1 text-[13px] font-medium">
                      {item.text}
                    </div>
                    {item.reason ? (
                      <div className="text-[11px] text-muted">
                        Reason: {item.reason}
                      </div>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right text-[11px] text-muted">
                    Weight
                    <div className="font-mono text-[13px] font-medium text-ink">
                      {item.weight ?? "—"}
                    </div>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className="border-2 border-ink p-5 xl:sticky xl:top-6">
            <h2 className="text-[16px] font-semibold">Decision</h2>
            <dl className="mt-3 grid grid-cols-[110px_1fr] gap-y-2 text-[12px]">
              <dt className="text-muted">Event</dt>
              <dd>{eventName}</dd>
              <dt className="text-muted">Company</dt>
              <dd>{companyName}</dd>
              <dt className="text-muted">Checklist</dt>
              <dd>
                {assignment.checklistName} • {assignment.checklistVersion}
              </dd>
              <dt className="text-muted">Submitted by</dt>
              <dd>{assignment.submittedBy}</dd>
              <dt className="text-muted">Submitted at</dt>
              <dd className="font-mono text-[11px]">{assignment.submittedAt}</dd>
              <dt className="text-muted">Waiting</dt>
              <dd className={pending ? "font-medium text-warning" : ""}>
                {pending ? `${assignment.waitingHours}h` : "—"}
              </dd>
            </dl>

            {assignment.decision ? (
              <div className="mt-4 border border-ink/20 bg-wash px-3 py-2 text-[12px]">
                {assignment.decision}
              </div>
            ) : null}

            {pending ? (
              <>
                <p className="mt-4 text-[11px] leading-5 text-muted">
                  Approving publishes this checklist and its custom risk items to the
                  organizer. Rejecting sends it back to the Content Specialist for
                  revision.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Button
                    variant="primary"
                    className="h-11 w-full"
                    onClick={() => {
                      approveAssignment(assignment.id);
                      navigate("/");
                    }}
                  >
                    <Icon icon="tabler:rosette-discount-check" className="h-4 w-4" />
                    Approve &amp; assign
                  </Button>
                  <Button
                    variant="danger"
                    className="h-11 w-full"
                    onClick={() => setRejectOpen(true)}
                  >
                    <Icon icon="tabler:circle-x" className="h-4 w-4" />
                    Reject…
                  </Button>
                </div>
              </>
            ) : (
              <Button className="mt-4 h-10 w-full" onClick={() => navigate("/")}>
                <Icon icon="tabler:arrow-left" className="h-4 w-4" />
                Back to review queues
              </Button>
            )}
          </section>
        </div>
      </div>

      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject event checklist"
        subtitle={`${eventName} • ${assignment.checklistName}`}
        footer={
          <>
            <Button className="h-10" onClick={() => setRejectOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              className="h-10"
              disabled={!reason.trim()}
              onClick={() => {
                rejectAssignment(assignment.id, reason.trim());
                setRejectOpen(false);
                navigate("/");
              }}
            >
              <Icon icon="tabler:circle-x" className="h-4 w-4" />
              Reject assignment
            </Button>
          </>
        }
      >
        <p className="text-[12px] leading-5 text-muted">
          The Content Specialist will see this reason and can revise the checklist
          checklist or custom risk items before resubmitting.
        </p>
        <TextareaField
          label="Reason for rejection"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Explain what must change before this assignment can be approved…"
          rows={4}
          fieldClassName="mt-3"
          autoFocus
        />
      </Modal>
    </div>
  );
}
