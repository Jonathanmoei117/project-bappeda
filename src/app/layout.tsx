import "./globals.css"
import type { Metadata } from "next";

export const metadata: Metadata = {
  
  title: "SISPP", 
  description: "Aplikasi Perencanaan Pembangunan Daerah",
  icons: {
    icon: "/bpd/madiun.png", 
  },
  
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <main className="flex-1">{children}</main>
      </body>
    </html>
  )
}
