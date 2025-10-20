"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/app/ui/card";
import {
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  TrendingUp,
  Users,
  Building2,
  Calendar,
} from "lucide-react";

// === Interfaces ===
interface DashboardStats {
  totalPengajuan: number;
  pending: number;
  diproses: number;
  selesai: number;
  ditolak: number;
  totalOPD: number;
  pengajuanBulanIni: number;
}

interface Pengajuan {
  id_pengajuan: number;
  judul_kegiatan: string;
  status: string;
  created_at: string;
  opd?: {
    nama_opd: string;
  };
}

interface ApiResponse {
  data: Pengajuan[];
  message?: string;
}

// === Component ===
export default function PemdaDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalPengajuan: 0,
    pending: 0,
    diproses: 0,
    selesai: 0,
    ditolak: 0,
    totalOPD: 0,
    pengajuanBulanIni: 0,
  });
  const [recentPengajuan, setRecentPengajuan] = useState<Pengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      // ✅ Tambahkan generic agar axios tahu tipe respons
      const pengajuanResponse = await axios.get<ApiResponse>(
        `${apiUrl}/pengajuan`,
        { withCredentials: true }
      );

      const pengajuanData = pengajuanResponse.data?.data || [];

      // Hitung statistik
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();

      const calculatedStats: DashboardStats = {
        totalPengajuan: pengajuanData.length,
        pending: pengajuanData.filter((p) => p.status === "pending").length,
        diproses: pengajuanData.filter((p) => p.status === "diproses").length,
        selesai: pengajuanData.filter((p) => p.status === "selesai").length,
        ditolak: pengajuanData.filter((p) => p.status === "ditolak").length,
        totalOPD: new Set(
          pengajuanData.map((p) => p.opd?.nama_opd).filter(Boolean)
        ).size,
        pengajuanBulanIni: pengajuanData.filter((p) => {
          const date = new Date(p.created_at);
          return (
            date.getMonth() === currentMonth &&
            date.getFullYear() === currentYear
          );
        }).length,
      };

      setStats(calculatedStats);

      // Ambil 5 pengajuan terbaru
      const recent = [...pengajuanData]
        .sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        )
        .slice(0, 5);

      setRecentPengajuan(recent);
    } catch (error) {
      console.error("❌ Error fetching dashboard data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  const getStatusBadge = (status: string) => {
    const config: Record<
      string,
      { bg: string; text: string; label: string }
    > = {
      pending: { bg: "bg-yellow-100", text: "text-yellow-800", label: "Menunggu" },
      diproses: { bg: "bg-blue-100", text: "text-blue-800", label: "Diproses" },
      selesai: { bg: "bg-green-100", text: "text-green-800", label: "Selesai" },
      ditolak: { bg: "bg-red-100", text: "text-red-800", label: "Ditolak" },
    };
    const s = config[status] || config.pending;
    return (
      <span
        className={`px-2 py-1 text-xs font-semibold border border-black ${s.bg} ${s.text}`}
      >
        {s.label}
      </span>
    );
  };

  const statsCards = [
    { title: "Total Pengajuan", value: stats.totalPengajuan, icon: FileText, color: "text-black" },
    { title: "Menunggu Validasi", value: stats.pending, icon: Clock, color: "text-yellow-600" },
    { title: "Sedang Diproses", value: stats.diproses, icon: TrendingUp, color: "text-blue-600" },
    { title: "Selesai", value: stats.selesai, icon: CheckCircle, color: "text-green-600" },
    { title: "Ditolak", value: stats.ditolak, icon: XCircle, color: "text-red-600" },
    { title: "Total OPD", value: stats.totalOPD, icon: Building2, color: "text-purple-600" },
    { title: "Pengajuan Bulan Ini", value: stats.pengajuanBulanIni, icon: Calendar, color: "text-indigo-600" },
  ];

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-black mb-2">
            Dashboard Pemda
          </h1>
          <p className="text-gray-600">
            Selamat datang di sistem monitoring pelayanan publik
          </p>
        </motion.div>

        {/* Stats Section */}
        {isLoading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-300 border-t-black"></div>
            <p className="mt-4 text-gray-600">Memuat data...</p>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {statsCards.map((stat, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <Card className="border-2 border-black shadow-none hover:shadow-lg transition-shadow">
                    <CardContent className="p-5">
                      <div className="flex items-center justify-between mb-3">
                        <stat.icon className={`w-8 h-8 ${stat.color}`} />
                        <div className="text-3xl font-bold text-black">
                          {stat.value}
                        </div>
                      </div>
                      <p className="text-sm font-semibold text-gray-700">
                        {stat.title}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Ringkasan + Info Sistem */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Ringkasan Status */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="border-2 border-black shadow-none">
                  <div className="border-b-2 border-black p-4">
                    <h3 className="text-lg font-bold text-black">
                      Ringkasan Status
                    </h3>
                  </div>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {[
                        { label: "Menunggu", icon: Clock, color: "text-yellow-600", value: stats.pending },
                        { label: "Diproses", icon: TrendingUp, color: "text-blue-600", value: stats.diproses },
                        { label: "Selesai", icon: CheckCircle, color: "text-green-600", value: stats.selesai },
                        { label: "Ditolak", icon: XCircle, color: "text-red-600", value: stats.ditolak },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between pb-3 border-b border-gray-200 last:border-0">
                          <div className="flex items-center gap-3">
                            <item.icon className={`w-5 h-5 ${item.color}`} />
                            <span className="font-medium text-gray-700">
                              {item.label}
                            </span>
                          </div>
                          <span className="text-2xl font-bold text-black">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Info Sistem */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="border-2 border-black shadow-none">
                  <div className="border-b-2 border-black p-4">
                    <h3 className="text-lg font-bold text-black">Informasi Sistem</h3>
                  </div>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex items-center gap-4 p-4 bg-gray-50 border-2 border-gray-200">
                      <Building2 className="w-8 h-8 text-purple-600" />
                      <div>
                        <p className="text-sm text-gray-600">Total OPD Terdaftar</p>
                        <p className="text-2xl font-bold text-black">{stats.totalOPD}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-gray-50 border-2 border-gray-200">
                      <Calendar className="w-8 h-8 text-indigo-600" />
                      <div>
                        <p className="text-sm text-gray-600">Pengajuan Bulan Ini</p>
                        <p className="text-2xl font-bold text-black">{stats.pengajuanBulanIni}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-gray-50 border-2 border-gray-200">
                      <Users className="w-8 h-8 text-cyan-600" />
                      <div>
                        <p className="text-sm text-gray-600">Total Pengajuan</p>
                        <p className="text-2xl font-bold text-black">{stats.totalPengajuan}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Pengajuan Terbaru */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="border-2 border-black shadow-none">
                <div className="border-b-2 border-black p-4">
                  <h3 className="text-lg font-bold text-black">Pengajuan Terbaru</h3>
                </div>
                <CardContent className="p-0">
                  {recentPengajuan.length === 0 ? (
                    <div className="p-8 text-center text-gray-600">
                      Belum ada pengajuan
                    </div>
                  ) : (
                    <div className="divide-y-2 divide-gray-200">
                      {recentPengajuan.map((item) => (
                        <div
                          key={item.id_pengajuan}
                          className="p-4 hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <h4 className="font-semibold text-black mb-1">
                                {item.judul_kegiatan}
                              </h4>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Building2 className="w-4 h-4" />
                                <span>{item.opd?.nama_opd || "-"}</span>
                                <span className="text-gray-400">•</span>
                                <Calendar className="w-4 h-4" />
                                <span>{formatDate(item.created_at)}</span>
                              </div>
                            </div>
                            <div>{getStatusBadge(item.status)}</div>
                          </div>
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
    </div>
  );
}
