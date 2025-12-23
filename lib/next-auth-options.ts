
import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import { getUserByUsername, verifyPassword } from '@/lib/auth'
import { UserRole } from '@prisma/client'

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: 'Credentials',
            credentials: {
                username: { label: 'ユーザー名', type: 'text' },
                password: { label: 'パスワード', type: 'password' },
            },
            async authorize(credentials) {
                console.log('Login attempt:', { username: credentials?.username }) // Debug

                if (!credentials?.username || !credentials?.password) {
                    console.log('Missing credentials') // Debug
                    return null
                }

                const user = await getUserByUsername(credentials.username)
                if (!user) {
                    console.log('User not found:', credentials.username) // Debug
                    return null
                }

                console.log('User found:', { id: user.id, username: user.username, role: user.role }) // Debug

                const isValid = await verifyPassword(credentials.password, user.passwordHash)
                if (!isValid) {
                    console.log('Invalid password for user:', credentials.username) // Debug
                    return null
                }

                console.log('Login successful') // Debug

                return {
                    id: user.id.toString(),
                    username: user.username,
                    email: user.email,
                    role: user.role,
                }
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.id = user.id
                token.username = (user as any).username
                token.role = (user as any).role
            }
            return token
        },
        async session({ session, token }) {
            if (session.user) {
                session.user.id = token.id as string
                session.user.username = token.username as string
                session.user.role = token.role as UserRole
            }
            return session
        },
    },
    pages: {
        signIn: '/auth/login',
    },
    session: {
        strategy: 'jwt',
    },
    secret: process.env.NEXTAUTH_SECRET,
}
