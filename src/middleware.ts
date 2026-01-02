import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Fungsi sederhana untuk decode payload JWT tanpa library (hanya untuk baca, bukan validasi tanda tangan)
function parseJwt(token: string) {
  try {
    return JSON.parse(atob(token.split('.')[1]));
  } catch (e) {
    return null;
  }
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  const pemdaToken = request.cookies.get('pemda_token')?.value;
  const opdToken = request.cookies.get('opd_token')?.value;

  // 1. PROTEKSI RUTE PEMDA
  if (pathname.startsWith('/pemda')) {
    if (!pemdaToken) return NextResponse.redirect(new URL('/login', request.url));

    const payload = parseJwt(pemdaToken);
    const role = payload?.role;

    // JIKA STAFF_PEMDA mencoba masuk ke menu selain laporan/dashboard
    // Asumsi: Menu admin ada di /pemda/kelola-opd atau /pemda/validasi
    const isAdminMenu = pathname.includes('/validasi') || pathname.includes('/kelola');
    if (role === 'STAFF_PEMDA' && isAdminMenu) {
      return NextResponse.redirect(new URL('/pemda/dashboard?error=unauthorized', request.url));
    }
  }

  // 2. PROTEKSI RUTE OPD
  if (pathname.startsWith('/opd')) {
    if (!opdToken) return NextResponse.redirect(new URL('/login', request.url));

    const payload = parseJwt(opdToken);
    const role = payload?.role;

    // JIKA STAFF_OPD mencoba masuk ke menu pengaturan OPD atau hapus-hapus
    const isSuperMenu = pathname.includes('/pengaturan') || pathname.includes('/admin-only');
    if (role === 'STAFF_OPD' && isSuperMenu) {
      return NextResponse.redirect(new URL('/opd/dashboard?error=unauthorized', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/pemda/:path*', '/opd/:path*'],
};