import "./globals.css"


export const metadata = {
  title: "Hero Header Inc.",
  description: "Landing page modern dengan Tailwind + Next.js",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <main className="flex-1">{children}</main>
      </body>
    </html>
  )
}
