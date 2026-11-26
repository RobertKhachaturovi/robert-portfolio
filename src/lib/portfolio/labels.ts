import { PORTFOLIO_LABELS } from "@/lib/portfolio/config";

export type PortfolioLabels = { [K in keyof typeof PORTFOLIO_LABELS]: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function mergePortfolioLabels(
  sectionLabels: unknown,
  contactLabels: unknown,
): PortfolioLabels {
  const result: Record<string, string> = {
    ...PORTFOLIO_LABELS,
  };

  if (isRecord(sectionLabels)) {
    for (const key of Object.keys(PORTFOLIO_LABELS)) {
      const value = sectionLabels[key];
      if (typeof value === "string" && value.trim()) {
        result[key] = value.trim();
      }
    }
  }

  const contactKeys = [
    "contactHeading",
    "contactLead",
    "contactLeadExtra",
    "formName",
    "formEmail",
    "formMessage",
    "formMessagePlaceholder",
    "formSubmit",
    "formSending",
    "formSuccess",
    "formError",
  ] as const;

  if (isRecord(contactLabels)) {
    for (const key of contactKeys) {
      const value = contactLabels[key];
      if (typeof value === "string" && value.trim()) {
        result[key] = value.trim();
      }
    }
  }

  return result as PortfolioLabels;
}