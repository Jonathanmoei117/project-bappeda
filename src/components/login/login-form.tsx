"use client"

import { useState ,useRef} from "react"
import { useRouter } from "next/navigation"
import Cookies from "js-cookie"
import Image from "next/image"
import { Loader2, Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/app/ui/button"
import {
  Field,
  FieldGroup,
  FieldLabel,

} from "@/app/ui/field"
import { Input } from "@/app/ui/input"
import { AlertNotification } from "@/app/ui/Alert"
import ReCAPTCHA from "react-google-recaptcha"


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
  const [captchaToken, setCaptchaToken] = useState<string | null>(null)
  const recaptchaRef = useRef<ReCAPTCHA>(null);

const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    // 1. Cek apakah Captcha sudah dicentang sebelum request
    if (!captchaToken) {
        AlertNotification("Peringatan", "Silakan selesaikan Captcha terlebih dahulu", "warning", 2000, true)
        return
    }

    setStatus("submitting")

    try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL
        
        const response = await fetch(`${apiUrl}/login`, {
            method: "POST",
            credentials: "include", // Penting jika pakai cookies/session
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
                nip, 
                password, 
                "g-recaptcha-response": captchaToken
            }), 
        })
        
        const data = await response.json()

        if (response.ok && data.success) {
            // --- LOGIN SUKSES ---
            AlertNotification("Login Berhasil", "Anda akan diarahkan...", "success", 3000, false)
            Cookies.set("user_info", JSON.stringify(data.user), { expires: 1 })
            
            if (data.redirect) {
                setTimeout(() => router.push(data.redirect), 1500)
            }
        } else {
            // --- LOGIN GAGAL (API Merespon, tapi NIP/Pass salah) ---
            
            // A. Reset Captcha (Wajib, agar user tidak bisa spam tombol login)
            if (recaptchaRef.current) {
                recaptchaRef.current.reset();
            }
            setCaptchaToken(null); 

            // B. Tentukan Pesan Error Spesifik berdasarkan 'code' dari Backend
            let pesanError = "Terjadi kesalahan pada sistem.";

            if (data.code === "NIP_NOT_FOUND") {
                pesanError = "NIP yang Anda masukkan tidak terdaftar.";
            } else if (data.code === "WRONG_PASSWORD") {
                pesanError = "Password yang Anda masukkan salah.";
            } else {
                // Fallback jika backend mengirim error lain (misal: akun terkunci, dll)
                pesanError = data.error || data.message || "NIP atau Password salah.";
            }

            AlertNotification(
                "Login Gagal", 
                pesanError, 
                "error", 
                2000, 
                true
            )
        }

    } catch (error) {
        // --- ERROR JARINGAN / SERVER MATI (Fetch gagal total) ---
        console.error("Login Error:", error);

        // Reset Captcha juga di sini
        if (recaptchaRef.current) {
            recaptchaRef.current.reset();
        }
        setCaptchaToken(null);

        AlertNotification("Gagal Terhubung", "Tidak dapat menghubungi server. Periksa koneksi internet Anda.", "error", 2000, true)
    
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
          <Image src="/bpd/Happy.png" alt="Logo" width={70} height={70} />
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
        <div className="flex justify-center my-2">
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey="6LdvJT8sAAAAAOtz0A5fF8nb4KEh7jP7GlihyU0g"
            onChange={(token) => setCaptchaToken(token)}
          />
        </div>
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
              "Masuk"
            )}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}