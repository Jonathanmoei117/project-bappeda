import { LoginForm } from "@/components/login/login-form"
import Image from "next/image"

export default function LoginPage() {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-white dark:bg-gray-900">
      {/* ==== BAGIAN KIRI (Gambar & Deskripsi) ==== */}
      <div className="hidden lg:flex relative w-3/5">
        <Image
          src="/bpd/IMG2.png"
          alt="Background"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gray-900/70 flex flex-col justify-center items-center px-16">
          <h1 className="text-4xl font-bold text-white mb-4 text-center">
            Sistem Informasi SPP
          </h1>
          <p className="text-gray-200 text-lg leading-relaxed max-w-md text-center">
            Selamat datang di portal Standar pelayanan publik Kota Madiun. Silakan login untuk
            melanjutkan akses ke sistem layanan.
          </p>
        </div>
      </div>

      {/* ==== BAGIAN KANAN (Form Login) ==== */}
      <div className="flex w-full lg:w-2/5 items-center justify-center p-6 bg-white dark:bg-gray-900">
        <div className="w-full max-w-md">
          <LoginForm />
        </div>
      </div>
    </div>

  )
}
