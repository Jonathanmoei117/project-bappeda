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
  CheckCircle, Clock, ArrowLeft, ChevronDown, FileText,
  Download, House, FileInput, XCircle, Check, X,
  Building2, // Icon untuk Instansi
} from "lucide-react";
import { CardHeader, CardTitle, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import {
  Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink,
  BreadcrumbSeparator, BreadcrumbPage,
} from "@/app/ui/breadcrumb";
import { AlertQuestion, AlertNotification } from "@/app/ui/Alert";
import { FormPemohon } from "@/types/layanan";

// --- KOMPONEN UI HELPER ---
const DetailItem = ({ label, value, number, fullWidth = false }: { label: string; value: string | number | undefined | null; number?: number; fullWidth?: boolean; }) => (
  // Jika fullWidth true, elemen akan melebar (col-span-2) pada layar medium ke atas
  <div className={`border border-gray-200 rounded-lg bg-gray-50 p-4 ${fullWidth ? "md:col-span-2" : ""}`}>
    <label className="block text-sm font-medium text-gray-500 mb-1">{number ? `${number}. ` : ""}{label}</label>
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
      if (!userInfoCookie) { 
        toast.error("Sesi tidak ditemukan."); 
        setIsLoading(false); 
        return; 
      }
      try {
        const response = await axios.get<FormPemohon>(`${apiUrl}/form-pemohon/${id}`, { withCredentials: true });
        setData(response.data); 
      } catch (error) { 
        console.error(error);
        toast.error("Gagal mengambil data."); 
      } finally { 
        setIsLoading(false); 
      }
    };
    fetchData();
    return () => clearTimeout(timer);
  }, [id, apiUrl]);

  const handleValidasi = async (statusBaru: "Disetujui" | "Ditolak") => {
    const isApprove = statusBaru === "Disetujui";
    const result = await AlertQuestion(isApprove ? "Setujui Permohonan?" : "Tolak Permohonan?", `Yakin ingin mengubah status menjadi ${statusBaru}?`, "question", isApprove ? "Ya, Setujui" : "Ya, Tolak", "Batal");
    if (!result.isConfirmed) return;
    setIsProcessing(true);
    try {
        await axios.put(`${apiUrl}/form-pemohon/${id}`, { status_validasi: statusBaru }, { withCredentials: true });
        AlertNotification("Berhasil!", `Permohonan berhasil ${isApprove ? "Disetujui" : "Ditolak"}.`, "success", 2000);
        setTimeout(() => { router.push("/opd/dashboard/layanan-masyarakat"); }, 2000);
    } catch (error) { 
        console.error(error);
        AlertNotification("Gagal", "Terjadi kesalahan saat mengupdate status.", "error");
        setIsProcessing(false); 
    }
  };

  const renderFileContent = () => {
    // Ubah .dokumen menjadi .dokumen_path
    if (!data?.dokumen_path) return <p className="italic text-gray-500 text-center mt-4">Tidak ada dokumen lampiran.</p>;
    
    // Ubah .dokumen menjadi .dokumen_path
    const fileUrl = `${apiUrl}/file/${data.dokumen_path}`;
    
    // Ubah .dokumen menjadi .dokumen_path
    const fileName = data.dokumen_path.toLowerCase();
    
    const isPdf = fileName.endsWith(".pdf");
    const isImage = /\.(jpe?g|png|gif|webp)$/i.test(fileName);

    if (isImage) {
      return (
        <div className="flex justify-center w-full mt-4">
          <div className="relative w-full h-[60vh]">
            <Image src={fileUrl} alt="Dokumen" fill className="object-contain rounded-lg border bg-gray-50" unoptimized />
          </div>
        </div>
      );
    }
    if (isPdf) {
      return (
        <div className="flex justify-center w-full mt-4">
          <object data={fileUrl} type="application/pdf" className="w-full h-[80vh] rounded-lg border bg-gray-50">
            <div className="flex flex-col items-center justify-center h-full space-y-3">
               <p>Browser tidak mendukung preview PDF.</p>
               <a href={fileUrl} target="_blank" className="text-blue-600 font-bold underline">Buka PDF di Tab Baru</a>
            </div>
          </object>
        </div>
      );
    }
    return (
      <div className="flex justify-center mt-6">
        <a href={fileUrl} target="_blank" className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 flex items-center gap-2">
          <Download className="w-5 h-5" /> Download Dokumen
        </a>
      </div>
    );
  };

  if (isLoading || !minTimeElapsed || !data) return (
    <div className="flex flex-col items-center justify-center h-screen text-white space-y-4">
      <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-blue-400 text-lg font-medium">Memuat data...</p>
    </div>
  );
  
  const isPending = ["Menunggu", "Menunggu Validasi", "Baru"].includes(data.status_validasi) || !data.status_validasi;

  return (
    <div className="p-2 min-h-screen w-full">
      <Toaster position="top-center" />
      
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem><BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200"><House className="w-5 h-5" /> Dashboard</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem><Link href="/opd/dashboard/layanan-masyarakat" className="flex items-center gap-2 font-normal text-lg text-gray-500 hover:text-black transition-colors duration-200">Layanan Masyarakat</Link></BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem><BreadcrumbPage className="text-lg text-gray-900 font-semibold">Detail Layanan Masyarakat</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <motion.div className="p-4 lg:p-10 w-full mx-auto space-y-8 bg-white rounded-3xl shadow-sm border border-gray-100" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}>
        
        {/* HEADER: Judul & Jenis Layanan */}
        <div className="text-center pb-6 border-b border-gray-100">
          <h1 className="text-3xl md:text-4xl font-bold text-[#004e5d] capitalize">{data.judul}</h1>
          <p className="text-lg text-gray-500 mt-2">Jenis Layanan: <span className="font-semibold text-[#004e5d]">{data.jenis_pelayanan_detail?.nama_standar || "Umum"}</span></p>
        </div>

        {/* STATUS & TANGGAL (Pusat) */}
        <div className="flex flex-col items-center justify-center gap-4">
           {/* Status Badge */}
           <div className={`px-10 py-6 rounded-2xl flex flex-col items-center justify-center gap-2 text-center shadow-lg w-full md:w-1/2 ${getStatusColor(data.status_validasi)}`}>
              {data.status_validasi === "Disetujui" ? <CheckCircle className="w-12 h-12" /> : data.status_validasi === "Ditolak" ? <XCircle className="w-12 h-12" /> : <Clock className="w-12 h-12" />}
              <h3 className="font-bold text-2xl uppercase tracking-wide">{data.status_validasi || "Menunggu Validasi"}</h3>
            </div>
            
            {/* Tanggal Dibuat */}
            <div className="bg-gray-50 px-5 py-3 rounded-xl border border-gray-200 w-fit flex items-center gap-3 shadow-sm">
                <span className="text-sm text-gray-500 font-medium">Tanggal Dibuat:</span>
                <span className="font-bold text-gray-800">{formatDate(data.created_at)}</span>
            </div>
        </div>

        <div className="space-y-6">
          {/* STRUKTUR 1: Atribut 1-6 */}
          <AccordionSection title="Informasi & Tujuan" icon={<Building2 />} defaultOpen>
            <DetailItem number={1} label="Instansi Tujuan" value={data.opd?.nama_opd} />
            <DetailItem number={2} label="Jenis Layanan" value={data.jenis_pelayanan_detail?.nama_standar} />
            <DetailItem number={3} label="Nama Lengkap" value={data.nama_lengkap} />
            <DetailItem number={4} label="Nomor WhatsApp" value={data.nomor_hp} />
            <DetailItem number={5} label="Email Aktif" value={data.email} />
            <DetailItem number={6} label="Alamat Lengkap" value={data.alamat} />
          </AccordionSection>

          {/* STRUKTUR 2: Atribut 7-8 */}
          <AccordionSection title="Detail Permohonan" icon={<FileText />} defaultOpen>
             <DetailItem number={7} label="Judul Permohonan" value={data.judul} />
             <DetailItem number={8} label="Deskripsi Lengkap" value={data.deskripsi} />
          </AccordionSection>

          {/* LAMPIRAN */}
          <AccordionSection title="Lampiran Dokumen" icon={<FileInput />}>
            <div className="col-span-1 md:col-span-2 flex flex-col items-center gap-6">{renderFileContent()}</div>
          </AccordionSection>
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-between gap-4 pt-8 border-t border-gray-100">
          <Button onClick={() => router.back()} className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-3 rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-800 transition-all duration-300 flex items-center gap-2 font-semibold h-12">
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