import type { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { MongoDBAdapter } from "@next-auth/mongodb-adapter";
import bcrypt from "bcryptjs";
import clientPromise, { getDb } from "@/lib/mongodb";
export const authOptions: NextAuthOptions = {
  adapter: MongoDBAdapter(clientPromise), session: { strategy: "jwt" },
  providers: [
    GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID || "", clientSecret: process.env.GOOGLE_CLIENT_SECRET || "" }),
    CredentialsProvider({ name: "Email", credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;
        const user = await (await getDb()).collection("users").findOne({ email: credentials.email.toLowerCase() });
        if (!user?.passwordHash || !(await bcrypt.compare(credentials.password, user.passwordHash))) return null;
        return { id: user._id.toString(), name: user.name, email: user.email };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) { if (user?.id) token.id = user.id; return token; },
    async session({ session, token }) { if (session.user && token.id) (session.user as any).id = String(token.id); return session; }
  },
  pages: { signIn: "/login" }
};
