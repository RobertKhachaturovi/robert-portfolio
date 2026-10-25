import { NextResponse } from "next/server";

export function jsonSuccess<T>(
  message: string,
  data: T,
  status = 200,
): NextResponse {
  return NextResponse.json({ message, ok: true, data }, { status });
}

export function jsonMessage(message: string, status = 200): NextResponse {
  return NextResponse.json({ message, ok: true }, { status });
}
