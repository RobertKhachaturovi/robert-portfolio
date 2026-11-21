"use client";

import { FormEvent, useRef, useState } from "react";
import { PORTFOLIO_LABELS } from "@/src/lib/portfolio/config";
import type { PortfolioContactProfile } from "@/src/lib/portfolio/types";
import { safeLinkProps } from "@/src/lib/portfolio/urls";

type Props = {
  contact: PortfolioContactProfile | null;
};

type FormState = "idle" | "sending" | "success" | "error";

type SocialLink = {
  key: string;
  label: string;
  href: string;
  icon: "email" | "github" | "linkedin" | "phone" | "website";
};

export function ContactSection({ contact }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const honeypotRef = useRef<HTMLInputElement>(null);
  const [formState, setFormState] = useState<FormState>("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormState("sending");

    try {
      const honeypotValue = honeypotRef.current?.value ?? "";

      const response = await fetch("/api/contact/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          ...(honeypotValue ? { _hp: honeypotValue } : {}),
        }),
      });

      if (!response.ok) {
        setFormState("error");
        return;
      }

      setName("");
      setEmail("");
      setMessage("");
      if (honeypotRef.current) {
        honeypotRef.current.value = "";
      }
      setFormState("success");
    } catch {
      setFormState("error");
    }
  }

  const socialLinks: SocialLink[] = [];

  if (contact?.email && contact.email.includes("@")) {
    socialLinks.push({
      key: "email",
      label: "Email",
      href: `mailto:${contact.email}`,
      icon: "email",
    });
  }

  if (contact?.githubUrl) {
    socialLinks.push({
      key: "github",
      label: "GitHub",
      href: contact.githubUrl,
      icon: "github",
    });
  }

  if (contact?.linkedinUrl) {
    socialLinks.push({
      key: "linkedin",
      label: "LinkedIn",
      href: contact.linkedinUrl,
      icon: "linkedin",
    });
  }

  if (contact?.phone) {
    socialLinks.push({
      key: "phone",
      label: "Call",
      href: `tel:${contact.phone.replace(/\s/g, "")}`,
      icon: "phone",
    });
  }

  if (contact?.websiteUrl) {
    socialLinks.push({
      key: "website",
      label: "Website",
      href: contact.websiteUrl,
      icon: "website",
    });
  }

  return (
    <section
      className="contact-section"
      aria-label={PORTFOLIO_LABELS.contactHeading}
    >
      <div className="contact-card">
        <header className="contact-card__header">
          <span className="contact-card__brand" aria-hidden="true">
            <SendIcon />
          </span>
          <h2 className="contact-card__title">
            Let&apos;s{" "}
            <span className="contact-card__title-accent">connect</span>
          </h2>
        </header>

        <p className="contact-card__lead">{PORTFOLIO_LABELS.contactLead}</p>
        <p className="contact-card__lead contact-card__lead--extra">
          {PORTFOLIO_LABELS.contactLeadExtra}
        </p>
        {contact?.contactText ? (
          <p className="contact-card__lead contact-card__note">
            {contact.contactText}
          </p>
        ) : null}

        {socialLinks.length > 0 ? (
          <nav
            className="contact-card__social"
            aria-label="Contact links"
          >
            {socialLinks.map((link) => (
              <a
                key={link.key}
                className="contact-social-link"
                {...safeLinkProps(link.href)}
              >
                <span className="contact-social-link__icon" aria-hidden="true">
                  <SocialIcon type={link.icon} />
                </span>
                <span className="contact-social-link__label">{link.label}</span>
              </a>
            ))}
          </nav>
        ) : null}

        <div className="contact-card__divider" aria-hidden="true">
          <StarDividerIcon />
        </div>

        <form className="contact-form" onSubmit={onSubmit}>
          <div className="hp" aria-hidden="true">
            <input
              ref={honeypotRef}
              type="text"
              name="_hp"
              tabIndex={-1}
              defaultValue=""
              autoComplete="off"
              data-1p-ignore
              data-lpignore="true"
            />
          </div>

          <div className="contact-field">
            <span className="contact-field__icon" aria-hidden="true">
              <UserIcon />
            </span>
            <input
              id="portfolio-name"
              name="name"
              className="contact-field__control"
              required
              maxLength={120}
              placeholder={PORTFOLIO_LABELS.formName}
              aria-label={PORTFOLIO_LABELS.formName}
              value={name}
              disabled={formState === "sending"}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="contact-field">
            <span className="contact-field__icon" aria-hidden="true">
              <MailIcon />
            </span>
            <input
              id="portfolio-email"
              name="email"
              type="email"
              className="contact-field__control"
              required
              maxLength={254}
              placeholder={PORTFOLIO_LABELS.formEmail}
              aria-label={PORTFOLIO_LABELS.formEmail}
              value={email}
              disabled={formState === "sending"}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="contact-field contact-field--message">
            <span className="contact-field__icon" aria-hidden="true">
              <ChatIcon />
            </span>
            <textarea
              id="portfolio-message"
              name="message"
              className="contact-field__control"
              required
              rows={4}
              maxLength={5000}
              placeholder={PORTFOLIO_LABELS.formMessagePlaceholder}
              aria-label={PORTFOLIO_LABELS.formMessage}
              value={message}
              disabled={formState === "sending"}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          {formState === "success" ? (
            <p className="form-status form-status--ok" role="status">
              {PORTFOLIO_LABELS.formSuccess}
            </p>
          ) : null}
          {formState === "error" ? (
            <p className="form-status form-status--error" role="alert">
              {PORTFOLIO_LABELS.formError}
            </p>
          ) : null}

          <button
            type="submit"
            className="contact-form__submit"
            disabled={formState === "sending"}
          >
            <span className="contact-form__submit-icon" aria-hidden="true">
              <SendIcon />
            </span>
            <span className="contact-form__submit-text">
              {formState === "sending"
                ? PORTFOLIO_LABELS.formSending
                : PORTFOLIO_LABELS.formSubmit}
            </span>
            <span className="contact-form__submit-arrow" aria-hidden="true">
              <ChevronRightIcon />
            </span>
          </button>
        </form>
      </div>
    </section>
  );
}

