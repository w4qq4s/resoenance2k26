import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import { db } from "@/lib/db"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
        qrToken: { label: "QR Token", type: "text" }
      },
      async authorize(credentials) {
        if (credentials?.qrToken) {
          try {
            const decoded = jwt.verify(credentials.qrToken, process.env.NEXTAUTH_SECRET as string) as { judgeId?: string, userId?: string }
            const id = decoded.userId || decoded.judgeId
            if (!id) return null
            const user = await db.user.findUnique({
              where: { id }
            })
            if (!user) return null
            return { id: user.id, email: user.email, role: user.role }
          } catch (e) {
            console.error("QR login failed:", e)
            return null
          }
        }

        if (!credentials?.email || !credentials?.password) return null

        const user = await db.user.findUnique({
          where: { email: credentials.email }
        })
        if (!user) return null

        const isPasswordValid = await bcrypt.compare(credentials.password, user.passwordHash)
        if (!isPasswordValid) return null

        return { id: user.id, email: user.email, role: user.role }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role
        token.id = user.id
      }
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user.role = token.role
        session.user.id = token.id
      }
      return session
    }
  },
  pages: {
    signIn: "/judge/login"
  },
  session: {
    strategy: "jwt"
  },
  secret: process.env.NEXTAUTH_SECRET
}
