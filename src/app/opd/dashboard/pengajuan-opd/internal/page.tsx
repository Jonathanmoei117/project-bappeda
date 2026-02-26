"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Send, Calendar as CalendarIcon,
  ChevronUp, UploadCloud, FileText, X,  ImageIcon, House, FileCheck
} from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import Cookies from "js-cookie";
import { AlertNotification } from "@/app/ui/Alert";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/app/ui/popover";
import { Calendar } from "@/app/ui/calendar";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/app/ui/breadcrumb";
import { Label } from "@/app/ui/label";
import { Input } from "@/app/ui/input";
import { Textarea } from "@/app/ui/textarea";
import { cn } from "@/lib/utils";
import api from "@/lib/axios";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/ui/select";
import { FormPengajuan, JenisPelayanan } from "@/types/layanan";

// ============================================================================
// 1. UTILITIES & INTERFACES
// ============================================================================

interface UserCookie {
  id: number;
  id_opd: number;
  IdOpd?: number;
  nama: string;
  role: string;
}


const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/webp"
];

// Component Wrapper untuk Error Handling UI
const FormField = React.forwardRef<
  HTMLInputElement | HTMLTextAreaElement,
  {
    label: string;
    name: string;
    error?: boolean;
    required?: boolean;
    children: React.ReactElement<{ className?: string }>;
  }
>(({ label, name, error, required = true, children }, ref) => (
  <div className="space-y-2">
    <Label
      htmlFor={name}
      className={`text-sm font-semibold ${error ? "text-red-600" : "text-[#24364B]"}`}
    >
      {label} {required && <span className="text-red-500">*</span>}
    </Label>
    {React.cloneElement(children, {
      id: name,
      name: name,
      ref: (el: HTMLInputElement | HTMLTextAreaElement | null) => {
        if (typeof ref === "function") {
          ref(el);
        } else if (ref && "current" in ref) {
          (ref as { current: HTMLInputElement | HTMLTextAreaElement | null }).current = el;
        }
      },
      className: cn(
        children.props.className,
        error ? "border-red-500 ring-1 ring-red-500 bg-red-50" : ""
      ),
    } as React.HTMLAttributes<HTMLElement>)}
    {error && (
      <p className="text-xs text-red-500 mt-1">
        {name === "nip_pemohon" ? "NIP harus tepat 18 digit." : "Kolom ini wajib diisi."}
      </p>
    )}
  </div>
));
FormField.displayName = "FormField";

// ============================================================================
// 2. MAIN COMPONENT
// ============================================================================

