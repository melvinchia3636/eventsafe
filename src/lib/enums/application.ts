type AppStageValue = "NEW" | "ASSIGNING" | "AWAITING" | "PUBLISHED";
export const AppStage: { readonly NEW: "NEW"; readonly ASSIGNING: "ASSIGNING"; readonly AWAITING: "AWAITING"; readonly PUBLISHED: "PUBLISHED" } = {
  NEW: "NEW",
  ASSIGNING: "ASSIGNING",
  AWAITING: "AWAITING",
  PUBLISHED: "PUBLISHED",
};
export type AppStage = AppStageValue;
