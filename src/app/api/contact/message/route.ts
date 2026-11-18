import { jsonSuccess } from "@/src/lib/api-response";
import { handleRouteError } from "@/src/lib/handle-route-error";
import { HttpError } from "@/src/lib/http-error";
import { assertMutationOrigin } from "@/src/lib/auth/origin";
import {
  assertContactMessageRateLimit,
  getClientIp,
  hashClientIp,
  recordContactMessageAttempt,
} from "@/src/lib/contact-message/rate-limit";
import { contactMessageBodySchema } from "@/src/lib/contact-message/schemas";
import { notifyContactInbox } from "@/src/lib/contact-message/notify-inbox";
import { createContactMessage } from "@/src/lib/contact-message/server";

export async function POST(request: Request) {
  try {
    assertMutationOrigin(request);

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      throw new HttpError(400, "Request body must be valid JSON");
    }

    const parsed = contactMessageBodySchema.safeParse(body);
    if (!parsed.success) {
      throw parsed.error;
    }

    if (parsed.data.company !== undefined && parsed.data.company !== "") {
      throw new HttpError(400, "Invalid submission");
    }

    const ip = getClientIp(request);
    const ipHash = ip === "unknown" ? null : hashClientIp(ip);
    const rateKey = ipHash ?? `unknown:${parsed.data.email}`;

    assertContactMessageRateLimit(rateKey);

    await createContactMessage(
      {
        name: parsed.data.name,
        email: parsed.data.email,
        message: parsed.data.message,
      },
      ipHash,
    );

    try {
      await notifyContactInbox({
        name: parsed.data.name,
        email: parsed.data.email,
        message: parsed.data.message,
      });
    } catch (mailError) {
      console.error("[contact] Failed to send inbox notification", mailError);
    }

    recordContactMessageAttempt(rateKey);

    return jsonSuccess("Message sent successfully", { ok: true }, 201);
  } catch (error) {
    return handleRouteError(error);
  }
}