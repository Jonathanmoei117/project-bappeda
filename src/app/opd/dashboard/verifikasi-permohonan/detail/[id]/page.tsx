"use client";

import React, { useEffect, useState, use } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image"; 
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
  XCircle,
  Check,
  X,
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
import { AlertQuestion, AlertNotification } from "@/app/ui/Alert";

// --- TIPE DATA ---
interface FormPemohon {
  id: number;
  nama_lengkap: string;
  nik: string;
  alamat: string;
  nomor_hp: string;
  email: string;
  judul: string;
  deskripsi: string;
  dokumen: string;
  status_validasi: string;
  created_at: string;
  opd?: { nama_opd: string; };
  jenis_pelayanan_detail?: { nama_standar: string; };
}

// --- KOMPONEN UI ---
const DetailItem = ({ label, value, fullWidth = false }: { label: string; value: string | number | undefined | null; fullWidth?: boolean; }) => (
  <div className={`border border-gray-200 rounded-lg bg-gray-50 p-4 ${fullWidth ? "md:col-span-2" : ""}`}>
    <label className="block text-sm font-medium text-gray-500 mb-1">{label}</label>
    <div className="text-gray-800 text-base whitespace-pre-wrap break-words mt-2 font-medium">
      {!value || String(value).trim() === "" ? <span className="italic text-gray-400">Tidak ada</span> : value}
    </div>
  </div>
);

