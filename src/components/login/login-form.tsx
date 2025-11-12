"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import Image from "next/image";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/app/ui/button";
import { Card, CardContent } from "@/app/ui/card";
import { Input } from "@/app/ui/input";
import { Label } from "@/app/ui/label";
import { AlertNotification } from "@/app/ui/Alert";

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
        AlertNotification("Login Berhasil", "Anda akan diarahkan...", "success", 3000, false);
        Cookies.set("user_info", JSON.stringify(data.user), { expires: 1 });

        setTimeout(() => {
          router.push(data.redirect);
        }, 1500);
      } else {
        const errorMessage = data.message || "Terjadi kesalahan saat login.";
        AlertNotification("Login Gagal", errorMessage, "error", 2000, true);
      }
    } catch (err: any) {
      AlertNotification("Gagal Terhubung", "Tidak dapat menghubungi server.", "error", 2000, true);
    } finally {
      setStatus("idle");
    }
  };

  return (
    <div
      className={cn(
        "flex min-h-screen items-center justify-center p-8",
        className
      )}
      {...props}
    >
        {/* === CARD DALAM === */}
        <Card className="w-full bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden mb-8">
          <CardContent className="grid md:grid-cols-2 p-0">
            {/* === FORM LOGIN === */}
            <form
              onSubmit={handleSubmit}
              className="p-10 flex flex-col justify-center space-y-6"
            >
              {/* Header Form */}
              <div className="flex flex-col items-center text-center mb-4">
                <Image
                  src="/bpd/login.png"
                  alt="Logo"
                  width={80}
                  height={80}
                  className="mb-3"
                />
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Selamat Datang
                </h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  Login Akun Anda
                </p>
              </div>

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

              {/* Link Daftar */}
              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                Belum punya akun?{" "}
                <a href="/register" className="text-blue-500 hover:underline">
                  Daftar di sini
                </a>
              </p>
            </form>

            {/* === GAMBAR KANAN === */}
            <div className="relative hidden md:flex items-center justify-center bg-white dark:from-gray-800 dark:to-gray-900 p-8">
              <Image
                src="/bpd/Garuda.png"
                alt="Logo Garuda"
                width={420}
                height={380}
                priority
                className="object-contain drop-shadow-lg transition-transform duration-300 hover:scale-105"
              />
            </div>
          </CardContent>
        </Card>
    </div>
  );

}
