import NextAuth from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email?: string | null;
      name?: string | null;
      image?: string | null;
      role?: 'user' | 'admin' | 'superadmin';
    };
  }

  interface User {
    id: string;
    email: string;
    name?: string | null;
    role?: 'user' | 'admin' | 'superadmin';
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role?: 'user' | 'admin' | 'superadmin';
  }
}
