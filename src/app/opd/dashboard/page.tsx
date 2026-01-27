"use client";

import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  XCircle,
  Clock,
  Inbox,
  LucideIcon,
  Users,
  FileText
} from "lucide-react";
import { Card, CardContent } from "@/app/ui/card";
// [IMPORT] Interface dari layanan.ts
import { FormPengajuan, FormPemohon, JenisPelayanan, ApiResponse, DashboardStats } from "@/types/layanan";

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  gradient: string;
  textColor: string;
  iconColor: string;
}

const SkeletonLoader = () => (
  <div className="p-6 lg:p-10 w-full min-h-screen space-y-12 animate-pulse">
    <div className="flex justify-center w-full">
      <div className="w-[95%] max-w-[1200px] h-[300px] bg-slate-200 rounded-3xl"></div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-[1200px] mx-auto w-full px-4">
      {[...Array(9)].map((_, i) => (
        <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>
      ))}
    </div>
  </div>
);

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    layananMenunggu: 0, layananDitolak: 0, layananDisetujui: 0,
    suratMenunggu: 0, suratDitolak: 0, suratDisetujui: 0,
    masyarakatMenunggu: 0, masyarakatDitolak: 0, masyarakatDisetujui: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const userInfo = Cookies.get("user_info");
      
      if (!userInfo) {
        setIsLoading(false);
        return;
      }

      try {
        const parsed = JSON.parse(userInfo);
        const idOpd = parsed.id_opd;

        if (idOpd) {
          const [layananRes, pengajuanRes, permohonanRes] = await Promise.all([
            axios.get<ApiResponse<JenisPelayanan>>(`${apiUrl}/standar-pelayanan/opd/${idOpd}`, { withCredentials: true }),
            axios.get<FormPengajuan[]>(`${apiUrl}/my-opd/pengajuan?tujuan_opd=${idOpd}`, { withCredentials: true }),
            axios.get<ApiResponse<FormPemohon>>(`${apiUrl}/form-pemohon/opd/${idOpd}`, { withCredentials: true })
          ]);

          const allLayanan = layananRes.data.data || [];
          const allPengajuan = Array.isArray(pengajuanRes.data) ? pengajuanRes.data : [];
          const allPermohonan = permohonanRes.data.data || [];

          setStats({
            // 1. Standar Layanan
            layananMenunggu: allLayanan.filter(i => i.status_validasi === "Menunggu Validasi").length,
            layananDitolak: allLayanan.filter(i => i.status_validasi === "Ditolak").length,
            layananDisetujui: allLayanan.filter(i => i.status_validasi === "Disetujui").length,

            // 2. Surat Masuk
            suratMenunggu: allPengajuan.filter(i => ["Baru", "Menunggu", "Diproses"].includes(i.status_proses)).length,
            suratDitolak: allPengajuan.filter(i => i.status_proses === "Ditolak").length,
            suratDisetujui: allPengajuan.filter(i => i.status_proses === "Selesai").length,

            // 3. Masyarakat
            masyarakatMenunggu: allPermohonan.filter(i => ["Menunggu", "Baru", "Menunggu Validasi"].includes(i.status_validasi)).length,
            masyarakatDitolak: allPermohonan.filter(i => i.status_validasi === "Ditolak").length,
            masyarakatDisetujui: allPermohonan.filter(i => i.status_validasi === "Disetujui").length,
          });
        }
      } catch (error) {
        console.error("Gagal memuat dashboard:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [apiUrl]);

  if (isLoading) {
    return <SkeletonLoader />;
  }

  return (
    <div className="p-6 lg:p-10 min-h-screen w-full space-y-10">
      
      {/* HEADER BANNER */}
      <div className="flex justify-center w-full">
        <div className="bg-gradient-to-br from-[#f2fcfe] to-[#1c92d2] rounded-3xl p-8 shadow-xl flex flex-col items-center justify-center text-center relative overflow-hidden w-[95%] max-w-[1200px] min-h-[300px]">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full -translate-y-36 translate-x-36" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-white/10 rounded-full translate-y-24 -translate-x-24" />
          <div className="relative z-10 flex flex-col items-center">
            <Image
              src="/bpd/madiun.png"
              alt="Logo Pemerintah Kota Madiun"
              width={140}
              height={140}
              className="mb-4 drop-shadow-md"
              priority
            />
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-wide mb-2">
              Dashboard Pelayanan OPD
            </h1>
            <p className="text-slate-800 text-sm md:text-base max-w-[600px] font-medium">
              Sistem Informasi Standar Pelayanan Terpadu Kota Madiun.
            </p>
          </div>
        </div>
      </div>

      {/* --- KONTEN UTAMA (SESUAI SNIPPET ABANG) --- */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-10 max-w-[950px] mx-auto w-full px-2"
      >
        
        {/* GRUP 1: Status Laporan Standar */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-gray-700 flex items-center gap-2 border-b pb-2">
            <FileText className="w-5 h-5 text-indigo-600" /> Status Laporan Standar
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              label='Menunggu Validasi'
              value={stats.layananMenunggu}
              icon={Clock}
              gradient="bg-gradient-to-br from-amber-50 to-amber-100"
              textColor="text-amber-700"
              iconColor="text-amber-500/20"
            />
            <StatCard
              label='Perlu Revisi (Ditolak)'
              value={stats.layananDitolak}
              icon={XCircle}
              gradient="bg-gradient-to-br from-rose-50 to-rose-100"
              textColor="text-rose-700"
              iconColor="text-rose-500/20"
            />
            <StatCard
              label='Telah Disetujui'
              value={stats.layananDisetujui}
              icon={CheckCircle2}
              gradient="bg-gradient-to-br from-emerald-50 to-emerald-100"
              textColor="text-emerald-700"
              iconColor="text-emerald-500/20"
            />
          </div>
        </div>

        {/* GRUP 2: Status Surat Masuk Antar OPD (COPY PASTE DARI SNIPPET ABANG) */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-gray-700 flex items-center gap-2 border-b pb-2">
            <Inbox className="w-5 h-5 text-blue-600" /> Status Surat Masuk Antar OPD
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              label='Menunggu'
              value={stats.suratMenunggu}
              icon={Clock}
              gradient="bg-gradient-to-br from-amber-50 to-amber-100"
              textColor="text-amber-700"
              iconColor="text-amber-500/20"
            />
            <StatCard
              label='Ditolak'
              value={stats.suratDitolak}
              icon={XCircle}
              gradient="bg-gradient-to-br from-rose-50 to-rose-100"
              textColor="text-rose-700"
              iconColor="text-rose-500/20"
            />
            <StatCard
              label='Disetujui'
              value={stats.suratDisetujui}
              icon={CheckCircle2}
              gradient="bg-gradient-to-br from-emerald-50 to-emerald-100"
              textColor="text-emerald-700"
              iconColor="text-emerald-500/20"
            />
          </div>
        </div>

        {/* GRUP 3: Status Layanan Masyarakat */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-gray-700 flex items-center gap-2 border-b pb-2">
            <Users className="w-5 h-5 text-teal-600" /> Status Layanan Masyarakat
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatCard
              label='Menunggu'
              value={stats.masyarakatMenunggu}
              icon={Clock}
              gradient="bg-gradient-to-br from-amber-50 to-amber-100"
              textColor="text-amber-700"
              iconColor="text-amber-500/20"
            />
            <StatCard
              label='Ditolak'
              value={stats.masyarakatDitolak}
              icon={XCircle}
              gradient="bg-gradient-to-br from-rose-50 to-rose-100"
              textColor="text-rose-700"
              iconColor="text-rose-500/20"
            />
            <StatCard
              label='Disetujui'
              value={stats.masyarakatDisetujui}
              icon={CheckCircle2}
              gradient="bg-gradient-to-br from-emerald-50 to-emerald-100"
              textColor="text-emerald-700"
              iconColor="text-emerald-500/20"
            />
          </div>
        </div>

      </motion.div>
    </div>
  );
}

// Desain Card Gradient (Sesuai Snippet)
function StatCard({
  label,
  value,
  icon: Icon,
  gradient,
  textColor,
  iconColor,
}: StatCardProps) {
  return (
    <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }}>
      <Card
        // [UPDATE] Menggunakan h-36 (144px) sesuai kode lama agar tidak kekecilan
        className={`relative overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 rounded-2xl h-36 ${gradient}`}
      >
        {/* [UPDATE] Ikon Besar (h-32 w-32) dan posisi offset besar (-right-6) */}
        <Icon
          className={`absolute -right-6 -bottom-6 h-32 w-32 transform rotate-12 ${iconColor}`}
        />
        
        {/* Padding standar p-6 */}
        <CardContent className="relative p-6 z-10 flex flex-col justify-center h-full">
          {/* Label: text-sm (Standar) */}
          <h3
            className={`text-sm font-semibold uppercase tracking-wide mb-1 ${textColor}`}
          >
            {label}
          </h3>
          
          {/* [UPDATE] Angka: text-5xl (Sangat Besar) sesuai kode lama */}
          <p className={`text-5xl font-extrabold ${textColor}`}>
            {value}
          </p>
        </CardContent>
      </Card>
    </motion.div>
  );
}