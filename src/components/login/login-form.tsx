"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { cn } from "@/lib/utils";
import { Button } from "@/app/ui/button";
import { Card, CardContent } from "@/app/ui/card";
import { Input } from "@/app/ui/input";
import { Label } from "@/app/ui/label";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { AlertNotification } from "@/app/ui/Alert"; // ✅ import SweetAlert2 helper

type FormStatus = "idle" | "submitting";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const router = useRouter();
  const [nip, setNip] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("submitting");

    try {
       const apiUrl = process.env.NEXT_PUBLIC_API_URL;
      console.log('API URL:', apiUrl); // Debug log
      const response = await fetch(`${apiUrl}/login`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ nip, password }),
      });

      const data = await response.json();

      if (response.ok && data.success && data.redirect) {
        // ✅ tampilkan alert sukses
        AlertNotification("Login Berhasil", "Anda akan diarahkan...", "success", 3000, false);

        Cookies.set("user_info", JSON.stringify(data.user), { expires: 1 });

        setTimeout(() => {
          router.push(data.redirect);
        }, 1500);
      } else {
        // ❌ tampilkan alert gagal dari pesan backend
        const errorMessage = data.message || "Terjadi kesalahan saat login.";
        AlertNotification("Login Gagal", errorMessage, "error", 2000, true);
      }
    } catch (err: any) {
      // ❌ alert untuk error koneksi
      AlertNotification("Gagal Terhubung", "Tidak dapat menghubungi server.", "error", 2000, true);
    } finally {
      setStatus("idle");
    }
  };

  return (
    <div
      className={cn(
        "flex h-screen w-full overflow-hidden bg-white dark:bg-gray-900",
        className
      )}
      {...props}
    >
      {/* ==== BAGIAN KANAN: FORM LOGIN ==== */}
      <div className="flex w-full items-center justify-center px-6 py-12 bg-white dark:bg-gray-900">
        <Card className="w-full max-w-md shadow-xl border-none bg-white dark:bg-gray-900">
          <CardContent className="p-8">
            {/* === HEADER FORM === */}
            <div className="mb-8 text-center">
              <Image
                src="/bpd/Marketing.png"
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
  );
}
