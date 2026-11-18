"use client";

import { FormEvent, useState } from "react";
import { PORTFOLIO_LABELS } from "@/src/lib/portfolio/config";
import type { PortfolioContactProfile } from "@/src/lib/portfolio/types";
import { safeLinkProps } from "@/src/lib/portfolio/urls";

type Props = {
  contact: PortfolioContactProfile | null;
};

type FormState = "idle" | "sending" | "success" | "error";

export function ContactSection({ contact }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [company, setCompany] = useState("");
  const [formState, setFormState] = useState<FormState>("idle");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormState("sending");

    try {
      const response = await fetch("/api/contact/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message, company }),
      });

      if (!response.ok) {
        setFormState("error");
        return;
      }

      setName("");
      setEmail("");
      setMessage("");
      setCompany("");
      setFormState("success");
    } catch {
      setFormState("error");
    }
  }

  const emailHref =
    contact?.email && contact.email.includes("@")
      ? `mailto:${contact.email}`
      : null;
  const phoneHref = contact?.phone ? `tel:${contact.phone.replace(/\s/g, "")}` : null;

  return (
    <section className="contact-section" aria-label={PORTFOLIO_LABELS.contactHeading}>
      <h2>{PORTFOLIO_LABELS.contactHeading}</h2>
      <p>{PORTFOLIO_LABELS.contactLead}</p>
      {contact?.contactText ? <p>{contact.contactText}</p> : null}

      <div className="btns">
        {emailHref ? (
          <a className="btn" {...safeLinkProps(emailHref)}>
            Email
          </a>
        ) : null}
        {phoneHref ? (
          <a className="btn" {...safeLinkProps(phoneHref)}>
            Call
          </a>
        ) : null}
        {contact?.githubUrl ? (
          <a className="btn" {...safeLinkProps(contact.githubUrl)}>
            GitHub
          </a>
        ) : null}
        {contact?.linkedinUrl ? (
          <a className="btn" {...safeLinkProps(contact.linkedinUrl)}>
            LinkedIn
          </a>
        ) : null}
        {contact?.websiteUrl ? (
          <a className="btn" {...safeLinkProps(contact.websiteUrl)}>
            Website
          </a>
        ) : null}
      </div>

      <form className="contact-form" onSubmit={onSubmit}>
        <div className="hp" aria-hidden="true">
          <label htmlFor="portfolio-company">Company</label>
          <input
            id="portfolio-company"
            name="company"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        <div className="form-row">
          <label htmlFor="portfolio-name">{PORTFOLIO_LABELS.formName}</label>
          <input
            id="portfolio-name"
            name="name"
            required
            maxLength={120}
            value={name}
            disabled={formState === "sending"}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-row">
          <label htmlFor="portfolio-email">{PORTFOLIO_LABELS.formEmail}</label>
          <input
            id="portfolio-email"
            name="email"
            type="email"
            required
            maxLength={254}
            value={email}
            disabled={formState === "sending"}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-row">
          <label htmlFor="portfolio-message">{PORTFOLIO_LABELS.formMessage}</label>
          <textarea
            id="portfolio-message"
            name="message"
            required
            rows={4}
            maxLength={5000}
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
          className="btn contact-form__submit"
          disabled={formState === "sending"}
        >
          {formState === "sending"
            ? PORTFOLIO_LABELS.formSending
            : PORTFOLIO_LABELS.formSubmit}
        </button>
      </form>
    </section>
  );
}