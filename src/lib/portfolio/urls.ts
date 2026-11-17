const HTTP_RE = /^https?:\/\//i;
const MAILTO_RE = /^mailto:/i;
const TEL_RE = /^tel:/i;

export function isSafeHttpUrl(value: string | null | undefined): value is string {
  if (!value) {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeExternalLink(
  href: string | null | undefined,
): href is string {
  if (!href) {
    return false;
  }

  if (MAILTO_RE.test(href) || TEL_RE.test(href)) {
    return true;
  }

  return isSafeHttpUrl(href);
}

export function safeLinkProps(href: string) {
  if (MAILTO_RE.test(href) || TEL_RE.test(href)) {
    return { href, rel: undefined as undefined, target: undefined as undefined };
  }

  return {
    href,
    rel: "noopener noreferrer" as const,
    target: "_blank" as const,
  };
}

export function safeImageSrc(src: string | null | undefined): string | null {
  return isSafeHttpUrl(src) ? src : null;
}