export default function InternalPage() {
  const router = useRouter();

  const currentYear = new Date().getFullYear();
  const minDate = new Date(2000, 0); // Januari 2000
  const maxDate = new Date(currentYear + 5, 11); // Desember 5 tahun ke depan

  // State Data Master
  const [jenisLayananList, setJenisLayananList] = useState<JenisPelayanan[]>([]);
  const [userOPDInfo, setUserOPDInfo] = useState<UserCookie | null>(null);

  // Form State
  const [form, setForm] = useState<FormPengajuan>({
    id_form_pengajuan: 0,
    tipe_layanan: "",
    created_at: "",
    status_validasi: "Baru",
    kategori_lingkup: "INTERNAL",
    asal_bidang: null,
    id_opd: 0,
    id_jenis_pelayanan: 0,
    id_user_opd: null,
    id_validator_opd: null,
    keterangan_validasi: "",
    tanggal_validasi: null,
    nama_pemohon: "",
    nip_pemohon: "",
    nomor_hp_pemohon: "", // Tidak dipakai di UI
    email_pemohon: "",    // Tidak dipakai di UI
    judul_pengajuan: "",
    deskripsi_singkat: "",
    dokumen_pengajuan_path: "",
    is_agreed: false,
    periode_mulai: null,
    periode_selesai: null,
  });

  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [step, setStep] = useState(1);
  const [cooldownEndTime, setCooldownEndTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState("");

  const inputRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Calendar States
  const [isCalendarMulaiOpen, setIsCalendarMulaiOpen] = useState(false);
  const [isCalendarSelesaiOpen, setIsCalendarSelesaiOpen] = useState(false);

  const fieldToStepMap: Record<string, number> = {
    id_jenis_pelayanan: 1,
    asal_bidang: 1,
    judul_pengajuan: 1,
    deskripsi_singkat: 1,
    periode_mulai: 1,
    periode_selesai: 1,
    nama_pemohon: 2,
    nip_pemohon: 2,
  };

  // --- 1. GET COOKIES & SET INITIAL DATA ---
  useEffect(() => {
    const userData = Cookies.get("user_info");
    if (!userData) {
      AlertNotification("Sesi Habis", "Silakan login kembali.", "error", 2000);
      router.push("/auth/login");
      return;
    }

    try {
      const parsed: UserCookie = JSON.parse(userData);
      setUserOPDInfo(parsed);
      const opdId = parsed.id_opd || parsed.IdOpd;

      if (opdId) {
        setForm((prev) => ({
          ...prev,
          id_opd: Number(opdId),
          id_user_opd: Number(parsed.id),
          kategori_lingkup: "INTERNAL",
        }));
      }
    } catch (err) {
      console.error("Gagal parse cookie:", err);
    }
  }, [router]);

  // --- 2. FETCH JENIS LAYANAN (FILTER HANYA YANG "Disetujui") ---
  useEffect(() => {
    if (!form.id_opd) return;

      const fetchJenisLayanan = async () => {
    if (!form.id_opd) {
      setJenisLayananList([]);
      return;
    }

    try {
      // [FIX] Menggunakan endpoint '/standar-pelayanan' sesuai Backend
      const res = await api.get<{ data: JenisPelayanan[] }>(`/standar-pelayanan/opd/${form.id_opd}`);
      
      // [LOGIKA] Filter hanya yang statusnya "Disetujui" agar bisa dipilih
      const approvedLayanan = (res.data.data || []).filter(
        item => item.status_validasi === "Disetujui"
      );
      
      setJenisLayananList(approvedLayanan); 
    } catch (error: unknown) {
      // [FIX] Cek apakah error adalah object dan memiliki properti 'response'
      if (typeof error === "object" && error !== null && "response" in error) {
        const axiosError = error as { response: { status: number } };
        if (axiosError.response.status === 404) {
          setJenisLayananList([]); 
          return;
        }
      }
      
      // Jika bukan 404, log error secara normal
      console.error("Gagal ambil layanan:", error);
      setJenisLayananList([]);
    }
  };

    fetchJenisLayanan();
  }, [form.id_opd]);

  // --- COOLDOWN LOGIC ---
  useEffect(() => {
    if (!userOPDInfo) return;
    const dynamicKey = `cooldownEndTime_pengajuan_internal_${userOPDInfo.id}`;
    const savedEndTime = localStorage.getItem(dynamicKey);
    if (savedEndTime) {
      const endTime = parseInt(savedEndTime, 10);
      if (endTime > Date.now()) {
        setCooldownEndTime(endTime);
      } else {
        localStorage.removeItem(dynamicKey);
      }
    }
  }, [userOPDInfo]);

  useEffect(() => {
    if (!cooldownEndTime) {
      setTimeLeft("");
      return;
    }
    const updateTimer = () => {
      const now = Date.now();
      const remaining = cooldownEndTime - now;
      if (remaining <= 0) {
        setTimeLeft("");
        setCooldownEndTime(null);
        if (userOPDInfo) localStorage.removeItem(`cooldownEndTime_pengajuan_internal_${userOPDInfo.id}`);
        return;
      }
      const minutes = Math.floor(remaining / 1000 / 60);
      const seconds = Math.floor((remaining / 1000) % 60);
      setTimeLeft(`Tunggu ${minutes}:${seconds.toString().padStart(2, "0")}`);
    };
    const intervalId = setInterval(updateTimer, 1000);
    updateTimer();
    return () => clearInterval(intervalId);
  }, [cooldownEndTime, userOPDInfo]);

  // --- INPUT HANDLERS ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    // Jika input adalah NIP, hanya izinkan angka
    if (name === "nip_pemohon") {
      if (!/^\d*$/.test(value)) return; // Hanya angka
    }
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: false }));
  };

  const handleDateSelect = (field: "periode_mulai" | "periode_selesai", date: Date | undefined) => {
  if (date) {
    date.setHours(12, 0, 0, 0);
    const newDateStr = date.toISOString();
    
    setForm((prev) => {
      if (field === "periode_mulai" && prev.periode_selesai && date > new Date(prev.periode_selesai)) {
        return { ...prev, [field]: newDateStr, periode_selesai: null };
      }
      return { ...prev, [field]: newDateStr };
    });

    // --- BAGIAN YANG DIPERBAIKI ---
    if (field === "periode_mulai") {
      setIsCalendarMulaiOpen(false);
    } else {
      setIsCalendarSelesaiOpen(false);
    }
    // -----------------------------

    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: false }));
  }
};

  // --- FILE HANDLERS ---
  const processFile = (file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      alert(`File ${file.name} terlalu besar (Max 100MB)`);
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      alert(`Format ${file.name} tidak didukung. Gunakan PDF atau Gambar.`);
      return;
    }
    setSelectedFiles(prev => [...prev, file]);
  };

  const removeFile = (indexToRemove: number) => {
    setSelectedFiles(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      Array.from(e.dataTransfer.files).forEach(file => processFile(file));
    }
  };

  // --- VALIDATORS ---
  // UPDATE: NIP harus TEPAT 18 digit
  const isValidNIP = (value: string) => /^\d{18}$/.test(value);

  // --- NAVIGATION ---
  const nextStep = () => setStep((s) => Math.min(s + 1, 3));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  // --- SUBMIT ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validasi Basic
    if (!form.id_opd) {
      AlertNotification("Error", "ID OPD tidak terdeteksi. Silakan login ulang.", "error", 3000);
      return;
    }

    setIsSubmitting(true);
    const newErrors: Record<string, boolean> = {};
    let firstErrorKey = "";

    // UPDATE: Hapus email dan hp dari required fields
    const requiredFields = [
      { key: "id_jenis_pelayanan", value: form.id_jenis_pelayanan },
      { key: "asal_bidang", value: form.asal_bidang },
      { key: "judul_pengajuan", value: form.judul_pengajuan },
      { key: "deskripsi_singkat", value: form.deskripsi_singkat },
      { key: "periode_mulai", value: form.periode_mulai },
      { key: "periode_selesai", value: form.periode_selesai },
      { key: "nama_pemohon", value: form.nama_pemohon },
    ];

    requiredFields.forEach(field => {
      if (!field.value || String(field.value).trim() === "" || field.value === 0) {
        newErrors[field.key] = true;
        if (!firstErrorKey) firstErrorKey = field.key;
      }
    });

    // UPDATE: Validasi NIP (Tepat 18 digit)
    if (form.nip_pemohon && form.nip_pemohon.trim() !== "" && !isValidNIP(form.nip_pemohon)) {
      newErrors.nip_pemohon = true;
      if (!firstErrorKey) firstErrorKey = "nip_pemohon";
      AlertNotification("NIP Tidak Valid", "NIP harus tepat 18 digit angka.", "warning", 3000);
    }

    // DOKUMEN OPSIONAL - tidak ada validasi untuk dokumen

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setStep(fieldToStepMap[firstErrorKey] || 1);
      if (!newErrors.nip_pemohon) { // Jangan double alert jika errornya cuma NIP
        AlertNotification("Data Belum Lengkap", "Periksa kembali isian formulir Anda.", "warning", 3000);
      }
      setIsSubmitting(false);
      return;
    }

    try {
      const submissionData = new FormData();
      submissionData.append("kategori_lingkup", "INTERNAL");
      submissionData.append("tipe_layanan", "Internal");
      submissionData.append("id_opd", String(form.id_opd));
      submissionData.append("status_proses", "Baru");
      submissionData.append("id_jenis_pelayanan", String(form.id_jenis_pelayanan));
      submissionData.append("asal_bidang", form.asal_bidang || "");

      if (form.id_user_opd) {
        submissionData.append("id_user_opd", String(form.id_user_opd));
      }

      submissionData.append("nama_pemohon", form.nama_pemohon);
      submissionData.append("nip_pemohon", form.nip_pemohon);

      // UPDATE: Kirim string kosong/strip untuk HP dan Email
      submissionData.append("nomor_hp_pemohon", "");
      submissionData.append("email_pemohon", "");

      submissionData.append("judul_pengajuan", form.judul_pengajuan);
      submissionData.append("deskripsi_singkat", form.deskripsi_singkat);
      submissionData.append("periode_mulai", form.periode_mulai!);
      submissionData.append("periode_selesai", form.periode_selesai!);

      // Dokumen opsional - hanya kirim jika ada file
      selectedFiles.forEach(file => {
        submissionData.append("dokumen_pengajuan_path", file);
      });

      await api.post("/pengajuan", submissionData);

      // Set Cooldown
      if (userOPDInfo) {
        const endTime = Date.now() + 10 * 60 * 1000;
        localStorage.setItem(`cooldownEndTime_pengajuan_internal_${userOPDInfo.id}`, String(endTime));
        setCooldownEndTime(endTime);
      }

      AlertNotification("Berhasil", "Pengajuan internal berhasil dibuat.", "success", 3000);
      router.push("/opd/dashboard/pengajuan-opd");
    } catch (error) {
      console.error(error);
      AlertNotification("Gagal", "Terjadi kesalahan saat menyimpan data.", "error", 4000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getSelectedLayananName = () => {
    const selected = jenisLayananList.find(l => l.id_jenis_pelayanan === form.id_jenis_pelayanan);
    return selected ? selected.nama_standar : "-";
  };

  return (
    <div className="px-4 py-1 w-full">
      <div className="mb-8 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard" className="flex items-center gap-2 text-lg text-gray-700 hover:text-black">
                <House className="w-5 h-5" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/opd/dashboard/pengajuan-opd" className="text-lg text-gray-700 hover:text-black">
                Pengajuan
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">Internal</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
        <Card className="bg-white border border-gray-200 overflow-hidden shadow-md">
          <CardHeader className="bg-white p-6 border-b">
            <div className="text-center">
              <CardTitle className="text-2xl font-bold text-gray-900 flex items-center justify-center gap-2">
                Formulir Pengajuan Internal
              </CardTitle>
              <CardDescription className="text-gray-600 mt-2">
                Pengajuan layanan antar bidang dalam lingkup OPD.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="bg-white p-6 md:p-8">
            <div className="mb-8">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-blue-600">Langkah {step} dari 3</span>
                <span className="text-sm text-gray-500">
                  {step === 1 ? "Detail Layanan" : step === 2 ? "Data Pemohon & Berkas" : "Konfirmasi"}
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
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-6">
                      <h3 className="text-xl font-bold text-[#24364B] border-b pb-4">Detail Layanan Internal</h3>

                      {/* Grid 2x2 untuk input pertama */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Select Jenis Layanan */}
                        <FormField
                          label="Pilih Layanan (Lingkup OPD)"
                          name="id_jenis_pelayanan"
                          error={errors.id_jenis_pelayanan}
                          ref={(el) => { inputRefs.current["id_jenis_pelayanan"] = el; }}
                        >
                          <Select
                            value={form.id_jenis_pelayanan ? String(form.id_jenis_pelayanan) : ""}
                            onValueChange={(value) => {
                              setForm((prev) => ({ ...prev, id_jenis_pelayanan: Number(value) }));
                              if (errors.id_jenis_pelayanan) setErrors(prev => ({ ...prev, id_jenis_pelayanan: false }));
                            }}
                          >
                            <SelectTrigger className="h-[46px] w-full">
                              <SelectValue placeholder="-- Pilih Jenis Layanan --">
                                {form.id_jenis_pelayanan ? (
                                  <span className="truncate block">
                                    {jenisLayananList.find(l => l.id_jenis_pelayanan === form.id_jenis_pelayanan)?.nama_standar}
                                  </span>
                                ) : null}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent className="max-h-[300px] overflow-y-auto">
                              {jenisLayananList.length > 0 ? (
                                jenisLayananList.map((item) => (
                                  <SelectItem
                                    key={item.id_jenis_pelayanan}
                                    value={String(item.id_jenis_pelayanan)}
                                    className="truncate"
                                    title={item.nama_standar}
                                  >
                                    {item.nama_standar.length > 40
                                      ? `${item.nama_standar.substring(0, 40)}...`
                                      : item.nama_standar}
                                  </SelectItem>
                                ))
                              ) : (
                                <div className="p-2 text-sm text-gray-500 text-center">
                                  Tidak ada layanan yang disetujui
                                </div>
                              )}
                            </SelectContent>
                          </Select>
                        </FormField>

                        {/* Asal Bidang */}
                        <FormField
                          label="Bidang Tujuan / Unit Kerja"
                          name="asal_bidang"
                          error={errors.asal_bidang}
                          ref={(el) => { inputRefs.current["asal_bidang"] = el; }}
                        >
                          <Input
                            type="text"
                            placeholder="Contoh: Bidang Perencanaan, Sekretariat"
                            value={form.asal_bidang || ""}
                            className="h-[46px]"
                            onChange={(e) => setForm((prev) => ({ ...prev, asal_bidang: e.target.value }))}
                          />
                        </FormField>
                      </div>

                      {/* Grid 2x2 untuk tanggal */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Tanggal Mulai */}
                        <div className="space-y-2">
                          <Label className={`text-sm font-semibold ${errors.periode_mulai ? "text-red-600" : "text-[#24364B]"}`}>
                            Tanggal Mulai <span className="text-red-500">*</span>
                          </Label>
                          <Popover open={isCalendarMulaiOpen} onOpenChange={setIsCalendarMulaiOpen}>
                            <PopoverTrigger asChild>
                              <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal h-[46px]", errors.periode_mulai && "border-red-500", !form.periode_mulai && "text-muted-foreground")}>
                                <div className="flex items-center"><CalendarIcon className="mr-2 h-4 w-4" /> {form.periode_mulai ? format(new Date(form.periode_mulai), "dd/MM/yyyy") : "Pilih tanggal"}</div>
                                <ChevronUp className={`h-4 w-4 transition-transform ${isCalendarMulaiOpen ? "rotate-180" : ""}`} />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={form.periode_mulai ? new Date(form.periode_mulai) : undefined}
                                onSelect={(date) => handleDateSelect("periode_mulai", date)}
                                autoFocus
                                locale={id}
                                captionLayout="dropdown"
                                startMonth={minDate}
                                endMonth={maxDate}
                              />
                            </PopoverContent>
                          </Popover>
                        </div>

                        {/* Tanggal Selesai */}
                        <div className="space-y-2">
                          <Label className={`text-sm font-semibold ${errors.periode_selesai ? "text-red-600" : "text-[#24364B]"}`}>
                            Tanggal Selesai <span className="text-red-500">*</span>
                          </Label>
                          <Popover open={isCalendarSelesaiOpen} onOpenChange={setIsCalendarSelesaiOpen}>
                            <PopoverTrigger asChild>
                              <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal h-[46px]", errors.periode_selesai && "border-red-500", !form.periode_selesai && "text-muted-foreground")}>
                                <div className="flex items-center"><CalendarIcon className="mr-2 h-4 w-4" /> {form.periode_selesai ? format(new Date(form.periode_selesai), "dd/MM/yyyy") : "Pilih tanggal"}</div>
                                <ChevronUp className={`h-4 w-4 transition-transform ${isCalendarSelesaiOpen ? "rotate-180" : ""}`} />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                selected={form.periode_selesai ? new Date(form.periode_selesai) : undefined}
                                onSelect={(date) => handleDateSelect("periode_selesai", date)}
                                autoFocus
                                locale={id}
                                captionLayout="dropdown"
                                startMonth={minDate}
                                endMonth={maxDate}
                                disabled={(date) => form.periode_mulai ? date < new Date(form.periode_mulai) : false}
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                      </div>

                      {/* Judul Pengajuan */}
                      <FormField
                        label="Judul / Perihal"
                        name="judul_pengajuan"
                        error={errors.judul_pengajuan}
                        ref={(el) => { inputRefs.current["judul_pengajuan"] = el; }}
                      >
                        <Input
                          type="text"
                          placeholder="Contoh: Permohonan Validasi Data..."
                          className="h-[46px]"
                          value={form.judul_pengajuan}
                          onChange={handleInputChange}
                        />
                      </FormField>

                      {/* Deskripsi Singkat (Textarea) */}
                      <FormField
                        label="Deskripsi Singkat"
                        name="deskripsi_singkat"
                        error={errors.deskripsi_singkat}
                        ref={(el) => { inputRefs.current["deskripsi_singkat"] = el; }}
                      >
                        <Textarea
                          rows={4}
                          placeholder="Jelaskan detail kebutuhan, tujuan, dan informasi penting lainnya..."
                          value={form.deskripsi_singkat}
                          onChange={handleInputChange}
                          className="resize-none min-h-[120px]"
                        />
                      </FormField>
                    </div>
                  )}

                  {/* === STEP 2: DATA PEMOHON & DOKUMEN === */}
                  {step === 2 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-5">
                      <h3 className="text-xl font-bold text-[#24364B] border-b pb-4">Identitas Pemohon (Internal)</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <FormField label="Nama Lengkap" name="nama_pemohon" error={errors.nama_pemohon} ref={(el) => { inputRefs.current["nama_pemohon"] = el; }}>
                          <Input
                            type="text"
                            className="h-[46px]"
                            value={form.nama_pemohon}
                            onChange={handleInputChange}
                            placeholder="Masukkan nama Anda"
                          />
                        </FormField>
                        <FormField
                          label="NIP"
                          name="nip_pemohon"
                          error={errors.nip_pemohon}
                          required={false} // Tambahkan ini untuk membuat optional
                          ref={(el) => { inputRefs.current["nip_pemohon"] = el; }}
                        >
                          <Input
                            type="text"
                            className="h-[46px]"
                            value={form.nip_pemohon}
                            onChange={handleInputChange}
                            maxLength={18}
                            placeholder="Masukkan NIP Anda (jika ada)"
                          />
                        </FormField>
                      </div>
                      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mt-6">
                        <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">
                          Berkas Pendukung <span className="text-sm font-normal text-gray-500">(Opsional)</span>
                        </h3>
                        <div className="space-y-4">
                          <div
                            onDragEnter={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`flex flex-col items-center justify-center w-full border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 ${dragActive ? "border-blue-500 bg-blue-50 py-10" : "border-gray-300 bg-gray-50 hover:bg-gray-100 py-6"}`}
                          >
                            <UploadCloud className={`w-8 h-8 mb-2 ${dragActive ? "text-blue-500" : "text-gray-400"}`} />
                            <p className="text-sm font-medium text-gray-700"><span className="text-blue-600 hover:underline">Klik upload</span> atau drag & drop</p>
                            <p className="text-xs text-gray-500 mt-1">File PDF atau Gambar (Max 100MB)</p>
                            <input ref={fileInputRef} type="file" multiple accept={ALLOWED_TYPES.join(",")} className="hidden" onChange={(e) => { if (e.target.files) Array.from(e.target.files).forEach(file => processFile(file)); }} />
                          </div>

                          {/* List File */}
                          <AnimatePresence>
                            {selectedFiles.length > 0 && (
                              <div className="grid grid-cols-1 gap-3 mt-4">
                                {selectedFiles.map((file, index) => (
                                  <motion.div key={`${file.name}-${index}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center justify-between p-3 border rounded-lg bg-white">
                                    <div className="flex items-center space-x-3 overflow-hidden">
                                      <div className={`p-2 rounded-lg flex-shrink-0 ${file.type === "application/pdf" ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}`}>
                                        {file.type === "application/pdf" ? <FileText className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
                                      </div>
                                      <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold truncate">{file.name}</p>
                                        <p className="text-xs text-gray-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                      </div>
                                    </div>
                                    <button type="button" onClick={() => removeFile(index)} className="p-1.5 text-gray-500 hover:text-red-600 transition-colors"><X className="w-4 h-4" /></button>
                                  </motion.div>
                                ))}
                              </div>
                            )}
                          </AnimatePresence>

                          {selectedFiles.length === 0 && (
                            <div className="text-center py-4 text-gray-500 text-sm">
                              Tidak ada file yang diunggah. Dokumen pendukung bersifat opsional.
                            </div>
                          )}
                        </div>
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
                        <h3 className="text-xl font-bold text-[#24364B]">Konfirmasi Pengajuan Internal</h3>
                        <p className="text-gray-500">Pastikan data sudah benar. Pengajuan ini akan divalidasi oleh {userOPDInfo?.role === 'superadminopd' ? 'Anda (Self-Validation)' : 'Super Admin OPD'}.</p>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg text-left text-sm space-y-2 border">
                        <p><span className="font-semibold w-32 inline-block">Jenis Layanan:</span> {getSelectedLayananName()}</p>
                        <p><span className="font-semibold w-32 inline-block">Bidang Tujuan:</span> {form.asal_bidang}</p>
                        <p><span className="font-semibold w-32 inline-block">Judul:</span> {form.judul_pengajuan}</p>
                        <p><span className="font-semibold w-32 inline-block">Pemohon:</span> {form.nama_pemohon} ({form.nip_pemohon})</p>
                        <p><span className="font-semibold w-32 inline-block">Total Berkas:</span> {selectedFiles.length} file</p>
                        <p><span className="font-semibold w-32 inline-block">Periode:</span> {form.periode_mulai ? format(new Date(form.periode_mulai), "dd/MM/yyyy") : "-"} s/d {form.periode_selesai ? format(new Date(form.periode_selesai), "dd/MM/yyyy") : "-"}</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex justify-between pt-6 border-t border-gray-200 mt-6">
                <Button
                  type="button"
                  onClick={prevStep}
                  className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg 
                  border border-gray-300 text-gray-800 bg-gradient-to-r from-gray-100 to-gray-300 
                  hover:from-gray-200 hover:to-gray-400 shadow-sm
                  ${step === 1 ? "opacity-0 invisible" : "opacity-100 visible"}`}
                >
                  <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                  Kembali
                </Button>

                <div className="flex gap-3">
                  {step < 3 && (
                    <Button
                      type="button"
                      onClick={nextStep}
                      className="group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg 
                      text-white bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 shadow-lg shadow-blue-500/30 hover:shadow-xl hover:-translate-y-0.5"
                    >
                      Lanjut
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                    </Button>
                  )}
                  {step === 3 && (
                    <Button
                      type="submit"
                      disabled={isSubmitting || !!timeLeft}
                      className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg shadow-md
                      ${isSubmitting || !!timeLeft
                          ? "bg-gray-300 cursor-not-allowed text-gray-500 shadow-none"
                          : "bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:shadow-lg hover:-translate-y-0.5"
                        }`}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="animate-spin mr-2 border-2 border-white border-t-transparent rounded-full w-4 h-4"></span>
                          <span>Menyimpan...</span>
                        </>
                      ) : timeLeft ? (
                        <span>{timeLeft}</span>
                      ) : (
                        <>
                          Simpan Data
                          <Send className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                        </>
                      )}
                    </Button>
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