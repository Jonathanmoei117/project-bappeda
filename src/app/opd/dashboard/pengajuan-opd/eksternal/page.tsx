"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Send, Calendar as CalendarIcon,
  ChevronUp, UploadCloud, FileText, X, Eye, ImageIcon, House, FileCheck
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
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/app/ui/command";
import api from "@/lib/axios";

// --- TYPES ---
import { FormPengajuan,  JenisPelayanan } from "@/types/layanan";

// ============================================================================
// 1. UTILITIES & INTERFACES
// ============================================================================


// function isAxiosError(error: unknown): error is AxiosErrorType {
//   return (
//     typeof error === 'object' &&
//     error !== null &&
//     'response' in error
//   );
// }

interface UserCookie {
  id: number;
  id_opd: number;
  IdOpd?: number;
  nama: string;
  role: string;
}

interface Opd {
  id_opd: number;
  kode_opd: string;
  nama_opd: string;
  singkatan: string;
  alamat_opd: string;
}

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/webp"
];

// Component Wrapper untuk Error Handling UI - DIPERBARUI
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
        {name === "nip_pemohon" 
          ? "Jika diisi, NIP harus minimal 18 digit angka." 
          : name === "nomor_hp_pemohon"
          ? "Jika diisi, nomor HP harus +62 dan 13 digit."
          : name === "email_pemohon"
          ? "Email harus valid"
          : "Kolom ini wajib diisi."}
      </p>
    )}
  </div>
));
FormField.displayName = "FormField";

// ============================================================================
// 2. MAIN COMPONENT
// ============================================================================

