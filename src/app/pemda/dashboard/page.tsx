"use client";

import { useEffect, useState } from "react";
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


const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// ====================================================================
// PEMETAAN STATUS
// ====================================================================
const mapStatus = (status: string | undefined): StatusValidasi => {
  if (!status) return "Menunggu Validasi";
  switch (status.toLowerCase()) {
    case "disetujui":
      return "Disetujui";
    case "ditolak":
      return "Ditolak";
    default:
      return "Menunggu Validasi";
  }
};
// ====================================================================

interface DashboardResponse {
  data: JenisPelayanan[];
}


export default function DashboardPage() {
  const [layananData, setLayananData] = useState<JenisPelayanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const selectedOpd = useLayananStore((state) => state.selectedOpd);
  const isTableVisible = useLayananStore((state) => state.isTableVisible);

  const shouldRefetchDashboard = useLayananStore(
    (state) => state.shouldRefetchDashboard
  );
  const setShouldRefetchDashboard = useLayananStore(
    (state) => state.setShouldRefetchDashboard
  );

  // Loading awal
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Fetch data dashboard
  useEffect(() => {
  if (!selectedOpd || !isTableVisible) return;

  const fetchLayanan = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `${apiUrl}/standar-pelayanan/opd/${selectedOpd.id_opd}`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      const json: DashboardResponse = await res.json();

      const mapped = json.data.map((item) => ({
        ...item,
        status_validasi: mapStatus(item.status_validasi),
      }));

      setLayananData(mapped);
    } catch (error) {
      console.error("Gagal fetch data:", error);
    } finally {
      setTimeout(() => setIsLoading(false), 400);
      setShouldRefetchDashboard(false);
    }
  };

  fetchLayanan();
}, [
  selectedOpd,
  isTableVisible,
  shouldRefetchDashboard,
  setShouldRefetchDashboard,
]);
  // Hitung statistik
  const totalMasuk = layananData.length;
  const nungguValidasi = layananData.filter(
    (item) => item.status_validasi === "Menunggu Validasi"
  ).length;
  const diterima = layananData.filter(
    (item) => item.status_validasi === "Disetujui"
  ).length;
  const ditolak = layananData.filter(
    (item) => item.status_validasi === "Ditolak"
  ).length;

  // Variants untuk animasi
  const headerVariants = {
    hidden: { opacity: 0, y: 50 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: easeInOut,
      },
    },
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: easeInOut,
      },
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
                href="/pemda/dashboard"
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
                <Card className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                  <Mail className="absolute -right-8 -bottom-8 h-32 w-32 text-blue-500/20" />
                  <CardContent className="relative p-6">
                    <h3 className="text-base font-medium text-blue-900">
                      Total Masuk
                    </h3>
                    <p className="mt-1 text-4xl font-bold text-blue-900">
                      {totalMasuk}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Menunggu Validasi */}
              <motion.div variants={cardVariants}>
                <Card className="relative overflow-hidden bg-gradient-to-br from-amber-50 to-amber-100 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                  <Send className="absolute -right-8 -bottom-8 h-32 w-32 text-amber-500/20" />
                  <CardContent className="relative p-6">
                    <h3 className="text-base font-medium text-amber-900">
                      Menunggu Validasi
                    </h3>
                    <p className="mt-1 text-4xl font-bold text-amber-900">
                      {nungguValidasi}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Disetujui */}
              <motion.div variants={cardVariants}>
                <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-emerald-100 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                  <CheckCircle className="absolute -right-8 -bottom-8 h-32 w-32 text-emerald-500/20" />
                  <CardContent className="relative p-6">
                    <h3 className="text-base font-medium text-emerald-900">
                      Disetujui
                    </h3>
                    <p className="mt-1 text-4xl font-bold text-emerald-900">
                      {diterima}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Ditolak */}
              <motion.div variants={cardVariants}>
                <Card className="relative overflow-hidden bg-gradient-to-br from-rose-50 to-rose-100 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                  <XCircle className="absolute -right-8 -bottom-8 h-32 w-32 text-rose-500/20" />
                  <CardContent className="relative p-6">
                    <h3 className="text-base font-medium text-rose-900">
                      Ditolak
                    </h3>
                    <p className="mt-1 text-4xl font-bold text-rose-900">
                      {ditolak}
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