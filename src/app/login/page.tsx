import { LoginForm } from "@/components/login/login-form"
import Image from "next/image"

export default function LoginPage() {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center p-6 md:p-10">
      {/* ✅ Background pakai Next.js Image */}
      <Image
        src="/bpd/coba.png" // ganti dengan path gambar kamu
        alt="Background"
        fill
        priority
        className="object-cover blur-xs" // ✅ cover + blur
      />
      {/* Overlay supaya teks/form tetap terbaca */}
      <div className="absolute inset-0 bg-black/40" />
      {/* Content */}
      <div className="relative z-10 w-full max-w-sm md:max-w-3xl">
        <LoginForm />
      </div>
    </div>
  )
}
