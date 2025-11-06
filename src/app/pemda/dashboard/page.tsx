"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Card, CardContent } from "@/app/ui/card";
import { Mail, Send, XCircle, CheckCircle } from "lucide-react";
import { useLayananStore } from "@/types/layananStore";
import { JenisPelayanan } from "@/types/layanan";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// ====================================================================
// PEMETAAN STATUS
// ====================================================================
const mapStatus = (status: string | undefined) => {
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
    const timer = setTimeout(() => setIsLoading(false), 1000);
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

        const result = await res.json();
        const mapped = (result.data || result).map((item: any) => ({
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
  }, [selectedOpd, isTableVisible, shouldRefetchDashboard]);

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
    <div className="relative mt-10 flex flex-col items-center space-y-10">
      {/* HEADER */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-gradient-to-br from-[#f2fcfe] to-[#1c92d2] rounded-3xl p-10 shadow-2xl flex flex-col items-center justify-center text-center relative overflow-hidden w-[95%] max-w-[1200px] min-h-[380px]"
      >
        {/* Dekorasi bulat disesuaikan dengan warna baru */}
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

          <p className="text-white/80 text-base max-w-[600px]">
            Silakan pilih OPD dan Tahun, lalu tekan tombol “Aktivasi” untuk
            menampilkan data layanan.
          </p>
        </div>
      </motion.div>

      {/* CARD STATISTIK */}
      {isTableVisible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {/* Total Masuk */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-gray-200 to-gray-400 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
            <Mail className="absolute -right-8 -bottom-8 h-32 w-32 text-gray-500/20" />
            <CardContent className="relative p-6">
              <h3 className="text-base font-medium text-gray-700">Total Masuk</h3>
              <p className="mt-1 text-4xl font-bold text-gray-900">{totalMasuk}</p>
            </CardContent>
          </Card>

          {/* Menunggu Validasi */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-yellow-300 to-amber-500 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
            <Send className="absolute -right-8 -bottom-8 h-32 w-32 text-white/20" />
            <CardContent className="relative p-6">
              <h3 className="text-base font-medium text-white/90">Menunggu Validasi</h3>
              <p className="mt-1 text-4xl font-bold text-white">{nungguValidasi}</p>
            </CardContent>
          </Card>

          {/* Disetujui */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-lime-300 to-green-500 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
            <CheckCircle className="absolute -right-8 -bottom-8 h-32 w-32 text-white/20" />
            <CardContent className="relative p-6">
              <h3 className="text-base font-medium text-white/90">Disetujui</h3>
              <p className="mt-1 text-4xl font-bold text-white">{diterima}</p>
            </CardContent>
          </Card>

          {/* Ditolak */}
          <Card className="relative overflow-hidden bg-gradient-to-br from-red-400 to-red-600 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
            <XCircle className="absolute -right-8 -bottom-8 h-32 w-32 text-white/20" />
            <CardContent className="relative p-6">
              <h3 className="text-base font-medium text-white/90">Ditolak</h3>
              <p className="mt-1 text-4xl font-bold text-white">{ditolak}</p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
