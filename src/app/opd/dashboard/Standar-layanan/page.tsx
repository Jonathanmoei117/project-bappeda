"use client";

"use client";

import React, { useState, useEffect, useRef } from "react";

import api from "@/lib/axios";
import { Toaster } from "react-hot-toast";
import Cookies from "js-cookie";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  ArrowLeft,
  ArrowRight,
  Send,
  UploadCloud,
  Image as ImageIcon,
  FileText,
  House,
  Eye,
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/app/ui/card";
import { AlertNotification } from "@/app/ui/Alert";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";
import { Input } from "@/app/ui/input";
import { Textarea } from "@/app/ui/textarea";
import { Button } from "@/app/ui/button";
import { JenisPelayanan } from "@/types/layanan";
import { Label } from "@/app/ui/label";


interface ApiErrorResponse {
  error?: string;
  message?: string;
}

// Interface tiruan untuk Axios Error
interface AxiosErrorType {
  response?: {
    data?: ApiErrorResponse;
    status?: number; // Opsional: berguna kalau mau cek status 403/401/500
  };
  message?: string;
}

function isAxiosError(error: unknown): error is AxiosErrorType {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  );
}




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
    <Label
      htmlFor={name}
      className={`text-sm font-semibold ${error ? "text-red-600" : "text-[#24364B]"}`}
    >
      {label} <span className="text-red-500">*</span>
    </Label>
    {React.cloneElement(children, {
      id: name,
      ref: (el: HTMLInputElement | HTMLTextAreaElement | null) => {
        if (typeof ref === "function") {
          ref(el);
        } else if (ref && "current" in ref) {
          (ref as { current: HTMLInputElement | HTMLTextAreaElement | null }).current = el;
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


type JenisPelayananFormData = Partial<
  Omit<
    JenisPelayanan,
    "id_jenis_pelayanan" | "created_at" | "opd" | "validator_pemda"
  >
>;


interface UserCookie {
  id: number;
  id_opd: number;
  IdOpd?: number;
}

const MAX_FILE_SIZE = 100 * 1024 * 1024;
const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/webp"
];


export default function FormPengajuanLayanan() {

  const [formData, setFormData] = useState<JenisPelayananFormData>({
    id_opd: 0,
    nama_standar: "",
    dasar_hukum: "",
    persyaratan: "",
    sistem_mekanisme_prosedur_path: "",
    waktu_pelayanan: "",
    biaya_tarif: "",
    produk_pelayanan: "",
    fasilitas: "",
    kompetensi_pelaksana: "",
    pengawasan_internal: "",
    jumlah_pelaksana: 0,
    jaminan_pelayanan: "",
    saran_dan_masukan: "",
    jaminan_keamanan: "",
    evaluasi_kinerja: "",
  });
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [step, setStep] = useState(1); // Mulai dari Langkah 1
  const [cooldownEndTime, setCooldownEndTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState("");
  const inputRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const fieldToStepMap: Record<string, number> = {
    // Step 1
    nama_standar: 1, dasar_hukum: 1, persyaratan: 1, waktu_pelayanan: 1, biaya_tarif: 1, produk_pelayanan: 1,
    // Step 2
    fasilitas: 2, kompetensi_pelaksana: 2, pengawasan_internal: 2, jumlah_pelaksana: 2,
    // Step 3
    jaminan_pelayanan: 3, saran_dan_masukan: 3, jaminan_keamanan: 3, evaluasi_kinerja: 3
  };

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
    const userData = Cookies.get("user_info");
    console.log("Isi Cookie user_info:", userData);

    if (userData) {
      try {
        const parsed: UserCookie = JSON.parse(userData);
        // Coba baca dari id_opd (kecil) atau IdOpd (besar) untuk jaga-jaga
        const opdId = parsed.id_opd || parsed.IdOpd;
        if (opdId) {
          setFormData((prev) => ({ ...prev, id_opd: Number(opdId) }));
        }
      } catch (err) {
        console.error("Gagal parse cookie user_info:", err);
      }
    }
  }, []);

  useEffect(() => {
    const userId = getUserIdFromCookie();
    if (!userId) return;

    // Key unik per user agar timer tidak bentrok antar user di browser sama
    const dynamicKey = `cooldownEndTime_user_${userId}`;
    const savedEndTime = localStorage.getItem(dynamicKey);

    if (savedEndTime) {
      const endTime = parseInt(savedEndTime, 10);
      if (endTime > Date.now()) {
        setCooldownEndTime(endTime);
      } else {
        localStorage.removeItem(dynamicKey); // Hapus jika sudah expired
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
      const dynamicKey = `cooldownEndTime_user_${userId}`;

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
    updateTimer(); // Jalankan langsung sekali
    return () => clearInterval(intervalId);
  }, [cooldownEndTime]);


  const processFiles = (files: FileList | File[]) => {
    const validFiles: File[] = [];
    const incomingFiles = Array.from(files);

    // 1. Loop semua file yang masuk
    incomingFiles.forEach((file) => {
      // Cek Ukuran per file (100MB)
      if (file.size > MAX_FILE_SIZE) {
        AlertNotification("Gagal", `File ${file.name} terlalu besar (Max 100MB)`, "error", 3000, false);
        return;
      }
      // Cek Tipe
      if (!ALLOWED_TYPES.includes(file.type)) {
        AlertNotification("Gagal", `Format ${file.name} tidak didukung`, "error", 3000, false);
        return;
      }

      // Cek Duplikasi (Opsional: agar file sama tidak masuk 2x)
      const isDuplicate = selectedFiles.some(f => f.name === file.name && f.size === file.size);
      if (isDuplicate) {
        // Skip file duplikat (diam-diam atau alert)
        return;
      }

      validFiles.push(file);
    });

    if (validFiles.length > 0) {
      // GABUNGKAN file lama dengan file baru
      setSelectedFiles((prev) => [...prev, ...validFiles]);

      // Reset input value agar bisa pilih file yang sama lagi kalau perlu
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
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    // Ambil list file
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: false }));

    if (name === "biaya_tarif") {
      const formattedValue = value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      setFormData((prev) => ({ ...prev, [name]: formattedValue }));
      return;
    }

    if (name === "jumlah_pelaksana") {
      const cleanValue = value.replace(/[^0-9]/g, "");
      setFormData((prev) => ({ ...prev, [name]: cleanValue === "" ? 0 : Number(cleanValue) }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const nextStep = () => setStep((s) => Math.min(s + 1, 3));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));


  

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // --- A. VALIDASI OPD ID ---
    let currentOpdId = formData.id_opd;

    // Fallback: Cek Cookie jika state kosong
    if (!currentOpdId || currentOpdId === 0) {
      const userData = Cookies.get("user_info");
      if (userData) {
        try {
          const parsed = JSON.parse(userData);
          currentOpdId = parsed.id_opd || parsed.IdOpd || 0;
        } catch (e) { console.error(e); }
      }
    }

    if (!currentOpdId || currentOpdId === 0) {
      AlertNotification("Error", "ID OPD tidak ditemukan di profil Anda.", "error", 3000, false);
      return;
    }

    setIsSubmitting(true);

    // --- B. VALIDASI FIELD REQUIRED ---
    const requiredFields: { key: keyof JenisPelayananFormData; label: string }[] = [
      { key: "nama_standar", label: "Nama Standar" },
      { key: "dasar_hukum", label: "Dasar Hukum" },
      { key: "persyaratan", label: "Persyaratan" },
      { key: "waktu_pelayanan", label: "Waktu Pelayanan" },
      { key: "biaya_tarif", label: "Biaya Tarif" },
      { key: "produk_pelayanan", label: "Produk Pelayanan" },
      { key: "fasilitas", label: "Fasilitas" },
      { key: "kompetensi_pelaksana", label: "Kompetensi Pelaksana" },
      { key: "pengawasan_internal", label: "Pengawasan Internal" },
      { key: "jaminan_pelayanan", label: "Jaminan Pelayanan" },
      { key: "saran_dan_masukan", label: "Saran dan Masukan" },
      { key: "jaminan_keamanan", label: "Jaminan Keamanan" },
      { key: "evaluasi_kinerja", label: "Evaluasi Kinerja" },
    ];

    const newErrors: Record<string, boolean> = {};
    let firstErrorKey = "";
    let firstErrorLabel = "";

    // Loop cek field kosong
    for (const field of requiredFields) {
      const value = formData[field.key];
      if (!value || String(value).trim() === "") {
        newErrors[field.key] = true;
        if (!firstErrorKey) {
          firstErrorKey = field.key as string;
          firstErrorLabel = field.label;
        }
      }
    }

    // Cek Jumlah Pelaksana (Harus angka > 0)
    if (!formData.jumlah_pelaksana || formData.jumlah_pelaksana <= 0) {
      newErrors["jumlah_pelaksana"] = true;
      if (!firstErrorKey) {
        firstErrorKey = "jumlah_pelaksana";
        firstErrorLabel = "Jumlah Pelaksana";
      }
    }

    // JIKA ADA ERROR
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      // Pindah ke step yang ada errornya
      const targetStep = fieldToStepMap[firstErrorKey] || 1;
      if (step !== targetStep) {
        setStep(targetStep);
      }

      AlertNotification(
        "Data Belum Lengkap",
        `Mohon isi kolom "${firstErrorLabel}" di Langkah ${targetStep} sebelum menyimpan.`,
        "warning",
        4000,
        false
      );

      // Auto focus ke input yang error
      setTimeout(() => {
        const ref = inputRefs.current[firstErrorKey];
        if (ref) {
          ref.focus();
          ref.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 300);

      setIsSubmitting(false);
      return;
    }

    // --- C. PERSIAPAN DATA (FORMDATA) ---
    const submissionData = new FormData();
    submissionData.append("id_opd", String(currentOpdId));

    Object.entries(formData).forEach(([key, value]) => {
      // Skip jika value null/undefined, dan skip field file (kita handle manual)
      if (value !== undefined && value !== null && key !== "sistem_mekanisme_prosedur_path") {
        if (key === "biaya_tarif") {
          // Hapus titik ribuan sebelum kirim ke DB (misal "10.000" jadi "10000")
          submissionData.append(key, String(value).replace(/\./g, ""));
        } else {
          submissionData.append(key, String(value));
        }
      }
    });

    // Append File (Jika ada)
    if (selectedFiles.length > 0) {
      selectedFiles.forEach((file) => {
        submissionData.append("sistem_mekanisme_prosedur_path", file);
      });
    }
    console.log("🚀 === SEDANG MENGIRIM DATA === 🚀");
    for (const pair of submissionData.entries()) {
      console.log(pair[0] + ', ' + pair[1]);
    }
    // --- D. API CALL (Menggunakan Instance 'api') ---
    try {
      // PENTING: Gunakan 'api.post' bukan 'axios.post'. 
      // Instance 'api' sudah membawa credentials & base URL.
      await api.post("/standar-pelayanan", submissionData);

      AlertNotification("Berhasil Disimpan", "Data pelayanan telah tersimpan.", "success", 2000, false);

      // --- E. RESET FORM SETELAH SUKSES ---
      setFormData({
        id_opd: formData.id_opd, // Pertahankan ID OPD
        nama_standar: "", dasar_hukum: "", persyaratan: "", sistem_mekanisme_prosedur_path: "",
        waktu_pelayanan: "", biaya_tarif: "", produk_pelayanan: "", fasilitas: "",
        kompetensi_pelaksana: "", pengawasan_internal: "", jumlah_pelaksana: 0,
        jaminan_pelayanan: "", saran_dan_masukan: "", jaminan_keamanan: "", evaluasi_kinerja: "",
      });

      setSelectedFiles([]); // Reset File
      if (fileInputRef.current) fileInputRef.current.value = ""; // Reset Input File HTML
      setStep(1); // Kembali ke langkah 1

      // Set Cooldown
      const userId = getUserIdFromCookie();
      if (userId) {
        const COOLDOWN_MENIT = 10;
        const endTime = Date.now() + COOLDOWN_MENIT * 60 * 1000;
        const dynamicKey = `cooldownEndTime_user_${userId}`;
        localStorage.setItem(dynamicKey, String(endTime));
        setCooldownEndTime(endTime);
      }

    } catch (error: unknown) {
      console.error("Submit error:", error);
      let errorMessage = "Terjadi kesalahan koneksi server.";

      // Type-Safe Error Handling
      if (isAxiosError(error)) {
        // Ambil pesan dari response backend Go (JSON: { error: "...", message: "..." })
        errorMessage = error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          errorMessage;

        // Handle 403 Forbidden Spesifik
        if (error.response?.status === 403) {
          errorMessage = "Akses Ditolak (403): Session mungkin berakhir. Silakan login ulang.";
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }

      AlertNotification("Gagal Menyimpan", `Gagal: ${errorMessage}`, "error", 4000, false);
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
                <House className="w-5 h-5" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Tambah Layanan
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full"
      >
        <Card className="bg-white border border-gray-200 overflow-hidden shadow-lg rounded-lg">
          <CardHeader className="bg-white border-b border-gray-200 p-6">
            <CardTitle className="text-2xl font-bold text-gray-800">
              Tambah Standar Pelayanan Baru
            </CardTitle>
            <CardDescription className="text-gray-600">
              Daftarkan standar pelayanan baru untuk OPD Anda. Pastikan semua data terisi dengan benar.
            </CardDescription>
          </CardHeader>

          <CardContent className="bg-white p-6 md:p-8">

            {/* --- PROGRESS INDICATOR --- */}
            <div className="mb-8">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-blue-600">
                  Langkah {step} dari 3
                </span>
                <span className="text-sm text-gray-500 font-medium">
                  {step === 1 ? "Informasi Dasar" : step === 2 ? "Detail Pelaksanaan" : "Lampiran Pendukung"}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${(step / 3) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* --- FORM START --- */}
            <form id="form-layanan" onSubmit={handleSubmit} className="space-y-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                >

                  {/* === LANGKAH 1: INFORMASI DASAR === */}
                  {step === 1 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">
                        Informasi Dasar
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="md:col-span-2">
                          <FormField label="1. Nama Standar" name="nama_standar" error={errors.nama_standar} ref={(el) => { if (el) inputRefs.current["nama_standar"] = el; }}>
                            <Input
                              type="text"
                              name="nama_standar"
                              value={formData.nama_standar}
                              onChange={handleChange}

                              placeholder="Masukkan Nama Standar"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Penerbitan Surat Izin Usaha Mikro</p>
                        </div>
                        <div>
                          <FormField label="2. Dasar Hukum" error={errors.dasar_hukum} name="dasar_hukum" ref={(el) => { if (el) inputRefs.current["dasar_hukum"] = el; }}>
                            <Textarea
                              name="dasar_hukum"
                              value={formData.dasar_hukum}
                              onChange={handleChange}
                              rows={2}

                              placeholder="Masukkan Dasar Hukum"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Peraturan Pemerintah No. 7 Tahun 2021...</p>
                        </div>
                        <div>
                          <FormField label="3. Persyaratan" error={errors.persyaratan} name="persyaratan" ref={(el) => { if (el) inputRefs.current["persyaratan"] = el; }}>
                            <Textarea
                              name="persyaratan"
                              value={formData.persyaratan}
                              onChange={handleChange}
                              rows={2}

                              placeholder="Masukkan Persyaratan"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: - Fotokopi KTP Pemohon - Pas Foto Berwarna 4x6...</p>
                        </div>
                        <div>
                          <FormField label="4. Waktu Pelayanan" error={errors.waktu_pelayanan} name="waktu_pelayanan" ref={(el) => { if (el) inputRefs.current["waktu_pelayanan"] = el; }}>
                            <Input
                              type="text"
                              name="waktu_pelayanan"
                              value={formData.waktu_pelayanan}
                              onChange={handleChange}

                              placeholder="Masukkan Waktu Pelayanan"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: 3 Hari Kerja</p>
                        </div>
                        <div>
                          <FormField label="5. Biaya Tarif" error={errors.biaya_tarif} name="biaya_tarif" ref={(el) => { if (el) inputRefs.current["biaya_tarif"] = el; }}>
                            <div className="relative w-full">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium pointer-events-none">Rp.</span>
                              <Input
                                type="text"
                                name="biaya_tarif"
                                value={formData.biaya_tarif}
                                onChange={handleChange}
                                className="pl-10"
                                placeholder="0"
                              />
                            </div>
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Ketik 0 jika gratis</p>
                        </div>
                        <div className="md:col-span-2">
                          <FormField label="6. Produk Pelayanan" error={errors.produk_pelayanan} name="produk_pelayanan" ref={(el) => { if (el) inputRefs.current["produk_pelayanan"] = el; }}>
                            <Input
                              type="text"
                              name="produk_pelayanan"
                              value={formData.produk_pelayanan}
                              onChange={handleChange}

                              placeholder="Masukkan Produk Pelayanan"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Dokumen Resmi Izin Usaha</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === LANGKAH 2: DETAIL PELAKSANAAN === */}
                  {step === 2 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">
                        Standar Internal, Pelaksana & Evaluasi
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <FormField label="7. Fasilitas" error={errors.fasilitas} name="fasilitas" ref={(el) => { if (el) inputRefs.current["fasilitas"] = el; }}>
                            <Textarea
                              name="fasilitas"
                              value={formData.fasilitas}
                              onChange={handleChange}
                              rows={2}

                              placeholder="Masukkan Fasilitas"
                            />
                          </FormField>
                        </div>
                        <div>
                          <FormField label="8. Kompetensi Pelaksana" error={errors.kompetensi_pelaksana} name="kompetensi_pelaksana" ref={(el) => { if (el) inputRefs.current["kompetensi_pelaksana"] = el; }}>
                            <Textarea
                              name="kompetensi_pelaksana"
                              value={formData.kompetensi_pelaksana}
                              onChange={handleChange}
                              rows={2}

                              placeholder="Masukkan Kompetensi Pelaksana"
                            />
                          </FormField>
                        </div>
                        <div>
                          <FormField label="9. Pengawasan Internal" error={errors.pengawasan_internal} name="pengawasan_internal" ref={(el) => { if (el) inputRefs.current["pengawasan_internal"] = el; }}>
                            <Textarea
                              name="pengawasan_internal"
                              value={formData.pengawasan_internal}
                              onChange={handleChange}
                              rows={2}

                              placeholder="Masukkan Pengawasan Internal"
                            />
                          </FormField>
                        </div>
                        <div>
                          <FormField label="10. Jumlah Pelaksana" error={errors.jumlah_pelaksana} name="jumlah_pelaksana" ref={(el) => { if (el) inputRefs.current["jumlah_pelaksana"] = el; }}>
                            <Input
                              type="text"
                              inputMode="numeric"
                              name="jumlah_pelaksana"
                              value={formData.jumlah_pelaksana}
                              onChange={handleChange}

                              placeholder="Masukkan Jumlah Pelaksana (Angka)"
                            />
                          </FormField>
                        </div>
                        <div>
                          <FormField label="11. Jaminan Pelayanan" error={errors.jaminan_pelayanan} name="jaminan_pelayanan" ref={(el) => { if (el) inputRefs.current["jaminan_pelayanan"] = el; }}>
                            <Textarea
                              name="jaminan_pelayanan"
                              value={formData.jaminan_pelayanan}
                              onChange={handleChange}
                              rows={2}

                              placeholder="Masukkan Jaminan Pelayanan"
                            />
                          </FormField>
                        </div>
                        <div>
                          <FormField label="12. Saran dan Masukan" error={errors.saran_dan_masukan} name="saran_dan_masukan" ref={(el) => { if (el) inputRefs.current["saran_dan_masukan"] = el; }}>
                            <Textarea
                              name="saran_dan_masukan"
                              value={formData.saran_dan_masukan}
                              onChange={handleChange}
                              rows={2}

                              placeholder="Masukkan Saran dan Masukan"
                            />
                          </FormField>
                        </div>
                        <div>
                          <FormField label="13. Jaminan Keamanan" error={errors.jaminan_keamanan} name="jaminan_keamanan" ref={(el) => { if (el) inputRefs.current["jaminan_keamanan"] = el; }}>
                            <Textarea
                              name="jaminan_keamanan"
                              value={formData.jaminan_keamanan}
                              onChange={handleChange}
                              rows={2}

                              placeholder="Masukkan Jaminan Keamanan"
                            />
                          </FormField>
                        </div>
                        <div>
                          <FormField label="14. Evaluasi Kinerja" error={errors.evaluasi_kinerja} name="evaluasi_kinerja" ref={(el) => { if (el) inputRefs.current["evaluasi_kinerja"] = el; }}>
                            <Textarea
                              name="evaluasi_kinerja"
                              value={formData.evaluasi_kinerja}
                              onChange={handleChange}
                              rows={2}

                              placeholder="Masukkan Evaluasi Kinerja"
                            />
                          </FormField>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === LANGKAH 3: LAMPIRAN (MULTIPLE FILE UPLOAD) === */}
                  {step === 3 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">
                        Lampiran Pendukung
                      </h3>

                      <div className="space-y-4">
                        <label className="text-sm font-semibold text-[#24364B] block">
                          15. File Pendukung (Sistem, Mekanisme & Prosedur)
                        </label>

                        <div className="p-4 bg-blue-50 border border-blue-200 rounded-md mb-4">
                          <p className="text-sm text-blue-800 flex items-start">
                            <span className="mr-2">ℹ️</span>
                            <span>
                              Anda dapat mengunggah <strong>banyak file</strong> sekaligus (PDF/Gambar).
                              Ukuran max <strong>100MB per file</strong>.
                            </span>
                          </p>
                        </div>

                        {/* --- 1. AREA DRAG & DROP (SELALU MUNCUL) --- */}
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
                            <p className="text-xs text-gray-500">
                              PDF, JPG, PNG, WEBP
                            </p>
                          </div>

                          {/* Input Multiple */}
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple // <--- KUNCI AGAR BISA PILIH BANYAK DI JENDELA FILE
                            accept="application/pdf, image/png, image/jpeg, image/jpg, image/webp"
                            className="hidden"
                            onChange={(e) => e.target.files && processFiles(e.target.files)}
                          />
                        </div>

                        {/* --- 2. LIST FILE YANG DIPILIH --- */}
                        <AnimatePresence>
                          {selectedFiles.length > 0 && (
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
                        {selectedFiles.length > 0 && (
                          <p className="text-right text-xs text-gray-500 mt-2">
                            Total: {selectedFiles.length} file terpilih
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                </motion.div>
              </AnimatePresence>

              {/* --- FOOTER BUTTONS --- */}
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
                  {step < 3 ? (
                    <Button
                      type="button"
                      onClick={nextStep}
                      className="group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg 
                      text-white  bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500  shadow-lg shadow-blue-500/30 shadow-md hover:shadow-lg hover:-translate-y-0.5"
                    >
                      Lanjut
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                    </Button>
                  ) : (
                    <button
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