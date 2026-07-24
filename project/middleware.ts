import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyTokenEdge } from './lib/edge-auth';

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // Admin routes - redirect to admin login
  const isAdminRoute = pathname.startsWith('/admin');
  if (isAdminRoute && !pathname.startsWith('/admin/login')) {
    if (!token) {
      const url = new URL('/admin/login', request.url);
      url.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(url);
    }
    
    // If token exists, verify it
    const decoded = await verifyTokenEdge(token);
    if (!decoded || !['admin', 'superadmin'].includes(decoded.role)) {
      const url = new URL('/admin/login', request.url);
      url.searchParams.set('error', 'AccessDenied');
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // Protected routes (cart is public; checkout can enforce auth server-side)
  const protectedRoutes = ['/orders', '/sell', '/notes/upload'];
  
  // Skip middleware for public routes
  const publicRoutes = ['/sell-rent'];
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next();
  }
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  if (token) {
    const decoded = await verifyTokenEdge(token);
    if (!decoded && isProtectedRoute) {
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/orders/:path*',
    '/sell/:path*',
    '/notes/upload/:path*',
    '/admin/:path*',
    '/((?!api|_next/static|_next/image|favicon.ico|auth/).*)',
  ],
};