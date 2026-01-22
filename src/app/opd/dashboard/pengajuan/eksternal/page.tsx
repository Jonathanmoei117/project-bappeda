"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ArrowLeft, ArrowRight, Send, Calendar as CalendarIcon, 
  ChevronUp, UploadCloud, FileText, X, Eye, ImageIcon, House, UserCircle, FileCheck
} from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

// --- UI COMPONENTS (Sesuaikan path import) ---
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/ui/popover";
import { Calendar } from "@/app/ui/calendar";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/app/ui/breadcrumb";
import { cn } from "@/lib/utils";
import { OpdCombobox } from "@/components/search/combobox"; // Pastikan path benar
import { JenisLayananCombobox } from "@/components/search/layanancombobox"; // Pastikan path benar

// --- STORE ---
import { useLayananStore } from "@/types/layananStore"; // Pastikan path benar

// --- TYPES ---
export interface FormPengajuan {
  id_form_pengajuan: number;
  kategori_lingkup: 'INTERNAL' | 'EKSTERNAL' | string;
  asal_bidang: string | null; 
  id_opd: number;
  id_jenis_pelayanan: number;
  id_user_opd: number | null; 
  nama_pemohon: string;
  nip_pemohon: string;
  nomor_hp_pemohon: string;
  email_pemohon: string;
  judul_pengajuan: string;
  deskripsi_singkat: string;
  dokumen_pengajuan_path: string | null; 
  is_agreed: boolean;
  periode_mulai: string | null;   
  periode_selesai: string | null; 
  status_proses: string; 
  created_at: string;
}

