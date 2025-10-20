"use client" 

import { useState } from "react"
import { useRouter } from "next/navigation"
import Cookies from "js-cookie"
import { cn } from "@/lib/utils"
import { Button } from "@/app/ui/button"
import { Card, CardContent } from "@/app/ui/card"
import { Input } from "@/app/ui/input"
import { Label } from "@/app/ui/label"
import Image from "next/image"
// Import ikon untuk feedback
import { Loader2, Check, X } from "lucide-react"


type FormStatus = "idle" | "submitting" | "success" | "error"


const LoginStatusModal = ({
  status,
  errorMessage,
}: {
  status: FormStatus
  errorMessage?: string
}) => {
  // Modal tidak akan ditampilkan jika statusnya idle
  if (status === "idle") {
    return null
  }

  return (
    // Latar belakang overlay
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in-0">
      {/* Konten Modal */}
      <div className="bg-white rounded-lg shadow-xl p-8 flex flex-col items-center gap-4 w-64 text-center transition-transform duration-300 animate-in zoom-in-95">
        {status === "submitting" && (
          <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
        )}
        {status === "success" && (
          <Check className="h-12 w-12 text-green-500" />
        )}
        {/* Tambahkan kondisi untuk status error */}
        {status === "error" && <X className="h-12 w-12 text-red-500" />}

        <p className="text-lg font-medium text-gray-700">
          {status === "submitting" && "Memproses..."}
          {status === "success" && "Login Berhasil"}
          {status === "error" && "Login Gagal"}
        </p>

        {/* Tampilkan pesan error spesifik jika ada */}
        {status === "error" && errorMessage && (
          <p className="text-sm text-gray-500">{errorMessage}</p>
        )}
      </div>
    </div>
  )
}

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter()
  const [nip, setNip] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [status, setStatus] = useState<FormStatus>("idle")

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setStatus("submitting")

    try {
      const response = await fetch("http://localhost:8080/api/login", {
        method: "POST",
        credentials: "include", 
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nip, password }),
      })

      const data = await response.json()

      // [DIUBAH] Gunakan data.success dari backend sebagai penentu keberhasilan
      if (response.ok && data.success && data.redirect) {
        setStatus("success")

        // [DIHAPUS] Kita tidak perlu lagi mengatur cookie token di sini.
        // Cookies.set("jwt_token", data.token, { expires: 1 });
        // Backend sudah melakukannya secara otomatis (HttpOnly cookie).

        // [TETAP] Simpan info user ke cookie agar bisa ditampilkan di UI (misal: nama user)
        Cookies.set("user_info", JSON.stringify(data.user), { expires: 1 });
        
        // [DIUBAH] Arahkan pengguna ke URL yang diberikan oleh backend.
        // Gunakan router.push untuk navigasi yang lebih mulus di Next.js
        setTimeout(() => {
          router.push(data.redirect);
          // router.refresh() mungkin tidak diperlukan, push saja sudah cukup.
        }, 1500) // Beri jeda agar user melihat modal "Login Berhasil"

      } else {
        // [DIUBAH] Tangani error dari pesan yang dikirim backend
        const errorMessage = data.message || "Terjadi kesalahan yang tidak diketahui.";
        setStatus("error");
        setError(errorMessage);
        setTimeout(() => setStatus("idle"), 2000); 
      }
      
    } catch (err: any) {
      setStatus("error")
      setError("Tidak dapat terhubung ke server.") // Pesan error yang lebih jelas
      setTimeout(() => setStatus("idle"), 2000)
    }
  }
  return (
   <div
  className={cn(
    "flex h-screen w-full overflow-hidden bg-white dark:bg-gray-900",
    className
  )}
  {...props}
>
  {/* Modal Status Login */}
  <LoginStatusModal status={status} errorMessage={error} />

  {/* ==== BAGIAN KANAN: FORM LOGIN ==== */}
  <div className="flex w-full items-center justify-center px-6 py-12 bg-white dark:bg-gray-900">
    <Card className="w-full max-w-md shadow-xl border-none bg-white dark:bg-gray-900">
      <CardContent className="p-8">
        {/* === HEADER FORM === */}
        <div className="mb-8 text-center">
          <Image
            src="/bpd/Logo.png"
            alt="Logo"
            width={60}
            height={60}
            className="mx-auto mb-4"
          />
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
            Selamat Datang
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Login Akun Anda</p>
        </div>

        {/* === FORM LOGIN === */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Input NIP */}
          <div>
            <Label
              htmlFor="nip"
              className="text-sm text-gray-600 dark:text-gray-300"
            >
              NIP
            </Label>
            <Input
              id="nip"
              type="text"
              placeholder="Masukkan NIP Anda"
              value={nip}
              onChange={(e) => setNip(e.target.value)}
              required
              disabled={status !== "idle"}
              className="mt-2"
            />
          </div>

          {/* Input Password */}
          <div>
            <div className="mb-2 flex justify-between">
              <Label
                htmlFor="password"
                className="text-sm text-gray-600 dark:text-gray-300"
              >
                Password
              </Label>
              <a
                href="#"
                className="text-sm text-blue-500 hover:text-blue-400 hover:underline"
              >
                Lupa password?
              </a>
            </div>
            <Input
              id="password"
              type="password"
              placeholder="Masukkan password Anda"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={status !== "idle"}
            />
          </div>

          {/* Tombol Login */}
          <Button
            type="submit"
            className="w-full bg-blue-500 text-white hover:bg-blue-400"
            disabled={status !== "idle"}
          >
            {status === "submitting" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Memproses...
              </>
            ) : (
              "Login"
            )}
          </Button>

          {/* Footer Form */}
          <p className="text-center text-sm text-gray-500 dark:text-gray-400">
            Belum punya akun?{" "}
            <a href="/register" className="text-blue-500 hover:underline">
              Daftar di sini
            </a>
          </p>
        </form>
      </CardContent>
    </Card>
  </div>
</div>
  )
}
