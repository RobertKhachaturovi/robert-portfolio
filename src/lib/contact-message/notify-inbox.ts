import nodemailer from "nodemailer";
import {
  getContactInboxEmail,
  isSmtpConfigured,
} from "@/src/lib/contact-message/config";

type NotifyInput = {
  name: string;
  email: string;
  message: string;
};

function buildTransporter() {
  const user = process.env.SMTP_USER!.trim();
  const pass = process.env.SMTP_PASS!;
  const host = process.env.SMTP_HOST?.trim();

  if (host === "smtp.gmail.com" || !host) {
    return nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });
  }

  const port = Number(process.env.SMTP_PORT ?? "587");

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port === 587,
    auth: { user, pass },
  });
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export async function notifyContactInbox(input: NotifyInput): Promise<void> {
  if (!isSmtpConfigured()) {
    if (process.env.NODE_ENV === "development") {
      console.info(
        `[contact] SMTP not configured — message saved to DB only. Would notify ${getContactInboxEmail()}.`,
      );
    }

    return;
  }

  const to = getContactInboxEmail();
  const from =
    process.env.SMTP_FROM?.trim() || process.env.SMTP_USER!.trim();
  const subject = `Portfolio message from ${input.name}`;
  const text = [
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    "",
    input.message,
  ].join("\n");

  const html = `
    <p><strong>Name:</strong> ${escapeHtml(input.name)}</p>
    <p><strong>Email:</strong> <a href="mailto:${escapeHtml(input.email)}">${escapeHtml(input.email)}</a></p>
    <hr />
    <p style="white-space:pre-wrap">${escapeHtml(input.message)}</p>
  `;

  const transporter = buildTransporter();

  await transporter.sendMail({
    from,
    to,
    replyTo: input.email,
    subject,
    text,
    html,
  });
}