export default function Page() {
  const router = useRouter();
  const currentYear = new Date().getFullYear();
  
  // --- STATE MANAGEMENT ---
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string | null>(null); // Untuk cooldown button
  
  // Calendar States
  const [isCalendarMulaiOpen, setIsCalendarMulaiOpen] = useState(false);
  const [isCalendarSelesaiOpen, setIsCalendarSelesaiOpen] = useState(false);

  // File State
  const [fileBerkas, setFileBerkas] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  // Error State
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const inputRefs = useRef<Record<string, HTMLInputElement | HTMLDivElement | null>>({});

  // --- ZUSTAND STORE ---
  const {
    selectedOpd,
    selectedJenisLayanan,
    setSelectedOpd,
    setSelectedJenisLayanan,
  } = useLayananStore();

  // Reset Store on Mount
  useEffect(() => {
    setSelectedOpd(null);
    setSelectedJenisLayanan(null);
  }, [setSelectedOpd, setSelectedJenisLayanan]);

  // --- FORM STATE ---
  const [form, setForm] = useState<FormPengajuan>({
    id_form_pengajuan: 0,
    created_at: "",
    status_proses: "Baru",
    
    // Default Eksternal
    kategori_lingkup: "EKSTERNAL",
    asal_bidang: null, // Input dihilangkan, set null
    
    id_opd: 0,
    id_jenis_pelayanan: 0,
    id_user_opd: null,

    nama_pemohon: "",
    nip_pemohon: "",
    nomor_hp_pemohon: "",
    email_pemohon: "",

    judul_pengajuan: "",
    deskripsi_singkat: "",
    dokumen_pengajuan_path: null,
    is_agreed: false,
    periode_mulai: null,
    periode_selesai: null,
  });

  // --- HANDLERS ---

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: false }));
  };

  const handleDateSelect = (field: "periode_mulai" | "periode_selesai", date: Date | undefined) => {
    if (date) {
      // Set jam ke 12 siang agar aman dari timezone conversion
      date.setHours(12, 0, 0, 0);
      setForm((prev) => ({ ...prev, [field]: date.toISOString() }));
      
      if (field === "periode_mulai") setIsCalendarMulaiOpen(false);
      else setIsCalendarSelesaiOpen(false);

      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: false }));
    }
  };

  // --- FILE HANDLERS ---
  const handleFileChange = (file: File | null) => {
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert("Ukuran file maksimal 10MB");
        return;
      }
      setFileBerkas(file);
    }
  };
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  // --- NAVIGATION LOGIC ---

  const validateStep1 = () => {
    const newErrors: Record<string, boolean> = {};
    let isValid = true;

    // 1. Validasi Store (Combobox)
    if (!selectedOpd) {
      newErrors["id_opd"] = true; // Kita pakai key dummy untuk error message
      isValid = false;
    }
    if (!selectedJenisLayanan) {
      newErrors["id_jenis_pelayanan"] = true;
      isValid = false;
    }

    // 2. Validasi Input Manual
    if (!form.judul_pengajuan.trim()) { newErrors["judul_pengajuan"] = true; isValid = false; }
    if (!form.deskripsi_singkat.trim()) { newErrors["deskripsi_singkat"] = true; isValid = false; }
    if (!form.periode_mulai) { newErrors["periode_mulai"] = true; isValid = false; }
    if (!form.periode_selesai) { newErrors["periode_selesai"] = true; isValid = false; }

    setErrors(newErrors);
    return isValid;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, boolean> = {};
    let isValid = true;

    if (!form.nama_pemohon.trim()) { newErrors["nama_pemohon"] = true; isValid = false; }
    if (!form.nip_pemohon.trim()) { newErrors["nip_pemohon"] = true; isValid = false; }
    if (!form.nomor_hp_pemohon.trim()) { newErrors["nomor_hp_pemohon"] = true; isValid = false; }
    if (!form.email_pemohon.trim()) { newErrors["email_pemohon"] = true; isValid = false; }
    
    // Dokumen opsional atau wajib? Asumsi opsional tapi di prompt ada di step 2
    // if (!fileBerkas) ...

    setErrors(newErrors);
    return isValid;
  };

  const nextStep = () => {
    if (step === 1) {
      if (validateStep1()) {
        // Sync ID from store to form before moving
        setForm(prev => ({
          ...prev,
          id_opd: selectedOpd?.id_opd || 0,
          id_jenis_pelayanan: selectedJenisLayanan?.id_jenis_pelayanan || 0
        }));
        setStep(2);
        window.scrollTo(0, 0);
      } else {
        // Scroll to error?
      }
    } else if (step === 2) {
      if (validateStep2()) {
        setStep(3);
        window.scrollTo(0, 0);
      }
    }
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulasi Submit
    setTimeout(() => {
        console.log("Form Data:", form);
        console.log("File:", fileBerkas);
        alert("Pengajuan Berhasil!");
        setIsSubmitting(false);
        router.push("/opd/dashboard");
    }, 2000);
  };

  return (
    <div className="px-4 py-1 w-full">
      
      {/* --- Breadcrumb --- */}
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black">
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard/pengajuan" className="text-lg text-gray-700 hover:text-black">
                Pengajuan
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">Eksternal</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
        <Card className="bg-white border border-gray-200 overflow-hidden shadow-md">
          <CardHeader className="bg-gradient-to-r from-blue-500 to-cyan-400 p-6 text-white">
            <CardTitle className="text-2xl font-bold flex items-center gap-2">
              Formulir Pengajuan Eksternal
            </CardTitle>
            <CardDescription className="text-blue-50">
              Lengkapi data layanan dan identitas instansi Anda.
            </CardDescription>
          </CardHeader>

          <CardContent className="bg-white p-6 md:p-8">
            
            {/* --- Progress Bar --- */}
            <div className="mb-8">
               <div className="flex justify-between mb-2">
                 <span className="text-sm font-medium text-blue-600">Langkah {step} dari 3</span>
                 <span className="text-sm text-gray-500">
                   {step === 1 ? "Detail Layanan" : step === 2 ? "Data Diri & Dokumen" : "Konfirmasi"}
                 </span>
               </div>
               <div className="w-full bg-gray-200 rounded-full h-2.5">
                 <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${(step / 3) * 100}%` }}></div>
               </div>
            </div>

            <form onSubmit={handleSubmit}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  
                  {/* === STEP 1: LAYANAN & KEGIATAN === */}
                  {step === 1 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-5">
                      <h3 className="text-xl font-bold text-[#24364B] border-b pb-4">Detail Layanan & Kegiatan</h3>
                      
                      {/* Comboboxes */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                          <div className="space-y-2">
                            <label className="text-sm font-semibold text-[#24364B]">Target OPD <span className="text-red-500">*</span></label>
                            <OpdCombobox />
                            {errors.id_opd && <p className="text-xs text-red-500">OPD wajib dipilih.</p>}
                          </div>
                          
                          <div className="space-y-2">
                            <label className="text-sm font-semibold text-[#24364B]">Jenis Layanan <span className="text-red-500">*</span></label>
                            <JenisLayananCombobox isDisabled={!selectedOpd} />
                            {errors.id_jenis_pelayanan && <p className="text-xs text-red-500">Jenis layanan wajib dipilih.</p>}
                          </div>
                      </div>

                      {/* Judul & Deskripsi */}
                      <div className="space-y-4">
                        <div className="space-y-2">
                           <label className="text-sm font-semibold text-[#24364B]">Judul / Perihal <span className="text-red-500">*</span></label>
                           <input 
                             type="text" name="judul_pengajuan" 
                             className={cn("w-full h-[46px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500", errors.judul_pengajuan && "border-red-500 ring-1 ring-red-500")}
                             placeholder="Contoh: Permohonan Data Statistik Sektoral"
                             value={form.judul_pengajuan} onChange={handleInputChange}
                           />
                        </div>
                        <div className="space-y-2">
                           <label className="text-sm font-semibold text-[#24364B]">Deskripsi Singkat <span className="text-red-500">*</span></label>
                           <textarea 
                             name="deskripsi_singkat" rows={3}
                             className={cn("w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500", errors.deskripsi_singkat && "border-red-500 ring-1 ring-red-500")}
                             placeholder="Jelaskan tujuan dan detail kebutuhan..."
                             value={form.deskripsi_singkat} onChange={handleInputChange}
                           />
                        </div>
                      </div>

                      {/* Tanggal (Date Pickers) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-4 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                        {/* 1. TANGGAL MULAI */}
                        <div className="space-y-2">
                          <label className={`text-sm font-semibold ${errors.periode_mulai ? "text-red-600" : "text-[#24364B]"}`}>
                            1. Tanggal Mulai <span className="text-red-500">*</span>
                          </label>
                          <Popover open={isCalendarMulaiOpen} onOpenChange={setIsCalendarMulaiOpen}>
                            <PopoverTrigger asChild>
                              <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-white border-gray-300 h-[46px] hover:bg-white group", errors.periode_mulai && "border-red-500 bg-red-50 ring-1 ring-red-500", !form.periode_mulai && "text-muted-foreground")}>
                                <div className="flex items-center"><CalendarIcon className={`mr-2 h-4 w-4 transition-colors group-hover:text-blue-600 ${ isCalendarMulaiOpen ? "text-blue-600" : "text-gray-500" }`} /> {form.periode_mulai ? format(new Date(form.periode_mulai), "dd/MM/yyyy") : "Pilih tanggal"}</div>
                                <ChevronUp className={`h-4 w-4 opacity-50 transition-transform duration-200 ${ isCalendarMulaiOpen ? "rotate-180" : ""}`} />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar 
                                mode="single"
                                selected={form.periode_mulai ? new Date(form.periode_mulai) : undefined}
                                onSelect={(date) => handleDateSelect("periode_mulai", date)}
                                initialFocus locale={id} captionLayout="dropdown" fromYear={2000} toYear={currentYear + 5}
                              />
                            </PopoverContent>
                          </Popover>
                          {errors.periode_mulai && <p className="text-xs text-red-500">Wajib diisi.</p>}
                        </div>

                        {/* 2. TANGGAL SELESAI */}
                        <div className="space-y-2">
                          <label className={`text-sm font-semibold ${errors.periode_selesai ? "text-red-600" : "text-[#24364B]"}`}>
                            2. Tanggal Selesai <span className="text-red-500">*</span>
                          </label>
                          <Popover open={isCalendarSelesaiOpen} onOpenChange={setIsCalendarSelesaiOpen}>
                            <PopoverTrigger asChild>
                              <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-white border-gray-300 h-[46px] hover:bg-white group", errors.periode_selesai && "border-red-500 bg-red-50 ring-1 ring-red-500", !form.periode_selesai && "text-muted-foreground")}>
                                <div className="flex items-center"><CalendarIcon className={`mr-2 h-4 w-4 transition-colors group-hover:text-blue-600 ${ isCalendarSelesaiOpen ? "text-blue-600" : "text-gray-500" }`} /> {form.periode_selesai ? format(new Date(form.periode_selesai), "dd/MM/yyyy") : "Pilih tanggal"}</div>
                                <ChevronUp className={`h-4 w-4 opacity-50 transition-transform duration-200 ${ isCalendarSelesaiOpen ? "rotate-180" : "" }`} />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar 
                                mode="single"
                                selected={form.periode_selesai ? new Date(form.periode_selesai) : undefined}
                                onSelect={(date) => handleDateSelect("periode_selesai", date)}
                                initialFocus locale={id} captionLayout="dropdown" fromYear={2000} toYear={currentYear + 5}
                              />
                            </PopoverContent>
                          </Popover>
                          {errors.periode_selesai && <p className="text-xs text-red-500">Wajib diisi.</p>}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === STEP 2: DATA DIRI & DOKUMEN === */}
                  {step === 2 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-5">
                      <h3 className="text-xl font-bold text-[#24364B] border-b pb-4">Data Diri & Dokumen</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-[#24364B]">Nama Lengkap <span className="text-red-500">*</span></label>
                          <input type="text" name="nama_pemohon" className={cn("w-full h-[46px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500", errors.nama_pemohon && "border-red-500")} value={form.nama_pemohon} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-[#24364B]">NIP / NIK <span className="text-red-500">*</span></label>
                          <input type="text" name="nip_pemohon" className={cn("w-full h-[46px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500", errors.nip_pemohon && "border-red-500")} value={form.nip_pemohon} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-[#24364B]">Nomor HP / WhatsApp <span className="text-red-500">*</span></label>
                          <input type="text" name="nomor_hp_pemohon" className={cn("w-full h-[46px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500", errors.nomor_hp_pemohon && "border-red-500")} value={form.nomor_hp_pemohon} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-[#24364B]">Email <span className="text-red-500">*</span></label>
                          <input type="email" name="email_pemohon" className={cn("w-full h-[46px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500", errors.email_pemohon && "border-red-500")} value={form.email_pemohon} onChange={handleInputChange} />
                        </div>
                      </div>

                      {/* Upload Section */}
                      <div className="space-y-3 pt-4 border-t">
                        <label className="text-sm font-semibold text-[#24364B]">Upload Dokumen Pendukung (PDF/Gambar)</label>
                        {!fileBerkas ? (
                          <div
                            onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
                            onClick={() => document.getElementById("fileInput")?.click()}
                            className={cn("flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-all bg-gray-50 hover:bg-gray-100", dragActive ? "border-blue-500 bg-blue-50" : "border-gray-300")}
                          >
                            <UploadCloud className="w-8 h-8 mb-2 text-gray-400" />
                            <p className="text-sm text-gray-500">Klik atau Drag & Drop file di sini</p>
                            <input id="fileInput" type="file" accept=".pdf,.jpg,.jpeg,.png" className="hidden" onChange={(e) => handleFileChange(e.target.files?.[0] || null)} />
                          </div>
                        ) : (
                          <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50">
                            <div className="flex items-center space-x-3">
                              {fileBerkas.type.startsWith("image/") ? <ImageIcon className="w-5 h-5 text-blue-600" /> : <FileText className="w-5 h-5 text-blue-600" />}
                              <div>
                                <p className="text-sm font-medium text-gray-900">{fileBerkas.name}</p>
                                <p className="text-xs text-gray-500">{(fileBerkas.size / 1024 / 1024).toFixed(2)} MB</p>
                              </div>
                            </div>
                            <button type="button" onClick={() => setFileBerkas(null)} className="p-2 text-gray-400 hover:text-red-500"><X className="w-5 h-5" /></button>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* === STEP 3: KONFIRMASI === */}
                  {step === 3 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 text-center space-y-6">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                            <FileCheck className="w-8 h-8 text-blue-600" />
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-[#24364B]">Konfirmasi Pengajuan</h3>
                            <p className="text-gray-500">Pastikan seluruh data yang Anda masukkan sudah benar sebelum mengirim.</p>
                        </div>
                        
                        <div className="bg-gray-50 p-4 rounded-lg text-left text-sm space-y-2 border">
                            <p><span className="font-semibold">OPD Tujuan:</span> {selectedOpd?.nama_opd}</p>
                            <p><span className="font-semibold">Layanan:</span> {selectedJenisLayanan?.nama_standar}</p>
                            <p><span className="font-semibold">Judul:</span> {form.judul_pengajuan}</p>
                            <p><span className="font-semibold">Pemohon:</span> {form.nama_pemohon} ({form.nip_pemohon})</p>
                            <p><span className="font-semibold">Berkas:</span> {fileBerkas ? fileBerkas.name : "Tidak ada file"}</p>
                        </div>
                    </div>
                  )}

                </motion.div>
              </AnimatePresence>

              {/* --- NAVIGATION BUTTONS --- */}
              <div className="flex justify-between pt-6 border-t border-gray-200 mt-6">
                
                {/* TOMBOL KEMBALI */}
                <Button
                  type="button"
                  onClick={prevStep}
                  className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg 
                  border border-gray-300 text-gray-800 
                  bg-gradient-to-r from-gray-100 to-gray-300 
                  hover:from-gray-200 hover:to-gray-400 
                  shadow-sm hover:shadow-md
                  hover:scale-[1.02]
                  ${step === 1 ? "opacity-0 invisible" : "opacity-100 visible"}`}
                >
                  <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                  Kembali
                </Button>

                <div className="flex gap-3">
                  {/* TOMBOL LANJUT (Jika step < 3) */}
                  {step < 3 && (
                    <Button
                      type="button"
                      onClick={nextStep}
                      className="group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg 
                      text-white 
                      bg-gradient-to-r from-blue-500 to-cyan-400 
                      hover:from-blue-600 hover:to-cyan-500 
                      shadow-lg shadow-blue-500/30
                      hover:shadow-xl hover:shadow-blue-500/50
                      hover:scale-[1.02]"
                    >
                      Lanjut
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                    </Button>
                  )}

                  {/* TOMBOL SIMPAN (Jika step === 3) */}
                  {step === 3 && (
                    <button
                      type="submit"
                      disabled={isSubmitting || !!timeLeft}
                      className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg hover:scale-[1.02]
                      ${isSubmitting || !!timeLeft
                          ? "bg-gray-300 cursor-not-allowed text-gray-500 shadow-none"
                          : "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.6)] hover:shadow-[0_0_35px_rgba(37,99,235,0.9)]"
                        }`}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="animate-spin mr-2">...</span>
                          <span>Menyimpan...</span>
                        </>
                      ) : (
                        <>
                          Simpan Data
                          <Send className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                        </>
                      )}
                    </button>
                  )}
                </div>

              </div>
            </form>

          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}