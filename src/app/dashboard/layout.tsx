// app/layout.tsx (SERVER)
import { cookies } from "next/headers"
import LayoutClient from "./LayoutClient"

export default async function Layout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true"

  return <LayoutClient defaultOpen={defaultOpen}>{children}</LayoutClient>
}
