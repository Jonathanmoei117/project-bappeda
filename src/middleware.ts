import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Debug: Log semua cookies yang tersedia
  const allCookies = request.cookies.getAll();
  console.log('🛡️ Middleware triggered for path:', pathname);
  console.log('🍪 All cookies:', allCookies.map(c => ({ name: c.name, value: c.value ? '***' : 'empty' })));

  // **[UPDATED]** Cek kedua cookie (utama dan fallback)
  const pemdaToken = request.cookies.get('pemda_token')?.value || 
                     request.cookies.get('pemda_token_fallback')?.value;
  const opdToken = request.cookies.get('opd_token')?.value || 
                   request.cookies.get('opd_token_fallback')?.value;

  console.log('🔐 pemda_token exists:', !!pemdaToken);
  console.log('🔐 opd_token exists:', !!opdToken);
  console.log('🌐 Current domain:', request.nextUrl.host);

  // Middleware sekarang HANYA melindungi rute-rute di dalam /pemda dan /opd.
  if (pathname.startsWith('/pemda')) {
    if (!pemdaToken) {
      console.log('🚫 Access denied to /pemda - no pemda_token, redirecting to login');
      return NextResponse.redirect(new URL('/login', request.url));
    }
    console.log('✅ Access granted to /pemda - valid pemda_token found');
  }

  if (pathname.startsWith('/opd')) {
    if (!opdToken) {
      console.log('🚫 Access denied to /opd - no opd_token, redirecting to login');
      return NextResponse.redirect(new URL('/login', request.url));
    }
    console.log('✅ Access granted to /opd - valid opd_token found');
  }

  // Jika semua kondisi aman, izinkan.
  console.log('➡️ Allowing request to proceed');
  return NextResponse.next();
}

// Matcher disederhanakan dan tidak lagi mencakup '/login'.
export const config = {
  matcher: [
    '/pemda/:path*',
    '/opd/:path*',
  ],
};