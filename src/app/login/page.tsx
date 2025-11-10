import { LoginForm } from "@/components/login/login-form"
import { Star } from "lucide-react"
import Image from "next/image"

export default function LoginPage() {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-white dark:bg-gray-900">
      {/* ==== BAGIAN KIRI (Gambar & Deskripsi) ==== */}
      <div className="hidden lg:flex relative w-3/5 bg-gradient-to-br from-[#f2fcfe] to-[#1c92d2]">
        {/* Dekorasi lingkaran */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full -translate-y-36 translate-x-36" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-white/10 rounded-full translate-y-24 -translate-x-24" />

        {/* Bintang-bintang dengan variasi ukuran */}
        <div className="absolute top-20 left-20">
          <Star className="w-12 h-12 text-white/25" /> {/* Besar */}
        </div>
        <div className="absolute top-40 right-48">
          <Star className="w-8 h-8 text-white/35" /> {/* Sedang */}
        </div>
        <div className="absolute bottom-48 left-48">
          <Star className="w-6 h-6 text-white/40" /> {/* Kecil */}
        </div>
        <div className="absolute bottom-28 right-32">
          <Star className="w-10 h-10 text-white/30" /> {/* Sedang-besar */}
        </div>

        {/* Gambar Garuda yang lebih besar */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Image
            src="/bpd/Garuda.png"
            alt="Garuda"
            width={450} /* Diperbesar menjadi 450 */
            height={450}
            className="object-contain opacity-80" /* Opacity dikurangi agar tidak terlalu dominan */
            priority
          />
        </div>

        {/* Teks di atas Garuda */}
        <div className="absolute inset-0 flex flex-col justify-center items-center px-16 z-10">
          <h1 className="text-4xl font-bold text-white mb-4 text-center">
            Sistem Informasi SPP
          </h1>
          <p className="text-white text-lg leading-relaxed max-w-md text-center">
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
