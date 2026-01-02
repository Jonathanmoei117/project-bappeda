"use client";

import { useEffect, useState } from "react";
import Pemohon from "@/components/pemohon/pemohon-form";
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import PolygonBackground from "@/app/ui/PolygonBackground";

export default function PemohonPage() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 200);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-white text-blue-500 space-y-4">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-blue-500 text-lg font-medium">Memuat halaman...</p>
      </div>
    );
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-2">
  <div className="relative hidden lg:block overflow-hidden bg-gradient-to-bl from-blue-400 to-indigo-300">
    <div className="absolute inset-0">
      <PolygonBackground/>
    </div>
    
    {/* Konten overlay dengan flex column */}
    <div className="relative z-11 w-full h-full flex flex-col items-center justify-start text-center px-6 pt-64">
      {/* DotLottie di posisi atas */}
      <div className="mb-4">
        <DotLottieReact
          src="https://lottie.host/f99fce59-394d-45f8-96c7-9a1e0e7d2b21/Mglr1atrLz.lottie"
          loop
          autoplay
          className="w-72 h-72"
        />
      </div>
      
      {/* Teks di bawah DotLottie */}
      <div className="mb-8">
        <h1 className="text-5xl font-bold text-black mb-4 drop-shadow-sm">
          Pengajuan Layanan
        </h1>
        <p className="text-lg text-gray-900 font-medium">
          Ajukan permohonan layanan publik secara online
        </p>
      </div>
      
      {/* Container keuntungan */}
      <div className="mt-8 max-w-md mx-auto">
        <div className="bg-white/20 backdrop-blur-sm rounded-lg p-6">
          <h3 className="text-xl font-bold text-black mb-3">
            Keuntungan Mengajukan Online
          </h3>
          <ul className="text-left text-gray-800 space-y-2">
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              Proses lebih cepat dan efisien
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              Dapat dilacak kapan saja
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              Tidak perlu antri di loket
            </li>
            <li className="flex items-start">
              <span className="text-green-500 mr-2">✓</span>
              Notifikasi status real-time
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>

  {/* Kanan: Form Pengajuan */}
  <div className="flex flex-col gap-4 p-2 md:p-10 bg-background">
    <div className="flex-1 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        <Pemohon />
        {/* Footer info */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-center text-sm text-gray-500">
            Butuh bantuan? Hubungi kami di{" "}
            <a href="tel:+62351xxxxxxx" className="text-blue-500 hover:underline">
              (0351) xxxxxxx
            </a>{" "}
            atau{" "}
            <a href="mailto:layanan@madiunkota.go.id" className="text-blue-500 hover:underline">
              layanan@madiunkota.go.id
            </a>
          </p>
          <p className="text-center text-xs text-gray-400 mt-2">
            Waktu respon maksimal: 3 hari kerja
          </p>
        </div>
      </div>
    </div>
  </div>
</div>
  );
}