"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Cookies from "js-cookie";
import { Table, Columns } from "@/components/table/table";
import { Card, CardHeader, CardTitle, CardContent } from "@/app/ui/card";
import { Sparkles, FileText } from "lucide-react";
import { useLayananStore } from "@/types/layananStore";
import { JenisPelayanan } from "@/types/layanan";
import { usePathname, useRouter } from "next/navigation";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

const mapStatus = (status: string | undefined) => {
  if (!status) return "Menunggu Validasi";
  switch (status.toLowerCase()) {
    case "diterima":
      return "Disetujui";
    case "ditolak":
      return "Ditolak";
    default:
      return "Menunggu Validasi";
  }
};

export default function DashboardPage() {
  const [user, setUser] = useState<{ nama: string; opd: string } | null>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [layananData, setLayananData] = useState<JenisPelayanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasAnimatedHeader, setHasAnimatedHeader] = useState(false); // 🔹 kontrol animasi header

  const { selectedOpd, isTableVisible, shouldRefetch, setShouldRefetch } = useLayananStore();
  const pathname = usePathname();
  const router = useRouter();

  // Loading spinner awal
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  // Ambil info user dari cookie
  useEffect(() => {
    const userInfo = Cookies.get("user_info");
    if (userInfo) {
      try {
        const parsed = JSON.parse(userInfo);
        setUser({ nama: parsed.nama || "User", opd: parsed.opd || "OPD" });
      } catch {
        setUser({ nama: "User", opd: "OPD" });
      }
    }
    setCurrentTime(new Date());
  }, []);

  // Jalankan animasi header hanya sekali waktu refresh
  useEffect(() => {
    if (!hasAnimatedHeader) {
      setHasAnimatedHeader(true);
    }
  }, [hasAnimatedHeader]);

  // Fetch data layanan
  useEffect(() => {
    if (!selectedOpd || !isTableVisible) return;

    const fetchLayananData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(
          `${apiUrl}/standar-pelayanan/opd/${selectedOpd.id_opd}`,
          { credentials: "include" }
        );
        const result = await response.json();
        const mappedData = (result.data || result).map((item: any) => ({
          ...item,
          status_validasi: mapStatus(item.status_validasi),
        }));
        setLayananData(mappedData);
      } catch (err) {
        console.error(err);
        setLayananData([]);
      } finally {
        setIsLoading(false);
        setShouldRefetch(false);
      }
    };

    if (shouldRefetch) fetchLayananData();
    if (!shouldRefetch) fetchLayananData();
  }, [selectedOpd, isTableVisible, pathname, shouldRefetch, setShouldRefetch]);

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return "Selamat Pagi";
    if (hour < 15) return "Selamat Siang";
    if (hour < 18) return "Selamat Sore";
    return "Selamat Malam";
  };

  const columns: Columns<JenisPelayanan>[] = [
    {
      fieldId: "no",
      label: "No",
      render: (_, __, ___, rowIndex) => (
        <span className="font-medium text-gray-700">{(rowIndex ?? 0) + 1}</span>
      ),
    },
    { fieldId: "nama_standar", label: "Nama Standar" },
    {
      fieldId: "status_validasi",
      label: "Status Validasi",
      render: (item) => {
        const color =
          item.status_validasi === "Disetujui"
            ? "bg-green-100 text-green-800"
            : item.status_validasi === "Ditolak"
              ? "bg-red-100 text-red-800"
              : "bg-yellow-100 text-yellow-800";
        return (
          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${color}`}>
            {item.status_validasi}
          </span>
        );
      },
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      render: (item) => (
        <button
          onClick={() =>
            router.push(`/pemda/dashboard/Layanan/detail/${item.id_jenis_pelayanan}`)
          }
          className="flex items-center gap-1 px-3 py-1 text-sm font-semibold rounded-md bg-gray-100 hover:bg-gray-200"
        >
          <FileText className="w-4 h-4" /> Detail
        </button>
      ),
    },
  ];

  // Kalau sedang loading, tampilkan spinner
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] mt-24 space-y-4">
        <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-blue-500 text-lg font-medium">Memuat data...</p>
      </div>
    );
  }

  return (
    <div className="mt-14 space-y-8">
      {/* Header (animasi saat mount saja) */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="bg-gradient-to-r from-slate-700 via-slate-800 to-gray-900 rounded-2xl p-8 shadow-xl relative overflow-hidden"
      >
        {/* Lingkaran dekoratif */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full translate-y-24 -translate-x-24" />

        {/* Isi “Selamat Pagi” */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
          className="relative z-10"
        >
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-6 h-6 text-amber-400" />
            <span className="text-amber-400 font-semibold text-sm uppercase tracking-wider">
              {getGreeting()}
            </span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">{user?.nama ?? "User"}</h1>
          <p className="text-slate-300 text-lg">
            {currentTime.toLocaleDateString("id-ID", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </motion.div>
      </motion.div>

      {/* Loading State */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center h-[60vh] mt-24 space-y-4">
          <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-blue-500 text-lg font-medium">Memuat data...</p>
        </div>
      ) : (
        isTableVisible &&
        selectedOpd && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="space-y-6"
          >
            {/* Statistik dengan animasi satu per satu */}
            <motion.div
              className="grid grid-cols-1 md:grid-cols-4 gap-6"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: 0.15,
                  },
                },
              }}
            >
              {[
                {
                  label: "Total",
                  value: layananData.length,
                  color: "from-blue-500 to-blue-600",
                  icon: <FileText className="w-6 h-6 text-blue-100" />,
                },
                {
                  label: "Menunggu Validasi",
                  value: layananData.filter((p) => p.status_validasi === "Menunggu Validasi").length,
                  color: "from-yellow-400 to-amber-500",
                  icon: <Sparkles className="w-6 h-6 text-yellow-100" />,
                },
                {
                  label: "Disetujui",
                  value: layananData.filter((p) => p.status_validasi === "Disetujui").length,
                  color: "from-green-500 to-emerald-600",
                  icon: <Sparkles className="w-6 h-6 text-green-100" />,
                },
                {
                  label: "Ditolak",
                  value: layananData.filter((p) => p.status_validasi === "Ditolak").length,
                  color: "from-red-500 to-rose-600",
                  icon: <Sparkles className="w-6 h-6 text-red-100" />,
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0 },
                  }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                >
                  <Card className={`relative overflow-hidden shadow-md rounded-2xl`}>
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-90`}
                    />
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-12 translate-x-12" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-12 -translate-x-12" />

                    <CardContent className="relative z-10 p-5 text-white flex flex-col justify-between min-h-[120px]">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-white/80">{item.label}</p>
                          <p className="text-3xl font-bold">{item.value}</p>
                        </div>
                        <div className="p-3 bg-white/20 rounded-full backdrop-blur-sm">
                          {item.icon}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>

            {/* Table */}
            <Card className="shadow-md">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Standar Pelayanan Publik</CardTitle>
              </CardHeader>
              <CardContent>
                <Table data={layananData} columns={columns} isLoading={isLoading} emptyMessage="Belum ada data layanan." />
              </CardContent>
            </Card>
          </motion.div>
        )
      )}
    </div>
  );
}
