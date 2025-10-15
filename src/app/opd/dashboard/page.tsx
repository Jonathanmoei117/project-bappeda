"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  TrendingUp,
  Calendar,
  Users,
  Activity,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import Cookies from "js-cookie";

interface DashboardStats {
  totalPengajuan: number;
  menunggu: number;
  disetujui: number;
  ditolak: number;
  layananAktif: number;
}

interface RecentActivity {
  id: number;
  title: string;
  status: "pending" | "approved" | "rejected";
  date: string;
}

export default function OPDDashboardHomepage() {
  const [userName, setUserName] = useState("User");
  const [opdName, setOpdName] = useState("OPD");
  const [currentTime, setCurrentTime] = useState(new Date());

  // Mock data - replace with real API calls
  const [stats] = useState<DashboardStats>({
    totalPengajuan: 24,
    menunggu: 5,
    disetujui: 16,
    ditolak: 3,
    layananAktif: 8,
  });

  const [recentActivities] = useState<RecentActivity[]>([
    { id: 1, title: "Pengajuan Izin Bangunan", status: "approved", date: "2024-01-10" },
    { id: 2, title: "Permohonan Data Statistik", status: "pending", date: "2024-01-09" },
    { id: 3, title: "Izin Kegiatan Sosial", status: "approved", date: "2024-01-08" },
    { id: 4, title: "Pengajuan Surat Keterangan", status: "pending", date: "2024-01-07" },
  ]);

  useEffect(() => {
    // Get user info from cookie
    const userInfo = Cookies.get("user_info");
    if (userInfo) {
      try {
        const parsed = JSON.parse(userInfo);
        setUserName(parsed.nama || "User");
        setOpdName(parsed.opd || "OPD");
      } catch (err) {
        console.error("Failed to parse user info:", err);
      }
    }

    // Update time every minute
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return "Selamat Pagi";
    if (hour < 15) return "Selamat Siang";
    if (hour < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "text-green-600 bg-green-50";
      case "pending":
        return "text-amber-600 bg-amber-50";
      case "rejected":
        return "text-red-600 bg-red-50";
      default:
        return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="w-4 h-4" />;
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "rejected":
        return <XCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const statCards = [
    {
      title: "Total Pengajuan",
      value: stats.totalPengajuan,
      icon: FileText,
      color: "from-blue-500 to-blue-600",
      bgColor: "bg-blue-50",
      textColor: "text-blue-600",
    },
    {
      title: "Menunggu Proses",
      value: stats.menunggu,
      icon: Clock,
      color: "from-amber-500 to-amber-600",
      bgColor: "bg-amber-50",
      textColor: "text-amber-600",
    },
    {
      title: "Disetujui",
      value: stats.disetujui,
      icon: CheckCircle,
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      textColor: "text-green-600",
    },
    {
      title: "Ditolak",
      value: stats.ditolak,
      icon: XCircle,
      color: "from-red-500 to-red-600",
      bgColor: "bg-red-50",
      textColor: "text-red-600",
    },
  ];

  const quickActions = [
    {
      title: "Ajukan Layanan Baru",
      description: "Buat pengajuan layanan baru",
      icon: FileText,
      href: "/opd/dashboard/form",
      color: "from-blue-500 to-indigo-600",
    },
    {
      title: "Lihat Layanan Saya",
      description: "Kelola layanan yang sudah diajukan",
      icon: Activity,
      href: "/opd/dashboard/Layanan",
      color: "from-purple-500 to-pink-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-gray-50 to-slate-100 p-6">
      {/* Subtle Background Pattern */}
      <div className="fixed inset-0 overflow-hidden opacity-30 pointer-events-none">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-slate-200/50 rounded-full mix-blend-multiply filter blur-3xl" />
        <div className="absolute bottom-0 -right-4 w-96 h-96 bg-gray-200/50 rounded-full mix-blend-multiply filter blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto space-y-6">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="bg-gradient-to-r from-slate-700 via-slate-800 to-gray-900 rounded-2xl p-8 shadow-xl relative overflow-hidden"
        >
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <Sparkles className="w-6 h-6 text-amber-400" />
              <span className="text-amber-400 font-semibold text-sm uppercase tracking-wider">
                {getGreeting()}
              </span>
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">
              {userName}
            </h1>
            <p className="text-slate-300 text-lg">
              {opdName} • {currentTime.toLocaleDateString("id-ID", { 
                weekday: "long", 
                year: "numeric", 
                month: "long", 
                day: "numeric" 
              })}
            </p>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <Card className="backdrop-blur-xl bg-white/90 border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                      <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
                    </div>
                    <TrendingUp className="w-5 h-5 text-gray-400" />
                  </div>
                  <h3 className="text-gray-600 text-sm font-medium mb-1">
                    {stat.title}
                  </h3>
                  <p className="text-3xl font-bold text-gray-800">
                    {stat.value}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="lg:col-span-1"
          >
            <Card className="backdrop-blur-xl bg-white/90 border-gray-200 shadow-lg h-full">
              <CardHeader className="border-b border-gray-200 bg-gradient-to-r from-slate-50 to-gray-50">
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Aksi Cepat
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                {quickActions.map((action, index) => (
                  <motion.a
                    key={action.title}
                    href={action.href}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                    className="block group"
                  >
                    <div className="relative overflow-hidden rounded-xl p-4 bg-gradient-to-r from-slate-50 to-gray-100 border border-gray-200 hover:border-slate-400 transition-all duration-300 hover:shadow-md">
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-lg bg-gradient-to-br ${action.color} shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                          <action.icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800 mb-1 group-hover:text-slate-700 transition-colors">
                            {action.title}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {action.description}
                          </p>
                        </div>
                        <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-slate-600 group-hover:translate-x-1 transition-all" />
                      </div>
                    </div>
                  </motion.a>
                ))}

                {/* Info Card */}
                <div className="mt-6 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-blue-600 mt-1" />
                    <div>
                      <h4 className="font-semibold text-blue-900 mb-1">
                        Layanan Aktif
                      </h4>
                      <p className="text-sm text-blue-700">
                        Anda memiliki <strong>{stats.layananAktif}</strong> layanan yang sedang aktif
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Recent Activities */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="lg:col-span-2"
          >
            <Card className="backdrop-blur-xl bg-white/90 border-gray-200 shadow-lg h-full">
              <CardHeader className="border-b border-gray-200 bg-gradient-to-r from-slate-50 to-gray-50">
                <CardTitle className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Aktivitas Terbaru
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.6 + index * 0.1 }}
                      className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-slate-50 to-gray-50 border border-gray-200 hover:border-slate-300 hover:shadow-md transition-all duration-300"
                    >
                      <div className={`p-2 rounded-lg ${getStatusColor(activity.status)}`}>
                        {getStatusIcon(activity.status)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-gray-800 truncate">
                          {activity.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">
                            {new Date(activity.date).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "long",
                              year: "numeric"
                            })}
                          </span>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(activity.status)}`}>
                        {activity.status === "approved" && "Disetujui"}
                        {activity.status === "pending" && "Menunggu"}
                        {activity.status === "rejected" && "Ditolak"}
                      </span>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-6 text-center">
                  <Button
                    variant="outline"
                    className="border-slate-300 text-slate-700 hover:bg-slate-100 hover:border-slate-400 transition-all"
                  >
                    Lihat Semua Aktivitas
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Tips Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
        >
          <Card className="backdrop-blur-xl bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 border-indigo-200 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-800 mb-2">
                    💡 Tips Penggunaan Sistem
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    Pastikan semua dokumen yang diupload dalam format yang benar (PDF/DOC/DOCX). 
                    Isi formulir dengan lengkap dan akurat untuk mempercepat proses persetujuan. 
                    Periksa status pengajuan Anda secara berkala di menu "Layanan Saya".
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}