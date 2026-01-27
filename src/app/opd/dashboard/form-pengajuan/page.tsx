"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { id } from "date-fns/locale";
import { Input } from "@/app/ui/input";

// Icons
import { ArrowLeft, ArrowRight, Send, UploadCloud, FileText, Image as ImageIcon, X, House, Calendar as CalendarIcon, Check, ChevronUp, Search, Eye, ChevronDown,
} from "lucide-react";

// --- IMPORTS UI ---
import { Button } from "@/app/ui/button";
import { Calendar } from "@/app/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger,} from "@/app/ui/popover";
import { Card, CardHeader, CardTitle, CardDescription, CardContent,} from "@/app/ui/card";
import { JenisPelayanan } from "@/types/layanan";
import { AlertNotification, AlertQuestion } from "@/app/ui/Alert";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage,} from "@/app/ui/breadcrumb";

// --- Custom Type ---
interface ApiError {
  response?: {
    data?: {
      error?: string;
      message?: string;
    };
  };
  message?: string;
}

interface ChildProps {
  id?: string;
  className?: string;
  ref?: React.Ref<HTMLElement>;
  [key: string]: unknown; 
}

const FormField = ({
  label,
  name,
  error,
  children,
  inputRef,
}: {
  label: React.ReactNode; // Ubah tipe jadi ReactNode agar bisa terima Span
  name: string;
  error?: boolean;
  children: React.ReactElement<ChildProps>;
  inputRef?: (el: HTMLElement | null) => void;
}) => (
  <div className="space-y-2">
    <label htmlFor={name} className={`text-sm font-semibold ${error ? "text-red-600" : "text-[#24364B]"}`}>
      {label}
    </label>
    
    {React.cloneElement(children, {
      id: name,
      ref: inputRef,
      className: cn(
        children.props.className,
        error ? "border-red-500 ring-1 ring-red-500 bg-red-50" : ""
      ),
    })}
    
    {error && <p className="text-xs text-red-500 mt-1">Kolom ini wajib diisi.</p>}
  </div>
);

const inputStyle =
  "w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#67A1CA] focus:border-[#67A1CA] block p-3 transition-all duration-200 outline-none";

type FormPengajuanData = {
  tipe_layanan: "Internal" | "Eksternal" | "";
  id_jenis_pelayanan: number;
  id_opd_tujuan: number;
  judul_pengajuan: string;
  deskripsi_singkat: string;
  nama_pemohon_lengkap: string;
  instansi_pemohon: string;
  periode_mulai: string;
  periode_selesai: string;
};

interface UserCookie {
  id: number;
  id_opd: number;
  nama: string;
  opd: { nama_opd: string };
}

