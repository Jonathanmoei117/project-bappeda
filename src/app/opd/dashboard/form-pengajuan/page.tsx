"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { id } from "date-fns/locale";

// Icons
import { ArrowLeft, ArrowRight, Send, UploadCloud, FileText, Image as ImageIcon, X, House, Calendar as CalendarIcon, Check, ChevronUp, Search, Eye,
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

// Interface untuk props anak dari FormField
interface ChildProps {
  id?: string;
  className?: string;
  ref?: React.Ref<HTMLElement>;
  [key: string]: unknown; 
}

// Komponen FormField yang Type-Safe
const FormField = ({
  label,
  name,
  error,
  children,
  inputRef,
}: {
  label: string;
  name: string;
  error?: boolean;
  children: React.ReactElement<ChildProps>;
  inputRef?: (el: HTMLElement | null) => void;
}) => (
  <div className="space-y-2">
    <label htmlFor={name} className={`text-sm font-semibold ${error ? "text-red-600" : "text-[#24364B]"}`}>
      {label} <span className="text-red-500">*</span>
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
  id_jenis_pelayanan: number;
  id_opd_tujuan: number;
  judul_pengajuan: string;
  deskripsi_singkat: string;
  nama_pemohon_lengkap: string;
  instansi_pemohon: string;
  periode_mulai: string;
  periode_selesai: string;
  // NIK Dihapus
};

interface UserCookie {
  id: number;
  id_opd: number;
  nama: string;
  opd: { nama_opd: string };
}

export default function FormPengajuanLayanan() {
  const [form, setForm] = useState<FormPengajuanData>({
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

  // [UPDATE] Mapping Field ke Step (Step 1 & 2)
  const fieldToStepMap: Record<string, number> = {
    // Step 1: Identitas
    periode_mulai: 1,
    periode_selesai: 1,
    nama_pemohon_lengkap: 1,
    instansi_pemohon: 1,
    
    // Step 2: Layanan
    id_opd_tujuan: 2,
    id_jenis_pelayanan: 2,
    judul_pengajuan: 2,
    deskripsi_singkat: 2,
  };

  const [isCalendarMulaiOpen, setIsCalendarMulaiOpen] = useState(false);
  const [isCalendarSelesaiOpen, setIsCalendarSelesaiOpen] = useState(false);
  const [openCombobox, setOpenCombobox] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [step, setStep] = useState(1);
  const totalSteps = 2; // [UPDATE] Total Step jadi 2

  const nextStep = () => setStep((prev) => Math.min(prev + 1, totalSteps));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const userInfoCookie = Cookies.get("user_info");
    if (userInfoCookie) {
      try {
        const parsedData: UserCookie = JSON.parse(userInfoCookie);
        if (parsedData?.id) setIdUserOPD(parsedData.id);
      } catch (err) {
        console.error("Gagal parsing cookie user:", err);
      }
    }

    const fetchLayanan = async () => {
      setIsLoadingLayanan(true);
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
        const response = await axios.get<JenisPelayanan[]>(
          `${apiUrl}/standar-pelayanan`
        );
        setLayananList(response.data);
      } catch (error) {
        console.error("Gagal mengambil data layanan:", error);
        AlertNotification(
          "Gagal Memuat Layanan",
          "Pastikan server backend berjalan.",
          "error"
        );
      } finally {
        setIsLoadingLayanan(false);
      }
    };

    fetchLayanan();
  }, []);

  const groupedLayanan = useMemo(() => {
    const groups: Record<string, JenisPelayanan[]> = {};
    const filtered = layananList.filter((item) => 
      item.nama_standar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.opd?.nama_opd.toLowerCase().includes(searchQuery.toLowerCase())
    );
    filtered.forEach((item) => {
      const opdName = item.opd?.nama_opd || "Lainnya";
      if (!groups[opdName]) groups[opdName] = [];
      groups[opdName].push(item);
    });
    return groups;
  }, [layananList, searchQuery]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: false }));
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateSelect = (field: "periode_mulai" | "periode_selesai", date: Date | undefined) => {
    if (date) {
      const formattedDate = format(date, "yyyy-MM-dd");
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: false }));
      }
      setForm((prev) => ({ ...prev, [field]: formattedDate }));
      if (field === "periode_mulai") setIsCalendarMulaiOpen(false);
      if (field === "periode_selesai") setIsCalendarSelesaiOpen(false);
    }
  };

  const handleFileChange = (file: File | null) => {
    if (file) {
      const allowedExtensions = [".pdf", ".doc", ".docx", ".jpg", ".jpeg", ".png"];
      const fileExtension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();

      if (!allowedExtensions.includes(fileExtension)) {
        AlertNotification("Format File Salah", "Format file tidak didukung.", "error");
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        AlertNotification("Ukuran File Terlalu Besar", "Maksimal 10MB!", "error");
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

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(true);
  };
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) handleFileChange(droppedFile);
  };
  const handleDragLeave = () => setDragActive(false);

  const handlePreviewFile = () => {
      if (fileBerkas) {
        const fileUrl = URL.createObjectURL(fileBerkas);
        window.open(fileUrl, '_blank');
      }
  };

  // --- VALIDASI STEP 1 ---
  const validateStep1 = () => {
    const requiredStep1: (keyof FormPengajuanData)[] = [
      "periode_mulai", "periode_selesai", "nama_pemohon_lengkap", "instansi_pemohon"
    ];
    const newErrors: Record<string, boolean> = {};
    let isValid = true;

    requiredStep1.forEach((key) => {
      if (!form[key] || String(form[key]).trim() === "") {
        newErrors[key] = true;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // [UBAH] Langkah 1: Langsung lanjut tanpa validasi (sesuai request)
    if (step === 1) {
        nextStep();
        return;
    }

    // Jika di Langkah 2 (Final) -> Validasi Menyeluruh (Step 1 & 2)
    if (step === 2) {
      // Daftar semua field wajib dari Step 1 dan Step 2
      const requiredFields: (keyof FormPengajuanData)[] = [
        // Step 1 (Identitas)
        "periode_mulai", "periode_selesai", "nama_pemohon_lengkap", "instansi_pemohon",
        // Step 2 (Layanan)
        "judul_pengajuan", "deskripsi_singkat"
      ];

      const newErrors: Record<string, boolean> = {};
      let firstErrorKey = "";

      // 1. Validasi Dropdown (Step 2)
      if (!form.id_opd_tujuan || form.id_opd_tujuan === 0) {
         newErrors["id_opd_tujuan"] = true;
         if (!firstErrorKey) firstErrorKey = "id_opd_tujuan";
      }
      if (!form.id_jenis_pelayanan || form.id_jenis_pelayanan === 0) {
         newErrors["id_jenis_pelayanan"] = true;
         if (!firstErrorKey) firstErrorKey = "id_jenis_pelayanan";
      }

      // 2. Validasi Input Text & Tanggal (Step 1 & 2)
      requiredFields.forEach((key) => {
         const val = form[key];
         if (!val || String(val).trim() === "") {
            newErrors[key] = true;
            if (!firstErrorKey) firstErrorKey = key;
         }
      });

      // 3. Eksekusi Validasi
      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        
        // Cek field yang error ada di step mana (menggunakan mapping yang sudah dibuat)
        const targetStep = fieldToStepMap[firstErrorKey] || 2;
        
        // Jika error ada di Step 1, lempar user kembali ke Step 1 agar melihat field merahnya
        if (step !== targetStep) {
           setStep(targetStep);
        }

        AlertNotification(
            "Data Belum Lengkap", 
            `Mohon lengkapi semua kolom wajib yang berwarna merah.`, 
            "warning",
            4000,
            false
        );
        
        // Scroll otomatis ke field error pertama
        setTimeout(() => {
           const element = inputRefs.current[firstErrorKey] || inputRefs.current["id_jenis_pelayanan"];
           if (element) {
              element.focus();
              element.scrollIntoView({ behavior: "smooth", block: "center" });
           }
        }, 300);

        return; 
      }

      // --- JIKA LOLOS VALIDASI, LANJUT KIRIM KE SERVER ---
      setIsSubmitting(true);
      const result = await AlertQuestion(
        "Konfirmasi Pengajuan",
        "Apakah Anda yakin ingin mengirim pengajuan ini?",
        "question", "Ya, Kirim!", "Batal"
      );

      if (!result.isConfirmed) {
        setIsSubmitting(false);
        return;
      }

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
      const formDataSubmit = new FormData();

      formDataSubmit.append("id_jenis_pelayanan", String(form.id_jenis_pelayanan));
      formDataSubmit.append("id_opd", String(form.id_opd_tujuan));
      if (idUserOPD) formDataSubmit.append("id_user_opd", String(idUserOPD));

      formDataSubmit.append("judul_pengajuan", form.judul_pengajuan || "");
      formDataSubmit.append("deskripsi_singkat", form.deskripsi_singkat || "");
      formDataSubmit.append("periode_mulai", form.periode_mulai || "");
      formDataSubmit.append("periode_selesai", form.periode_selesai || "");
      formDataSubmit.append("nama_pemohon_lengkap", form.nama_pemohon_lengkap || "");
      formDataSubmit.append("instansi_pemohon", form.instansi_pemohon || "");
      formDataSubmit.append("nik_pemohon", "-"); // Dummy karena dihapus
      formDataSubmit.append("is_agreed", "true");

      if (fileBerkas) {
        formDataSubmit.append("dokumen_pengajuan", fileBerkas as Blob);
      }

      try {
        await axios.post(`${apiUrl}/pengajuan`, formDataSubmit, {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        });

        AlertNotification("Pengajuan Terkirim!", "Data berhasil disimpan.", "success", 3000, false);

        setForm({
          id_jenis_pelayanan: 0, id_opd_tujuan: 0, judul_pengajuan: "", deskripsi_singkat: "",
          periode_mulai: "", periode_selesai: "", nama_pemohon_lengkap: "",
          instansi_pemohon: "",
        });
        setFileBerkas(null);
        setStep(1);
      } catch (err) {
        console.error(err);
        const error = err as ApiError;
        AlertNotification("Gagal Mengirim", error.response?.data?.error || "Terjadi kesalahan.", "error");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="px-4 py-1 w-full">
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200">
                <House className="w-5 h-5" /> Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">Buat Pengajuan</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
        <Card className="bg-white border border-gray-200 overflow-hidden shadow-md">
          <CardHeader className="bg-white border-b border-gray-200 p-6">
            <CardTitle className="text-2xl font-bold text-[#24364B]">Buat Pengajuan Layanan</CardTitle>
            <CardDescription className="text-gray-500">Ajukan permohonan data atau layanan ke OPD terkait.</CardDescription>
          </CardHeader>

          <CardContent className="bg-white p-6 md:p-8">
            <div className="mb-8">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-blue-600">Langkah {step} dari {totalSteps}</span>
                <span className="text-sm text-gray-500">
                  {step === 1 ? "Identitas & Waktu" : "Detail Layanan & Berkas"}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" style={{ width: `${(step / totalSteps) * 100}%` }}></div>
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
                  {/* === LANGKAH 1: IDENTITAS PEMOHON & WAKTU === */}
                  {step === 1 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-[#24364B] mb-5 border-b pb-4">Identitas Pemohon & Waktu</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        
                        {/* 1. TANGGAL MULAI */}
                        <div>
                          <div className="space-y-2" ref={(el) => { if (el) inputRefs.current["periode_mulai"] = el; }}>
                              <label className={`text-sm font-semibold ${errors.periode_mulai ? "text-red-600" : "text-[#24364B]"}`}>
                                1. Tanggal Mulai <span className="text-red-500">*</span>
                              </label>
                              <Popover open={isCalendarMulaiOpen} onOpenChange={setIsCalendarMulaiOpen}>
                              <PopoverTrigger asChild>
                                <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-gray-50 border-gray-300 h-[46px] hover:bg-white group", errors.periode_mulai && "border-red-500 bg-red-50 ring-1 ring-red-500", !form.periode_mulai && "text-muted-foreground")}>
                                  <div className="flex items-center"><CalendarIcon className={`mr-2 h-4 w-4 transition-colors group-hover:text-blue-600 ${ isCalendarMulaiOpen ? "text-blue-600" : "text-gray-500" }`} /> {form.periode_mulai ? format(new Date(form.periode_mulai), "dd/MM/yyyy") : "Pilih tanggal"}</div>
                                  <ChevronUp className={`h-4 w-4 opacity-50 transition-transform duration-200 ${ isCalendarMulaiOpen ? "rotate-180" : ""}`} />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar 
                                  mode="single"
                                  selected={form.periode_mulai ? new Date(form.periode_mulai) : undefined}
                                  onSelect={(date) => handleDateSelect("periode_mulai", date)}
                                  initialFocus
                                  locale={id} 
                                  captionLayout="dropdown" 
                                  fromYear={2000} 
                                  toYear={currentYear + 5}
                                />
                              </PopoverContent>
                            </Popover>
                            {errors.periode_mulai && <p className="text-xs text-red-500 mt-1">Kolom ini wajib diisi.</p>}
                          </div>
                        </div>

                        {/* 2. TANGGAL SELESAI */}
                        <div>
                          <div className="space-y-2" ref={(el) => { if (el) inputRefs.current["periode_selesai"] = el; }}>
                              <label className={`text-sm font-semibold ${errors.periode_selesai ? "text-red-600" : "text-[#24364B]"}`}>
                                2. Tanggal Selesai <span className="text-red-500">*</span>
                              </label>
                            <Popover open={isCalendarSelesaiOpen} onOpenChange={setIsCalendarSelesaiOpen}>
                              <PopoverTrigger asChild>
                                <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-gray-50 border-gray-300 h-[46px] hover:bg-white group", errors.periode_selesai && "border-red-500 bg-red-50 ring-1 ring-red-500", !form.periode_selesai && "text-muted-foreground")}>
                                  <div className="flex items-center"><CalendarIcon className={`mr-2 h-4 w-4 transition-colors group-hover:text-blue-600 ${ isCalendarSelesaiOpen ? "text-blue-600" : "text-gray-500" }`} /> {form.periode_selesai ? format(new Date(form.periode_selesai), "dd/MM/yyyy") : "Pilih tanggal"}</div>
                                  <ChevronUp className={`h-4 w-4 opacity-50 transition-transform duration-200 ${ isCalendarSelesaiOpen ? "rotate-180" : "" }`} />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar 
                                  mode="single"
                                  selected={form.periode_selesai ? new Date(form.periode_selesai) : undefined}
                                  onSelect={(date) => handleDateSelect("periode_selesai", date)}
                                  initialFocus
                                  locale={id}
                                  captionLayout="dropdown"
                                  fromYear={2000} 
                                  toYear={currentYear + 5}
                                />
                              </PopoverContent>
                            </Popover>
                            {errors.periode_selesai && <p className="text-xs text-red-500 mt-1">Kolom ini wajib diisi.</p>}
                          </div>
                        </div>

                        {/* 3. NAMA LENGKAP */}
                        <div className="space-y-1">
                            <FormField 
                              label="3. Nama Lengkap Pemohon" 
                              name="nama_pemohon_lengkap" 
                              error={errors.nama_pemohon_lengkap}
                              inputRef={(el) => { inputRefs.current["nama_pemohon_lengkap"] = el; }}
                            >
                              <input type="text" name="nama_pemohon_lengkap" placeholder="Nama Lengkap" value={form.nama_pemohon_lengkap} onChange={handleInputChange} className={inputStyle} />
                            </FormField>
                            <p className="text-xs text-gray-500 mt-1.5">Contoh: Budi Santoso, S.Kom.</p>
                        </div>

                        {/* 4. INSTANSI */}
                        <div className="space-y-1">
                            <FormField 
                              label="4. Instansi / OPD Pemohon" 
                              name="instansi_pemohon"
                              error={errors.instansi_pemohon}
                              inputRef={(el) => { inputRefs.current["instansi_pemohon"] = el; }}
                            >
                              <input type="text" name="instansi_pemohon" placeholder="Instansi Asal" value={form.instansi_pemohon} onChange={handleInputChange} className={inputStyle} />
                            </FormField>
                            <p className="text-xs text-gray-500 mt-1.5">Contoh: Dinas Komunikasi dan Informatika.</p>
                        </div>

                        {/* NIK DIHAPUS */}
                      </div>
                    </div>
                  )}

                  {/* === LANGKAH 2: DETAIL LAYANAN & UPLOAD BERKAS === */}
                  {step === 2 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-[#24364B] mb-5 border-b pb-4">Detail Layanan & Berkas</h3>
                      <div className="grid grid-cols-1 gap-5">
                        
                        {/* 5. LAYANAN OPD */}
                        <div className="space-y-2" ref={(el) => { if (el) inputRefs.current["id_jenis_pelayanan"] = el; }}>
                            <label className={`text-sm font-semibold ${errors.id_jenis_pelayanan ? "text-red-600" : "text-[#24364B]"}`}>
                              5. Layanan OPD Tujuan <span className="text-red-500">*</span>
                            </label>
                            <Popover open={openCombobox} onOpenChange={setOpenCombobox}>
                            <PopoverTrigger asChild>
                              <Button variant="outline" role="combobox" aria-expanded={openCombobox} className={cn("w-full justify-between bg-gray-50 border-gray-300 text-left font-normal h-[46px] hover:bg-white", (errors.id_jenis_pelayanan || errors.id_opd_tujuan) && "border-red-500 ring-1 ring-red-500 bg-red-50 text-red-900")}>
                                {form.id_jenis_pelayanan ? layananList.find((l) => l.id_jenis_pelayanan === form.id_jenis_pelayanan)?.nama_standar : "Cari atau pilih layanan..."}
                                <ChevronUp className={`ml-2 h-4 w-4 shrink-0 opacity-50 transition-transform duration-200 ${openCombobox ? "rotate-180" : ""}`} />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[400px] md:w-[600px] p-0" align="start">
                              <div className="p-2 border-b">
                                <div className="flex items-center px-2 py-1 bg-gray-50 rounded-md border">
                                  <Search className="h-4 w-4 text-gray-400 mr-2" />
                                  <input className="flex-1 bg-transparent outline-none text-sm" placeholder="Cari nama layanan..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                                </div>
                              </div>
                              <div className="max-h-[300px] overflow-y-auto p-1">
                                {Object.keys(groupedLayanan).length === 0 ? (
                                  <div className="py-6 text-center text-sm text-gray-500">Layanan tidak ditemukan.</div>
                                ) : (
                                  Object.entries(groupedLayanan).map(([opdName, items]) => (
                                    <div key={opdName} className="mb-2">
                                      <div className="px-2 py-1.5 text-xs font-bold text-gray-500 bg-gray-100 rounded-sm mb-1 sticky top-0 z-10">{opdName}</div>
                                      {items.map((layanan) => (
                                        <div key={layanan.id_jenis_pelayanan} onClick={() => { setForm((prev) => ({ ...prev, id_jenis_pelayanan: layanan.id_jenis_pelayanan, id_opd_tujuan: layanan.id_opd })); setErrors(prev => ({...prev, id_jenis_pelayanan: false, id_opd_tujuan: false})); setOpenCombobox(false); }} className={cn("cursor-pointer select-none rounded-sm px-2 py-2.5 text-sm outline-none transition-colors hover:bg-blue-50 hover:text-blue-900 flex items-center justify-between", form.id_jenis_pelayanan === layanan.id_jenis_pelayanan ? "bg-blue-50 text-blue-900 font-medium" : "")}>
                                          <span>{layanan.nama_standar}</span>
                                          {form.id_jenis_pelayanan === layanan.id_jenis_pelayanan && <Check className="h-4 w-4 text-blue-600" />}
                                        </div>
                                      ))}
                                    </div>
                                  ))
                                )}
                              </div>
                            </PopoverContent>
                          </Popover>
                          {errors.id_jenis_pelayanan && <p className="text-xs text-red-500 mt-1">Harap pilih layanan tujuan.</p>}
                          {!errors.id_jenis_pelayanan && isLoadingLayanan ? <p className="text-xs text-blue-500 mt-1.5">Memuat layanan...</p> : !errors.id_jenis_pelayanan && <p className="text-xs text-gray-500 mt-1.5">Ketik nama dinas atau layanan untuk mencari lebih cepat.</p>}
                        </div>

                        {/* 6. JUDUL KEGIATAN */}
                        <div className="space-y-1">
                            <FormField 
                              label="6. Judul Kegiatan" 
                              name="judul_pengajuan"
                              error={errors.judul_pengajuan}
                              inputRef={(el) => { inputRefs.current["judul_pengajuan"] = el; }}
                            >
                              <input type="text" name="judul_pengajuan" placeholder="Masukkan Judul" value={form.judul_pengajuan} onChange={handleInputChange} className={inputStyle} />
                            </FormField>
                            <p className="text-xs text-gray-500 mt-1.5">Contoh: Permintaan Data Statistik 2024</p>
                        </div>

                        {/* 7. DESKRIPSI */}
                        <div className="space-y-1">
                            <FormField 
                              label="7. Deskripsi / Keperluan"
                              name="deskripsi_singkat"
                              error={errors.deskripsi_singkat}
                              inputRef={(el) => { inputRefs.current["deskripsi_singkat"] = el; }}
                            >
                              <textarea name="deskripsi_singkat" rows={3} placeholder="Jelaskan keperluan..." value={form.deskripsi_singkat} onChange={handleInputChange} className={inputStyle} />
                            </FormField>
                            <p className="text-xs text-gray-500 mt-1.5">Contoh: Untuk keperluan penyusunan Laporan Kinerja (LKIP).</p>
                        </div>

                        {/* BERKAS PENDUKUNG (UPLOAD) - Gabung di sini */}
                        <div className="mt-4 pt-4 border-t border-gray-100">
                            <h4 className="text-md font-bold text-[#24364B] mb-3">Berkas Pendukung</h4>
                            <label
                            htmlFor="fileInput"
                            className="text-sm font-semibold text-[#24364B]"
                            >
                            Upload Dokumen (Surat Permohonan){" "}
                            <span className="text-gray-400 font-normal text-xs">
                                (Opsional)
                            </span>
                            </label>
                            {!fileBerkas ? (
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() =>
                                document.getElementById("fileInput")?.click()
                                }
                                className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-all bg-gray-50 hover:bg-gray-100 mt-2 ${
                                dragActive
                                    ? "border-[#67A1CA] bg-blue-50"
                                    : "border-gray-300"
                                }`}
                            >
                                <div className="flex flex-col items-center justify-center pt-2 pb-3">
                                <UploadCloud className="w-8 h-8 mb-2 text-gray-400" />
                                <p className="mb-1 text-sm text-gray-500">
                                    <span className="font-semibold text-[#24364B]">
                                    Klik untuk upload
                                    </span>{" "}
                                    atau drag and drop
                                </p>
                                <p className="text-xs text-gray-500">
                                    PDF, DOC, DOCX, JPG, PNG (Maks. 10MB)
                                </p>
                                </div>
                                <input
                                id="fileInput"
                                type="file"
                                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                className="hidden"
                                onChange={(e) =>
                                    handleFileChange(e.target.files?.[0] || null)
                                }
                                />
                            </div>
                            ) : (
                            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50 mt-2">
                                
                                <div className="flex items-center space-x-3 w-full overflow-hidden">
                                <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
                                    {fileBerkas.type.startsWith("image/") ? <ImageIcon className="w-5 h-5 text-blue-600" /> : <FileText className="w-5 h-5 text-blue-600" />}
                                </div>
                                
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-medium text-gray-900 break-all leading-tight mb-1">
                                    {fileBerkas.name}
                                    </p>
                                    <p className="text-xs text-gray-500">{(fileBerkas.size / 1024 / 1024).toFixed(2)} MB</p>
                                </div>
                                </div>

                                <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                                <button 
                                    type="button" 
                                    onClick={handlePreviewFile} 
                                    className="p-2 text-blue-600 bg-blue-50 rounded-full hover:bg-blue-100 transition-colors"
                                    title="Lihat File"
                                >
                                    <Eye className="w-5 h-5" />
                                </button>

                                <button 
                                    type="button" 
                                    onClick={handleRemoveFile} 
                                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                    title="Hapus File"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                                </div>
                            </div>
                            )}
                            <p className="text-xs text-gray-500 mt-1.5">
                            Unggah surat permohonan resmi dari instansi Anda.
                            </p>
                        </div>

                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className="flex justify-between pt-6 border-t border-gray-200 mt-6">
                <button
                  type="button"
                  onClick={prevStep}
                  className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg 
                  border border-gray-400 text-gray-800 
                  bg-gradient-to-r from-gray-500 via-gray-300 to-white hover:from-gray-600 hover:via-gray-400 hover:to-gray-100 
                  shadow-[0_0_20px_rgba(192,192,192,0.6)] 
                  hover:shadow-[0_0_35px_rgba(255,255,255,1)] 
                  hover:scale-[1.02] 
                  ${step === 1 ? "opacity-0 invisible" : "opacity-100 visible"}`}
                >
                  <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                  Kembali
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting || isLoadingLayanan}
                  className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg hover:scale-[1.02]
                    ${
                      isSubmitting || isLoadingLayanan
                        ? "bg-gray-300 cursor-not-allowed text-gray-500 shadow-none"
                        : step === 2 // [UPDATE] Submit di Step 2
                        ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.6)] hover:shadow-[0_0_35px_rgba(37,99,235,0.9)]"
                        : "border border-blue-300 text-blue-900 bg-gradient-to-r from-white via-blue-300 to-blue-600 hover:from-blue-50 hover:via-blue-400 hover:to-blue-700 shadow-[0_0_15px_rgba(96,165,250,0.5)] hover:shadow-[0_0_25px_rgba(96,165,250,0.8)]"
                    }`}
                >
                  {isSubmitting ? (
                    "Mengirim..."
                  ) : step === 2 ? (
                    <>
                      Kirim Pengajuan
                      <Send className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </>
                  ) : (
                    <>
                      Lanjut
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}