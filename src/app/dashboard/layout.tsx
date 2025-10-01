import * as React from "react"
import { cookies } from "next/headers"
import LayoutClient from "@/app/dashboard/LayoutClient"

type User = {
  nama: string
  jabatan: string
  role: string
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const cookieStore = cookies()
  // DIUBAH: Ganti "user_data" menjadi "user_info" agar sesuai dengan yang disimpan saat login
  const userDataCookie = (await cookieStore).get("user_info")

  let user: User = {
    nama: "Guest",
    jabatan: "Not Logged In",
    role: "guest",
  }

  if (userDataCookie) {
    try {
      // Perbaikan: data user sudah ada di dalam userDataCookie.value, tidak perlu .user lagi
      const parsedData = JSON.parse(userDataCookie.value)
      if (parsedData) {
        user = parsedData
      }
    } catch (error) {
      console.error("Gagal parse cookie user_info:", error)
    }
  }

  return (
    <LayoutClient defaultOpen={true} user={user}>
      {children}
    </LayoutClient>
  )
}