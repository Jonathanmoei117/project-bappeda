// src/app/opd/layout.tsx
import LayoutClient from "@/components/layout/LayoutClient";
import { cookies } from "next/headers";

type User = {
  nama: string;
  jabatan: string;
  role: "pemda" | "opd";
  opd: string;
};

// DIUBAH: Fungsi ini sekarang menjadi 'async' untuk menggunakan cookies()
export default async function PemdaLayout({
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
      console.error("ERROR PARSING COOKIE DI SERVER:", error);
      return <div>Terjadi error saat memuat data pengguna. Cookie mungkin rusak.</div>;
    }
  }

  if (!user) {
    // Pengaman jika cookie tidak ada, mencegah crash
    return <div>Sesi tidak ditemukan. Anda akan diarahkan ke halaman login.</div>;
  }

  // Jika user ada, baru render LayoutClient dengan prop user
  return (
    <LayoutClient user={user} defaultOpen={true}>
      {children}
    </LayoutClient>
  );
}

