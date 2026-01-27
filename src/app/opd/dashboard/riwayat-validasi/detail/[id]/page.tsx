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
  History,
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

// --- DEFINISI TIPE TAMBAHAN ---
interface DetailPengajuan extends Omit<FormPengajuan, 'jenis_pelayanan'> {
  updated_at?: string;
  tanggal_validasi?: string;
  catatan?: string;
  keterangan_validasi?: string;
  periode_mulai: string | null; 
  periode_selesai: string | null;
  // [TAMBAH INI] Pastikan TypeScript tahu ada identifikasi_layanan
  jenis_pelayanan?: {
    id_jenis_pelayanan: number;
    nama_standar: string;
    identifikasi_layanan: string;
  };
}

// =======================================================
// --- KOMPONEN UI BANTUAN ---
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
// --- FUNGSI HELPER ---
// =======================================================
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
    default: 
      return "bg-gradient-to-r from-[#fdbb2b] to-[#22c1c3] text-white border-none";
  }
};

// =======================================================
// --- MAIN COMPONENT ---
// =======================================================
export default function DetailRiwayatPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<DetailPengajuan | null>(null);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), 600);
    const fetchData = async () => {
      const userInfoCookie = Cookies.get("user_info");
      if (!userInfoCookie) {
        toast.error("Sesi tidak ditemukan.");
        return;
      }

      try {
        const response = await axios.get<DetailPengajuan>( 
          `${apiUrl}/pengajuan/${id}`, 
          { withCredentials: true }
        );

        setData(response.data);

      } catch (error) {
        console.error("Gagal mengambil detail:", error);
        toast.error("Gagal mengambil data pengajuan.");
      }
    };

    fetchData();
    return () => clearTimeout(timer);
  }, [id, apiUrl]);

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
        // [UPDATE] Arahkan ke /api/file/ bukan /uploads/
        const cleanPath = rawPath.replace(/^(\.\/|\/)/, "").replace(/^uploads\//, "");
        // Gunakan apiUrl (http://localhost:8080/api) + /file/ + namafile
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

  if (!data || !minTimeElapsed)
    return (
      <div className="flex flex-col items-center justify-center h-screen text-white space-y-4">
        <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-blue-400 text-lg font-medium">Memuat data...</p>
      </div>
    );

  return (
    <div className="p-2 min-h-screen w-full">
      <Toaster position="top-center" />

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
                href="/opd/dashboard/riwayat-validasi"
                className="flex items-center gap-2 font-normal text-lg text-gray-500 hover:text-black transition-colors duration-200"
              >
                <History className="w-4 h-4" /> Riwayat Validasi
              </Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Detail Riwayat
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-4">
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
                  Status Akhir
                </p>
                <h3 className="font-bold text-2xl uppercase tracking-wide">
                  {data.status_proses || "Baru"}
                </h3>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
              <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                <span className="text-sm text-gray-500">Tanggal Dibuat</span>
                <span className="font-medium text-gray-800">
                  {formatDate(data.created_at)}
                </span>
              </div>
              
              {/* [PERBAIKAN] Logika Tanggal Validasi */}
              {/* Selalu render kolom ini, tapi isinya kondisional */}
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Tanggal Validasi</span>
                <span className="font-medium text-gray-800">
                  {/* Jika status SUDAH Final (Selesai/Ditolak), tampilkan tanggal. Jika belum, tampilkan strip (-) */}
                  {(data.status_proses === "Selesai" || data.status_proses === "Ditolak") 
                    ? formatDate(data.tanggal_validasi || data.updated_at)
                    : "-"
                  }
                </span>
              </div>             
            </div>
          </div>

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
            <DetailItem 
                label="1. Tipe Layanan" 
                value={data.jenis_pelayanan?.identifikasi_layanan || "Internal"} 
            />
            
            {data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? (
              <DetailItem 
                label="2. Layanan OPD Tujuan" 
                value={`${data.jenis_pelayanan?.nama_standar || '-'} (${data.opd?.nama_opd || '-'})`} 
              />
            ) : (
              <div className="hidden md:block"></div>
            )}

            <DetailItem 
              label={`${data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? "3." : "2."} Tanggal Mulai`} 
              value={formatDateSimple(data.periode_mulai)} 
            />
            <DetailItem 
              label={`${data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? "4." : "3."} Tanggal Selesai`} 
              value={formatDateSimple(data.periode_selesai)} 
            />
            
            <DetailItem 
              label={`${data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? "5." : "4."} Instansi / OPD`} 
              value={data.instansi_pemohon || data.user_opd?.opd?.nama_opd || "-"} 
            />
            <DetailItem 
              label={`${data.jenis_pelayanan?.identifikasi_layanan === "Eksternal" ? "6." : "5."} Nama Lengkap`} 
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

        <div className="flex justify-start items-center pt-8 border-t border-gray-100">
          <Button
            onClick={() => router.back()}
            className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-3 rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-800 hover:shadow-xl transition-all duration-300 flex items-center gap-2 font-semibold h-12"
          >
            <ArrowLeft className="w-5 h-5" /> Kembali
          </Button>
        </div>
      </motion.div>
    </div>
  );
}