import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { UserRole } from "@/generated/prisma/enums";
import { loginBodySchema } from "@/src/lib/auth/schemas";
import {
  clearLoginFailures,
  recordLoginFailure,
} from "@/src/lib/auth/rate-limit";
import { verifyPassword } from "@/src/lib/auth/password";
import { prisma } from "@/src/lib/prisma";

const sessionMaxAge = 8 * 60 * 60;

export const authConfig = {
  secret: process.env.AUTH_SECRET,
  trustHost: true,
  pages: {
    signIn: "/api/auth/login",
  },
  session: {
    strategy: "jwt",
    maxAge: sessionMaxAge,
  },
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
      },
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      authorize: async (credentials) => {
        const parsed = loginBodySchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const email = parsed.data.email.toLowerCase();
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
          recordLoginFailure(email);
          return null;
        }

        const valid = await verifyPassword(
          parsed.data.password,
          user.passwordHash,
        );

        if (!valid) {
          recordLoginFailure(email);
          return null;
        }

        if (user.role !== UserRole.ADMIN) {
          recordLoginFailure(email);
          return null;
        }

        clearLoginFailures(email);

        return {
          id: user.id,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
        token.email = user.email;
        if (user.role === UserRole.ADMIN) {
          token.role = UserRole.ADMIN;
        }
      }

      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.email = token.email ?? "";
        if (token.role === UserRole.ADMIN) {
          session.user.role = UserRole.ADMIN;
        }
      }

      return session;
    },
  },
} satisfies NextAuthConfig;
