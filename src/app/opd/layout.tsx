// src/app/opd/layout.tsx
import LayoutClient from "@/components/layout/LayoutClient";
import { cookies } from "next/headers";
import { redirect } from 'next/navigation'; // <-- 1. Import fungsi redirect


type User = {
  nama: string;
  jabatan: string;
  role: "pemda" | "opd";
  opd: string;
};

// DIUBAH: Fungsi ini sekarang menjadi 'async' untuk menggunakan cookies()
export default async function OpdLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const userInfoCookie = cookieStore.get("user_info");
  let user: User | null = null;

  if (userInfoCookie?.value) {
    try {
      user = JSON.parse(userInfoCookie.value);
    } catch (error) {
     console.error("Cookie user_info rusak:", error);
  
      redirect('/login');
    }
  }

  if (!user) {
    redirect('/login');
  }

  // Jika user ada, baru render LayoutClient dengan prop user
  return (
    <LayoutClient user={user} defaultOpen={true}>
      {children}
    </LayoutClient>
  );
}

