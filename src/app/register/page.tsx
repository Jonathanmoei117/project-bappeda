"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { RegisterForm } from "@/components/register/register-form";
import Image from "next/image";
import Waves from "@/app/ui/Waves";
import { X } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 200);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-white text-blue-500 space-y-4">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-blue-500 text-lg font-medium">Memuat data...</p>
      </div>
    );
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Kiri: Logo + Wave */}
      <div className="relative overflow-hidden bg-gradient-to-bl from-indigo-300 to-green-400 flex items-center justify-center">
        <div className="absolute inset-0">
          <Waves
            backgroundColor="transparent"
            waveSpeedX={0.05}
            waveSpeedY={0.05}
            waveAmpX={25}
            waveAmpY={20}
            friction={0.9}
            tension={0.01}
            maxCursorMove={120}
            xGap={12}
            yGap={36}
          />
        </div>

        <div className="relative z-10 text-center px-6">
          <Image
            src="/bpd/madiun.png"
            alt="Logo Madiun"
            width={180}
            height={180}
            className="mx-auto mb-4"
          />
          <h1 className="text-4xl font-bold text-black mb-2 drop-shadow-sm">SISPP</h1>
          <p className="text-base text-gray-900 font-medium">
            Sistem Informasi Standar Pelayanan Publik
          </p>
        </div>
      </div>

      {/* Kanan: Form Register */}
      <div className="relative flex flex-col justify-center bg-background px-6 md:px-12 lg:px-16 py-8">
        {/* Tombol X di pojok kanan atas */}
        <button
          type="button"
          onClick={() => router.push("/login")}
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 transition-colors"
          aria-label="Kembali ke Login"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="mx-auto w-full max-w-lg">
          <RegisterForm className="max-h-[80vh]" />
        </div>
      </div>
    </div>
  );
}