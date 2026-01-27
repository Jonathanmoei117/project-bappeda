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
import { Mail, Send, CheckCircle, House, FileText, Users } from "lucide-react";
import { useLayananStore } from "@/types/layananStore";
import { JenisPelayanan } from "@/types/layanan";
import type { StatusValidasi, FormPemohon , FormPengajuan } from "@/types/layanan";
import Cookies from "js-cookie"; // Import js-cookie
import { useRouter } from "next/navigation"; // Import router untuk redirect

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

// ====================================================================
// TIPE DATA
// ====================================================================
interface UserCookie {
  id: number;
  id_opd: number;
  IdOpd?: number; // Handle kemungkinan case sensitivity
  nama: string;
  role: string;
}

interface DashboardResponse {
  data: JenisPelayanan[];
}

interface FormPemohonResponse {
  data: FormPemohon[];
}

interface FormPengajuanResponse {
  data: FormPengajuan[];
}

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

export default function DashboardPage() {
  const [layananData, setLayananData] = useState<JenisPelayanan[]>([]);
  const [formPemohonData, setFormPemohonData] = useState<FormPemohon[]>([]);
  const [formPengajuanData, setFormPengajuanData] = useState<FormPengajuan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [userOpdId, setUserOpdId] = useState<number | null>(null);
  const router = useRouter();

  const shouldRefetchDashboard = useLayananStore(
    (state) => state.shouldRefetchDashboard
  );
  const setShouldRefetchDashboard = useLayananStore(
    (state) => state.setShouldRefetchDashboard
  );

  // 1. Ambil user info dari cookie saat komponen mount
  useEffect(() => {
    const getUserInfoFromCookie = () => {
      const userData = Cookies.get("user_info");
      
      if (!userData) {
        console.error("User info tidak ditemukan di cookie");
        // Tidak redirect di sini, biarkan komponen menangani loading state
        return null;
      }

      try {
        const parsed: UserCookie = JSON.parse(userData);
        
        // Ambil id_opd, dengan fallback ke IdOpd (case sensitivity)
        const opdId = parsed.id_opd || parsed.IdOpd;
        
        if (!opdId) {
          console.error("ID OPD tidak ditemukan di user info");
          return null;
        }
        
        setUserOpdId(opdId);
        return opdId;
      } catch (err) {
        console.error("Gagal parse cookie:", err);
        return null;
      }
    };

    getUserInfoFromCookie();
  }, []);

  // 2. Fetch data ketika userOpdId sudah tersedia
  useEffect(() => {
    const fetchAllData = async () => {
      if (!userOpdId) {
        console.log("Menunggu userOpdId...");
        return;
      }

      setIsLoading(true);
      try {
        console.log(`Fetching data untuk OPD ID: ${userOpdId}`);
        
        // Fetch ketiga endpoint secara parallel
        const [jenisLayananRes, formPemohonRes, formPengajuanRes] = await Promise.all([
          fetch(
            `${apiUrl}/standar-pelayanan/opd/${userOpdId}`,
            {
              credentials: "include",
              cache: "no-store",
            }
          ),
          fetch(
            `${apiUrl}/form-pemohon/opd/${userOpdId}`,
            {
              credentials: "include",
              cache: "no-store",
            }
          ),
          fetch(
            `${apiUrl}/pengajuan/opd/${userOpdId}`,
            {
              credentials: "include",
              cache: "no-store",
            }
          )
        ]);

        // Cek jika response tidak OK
        if (jenisLayananRes.ok) {
          const jenisLayananJson: DashboardResponse = await jenisLayananRes.json();
          const mappedLayanan = jenisLayananJson.data.map((item) => ({
            ...item,
            status_validasi: mapStatus(item.status_validasi),
          }));
          setLayananData(mappedLayanan);
        } else if (jenisLayananRes.status === 404) {
          setLayananData([]); // Kalau 404, set kosong (jangan error)
        }

        // 2. PROSES FORM PEMOHON (MASYARAKAT)
        if (formPemohonRes.ok) {
          const formPemohonJson: FormPemohonResponse = await formPemohonRes.json();
          setFormPemohonData(formPemohonJson.data);
        } else if (formPemohonRes.status === 404) {
          setFormPemohonData([]); // Kalau 404, set kosong
        }

        // 3. PROSES FORM PENGAJUAN (INSTANSI)
        if (formPengajuanRes.ok) {
          const formPengajuanJson: FormPengajuanResponse = await formPengajuanRes.json();
          setFormPengajuanData(formPengajuanJson.data);
        } else if (formPengajuanRes.status === 404) {
          setFormPengajuanData([]); // Kalau 404, set kosong
        }

      } catch (error) {
        console.error("Gagal fetch data:", error);
        // Reset data jika error
        setLayananData([]);
        setFormPemohonData([]);
        setFormPengajuanData([]);
      } finally {
        setTimeout(() => setIsLoading(false), 400);
        setShouldRefetchDashboard(false);
      }
    };

    fetchAllData();
  }, [
    userOpdId,
    shouldRefetchDashboard,
    setShouldRefetchDashboard,
  ]);

  // Loading awal (jika belum ada user info)
  useEffect(() => {
    if (!userOpdId) {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [userOpdId]);

  // ====================================================================
  // HITUNG STATISTIK UNTUK SETIAP JENIS DATA
  // ====================================================================
  
  // 1. STATISTIK JENIS LAYANAN (Standar Pelayanan)
  const totalJenisLayanan = layananData.length;
  const nungguValidasiLayanan = layananData.filter(
    (item) => item.status_validasi === "Menunggu Validasi"
  ).length;
  const diterimaLayanan = layananData.filter(
    (item) => item.status_validasi === "Disetujui"
  ).length;
  const ditolakLayanan = layananData.filter(
    (item) => item.status_validasi === "Ditolak"
  ).length;

  // 2. STATISTIK FORM PEMOHON (Surat Masyarakat)
  const totalFormPemohon = formPemohonData.length;
  
  // Filter untuk status "Menunggu Validasi" atau "Disetujui" saja
  const formPemohonFiltered = formPemohonData.filter(item => 
    item.status_validasi?.toLowerCase() === "menunggu validasi" || 
    item.status_validasi?.toLowerCase() === "disetujui"
  );
  
  const nungguValidasiPemohon = formPemohonData.filter(
    (item) => item.status_validasi?.toLowerCase() === "menunggu validasi"
  ).length;
  
  const disetujuiPemohon = formPemohonData.filter(
    (item) => item.status_validasi?.toLowerCase() === "disetujui"
  ).length;
  
  const selesaiPemohon = formPemohonData.filter(
    (item) => item.status_validasi?.toLowerCase() === "selesai"
  ).length;

  // 3. STATISTIK FORM PENGAJUAN (Surat Instansi - Internal/Eksternal)
  const totalFormPengajuan = formPengajuanData.length;
  
  // Filter hanya untuk status tertentu
  const nungguValidasiPengajuan = formPengajuanData.filter(
    (item) => item.status_validasi?.toLowerCase() === "menunggu validasi"
  ).length;
  
  const disetujuiPengajuan = formPengajuanData.filter(
    (item) => item.status_validasi?.toLowerCase() === "disetujui"
  ).length;
  
  // STATISTIK TOTAL KESELURUHAN
  const totalSemuaData = totalJenisLayanan + totalFormPemohon + totalFormPengajuan;
  const totalNungguValidasi = nungguValidasiLayanan + nungguValidasiPemohon + nungguValidasiPengajuan;
  const totalDisetujui = diterimaLayanan + disetujuiPemohon + disetujuiPengajuan;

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

  // TAMPILAN JIKA TIDAK ADA USER INFO
  if (!userOpdId) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-white space-y-4">
        <div className="w-16 h-16 border-4 border-red-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-red-400 text-lg font-medium">Tidak dapat mengakses data. Silakan login kembali.</p>
        <button
          onClick={() => router.push("/auth/login")}
          className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
        >
          Login Kembali
        </button>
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

        {/* CARD STATISTIK UNTUK SEMUA DATA */}
        <AnimatePresence>
          <motion.div
            key="stats-cards"
            variants={containerVariants}
            initial="hidden"
            animate="show"
            exit="hidden"
            className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {/* TOTAL SEMUA DATA */}
            <motion.div variants={cardVariants}>
              <Card className="relative overflow-hidden bg-gradient-to-br from-indigo-50 to-indigo-100 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                <Mail className="absolute -right-8 -bottom-8 h-32 w-32 text-indigo-500/20" />
                <CardContent className="relative p-6">
                  <h3 className="text-base font-medium text-indigo-900">
                    Total Semua Data
                  </h3>
                  <p className="mt-1 text-4xl font-bold text-indigo-900">
                    {totalSemuaData}
                  </p>
                  <p className="mt-2 text-sm text-indigo-700">
                    {totalJenisLayanan} Jenis Layanan + {totalFormPemohon} Masyarakat + {totalFormPengajuan} Instansi
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* MENUNGGU VALIDASI (Semua Jenis) */}
            <motion.div variants={cardVariants}>
              <Card className="relative overflow-hidden bg-gradient-to-br from-amber-50 to-amber-100 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                <Send className="absolute -right-8 -bottom-8 h-32 w-32 text-amber-500/20" />
                <CardContent className="relative p-6">
                  <h3 className="text-base font-medium text-amber-900">
                    Menunggu Validasi
                  </h3>
                  <p className="mt-1 text-4xl font-bold text-amber-900">
                    {totalNungguValidasi}
                  </p>
                  <p className="mt-2 text-sm text-amber-700">
                    {nungguValidasiLayanan} Layanan + {nungguValidasiPemohon} Masyarakat + {nungguValidasiPengajuan} Instansi
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* DISETUJUI (Semua Jenis) */}
            <motion.div variants={cardVariants}>
              <Card className="relative overflow-hidden bg-gradient-to-br from-emerald-50 to-emerald-100 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                <CheckCircle className="absolute -right-8 -bottom-8 h-32 w-32 text-emerald-500/20" />
                <CardContent className="relative p-6">
                  <h3 className="text-base font-medium text-emerald-900">
                    Disetujui
                  </h3>
                  <p className="mt-1 text-4xl font-bold text-emerald-900">
                    {totalDisetujui}
                  </p>
                  <p className="mt-2 text-sm text-emerald-700">
                    {diterimaLayanan} Layanan + {disetujuiPemohon} Masyarakat + {disetujuiPengajuan} Instansi
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* DETAIL SURAT MASUK */}
            <motion.div variants={cardVariants}>
              <Card className="relative overflow-hidden bg-gradient-to-br from-cyan-50 to-cyan-100 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                <FileText className="absolute -right-8 -bottom-8 h-32 w-32 text-cyan-500/20" />
                <CardContent className="relative p-6">
                  <h3 className="text-base font-medium text-cyan-900">
                    Surat Masuk
                  </h3>
                  <p className="mt-1 text-3xl font-bold text-cyan-900">
                    {formPemohonFiltered.length} Masyarakat
                  </p>
                  <p className="mt-2 text-sm text-cyan-700">
                    {totalFormPengajuan} Instansi ({formPengajuanData.filter(f => f.kategori_lingkup === 'INTERNAL').length} Internal, {formPengajuanData.filter(f => f.kategori_lingkup === 'EKSTERNAL').length} Eksternal)
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* KARTU STATISTIK PER JENIS DATA */}
        <AnimatePresence>
          <motion.div
            key="detail-cards"
            variants={containerVariants}
            initial="hidden"
            animate="show"
            exit="hidden"
            className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-8 mt-8"
          >
            {/* JENIS LAYANAN */}
            <motion.div variants={cardVariants}>
              <Card className="relative overflow-hidden bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                <CardContent className="relative p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <FileText className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-blue-900">
                      Jenis Layanan
                    </h3>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-blue-700">Total</span>
                      <span className="font-bold text-blue-900">{totalJenisLayanan}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-amber-600">Menunggu Validasi</span>
                      <span className="font-bold text-amber-700">{nungguValidasiLayanan}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-600">Disetujui</span>
                      <span className="font-bold text-emerald-700">{diterimaLayanan}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-rose-600">Ditolak</span>
                      <span className="font-bold text-rose-700">{ditolakLayanan}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* SURAT MASUK MASYARAKAT */}
            <motion.div variants={cardVariants}>
              <Card className="relative overflow-hidden bg-gradient-to-br from-green-50 to-green-100 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                <CardContent className="relative p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Users className="w-6 h-6 text-green-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-green-900">
                      Surat Masyarakat
                    </h3>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-green-700">Total</span>
                      <span className="font-bold text-green-900">{totalFormPemohon}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-amber-600">Menunggu Validasi</span>
                      <span className="font-bold text-amber-700">{nungguValidasiPemohon}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-600">Disetujui</span>
                      <span className="font-bold text-emerald-700">{disetujuiPemohon}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-cyan-600">Selesai</span>
                      <span className="font-bold text-cyan-700">{selesaiPemohon}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* SURAT MASUK INSTANSI */}
            <motion.div variants={cardVariants}>
              <Card className="relative overflow-hidden bg-gradient-to-br from-purple-50 to-purple-100 shadow-lg rounded-2xl border-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                <CardContent className="relative p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Send className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="text-lg font-semibold text-purple-900">
                      Surat Instansi
                    </h3>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-purple-700">Total</span>
                      <span className="font-bold text-purple-900">{totalFormPengajuan}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-amber-600">Menunggu Validasi</span>
                      <span className="font-bold text-amber-700">{nungguValidasiPengajuan}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-emerald-600">Disetujui</span>
                      <span className="font-bold text-emerald-700">{disetujuiPengajuan}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-purple-600">Jenis</span>
                      <div className="text-right">
                        <div className="font-bold text-purple-700">
                          {formPengajuanData.filter(f => f.kategori_lingkup === 'INTERNAL').length} Internal
                        </div>
                        <div className="font-bold text-purple-700">
                          {formPengajuanData.filter(f => f.kategori_lingkup === 'EKSTERNAL').length} Eksternal
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}