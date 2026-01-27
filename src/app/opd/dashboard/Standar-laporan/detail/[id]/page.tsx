"use client";
import React, { useState, useEffect, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Toaster } from "react-hot-toast";
import { CheckCircle, Clock, ArrowLeft, ChevronDown, FileText, Users, ShieldCheck, BarChart2, House, XCircle, Eye, FileSpreadsheet, Image as ImageIcon, File as FileIcon, Download, X } from "lucide-react";
import { JenisPelayanan } from "@/types/layanan";
import { CardHeader, CardTitle, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";

// =======================================================
// --- TIPE DATA ---
// =======================================================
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

const getFileIconByName = (filename: string) => {
  const lowerName = filename.toLowerCase();
  if (lowerName.endsWith(".xls") || lowerName.endsWith(".xlsx")) {
    return <div className="p-2 rounded-lg flex-shrink-0 bg-emerald-100 text-emerald-600"><FileSpreadsheet className="w-5 h-5" /></div>;
  }
  if (lowerName.endsWith(".doc") || lowerName.endsWith(".docx")) {
    return <div className="p-2 rounded-lg flex-shrink-0 bg-blue-100 text-blue-600"><FileText className="w-5 h-5" /></div>;
  }
  if (lowerName.endsWith(".pdf")) {
    return <div className="p-2 rounded-lg flex-shrink-0 bg-red-100 text-red-600"><FileText className="w-5 h-5" /></div>;
  }
  if (lowerName.match(/\.(jpg|jpeg|png|webp)$/)) {
    return <div className="p-2 rounded-lg flex-shrink-0 bg-purple-100 text-purple-600"><ImageIcon className="w-5 h-5" /></div>;
  }
  return <div className="p-2 rounded-lg flex-shrink-0 bg-gray-100 text-gray-500"><FileIcon className="w-5 h-5" /></div>;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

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
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  
  // State untuk Preview File (Dibersihkan: Hapus type 'office')
  const [previewFile, setPreviewFile] = useState<{ url: string; type: 'image' | 'pdf'; name: string } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), 600);
    const fetchData = async () => {
      try {
        const response = await axios.get<{ data: JenisPelayanan }>(
          `${apiUrl}/standar-pelayanan/${id}`,
          { withCredentials: true }
        );
        
        const detail: LaporanData = {
          ...response.data.data,
          validator_nama: response.data.data.validator_pemda?.nama || null,
        };
        
        setData(detail);
      } catch (error) {
        console.error("Gagal mengambil detail:", error);
      }
    };
    if (id) {
      fetchData();
    }
    return () => clearTimeout(timer);
  }, [id]);

  // Handler Preview (Dibersihkan: Hanya Image dan PDF)
  const handlePreview = (fileUrl: string, fileName: string) => {
    const lowerName = fileName.toLowerCase();
    
    // 1. Gambar
    if (lowerName.match(/\.(jpg|jpeg|png|webp)$/)) {
      setPreviewFile({ url: fileUrl, type: 'image', name: fileName });
    } 
    // 2. PDF
    else if (lowerName.endsWith(".pdf")) {
      setPreviewFile({ url: fileUrl, type: 'pdf', name: fileName });
    } 
    // Format lain (jika lolos ke sini) buka di tab baru
    else {
      window.open(fileUrl, "_blank");
    }
  };

  const renderFileContent = () => {
    if (!data?.sistem_mekanisme_prosedur_path || data.sistem_mekanisme_prosedur_path.trim() === "") {
      return (
        <div className="col-span-1 md:col-span-2 w-full p-6 text-center border-2 border-dashed border-gray-200 rounded-xl bg-gray-50">
          <p className="italic text-gray-500">Tidak ada file lampiran yang diunggah.</p>
        </div>
      );
    }

    const files = data.sistem_mekanisme_prosedur_path.split(',').filter(f => f.trim() !== "");

    return (
      <div className="col-span-1 md:col-span-2 w-full flex flex-col gap-6">
        
        {/* LIST FILE */}
        <div className="flex flex-col gap-3">
          {files.map((filename, index) => {
            const cleanName = filename.trim();
            const fileUrl = cleanName.startsWith("http") ? cleanName : `${apiUrl}/file/${cleanName}`;
            
            // Cek Tipe File: Excel DAN Docx masuk kategori Download Only
            const isDownloadOnly = cleanName.match(/\.(xls|xlsx|doc|docx)$/i);
            
            return (
              <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center space-x-3 overflow-hidden">
                  {getFileIconByName(cleanName)}
                  <div className="min-w-0 flex-1">
                    {/* [UPDATE] Ganti 'truncate' dengan 'break-all' agar teks turun ke bawah */}
                    <p className="text-sm font-semibold text-gray-900 break-all" title={cleanName}>
                      {cleanName}
                    </p>
                    <p className="text-xs text-gray-500">
                      {isDownloadOnly ? "Klik tombol unduh untuk menyimpan" : "Klik tombol lihat untuk preview"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0 ml-3">
                  {isDownloadOnly ? (
                    // Tombol Unduh (Excel & Word)
                    <button 
                      type="button" 
                      onClick={() => window.open(fileUrl, "_blank")} 
                      className="p-1.5 text-green-600 bg-green-50 rounded-md hover:bg-green-100 transition-colors" 
                      title="Unduh File"
                    > 
                      <Download className="w-4 h-4" /> 
                    </button>
                  ) : (
                    // Tombol Lihat (Preview: PDF & Gambar)
                    <button 
                      type="button" 
                      onClick={() => handlePreview(fileUrl, cleanName)} 
                      className={`p-1.5 rounded-md transition-colors ${previewFile?.name === cleanName ? "bg-blue-600 text-white" : "text-blue-600 bg-blue-50 hover:bg-blue-100"}`}
                      title="Lihat File"
                    > 
                      <Eye className="w-4 h-4" /> 
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* AREA PREVIEW */}
        <AnimatePresence>
          {previewFile && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }} 
              animate={{ opacity: 1, height: "auto" }} 
              exit={{ opacity: 0, height: 0 }}
              className="relative w-full border rounded-xl overflow-hidden bg-gray-100 shadow-inner"
            >
              <div className="flex justify-between items-center p-3 bg-gray-200 border-b border-gray-300">
                <span className="text-sm font-semibold text-gray-700 truncate px-2">Preview: {previewFile.name}</span>
                <button onClick={() => setPreviewFile(null)} className="p-1 hover:bg-gray-300 rounded-full text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 flex justify-center bg-gray-50 min-h-[400px]">
                {previewFile.type === 'image' && (
                  <div className="relative w-full h-[600px]">
                    <Image 
                      src={previewFile.url} 
                      alt="Preview" 
                      fill 
                      className="object-contain rounded shadow-sm" 
                      unoptimized 
                    />
                  </div>
                )}
                
                {previewFile.type === 'pdf' && (
                  <iframe src={previewFile.url} className="w-full h-[600px] rounded border border-gray-200 shadow-sm" />
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    );
  };

  if (!data || !minTimeElapsed) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-white space-y-4">
        <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-blue-400 text-lg font-medium">Memuat data...</p>
      </div>
    );
  }

  return (
    <div className="p-2 min-h-screen w-full">
      <Toaster position="top-center" />
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black">
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <Link href="/opd/dashboard/Standar-laporan" className="flex items-center gap-2 text-lg text-gray-500 hover:text-black">
                Laporan
              </Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Detail Standar Laporan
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
            {data.nama_standar}
          </h1>
          <p className="text-lg text-gray-500">Standar Laporan Organisasi Perangkat Daerah</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <div className={`p-6 rounded-2xl flex flex-col items-center justify-center gap-3 text-center shadow-lg ${getStatusColor(data.status_validasi)}`}>
              {data.status_validasi === "Disetujui" ? (
                <CheckCircle className="w-10 h-10" />
              ) : data.status_validasi === "Ditolak" ? (
                <XCircle className="w-10 h-10" />
              ) : (
                <Clock className="w-10 h-10" />
              )}
              <div>
                <p className="text-xs uppercase tracking-widest opacity-90 mb-1">Status Validasi</p>
                <h3 className="font-bold text-xl">{data.status_validasi || "Menunggu Validasi"}</h3>
              </div>
            </div>
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
              <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                <span className="text-sm text-gray-500">Tanggal Dibuat</span>
                <span className="font-medium text-gray-800">{formatDate(data.created_at)}</span>
              </div>
              {data.tanggal_validasi && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Tanggal Validasi</span>
                  <span className="font-medium text-gray-800">{formatDate(data.tanggal_validasi)}</span>
                </div>
              )}
            </div>
          </div>
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-600 mb-3 uppercase tracking-wider">
              <FileText className="w-4 h-4" />
              Catatan / Keterangan Pemda
            </label>
            <div className="bg-gray-50 rounded-xl p-5 min-h-[120px] text-gray-700 whitespace-pre-line leading-relaxed">
              {data.keterangan_validasi || <span className="italic text-gray-400">Tidak ada catatan dari validator.</span>}
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <AccordionSection title="Dasar & Persyaratan" icon={<FileText />} defaultOpen>
            <DetailItem number={1} label="Nama Standar" value={data.nama_standar} />
            <DetailItem number={2} label="Dasar Hukum" value={data.dasar_hukum} />
            <DetailItem number={3} label="Persyaratan" value={data.persyaratan} />
            <DetailItem number={4} label="Produk Pelayanan" value={data.produk_pelayanan} />
            <DetailItem number={5} label="Waktu Pelayanan" value={data.waktu_pelayanan} />
            <DetailItem number={6} label="Biaya / Tarif" value={(() => {
                const tarif = data.biaya_tarif;
                if (!tarif) return "Rp 0 (Gratis)";
                const numericValue = Number(tarif.toString().replace(/[^0-9]/g, ""));
                if (numericValue === 0 && /[a-zA-Z]/.test(tarif) && !tarif.toLowerCase().includes("gratis") && !tarif.toLowerCase().includes("rp")) {
                    return tarif;
                }
                return numericValue === 0 ? "Rp 0 (Gratis)" : `Rp ${new Intl.NumberFormat("id-ID").format(numericValue)}`;
              })()}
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
          <AccordionSection title="Lampiran & File Prosedur" icon={<BarChart2 />}>
            {/* RENDER LIST FILE */}
            {renderFileContent()}
          </AccordionSection>
        </div>
        <div className="flex justify-end pt-8 border-t border-gray-100">
          <Button onClick={() => router.back()} className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-3 rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-800 transition-all flex items-center gap-2 font-semibold h-12">
            <ArrowLeft className="w-5 h-5" /> Kembali
          </Button>
        </div>
      </motion.div>
    </div>
  );
}