"use client";

import React, { useEffect, useState, use } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import {
  CheckCircle,
  Clock,
  ArrowLeft,
  ChevronDown,
  FileText,
  User,
  Download,
  House,
  FileInput,
  AlertCircle,
  Check,
  X,
  Send,
} from "lucide-react";
import { FormPengajuan } from "@/types/layanan"; 
import { CardHeader, CardTitle, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";
import { AlertNotification } from "@/app/ui/Alert";

// =======================================================
// --- PERBAIKAN TIPE DATA (SOLUSI INTI) ---
// =======================================================
// Kita gunakan 'Omit' untuk membuang definisi dokumen_pengajuan_path dari induk
// lalu mendefinisikannya ulang agar tidak bentrok, serta menambah periode waktu.
interface PengajuanDetail extends Omit<FormPengajuan, 'dokumen_pengajuan_path' | 'jenis_pelayanan' | 'id_jenis_pelayanan'> {
  periode_mulai: string;
  periode_selesai: string;
  dokumen_pengajuan_path: string | null;
  nama_pemohon_lengkap: string;
  instansi_pemohon: string;
  judul_pengajuan: string;
  deskripsi_singkat: string;
  
  // Sekarang aman didefinisikan sebagai optional (boleh kosong)
  id_jenis_pelayanan?: number; 

  jenis_pelayanan?: {
    id_jenis_pelayanan: number;
    nama_standar: string;
    identifikasi_layanan: string;
  };
}

// =======================================================
// --- FUNGSI HELPER ---
// =======================================================

// 1. Helper: Format Tanggal + Jam
const formatDate = (dateString?: string | null): string => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).replace(".", ":").replace(" pukul", " pukul ");
  } catch {
    return "-";
  }
};

// 2. Helper: Format HANYA Tanggal (Untuk Periode)
const formatDateSimple = (dateString?: string | null): string => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "-";
  }
};

const getStatusColor = (status: string | null) => {
  switch (status) {
    case "Selesai":
      return "bg-gradient-to-r from-[#1f4037] to-[#61E786] text-white border-none";
    case "Ditolak":
      return "bg-gradient-to-r from-[#dd1818] to-[#333333] text-white border-none";
    case "Diproses":
      return "bg-gradient-to-r from-[#0052D4] to-[#4364F7] text-white border-none";
    default: 
      return "bg-gradient-to-r from-[#fdbb2b] to-[#22c1c3] text-white border-none";
  }
};

// =======================================================
// --- KOMPONEN UI KECIL ---
// =======================================================

const DetailItem = ({
  label,
  value,
  fullWidth = false,
}: {
  label: string;
  value: string | number | undefined | null;
  fullWidth?: boolean;
}) => (
  <div className={`border border-gray-200 rounded-lg bg-gray-50 p-4 h-fit ${fullWidth ? "md:col-span-2" : ""}`}>
    <label className="block text-sm font-medium text-gray-500 mb-1">
      {label}
    </label>
    <div className="text-gray-800 text-base whitespace-pre-wrap break-words mt-2 font-medium">
      {value ? value : <span className="italic text-gray-400">-</span>}
    </div>
  </div>
);

