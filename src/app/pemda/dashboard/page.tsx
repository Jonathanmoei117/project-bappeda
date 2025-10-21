"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/ui/card";
import { FileText, Clock, TrendingUp, CheckCircle, Building2 } from "lucide-react";
import Swal from "sweetalert2";
import { AlertNotification } from "@/app/ui/Alert"

// === Interfaces ===
interface DashboardStats {
  totalPengajuan: number;
  pending: number;
  diproses: number;
  selesai: number;
}
interface Pengajuan {
  id_pengajuan: number;
  judul_kegiatan: string;
  status: string;
  created_at: string;
  opd?: { nama_opd: string };
}
interface ApiResponse {
  data: Pengajuan[];
  message?: string;
}

export default function PemdaDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalPengajuan: 0,
    pending: 0,
    diproses: 0,
    selesai: 0,
  });
  const [recentPengajuan, setRecentPengajuan] = useState<Pengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);

    // ✅ Munculkan SweetAlert loading
    Swal.fire({
      title: "Memuat Data...",
      text: "Mohon tunggu sebentar.",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    try {
      const pengajuanResponse = await axios.get<ApiResponse>(`${apiUrl}/pengajuan`, {
        withCredentials: true,
      });
      const pengajuanData = pengajuanResponse.data?.data || [];

      const calculatedStats: DashboardStats = {
        totalPengajuan: pengajuanData.length,
        pending: pengajuanData.filter((p) => p.status === "pending").length,
        diproses: pengajuanData.filter((p) => p.status === "diproses").length,
        selesai: pengajuanData.filter((p) => p.status === "selesai").length,
      };

      setStats(calculatedStats);

      const recent = [...pengajuanData]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5);
      setRecentPengajuan(recent);

      // ✅ Tutup loading alert, tampilkan notifikasi sukses
      Swal.close();
      AlertNotification("Berhasil!", "Data dashboard berhasil dimuat.", "success", 2000, false);
    } catch (error) {
      console.error("❌ Error fetching dashboard data:", error);
      Swal.close();
      AlertNotification("Gagal!", "Terjadi kesalahan saat memuat data.", "error", 3000, false);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { bg: "bg-yellow-100", text: "text-yellow-800", label: "Menunggu" },
      diproses: { bg: "bg-blue-100", text: "text-blue-800", label: "Diproses" },
      selesai: { bg: "bg-green-100", text: "text-green-800", label: "Selesai" },
    };
    const s = config[status as keyof typeof config] || config.pending;
    return (
      <span className={`px-3 py-1 text-xs font-semibold rounded-full ${s.bg} ${s.text}`}>
        {s.label}
      </span>
    );
  };

  const statsCards = [
    { title: "Total Pengajuan", value: stats.totalPengajuan, icon: FileText, color: "text-gray-700" },
    { title: "Menunggu Validasi", value: stats.pending, icon: Clock, color: "text-yellow-500" },
    { title: "Sedang Diproses", value: stats.diproses, icon: TrendingUp, color: "text-blue-500" },
    { title: "Selesai", value: stats.selesai, icon: CheckCircle, color: "text-green-500" },
  ];

  return (
    <div className="w-full space-y-6 sm:space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-3xl font-bold text-gray-800">Dashboard Pemda</h1>
        <p className="text-gray-500 mt-1">Selamat datang di sistem monitoring pelayanan publik.</p>
      </motion.div>

      {/* ❌ Bagian spinner dihapus karena sudah pakai SweetAlert */}
      {!isLoading && (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {statsCards.map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                        <p className="text-3xl font-bold text-gray-800 mt-1">{stat.value}</p>
                      </div>
                      <div className={`p-3 rounded-full bg-indigo-50`}>
                        <stat.icon className={`w-6 h-6 ${stat.color}`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Pengajuan Terbaru */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-white rounded-lg shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-bold text-gray-800">Pengajuan Terbaru</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {recentPengajuan.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">Belum ada pengajuan.</div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {recentPengajuan.map((item) => (
                      <div
                        key={item.id_pengajuan}
                        className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
                      >
                        <div>
                          <h4 className="font-semibold text-gray-800">{item.judul_kegiatan}</h4>
                          <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                            <Building2 className="w-4 h-4" />
                            <span>{item.opd?.nama_opd || "-"}</span>
                            <span className="text-gray-300">•</span>
                            <span>{formatDate(item.created_at)}</span>
                          </div>
                        </div>
                        <div>{getStatusBadge(item.status)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}
    </div>
  );
}
