/** Inbox for portfolio contact form notifications. Override with CONTACT_INBOX_EMAIL. */
export const DEFAULT_CONTACT_INBOX_EMAIL = "khachaturovirobert@gmail.com";

export function getContactInboxEmail(): string {
  const fromEnv = process.env.CONTACT_INBOX_EMAIL?.trim();

  if (fromEnv) {
    return fromEnv;
  }

  return DEFAULT_CONTACT_INBOX_EMAIL;
}

export function isSmtpConfigured(): boolean {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  return Boolean(host && user && pass);
}