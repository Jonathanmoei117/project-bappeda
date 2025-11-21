"use client";

import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import Link from "next/link";
import Image from "next/image"; // [BARU] Import Image
import { motion } from "framer-motion";
import {
  FileText,
  MessageSquare,
  Users,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock,
  Inbox
} from "lucide-react";

import { Card, CardContent } from "@/app/ui/card";

// --- TYPES ---
interface DashboardStats {
  totalLayanan: number;
  totalPengajuan: number;
  menunggu: number;
  disetujui: number;
  ditolak: number;
}

// Interface untuk respon API
interface ApiResponse {
  data: any[];
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalLayanan: 0,
    totalPengajuan: 0,
    menunggu: 0,
    disetujui: 0,
    ditolak: 0,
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
          // 1. Fetch Standar Pelayanan
          const layananRes = await axios.get<ApiResponse>(`${apiUrl}/standar-pelayanan/opd/${idOpd}`, { withCredentials: true });
          const layananData = Array.isArray(layananRes.data.data) ? layananRes.data.data : [];

          // 2. Fetch Pengajuan Masuk (Internal)
          const pengajuanRes = await axios.get<ApiResponse>(`${apiUrl}/pengajuan?id_opd=${idOpd}`, { withCredentials: true });
          
          const rawPengajuan = pengajuanRes.data as any; 
          const pengajuanData = Array.isArray(rawPengajuan.data) ? rawPengajuan.data : (Array.isArray(rawPengajuan) ? rawPengajuan : []);

          // Hitung Statistik
          const menunggu = layananData.filter((i: any) => i.status_validasi === "Menunggu Validasi").length;
          const disetujui = layananData.filter((i: any) => i.status_validasi === "Disetujui").length;
          const ditolak = layananData.filter((i: any) => i.status_validasi === "Ditolak").length;

