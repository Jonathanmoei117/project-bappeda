"use client";

import { useState, useEffect } from "react";
import { LoginForm } from "@/components/login/login-form";
import Image from "next/image";
import Waves from "@/app/ui/Waves";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(true);

  // simulasi loading saat halaman pertama dibuka
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 200); // 1.5 detik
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
      {/* Kiri: Wave animasi */}
      <div className="relative hidden lg:block overflow-hidden bg-gradient-to-bl from-green-400 to-indigo-300">
        {/* Background animasi */}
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

        {/* Konten overlay */}
        <div className="relative z-10 w-full h-full flex flex-col items-center justify-center text-center px-6">
          {/* Logo di tengah */}
          <Image
            src="/bpd/madiun.png"
            alt="Logo Madiun"
            width={200}
            height={200}
            className="object-contain mb-6"
          />

          {/* Judul & subjudul di bawah logo */}
          <div>
            <h1 className="text-5xl font-bold text-black mb-2 drop-shadow-sm">
              SISPP
            </h1>
            <p className="text-lg text-gray-900 font-medium">
              Sistem Informasi Standar Pelayanan Publik
            </p>
          </div>
        </div>
      </div>

      {/* Kanan: Form Login */}
      <div className="flex flex-col gap-4 p-6 md:p-10 bg-background">
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
}
