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
  opd?: { nama_opd: string };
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
      const res = await axios.get<ApiResponse>(`${apiUrl}/pengajuan`, {
        withCredentials: true,
      });

      const data = res.data?.data || [];
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      const calculatedStats: DashboardStats = {
        totalPengajuan: data.length,
        pending: data.filter((p) => p.status === "pending").length,
        diproses: data.filter((p) => p.status === "diproses").length,
        selesai: data.filter((p) => p.status === "selesai").length,
        ditolak: data.filter((p) => p.status === "ditolak").length,
        totalOPD: new Set(data.map((p) => p.opd?.nama_opd).filter(Boolean)).size,
        pengajuanBulanIni: data.filter((p) => {
          const d = new Date(p.created_at);
          return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
        }).length,
      };

      setStats(calculatedStats);

      const recent = [...data]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .slice(0, 5);

      setRecentPengajuan(recent);
    } catch (err) {
      console.error("Error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (d: string) => {
    try {
      return new Date(d).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return d;
    }
  };

  const getStatusBadge = (status: string) => {
    const s = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-400",
      diproses: "bg-blue-100 text-blue-800 border-blue-400",
      selesai: "bg-green-100 text-green-800 border-green-400",
      ditolak: "bg-red-100 text-red-800 border-red-400",
    }[status] || "bg-gray-100 text-gray-800 border-gray-300";

    const label =
      status === "pending"
        ? "Menunggu"
        : status === "diproses"
        ? "Diproses"
        : status === "selesai"
        ? "Selesai"
        : "Ditolak";

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold border ${s}`}
      >
        {label}
      </span>
    );
  };

  const statsCards = [
    { title: "Total Pengajuan", value: stats.totalPengajuan, icon: FileText, color: "text-amber-700 bg-amber-100" },
    { title: "Menunggu Validasi", value: stats.pending, icon: Clock, color: "text-yellow-700 bg-yellow-100" },
    { title: "Sedang Diproses", value: stats.diproses, icon: TrendingUp, color: "text-blue-700 bg-blue-100" },
    { title: "Selesai", value: stats.selesai, icon: CheckCircle, color: "text-green-700 bg-green-100" },
    { title: "Ditolak", value: stats.ditolak, icon: XCircle, color: "text-red-700 bg-red-100" },
    { title: "Total OPD", value: stats.totalOPD, icon: Building2, color: "text-purple-700 bg-purple-100" },
    { title: "Pengajuan Bulan Ini", value: stats.pengajuanBulanIni, icon: Calendar, color: "text-indigo-700 bg-indigo-100" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center"
        >
          <h1 className="text-4xl font-bold text-amber-800 mb-3">
            Dashboard Pemerintah Daerah
          </h1>
          <p className="text-gray-600 text-sm">
            Pantau dan kelola pengajuan pelayanan publik secara real-time
          </p>
        </motion.div>

        {/* Stats Section */}
        {isLoading ? (
          <div className="text-center py-20">
            <div className="animate-spin h-12 w-12 rounded-full border-4 border-gray-300 border-t-amber-700 mx-auto"></div>
            <p className="mt-4 text-gray-600 font-medium">Memuat data...</p>
          </div>
        ) : (
          <>
            {/* Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
              {statsCards.map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="bg-white shadow-lg border border-gray-200 rounded-2xl hover:shadow-amber-200 transition-all duration-300">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className={`p-3 rounded-xl ${s.color}`}>
                          <s.icon className="w-6 h-6" />
                        </div>
                        <span className="text-3xl font-bold text-gray-800">
                          {s.value}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-gray-600 mt-3">
                        {s.title}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Ringkasan dan Info */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
              {/* Ringkasan Status */}
              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}>
                <Card className="bg-white border border-gray-200 rounded-2xl shadow-md">
                  <div className="border-b border-gray-200 p-5 bg-amber-50 rounded-t-2xl">
                    <h3 className="text-lg font-bold text-amber-800">
                      Ringkasan Status
                    </h3>
                  </div>
                  <CardContent className="p-6 space-y-5">
                    {[
                      { label: "Menunggu", icon: Clock, color: "text-yellow-600", value: stats.pending },
                      { label: "Diproses", icon: TrendingUp, color: "text-blue-600", value: stats.diproses },
                      { label: "Selesai", icon: CheckCircle, color: "text-green-600", value: stats.selesai },
                      { label: "Ditolak", icon: XCircle, color: "text-red-600", value: stats.ditolak },
                    ].map((x, i) => (
                      <div key={i} className="flex items-center justify-between border-b border-gray-100 pb-3 last:border-none">
                        <div className="flex items-center gap-3">
                          <x.icon className={`w-5 h-5 ${x.color}`} />
                          <span className="text-gray-700 font-medium">{x.label}</span>
                        </div>
                        <span className="text-xl font-bold text-gray-800">
                          {x.value}
                        </span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>

              {/* Info Sistem */}
              <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
                <Card className="bg-white border border-gray-200 rounded-2xl shadow-md">
                  <div className="border-b border-gray-200 p-5 bg-amber-50 rounded-t-2xl">
                    <h3 className="text-lg font-bold text-amber-800">
                      Informasi Sistem
                    </h3>
                  </div>
                  <CardContent className="p-6 space-y-4">
                    {[
                      { icon: Building2, label: "Total OPD Terdaftar", value: stats.totalOPD, color: "text-purple-700" },
                      { icon: Calendar, label: "Pengajuan Bulan Ini", value: stats.pengajuanBulanIni, color: "text-indigo-700" },
                      { icon: Users, label: "Total Pengajuan", value: stats.totalPengajuan, color: "text-cyan-700" },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 transition-all">
                        <item.icon className={`w-7 h-7 ${item.color}`} />
                        <div>
                          <p className="text-sm text-gray-600">{item.label}</p>
                          <p className="text-xl font-bold text-gray-800">{item.value}</p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Pengajuan Terbaru */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card className="bg-white border border-gray-200 rounded-2xl shadow-md">
                <div className="border-b border-gray-200 p-5 bg-amber-50 rounded-t-2xl">
                  <h3 className="text-lg font-bold text-amber-800">Pengajuan Terbaru</h3>
                </div>
                <CardContent className="p-0">
                  {recentPengajuan.length === 0 ? (
                    <div className="p-10 text-center text-gray-600">Belum ada pengajuan</div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {recentPengajuan.map((p) => (
                        <div key={p.id_pengajuan} className="p-5 hover:bg-gray-50 transition-colors">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold text-gray-800 mb-1">{p.judul_kegiatan}</h4>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <Building2 className="w-4 h-4" />
                                <span>{p.opd?.nama_opd || "-"}</span>
                                <span className="text-gray-400">•</span>
                                <Calendar className="w-4 h-4" />
                                <span>{formatDate(p.created_at)}</span>
                              </div>
                            </div>
                            {getStatusBadge(p.status)}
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
