"use client";

import React, { useState, useEffect } from "react";
import Cookies from "js-cookie";
import axios from "axios";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  FileText,
  Users,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock,
  Inbox,
  LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/app/ui/card";
import { useLayananStore } from "@/types/layananStore";

// --- TYPES ---
interface DashboardStats {
  totalLayanan: number;
  totalPengajuan: number;
  totalPermohonan: number; // [DITAMBAH] Untuk badge layanan publik
  menunggu: number;
  disetujui: number;
  ditolak: number;
}

interface ApiResponse<T> {
  data: T[];
}

interface DataItem {
  id?: number;
  status_validasi?: string;
  status_proses?: string; // [DITAMBAH] Untuk status pengajuan internal
  created_at?: string;
}

interface StatCardProps {
  label: string;
  value: number;
  icon: LucideIcon;
  gradient: string;
  textColor: string;
  iconColor: string;
}

interface MenuCardProps {
  title: string;
  desc: string;
  icon: React.ReactNode;
  link: string;
  gradient: string;
  badge?: string;
}

const SkeletonLoader = () => (
  <div className="p-6 lg:p-10 w-full min-h-screen space-y-12 animate-pulse">
    <div className="flex justify-center w-full">
      <div className="w-[95%] max-w-[1200px] h-[380px] bg-slate-200 rounded-3xl"></div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-[1200px] mx-auto w-full px-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="h-36 bg-slate-200 rounded-2xl"></div>
      ))}
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-[1200px] mx-auto w-full px-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-72 bg-slate-200 rounded-3xl"></div>
      ))}
    </div>
  </div>
);

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalLayanan: 0,
    totalPengajuan: 0,
    totalPermohonan: 0, // [DITAMBAH]
    menunggu: 0,
    disetujui: 0,
    ditolak: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const { isTableVisible } = useLayananStore();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  useEffect(() => {
    if (!isTableVisible) {
      setIsLoading(false);
      return;
    }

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
          const layananRes = await axios.get<ApiResponse<DataItem>>(
            `${apiUrl}/standar-pelayanan/opd/${idOpd}`,
            { withCredentials: true }
          );
          const layananData = Array.isArray(layananRes.data.data)
            ? layananRes.data.data
            : [];

          // 2. Fetch Pengajuan Masuk (Internal)
          const pengajuanRes = await axios.get<unknown>(
            `${apiUrl}/my-opd/pengajuan?tujuan_opd=${idOpd}`, // [UPDATE] Tambah param tujuan_opd biar spesifik surat masuk
            { withCredentials: true }
          );

          // Logic Parsing Pengajuan (Unknown Type Handling)
          const payload = pengajuanRes.data;
          let pengajuanData: DataItem[] = [];
          if (Array.isArray(payload)) {
             pengajuanData = payload as DataItem[];
          } else if (
             typeof payload === 'object' && 
             payload !== null && 
             'data' in payload &&
             Array.isArray((payload as { data: unknown }).data)
          ) {
             pengajuanData = (payload as { data: DataItem[] }).data;
          }

          // 3. [DITAMBAH] Fetch Layanan Publik (Permohonan Warga)
          // Endpoint ini mengambil data form pemohon untuk OPD terkait
          const permohonanRes = await axios.get<ApiResponse<DataItem>>(
            `${apiUrl}/form-pemohon/opd/${idOpd}`,
            { withCredentials: true }
          );
          const permohonanData = Array.isArray(permohonanRes.data.data) 
            ? permohonanRes.data.data 
            : [];

          const menunggu = layananData.filter((i) => i.status_validasi === "Menunggu Validasi").length;
          const disetujui = layananData.filter((i) => i.status_validasi === "Disetujui").length;
          const ditolak = layananData.filter((i) => i.status_validasi === "Ditolak").length;

          // B. Statistik Pengajuan Internal (Hanya hitung yang statusnya 'Baru')
          const pengajuanBaru = pengajuanData.filter(i => i.status_proses === "Baru").length;

          // C. Statistik Layanan Publik (Hanya hitung yang statusnya 'Menunggu' atau 'Baru')
          const permohonanBaru = permohonanData.filter(i => 
            i.status_validasi === "Menunggu" || i.status_validasi === "Baru" || i.status_validasi === "Menunggu Validasi"
          ).length;

          setStats({
            totalLayanan: layananData.length, // Total SOP
            totalPengajuan: pengajuanBaru,    // Badge Pengajuan Masuk (Baru)
            totalPermohonan: permohonanBaru,  // Badge Layanan Publik (Baru)
            menunggu,
            disetujui,
            ditolak,
          });
        }
      } catch (error) {
        console.error("Gagal memuat statistik dashboard:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [isTableVisible, apiUrl]);

  if (isLoading) {
    return <SkeletonLoader />;
  }

  return (
    <div className="p-6 lg:p-10 min-h-screen w-full space-y-12">
      <div className="flex justify-center w-full">
        <div className="bg-gradient-to-br from-[#f2fcfe] to-[#1c92d2] rounded-3xl p-10 shadow-2xl flex flex-col items-center justify-center text-center relative overflow-hidden w-[95%] max-w-[1200px] min-h-[380px]">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full -translate-y-36 translate-x-36" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-white/10 rounded-full translate-y-24 -translate-x-24" />
          <div className="relative z-10 flex flex-col items-center">
            <Image
              src="/bpd/madiun.png"
              alt="Logo Pemerintah Kota Madiun"
              width={170}
              height={170}
              className="mb-5 drop-shadow-md"
              priority
            />
            <h1 className="text-3xl md:text-4xl font-bold text-white tracking-wide mb-2">
              Pemerintah Kota Madiun
            </h1>
            <p className="text-slate-800 text-base max-w-[600px] font-medium">
              Sistem Informasi Standar Pelayanan Terpadu Kota Madiun. Akses data
              terverifikasi dan pantau perkembangan layanan publik dengan
              teknologi terkini.
            </p>
          </div>
        </div>
      </div>

      {isTableVisible && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-12"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-[1200px] mx-auto w-full px-4">
            <StatCard
              label="Total Standar Layanan"
              value={stats.totalLayanan}
              icon={FileText}
              gradient="bg-gradient-to-br from-blue-50 to-blue-100"
              textColor="text-blue-900"
              iconColor="text-blue-500/20"
            />
            <StatCard
              label="Menunggu Validasi"
              value={stats.menunggu}
              icon={Clock}
              gradient="bg-gradient-to-br from-amber-50 to-amber-100"
              textColor="text-amber-900"
              iconColor="text-amber-500/20"
            />
            <StatCard
              label="Disetujui"
              value={stats.disetujui}
              icon={CheckCircle2}
              gradient="bg-gradient-to-br from-emerald-50 to-emerald-100"
              textColor="text-emerald-900"
              iconColor="text-emerald-500/20"
            />
            <StatCard
              label="Perlu Revisi"
              value={stats.ditolak}
              icon={XCircle}
              gradient="bg-gradient-to-br from-rose-50 to-rose-100"
              textColor="text-rose-900"
              iconColor="text-rose-500/20"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-[1200px] mx-auto w-full px-4">
            <MenuCard
              title="Laporan Standar Pelayanan"
              desc="Kelola data standar pelayanan OPD, lihat status validasi, dan perbaikan."
              icon={<FileText className="w-8 h-8 text-white" />}
              link="/opd/dashboard/laporan"
              gradient="from-blue-500 to-blue-700"
              badge={
                stats.totalLayanan > 0
                  ? `${stats.totalLayanan} Total`
                  : undefined
              }
            />
            <MenuCard
              title="Pengajuan Masuk"
              desc="Daftar permohonan layanan yang masuk dari instansi lain atau internal."
              icon={<Inbox className="w-8 h-8 text-white" />}
              link="/opd/dashboard/pengajuan-internal"
              gradient="from-emerald-500 to-emerald-700"
              badge={
                stats.totalPengajuan > 0
                  ? `${stats.totalPengajuan} Baru`
                  : undefined
              }
            />
            <MenuCard
              title="Layanan Publik"
              desc="Kotak masuk aspirasi dan permohonan dari masyarakat umum."
              icon={<Users className="w-8 h-8 text-white" />}
              link="/opd/dashboard/verifikasi-permohonan"
              gradient="from-violet-500 to-violet-700"
              badge={
                stats.totalPermohonan > 0
                ? `${stats.totalPermohonan} baru`
                : undefined
              }
            />
          </div>
        </motion.div>
      )}
    </div>
  );
}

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
        className={`relative overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 rounded-2xl h-36 ${gradient}`}
      >
        <Icon
          className={`absolute -right-6 -bottom-6 h-32 w-32 transform rotate-12 ${iconColor}`}
        />
        <CardContent className="relative p-6 z-10 flex flex-col justify-center h-full">
          <h3
            className={`text-sm font-semibold uppercase tracking-wide mb-1 ${textColor}`}
          >
            {label}
          </h3>
          <p className={`text-5xl font-extrabold ${textColor}`}>{value}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function MenuCard({ title, desc, icon, link, gradient, badge }: MenuCardProps) {
  return (
    <Link href={link} className="block h-full">
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradient} p-8 text-white shadow-xl h-full flex flex-col justify-between group`}
      >
        <div className="absolute top-0 right-0 -mt-8 -mr-8 h-32 w-32 rounded-full bg-white/10 blur-2xl group-hover:bg-white/20 transition-all"></div>
        <div className="mb-6 relative z-10">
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
          <h3 className="text-xl font-bold mb-2 leading-tight">{title}</h3>
          <p className="text-white/80 text-sm leading-relaxed">{desc}</p>
        </div>
        <div className="flex items-center gap-2 text-sm font-semibold bg-white/10 w-fit px-4 py-2 rounded-xl backdrop-blur-md group-hover:bg-white group-hover:text-slate-900 transition-all relative z-10">
          Buka Menu <ArrowRight className="w-4 h-4" />
        </div>
      </motion.div>
    </Link>
  );
}