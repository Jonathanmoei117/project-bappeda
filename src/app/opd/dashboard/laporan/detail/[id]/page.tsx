"use client";

import React, { useEffect, useState, use } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster } from "react-hot-toast";
import {
  CheckCircle,
  Clock,
  ArrowLeft,
  ChevronDown,
  FileText,
  Users,
  ShieldCheck,
  BarChart2,
  House,
  XCircle,
  Download,
  // [FIX] FileInput dihapus karena tidak dipakai
} from "lucide-react";

// [FIX] StatusValidasi dihapus karena tidak dipakai
import { JenisPelayanan } from "@/types/layanan"; 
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
// --- TIPE DATA ---
// =======================================================

// [FIX] UserCookie dihapus karena tidak dipakai di logic useEffect

type LaporanData = JenisPelayanan & {
  validator_nama: string | null;
};

// =======================================================
// --- KOMPONEN UI BANTUAN ---
// =======================================================

const DetailItem = ({
  label,
  value,
  number,
}: {
  label: string;
  value: string | number | undefined | null;
  number?: number;
}) => (
  <div className="border border-gray-200 rounded-lg bg-gray-50 p-4">
    <label className="block text-sm font-medium text-gray-500 mb-1">
      {number ? `${number}. ` : ""} {label}
    </label>
    <div className="text-gray-800 text-base whitespace-pre-wrap break-words mt-2 font-medium">
      {value === null || value === undefined || String(value).trim() === "" ? (
        <span className="italic text-gray-400">Tidak ada</span>
      ) : (
        value
      )}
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
    });
  } catch {
    return "-";
  }
};

