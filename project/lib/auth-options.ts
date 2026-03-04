import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { verifyPassword } from './auth';
import User from '@/models/User';
import dbConnect from '@/lib/mongodb';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password are required');
        }

        await dbConnect();
        const user = await User.findOne({ email: credentials.email });
        
        if (!user) {
          throw new Error('No user found with this email');
        }

        const isValid = await verifyPassword(credentials.password, user.password);
        
        if (!isValid) {
          throw new Error('Invalid password');
        }

        // If role is specified in credentials, verify the user has that role
        if (credentials.role && user.role !== credentials.role) {
          throw new Error('Insufficient permissions');
        }

        return { 
          id: user._id.toString(), 
          email: user.email,
          name: user.name,
          role: user.role || 'user'
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        // Include role from user object if it exists
        if ('role' in user) {
          token.role = user.role as 'user' | 'admin' | 'superadmin';
        } else {
          token.role = 'user';
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session?.user) {
        session.user.id = token.id as string;
        // Include role in session if it exists in token
        session.user.role = (token.role as 'user' | 'admin' | 'superadmin') || 'user';
      }
      return session;
    }
  },
  pages: {
    signIn: '/auth/signin',
    signOut: '/auth/signin',
    error: '/auth/error',
  },
  events: {
    async signIn({ user, account }) {
      // Handle admin login redirection
      if (account?.provider === 'credentials' && user.role === 'admin') {
        // The actual redirection will be handled by the middleware
        // and the admin login page
      }
    },
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
};
