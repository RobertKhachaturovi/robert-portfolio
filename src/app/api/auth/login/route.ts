import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import { jsonSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/handle-route-error";
import { HttpError } from "@/lib/http-error";
import { assertMutationOrigin } from "@/lib/auth/origin";
import { assertLoginRateLimit } from "@/lib/auth/rate-limit";
import { loginBodySchema } from "@/lib/auth/schemas";

export async function POST(request: Request) {
  try {
    assertMutationOrigin(request);

    let body: unknown;

    try {
      body = await request.json();
    } catch {
      throw new HttpError(400, "Request body must be valid JSON");
    }

    const input = loginBodySchema.parse(body);
    assertLoginRateLimit(input.email);

    try {
      await signIn("credentials", {
        email: input.email,
        password: input.password,
        redirect: false,
      });
    } catch (error) {
      if (error instanceof AuthError) {
        throw new HttpError(401, "Invalid email or password");
      }

      throw error;
    }

    return jsonSuccess("Logged in successfully", {
      email: input.email.toLowerCase(),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
