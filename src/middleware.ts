// middleware.ts

import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Ambil token dari cookie
 const token = request.cookies.get('jwt_token')?.value

  // Jika tidak ada token DAN user mencoba mengakses halaman selain login
  if (!token && !request.nextUrl.pathname.startsWith('/login')) {
    // Redirect ke halaman login
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Jika ada token DAN user mencoba mengakses halaman login, arahkan ke dashboard
  if (token && request.nextUrl.pathname.startsWith('/login')) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Jika semua aman, lanjutkan
  return NextResponse.next()
}

// Tentukan path mana saja yang akan dijaga oleh middleware ini
export const config = {
  matcher: ['/dashboard/:path*'],
}