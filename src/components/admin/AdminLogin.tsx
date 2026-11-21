"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useId, useState } from "react";

type FormStatus = "idle" | "loading" | "success" | "error";

const GENERIC_AUTH_ERROR = "Invalid email or password";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function AdminLogin() {
  const router = useRouter();
  const emailId = useId();
  const passwordId = useId();
  const errorId = useId();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const loading = status === "loading";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError(null);
    setAuthError(null);

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setFieldError("Email and password are required.");
      return;
    }

    if (!isValidEmail(trimmedEmail)) {
      setFieldError("Enter a valid email address.");
      return;
    }

    setStatus("loading");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      });

      const payload = (await response.json()) as { ok?: boolean; message?: string };

      if (!response.ok) {
        if (response.status === 429) {
          setAuthError(payload.message ?? "Too many attempts. Try again later.");
        } else if (response.status === 400) {
          setFieldError(payload.message ?? "Check your input and try again.");
        } else {
          setAuthError(GENERIC_AUTH_ERROR);
        }
        setStatus("error");
        return;
      }

      setStatus("success");
      router.refresh();
    } catch {
      setAuthError("Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  return (
    <div className="flex min-h-full flex-1 items-center justify-center bg-zinc-50 px-4 py-12 dark:bg-black">
      <div
        className="w-full max-w-md rounded-2xl border border-black/[.08] bg-white p-8 shadow-sm dark:border-white/[.145] dark:bg-zinc-950"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-login-title"
      >
        <h1
          id="admin-login-title"
          className="text-center text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50"
        >
          Admin sign in
        </h1>
        <p className="mt-2 text-center text-sm text-zinc-600 dark:text-zinc-400">
          Sign in with your admin credentials.
        </p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit} noValidate>
          <div>
            <label
              htmlFor={emailId}
              className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Email
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              required
              disabled={loading}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-950 outline-none ring-zinc-950/10 focus:ring-2 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </div>

          <div>
            <label
              htmlFor={passwordId}
              className="mb-1.5 block text-sm font-medium text-zinc-800 dark:text-zinc-200"
            >
              Password
            </label>
            <input
              id={passwordId}
              name="password"
              type="password"
              autoComplete="current-password"
              required
              disabled={loading}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-zinc-950 outline-none ring-zinc-950/10 focus:ring-2 disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-50"
            />
          </div>

          {fieldError ? (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">
              {fieldError}
            </p>
          ) : null}

          {authError ? (
            <p
              id={errorId}
              className="text-sm text-red-600 dark:text-red-400"
              role="alert"
            >
              {authError}
            </p>
          ) : null}

          {status === "success" ? (
            <p className="text-sm text-green-700 dark:text-green-400" role="status">
              Signed in successfully.
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="flex h-11 w-full items-center justify-center rounded-full bg-zinc-950 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-300"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
