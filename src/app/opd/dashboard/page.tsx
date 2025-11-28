"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, easeInOut, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Card, CardContent } from "@/app/ui/card";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
} from "@/app/ui/breadcrumb";
import { Mail, Send, XCircle, CheckCircle, House } from "lucide-react";
import { useLayananStore } from "@/types/layananStore";
import { JenisPelayanan } from "@/types/layanan";
import type { StatusValidasi } from "@/types/layanan";
import Cookies from "js-cookie";

interface UserCookie {
  id: number;
  id_opd: number;
}

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// ====================================================================
// PEMETAAN STATUS
// ====================================================================
const mapStatus = (status: string | undefined): StatusValidasi => {
  if (!status) return "Menunggu Validasi";
  const s = status.toLowerCase();
  if (s === "disetujui") return "Disetujui";
  if (s === "ditolak") return "Ditolak";
  return "Menunggu Validasi";
};
// ====================================================================

interface DashboardResponse {
  data: JenisPelayanan[];
}

// HELPER: Ambil ID OPD dari Cookie
const getIdOpdFromCookie = (): number | null => {
  const userInfoCookie = Cookies.get("user_info");
  if (!userInfoCookie) return null;
  try {
    const parsed = JSON.parse(userInfoCookie) as UserCookie;
    return parsed.id_opd || null;
  } catch {
    return null;
  }
};

