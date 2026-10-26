import NextAuth from "next-auth";
import { authConfig } from "@/src/auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig);