function SocialIcon({ type }: { type: SocialLink["icon"] }) {
  switch (type) {
    case "github":
      return <GithubIcon />;
    case "linkedin":
      return <LinkedinIcon />;
    case "phone":
      return <PhoneIcon />;
    case "website":
      return <GlobeIcon />;
    default:
      return <MailIcon />;
  }
}

function SendIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="m3 12 18-8-5.5 18L11 14 3 12Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M5.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="3.5"
        y="6.5"
        width="17"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="m4.5 7.5 7.3 5.7c.5.4 1.2.4 1.7 0L20.5 7.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.5 5.5h11a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H11l-5 3.5V8.5a3 3 0 0 1 3-3Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.68 2 12.26c0 4.51 2.87 8.32 6.84 9.67.5.1.68-.22.68-.49 0-.24-.01-.87-.01-1.7-2.78.63-3.37-1.38-3.37-1.38-.45-1.18-1.12-1.49-1.12-1.49-.92-.65.07-.64.07-.64 1.02.07 1.55 1.07 1.55 1.07.9 1.58 2.36 1.12 2.94.86.09-.68.36-1.12.65-1.38-2.22-.26-4.56-1.15-4.56-5.11 0-1.13.39-2.05 1.03-2.78-.1-.26-.45-1.32.1-2.75 0 0 .84-.28 2.75 1.05A9.2 9.2 0 0 1 12 6.84c.85 0 1.71.12 2.51.34 1.91-1.33 2.75-1.05 2.75-1.05.55 1.43.2 2.49.1 2.75.64.73 1.03 1.65 1.03 2.78 0 3.97-2.35 4.85-4.58 5.1.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.8 0 .27.18.59.69.49A10.03 10.03 0 0 0 22 12.26C22 6.68 17.52 2 12 2Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M6.5 9h3v9h-3V9Zm1.5-4.5a1.75 1.75 0 1 1 0 3.5 1.75 1.75 0 0 1 0-3.5ZM10 9h2.9v1.23h.04c.4-.76 1.38-1.57 2.84-1.57 3.04 0 3.6 2 3.6 4.59V18H16.5v-4.73c0-1.13-.02-2.58-1.57-2.58-1.56 0-1.8 1.22-1.8 2.48V18H10V9Z" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M7.5 5.5h2l1 4.5-1.5 1c1.2 2.4 3.1 4.3 5.5 5.5l1-1.5 4.5 1v2c-5 .2-10.2-4.5-12-11Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M4 12h16M12 4a12.5 12.5 0 0 1 0 16M12 4a12.5 12.5 0 0 0 0 16"
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path
        d="M5 3 9 7 5 11"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StarDividerIcon() {
  return (
    <svg viewBox="0 0 48 16" fill="none" aria-hidden="true">
      <path d="M0 8h18" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
      <path
        d="M24 3.5 26 7.5l4 .5-3 3 .7 4-3.7-2-3.7 2 .7-4-3-3 4-.5 2-4Z"
        fill="currentColor"
        opacity="0.85"
      />
      <path d="M30 8h18" stroke="currentColor" strokeWidth="1.2" opacity="0.45" />
    </svg>
  );
}