export default function DashboardPage() {
  const [layananData, setLayananData] = useState<JenisPelayanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // [PERBAIKAN 1] Gunakan selectedDate dari store (hapus selectedYear/Month)
  const { isTableVisible, selectedDate, shouldRefetchDashboard, setShouldRefetchDashboard } = useLayananStore();
  
  // Loading awal (Simulasi)
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Fetch data dashboard
  useEffect(() => {
    const idOpd = getIdOpdFromCookie();

    // [PERBAIKAN 2] Validasi selectedDate
    if (!idOpd || !isTableVisible || !selectedDate) {
      // Jika tabel tidak aktif, kosongkan data agar kartu statistik juga 0
      if (!isTableVisible) setLayananData([]);
      return;
    }

    const fetchLayanan = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(
          `${apiUrl}/standar-pelayanan/opd/${idOpd}`,
          {
            credentials: "include",
            cache: "no-store",
          }
        );

        if (!res.ok) throw new Error("Gagal mengambil data");

        const json: DashboardResponse = await res.json();
        const rawData = json.data || [];

        // [PERBAIKAN 3] Filter Data berdasarkan Bulan & Tahun dari selectedDate
        const targetDate = new Date(selectedDate);
        const targetYear = targetDate.getFullYear();
        const targetMonth = targetDate.getMonth(); // 0-11

        const filteredByDate = rawData.filter((item) => {
           const itemDate = new Date(item.created_at);
           return (
             itemDate.getFullYear() === targetYear && 
             itemDate.getMonth() === targetMonth
           );
        });

        const mapped = filteredByDate.map((item) => ({
          ...item,
          status_validasi: mapStatus(item.status_validasi),
        }));

        setLayananData(mapped);
      } catch (error) {
        console.error("Gagal fetch data:", error);
        setLayananData([]);
      } finally {
        setTimeout(() => setIsLoading(false), 400);
        setShouldRefetchDashboard(false);
      }
    };

    fetchLayanan();
  }, [
    isTableVisible,
    selectedDate, // [PERBAIKAN 4] Dependency selectedDate
    shouldRefetchDashboard,
    setShouldRefetchDashboard,
  ]);

  // Hitung statistik (Menggunakan useMemo agar efisien)
  const stats = useMemo(() => {
      return {
        total: layananData.length,
        menunggu: layananData.filter((i) => i.status_validasi === "Menunggu Validasi").length,
        disetujui: layananData.filter((i) => i.status_validasi === "Disetujui").length,
        ditolak: layananData.filter((i) => i.status_validasi === "Ditolak").length
      };
  }, [layananData]);

  // Variants untuk animasi
  const headerVariants = {
    hidden: { opacity: 0, y: 50 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: easeInOut },
    },
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: easeInOut },
    },
  };

  // LOADING SCREEN
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-white space-y-4">
        <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-blue-400 text-lg font-medium">Memuat data...</p>
      </div>
    );
  }

  return (
    <div className="p-2">
      {/* BREADCRUMB */}
      <div className="mb-12 -mt-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
             <BreadcrumbLink
                href="/opd/dashboard"
                className="flex items-center gap-2 text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-6 h-6 text-gray-600 hover:text-black transition-colors duration-200" />
              </BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* HEADER dengan animasi dari bawah */}
      <motion.div
        variants={headerVariants}
        initial="hidden"
        animate="show"
        className="relative mt-4 flex flex-col items-center space-y-10"
      >
        {/* Header utama */}
        <div className="bg-gradient-to-br from-[#f2fcfe] to-[#1c92d2] rounded-3xl p-10 shadow-2xl flex flex-col items-center justify-center text-center relative overflow-hidden w-[95%] max-w-[1200px] min-h-[380px]">
          {/* Dekorasi bulat */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full -translate-y-36 translate-x-36" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-white/10 rounded-full translate-y-24 -translate-x-24" />

          <div className="relative z-10 flex flex-col items-center">
            <Image
              src="/bpd/madiun.png"
              alt="Logo Pemerintah Kota Madiun"
              width={170}
              height={170}
              className="mb-5"
              priority
            />
            <h1 className="text-3xl font-bold text-white tracking-wide mb-2">
              Pemerintah Kota Madiun
            </h1>
            <p className="text-black text-base max-w-[600px]">
              Sistem Informasi Standar Pelayanan Terpadu Kota Madiun. Akses data terverifikasi
              dan pantau perkembangan layanan publik dengan teknologi terkini.
            </p>
          </div>
        </div>

        {/* CARD STATISTIK - muncul berurutan hanya ketika table visible */}
        <AnimatePresence>
          {isTableVisible && (
            <motion.div
              key="stats-cards"
              variants={containerVariants}
              initial="hidden"
              animate="show"
              exit="hidden"
              className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
            >
              {/* Total Masuk */}
              <motion.div variants={cardVariants}>
                <Card className="relative overflow-hidden bg-gradient-to-br from-gray-200 to-gray-400 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                  <Mail className="absolute -right-8 -bottom-8 h-32 w-32 text-gray-500/20" />
                  <CardContent className="relative p-6">
                    <h3 className="text-base font-medium text-gray-700">
                      Total Masuk
                    </h3>
                    <p className="mt-1 text-4xl font-bold text-gray-900">
                      {stats.total}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Menunggu Validasi */}
              <motion.div variants={cardVariants}>
                <Card className="relative overflow-hidden bg-gradient-to-br from-yellow-300 to-amber-500 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                  <Send className="absolute -right-8 -bottom-8 h-32 w-32 text-white/20" />
                  <CardContent className="relative p-6">
                    <h3 className="text-base font-medium text-white/90">
                      Menunggu Validasi
                    </h3>
                    <p className="mt-1 text-4xl font-bold text-white">
                      {stats.menunggu}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Disetujui */}
              <motion.div variants={cardVariants}>
                <Card className="relative overflow-hidden bg-gradient-to-br from-lime-300 to-green-500 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                  <CheckCircle className="absolute -right-8 -bottom-8 h-32 w-32 text-white/20" />
                  <CardContent className="relative p-6">
                    <h3 className="text-base font-medium text-white/90">
                      Disetujui
                    </h3>
                    <p className="mt-1 text-4xl font-bold text-white">
                      {stats.disetujui}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Ditolak */}
              <motion.div variants={cardVariants}>
                <Card className="relative overflow-hidden bg-gradient-to-br from-red-400 to-red-600 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                  <XCircle className="absolute -right-8 -bottom-8 h-32 w-32 text-white/20" />
                  <CardContent className="relative p-6">
                    <h3 className="text-base font-medium text-white/90">
                      Ditolak
                    </h3>
                    <p className="mt-1 text-4xl font-bold text-white">
                      {stats.ditolak}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}