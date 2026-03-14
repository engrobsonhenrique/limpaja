import { NextAuthOptions } from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import prisma from '@/lib/prisma'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as NextAuthOptions['adapter'],
  providers: [
    {
      id: 'kinde',
      name: 'Kinde',
      type: 'oauth',
      wellKnown: `${process.env.KINDE_ISSUER_URL}/.well-known/openid-configuration`,
      clientId: process.env.KINDE_CLIENT_ID,
      clientSecret: process.env.KINDE_CLIENT_SECRET,
      authorization: { params: { scope: 'openid profile email' } },
      idToken: true,
      checks: ['state'],
      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name ?? `${profile.given_name ?? ''} ${profile.family_name ?? ''}`.trim(),
          email: profile.email,
          image: profile.picture ?? null,
          role: 'CUSTOMER',
          providerId: null,
          customerId: null,
        }
      },
    },
  ],
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: '/login',
  },
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id
        token.role = user.role
        token.providerId = user.providerId ?? null
        token.customerId = user.customerId ?? null
      }

      // For OAuth sign-ins (Kinde), load role/customer/provider from DB
      if (account && account.provider === 'kinde') {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          include: { provider: true, customer: true },
        })
        if (dbUser) {
          token.role = dbUser.role
          token.providerId = dbUser.provider?.id ?? null
          token.customerId = dbUser.customer?.id ?? null

          // Create Customer record on first OAuth sign-in
          if (!dbUser.customer) {
            const customer = await prisma.customer.create({
              data: {
                fullName: dbUser.name ?? dbUser.email,
                email: dbUser.email,
                userId: dbUser.id,
              },
            })
            token.customerId = customer.id
          }
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id
        session.user.role = token.role
        session.user.providerId = token.providerId ?? null
        session.user.customerId = token.customerId ?? null
      }
      return session
    },
  },
}
