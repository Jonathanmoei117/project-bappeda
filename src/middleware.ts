import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const pemdaToken = request.cookies.get('pemda_token')?.value;
  const opdToken = request.cookies.get('opd_token')?.value;

  // Middleware sekarang HANYA melindungi rute-rute di dalam /pemda dan /opd.
  // Ia tidak lagi peduli dengan halaman /login.

  if (pathname.startsWith('/pemda') && !pemdaToken) {
    // Jika mencoba akses halaman Pemda tanpa token, lempar ke login.
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (pathname.startsWith('/opd') && !opdToken) {
    // Jika mencoba akses halaman OPD tanpa token, lempar ke login.
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Jika semua kondisi aman (misalnya, user Pemda di halaman Pemda), izinkan.
  return NextResponse.next();
}

// Matcher disederhanakan dan tidak lagi mencakup '/login'.
// Middleware hanya akan aktif untuk rute yang diawali /pemda atau /opd.
export const config = {
  matcher: [
    '/pemda/:path*',
    '/opd/:path*',
  ],
};