const getStatusColor = (status: string | null) => {
  switch (status) {
    case "Disetujui":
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
export default function DetailLaporanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  
  const [data, setData] = useState<LaporanData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

useEffect(() => {
  const timer = setTimeout(() => setMinTimeElapsed(true), 600);
  const fetchData = async () => {
    setIsLoading(true);
    const userInfoCookie = Cookies.get("user_info");
    if (!userInfoCookie) {
      setIsLoading(false);
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const response = await axios.get<any>(
        `${apiUrl}/standar-pelayanan/${id}`,
        { withCredentials: true }
      );

      const rawData = response.data;
      let realData: JenisPelayanan | null = null;

      if (rawData && typeof rawData === "object") {
        if ("data" in rawData && typeof rawData.data === "object") {
          realData = rawData.data as JenisPelayanan;
        } else {
          realData = rawData as JenisPelayanan;
        }
      }

      if (realData && realData.id_jenis_pelayanan) {
        const processedData: LaporanData = {
          ...realData,
          validator_nama: realData.validator_pemda?.nama || null,
        };
        setData(processedData);
      } else {
        console.warn("Struktur data tidak dikenali", rawData);
        AlertNotification("Gagal", "Struktur data tidak valid.", "error");
      }
    } catch (error) {
      console.error("Gagal mengambil detail:", error);

      // [PERBAIKAN 2] HAPUS komentar eslint-disable yang ada di sini sebelumnya
      const err = error as { response?: { status?: number } };

      if (err.response?.status !== 404) {
        AlertNotification("Gagal", "Gagal mengambil data detail.", "error");
      }
    } finally {
      setIsLoading(false);
    }
  };

  fetchData();
  return () => clearTimeout(timer);
}, [id, apiUrl]);

  // --- LOGIC RENDER FILE MEKANISME ---
const renderFileContent = () => {
    // 1. Cek apakah ada data path
    if (!data?.sistem_mekanisme_prosedur_path)
      return (
        <p className="italic text-gray-500 text-center text-lg mt-4 col-span-2">
          Tidak ada file mekanisme yang diunggah.
        </p>
      );

    const BASE_URL_BACKEND = "http://localhost:8080"; 
    const rawPath = data.sistem_mekanisme_prosedur_path;
    
    // 2. Bersihkan Path (Hapus backslash dan folder uploads/ ganda)
    let cleanPath = rawPath.replace(/\\/g, "/"); // Ganti \ jadi /
    cleanPath = cleanPath
        .replace(/^(\.\/|\/)/, "")   // Hapus ./ atau / di depan
        .replace(/^uploads\//, "");  // Hapus uploads/ di depan (biar ga dobel)
    
    // 3. Susun URL Final
    // Asumsi: Backend menyajikan static file di http://localhost:8080/uploads/...
    const fileUrl = rawPath.startsWith("http")
        ? rawPath
        : `${BASE_URL_BACKEND}/uploads/${cleanPath}`;

    // 4. Deteksi Ekstensi File
    const fileName = cleanPath.split("/").pop() || "dokumen";
    const lowerName = fileName.toLowerCase();
    
    const isPdf = lowerName.endsWith(".pdf");
    const isImage = /\.(jpe?g|png|gif|webp)$/i.test(lowerName);

    // --- TAMPILAN JIKA PDF ---
    if (isPdf) {
      return (
        <div className="flex justify-center items-center w-full col-span-2 h-[80vh]">
          <iframe
            src={fileUrl}
            className="w-full h-full rounded-2xl shadow-2xl border border-gray-200"
            title="Dokumen PDF"
          >
            <p className="p-4 text-center">
              Browser tidak mendukung preview PDF. 
              <a href={fileUrl} className="text-blue-600 underline ml-1" target="_blank">Unduh di sini</a>
            </p>
          </iframe>
        </div>
      );
    }

    // --- TAMPILAN JIKA GAMBAR ---
    if (isImage) {
      return (
        <div className="flex justify-center items-center w-full col-span-2">
          <div className="relative w-full h-[50vh] md:h-[80vh]">
            <Image
                src={fileUrl}
                alt={fileName}
                fill
                className="object-contain rounded-2xl shadow-2xl border border-gray-200"
                unoptimized
            />
          </div>
        </div>
      );
    }

    // --- TAMPILAN DEFAULT (TOMBOL DOWNLOAD) ---
    return (
      <div className="flex justify-center items-center w-full col-span-2">
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-3 px-8 py-5 text-xl text-white font-semibold bg-gradient-to-r from-[#007991] to-[#56CCF2] rounded-2xl shadow-xl hover:scale-105 transition-transform duration-300"
        >
          <Download className="w-6 h-6" />
          Unduh File {fileName}
        </a>
      </div>
    );
  };

  if (isLoading || !minTimeElapsed || !data) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-gray-600 space-y-4 bg-white">
        <div className="w-16 h-16 border-4 border-[#004e5d] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[#004e5d] text-lg font-medium">
          {isLoading ? "Memuat detail..." : "Data tidak ditemukan"}
        </p>
      </div>
    );
  }

  return (
    <div className="p-2 min-h-screen w-full">
      <Toaster position="top-center" />

      {/* Breadcrumb */}
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200">
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <Link
                href="/opd/dashboard/laporan"
                className="flex items-center gap-2 font-normal text-lg text-gray-500 hover:text-black transition-colors duration-200"
              >
                Laporan
              </Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Detail Standar Pelayanan
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Main Content */}
      <motion.div
        className="p-4 lg:p-10 w-full mx-auto space-y-8 bg-white rounded-3xl shadow-sm border border-gray-100"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.6 }}
      >
        {/* Header */}
        <div className="text-center space-y-3 pb-6 border-b border-gray-100">
          <h1 className="text-3xl md:text-4xl font-bold text-[#004e5d] leading-tight capitalize">
            {data.nama_standar}
          </h1>
          <p className="text-lg text-gray-500">
             Layanan Organisasi Perangkat Daerah
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Kolom Status */}
          <div className="lg:col-span-1 space-y-4">
            <div
              className={`p-6 rounded-2xl flex flex-col items-center justify-center gap-3 text-center shadow-lg ${getStatusColor(
                data.status_validasi
              )}`}
            >
              {data.status_validasi === "Disetujui" ? (
                <CheckCircle className="w-10 h-10" />
              ) : data.status_validasi === "Ditolak" ? (
                <XCircle className="w-10 h-10" />
              ) : (
                <Clock className="w-10 h-10" />
              )}
              <div>
                <p className="text-xs uppercase tracking-widest opacity-90 mb-1">
                  Status Validasi
                </p>
                <h3 className="font-bold text-xl">
                  {data.status_validasi || "Menunggu Validasi"}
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
              {data.tanggal_validasi && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-500">Tanggal Validasi</span>
                    <span className="font-medium text-gray-800">
                      {formatDate(data.tanggal_validasi)}
                    </span>
                  </div>
              )}
            </div>
          </div>

          {/* Kolom Keterangan (Catatan Validator) */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-600 mb-3 uppercase tracking-wider">
              <FileText className="w-4 h-4" />
              Catatan / Keterangan Pemda
            </label>
            <div className="bg-gray-50 rounded-xl p-5 min-h-[120px] text-gray-700 whitespace-pre-line leading-relaxed">
              {data.keterangan_validasi || (
                <span className="italic text-gray-400">
                  Tidak ada catatan dari validator.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Accordion Sections */}
        <div className="space-y-6">
          <AccordionSection title="Dasar & Persyaratan" icon={<FileText />} defaultOpen>
            <DetailItem number={1} label="Nama Standar" value={data.nama_standar} />
            <DetailItem number={2} label="Dasar Hukum" value={data.dasar_hukum} />
            <DetailItem number={3} label="Persyaratan" value={data.persyaratan} />
            <DetailItem number={4} label="Produk Pelayanan" value={data.produk_pelayanan} />
            <DetailItem number={5} label="Waktu Pelayanan" value={data.waktu_pelayanan} />
            <DetailItem 
               number={6} 
               label="Biaya / Tarif" 
               value={
                  data.biaya_tarif === "0" || Number(data.biaya_tarif) === 0 || !data.biaya_tarif 
                  ? "Gratis" 
                  : `Rp ${new Intl.NumberFormat("id-ID").format(Number(data.biaya_tarif))}`
               } 
            />
          </AccordionSection>

          <AccordionSection title="Fasilitas & Pelaksana" icon={<Users />}>
            <DetailItem number={7} label="Fasilitas" value={data.fasilitas} />
            <DetailItem number={8} label="Kompetensi Pelaksana" value={data.kompetensi_pelaksana} />
            <DetailItem number={9} label="Pengawasan Internal" value={data.pengawasan_internal} />
            <DetailItem number={10} label="Jumlah Pelaksana" value={`${data.jumlah_pelaksana} Orang`} />
          </AccordionSection>

          <AccordionSection title="Jaminan & Evaluasi" icon={<ShieldCheck />}>
            <DetailItem number={11} label="Jaminan Pelayanan" value={data.jaminan_pelayanan} />
            <DetailItem number={12} label="Saran & Masukan" value={data.saran_dan_masukan} />
            <DetailItem number={13} label="Jaminan Keamanan" value={data.jaminan_keamanan} />
            <DetailItem number={14} label="Evaluasi Kinerja" value={data.evaluasi_kinerja} />
          </AccordionSection>

          <AccordionSection title="Sistem, Mekanisme & Prosedur" icon={<BarChart2 />}>
            <div className="col-span-1 md:col-span-2 w-full flex flex-col items-center gap-6">
              <h3 className="font-semibold text-lg text-gray-700 text-center">File Mekanisme / Alur</h3>
              {renderFileContent()}
            </div>
          </AccordionSection>
        </div>

        {/* Footer: Tombol Kembali */}
        <div className="flex justify-end pt-8 border-t border-gray-100">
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