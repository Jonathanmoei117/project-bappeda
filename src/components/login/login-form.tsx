"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Cookies from "js-cookie"
import Image from "next/image"
import { Loader2, Eye, EyeOff, CircleUserRound } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/app/ui/button"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/app/ui/field"
import { Input } from "@/app/ui/input"
import { AlertNotification } from "@/app/ui/Alert"
import Link from "next/link"

type FormStatus = "idle" | "submitting"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const router = useRouter()
  const [nip, setNip] = useState("")
  const [password, setPassword] = useState("")
  const [status, setStatus] = useState<FormStatus>("idle")
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setStatus("submitting")
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL
      const response = await fetch(`${apiUrl}/login`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nip, password }),
      })
      const data = await response.json()
      if (response.ok && data.success && data.redirect) {
        AlertNotification("Login Berhasil", "Anda akan diarahkan...", "success", 3000, false)
        Cookies.set("user_info", JSON.stringify(data.user), { expires: 1 })
        setTimeout(() => router.push(data.redirect), 1500)
      } else {
        AlertNotification("Login Gagal", data.message || "Terjadi kesalahan saat login.", "error", 2000, true)
      }
    } catch {
      AlertNotification("Gagal Terhubung", "Tidak dapat menghubungi server.", "error", 2000, true)
    } finally {
      setStatus("idle")
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("flex flex-col gap-6", className)}
      {...props}
    >
      <FieldGroup>
        {/* Header */}
        <div className="flex flex-col items-center gap-1 text-center">
          <Image src="/bpd/login.png" alt="Logo" width={70} height={70} />
          <h1 className="text-2xl font-bold">Selamat Datang</h1>
          <p className="text-muted-foreground text-sm text-balance">
            Silakan login untuk melanjutkan
          </p>
        </div>

        {/* NIP */}
        <Field>
          <FieldLabel htmlFor="nip">NIP</FieldLabel>
          <Input
            id="nip"
            type="text"
            placeholder="Masukkan NIP Anda"
            value={nip}
            onChange={(e) => setNip(e.target.value)}
            required
            disabled={status !== "idle"}
          />
        </Field>

        {/* Password */}
        <Field>
          <div className="flex items-center">
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <a
              href="#"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Lupa password?
            </a>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Masukkan password Anda"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={status !== "idle"}
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              tabIndex={-1}
            >
              {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
            </button>
          </div>
        </Field>

        {/* Tombol Login */}
        <Field>
          <Button
            type="submit"
            className="w-full bg-blue-500 text-white hover:bg-blue-400"
            disabled={status !== "idle"}
          >
            {status === "submitting" ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Memproses...
              </>
            ) : (
              "Login"
            )}
          </Button>
        </Field>

        {/* Separator dan Opsi Lainnya */}
        <FieldSeparator> Belum punya akun?</FieldSeparator>

        <Field>
          <Link href="/register">
            <Button
              variant="outline"
              type="button"
              className="w-full bg-gray-200 text-gray-600 hover:bg-gray-300 flex items-center justify-center gap-2"
            >
              Daftar di sini
              <CircleUserRound className="w-5 h-5" />
            </Button>

          </Link>
        </Field>
      </FieldGroup>
    </form>
  )
}