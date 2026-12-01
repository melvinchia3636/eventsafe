import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FieldTypeChip } from "../../components/checklist/FieldTypeChip";
import {
  BackLink,
  Button,
  Chip,
  EmptyState,
  Icon,
  Modal,
  TextareaField,
} from "../../components/ui";
import { useStore } from "../../lib/store";

export function ReviewDetailPage() {
  const { reviewId } = useParams();
  const { complianceReviews, approveReview, rejectReview } = useStore();
  const navigate = useNavigate();
  const [rejectOpen, setRejectOpen] = useState(false);
  const [reason, setReason] = useState("");
  const review = complianceReviews.find((row) => row.id === reviewId);

  if (!review) {
    return (
      <div>
        <BackLink to="/" className="mb-3">
          Back to review queues
        </BackLink>
        <EmptyState
          icon={<Icon icon="lucide:file-x" className="h-8 w-8" />}
          title="Review not found"
          body="This checklist version is no longer in the review queue."
        />
      </div>
    );
  }

  const pending = review.status === "pending";
  const totalItems = review.sections.reduce(
    (total, section) => total + section.items.length,
    0,
  );

  return (
    <div>
      <BackLink to="/" className="mb-3">
        Back to review queues
      </BackLink>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Chip>
              <Icon icon="lucide:list-checks" className="h-3 w-3" /> Checklist version
            </Chip>
            <Chip tone="muted">{review.type}</Chip>
          </div>
          <h1 className="mt-2 text-[30px] font-semibold leading-tight">
            {review.name}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {review.version} · {review.jur} · {review.submittedBy} ·{" "}
            {review.sections.length} sections · {totalItems} items
          </p>
        </div>
        <Chip
          tone={
            review.status === "approved"
              ? "success"
              : review.status === "rejected"
                ? "danger"
                : "warning"
          }
        >
          <Icon
            icon={
              review.status === "approved"
                ? "lucide:badge-check"
                : review.status === "rejected"
                  ? "lucide:circle-x"
                  : "lucide:clock"
            }
            className="h-3 w-3"
          />
          {review.status === "approved"
            ? "Approved and published"
            : review.status === "rejected"
              ? "Rejected"
              : "Awaiting decision"}
        </Chip>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-4">
          {review.sections.map((section) => (
            <section key={section.id} className="border border-ink">
              <header className="flex items-center justify-between gap-2 border-b border-ink bg-wash px-3 py-2">
                <h3 className="text-[15px] font-medium">{section.name}</h3>
                <span className="shrink-0 text-[11px] text-muted">
                  {section.items.length}{" "}
                  {section.items.length === 1 ? "item" : "items"}
                </span>
              </header>
              <div className="flex flex-col">
                {section.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-4 border-b border-ink/10 px-3 py-3 last:border-b-0"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2">
                      <div className="shrink-0 pt-0.5">
                        <FieldTypeChip type={item.type} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-medium">
                          {item.text}
                          {item.req ? (
                            <span
                              className="text-danger"
                              aria-label="Required"
                              title="Required"
                            >
                              {" "}
                              *
                            </span>
                          ) : null}
                        </div>
                        {item.help ? (
                          <div className="text-[11px] text-muted">{item.help}</div>
                        ) : null}
                      </div>
                    </div>
                    <div className="shrink-0 text-right text-[11px] text-muted">
                      Weight
                      <div className="font-mono text-[13px] font-medium text-ink">
                        {item.weight ?? "—"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="flex flex-col gap-5">
          <section className="border-2 border-ink p-5 xl:sticky xl:top-6">
            <h2 className="text-[16px] font-semibold">Decision</h2>
            <dl className="mt-3 grid grid-cols-[110px_1fr] gap-y-2 text-[12px]">
              <dt className="text-muted">Scope</dt>
              <dd>{review.scope}</dd>
              <dt className="text-muted">Jurisdiction</dt>
              <dd>{review.jur}</dd>
              <dt className="text-muted">Submitted by</dt>
              <dd>{review.submittedBy}</dd>
              <dt className="text-muted">Submitted at</dt>
              <dd className="font-mono text-[11px]">{review.submittedAt}</dd>
              <dt className="text-muted">Changed items</dt>
              <dd>{review.changedItems}</dd>
              <dt className="text-muted">Waiting</dt>
              <dd className={pending ? "font-medium text-warning" : ""}>
                {pending ? `${review.waitingHours}h` : "—"}
              </dd>
            </dl>

            {review.decision ? (
              <div className="mt-4 border border-ink/20 bg-wash px-3 py-2 text-[12px]">
                {review.decision}
              </div>
            ) : null}

            {pending ? (
              <>
                <p className="mt-4 text-[11px] leading-5 text-muted">
                  Approving publishes this version immediately. Any currently effective
                  version of the same checklist is superseded and stays viewable in the
                  audit trail.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Button
                    variant="primary"
                    className="h-11 w-full"
                    onClick={() => {
                      approveReview(review.id);
                      navigate("/");
                    }}
                  >
                    <Icon icon="lucide:badge-check" className="h-4 w-4" />
                    Approve &amp; publish
                  </Button>
                  <Button
                    variant="danger"
                    className="h-11 w-full"
                    onClick={() => setRejectOpen(true)}
                  >
                    <Icon icon="lucide:circle-x" className="h-4 w-4" />
                    Reject…
                  </Button>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-[10px] text-muted">
                  <Icon icon="lucide:scroll-text" className="h-3 w-3" />
                  The decision is written to the checklist audit trail.
                </p>
              </>
            ) : (
              <Button className="mt-4 h-10 w-full" onClick={() => navigate("/")}>
                <Icon icon="lucide:arrow-left" className="h-4 w-4" />
                Back to review queues
              </Button>
            )}
          </section>
        </div>
      </div>

      <Modal
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title="Reject checklist version"
        subtitle={`${review.name} · ${review.version}`}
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
                rejectReview(review.id, reason.trim());
                setRejectOpen(false);
                navigate("/");
              }}
            >
              <Icon icon="lucide:circle-x" className="h-4 w-4" />
              Reject version
            </Button>
          </>
        }
      >
        <p className="text-[12px] leading-5 text-muted">
          The Content Specialist will see this reason on the checklist version and can
          submit a revised version.
        </p>
        <TextareaField
          label="Reason for rejection"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Explain what must change before this version can be published…"
          rows={4}
          fieldClassName="mt-3"
          autoFocus
        />
      </Modal>
    </div>
  );
}
