import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isPublicRoute = path === '/login';
  const sessionCookie = request.cookies.get('user_session')?.value;
  if (!sessionCookie && !isPublicRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (sessionCookie) {
    try {
      const session = JSON.parse(sessionCookie);  
      if (isPublicRoute || path === '/') {
        if (session.role === 'superadmin' || session.role === 'admin') {
          return NextResponse.redirect(new URL('/dashAdmin', request.url));
        } else {
          return NextResponse.redirect(new URL('/dashEmployee', request.url));
        }
      }
    } catch (e) {
    }
  }
  return NextResponse.next();
}
export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|.*\\.png$).*)',
  ],
};