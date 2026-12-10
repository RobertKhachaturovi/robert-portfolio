import type { ReactNode } from "react";
import {
  CodeIcon,
  ScrollDownIcon,
  ScrollUpIcon,
} from "@/components/portfolio/ui/portfolio-icons";

type Props = {
  className?: string;
  ariaLabel: string;
  pillLabel?: string;
  heading: string;
  headingAs: "h1" | "h2";
  splitName?: boolean;
  footerHint?: string;
  footerScrollDirection?: "up" | "down";
  /** Rendered beside the scrollable body (e.g. About portrait on desktop). */
  bodyAside?: ReactNode;
  children?: ReactNode;
};

function splitHeading(title: string): { first: string; rest: string | null } {
  const parts = title.trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) {
    return { first: title, rest: null };
  }
  return { first: parts[0]!, rest: parts.slice(1).join(" ") };
}

export function GlassTextCard({
  className,
  ariaLabel,
  pillLabel,
  heading,
  headingAs: HeadingTag,
  splitName = false,
  footerHint,
  footerScrollDirection = "down",
  bodyAside,
  children,
}: Props) {
  const nameParts = splitName ? splitHeading(heading) : null;

  return (
    <section
      className={["glass-text-card", className].filter(Boolean).join(" ")}
      aria-label={ariaLabel}
    >
      <div className="glass-text-card__surface">
        <div className="glass-text-card__content">
          {pillLabel ? (
            <div className="glass-text-card__pill">
              <span className="glass-text-card__pill-icon">
                <CodeIcon />
              </span>
              <span>{pillLabel}</span>
            </div>
          ) : null}

          <HeadingTag className="glass-text-card__title">
            {nameParts ? (
              <>
                <span className="glass-text-card__title-line">{nameParts.first}</span>
                {nameParts.rest ? (
                  <span className="glass-text-card__title-line">{nameParts.rest}</span>
                ) : null}
              </>
            ) : (
              heading
            )}
          </HeadingTag>
          <span className="glass-text-card__title-rule" aria-hidden="true" />

          {children ? (
            bodyAside ? (
              <div className="glass-text-card__body-wrap">
                {bodyAside}
                <div className="glass-text-card__body">
                  {children}
                  {footerHint ? (
                    <p className="glass-text-card__scroll glass-text-card__scroll--in-body">
                      <span className="glass-text-card__scroll-icon">
                        {footerScrollDirection === "up" ? (
                          <ScrollUpIcon />
                        ) : (
                          <ScrollDownIcon />
                        )}
                      </span>
                      <span className="glass-text-card__scroll-text">{footerHint}</span>
                    </p>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="glass-text-card__body">
                {children}
                {footerHint ? (
                  <p className="glass-text-card__scroll glass-text-card__scroll--in-body">
                    <span className="glass-text-card__scroll-icon">
                      {footerScrollDirection === "up" ? (
                        <ScrollUpIcon />
                      ) : (
                        <ScrollDownIcon />
                      )}
                    </span>
                    <span className="glass-text-card__scroll-text">{footerHint}</span>
                  </p>
                ) : null}
              </div>
            )
          ) : footerHint ? (
            <p className="glass-text-card__scroll">
              <span className="glass-text-card__scroll-icon">
                {footerScrollDirection === "up" ? <ScrollUpIcon /> : <ScrollDownIcon />}
              </span>
              <span className="glass-text-card__scroll-text">{footerHint}</span>
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}