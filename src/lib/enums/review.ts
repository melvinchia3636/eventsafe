type ReviewStatusValue = "PENDING" | "APPROVED" | "REJECTED";
export const ReviewStatus: { readonly PENDING: "PENDING"; readonly APPROVED: "APPROVED"; readonly REJECTED: "REJECTED" } = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
};
export type ReviewStatus = ReviewStatusValue;