const AccordionSection = ({
  title,
  icon,
  children,
  defaultOpen = false,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="relative w-full my-4 rounded-2xl overflow-hidden shadow-xl border border-gray-200 bg-gradient-to-b from-[#004e5d] to-[#6dc7d1]">
      <CardHeader
        onClick={() => setIsOpen(!isOpen)}
        className="flex flex-row justify-between items-center cursor-pointer px-10 py-5 bg-gradient-to-l from-[#E2F3F4] to-[#6DC7D1]"
      >
        <div className="flex items-center gap-3 text-[#004e5d] font-semibold">
          {icon}
          <CardTitle className="text-lg tracking-wide">{title}</CardTitle>
        </div>
        <ChevronDown
          className={`w-6 h-6 text-[#004e5d] transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </CardHeader>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-5 bg-white">
              {children}
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// =======================================================
// --- MAIN COMPONENT ---
// =======================================================
export default function DetailPengajuanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  
  // GUNAKAN TIPE DATA BARU 'PengajuanDetail'
  const [data, setData] = useState<PengajuanDetail | null>(null);
  
  const [, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  
  // Unified Modal State
  const [modalAction, setModalAction] = useState<"Selesai" | "Ditolak" | null>(null);
  const [actionNote, setActionNote] = useState("");
  
  const [loginOpdId, setLoginOpdId] = useState<number | null>(null);
  const [loginUserId, setLoginUserId] = useState<number | null>(null);

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), 600);
    const fetchData = async () => {
      setIsLoading(true);
      const userInfoCookie = Cookies.get("user_info");
      if (!userInfoCookie) {
        toast.error("Sesi tidak ditemukan.");
        setIsLoading(false);
        return;
      }

      try {
        const parsedUser = JSON.parse(userInfoCookie);
        setLoginOpdId(Number(parsedUser.id_opd));
        setLoginUserId(Number(parsedUser.id_user_opd || parsedUser.id)); 
      } catch (e) {
        console.error("Error parsing cookie:", e);
      }

      try {
        // GUNAKAN TIPE 'PengajuanDetail' DI SINI
        const response = await axios.get<PengajuanDetail>( 
          `${apiUrl}/pengajuan/${id}`, 
          { withCredentials: true }
        );
        setData(response.data);

      } catch (error) {
        console.error("Gagal mengambil detail:", error);
        toast.error("Gagal mengambil data pengajuan.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
    return () => clearTimeout(timer);
  }, [id, apiUrl]);

  // --- RENDER FILE PREVIEW ---
// --- RENDER FILE PREVIEW [VERSI BARU - KE API AMAN] ---
  const renderFileContent = () => {
    if (!data?.dokumen_pengajuan_path) 
      return (
        <p className="italic text-gray-500 text-center text-lg mt-4 col-span-2">
          Tidak ada dokumen yang diunggah.
        </p>
      );

    let rawPath = data.dokumen_pengajuan_path;
    rawPath = rawPath.replace(/\\/g, "/");
    
    let fileUrl = "";
    if (rawPath.startsWith("http")) {
        fileUrl = rawPath;
    } else {
        // [BAGIAN PENTING YANG BERUBAH]
        // Hapus folder "uploads/" dari nama file
        const cleanPath = rawPath.replace(/^(\.\/|\/)/, "").replace(/^uploads\//, "");
        
        // Panggil ke API Backend (/api/file/...) bukan ke folder static (/uploads/...)
        // Pastikan variabel 'apiUrl' sudah ada di bagian atas file ini
        fileUrl = `${apiUrl}/file/${cleanPath}`;
    }

    const fileName = fileUrl.split("/").pop() || "dokumen";
    const extension = fileName.split(".").pop()?.toLowerCase();

    if (["jpg", "jpeg", "png", "gif", "webp"].includes(extension || "")) {
      return (
        <div className="flex flex-col items-center w-full col-span-2 gap-4">
          <div className="relative w-full h-[500px] md:h-[700px] bg-gray-100 rounded-xl border overflow-hidden shadow-sm">
            <Image src={fileUrl} alt={fileName} fill className="object-contain" unoptimized />
          </div>
        </div>
      );
    }

    if (extension === "pdf") {
      return (
        <div className="flex flex-col items-center w-full col-span-2 gap-4">
          <div className="w-full h-[600px] md:h-[800px] bg-gray-50 rounded-xl border border-gray-300 overflow-hidden shadow-md">
            <iframe src={fileUrl} className="w-full h-full" title="Preview Dokumen PDF">
                <div className="flex flex-col items-center justify-center h-full gap-2">
                    <p>Browser Anda tidak mendukung preview PDF.</p>
                    <a href={fileUrl} target="_blank" className="text-blue-600 underline">Download PDF</a>
                </div>
            </iframe>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center w-full col-span-2 py-8 gap-4">
        <div className="p-6 bg-gray-50 rounded-full border-4 border-gray-100">
            <FileText className="w-16 h-16 text-gray-400" />
        </div>
        <p className="text-gray-500 font-medium">File ini tidak dapat dipratinjau.</p>
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-3 px-8 py-4 text-lg text-white font-semibold bg-gradient-to-r from-[#007991] to-[#56CCF2] rounded-2xl shadow-xl hover:scale-105 transition-transform duration-300"
        >
          <Download className="w-6 h-6" />
          Unduh File {fileName}
        </a>
      </div>
    );
  };

  // --- HANDLER TOMBOL AKSI (BUKA MODAL) ---
  const handleOpenModal = (type: "Selesai" | "Ditolak") => {
    setModalAction(type);
    setActionNote(""); // Reset catatan saat buka modal
  };

  // --- SUBMIT STATUS KE API ---
  const submitStatus = async () => {
    if (!modalAction) return;

    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append("status_proses", modalAction);
      formData.append("catatan", actionNote);

      if (data) {
          formData.append("nama_pemohon_lengkap", data.nama_pemohon_lengkap || "");
          formData.append("judul_pengajuan", data.judul_pengajuan || "");
          formData.append("id_opd", String(data.id_opd || "")); 
          
          // [PERBAIKAN BERSIH] 
          // Hapus 'as any' dan komentar eslint. Langsung panggil saja!
          formData.append("id_jenis_pelayanan", String(data.id_jenis_pelayanan || ""));
      }

      await axios.put(`${apiUrl}/pengajuan/${id}`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      AlertNotification(
        "Berhasil",
        `Pengajuan berhasil ${modalAction === "Selesai" ? "disetujui" : "ditolak"}.`,
        "success", 500
      );

      setTimeout(() => {
        setModalAction(null); 
        router.push("/opd/dashboard/pengajuan-internal");
      }, 1000);
      
    } catch (error) {
      console.error("Gagal memproses pengajuan:", error);
      AlertNotification("Gagal", "Terjadi kesalahan saat memproses data.", "error");
      setIsProcessing(false); 
    } 
  };

  if (!data || !minTimeElapsed)
    return (
      <div className="flex flex-col items-center justify-center h-screen text-white space-y-4">
        <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-blue-400 text-lg font-medium">Memuat data...</p>
      </div>
    );

  const isStatusPending = data.status_proses === "Baru";
  const isSender = Number(loginUserId) === Number(data.id_user_opd);
  const isRecipientOpd = Number(loginOpdId) === Number(data.id_opd);
  const showActionButtons = isStatusPending && isRecipientOpd && !isSender;

  return (
    <div className="p-2 min-h-screen w-full">
      <Toaster position="top-center" />

      {/* BREADCRUMB */}
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/opd/dashboard"
                className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <Link
                href="/opd/dashboard/pengajuan-internal"
                className="flex items-center gap-2 font-normal text-lg text-gray-500 hover:text-black transition-colors duration-200"
              >
                <Send className="w-4 h-4" /> Riwayat Pengajuan
              </Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Detail Pengajuan
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <motion.div
        className="p-4 lg:p-10 w-full mx-auto space-y-8 bg-white rounded-3xl shadow-sm border border-gray-100"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.6 }}
      >
        <div className="text-center space-y-3 pb-6 border-b border-gray-100">
          <h1 className="text-3xl md:text-4xl font-bold text-[#004e5d] leading-tight capitalize">
            {data.judul_pengajuan}
          </h1>
          {data.jenis_pelayanan?.nama_standar && (
          <p className="text-lg text-gray-500">
            Layanan: <span className="font-semibold text-[#004e5d]">{data.jenis_pelayanan.nama_standar}</span>
          </p>
        )}
        </div>

        {/* === LAYOUT GRID UTAMA === */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* --- KOLOM KIRI (Status & Tanggal) --- */}
          <div className="space-y-4">
            
            {/* 1. KARTU STATUS */}
            <div
              className={`p-6 rounded-2xl flex flex-col items-center justify-center gap-3 text-center shadow-md min-h-[160px] ${getStatusColor(
                data.status_proses
              )}`}
            >
              {data.status_proses === "Selesai" ? (
                <CheckCircle className="w-10 h-10" />
              ) : data.status_proses === "Ditolak" ? (
                <AlertCircle className="w-10 h-10" />
              ) : (
                <Clock className="w-10 h-10" />
              )}
              <div>
                <p className="text-xs uppercase tracking-widest opacity-90 mb-1">
                  Status Saat Ini
                </p>
                <h3 className="font-bold text-2xl uppercase tracking-wide">
                  {data.status_proses || "Baru"}
                </h3>
              </div>
            </div>

            {/* 2. KARTU TANGGAL GABUNGAN */}
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="flex justify-between items-center px-5 py-4">
                <span className="text-gray-500 text-sm font-medium">Tanggal Dibuat</span>
                <span className="text-gray-900 text-sm font-bold">
                  {data.created_at ? formatDate(data.created_at) : "-"}
                </span>
              </div>
              <div className="border-t border-gray-100 mx-5"></div>
              <div className="flex justify-between items-center px-5 py-4">
                <span className="text-gray-500 text-sm font-medium">Tanggal Validasi</span>
                <span className="text-gray-900 text-sm font-bold">
                   {(data.status_proses === "Selesai" || data.status_proses === "Ditolak") && data.updated_at ? 
                      formatDate(data.updated_at) : "-"
                   }
                </span>
              </div>
            </div>
          </div>

          {/* --- KOLOM KANAN (KETERANGAN / CATATAN) --- */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm flex flex-col">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-600 mb-3 uppercase tracking-wider">
              <FileText className="w-4 h-4" />
              Keterangan / Catatan
            </label>
            
            <div className="bg-gray-50 rounded-xl p-5 flex-1 text-gray-700 whitespace-pre-line leading-relaxed font-medium border border-gray-100 flex items-start">
               {data.catatan || data.keterangan_validasi ? (
                 <span>{data.catatan || data.keterangan_validasi}</span>
               ) : (
                 <span className="italic text-gray-400 font-normal mt-1">
                   Tidak ada keterangan atau catatan dari validator.
                 </span>
               )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {/* GRUP 1: IDENTITAS & TUJUAN */}
          <AccordionSection title="Identitas & Tujuan Layanan" icon={<User />} defaultOpen>
            {/* 1. Tipe Layanan */}
            <DetailItem 
                label="1. Tipe Layanan" 
                value={data.jenis_pelayanan?.identifikasi_layanan || "Internal"} 
            />
            
            {/* 2. Layanan OPD Tujuan (Hanya muncul jika EKSTERNAL) */}
            {data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? (
              <DetailItem 
                label="2. Layanan OPD Tujuan" 
                value={`${data.jenis_pelayanan?.nama_standar || '-'} (${data.opd?.nama_opd || '-'})`} 
              />
            ) : (
              /* Spacer agar grid tetap rapi jika internal */
              <div className="hidden md:block"></div>
            )}

            {/* Penomoran dinamis berdasarkan tipe layanan */}
            <DetailItem 
              label={`${data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? "3." : "2."} Tanggal Mulai`} 
              value={formatDateSimple(data.periode_mulai)} 
            />
            <DetailItem 
              label={`${data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? "4." : "3."} Tanggal Selesai`} 
              value={formatDateSimple(data.periode_selesai)} 
            />
            
            <DetailItem 
              label={`${data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? "5." : "4."} Instansi / OPD Pengirim`} 
              value={data.instansi_pemohon || data.user_opd?.opd?.nama_opd || "-"} 
            />
            <DetailItem 
              label={`${data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? "6." : "5."} Nama Lengkap Pengirim`} 
              value={data.nama_pemohon_lengkap} 
            />
          </AccordionSection>

          {/* GRUP 2: DETAIL KEGIATAN */}
          <AccordionSection title="Detail Kegiatan" icon={<FileText />}>
            <DetailItem 
              label={`${data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? "7." : "6."} Judul Kegiatan`} 
              value={data.judul_pengajuan} 
              fullWidth 
            />
            <DetailItem 
              label={`${data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? "8." : "7."} Deskripsi / Keperluan`} 
              value={data.deskripsi_singkat} 
              fullWidth 
            />
          </AccordionSection>

          {/* GRUP 3: BERKAS (Tanpa Nomor) */}
          <AccordionSection title="Berkas Pendukung" icon={<FileInput />}>
            {renderFileContent()}
          </AccordionSection>
        </div>

        {/* Footer: Tombol Kembali & Aksi */}
        <div className="flex justify-between items-center pt-8 border-t border-gray-100">
          <Button
            onClick={() => router.back()}
            className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-3 rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-800 hover:shadow-xl transition-all duration-300 flex items-center gap-2 font-semibold h-12"
          >
            <ArrowLeft className="w-5 h-5" /> Kembali
          </Button>

          {showActionButtons && (
            <div className="flex gap-3 w-full sm:w-auto">
                {/* Tombol Tolak -> Buka Modal */}
                <Button 
                    onClick={() => handleOpenModal("Ditolak")} 
                    disabled={isProcessing} 
                    className="flex-1 sm:flex-none bg-red-100 hover:bg-red-200 text-red-700 px-6 h-12 rounded-xl font-bold flex items-center gap-2 shadow-lg hover:-translate-y-0.5 transition-all"
                >
                    <X className="w-5 h-5" /> Tolak
                </Button>
                
                {/* Tombol Setujui -> Buka Modal (Sama seperti Tolak) */}
                <Button 
                    onClick={() => handleOpenModal("Selesai")} 
                    disabled={isProcessing} 
                    className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 text-white px-8 h-12 rounded-xl shadow-lg hover:-translate-y-0.5 transition-all font-bold flex items-center gap-2"
                >
                    <Check className="w-5 h-5" /> Setujui
                </Button>
            </div>
          )}
        </div>
      </motion.div>

      {/* === MODAL INPUT CATATAN (UNIFIED) === */}
      {modalAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden scale-100 transition-all">
            <div className={`p-6 border-b border-gray-100 flex justify-between items-center ${modalAction === "Selesai" ? "bg-emerald-50" : "bg-red-50"}`}>
              <h3 className={`font-bold text-lg flex items-center gap-2 ${modalAction === "Selesai" ? "text-emerald-800" : "text-red-800"}`}>
                {modalAction === "Selesai" ? (
                    <><CheckCircle className="w-5 h-5 text-emerald-600" /> Konfirmasi Persetujuan</>
                ) : (
                    <><AlertCircle className="w-5 h-5 text-red-500" /> Alasan Penolakan</>
                )}
              </h3>
              <button onClick={() => setModalAction(null)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <p className="text-sm text-gray-500">
                {modalAction === "Selesai" 
                  ? "Berikan catatan persetujuan untuk pengirim (Wajib diisi)."
                  : "Silakan tuliskan alasan penolakan atau revisi untuk pengirim (Wajib diisi)."
                }
              </p>
              <textarea
                value={actionNote}
                onChange={(e) => setActionNote(e.target.value)}
                placeholder={modalAction === "Selesai" 
                   ? "Contoh: Dokumen sudah lengkap, silakan lanjutkan..."
                   : "Contoh: Dokumen SK kurang lengkap, mohon upload ulang..."
                }
                className={`w-full min-h-[120px] p-4 rounded-xl border focus:ring-2 outline-none resize-none text-gray-700 ${
                    modalAction === "Selesai" 
                    ? "border-emerald-200 focus:border-emerald-500 focus:ring-emerald-100" 
                    : "border-red-200 focus:border-red-500 focus:ring-red-100"
                }`}
                autoFocus
              />
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100 flex justify-end gap-3">
              <Button 
                variant="outline" 
                onClick={() => setModalAction(null)}
                className="rounded-xl px-5 border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                Batal
              </Button>
              <Button 
                onClick={submitStatus}
                // [VALIDASI] Tombol Disabled jika catatan kosong
                disabled={!actionNote.trim() || isProcessing}
                className={`rounded-xl px-6 font-semibold disabled:opacity-50 disabled:cursor-not-allowed text-white ${
                    modalAction === "Selesai" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"
                }`}
              >
                {isProcessing ? "Menyimpan..." : (modalAction === "Selesai" ? "Ya, Setujui" : "Kirim Penolakan")}
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}