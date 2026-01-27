"use client";

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Toaster } from "react-hot-toast";
import Cookies from "js-cookie";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowLeft, ArrowRight, Send, UploadCloud, Image as ImageIcon, FileText, House, Eye, FileSpreadsheet, File, Download } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/app/ui/card";
import { JenisPelayanan } from "@/types/layanan";
import { AlertNotification } from "@/app/ui/Alert";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";

// =======================================================
// === KOMPONEN BANTUAN STYLE ===
// =======================================================
const FormField = React.forwardRef<
  HTMLInputElement | HTMLTextAreaElement,
  {
    label: string;
    name: string;
    error?: boolean;
    children: React.ReactElement<{ className?: string }>;
  }
>(({ label, name, error, children }, ref) => (
  <div className="space-y-2">
    <label
      htmlFor={name}
      className={`text-sm font-semibold ${error ? "text-red-600" : "text-[#24364B]"}`}
    >
      {label} <span className="text-red-500">*</span>
    </label>
    {React.cloneElement(children, {
      id: name,
      ref: (el: HTMLInputElement | HTMLTextAreaElement | null) => {
        if (typeof ref === "function") {
          ref(el);
        } else if (ref && "current" in ref) {
          (ref as React.MutableRefObject<HTMLInputElement | HTMLTextAreaElement | null>).current = el;
        }
      },
      className: `${children.props.className || ""} ${error ? "border-red-500 ring-1 ring-red-500 bg-red-50" : ""}`,
    } as React.HTMLAttributes<HTMLElement>)}
    {error && (
      <p className="text-xs text-red-500 mt-1">Kolom ini wajib diisi.</p>
    )}
  </div>
));
FormField.displayName = "FormField";

const inputStyle = "w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#67A1CA] focus:border-[#67A1CA] block p-3 transition-all duration-200 outline-none";
const textareaStyle = "w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#67A1CA] focus:border-[#67A1CA] block p-3 transition-all duration-200 outline-none resize-y";

// --- [UPDATE] KONFIGURASI FILE UPLOAD ---
const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100 MB

type JenisPelayananFormData = Partial<
  Omit<JenisPelayanan, "id_jenis_pelayanan" | "identifikasi_layanan" | "created_at" | "opd" | "validator_pemda" | "jumlah_pelaksana">
> & {
  jumlah_pelaksana: string; // Ubah ke string untuk format "10.000"
};

interface UserCookie {
  id: number;
  id_opd: number;
}

interface ApiError {
  response?: {
    data?: {
      error?: string;
      message?: string;
    };
  };
  message?: string;
}

const getUserInfoFromCookie = (): UserCookie | null => {
  const userInfoCookie = Cookies.get("user_info");
  if (!userInfoCookie) return null;
  try {
    return JSON.parse(userInfoCookie) as UserCookie;
  } catch { return null; }
};

