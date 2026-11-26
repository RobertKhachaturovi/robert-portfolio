import type { ReactNode } from "react";

export function highlightTermsInText(text: string, terms: string[]): ReactNode {
  if (!terms.length) {
    return text;
  }

  const escaped = terms
    .filter(Boolean)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .sort((a, b) => b.length - a.length);

  if (!escaped.length) {
    return text;
  }

  const pattern = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    const match = terms.some(
      (term) => term.toLowerCase() === part.toLowerCase(),
    );
    if (match) {
      return (
        <mark key={`${part}-${index}`} className="portfolio-highlight">
          {part}
        </mark>
      );
    }
    return part;
  });
}