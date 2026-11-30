"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { PORTFOLIO_SECTION_COUNT } from "@/lib/portfolio/config";
import { setContactKeyboardSectionLock } from "@/lib/portfolio/contact-keyboard-scroll";
import { getScrollSectionHeightPx } from "@/lib/portfolio/section-height";
import {
  ContactChatIcon,
  ContactChevronRightIcon,
  ContactMailIcon,
  ContactSendIcon,
  ContactSocialIcon,
  ContactStarDividerIcon,
  ContactUserIcon,
  type ContactSocialIconType,
} from "@/components/portfolio/ui/contact-icons";
import { usePortfolioLabels } from "@/components/portfolio/PortfolioLabelsContext";
import type { PortfolioContactProfile } from "@/lib/portfolio/types";
import { safeLinkProps } from "@/lib/portfolio/urls";

type Props = {
  contact: PortfolioContactProfile | null;
};

type FormState = "idle" | "sending" | "success" | "error";

type SocialLink = {
  key: string;
  label: string;
  href: string;
  icon: ContactSocialIconType;
};

export function ContactSection({ contact }: Props) {
  const PORTFOLIO_LABELS = usePortfolioLabels();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const honeypotRef = useRef<HTMLInputElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [formState, setFormState] = useState<FormState>("idle");

  const contactSectionIndex = PORTFOLIO_SECTION_COUNT - 1;

  useEffect(() => {
    const root = sectionRef.current;
    if (!root) {
      return;
    }

    const isFormField = (node: EventTarget | null): node is HTMLInputElement | HTMLTextAreaElement =>
      node instanceof HTMLInputElement || node instanceof HTMLTextAreaElement;

    const isEditableField = (node: EventTarget | null) =>
      isFormField(node) && root.contains(node) && !node.closest(".hp");

    const onFocusIn = (event: FocusEvent) => {
      if (!isEditableField(event.target)) {
        return;
      }
      window.clearTimeout(unlockTimer);
      setContactKeyboardSectionLock(contactSectionIndex);
      const top = contactSectionIndex * getScrollSectionHeightPx();
      if (Math.abs(window.scrollY - top) > 2) {
        window.scrollTo({ top, behavior: "auto" });
      }
    };

    let unlockTimer: number | undefined;

    const onFocusOut = (event: FocusEvent) => {
      if (isEditableField(event.relatedTarget)) {
        return;
      }
      window.clearTimeout(unlockTimer);
      unlockTimer = window.setTimeout(() => {
        const active = document.activeElement;
        if (isEditableField(active)) {
          return;
        }
        setContactKeyboardSectionLock(null);
      }, 200);
    };

    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);

    return () => {
      window.clearTimeout(unlockTimer);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      setContactKeyboardSectionLock(null);
    };
  }, [contactSectionIndex]);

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
      ref={sectionRef}
      className="contact-section"
      aria-label={PORTFOLIO_LABELS.contactHeading}
    >
      <div className="contact-card">
        <header className="contact-card__header">
          <span className="contact-card__brand" aria-hidden="true">
            <ContactSendIcon />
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
                  <ContactSocialIcon type={link.icon} />
                </span>
                <span className="contact-social-link__label">{link.label}</span>
              </a>
            ))}
          </nav>
        ) : null}

        <div className="contact-card__divider" aria-hidden="true">
          <ContactStarDividerIcon />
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
              <ContactUserIcon />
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
              <ContactMailIcon />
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
              <ContactChatIcon />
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
              <ContactSendIcon />
            </span>
            <span className="contact-form__submit-text">
              {formState === "sending"
                ? PORTFOLIO_LABELS.formSending
                : PORTFOLIO_LABELS.formSubmit}
            </span>
            <span className="contact-form__submit-arrow" aria-hidden="true">
              <ContactChevronRightIcon />
            </span>
          </button>
        </form>
      </div>
    </section>
  );
}