export default function FormPengajuanLayanan() {
  const [form, setForm] = useState<FormPengajuanData>({
    tipe_layanan: "",
    id_jenis_pelayanan: 0,
    id_opd_tujuan: 0,
    judul_pengajuan: "",
    deskripsi_singkat: "",
    periode_mulai: "",
    periode_selesai: "",
    nama_pemohon_lengkap: "",
    instansi_pemohon: "",
  });

  const [fileBerkas, setFileBerkas] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [layananList, setLayananList] = useState<JenisPelayanan[]>([]);
  const [idUserOPD, setIdUserOPD] = useState<number | null>(null);
  const [isLoadingLayanan, setIsLoadingLayanan] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const inputRefs = useRef<Record<string, HTMLElement | null>>({});
  const [openTipe, setOpenTipe] = useState(false);

  const fieldToStepMap: Record<string, number> = {
    tipe_layanan: 1,
    id_opd_tujuan: 1,
    id_jenis_pelayanan: 1,
    periode_mulai: 1,
    periode_selesai: 1,
    instansi_pemohon: 1,
    nama_pemohon_lengkap: 1,
    judul_pengajuan: 2,
    deskripsi_singkat: 2,
  };

  const [isCalendarMulaiOpen, setIsCalendarMulaiOpen] = useState(false);
  const [isCalendarSelesaiOpen, setIsCalendarSelesaiOpen] = useState(false);
  const [openCombobox, setOpenCombobox] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [step, setStep] = useState(1);
  const totalSteps = 2;
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  const currentYear = new Date().getFullYear();

  const [userOPDId, setUserOPDId] = useState<number | null>(null);

  useEffect(() => {
    const userInfoCookie = Cookies.get("user_info");
    if (userInfoCookie) {
      try {
        const parsedData: UserCookie = JSON.parse(userInfoCookie);
        if (parsedData?.id) setIdUserOPD(parsedData.id);
        if (parsedData?.id_opd) setUserOPDId(parsedData.id_opd); 
      } catch (err) {
        console.error("Gagal parsing cookie user:", err);
      }
    }

    const fetchLayanan = async () => {
      setIsLoadingLayanan(true);
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
        const response = await axios.get<JenisPelayanan[]>(
          `${apiUrl}/layanan-pengajuan`, 
          { withCredentials: true } 
        );
        setLayananList(response.data);
      } catch (error) {
        console.error("Gagal mengambil data layanan antar OPD:", error);
      } finally {
        setIsLoadingLayanan(false);
      }
    };

    fetchLayanan();
  }, []);

  const groupedLayanan = useMemo(() => {
  const groups: Record<string, JenisPelayanan[]> = {};
  const filtered = layananList.filter((item) => {
    const matchesSearch = item.nama_standar.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.opd?.nama_opd.toLowerCase().includes(searchQuery.toLowerCase());    
    return matchesSearch;
  });
  
  filtered.forEach((item) => {
    const opdName = item.opd?.nama_opd || "Lainnya";
    if (!groups[opdName]) groups[opdName] = [];
    groups[opdName].push(item);
  });
  return groups;
}, [layananList, searchQuery]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: false }));
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateSelect = (field: "periode_mulai" | "periode_selesai", date: Date | undefined) => {
    if (date) {
      const formattedDate = format(date, "yyyy-MM-dd");
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: false }));
      setForm((prev) => ({ ...prev, [field]: formattedDate }));
      if (field === "periode_mulai") setIsCalendarMulaiOpen(false);
      if (field === "periode_selesai") setIsCalendarSelesaiOpen(false);
    }
  };

  const handleFileChange = (file: File | null) => {
    if (file) {
      const allowedExtensions = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];
      const fileExtension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
      if (!allowedExtensions.includes(fileExtension) || file.size > 10 * 1024 * 1024) {
        AlertNotification("File Tidak Valid", "Format tidak didukung atau ukuran > 10MB.", "error");
        return;
      }
      setFileBerkas(file);
    }
  };

  const handleRemoveFile = () => {
    setFileBerkas(null);
    const fileInput = document.getElementById("fileInput") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); setDragActive(true); };
  const handleDragLeave = () => setDragActive(false);
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); setDragActive(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) handleFileChange(droppedFile);
  };

  const handlePreviewFile = () => {
      if (fileBerkas) {
        const fileUrl = URL.createObjectURL(fileBerkas);
        window.open(fileUrl, '_blank');
      }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (step === 1) {
      setStep(2);
      return;
    }

    const requiredFields: (keyof FormPengajuanData)[] = [
      "tipe_layanan", "periode_mulai", "periode_selesai", 
      "nama_pemohon_lengkap", "instansi_pemohon",
      "judul_pengajuan", "deskripsi_singkat"
    ];

    const newErrors: Record<string, boolean> = {};
    let firstErrorKey = "";

    requiredFields.forEach((key) => {
      if (!form[key] || String(form[key]).trim() === "") {
        newErrors[key] = true;
        if (!firstErrorKey) firstErrorKey = key;
      }
    });

    if (form.tipe_layanan === "Eksternal" && !form.id_jenis_pelayanan) {
      newErrors["id_jenis_pelayanan"] = true;
      if (!firstErrorKey) firstErrorKey = "id_jenis_pelayanan";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors); 
      const targetStep = fieldToStepMap[firstErrorKey] || 1;
      
      if (step !== targetStep) {
        setStep(targetStep);
      }

      AlertNotification("Data Belum Lengkap", "Mohon lengkapi kolom wajib berwarna merah.", "warning", 2000, false);
      
      setTimeout(() => {
        const element = inputRefs.current[firstErrorKey] || inputRefs.current["id_jenis_pelayanan"];
        if (element) {
          element.focus();
          element.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 300);
      return;
    }

    setIsSubmitting(true);
    const result = await AlertQuestion("Konfirmasi", "Kirim pengajuan ini?", "question", "Ya", "Batal");
    
    if (!result.isConfirmed) { 
      setIsSubmitting(false); 
      return; 
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
    const formDataSubmit = new FormData();

    formDataSubmit.append("tipe_layanan", form.tipe_layanan);
    formDataSubmit.append("id_jenis_pelayanan", String(form.id_jenis_pelayanan));
    formDataSubmit.append("id_opd", String(form.id_opd_tujuan));
    if (idUserOPD) formDataSubmit.append("id_user_opd", String(idUserOPD));
    formDataSubmit.append("nama_pemohon_lengkap", form.nama_pemohon_lengkap);
    formDataSubmit.append("instansi_pemohon", form.instansi_pemohon);
    formDataSubmit.append("judul_pengajuan", form.judul_pengajuan);
    formDataSubmit.append("deskripsi_singkat", form.deskripsi_singkat);
    formDataSubmit.append("periode_mulai", form.periode_mulai);
    formDataSubmit.append("periode_selesai", form.periode_selesai);
    formDataSubmit.append("is_agreed", "true");
    if (fileBerkas) formDataSubmit.append("dokumen_pengajuan", fileBerkas);

    try {
      await axios.post(`${apiUrl}/pengajuan`, formDataSubmit, { withCredentials: true });
      AlertNotification("Berhasil!", "Pengajuan terkirim.", "success", 750, false); 
      
      setForm({ 
        tipe_layanan: "", id_jenis_pelayanan: 0, id_opd_tujuan: 0, judul_pengajuan: "", 
        deskripsi_singkat: "", periode_mulai: "", periode_selesai: "", 
        nama_pemohon_lengkap: "", instansi_pemohon: "" 
      });
      setFileBerkas(null); 
      setStep(1);
      setErrors({});
    } catch (err) {
      const error = err as ApiError;
      
      // [PERBAIKAN] Tangkap Pesan Error dari Backend
      let msg = error.response?.data?.error || "Terjadi kesalahan.";
      
      // Jika error karena teks kepanjangan (SQLSTATE 22001)
      if (msg.includes("value too long")) {
        msg = "Teks terlalu panjang! Judul, Nama, atau Instansi maksimal 255 karakter.";
      }

      AlertNotification("Gagal", msg, "error", 4000, false);
    } finally { 
      setIsSubmitting(false); 
    }
  };

  return (
    <div className="px-4 py-1 w-full">
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black">
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem><BreadcrumbPage className="text-lg text-gray-900 font-semibold">Buat Pengajuan</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Card className="bg-white border shadow-md">
          <CardHeader className="border-b p-6">
            <CardTitle className="text-2xl font-bold text-[#24364B]">Buat Pengajuan Layanan</CardTitle>
            <CardDescription>Ajukan permohonan data atau layanan ke OPD terkait.</CardDescription>
          </CardHeader>

          <CardContent className="p-6 md:p-8">
            <div className="mb-8">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-blue-600">Langkah {step} dari {totalSteps}</span>
                <span className="text-sm text-gray-500">{step === 1 ? "Identitas & Waktu" : "Detail & Berkas"}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${(step / totalSteps) * 100}%` }}></div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                  {/* ================= STEP 1: IDENTITAS & TUJUAN ================= */}
                  {step === 1 && (
                    <div className="bg-white p-6 rounded-lg border space-y-5">
                      <h3 className="text-xl font-bold text-[#24364B] border-b pb-4">Identitas & Tujuan Layanan</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                        {/* 1. Tipe Layanan */}
                        <div className="flex flex-col space-y-2">
                          <label className={`text-sm font-semibold ${errors.tipe_layanan ? "text-red-600" : "text-[#24364B]"}`}>
                            1. Tipe Layanan <span className="text-red-500">*</span>
                          </label>
                          <Popover open={openTipe} onOpenChange={setOpenTipe}>
                            <PopoverTrigger asChild>
                              <Button 
                                variant="outline" 
                                className={cn(
                                  "w-full sm:w-[180px] justify-between text-left font-normal bg-gray-50 border-gray-300 h-[46px]", 
                                  errors.tipe_layanan && !form.tipe_layanan && "border-red-500 ring-1 ring-red-500 bg-red-50"
                                )}
                              >
                                <span className={cn("truncate", form.tipe_layanan ? "text-gray-900" : "text-gray-400")}>
                                  {form.tipe_layanan ? form.tipe_layanan : "Pilih Tipe Layanan"}
                                </span>
                                <ChevronDown className={cn("h-5 w-5 text-gray-400 transition-transform ml-2", openTipe ? "rotate-180" : "rotate-0")} />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] min-w-[180px] p-1" align="start">
                              <div className="flex flex-col gap-1">
                                {["Internal", "Eksternal"].map((tipe) => (
                                  <button 
                                    key={tipe} 
                                    type="button" 
                                    onClick={() => { 
                                      const isSelected = form.tipe_layanan === tipe;
                                      
                                      setForm(prev => ({ 
                                        ...prev, 
                                        tipe_layanan: isSelected ? "" : (tipe as "Internal" | "Eksternal"), 
                                        id_opd_tujuan: isSelected ? 0 : (tipe === "Internal" ? (userOPDId || 0) : 0),
                                        id_jenis_pelayanan: isSelected || tipe === "Internal" ? 0 : prev.id_jenis_pelayanan 
                                      })); 
                                      
                                      setErrors(prev => ({ ...prev, tipe_layanan: false })); 
                                      setOpenTipe(false); 
                                    }}
                                    className={cn(
                                      "flex items-center px-3 py-2.5 text-sm rounded-md text-left font-medium transition-colors", 
                                      form.tipe_layanan === tipe ? "bg-blue-50 text-blue-700" : "text-gray-700 hover:bg-gray-100"
                                    )}
                                  >
                                    {tipe}
                                    {form.tipe_layanan === tipe && <Check className="ml-auto w-4 h-4" />}
                                  </button> 
                                ))}
                              </div>
                            </PopoverContent>
                          </Popover>
                        </div>

                        {/* 2. Layanan OPD Tujuan */}
                        <div ref={(el) => { if (el) inputRefs.current["id_jenis_pelayanan"] = el; }}>
                          {form.tipe_layanan === "Eksternal" && (
                            <>
                              <label className={`text-sm font-semibold block mb-2 ${errors.id_jenis_pelayanan ? "text-red-600" : ""}`}>
                                2. Layanan OPD Tujuan <span className="text-red-500">*</span>
                              </label>
                              <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                                <PopoverTrigger asChild>
                                  <Button variant="outline" className={cn("w-full justify-between text-left font-normal bg-gray-50 border-gray-300 h-[46px]", (errors.id_jenis_pelayanan || errors.id_opd_tujuan) && "border-red-500 ring-1 ring-red-500 bg-red-50")}>
                                    <span className={cn("truncate", !form.id_jenis_pelayanan && "text-gray-400")}>
                                      {form.id_jenis_pelayanan 
                                        ? layananList.find(l => l.id_jenis_pelayanan === form.id_jenis_pelayanan)?.nama_standar 
                                        : "Pilih layanan..."}
                                    </span>
                                    <ChevronUp className={cn("h-5 w-5 text-gray-400 transition-transform", openCombobox ? "rotate-0" : "rotate-180")} />
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[400px] md:w-[600px] p-0" align="start">
                                  <div className="p-2 border-b">
                                    <div className="flex items-center px-2 py-1 bg-gray-50 rounded-md border">
                                      <Search className="h-4 w-4 text-gray-400 mr-2" />
                                      <Input placeholder="Cari layanan..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="border-none bg-transparent focus-visible:ring-0 shadow-none h-8" />
                                    </div>
                                  </div>
                                  <div className="max-h-[300px] overflow-y-auto p-1">
                                    {Object.entries(groupedLayanan).map(([opd, items]) => (
                                      <div key={opd}>
                                        <div className="px-2 py-1 text-xs font-bold bg-gray-100 text-gray-600 uppercase tracking-wider">{opd}</div>
                                        {items.map(l => (
                                          <div 
                                            key={l.id_jenis_pelayanan} 
                                            onClick={() => { 
                                              const isSelected = form.id_jenis_pelayanan === l.id_jenis_pelayanan;
                                              setForm(p => ({ 
                                                ...p, 
                                                id_jenis_pelayanan: isSelected ? 0 : l.id_jenis_pelayanan, 
                                                id_opd_tujuan: isSelected ? 0 : l.id_opd 
                                              })); 
                                              setErrors(prev => ({...prev, id_jenis_pelayanan: false, id_opd_tujuan: false})); 
                                              setOpenCombobox(false); 
                                            }} 
                                            className={cn(
                                              "p-2 text-sm hover:bg-blue-50 cursor-pointer flex justify-between whitespace-normal items-start gap-2", 
                                              form.id_jenis_pelayanan === l.id_jenis_pelayanan && "bg-blue-50 text-blue-900 font-medium"
                                            )}
                                          >
                                            <span className="leading-snug">{l.nama_standar}</span>
                                            {form.id_jenis_pelayanan === l.id_jenis_pelayanan && <Check className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />}
                                          </div>
                                        ))}
                                      </div>
                                    ))}
                                  </div>
                                </PopoverContent>
                              </Popover>
                              {errors.id_jenis_pelayanan && <p className="text-[11px] text-red-500 font-medium mt-1">Harap pilih layanan.</p>}
                            </>
                          )}
                        </div>

                        {/* 3. Tanggal Mulai */}
                        <div ref={(el) => { if (el) inputRefs.current["periode_mulai"] = el; }}>
                          <label className={`text-sm font-semibold block mb-2 ${errors.periode_mulai ? "text-red-600" : ""}`}>
                            {form.tipe_layanan === "Eksternal" ? "3." : "2."} Tanggal Mulai <span className="text-red-500">*</span>
                          </label>
                          <Popover open={isCalendarMulaiOpen} onOpenChange={setIsCalendarMulaiOpen}>
                            <PopoverTrigger asChild>
                              <Button variant="outline" className={cn("w-full sm:w-[240px] justify-between text-left font-normal bg-gray-50 border-gray-300 h-[46px]", errors.periode_mulai && "border-red-500 bg-red-50 ring-1 ring-red-500")}>
                                <div className="flex items-center">
                                  <CalendarIcon className="mr-2 h-4 w-4" /> 
                                  <span className={!form.periode_mulai ? "text-gray-400" : "text-gray-900"}>
                                    {form.periode_mulai ? format(new Date(form.periode_mulai), "dd/MM/yyyy") : "Pilih tanggal"}
                                  </span>
                                </div>
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={form.periode_mulai ? new Date(form.periode_mulai) : undefined} onSelect={(date) => handleDateSelect("periode_mulai", date)} locale={id} captionLayout="dropdown" fromYear={2000} toYear={currentYear + 5}/></PopoverContent>
                          </Popover>
                        </div>

                        {/* 4. Tanggal Selesai */}
                        <div ref={(el) => { if (el) inputRefs.current["periode_selesai"] = el; }}>
                          <label className={`text-sm font-semibold block mb-2 ${errors.periode_selesai ? "text-red-600" : ""}`}>
                            {form.tipe_layanan === "Eksternal" ? "4." : "3."} Tanggal Selesai <span className="text-red-500">*</span>
                          </label>
                          <Popover open={isCalendarSelesaiOpen} onOpenChange={setIsCalendarSelesaiOpen}>
                            <PopoverTrigger asChild>
                              <Button variant="outline" className={cn("w-full sm:w-[240px] justify-between text-left font-normal bg-gray-50 border-gray-300 h-[46px]", errors.periode_selesai && "border-red-500 bg-red-50 ring-1 ring-red-500")}>
                                <div className="flex items-center">
                                  <CalendarIcon className="mr-2 h-4 w-4" /> 
                                  <span className={!form.periode_selesai ? "text-gray-400" : "text-gray-900"}>
                                    {form.periode_selesai ? format(new Date(form.periode_selesai), "dd/MM/yyyy") : "Pilih tanggal"}
                                  </span>
                                </div>
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={form.periode_selesai ? new Date(form.periode_selesai) : undefined} onSelect={(date) => handleDateSelect("periode_selesai", date)} locale={id} captionLayout="dropdown" fromYear={2000} toYear={currentYear + 5}/></PopoverContent>
                          </Popover>
                        </div>

                        {/* 5. Instansi Pemohon */}
                        <div>
                          <FormField 
                            label={<>{form.tipe_layanan === "Eksternal" ? "5." : "4."} Instansi / OPD Pemohon <span className="text-red-500">*</span></>}
                            name="instansi_pemohon" 
                            error={errors.instansi_pemohon} 
                            inputRef={(el) => { inputRefs.current["instansi_pemohon"] = el; }}
                          >
                            <input 
                              type="text" 
                              name="instansi_pemohon" 
                              placeholder="Instansi Asal" 
                              value={form.instansi_pemohon} 
                              onChange={handleInputChange} 
                              className={inputStyle} 
                              maxLength={255} // [PENTING] Batasi input agar tidak error di backend
                            />
                          </FormField>
                          <p className="text-[11px] text-gray-500 mt-1.5 ml-1">Contoh: Dinas Komunikasi dan Informatika.</p>
                        </div>

                        {/* 6. Nama Lengkap Pemohon */}
                        <div>
                          <FormField 
                            label={<>{form.tipe_layanan === "Eksternal" ? "6." : "5."} Nama Lengkap Pemohon <span className="text-red-500">*</span></>}
                            name="nama_pemohon_lengkap" 
                            error={errors.nama_pemohon_lengkap} 
                            inputRef={(el) => { inputRefs.current["nama_pemohon_lengkap"] = el; }}
                          >
                            <input 
                              type="text" 
                              name="nama_pemohon_lengkap" 
                              placeholder="Nama Lengkap" 
                              value={form.nama_pemohon_lengkap} 
                              onChange={handleInputChange} 
                              className={inputStyle}
                              maxLength={255} // [PENTING] Batasi input
                            />
                          </FormField>
                          <p className="text-[11px] text-gray-500 mt-1.5 ml-1">Contoh: Budi Santoso, S.Kom.</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ================= STEP 2: DETAIL & BERKAS ================= */}
                  {step === 2 && (
                    <div className="bg-white p-6 rounded-lg border space-y-5">
                      <h3 className="text-xl font-bold text-[#24364B] border-b pb-4">Detail Pengajuan & Berkas</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                        {/* 7. Judul Kegiatan */}
                        <div>
                          <FormField 
                            label={<>{form.tipe_layanan === "Eksternal" ? "7." : "6."} Judul Kegiatan <span className="text-red-500">*</span></>}
                            name="judul_pengajuan" 
                            error={errors.judul_pengajuan} 
                            inputRef={(el) => { inputRefs.current["judul_pengajuan"] = el; }}
                          >
                            <input 
                              type="text" 
                              name="judul_pengajuan" 
                              placeholder="Masukkan Judul" 
                              value={form.judul_pengajuan} 
                              onChange={handleInputChange} 
                              className={inputStyle}
                              maxLength={255} // [PENTING] Batasi input
                            />
                          </FormField>
                          <p className="text-[11px] text-gray-500 mt-1.5 ml-1">Contoh: Permintaan Data Statistik 2024</p>
                        </div>

                        {/* 8. Deskripsi / Keperluan */}
                        <div>
                          <FormField 
                            label={<>{form.tipe_layanan === "Eksternal" ? "8." : "7."} Deskripsi / Keperluan <span className="text-red-500">*</span></>}
                            name="deskripsi_singkat" 
                            error={errors.deskripsi_singkat} 
                            inputRef={(el) => { inputRefs.current["deskripsi_singkat"] = el; }}
                          >
                            <textarea 
                              name="deskripsi_singkat" 
                              rows={4} 
                              placeholder="Jelaskan keperluan..." 
                              value={form.deskripsi_singkat} 
                              onChange={handleInputChange} 
                              className={cn(inputStyle, "resize-none h-32 overflow-y-auto")} 
                            />
                          </FormField>
                          <p className="text-[11px] text-gray-500 mt-1.5 ml-1">Contoh: Untuk keperluan penyusunan Laporan Kinerja (LKIP).</p>
                        </div>
                      </div>
                      
                      {/* Berkas Pendukung */}
                      <div className="mt-4 pt-4 border-t border-gray-100">
                        <h4 className="font-bold mb-3 text-[#24364B]">Berkas Pendukung (Opsional)</h4>
                        {!fileBerkas ? (
                          <div onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop} onClick={() => document.getElementById("fileInput")?.click()} className={cn("flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-all bg-gray-50 hover:bg-gray-100", dragActive ? "border-[#67A1CA] bg-blue-50" : "border-gray-300")} >
                            <UploadCloud className="w-8 h-8 text-gray-400" />
                            <p className="text-sm">Klik untuk upload atau drag & drop</p>
                            <input id="fileInput" type="file" className="hidden" onChange={e => handleFileChange(e.target.files?.[0] || null)} />
                          </div>
                        ) : (
                          <div className="flex items-center justify-between p-3 border rounded-lg bg-gray-50">
                            <div className="flex items-center space-x-3 w-full">
                              {/* Ikon: Tambah shrink-0 agar tidak gepeng */}
                              {fileBerkas.type.startsWith("image/") ? (
                                <ImageIcon className="text-blue-600 shrink-0" />
                              ) : (
                                <FileText className="text-blue-600 shrink-0" />
                              )}
                              
                              {/* [PERBAIKAN] Ganti truncate dengan break-all agar turun ke bawah */}
                              <span className="text-sm break-all text-gray-700 leading-tight">
                                {fileBerkas.name}
                              </span>
                            </div>

                            {/* Tombol Aksi: Tambah shrink-0 & ml-3 agar aman */}
                            <div className="flex gap-2 shrink-0 ml-3">
                              <Eye onClick={handlePreviewFile} className="w-5 cursor-pointer text-blue-600 hover:text-blue-800" />
                              <X onClick={handleRemoveFile} className="w-5 cursor-pointer text-red-500 hover:text-red-700" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="flex justify-between pt-6 border-t mt-6">
                <button 
                  type="button" 
                  onClick={prevStep} 
                  className={cn("group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg border border-gray-400 text-gray-800 bg-gradient-to-r from-gray-500 via-gray-300 to-white hover:from-gray-600 hover:via-gray-400 hover:to-gray-100 shadow-[0_0_20px_rgba(192,192,192,0.6)] hover:shadow-[0_0_35px_rgba(255,255,255,1)] hover:scale-[1.02]", step === 1 ? "opacity-0 invisible" : "opacity-100 visible")}
                >
                  <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                  Kembali
                </button>
                <button 
                  type="submit" 
                  disabled={isSubmitting || isLoadingLayanan} 
                  className={cn("group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg hover:scale-[1.02]", (isSubmitting || isLoadingLayanan) ? "bg-gray-300 cursor-not-allowed text-gray-500" : step === 2 ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.6)] hover:shadow-[0_0_35px_rgba(37,99,235,0.9)]" : "border border-blue-300 text-blue-900 bg-gradient-to-r from-white via-blue-300 to-blue-600 hover:from-blue-50 hover:via-blue-400 hover:to-blue-700 shadow-[0_0_15px_rgba(96,165,250,0.5)] hover:shadow-[0_0_25px_rgba(96,165,250,0.8)]")}
                >
                  {isSubmitting ? "Mengirim..." : step === 2 ? (<>Kirim Pengajuan <Send className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" /></>) : (<>Lanjut <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" /></>)}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}