export default function FormPengajuanLayanan() {
  // --- STATE DATA ---
  const [formData, setFormData] = useState<JenisPelayananFormData>({
    id_opd: 0, nama_standar: "", dasar_hukum: "", persyaratan: "",
    sistem_mekanisme_prosedur_path: "", waktu_pelayanan: "", biaya_tarif: "",
    produk_pelayanan: "", fasilitas: "", kompetensi_pelaksana: "", pengawasan_internal: "",
    jumlah_pelaksana: "0", 
    jaminan_pelayanan: "", saran_dan_masukan: "", jaminan_keamanan: "", evaluasi_kinerja: "",
  });

  // --- [BARU] HELPER UNTUK ICON FILE ---
  const getFileIcon = (file: File) => {
    const type = file.type;
    const name = file.name.toLowerCase();

    // 1. EXCEL (.xls, .xlsx) -> Ikon Spreadsheet Hijau
    if (
      type.includes("excel") || 
      type.includes("spreadsheet") || 
      name.endsWith(".xls") || 
      name.endsWith(".xlsx")
    ) {
      return (
        <div className="p-2 rounded-lg flex-shrink-0 bg-emerald-100 text-emerald-600">
          <FileSpreadsheet className="w-5 h-5" />
        </div>
      );
    }

    // 2. WORD (.doc, .docx) -> Ikon Text Biru
    if (
      type.includes("word") || 
      type.includes("document") || 
      name.endsWith(".doc") || 
      name.endsWith(".docx")
    ) {
      return (
        <div className="p-2 rounded-lg flex-shrink-0 bg-blue-100 text-blue-600">
          <FileText className="w-5 h-5" />
        </div>
      );
    }

    // 3. PDF -> Ikon Text Merah
    if (type === "application/pdf") {
      return (
        <div className="p-2 rounded-lg flex-shrink-0 bg-red-100 text-red-600">
          <FileText className="w-5 h-5" />
        </div>
      );
    }

    // 4. GAMBAR (jpg, png, dll) -> Ikon Image Ungu
    if (type.startsWith("image/")) {
      return (
        <div className="p-2 rounded-lg flex-shrink-0 bg-purple-100 text-purple-600">
          <ImageIcon className="w-5 h-5" />
        </div>
      );
    }

    // 5. DEFAULT (Lainnya) -> Ikon File Abu-abu
    return (
      <div className="p-2 rounded-lg flex-shrink-0 bg-gray-100 text-gray-500">
        <File className="w-5 h-5" />
      </div>
    );
  };

  // --- [UPDATE] STATE UPLOAD (Unified) ---
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // [DIHAPUS] State lama (pdfFiles, imageFile, dragActivePdf, dll) sudah dihapus

  // --- STATE FORM LAINNYA ---
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [step, setStep] = useState(1);
  const [cooldownEndTime, setCooldownEndTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState("");
  
  const inputRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});

  const fieldToStepMap: Record<string, number> = {
    nama_standar: 1, dasar_hukum: 1, persyaratan: 1, waktu_pelayanan: 1, biaya_tarif: 1, produk_pelayanan: 1,
    fasilitas: 2, kompetensi_pelaksana: 2, pengawasan_internal: 2, jumlah_pelaksana: 2,
    jaminan_pelayanan: 3, saran_dan_masukan: 3, jaminan_keamanan: 3, evaluasi_kinerja: 3
  };

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  // --- 2. COOLDOWN TIMER ---
  useEffect(() => {
    const user = getUserInfoFromCookie();
    if (user && user.id_opd) {
      setFormData((prev) => ({ ...prev, id_opd: user.id_opd }));
    }
  }, []);

  useEffect(() => {
    const user = getUserInfoFromCookie();
    if (!user?.id) return;
    
    const dynamicKey = `cooldownEndTime_user_${user.id}`;
    const savedEndTime = localStorage.getItem(dynamicKey);
    
    if (savedEndTime) {
      const endTime = parseInt(savedEndTime, 10);
      if (endTime > Date.now()) {
        setCooldownEndTime(endTime);
      } else {
        localStorage.removeItem(dynamicKey);
      }
    }
  }, []);

  // Effect 3: Interval Hitung Mundur
  useEffect(() => {
    if (!cooldownEndTime) {
      setTimeLeft("");
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const diff = cooldownEndTime - now;

      if (diff <= 0) {
        setCooldownEndTime(null);
        setTimeLeft("");
        const user = getUserInfoFromCookie();
        if (user?.id) localStorage.removeItem(`cooldownEndTime_user_${user.id}`);
        clearInterval(interval);
      } else {
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${minutes}m ${seconds}s`);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [cooldownEndTime]);

  // --- 3. HANDLER INPUT UMUM ---
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: false }));
    
    // [LOGIC BARU] Jumlah Pelaksana: Format Angka dengan Titik
    if (name === "jumlah_pelaksana") {
        const clean = value.replace(/\D/g, "");
        if (clean === "") {
            setFormData((prev) => ({ ...prev, [name]: "0" }));
        } else {
            const numValue = parseInt(clean, 10);
            const formatted = numValue.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
            setFormData((prev) => ({ ...prev, [name]: formatted }));
        }
        return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // --- 4. HANDLER BIAYA / TARIF ---
  const handleBiayaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (errors.biaya_tarif) setErrors((prev) => ({ ...prev, biaya_tarif: false }));

    const hasLetters = /[a-zA-Z]/.test(value.replace("Rp", ""));

    if (hasLetters) {
      setFormData((prev) => ({ ...prev, biaya_tarif: value }));
    } else {
      const cleanValue = value.replace(/\D/g, "");
      if (cleanValue === "") {
        setFormData((prev) => ({ ...prev, biaya_tarif: "" }));
      } else {
        const formatted = "Rp " + cleanValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
        setFormData((prev) => ({ ...prev, biaya_tarif: formatted }));
      }
    }
  };

  // --- 5. LOGIC FILE UPLOAD (UNIFIED) ---
  const processFiles = (files: FileList | File[]) => {
    const validFiles: File[] = [];
    const incomingFiles = Array.from(files);

    incomingFiles.forEach((file) => {
      if (file.size > MAX_FILE_SIZE) {
        AlertNotification("Gagal", `File ${file.name} terlalu besar (Max 100MB)`, "error", 3000, false);
        return;
      }
      const isDuplicate = selectedFiles.some(f => f.name === file.name && f.size === file.size);
      if (isDuplicate) return;

      validFiles.push(file);
    });

    if (validFiles.length > 0) {
      setSelectedFiles((prev) => [...prev, ...validFiles]);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
    setDragActive(false);
  };

  const removeFile = (indexToRemove: number) => {
    setSelectedFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handlePreviewFile = (file: File) => {
    const fileURL = URL.createObjectURL(file);
    window.open(fileURL, "_blank");
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(false);
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  // --- 6. NAVIGASI LANGKAH (BEBAS HAMBATAN) ---
  const nextStep = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault(); // Mencegah submit saat klik lanjut
    setStep((s) => Math.min(s + 1, 4));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const prevStep = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setStep((s) => Math.max(s - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- 7. SUBMIT LOGIC (VALIDASI DISINI) ---
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.id_opd || formData.id_opd === 0) {
      AlertNotification("Error", "ID OPD tidak ditemukan.", "error", 3000, false);
      return;
    }

    setIsSubmitting(true);

    // --- A. VALIDASI ---
    const requiredFields = [
        "nama_standar", "dasar_hukum", "persyaratan", "waktu_pelayanan", "biaya_tarif", 
        "produk_pelayanan", "fasilitas", "kompetensi_pelaksana", "pengawasan_internal",
        "jaminan_pelayanan", "saran_dan_masukan", "jaminan_keamanan", "evaluasi_kinerja"
    ];

    const newErrors: Record<string, boolean> = {};
    let firstErrorKey = "";

    requiredFields.forEach((key) => {
        const val = formData[key as keyof JenisPelayananFormData];
        if (!val || String(val).trim() === "") {
            newErrors[key] = true;
            if (!firstErrorKey) firstErrorKey = key;
        }
    });

    // Validasi Jumlah Pelaksana (Bersihkan titik)
    const rawPelaksana = String(formData.jumlah_pelaksana || "0").replace(/\./g, ""); 
    const numPelaksana = parseInt(rawPelaksana, 10);

    if (!formData.jumlah_pelaksana || numPelaksana <= 0) {
        newErrors["jumlah_pelaksana"] = true;
        if (!firstErrorKey) firstErrorKey = "jumlah_pelaksana";
    }

    // JIKA ADA ERROR
    if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        const targetStep = fieldToStepMap[firstErrorKey] || 1;
        
        if (step !== targetStep) setStep(targetStep);
        
        AlertNotification("Data Belum Lengkap", `Mohon lengkapi data yang ditandai merah (Langkah ${targetStep}).`, "warning", 3000, false);
        
        setTimeout(() => {
            const ref = inputRefs.current[firstErrorKey];
            if (ref) ref.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 300);

        setIsSubmitting(false);
        return;
    }

    // --- B. PREPARE FORMDATA ---
    const submissionData = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null && key !== "sistem_mekanisme_prosedur_path") {
         let cleanValue = String(value);

         // Hapus titik sebelum kirim
         if (key === "jumlah_pelaksana") {
             cleanValue = cleanValue.replace(/\./g, "");
         }
         
         submissionData.append(key, cleanValue);
      }
    });

    // Append Files
    if (selectedFiles.length > 0) {
        selectedFiles.forEach((file) => {
            submissionData.append("sistem_mekanisme_prosedur_path", file);
        });
    }

    // --- C. KIRIM ---
    try {
      await axios.post(`${apiUrl}/standar-pelayanan`, submissionData, {
        withCredentials: true,
      });

      AlertNotification("Berhasil", "Data pelayanan telah tersimpan.", "success", 2000, false);

      // Reset Form
      setFormData({
        id_opd: formData.id_opd, nama_standar: "", dasar_hukum: "", persyaratan: "",
        sistem_mekanisme_prosedur_path: "", waktu_pelayanan: "", biaya_tarif: "",
        produk_pelayanan: "", fasilitas: "", kompetensi_pelaksana: "", pengawasan_internal: "",
        jumlah_pelaksana: "0", 
        jaminan_pelayanan: "", saran_dan_masukan: "", jaminan_keamanan: "", evaluasi_kinerja: "",
      });
      setSelectedFiles([]);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setStep(1);

      // Cooldown (Opsional)
      const user = getUserInfoFromCookie();
      if (user?.id) {
          const cooldownDuration = 10 * 60 * 1000; // 10 Menit
          const endTime = Date.now() + cooldownDuration;
          
          setCooldownEndTime(endTime);
          localStorage.setItem(`cooldownEndTime_user_${user.id}`, endTime.toString());
      }

    } catch (err) {
      const error = err as ApiError;
      const msg = error.response?.data?.error || error.message || "Gagal menyimpan.";
      AlertNotification("Gagal", msg, "error", 4000, false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="px-4 py-1 w-full">
      <Toaster />
      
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
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Standar Layanan
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full">
        <Card className="bg-white border border-gray-200 overflow-hidden shadow-lg rounded-lg">
          <CardHeader className="bg-white border-b border-gray-200 p-6">
            <CardTitle className="text-2xl font-bold text-gray-800">Tambah Standar Pelayanan Baru</CardTitle>
            <CardDescription className="text-gray-600">Daftarkan standar pelayanan baru untuk OPD Anda.</CardDescription>
          </CardHeader>

          <CardContent className="bg-white p-6 md:p-8">
            
            {/* PROGRESS BAR */}
            <div className="mb-8">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-blue-600">Langkah {step} dari 4</span>
                <span className="text-sm text-gray-500 font-medium">
                  {step === 1 ? "Informasi Dasar" : step === 2 ? "Pelaksana & Internal" : step === 3 ? "Jaminan & Evaluasi" : "Lampiran"}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out" style={{ width: `${(step / 4) * 100}%` }}></div>
              </div>
            </div>

            <form id="form-layanan" onSubmit={handleSubmit} className="space-y-0">
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.3 }}>
                  
                  {/* === STEP 1: INFORMASI DASAR === */}
                  {step === 1 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">Informasi Dasar</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        
                        {/* 1. Nama Standar */}
                        <div className="md:col-span-2">
                          <FormField label="1. Nama Standar" name="nama_standar" error={errors.nama_standar} ref={(el) => { if (el) inputRefs.current["nama_standar"] = el; }}>
                            <input type="text" name="nama_standar" value={formData.nama_standar} onChange={handleChange} className={inputStyle} placeholder="Masukkan Nama Standar"/>
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Penerbitan Surat Izin Usaha Mikro</p>
                        </div>

                        {/* 2. Dasar Hukum */}
                        <div>
                            <FormField label="2. Dasar Hukum" error={errors.dasar_hukum} name="dasar_hukum" ref={(el) => { if (el) inputRefs.current["dasar_hukum"] = el; }}>
                                <textarea name="dasar_hukum" value={formData.dasar_hukum} onChange={handleChange} rows={2} className={textareaStyle} placeholder="Masukkan Dasar Hukum" />
                            </FormField>
                            <p className="text-xs text-gray-500 mt-1.5">Contoh: UU No. 25 Tahun 2009, Perda No. 5 Tahun 2020</p>
                        </div>

                        {/* 3. Persyaratan */}
                        <div>
                            <FormField label="3. Persyaratan" error={errors.persyaratan} name="persyaratan" ref={(el) => { if (el) inputRefs.current["persyaratan"] = el; }}>
                                <textarea name="persyaratan" value={formData.persyaratan} onChange={handleChange} rows={2} className={textareaStyle} placeholder="Masukkan Persyaratan" />
                            </FormField>
                            <p className="text-xs text-gray-500 mt-1.5">Contoh: 1. Fotokopi KTP, 2. Surat Pengantar RT/RW</p>
                        </div>

                        {/* 4. Waktu Pelayanan */}
                        <div>
                            <FormField label="4. Waktu Pelayanan" error={errors.waktu_pelayanan} name="waktu_pelayanan" ref={(el) => { if (el) inputRefs.current["waktu_pelayanan"] = el; }}>
                                <input type="text" name="waktu_pelayanan" value={formData.waktu_pelayanan} onChange={handleChange} className={inputStyle} placeholder="Masukkan Waktu Pelayanan" />
                            </FormField>
                            <p className="text-xs text-gray-500 mt-1.5">Contoh: 15 Menit / 3 Hari Kerja</p>
                        </div>

                        {/* 5. Biaya / Tarif */}
                        <div className="space-y-1">
                          <label className={`text-sm font-semibold ${errors.biaya_tarif ? "text-red-600" : "text-[#24364B]"}`}>
                            5. Biaya / Tarif <span className="text-red-500">*</span>
                          </label>
                          <input 
                            ref={(el) => { if (el) inputRefs.current["biaya_tarif"] = el; }} 
                            type="text" 
                            name="biaya_tarif" 
                            value={formData.biaya_tarif} 
                            onChange={handleBiayaChange} 
                            className={`${inputStyle} ${errors.biaya_tarif ? "border-red-500 ring-1 ring-red-500 bg-red-50" : ""}`} 
                            placeholder="Ketik 'Gratis' atau angka nominal" 
                          />
                          {errors.biaya_tarif && <p className="text-xs text-red-500 mt-1">Wajib diisi.</p>}
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: &quot;Gratis&quot; atau &quot;10000&quot;</p>
                        </div>

                        {/* 6. Produk Pelayanan */}
                        <div className="md:col-span-2">
                            <FormField label="6. Produk Pelayanan" error={errors.produk_pelayanan} name="produk_pelayanan" ref={(el) => { if (el) inputRefs.current["produk_pelayanan"] = el; }}>
                                <input type="text" name="produk_pelayanan" value={formData.produk_pelayanan} onChange={handleChange} className={inputStyle} placeholder="Masukkan Produk Pelayanan" />
                            </FormField>
                            <p className="text-xs text-gray-500 mt-1.5">Contoh: Surat Izin Usaha, Sertifikat, atau Dokumen Resmi</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === STEP 2: STANDAR INTERNAL & PELAKSANA === */}
                  {step === 2 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">Standar Internal & Pelaksana</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        
                        {/* 7. Fasilitas */}
                        <div>
                          <FormField label="7. Fasilitas" error={errors.fasilitas} name="fasilitas" ref={(el) => { if (el) inputRefs.current["fasilitas"] = el; }}>
                            <textarea name="fasilitas" value={formData.fasilitas} onChange={handleChange} rows={2} className={textareaStyle} placeholder="Masukkan Fasilitas"/>
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Ruang Tunggu Ber-AC, Toilet, Area Parkir</p>
                        </div>

                        {/* 8. Kompetensi Pelaksana */}
                        <div>
                          <FormField label="8. Kompetensi Pelaksana" error={errors.kompetensi_pelaksana} name="kompetensi_pelaksana" ref={(el) => { if (el) inputRefs.current["kompetensi_pelaksana"] = el; }}>
                            <textarea name="kompetensi_pelaksana" value={formData.kompetensi_pelaksana} onChange={handleChange} rows={2} className={textareaStyle} placeholder="Masukkan Kompetensi" />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: S1 Administrasi, Menguasai Komputer, Paham Regulasi</p>
                        </div>

                        {/* 9. Pengawasan Internal */}
                        <div>
                          <FormField label="9. Pengawasan Internal" error={errors.pengawasan_internal} name="pengawasan_internal" ref={(el) => { if (el) inputRefs.current["pengawasan_internal"] = el; }}>
                            <textarea name="pengawasan_internal" value={formData.pengawasan_internal} onChange={handleChange} rows={2} className={textareaStyle} placeholder="Masukkan Pengawasan" />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Dilakukan berjenjang oleh Kepala Bidang dan Inspektorat</p>
                        </div>

                        {/* 10. Jumlah Pelaksana */}
                        <div className="space-y-1">
                          <label className={`text-sm font-semibold ${errors.jumlah_pelaksana ? "text-red-600" : "text-[#24364B]"}`}>
                            10. Jumlah Pelaksana <span className="text-red-500">*</span>
                          </label>
                          <input 
                            ref={(el) => { if (el) inputRefs.current["jumlah_pelaksana"] = el; }} 
                            type="text" 
                            inputMode="numeric"
                            name="jumlah_pelaksana" 
                            value={formData.jumlah_pelaksana} 
                            onChange={handleChange} 
                            className={`${inputStyle} ${errors.jumlah_pelaksana ? "border-red-500 ring-1 ring-red-500 bg-red-50" : ""}`} 
                            placeholder="Masukkan Angka" 
                          />
                           {errors.jumlah_pelaksana && <p className="text-xs text-red-500 mt-1">Wajib diisi angka.</p>}
                           <p className="text-xs text-gray-500 mt-1.5">Contoh: 5</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === STEP 3: JAMINAN & EVALUASI === */}
                  {step === 3 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">Jaminan & Evaluasi</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        
                        {/* 11. Jaminan Pelayanan */}
                        <div>
                          <FormField label="11. Jaminan Pelayanan" error={errors.jaminan_pelayanan} name="jaminan_pelayanan" ref={(el) => { if (el) inputRefs.current["jaminan_pelayanan"] = el; }}>
                            <textarea name="jaminan_pelayanan" value={formData.jaminan_pelayanan} onChange={handleChange} rows={2} className={textareaStyle} placeholder="Masukkan Jaminan Pelayanan"/>
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Pelayanan tepat waktu sesuai SOP</p>
                        </div>

                        {/* 12. Saran dan Masukan */}
                        <div>
                          <FormField label="12. Saran dan Masukan" error={errors.saran_dan_masukan} name="saran_dan_masukan" ref={(el) => { if (el) inputRefs.current["saran_dan_masukan"] = el; }}>
                            <textarea name="saran_dan_masukan" value={formData.saran_dan_masukan} onChange={handleChange} rows={2} className={textareaStyle} placeholder="Masukkan Saran dan Masukan"/>
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Kotak Saran, Email, WhatsApp Center, SP4N Lapor</p>
                        </div>

                        {/* 13. Jaminan Keamanan */}
                        <div>
                          <FormField label="13. Jaminan Keamanan" error={errors.jaminan_keamanan} name="jaminan_keamanan" ref={(el) => { if (el) inputRefs.current["jaminan_keamanan"] = el; }}>
                            <textarea name="jaminan_keamanan" value={formData.jaminan_keamanan} onChange={handleChange} rows={2} className={textareaStyle} placeholder="Masukkan Jaminan Keamanan" />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Dokumen dilengkapi Tanda Tangan Elektronik (TTE)</p>
                        </div>

                        {/* 14. Evaluasi Kinerja */}
                        <div>
                          <FormField label="14. Evaluasi Kinerja" error={errors.evaluasi_kinerja} name="evaluasi_kinerja" ref={(el) => { if (el) inputRefs.current["evaluasi_kinerja"] = el; }}>
                            <textarea name="evaluasi_kinerja" value={formData.evaluasi_kinerja} onChange={handleChange} rows={2} className={textareaStyle} placeholder="Masukkan Evaluasi Kinerja" />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Survei Kepuasan Masyarakat (SKM) per semester</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === STEP 4: LAMPIRAN (UNIFIED UPLOAD) === */}
                  {step === 4 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">Lampiran Pendukung</h3>
                      <div className="space-y-4">
                        <label className="text-sm font-semibold text-[#24364B] block">
                          15. File Pendukung (PDF, Gambar, Dokumen)
                        </label>

                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-md mb-4">
                          <p className="text-sm text-blue-800 flex items-start">
                            <span className="mr-2">ℹ️</span>
                            <span>
                              Anda dapat mengunggah <strong>banyak file</strong> sekaligus (Excel, Word, PDF, Gambar).
                              Ukuran max <strong>100MB per file</strong>.
                            </span>
                          </p>
                        </div>

                        {/* DRAG & DROP AREA */}
                        <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          className={`flex flex-col items-center justify-center w-full border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200
                            ${dragActive ? "border-blue-500 bg-blue-50 py-10" : "border-gray-300 bg-gray-50 hover:bg-gray-100 py-6"}
                            ${selectedFiles.length > 0 ? "h-32" : "h-48"} 
                          `}
                        >
                          <div className="flex flex-col items-center justify-center text-center px-4">
                            <UploadCloud className={`w-8 h-8 mb-2 ${dragActive ? "text-blue-500" : "text-gray-400"}`} />
                            <p className="mb-1 text-sm font-medium text-gray-700">
                              <span className="text-blue-600 hover:underline">Klik untuk tambah file</span> atau drag & drop
                            </p>
                            <p className="text-xs text-gray-500">PDF, Excel, Word, Gambar</p>
                          </div>
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            // Menerima berbagai jenis dokumen & gambar
                            accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.xls,.xlsx"
                            className="hidden"
                            onChange={(e) => e.target.files && processFiles(e.target.files)}
                          />
                        </div>

                        {/* LIST FILE */}
                        <AnimatePresence>
                          {selectedFiles.length > 0 && (
                            <div className="grid grid-cols-1 gap-3 mt-4">
                              {selectedFiles.map((file, index) => {
                                // Cek apakah file adalah dokumen Office (Word/Excel)
                                const isOffice = 
                                  file.name.match(/\.(doc|docx|xls|xlsx)$/i) || 
                                  file.type.includes("word") || 
                                  file.type.includes("excel") || 
                                  file.type.includes("spreadsheet");

                                return (
                                  <motion.div
                                    key={`${file.name}-${index}`}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow"
                                  >
                                    <div className="flex items-center space-x-3 overflow-hidden flex-1">
                                      
                                      {/* [UPDATE] Panggil Fungsi Icon Helper */}
                                      {getFileIcon(file)}

                                      <div className="min-w-0 flex-1 pr-2">
                                        {/* [UPDATE] break-all agar nama panjang turun ke bawah */}
                                        <p className="text-sm font-semibold text-gray-900 break-all leading-tight">
                                          {file.name}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                          {(file.size / (1024 * 1024)).toFixed(2)} MB
                                        </p>
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-1 flex-shrink-0 ml-1">
                                      {/* Logika Tombol: Unduh untuk Office, Lihat untuk Lainnya */}
                                      {isOffice ? (
                                        <button 
                                          type="button" 
                                          onClick={() => {
                                            const url = URL.createObjectURL(file);
                                            const a = document.createElement('a');
                                            a.href = url;
                                            a.download = file.name;
                                            a.click();
                                            URL.revokeObjectURL(url);
                                          }} 
                                          className="p-1.5 text-green-600 bg-green-50 rounded-md hover:bg-green-100 transition-colors" 
                                          title="Unduh File"
                                        > 
                                          <Download className="w-4 h-4" /> 
                                        </button>
                                      ) : (
                                        <button 
                                          type="button" 
                                          onClick={() => handlePreviewFile(file)} 
                                          className="p-1.5 text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors" 
                                          title="Lihat Preview"
                                        > 
                                          <Eye className="w-4 h-4" /> 
                                        </button>
                                      )}
                                      
                                      <button 
                                        type="button" 
                                        onClick={() => removeFile(index)} 
                                        className="p-1.5 text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors" 
                                        title="Hapus"
                                      >
                                        <X className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </motion.div>
                                );
                              })}
                            </div>
                          )}
                        </AnimatePresence>
                        {selectedFiles.length > 0 && (
                           <p className="text-right text-xs text-gray-500 mt-2">Total: {selectedFiles.length} file</p>
                        )}
                      </div>
                    </div>
                  )}

                </motion.div>
              </AnimatePresence>

              {/* FOOTER BUTTONS */}
              <div className="flex justify-between pt-6 border-t border-gray-200 mt-6">
                
                {/* TOMBOL KEMBALI */}
                <button
                  type="button" 
                  onClick={prevStep}
                  className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg border border-gray-400 text-gray-800 bg-gradient-to-r from-gray-500 via-gray-300 to-white hover:from-gray-600 hover:via-gray-400 hover:to-gray-100 shadow-md hover:scale-[1.02] ${step === 1 ? "opacity-0 invisible" : "opacity-100 visible"}`}
                >
                  <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                  Kembali
                </button>

                <div className="flex gap-3">
                  {/* TOMBOL LANJUT (Hanya muncul jika Step < 4) */}
                  {step < 4 ? (
                    <button
                      type="button" // WAJIB TYPE BUTTON
                      onClick={nextStep}
                      className="group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg border border-blue-300 text-blue-900 bg-gradient-to-r from-white via-blue-300 to-blue-600 hover:from-blue-50 hover:via-blue-400 hover:to-blue-700 shadow-md hover:shadow-lg hover:scale-[1.02]"
                    >
                      Lanjut
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                  ) : (
                    /* TOMBOL SIMPAN (Hanya muncul di Step 4) */
                    <button
                      type="submit" // WAJIB TYPE SUBMIT
                      disabled={isSubmitting || !!timeLeft}
                      className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg hover:scale-[1.02] ${isSubmitting || !!timeLeft ? "bg-gray-300 cursor-not-allowed text-gray-500 shadow-none" : "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-md hover:shadow-lg"}`}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="animate-spin mr-2">...</span><span>Menyimpan...</span>
                        </>
                      ) : timeLeft ? (
                        <span>{timeLeft}</span>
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