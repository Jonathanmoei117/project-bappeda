"use client";

import React, { useEffect, useState, use } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowLeft,
  ChevronDown,
  FileText,
  User,
  Calendar,
  Building,
  Download,
  House,
  FileInput,
  MapPin,
  Phone,
  Mail,
  XCircle,
} from "lucide-react";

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

// =======================================================
// --- TIPE DATA (Sesuai FormPemohon Backend) ---
// =======================================================
interface FormPemohon {
  id: number;
  nama_lengkap: string;
  nik: string;
  alamat: string;
  nomor_hp: string;
  email: string;
  judul: string;
  deskripsi: string;
  dokumen: string; // Path file
  status_validasi: string;
  created_at: string;
  
  // Relasi
  opd?: {
    nama_opd: string;
  };
  jenis_pelayanan_detail?: {
    nama_standar: string;
  };
}

interface UserCookie {
  id: number;
  id_opd: number;
}

// =======================================================
// --- KOMPONEN UI BANTUAN (Style Pemda) ---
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
  <div className={`border border-gray-200 rounded-lg bg-gray-50 p-4 ${fullWidth ? "md:col-span-2" : ""}`}>
    <label className="block text-sm font-medium text-gray-500 mb-1">
      {label}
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
  } catch (error) {
    return "-";
  }
};

const getStatusColor = (status: string | null) => {
  switch (status) {
    case "Disetujui":
      return "bg-gradient-to-r from-[#1f4037] to-[#61E786] text-white border-none";
    case "Ditolak":
      return "bg-gradient-to-r from-[#dd1818] to-[#333333] text-white border-none";
    default: // Menunggu Validasi / Baru
      return "bg-gradient-to-r from-[#fdbb2b] to-[#22c1c3] text-white border-none";
  }
};

// =======================================================
// --- MAIN PAGE COMPONENT ---
// =======================================================
export default function DetailLayananPublikPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<FormPemohon | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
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
        // Backend Route: GET /api/form-pemohon/:id
        const response = await axios.get<FormPemohon>(
          `${apiUrl}/form-pemohon/${id}`, 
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

  // --- LOGIC RENDER FILE ---
  const renderFileContent = () => {
    if (!data?.dokumen)
      return (
        <p className="italic text-gray-500 text-center text-lg mt-4 col-span-2">
          Tidak ada dokumen yang diunggah pemohon.
        </p>
      );

    const rawPath = data.dokumen;
    const fileName = rawPath.split("/").pop() || "dokumen.pdf";
    const fileUrl = `${apiUrl}/uploads/${fileName}`;
    
    const isPdf = fileName.toLowerCase().endsWith(".pdf");
    const isImage = /\.(jpe?g|png|gif|webp)$/i.test(fileName);

    if (isImage)
      return (
        <div className="flex justify-center items-center w-full col-span-2">
          <img
            src={fileUrl}
            alt={fileName}
            className="w-full h-auto max-h-[80vh] object-contain rounded-2xl shadow-2xl border border-gray-200"
          />
        </div>
      );

    if (isPdf)
      return (
        <div className="flex justify-center items-center w-full col-span-2">
          <object
            data={fileUrl}
            type="application/pdf"
            className="w-full h-[80vh] rounded-2xl shadow-2xl border border-gray-200"
          >
            <p className="p-4 text-lg text-gray-700 text-center">
              Browser tidak bisa menampilkan PDF.{" "}
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#007991] font-semibold hover:underline"
              >
                Klik untuk unduh file.
              </a>
            </p>
          </object>
        </div>
      );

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
    <div className="p-2 min-h-screen bg-white">
      <Toaster position="top-center" />

      {/* Breadcrumb (Besar) */}
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/opd/dashboard"
                className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-5 h-5" />
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />

            <BreadcrumbItem>
              <Link
                href="/opd/dashboard/publik"
                className="flex items-center gap-2 font-normal text-lg text-gray-500 hover:text-black transition-colors duration-200"
              >
                Layanan Publik
              </Link>
            </BreadcrumbItem>
            
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />

            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Detail Permohonan
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Main Content Card */}
      <motion.div
        className="p-4 lg:p-10 w-full mx-auto space-y-8 bg-white rounded-3xl shadow-sm border border-gray-100"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.6 }}
      >
        {/* Header / Judul */}
        <div className="text-center space-y-3 pb-6 border-b border-gray-100">
          <h1 className="text-3xl md:text-4xl font-bold text-[#004e5d] leading-tight capitalize">
            {data.judul}
          </h1>
          <p className="text-lg text-gray-500">
             Layanan: <span className="font-semibold text-[#004e5d]">{data.jenis_pelayanan_detail?.nama_standar || "Umum"}</span>
          </p>
        </div>

        {/* Status Card */}
        <div className="flex justify-center">
           <div
              className={`px-10 py-6 rounded-2xl flex flex-col items-center justify-center gap-2 text-center shadow-lg w-full md:w-1/2 ${getStatusColor(
                data.status_validasi
              )}`}
            >
              {data.status_validasi === "Disetujui" ? (
                <CheckCircle className="w-12 h-12" />
              ) : data.status_validasi === "Ditolak" ? (
                <XCircle className="w-12 h-12" />
              ) : (
                <Clock className="w-12 h-12" />
              )}
              <div>
                <p className="text-xs uppercase tracking-widest opacity-90 mb-1">
                  Status Permohonan
                </p>
                <h3 className="font-bold text-2xl uppercase tracking-wide">
                  {data.status_validasi || "Menunggu Validasi"}
                </h3>
              </div>
            </div>
        </div>

        {/* Accordion Sections */}
        <div className="space-y-6">
          
          {/* 1. IDENTITAS PEMOHON */}
          <AccordionSection
            title="Identitas Pemohon"
            icon={<User />}
            defaultOpen
          >
            <DetailItem label="Nama Lengkap" value={data.nama_lengkap} />
            <DetailItem label="NIK" value={data.nik} />
            <DetailItem label="Alamat Domisili" value={data.alamat} fullWidth />
            <DetailItem label="Nomor HP / WA" value={data.nomor_hp} />
            <DetailItem label="Email" value={data.email} />
          </AccordionSection>

          {/* 2. DETAIL PERMOHONAN */}
          <AccordionSection title="Detail Permohonan" icon={<FileText />}>
             <DetailItem label="Judul Pengajuan" value={data.judul} fullWidth />
             <DetailItem label="Deskripsi / Keperluan" value={data.deskripsi} fullWidth />
             <DetailItem label="Layanan OPD Tujuan" value={data.jenis_pelayanan_detail?.nama_standar} />
             <DetailItem label="Tanggal Masuk" value={formatDate(data.created_at)} />
          </AccordionSection>

          {/* 3. DOKUMEN */}
          <AccordionSection
            title="Dokumen Pendukung"
            icon={<FileInput />}
          >
            <div className="col-span-1 md:col-span-2 w-full flex flex-col items-center gap-6">
              <h3 className="font-semibold text-lg text-gray-700 text-center">
                 File Surat Permohonan
              </h3>
              {renderFileContent()}
            </div>
          </AccordionSection>

        </div>

        {/* Tombol Kembali */}
        <div className="flex justify-end pt-6 border-t border-gray-100">
          <Button
            onClick={() => router.back()}
            className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-3 rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-800 hover:shadow-xl transition-all duration-300 flex items-center gap-2 font-semibold"
          >
            <ArrowLeft className="w-5 h-5" /> Kembali
          </Button>
        </div>
      </motion.div>
    </div>
  );
}