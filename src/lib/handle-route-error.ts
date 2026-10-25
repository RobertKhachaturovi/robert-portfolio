import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { Prisma } from "../../generated/prisma/client";
import { HttpError } from "@/src/lib/http-error";

export function handleRouteError(error: unknown): NextResponse {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        message: "Validation failed",
        ok: false,
        details: error.flatten(),
      },
      { status: 400 },
    );
  }

  if (error instanceof HttpError) {
    return NextResponse.json(
      {
        message: error.message,
        ok: false,
        ...(error.details !== undefined ? { details: error.details } : {}),
      },
      { status: error.status },
    );
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return NextResponse.json(
        {
          message: "A record with this value already exists",
          ok: false,
          details: error.meta,
        },
        { status: 409 },
      );
    }

    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Record not found", ok: false },
        { status: 404 },
      );
    }
  }

  console.error(error);

  return NextResponse.json(
    { message: "Internal server error", ok: false },
    { status: 500 },
  );
}