const AccordionSection = ({ title, icon, children, defaultOpen = false }: { title: string; icon: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean; }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="relative w-full my-4 rounded-2xl overflow-hidden shadow-xl border border-gray-200 bg-gradient-to-b from-[#004e5d] to-[#6dc7d1]">
      <CardHeader onClick={() => setIsOpen(!isOpen)} className="flex flex-row justify-between items-center cursor-pointer px-10 py-5 bg-gradient-to-l from-[#E2F3F4] to-[#6DC7D1]">
        <div className="flex items-center gap-3 text-[#004e5d] font-semibold">{icon}<CardTitle className="text-lg tracking-wide">{title}</CardTitle></div>
        <ChevronDown className={`w-6 h-6 text-[#004e5d] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
      </CardHeader>
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: "easeInOut" }}>
            <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-5 bg-white">{children}</CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const formatDate = (dateString?: string | null): string => {
  if (!dateString) return "-";
  try {
    return new Date(dateString).toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch { return "-"; }
};

const getStatusColor = (status: string | null) => {
  switch (status) {
    case "Disetujui": return "bg-gradient-to-r from-[#1f4037] to-[#61E786] text-white border-none";
    case "Ditolak": return "bg-gradient-to-r from-[#dd1818] to-[#333333] text-white border-none";
    default: return "bg-gradient-to-r from-[#fdbb2b] to-[#22c1c3] text-white border-none";
  }
};

// --- MAIN PAGE ---
export default function DetailPublikPage({ params }: { params: Promise<{ id: string }>; }) {
  const { id } = use(params);
  const router = useRouter();
  const [data, setData] = useState<FormPemohon | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), 600);
    const fetchData = async () => {
      setIsLoading(true);
      const userInfoCookie = Cookies.get("user_info");
      if (!userInfoCookie) { toast.error("Sesi tidak ditemukan."); setIsLoading(false); return; }
      try {
        const response = await axios.get<FormPemohon>(`${apiUrl}/form-pemohon/${id}`, { withCredentials: true });
        setData(response.data);
      } catch (error) { 
        console.error(error);
        toast.error("Gagal mengambil data."); 
      } finally { setIsLoading(false); }
    };
    fetchData();
    return () => clearTimeout(timer);
  }, [id, apiUrl]);

  const handleValidasi = async (statusBaru: "Disetujui" | "Ditolak") => {
    const isApprove = statusBaru === "Disetujui";
    const result = await AlertQuestion(
      isApprove ? "Setujui Permohonan?" : "Tolak Permohonan?",
      `Yakin ingin mengubah status menjadi ${statusBaru}?`,
      "question",
      isApprove ? "Ya, Setujui" : "Ya, Tolak",
      "Batal"
    );
    if (!result.isConfirmed) return;
    setIsProcessing(true);
    try {
        await axios.put(`${apiUrl}/form-pemohon/${id}`, { status_validasi: statusBaru }, { withCredentials: true });
        AlertNotification(
          "Berhasil!",
          `Permohonan berhasil ${isApprove ? "Disetujui" : "Ditolak"}.`,
          "success",
          2000
        );
        setTimeout(() => { router.push("/opd/dashboard/verifikasi-permohonan"); }, 2000);
    } catch (error) { 
        console.error(error);
        AlertNotification("Gagal", "Terjadi kesalahan saat mengupdate status.", "error");
        setIsProcessing(false); 
    }
  };

  const renderFileContent = () => {
    if (!data?.dokumen) return <p className="italic text-gray-500 text-center text-lg mt-4 col-span-2">Tidak ada dokumen.</p>;
    const BASE_URL = "http://localhost:8080";
    const rawPath = data.dokumen;
    
    const fileUrl = rawPath.startsWith("http") 
        ? rawPath 
        : (rawPath.replace(/^\\+|\\+$/g, '').replace(/^\/+|\/+$/g, '').startsWith("uploads") 
            ? `${BASE_URL}/${rawPath}` 
            : `${BASE_URL}/uploads/${rawPath}`);
    const fileName = fileUrl.split("/").pop() || "dokumen";
    const isPdf = fileName.toLowerCase().endsWith(".pdf");
    const isImage = /\.(jpe?g|png|gif|webp)$/i.test(fileName);

    if (isImage) return (
        <div className="flex justify-center w-full col-span-2">
            <div className="relative w-full h-[50vh] md:h-[80vh]">
                <Image 
                  src={fileUrl} 
                  alt={fileName} 
                  fill 
                  className="object-contain rounded-2xl shadow-2xl border" 
                  unoptimized 
                />
            </div>
        </div>
    );
    if (isPdf) return <div className="flex justify-center w-full col-span-2"><object data={fileUrl} type="application/pdf" className="w-full h-[80vh] rounded-2xl shadow-2xl border"><p className="p-4 text-center">Browser tidak support PDF. <a href={fileUrl} target="_blank" className="text-blue-600 hover:underline">Download di sini</a>.</p></object></div>;
    return <div className="flex justify-center w-full col-span-2"><a href={fileUrl} target="_blank" className="px-8 py-5 text-xl text-white bg-gradient-to-r from-[#007991] to-[#56CCF2] rounded-2xl shadow-xl flex gap-3"><Download /> Unduh {fileName}</a></div>;
  };

  // [UPDATED] Menggunakan Loading style sesuai permintaan
  if (isLoading || !minTimeElapsed || !data)
    return (
      <div className="flex flex-col items-center justify-center h-screen text-white space-y-4">
        <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-blue-400 text-lg font-medium">Memuat data...</p>
      </div>
    );
  
  const isPending = ["Menunggu", "Menunggu Validasi", "Baru"].includes(data.status_validasi) || !data.status_validasi;

  return (
    <div className="p-2 min-h-screen w-full">
      <Toaster position="top-center" />
      
      {/* === BREADCRUMB === */}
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
                href="/opd/dashboard/verifikasi-permohonan"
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

      <motion.div className="p-4 lg:p-10 w-full mx-auto space-y-8 bg-white rounded-3xl shadow-sm border border-gray-100" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}>
        <div className="text-center pb-6 border-b border-gray-100">
          <h1 className="text-3xl md:text-4xl font-bold text-[#004e5d] capitalize">{data.judul}</h1>
          <p className="text-lg text-gray-500 mt-2">Layanan: <span className="font-semibold text-[#004e5d]">{data.jenis_pelayanan_detail?.nama_standar || "Umum"}</span></p>
        </div>
        <div className="flex justify-center">
           <div className={`px-10 py-6 rounded-2xl flex flex-col items-center justify-center gap-2 text-center shadow-lg w-full md:w-1/2 ${getStatusColor(data.status_validasi)}`}>
              {data.status_validasi === "Disetujui" ? <CheckCircle className="w-12 h-12" /> : data.status_validasi === "Ditolak" ? <XCircle className="w-12 h-12" /> : <Clock className="w-12 h-12" />}
              <h3 className="font-bold text-2xl uppercase tracking-wide">{data.status_validasi || "Menunggu Validasi"}</h3>
            </div>
        </div>
        <div className="space-y-6">
          <AccordionSection title="Identitas Pemohon" icon={<User />} defaultOpen>
            <DetailItem label="Nama Lengkap" value={data.nama_lengkap} />
            <DetailItem label="NIK" value={data.nik} />
            <DetailItem label="Alamat" value={data.alamat} fullWidth />
            <DetailItem label="Nomor HP" value={data.nomor_hp} />
            <DetailItem label="Email" value={data.email} />
          </AccordionSection>
          <AccordionSection title="Detail Permohonan" icon={<FileText />}>
             <DetailItem label="Judul" value={data.judul} fullWidth />
             <DetailItem label="Deskripsi" value={data.deskripsi} fullWidth />
             <DetailItem label="Layanan Tujuan" value={data.jenis_pelayanan_detail?.nama_standar} />
             <DetailItem label="Tanggal Masuk" value={formatDate(data.created_at)} />
          </AccordionSection>
          <AccordionSection title="Dokumen" icon={<FileInput />}>
            <div className="col-span-1 md:col-span-2 flex flex-col items-center gap-6">{renderFileContent()}</div>
          </AccordionSection>
        </div>
        <div className="flex flex-col-reverse sm:flex-row justify-between gap-4 pt-8 border-t border-gray-100">
          <Button onClick={() => router.back()} className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-3 rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-800 hover:shadow-xl transition-all duration-300 flex items-center gap-2 font-semibold h-12">
            <ArrowLeft className="w-5 h-5" /> Kembali
          </Button>
          {isPending && (
            <div className="flex gap-3 w-full sm:w-auto">
                <Button onClick={() => handleValidasi("Ditolak")} disabled={isProcessing} className="flex-1 sm:flex-none bg-red-100 hover:bg-red-200 text-red-700 px-6 h-12 rounded-xl font-bold flex items-center gap-2">
                    <X className="w-5 h-5" /> Tolak
                </Button>
                <Button onClick={() => handleValidasi("Disetujui")} disabled={isProcessing} className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700 text-white px-8 h-12 rounded-xl shadow-lg hover:-translate-y-0.5 transition-all font-bold flex items-center gap-2">
                    <Check className="w-5 h-5" /> Setujui
                </Button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}