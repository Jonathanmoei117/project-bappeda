"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Cookies from "js-cookie";
import { Sparkles } from "lucide-react";

export default function DashboardHeader() {
  const [user, setUser] = useState<{ nama: string; opd: string } | null>(null);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulasi loading minimal 1 detik
    const timer = setTimeout(() => setIsLoading(false), 300);

    // Ambil cookie user_info
    const userInfo = Cookies.get("user_info");
    if (userInfo) {
      try {
        const parsed = JSON.parse(userInfo);
        setUser({
          nama: parsed.nama || "User",
          opd: parsed.opd || "OPD",
        });
      } catch {
        setUser({ nama: "User", opd: "OPD" });
      }
    }

    // Set waktu saat ini dan update tiap menit
    setCurrentTime(new Date());
    const clock = setInterval(() => setCurrentTime(new Date()), 60000);

    return () => {
      clearTimeout(timer);
      clearInterval(clock);
    };
  }, []);

  const getGreeting = () => {
    if (!currentTime) return "Selamat Datang";
    const hour = currentTime.getHours();
    if (hour < 12) return "Selamat Pagi";
    if (hour < 15) return "Selamat Siang";
    if (hour < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  // === Loading spinner ===
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] mt-24 space-y-4">
        <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-blue-500 text-lg font-medium">Memuat data...</p>
      </div>
    );
  }

  // === Tampilan utama ===
  return (
    <div className="mt-14">
      {/* Motion utama — dari atas ke bawah, cepat */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="bg-gradient-to-r from-slate-700 via-slate-800 to-gray-900 rounded-2xl p-8 shadow-xl relative overflow-hidden"
      >
        {/* Dekorasi background */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />

        {/* Isi konten dengan motion halus sedikit delay */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.15, ease: "easeOut" }}
          className="relative z-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-6 h-6 text-amber-400" />
            <span className="text-amber-400 font-semibold text-sm uppercase tracking-wider">
              {getGreeting()}
            </span>
          </div>

          <h1 className="text-4xl font-bold text-white mb-2">
            {user?.nama ?? "User"}
          </h1>
          <p className="text-slate-300 text-lg">
            {currentTime?.toLocaleDateString("id-ID", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