export default function EksternalPage() {
  const router = useRouter();
  const currentYear = new Date().getFullYear();
  const minDate = new Date(2000, 0); // Januari 2000
  const maxDate = new Date(currentYear + 5, 11); // Desember 5 tahun ke depan

  // State untuk OPD dan Jenis Layanan
  const [opdList, setOpdList] = useState<Opd[]>([]);
  const [jenisLayananList, setJenisLayananList] = useState<JenisPelayanan[]>([]);
  const [selectedOpd, setSelectedOpd] = useState<Opd | null>(null);
  const [selectedJenisLayanan, setSelectedJenisLayanan] = useState<JenisPelayanan | null>(null);
  const [userOPDInfo, setUserOPDInfo] = useState<UserCookie | null>(null);
  
  // State untuk popover
  const [opdPopoverOpen, setOpdPopoverOpen] = useState(false);
  const [jenisLayananPopoverOpen, setJenisLayananPopoverOpen] = useState(false);

  // Form State
  const [form, setForm] = useState<FormPengajuan>({
    id_form_pengajuan: 0,
    tipe_layanan: "",
    created_at: "",
    status_validasi: "Baru",
    kategori_lingkup: "EKSTERNAL",
    asal_bidang: null,
    id_opd: 0,
    id_jenis_pelayanan: 0,
    id_user_opd: null,
    id_validator_opd: null,
    keterangan_validasi: "",
    tanggal_validasi: null,
    nama_pemohon: "",
    nip_pemohon: "",
    nomor_hp_pemohon: "",
    email_pemohon: "",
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
  const [isCalendarMulaiOpen, setIsCalendarMulaiOpen] = useState(false);
  const [isCalendarSelesaiOpen, setIsCalendarSelesaiOpen] = useState(false);

  const fieldToStepMap: Record<string, number> = {
    id_opd: 1,
    id_jenis_pelayanan: 1,
    judul_pengajuan: 1,
    deskripsi_singkat: 1,
    periode_mulai: 1,
    periode_selesai: 1,
    nama_pemohon: 2,
    nip_pemohon: 2,
    nomor_hp_pemohon: 2,
    email_pemohon: 2,
  };

  // --- GET USER INFO FROM COOKIE ---
  useEffect(() => {
    const userData = Cookies.get("user_info");
    if (userData) {
      try {
        const parsed: UserCookie = JSON.parse(userData);
        setUserOPDInfo(parsed);
        const opdId = parsed.id_opd || parsed.IdOpd;
        if (opdId) {
          setForm((prev) => ({ ...prev, id_opd: Number(opdId) }));
        }
      } catch (err) {
        console.error("Gagal parse cookie user_info:", err);
      }
    }
  }, []);

  // --- FETCH OPD LIST (Filter out user's OPD) ---
  useEffect(() => {
    const fetchOpdList = async () => {
      try {
        const res = await api.get<{ data: Opd[] }>("/opd");
        let allOpd = res.data.data || [];
        
        // Filter out user's own OPD (jika userOPDInfo ada)
        if (userOPDInfo) {
          const userOpdId = userOPDInfo.id_opd || userOPDInfo.IdOpd;
          allOpd = allOpd.filter(opd => opd.id_opd !== userOpdId);
        }
        
        setOpdList(allOpd);
      } catch (err) {
        console.error("Gagal ambil daftar OPD:", err);
        setOpdList([]);
      }
    };

    fetchOpdList();
  }, [userOPDInfo]);

  // --- FETCH JENIS LAYANAN berdasarkan OPD yang dipilih ---
  const fetchJenisLayanan = useCallback(async () => {
  if (!selectedOpd?.id_opd) {
    setJenisLayananList([]);
    return;
  }

  try {
    const res = await api.get<{ data: JenisPelayanan[] }>(`/jenis-layanan/opd/${selectedOpd.id_opd}`);
    const approvedLayanan = (res.data.data || []).filter(
      item => item.status_validasi === "Disetujui"
    );
    setJenisLayananList(approvedLayanan); 
  } catch (error: unknown) { // <--- FIX: Gunakan unknown
    if (error instanceof Error) {
      console.error("Gagal ambil layanan:", error.message);
    }
    setJenisLayananList([]);
  }
}, [selectedOpd?.id_opd]);

// 3. Masukkan ke dependency array
useEffect(() => {
  if (selectedOpd) {
    fetchJenisLayanan();
  }
}, [selectedOpd, fetchJenisLayanan]);

  // --- COOLDOWN LOGIC ---
  const getUserIdFromCookie = (): number | null => {
    const userInfoCookie = Cookies.get("user_info");
    if (!userInfoCookie) return null;
    try {
      const parsed = JSON.parse(userInfoCookie) as UserCookie;
      return parsed.id || null;
    } catch (e) {
      console.error("Gagal parse cookie:", e);
      return null;
    }
  };

  useEffect(() => {
    const userId = getUserIdFromCookie();
    if (!userId) return;

    const dynamicKey = `cooldownEndTime_pengajuan_${userId}`;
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

  useEffect(() => {
    if (!cooldownEndTime) {
      setTimeLeft("");
      return;
    }
    const updateTimer = () => {
      const now = Date.now();
      const remaining = cooldownEndTime - now;
      const userId = getUserIdFromCookie();
      const dynamicKey = `cooldownEndTime_pengajuan_${userId}`;

      if (remaining <= 0) {
        setTimeLeft("");
        setCooldownEndTime(null);
        if (userId) localStorage.removeItem(dynamicKey);
        return;
      }
      const minutes = Math.floor(remaining / 1000 / 60);
      const seconds = Math.floor((remaining / 1000) % 60);
      setTimeLeft(`Tunggu ${minutes}:${seconds.toString().padStart(2, "0")}`);
    };
    const intervalId = setInterval(updateTimer, 1000);
    updateTimer();
    return () => clearInterval(intervalId);
  }, [cooldownEndTime]);

  // --- HANDLERS ---
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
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

      if (field === "periode_mulai") setIsCalendarMulaiOpen(false);
      else setIsCalendarSelesaiOpen(false);

      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: false }));
    }
  };

  // --- OPD SELECT HANDLER ---
  const handleOpdSelect = (opd: Opd) => {
    setSelectedOpd(opd);
    setSelectedJenisLayanan(null);
    setForm(prev => ({ ...prev, id_jenis_pelayanan: 0 }));
    if (errors.id_opd) setErrors(prev => ({ ...prev, id_opd: false }));
  };

  // --- JENIS LAYANAN SELECT HANDLER ---
  const handleJenisLayananSelect = (jenis: JenisPelayanan) => {
    setSelectedJenisLayanan(jenis);
    setForm(prev => ({ ...prev, id_jenis_pelayanan: jenis.id_jenis_pelayanan }));
    if (errors.id_jenis_pelayanan) setErrors(prev => ({ ...prev, id_jenis_pelayanan: false }));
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
    setDragActive(false);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeFile = (indexToRemove: number) => {
    setSelectedFiles(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const handlePreviewFile = (file: File) => {
    const url = URL.createObjectURL(file);
    window.open(url, '_blank');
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
      processFile(e.dataTransfer.files[0]);
    }
  };

  // --- NAVIGATION ---
  const nextStep = () => setStep((s) => Math.min(s + 1, 3));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  // --- VALIDATORS ---
  const isValidNIP = (value: string) => {
    return /^\d{18,}$/.test(value);
  };

  const isValidPhone = (value: string) => {
    return /^\+62\d{11}$/.test(value);
  };

  const isValidEmail = (value: string) => {
    return value.includes("@");
  };

  // --- SUBMIT HANDLER ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedOpd) {
      AlertNotification("Error", "Silakan pilih OPD tujuan terlebih dahulu.", "error", 3000, false);
      setStep(1);
      setErrors(prev => ({ ...prev, id_opd: true }));
      return;
    }

    if (!selectedJenisLayanan) {
      AlertNotification("Error", "Silakan pilih jenis layanan terlebih dahulu.", "error", 3000, false);
      setStep(1);
      setErrors(prev => ({ ...prev, id_jenis_pelayanan: true }));
      return;
    }

    setIsSubmitting(true);

    const newErrors: Record<string, boolean> = {};
    let firstErrorKey = "";
    let firstErrorLabel = "";

    const requiredFields = [
      { key: "judul_pengajuan", label: "Judul Pengajuan", value: form.judul_pengajuan },
      { key: "deskripsi_singkat", label: "Deskripsi Singkat", value: form.deskripsi_singkat },
      { key: "periode_mulai", label: "Tanggal Mulai", value: form.periode_mulai },
      { key: "periode_selesai", label: "Tanggal Selesai", value: form.periode_selesai },
      { key: "nama_pemohon", label: "Nama Pemohon", value: form.nama_pemohon },
      { key: "nomor_hp_pemohon", label: "Nomor HP", value: form.nomor_hp_pemohon },
      { key: "email_pemohon", label: "Email", value: form.email_pemohon },
    ];

    for (const field of requiredFields) {
      if (!field.value || String(field.value).trim() === "") {
        newErrors[field.key] = true;
        if (!firstErrorKey) {
          firstErrorKey = field.key;
          firstErrorLabel = field.label;
        }
      }
    }

    // Validasi OPD dan Jenis Layanan
    if (!selectedOpd) {
      newErrors.id_opd = true;
      firstErrorKey ||= "id_opd";
      firstErrorLabel ||= "OPD Tujuan";
    }

    if (!selectedJenisLayanan) {
      newErrors.id_jenis_pelayanan = true;
      firstErrorKey ||= "id_jenis_pelayanan";
      firstErrorLabel ||= "Jenis Layanan";
    }

    // VALIDASI KHUSUS - NIP OPSIONAL, hanya validasi jika diisi
    if (form.nip_pemohon && form.nip_pemohon.trim() !== "" && !isValidNIP(form.nip_pemohon)) {
      newErrors.nip_pemohon = true;
      firstErrorKey ||= "nip_pemohon";
      firstErrorLabel ||= "NIP minimal 18 digit angka";
    }

    // Validasi nomor HP
    if (form.nomor_hp_pemohon && !isValidPhone(form.nomor_hp_pemohon)) {
      newErrors.nomor_hp_pemohon = true;
      firstErrorKey ||= "nomor_hp_pemohon";
      firstErrorLabel ||= "Nomor HP harus +62 dan 13 digit";
    }

    // Validasi email
    if (form.email_pemohon && !isValidEmail(form.email_pemohon)) {
      newErrors.email_pemohon = true;
      firstErrorKey ||= "email_pemohon";
      firstErrorLabel ||= "Email tidak valid";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setStep(fieldToStepMap[firstErrorKey] || 1);

      AlertNotification(
        "Data Belum Lengkap",
        `Mohon isi kolom "${firstErrorLabel}" di Langkah sebelum menyimpan.`,
        "warning",
        4000,
        false
      );

      setIsSubmitting(false);
      return;
    }

    // ================== SUBMIT ==================
    try {
      const submissionData = new FormData();
      submissionData.append("kategori_lingkup", "EKSTERNAL");
      submissionData.append("id_opd", String(selectedOpd.id_opd));
      submissionData.append("status_proses", "Baru");
      submissionData.append("id_jenis_pelayanan", String(selectedJenisLayanan.id_jenis_pelayanan));
      submissionData.append("nama_pemohon", form.nama_pemohon);
      submissionData.append("nip_pemohon", form.nip_pemohon || "");
      submissionData.append("nomor_hp_pemohon", form.nomor_hp_pemohon);
      submissionData.append("email_pemohon", form.email_pemohon);
      submissionData.append("judul_pengajuan", form.judul_pengajuan);
      submissionData.append("deskripsi_singkat", form.deskripsi_singkat);
      submissionData.append("periode_mulai", form.periode_mulai!);
      submissionData.append("periode_selesai", form.periode_selesai!);

      // Dokumen opsional - hanya kirim jika ada file
      selectedFiles.forEach(file => {
        submissionData.append("dokumen_pengajuan_path", file);
      });

      await api.post("/pengajuan", submissionData);

      // ⏱️ COOLDOWN 10 MENIT
      const userId = getUserIdFromCookie();
      if (userId) {
        const endTime = Date.now() + 10 * 60 * 1000;
        localStorage.setItem(`cooldownEndTime_pengajuan_${userId}`, String(endTime));
        setCooldownEndTime(endTime);
      }

      AlertNotification("Berhasil Disimpan", "Pengajuan berhasil disimpan.", "success", 2000, false);
      router.push("/opd/dashboard/pengajuan-opd");

    } catch (error) {
      console.error(error);
      AlertNotification("Gagal Menyimpan", "Terjadi kesalahan saat menyimpan data.", "error", 4000, false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="px-4 py-1 w-full">
      {/* --- Breadcrumb --- */}
      <div className="mb-8 mt-2 px-1">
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
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">Eksternal</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
        <Card className="bg-white border border-gray-200 overflow-hidden shadow-md">
          <CardHeader className="bg-white p-6 border-b">
            <CardTitle className="text-2xl font-bold text-gray-900 flex items-center justify-center gap-2">
              Formulir Pengajuan Eksternal
            </CardTitle>
            <CardDescription className="text-center">
              Lengkapi data layanan dan identitas instansi Anda untuk mengajukan permohonan.
            </CardDescription>
          </CardHeader>

          <CardContent className="bg-white p-6 md:p-8">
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

            <form onSubmit={handleSubmit }>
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

                      {/* Comboboxes yang diganti dengan Select */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* OPD Select dengan Search */}
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold text-[#24364B]">
                            Target OPD <span className="text-red-500">*</span>
                          </Label>
                          <Popover open={opdPopoverOpen} onOpenChange={setOpdPopoverOpen}>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                className={cn(
                                  "w-full justify-between h-[46px]",
                                  !selectedOpd && "text-muted-foreground",
                                  errors.id_opd && "border-red-500 ring-1 ring-red-500"
                                )}
                              >
                                {selectedOpd ? selectedOpd.nama_opd : "Pilih OPD tujuan..."}
                                <ChevronUp className={cn("ml-2 h-4 w-4 shrink-0 opacity-50 transition-transform", opdPopoverOpen ? "rotate-180" : "")} />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[400px] p-0">
                              <Command>
                                <CommandInput placeholder="Cari OPD..." />
                                <CommandEmpty>Tidak ditemukan OPD.</CommandEmpty>
                                <CommandGroup className="max-h-[300px] overflow-y-auto">
                                  {opdList.map((opd) => (
                                    <CommandItem
                                      key={opd.id_opd}
                                      value={`${opd.nama_opd} ${opd.singkatan} ${opd.kode_opd}`}
                                      onSelect={() => {
                                        handleOpdSelect(opd);
                                        setOpdPopoverOpen(false);
                                      }}
                                      className="cursor-pointer"
                                    >
                                      <div className="flex flex-col">
                                        <span className="font-medium">{opd.nama_opd}</span>
                                      </div>
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          {errors.id_opd && <p className="text-xs text-red-500">OPD wajib dipilih.</p>}
                        </div>

                        {/* Jenis Layanan Select dengan Search */}
                        <div className="space-y-2">
                          <Label className="text-sm font-semibold text-[#24364B]">
                            Jenis Layanan <span className="text-red-500">*</span>
                          </Label>
                          <Popover open={jenisLayananPopoverOpen} onOpenChange={setJenisLayananPopoverOpen}>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                disabled={!selectedOpd}
                                className={cn(
                                  "w-full justify-between h-[46px]",
                                  !selectedJenisLayanan && "text-muted-foreground",
                                  errors.id_jenis_pelayanan && "border-red-500 ring-1 ring-red-500"
                                )}
                              >
                                {selectedJenisLayanan ? selectedJenisLayanan.nama_standar : selectedOpd ? "Pilih jenis layanan..." : "Pilih OPD terlebih dahulu"}
                                <ChevronUp className={cn("ml-2 h-4 w-4 shrink-0 opacity-50 transition-transform", jenisLayananPopoverOpen ? "rotate-180" : "")} />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[400px] p-0">
                              <Command>
                                <CommandInput placeholder="Cari jenis layanan..." />
                                <CommandEmpty>
                                  {jenisLayananList.length === 0 && selectedOpd 
                                    ? "Tidak ada layanan yang tersedia untuk OPD ini" 
                                    : "Tidak ditemukan jenis layanan"}
                                </CommandEmpty>
                                <CommandGroup className="max-h-[300px] overflow-y-auto">
                                  {jenisLayananList.map((jenis) => (
                                    <CommandItem
                                      key={jenis.id_jenis_pelayanan}
                                      value={jenis.nama_standar}
                                      onSelect={() => {
                                        handleJenisLayananSelect(jenis);
                                        setJenisLayananPopoverOpen(false);
                                      }}
                                      className="cursor-pointer"
                                    >
                                      <div className="flex flex-col">
                                        <span className="font-medium">{jenis.nama_standar}</span>
                                      </div>
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          {errors.id_jenis_pelayanan && <p className="text-xs text-red-500">Jenis layanan wajib dipilih.</p>}
                        </div>
                      </div>

                      {/* Judul & Deskripsi */}
                      <div className="space-y-4">
                        <FormField label="Judul / Perihal" name="judul_pengajuan" error={errors.judul_pengajuan} ref={(el) => { inputRefs.current["judul_pengajuan"] = el; }}>
                          <Input
                            type="text"
                            placeholder="Contoh: Permohonan Data Statistik Sektoral"
                            className="w-full h-[46px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={form.judul_pengajuan} onChange={handleInputChange}
                          />
                        </FormField>

                        <FormField label="Deskripsi Singkat" name="deskripsi_singkat" error={errors.deskripsi_singkat} ref={(el) => { inputRefs.current["deskripsi_singkat"] = el; }}>
                          <Textarea
                            rows={3}
                            placeholder="Jelaskan tujuan dan detail kebutuhan..."
                            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={form.deskripsi_singkat} onChange={handleInputChange}
                          />
                        </FormField>
                      </div>

                      {/* Tanggal (Date Pickers) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 p-4 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                        {/* 1. TANGGAL MULAI */}
                        <div className="space-y-2">
                          <Label className={`text-sm font-semibold ${errors.periode_mulai ? "text-red-600" : "text-[#24364B]"}`}>
                            1. Tanggal Mulai <span className="text-red-500">*</span>
                          </Label>
                          <Popover open={isCalendarMulaiOpen} onOpenChange={setIsCalendarMulaiOpen}>
                            <PopoverTrigger asChild>
                              <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-white border-gray-300 h-[46px] hover:bg-white group", errors.periode_mulai && "border-red-500 bg-red-50 ring-1 ring-red-500", !form.periode_mulai && "text-muted-foreground")}>
                                <div className="flex items-center"><CalendarIcon className={`mr-2 h-4 w-4 transition-colors group-hover:text-blue-600 ${isCalendarMulaiOpen ? "text-blue-600" : "text-gray-500"}`} /> {form.periode_mulai ? format(new Date(form.periode_mulai), "dd/MM/yyyy") : "Pilih tanggal"}</div>
                                <ChevronUp className={`h-4 w-4 opacity-50 transition-transform duration-200 ${isCalendarMulaiOpen ? "rotate-180" : ""}`} />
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
                          {errors.periode_mulai && <p className="text-xs text-red-500">Wajib diisi.</p>}
                        </div>

                        {/* 2. TANGGAL SELESAI */}
                        <div className="space-y-2">
                          <Label className={`text-sm font-semibold ${errors.periode_selesai ? "text-red-600" : "text-[#24364B]"}`}>
                            2. Tanggal Selesai <span className="text-red-500">*</span>
                          </Label>
                          <Popover open={isCalendarSelesaiOpen} onOpenChange={setIsCalendarSelesaiOpen}>
                            <PopoverTrigger asChild>
                              <Button variant={"outline"} className={cn("w-full justify-between text-left font-normal bg-white border-gray-300 h-[46px] hover:bg-white group", errors.periode_selesai && "border-red-500 bg-red-50 ring-1 ring-red-500", !form.periode_selesai && "text-muted-foreground")}>
                                <div className="flex items-center"><CalendarIcon className={`mr-2 h-4 w-4 transition-colors group-hover:text-blue-600 ${isCalendarSelesaiOpen ? "text-blue-600" : "text-gray-500"}`} /> {form.periode_selesai ? format(new Date(form.periode_selesai), "dd/MM/yyyy") : "Pilih tanggal"}</div>
                                <ChevronUp className={`h-4 w-4 opacity-50 transition-transform duration-200 ${isCalendarSelesaiOpen ? "rotate-180" : ""}`} />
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
                          {errors.periode_selesai && <p className="text-xs text-red-500">Wajib diisi.</p>}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === STEP 2: DATA DIRI & DOKUMEN === */}
                  {step === 2 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 space-y-5">
                      <h3 className="text-xl font-bold text-[#24364B] border-b pb-4">Data Diri & Dokumen</h3>

                      {/* --- DATA DIRI FIELDS --- */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <FormField 
                          label="Nama Lengkap" 
                          name="nama_pemohon" 
                          error={errors.nama_pemohon} 
                          ref={(el) => { inputRefs.current["nama_pemohon"] = el; }}
                        >
                          <Input 
                            type="text" 
                            className="w-full h-[46px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                            value={form.nama_pemohon} 
                            onChange={handleInputChange} 
                            placeholder="Masukkan nama lengkap"
                          />
                        </FormField>
                        <FormField 
                          label="NIP / NIK" 
                          name="nip_pemohon" 
                          error={errors.nip_pemohon} 
                          required={false} // OPSIONAL
                          ref={(el) => { inputRefs.current["nip_pemohon"] = el; }}
                        >
                          <Input 
                            type="text" 
                            className="w-full h-[46px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                            value={form.nip_pemohon} 
                            onChange={handleInputChange} 
                            placeholder="Masukkan NIP/NIK (opsional)"
                          />
                        </FormField>
                        <FormField 
                          label="Nomor HP / WA" 
                          name="nomor_hp_pemohon" 
                          error={errors.nomor_hp_pemohon} 
                          ref={(el) => { inputRefs.current["nomor_hp_pemohon"] = el; }}
                        >
                          <Input 
                            type="text" 
                            className="w-full h-[46px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                            value={form.nomor_hp_pemohon} 
                            onChange={handleInputChange} 
                            placeholder="Contoh: +6281234567890"
                          />
                        </FormField>
                        <FormField 
                          label="Email" 
                          name="email_pemohon" 
                          error={errors.email_pemohon} 
                          ref={(el) => { inputRefs.current["email_pemohon"] = el; }}
                        >
                          <Input 
                            type="email" 
                            className="w-full h-[46px] rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" 
                            value={form.email_pemohon} 
                            onChange={handleInputChange} 
                            placeholder="contoh@email.com"
                          />
                        </FormField>
                      </div>

                      {/* --- UPLOAD SECTION (LAMPIRAN PENDUKUNG - OPSIONAL) --- */}
                      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mt-6">
                        <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">
                          Lampiran Pendukung <span className="text-sm font-normal text-gray-500">(Opsional)</span>
                        </h3>

                        <div className="space-y-4">
                          <label className="text-sm font-semibold block text-[#24364B]">
                            File Pendukung (Dokumen Pengajuan)
                          </label>

                          {/* --- 1. AREA DRAG & DROP --- */}
                          <div
                            onDragEnter={handleDrag}
                            onDragOver={handleDrag}
                            onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setDragActive(false); }}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`flex flex-col items-center justify-center w-full border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200
                              ${dragActive ? "border-blue-500 bg-blue-50 py-10" : "border-gray-300 bg-gray-50 hover:bg-gray-100 py-6"}
                              ${selectedFiles && selectedFiles.length > 0 ? "h-32" : "h-48"}
                            `}
                          >
                            <div className="flex flex-col items-center justify-center text-center px-4">
                              <UploadCloud className={`w-8 h-8 mb-2 ${dragActive ? "text-blue-500" : "text-gray-400"}`} />
                              <p className="mb-1 text-sm font-medium text-gray-700">
                                <span className="text-blue-600 hover:underline">Klik untuk tambah file</span> atau drag & drop
                              </p>
                              <p className="text-xs text-gray-500">
                                PDF, JPG, PNG, WEBP (Opsional)
                              </p>
                            </div>

                            {/* Input Multiple */}
                            <input
                              ref={fileInputRef}
                              type="file"
                              multiple
                              accept={ALLOWED_TYPES.join(",")}
                              className="hidden"
                              onChange={(e) => {
                                if (e.target.files && e.target.files.length > 0) {
                                  Array.from(e.target.files).forEach(file => processFile(file));
                                }
                              }}
                            />
                          </div>

                          {/* Info bahwa dokumen opsional */}
                          <p className="text-xs text-gray-500 text-center">
                            Dokumen pendukung bersifat opsional, Anda bisa mengunggah file jika diperlukan.
                          </p>

                          {/* --- 2. LIST FILE YANG DIPILIH --- */}
                          <AnimatePresence>
                            {selectedFiles && selectedFiles.length > 0 && (
                              <div className="grid grid-cols-1 gap-3 mt-4">
                                {selectedFiles.map((file, index) => (
                                  <motion.div
                                    key={`${file.name}-${index}`}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow"
                                  >
                                    <div className="flex items-center space-x-3 overflow-hidden">
                                      {/* Icon */}
                                      <div className={`p-2 rounded-lg flex-shrink-0 ${file.type === "application/pdf" ? "bg-red-100 text-red-600" : "bg-blue-100 text-blue-600"}`}>
                                        {file.type === "application/pdf" ? <FileText className="w-5 h-5" /> : <ImageIcon className="w-5 h-5" />}
                                      </div>

                                      {/* Info File */}
                                      <div className="min-w-0 flex-1">
                                        <p className="text-sm font-semibold text-gray-900 truncate">
                                          {file.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                          {(file.size / (1024 * 1024)).toFixed(2)} MB
                                        </p>
                                      </div>
                                    </div>

                                    {/* Tombol Aksi */}
                                    <div className="flex items-center gap-1 flex-shrink-0 ml-3">
                                      <button
                                        type="button"
                                        onClick={() => handlePreviewFile(file)}
                                        className="p-1.5 text-gray-500 bg-gray-50 rounded-md hover:bg-blue-50 hover:text-blue-600 transition-colors"
                                        title="Lihat"
                                      >
                                        <Eye className="w-4 h-4" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => removeFile(index)}
                                        className="p-1.5 text-gray-500 bg-gray-50 rounded-md hover:bg-red-50 hover:text-red-600 transition-colors"
                                        title="Hapus"
                                      >
                                        <X className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </motion.div>
                                ))}
                              </div>
                            )}
                          </AnimatePresence>

                          {/* Info Total File */}
                          {selectedFiles && selectedFiles.length > 0 && (
                            <p className="text-right text-xs text-gray-500 mt-2">
                              Total: {selectedFiles.length} file terpilih
                            </p>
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
                        <h3 className="text-xl font-bold text-[#24364B]">Konfirmasi Pengajuan</h3>
                        <p className="text-gray-500">Pastikan seluruh data yang Anda masukkan sudah benar sebelum mengirim.</p>
                      </div>

                      <div className="bg-gray-50 p-4 rounded-lg text-left text-sm space-y-2 border">
                        <p><span className="font-semibold">OPD Tujuan:</span> {selectedOpd?.nama_opd}</p>
                        <p><span className="font-semibold">Layanan:</span> {selectedJenisLayanan?.nama_standar}</p>
                        <p><span className="font-semibold">Judul:</span> {form.judul_pengajuan}</p>
                        <p><span className="font-semibold">Pemohon:</span> {form.nama_pemohon}</p>
                        <p><span className="font-semibold">NIP/NIK:</span> {form.nip_pemohon || "-"}</p>
                        <p><span className="font-semibold">HP:</span> {form.nomor_hp_pemohon}</p>
                        <p><span className="font-semibold">Email:</span> {form.email_pemohon}</p>
                        <p><span className="font-semibold">Berkas:</span> {selectedFiles.length > 0 ? `${selectedFiles.length} file` : "Tidak ada file"}</p>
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
                  border border-gray-300 text-gray-800 bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 
                  shadow-sm hover:shadow-md hover:scale-[1.02]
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
                      text-white bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 
                      shadow-lg shadow-blue-500/30 hover:shadow-xl hover:shadow-blue-500/50 hover:scale-[1.02]"
                    >
                      Lanjut
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                    </Button>
                  )}

                  {/* TOMBOL SIMPAN (Jika step === 3) */}
                  {step === 3 && (
                    <Button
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