          setStats({
            totalLayanan: layananData.length,
            totalPengajuan: pengajuanData.length, 
            menunggu,
            disetujui,
            ditolak
          });
        }
      } catch (error) {
        console.error("Gagal memuat statistik dashboard:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="p-8 w-full min-h-screen bg-slate-50 flex items-center justify-center">
         <div className="animate-pulse flex flex-col items-center">
            <div className="h-12 w-12 bg-slate-200 rounded-full mb-4"></div>
            <div className="h-4 w-32 bg-slate-200 rounded"></div>
         </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-10 min-h-screen w-full space-y-10">
      
      {/* === 1. HEADER UTAMA (PEMDA STYLE) === */}
      <div className="flex justify-center w-full mb-6">
        <div className="bg-gradient-to-br from-[#f2fcfe] to-[#1c92d2] rounded-3xl p-10 shadow-2xl flex flex-col items-center justify-center text-center relative overflow-hidden w-full max-w-[1200px] min-h-[380px] mx-auto">
          {/* Dekorasi bulat */}
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full -translate-y-36 translate-x-36" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-white/10 rounded-full translate-y-24 -translate-x-24" />

          <div className="relative z-10 flex flex-col items-center">
            <Image
              src="/bpd/madiun.png" // Pastikan file ini ada di folder public/bpd/
              alt="Logo Pemerintah Kota Madiun"
              width={170}
              height={170}
              className="mb-5 drop-shadow-md"
              priority
            />
            <h1 className="text-3xl md:text-4xl font-bold text-white tracking-wide mb-3 drop-shadow-sm">
              Pemerintah Kota Madiun
            </h1>
            <p className="text-white/90 text-base md:text-lg max-w-[600px] leading-relaxed">
              Sistem Informasi Standar Pelayanan Terpadu Kota Madiun. Akses data terverifikasi
              dan pantau perkembangan layanan publik dengan teknologi terkini.
            </p>
          </div>
        </div>
      </div>

      {/* === 2. KARTU STATISTIK (STATUS LAYANAN) === */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-[1200px] mx-auto w-full">
         {/* Total Layanan */}
         <StatCard 
            label="Total Standar Layanan"
            value={stats.totalLayanan}
            icon={<FileText className="w-6 h-6 text-blue-600" />}
            color="bg-blue-50 border-blue-100"
         />
         {/* Menunggu */}
         <StatCard 
            label="Menunggu Validasi"
            value={stats.menunggu}
            icon={<Clock className="w-6 h-6 text-amber-600" />}
            color="bg-amber-50 border-amber-100"
         />
         {/* Disetujui */}
         <StatCard 
            label="Disetujui"
            value={stats.disetujui}
            icon={<CheckCircle2 className="w-6 h-6 text-emerald-600" />}
            color="bg-emerald-50 border-emerald-100"
         />
         {/* Ditolak */}
         <StatCard 
            label="Perlu Revisi"
            value={stats.ditolak}
            icon={<XCircle className="w-6 h-6 text-rose-600" />}
            color="bg-rose-50 border-rose-100"
         />
      </div>

      {/* === 3. MENU AKSES CEPAT === */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-[1200px] mx-auto w-full">
        
        {/* Menu 1: Laporan Standar Pelayanan */}
        <MenuCard 
           title="Laporan Standar Pelayanan"
           desc="Kelola data standar pelayanan OPD, lihat status validasi, dan perbaikan."
           icon={<FileText className="w-10 h-10 text-white" />}
           link="/opd/dashboard/laporan"
           gradient="from-blue-500 to-blue-700"
        />

        {/* Menu 2: Pengajuan Masuk (Internal) */}
        <MenuCard 
           title="Pengajuan Masuk"
           desc="Daftar permohonan layanan yang masuk dari instansi lain atau internal."
           icon={<Inbox className="w-10 h-10 text-white" />}
           link="/opd/dashboard/pengajuan-internal"
           gradient="from-emerald-500 to-emerald-700"
           badge={stats.totalPengajuan > 0 ? `${stats.totalPengajuan} Baru` : undefined}
        />

        {/* Menu 3: Layanan Publik (Masyarakat) */}
        <MenuCard 
           title="Layanan Publik"
           desc="Kotak masuk aspirasi dan permohonan dari masyarakat umum."
           icon={<Users className="w-10 h-10 text-white" />}
           link="/opd/dashboard/publik"
           gradient="from-violet-500 to-violet-700"
        />

      </div>

    </div>
  );
}

// --- SUB COMPONENTS ---

function StatCard({ label, value, icon, color }: any) {
  return (
    <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2 }}>
      <Card className={`border ${color} shadow-sm`}>
        <CardContent className="p-6 flex items-center justify-between">
           <div>
              <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
              <h3 className="text-3xl font-bold text-slate-800">{value}</h3>
           </div>
           <div className="p-3 bg-white rounded-xl shadow-sm border border-slate-100">
              {icon}
           </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function MenuCard({ title, desc, icon, link, gradient, badge }: any) {
  return (
    <Link href={link} className="block h-full">
      <motion.div 
        whileHover={{ scale: 1.02 }} 
        whileTap={{ scale: 0.98 }}
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradient} p-8 text-white shadow-xl h-full flex flex-col justify-between group`}
      >
         {/* Dekorasi Background */}
         <div className="absolute top-0 right-0 -mt-8 -mr-8 h-32 w-32 rounded-full bg-white/10 blur-2xl group-hover:bg-white/20 transition-all"></div>
         
         <div className="mb-6">
            <div className="mb-4 flex items-center justify-between">
               <div className="p-3 bg-white/20 backdrop-blur-md rounded-2xl w-fit">
                  {icon}
               </div>
               {badge && (
                 <span className="px-3 py-1 bg-white text-slate-800 text-xs font-bold rounded-full shadow-sm animate-bounce">
                    {badge}
                 </span>
               )}
            </div>
            <h3 className="text-2xl font-bold mb-2 leading-tight">{title}</h3>
            <p className="text-white/80 text-sm leading-relaxed">{desc}</p>
         </div>

         <div className="flex items-center gap-2 text-sm font-semibold bg-white/10 w-fit px-4 py-2 rounded-xl backdrop-blur-md group-hover:bg-white group-hover:text-slate-900 transition-all">
            Buka Menu <ArrowRight className="w-4 h-4" />
         </div>
      </motion.div>
    </Link>
  );
}