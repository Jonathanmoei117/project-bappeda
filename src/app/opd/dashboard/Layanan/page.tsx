"use client";

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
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
import { JenisPelayanan } from "@/types/layanan";
import { AlertNotification } from "@/app/ui/Alert";

import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";

// =======================================================
// === KOMPONEN BANTUAN STYLE (TYPE SAFE) ===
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
      className={`text-sm font-semibold ${error ? "text-red-600" : "text-[#24364B]"
        }`}
    >
      {label} <span className="text-red-500">*</span>
    </label>
    {React.cloneElement(children, {
      id: name,
      ref: (el: HTMLInputElement | HTMLTextAreaElement | null) => {
        if (typeof ref === "function") {
          ref(el);
        } else if (ref && "current" in ref) {
          (
            ref as React.MutableRefObject<
              HTMLInputElement | HTMLTextAreaElement | null
            >
          ).current = el;
        }
      },
      className: `${children.props.className || ""} ${error ? "border-red-500 ring-1 ring-red-500 bg-red-50" : ""
        }`,
    } as React.HTMLAttributes<HTMLElement>)}
    {error && (
      <p className="text-xs text-red-500 mt-1">Kolom ini wajib diisi.</p>
    )}
  </div>
));
FormField.displayName = "FormField";
const inputStyle = "w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#67A1CA] focus:border-[#67A1CA] block p-3 transition-all duration-200 outline-none";

const textareaStyle = "w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#67A1CA] focus:border-[#67A1CA] block p-3 transition-all duration-200 outline-none resize-y";

// Tipe Data
type JenisPelayananFormData = Partial<
  Omit<
    JenisPelayanan,
    "id_jenis_pelayanan" | "created_at" | "opd" | "validator_pemda"
  >
>;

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

const MAX_PDF_SIZE = 50 * 1024 * 1024;
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;

const numberInputStyle = `
  input[type=number]::-webkit-inner-spin-button,
  input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
  input[type=number] { -moz-appearance: textfield; }
`;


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

  const [selectedPdfFiles, setSelectedPdfFiles] = useState<File[]>([]);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [cooldownEndTime, setCooldownEndTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState("");

  const [dragActivePdf, setDragActivePdf] = useState(false);
  const [dragActiveImage, setDragActiveImage] = useState(false);

  const inputRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});
  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const fieldToStepMap: Record<string, number> = {
    nama_standar: 1, dasar_hukum: 1, persyaratan: 1, waktu_pelayanan: 1, biaya_tarif: 1, produk_pelayanan: 1,
    fasilitas: 2, kompetensi_pelaksana: 2, pengawasan_internal: 2, jumlah_pelaksana: 2,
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

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  useEffect(() => {
    const userData = Cookies.get("user_info");
    console.log("Isi Cookie user_info:", userData);
    if (userData) {
      try {
        const parsed: UserCookie = JSON.parse(userData);
        console.log("Parsed Data:", parsed);
        if (parsed.id_opd) {
          setFormData((prev) => ({ ...prev, id_opd: Number(parsed.id_opd) }));
        }
      } catch (err) {
        console.error("Gagal parse cookie user_info:", err);
      }
    }
  }, []);

  const handlePreviewFile = (file: File | null) => {
    if (file) {
      const fileURL = URL.createObjectURL(file);
      window.open(fileURL, "_blank");
    }
  };

  const handleDragOverPdf = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActivePdf(true);
  };
  const handleDragLeavePdf = () => setDragActivePdf(false);
  const handleDropPdf = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActivePdf(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      handlePdfFileSelect(file);
    } else {
      AlertNotification("Format Salah", "Hanya file PDF yang diperbolehkan.", "error", 3000, false);
    }
  };

  const handleDragOverImage = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActiveImage(true);
  };
  const handleDragLeaveImage = () => setDragActiveImage(false);
  const handleDropImage = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActiveImage(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      handleImageFileSelect(file);
    } else {
      AlertNotification("Format Salah", "Hanya file Gambar yang diperbolehkan.", "error", 3000, false);
    }
  };

  useEffect(() => {
    const userId = getUserIdFromCookie();
    if (!userId) return;
    const dynamicKey = `cooldownEndTime_user_${userId}`;
    const savedEndTime = localStorage.getItem(dynamicKey);
    if (savedEndTime) {
      const endTime = parseInt(savedEndTime, 10);
      if (endTime > Date.now()) {
        setCooldownEndTime(endTime);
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
        clearInterval(intervalId);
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

  const handlePdfFileSelect = (file: File) => {
    if (file.size > MAX_PDF_SIZE) {
      AlertNotification("Ukuran File Gagal", `Ukuran file PDF tidak boleh melebihi 50 MB.`, "error", 3000, false);
      if (pdfInputRef.current) pdfInputRef.current.value = "";
      return;
    }
    setSelectedPdfFiles([file]);
  };

  const handleImageFileSelect = (file: File) => {
    if (file.size > MAX_IMAGE_SIZE) {
      AlertNotification("Ukuran File Gagal", `Ukuran file Gambar tidak boleh melebihi 10 MB.`, "error", 3000, false);
      if (imageInputRef.current) imageInputRef.current.value = "";
      return;
    }
    setSelectedImageFile(file);
  };

  const removeSelectedPdf = () => {
    setSelectedPdfFiles([]);
    if (pdfInputRef.current) pdfInputRef.current.value = "";
  };

  const removeSelectedImage = () => {
    setSelectedImageFile(null);
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: false }));
    }
    if (name === "biaya_tarif") {
      const numericValue = value.replace(/\D/g, "");
      const formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      setFormData((prev) => ({ ...prev, [name]: formattedValue }));
      return;
    }
    if (name === "jumlah_pelaksana") {
      const numValue = value === "" ? 0 : parseInt(value, 10);
      setFormData((prev) => ({ ...prev, [name]: isNaN(numValue) ? 0 : numValue }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const [step, setStep] = useState(1);
  const nextStep = () => setStep((s) => Math.min(s + 1, 4));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    let currentOpdId = formData.id_opd;

    if (!currentOpdId || currentOpdId === 0) {
      const userData = Cookies.get("user_info");
      if (userData) {
        const parsed = JSON.parse(userData);
        currentOpdId = parsed.id_opd || parsed.IdOpd || 0; // Coba beberapa kemungkinan nama field
      }
    }

    if (!currentOpdId || currentOpdId === 0) {
      AlertNotification("Error", "ID OPD tidak ditemukan di profil Anda.", "error", 3000, false);
      return;
    }

    setIsSubmitting(true);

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

    if (!formData.jumlah_pelaksana || formData.jumlah_pelaksana <= 0) {
      newErrors["jumlah_pelaksana"] = true;
      if (!firstErrorKey) {
        firstErrorKey = "jumlah_pelaksana";
        firstErrorLabel = "Jumlah Pelaksana";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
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

    const submissionData = new FormData();
    submissionData.append("id_opd", String(currentOpdId));
    Object.entries(formData).forEach(([key, value]) => {
      // Skip field file di loop ini, kita handle manual di bawah
      if (value !== undefined && value !== null && key !== "sistem_mekanisme_prosedur_path") {
        if (key === "biaya_tarif") {
          submissionData.append(key, String(value).replace(/\./g, ""));
        } else {
          submissionData.append(key, String(value));
        }
      }
    });

    if (selectedImageFile) {
      // OPSI A: Jika ada gambar, kirim gambar ke 'sistem_mekanisme_prosedur_path'
      submissionData.append("sistem_mekanisme_prosedur_path", selectedImageFile);
    } else if (selectedPdfFiles.length > 0) {
      // OPSI B: Jika tidak ada gambar tapi ada PDF, kirim PDF (tapi nanti di laporan tidak muncul gambar preview)
      submissionData.append("sistem_mekanisme_prosedur_path", selectedPdfFiles[0]);
    }

    try {
      await axios.post(`${apiUrl}/standar-pelayanan`, submissionData, { withCredentials: true });
      AlertNotification("Berhasil Disimpan", "Data pelayanan telah tersimpan.", "success", 2000, false);

      setFormData({
        id_opd: formData.id_opd,
        nama_standar: "", dasar_hukum: "", persyaratan: "", sistem_mekanisme_prosedur_path: "",
        waktu_pelayanan: "", biaya_tarif: "", produk_pelayanan: "", fasilitas: "",
        kompetensi_pelaksana: "", pengawasan_internal: "", jumlah_pelaksana: 0,
        jaminan_pelayanan: "", saran_dan_masukan: "", jaminan_keamanan: "", evaluasi_kinerja: "",
      });
      setSelectedPdfFiles([]);
      setSelectedImageFile(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
      setStep(1);

      const userId = getUserIdFromCookie();
      if (userId) {
        const COOLDOWN_MENIT = 10;
        const endTime = Date.now() + COOLDOWN_MENIT * 60 * 1000;
        const dynamicKey = `cooldownEndTime_user_${userId}`;
        localStorage.setItem(dynamicKey, String(endTime));
        setCooldownEndTime(endTime);
      }
    } catch (err) {
      const error = err as ApiError;
      const errorMessage = error.response?.data?.error || error.message || "Terjadi kesalahan koneksi server.";
      AlertNotification("Gagal Menyimpan", `Gagal menyimpan data: ${errorMessage}`, "error", 4000, false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="px-4 py-1 w-full">
      <style>{numberInputStyle}</style>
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
              Daftarkan standar pelayanan baru untuk OPD Anda. Pastikan semua
              data terisi dengan benar.
            </CardDescription>
          </CardHeader>

          <CardContent className="bg-white p-6 md:p-8">
            {/* [PERUBAHAN] Indikator Langkah (1 dari 3) */}
            <div className="mb-8">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-blue-600">
                  Langkah {step} dari 3
                </span>
                <span className="text-sm text-gray-500 font-medium">
                  {step === 1
                    ? "Informasi Dasar"
                    : step === 2
                      ? "Detail Pelaksanaan & Evaluasi" // Digabung
                      : "Lampiran Opsional"}
                </span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${(step / 3) * 100}%` }} // Progress bar per 3 langkah
                ></div>
              </div>
            </div>

            <form
              id="form-layanan"
              onSubmit={handleSubmit}
              className="space-y-0"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* --- LANGKAH 1: INFORMASI DASAR (No 1-6) --- */}
                  {step === 1 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">
                        Informasi Dasar
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="md:col-span-2">
                          <FormField
                            label="1. Nama Standar"
                            name="nama_standar"
                            error={errors.nama_standar}
                            ref={(el) => { if (el) inputRefs.current["nama_standar"] = el; }}
                          >
                            <input
                              type="text"
                              name="nama_standar"
                              value={formData.nama_standar}
                              onChange={handleChange}
                              className={inputStyle}
                              placeholder="Masukkan Nama Standar"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Penerbitan Surat Izin Usaha Mikro</p>
                        </div>
                        <div>
                          <FormField label="2. Dasar Hukum" error={errors.dasar_hukum} name="dasar_hukum" ref={(el) => { if (el) inputRefs.current["dasar_hukum"] = el; }}>
                            <textarea
                              name="dasar_hukum"
                              value={formData.dasar_hukum}
                              onChange={handleChange}
                              rows={2}
                              className={textareaStyle}
                              placeholder="Masukkan Dasar Hukum"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Peraturan Pemerintah No. 7 Tahun 2021...</p>
                        </div>
                        <div>
                          <FormField label="3. Persyaratan" error={errors.persyaratan} name="persyaratan" ref={(el) => { if (el) inputRefs.current["persyaratan"] = el; }}>
                            <textarea
                              name="persyaratan"
                              value={formData.persyaratan}
                              onChange={handleChange}
                              rows={2}
                              className={textareaStyle}
                              placeholder="Masukkan Persyaratan"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: - Fotokopi KTP Pemohon - Pas Foto Berwarna 4x6...</p>
                        </div>
                        <div>
                          <FormField label="4. Waktu Pelayanan" error={errors.waktu_pelayanan} name="waktu_pelayanan" ref={(el) => { if (el) inputRefs.current["waktu_pelayanan"] = el; }}>
                            <input
                              type="text"
                              name="waktu_pelayanan"
                              value={formData.waktu_pelayanan}
                              onChange={handleChange}
                              className={inputStyle}
                              placeholder="Masukkan Waktu Pelayanan"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: 3 Hari Kerja</p>
                        </div>
                        <div>
                          <FormField label="5. Biaya Tarif" error={errors.biaya_tarif} name="biaya_tarif" ref={(el) => { if (el) inputRefs.current["biaya_tarif"] = el; }}>
                            <input
                              type="text"
                              name="biaya_tarif"
                              value={formData.biaya_tarif}
                              onChange={handleChange}
                              className={inputStyle}
                              placeholder="Masukkan Biaya Tarif"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Ketik 0 jika gratis</p>
                        </div>
                        <div className="md:col-span-2">
                          <FormField label="6. Produk Pelayanan" error={errors.produk_pelayanan} name="produk_pelayanan" ref={(el) => { if (el) inputRefs.current["produk_pelayanan"] = el; }}>
                            <input
                              type="text"
                              name="produk_pelayanan"
                              value={formData.produk_pelayanan}
                              onChange={handleChange}
                              className={inputStyle}
                              placeholder="Masukkan Produk Pelayanan"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Dokumen Resmi Izin Usaha</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --- LANGKAH 2: GABUNGAN (No 7-14) --- */}
                  {step === 2 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">
                        Standar Internal, Pelaksana & Evaluasi
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* 7. Fasilitas */}
                        <div>
                          <FormField label="7. Fasilitas" error={errors.fasilitas} name="fasilitas" ref={(el) => { if (el) inputRefs.current["fasilitas"] = el; }}>
                            <textarea
                              name="fasilitas"
                              value={formData.fasilitas}
                              onChange={handleChange}
                              rows={2}
                              className={textareaStyle}
                              placeholder="Masukkan Fasilitas"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Ruang tunggu ber-AC, loket informasi...</p>
                        </div>

                        {/* 8. Kompetensi Pelaksana */}
                        <div>
                          <FormField label="8. Kompetensi Pelaksana" error={errors.kompetensi_pelaksana} name="kompetensi_pelaksana" ref={(el) => { if (el) inputRefs.current["kompetensi_pelaksana"] = el; }}>
                            <textarea
                              name="kompetensi_pelaksana"
                              value={formData.kompetensi_pelaksana}
                              onChange={handleChange}
                              rows={2}
                              className={textareaStyle}
                              placeholder="Masukkan Kompetensi Pelaksana"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Mampu mengoperasikan sistem OSS...</p>
                        </div>

                        {/* 9. Pengawasan Internal */}
                        <div>
                          <FormField label="9. Pengawasan Internal" error={errors.pengawasan_internal} name="pengawasan_internal" ref={(el) => { if (el) inputRefs.current["pengawasan_internal"] = el; }}>
                            <textarea
                              name="pengawasan_internal"
                              value={formData.pengawasan_internal}
                              onChange={handleChange}
                              rows={2}
                              className={textareaStyle}
                              placeholder="Masukkan Pengawasan Internal"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Dilakukan review bulanan oleh Kepala Bidang...</p>
                        </div>

                        {/* 10. Jumlah Pelaksana */}
                        <div>
                          <FormField label="10. Jumlah Pelaksana" error={errors.jumlah_pelaksana} name="jumlah_pelaksana" ref={(el) => { if (el) inputRefs.current["jumlah_pelaksana"] = el; }}>
                            <input
                              type="number"
                              name="jumlah_pelaksana"
                              value={formData.jumlah_pelaksana}
                              onChange={handleChange}
                              className={inputStyle}
                              placeholder="Masukkan Jumlah Pelaksana"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: 3</p>
                        </div>

                        {/* --- GABUNGAN DARI YANG SEBELUMNYA STEP 3 --- */}

                        {/* 11. Jaminan Pelayanan */}
                        <div>
                          <FormField label="11. Jaminan Pelayanan" error={errors.jaminan_pelayanan} name="jaminan_pelayanan" ref={(el) => { if (el) inputRefs.current["jaminan_pelayanan"] = el; }}>
                            <textarea
                              name="jaminan_pelayanan"
                              value={formData.jaminan_pelayanan}
                              onChange={handleChange}
                              rows={2}
                              className={textareaStyle}
                              placeholder="Masukkan Jaminan Pelayanan"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Jaminan kepastian waktu penyelesaian...</p>
                        </div>

                        {/* 12. Saran dan Masukan */}
                        <div>
                          <FormField label="12. Saran dan Masukan" error={errors.saran_dan_masukan} name="saran_dan_masukan" ref={(el) => { if (el) inputRefs.current["saran_dan_masukan"] = el; }}>
                            <textarea
                              name="saran_dan_masukan"
                              value={formData.saran_dan_masukan}
                              onChange={handleChange}
                              rows={2}
                              className={textareaStyle}
                              placeholder="Masukkan Saran dan Masukan"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Dapat disampaikan melalui kotak saran atau email...</p>
                        </div>

                        {/* 13. Jaminan Keamanan */}
                        <div>
                          <FormField label="13. Jaminan Keamanan" error={errors.jaminan_keamanan} name="jaminan_keamanan" ref={(el) => { if (el) inputRefs.current["jaminan_keamanan"] = el; }}>
                            <textarea
                              name="jaminan_keamanan"
                              value={formData.jaminan_keamanan}
                              onChange={handleChange}
                              rows={2}
                              className={textareaStyle}
                              placeholder="Masukkan Jaminan Keamanan"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Keamanan data dijamin sesuai UU Perlindungan Data...</p>
                        </div>

                        {/* 14. Evaluasi Kinerja */}
                        <div>
                          <FormField label="14. Evaluasi Kinerja" error={errors.evaluasi_kinerja} name="evaluasi_kinerja" ref={(el) => { if (el) inputRefs.current["evaluasi_kinerja"] = el; }}>
                            <textarea
                              name="evaluasi_kinerja"
                              value={formData.evaluasi_kinerja}
                              onChange={handleChange}
                              rows={2}
                              className={textareaStyle}
                              placeholder="Masukkan Evaluasi Kinerja"
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">Contoh: Melalui Survei Kepuasan Masyarakat (SKM)...</p>
                        </div>

                      </div>
                    </div>
                  )}

                  {/* --- LANGKAH 3: LAMPIRAN (No 15-16) --- */}
                  {step === 3 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-800 mb-5 border-b border-gray-200 pb-4">
                        Lampiran Opsional
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-[#24364B]">
                            15. Sistem, Mekanisme, dan Prosedur (Opsional)
                          </label>

                          {selectedPdfFiles.length === 0 ? (
                            <div
                              onDragOver={handleDragOverPdf}
                              onDragLeave={handleDragLeavePdf}
                              onDrop={handleDropPdf}
                              onClick={() => document.getElementById("pdf-file-upload")?.click()}
                              className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-all bg-gray-50 hover:bg-gray-100 ${dragActivePdf ? "border-[#67A1CA] bg-blue-50" : "border-gray-300"
                                }`}
                            >
                              <div className="flex flex-col items-center justify-center pt-2 pb-3">
                                <UploadCloud className="w-8 h-8 mb-2 text-gray-400" />
                                <p className="mb-1 text-sm text-gray-500">
                                  <span className="font-semibold text-[#24364B]">Klik upload</span> / drag & drop
                                </p>
                                <p className="text-xs text-gray-400">PDF (Maks. 50MB)</p>
                              </div>
                              <input
                                id="pdf-file-upload"
                                type="file"
                                accept="application/pdf"
                                className="hidden"
                                ref={pdfInputRef}
                                onChange={(e) => e.target.files && handlePdfFileSelect(e.target.files[0])}
                              />
                            </div>
                          ) : (
                            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50">
                              <div className="flex items-center space-x-3 overflow-hidden w-full">
                                <div className="p-2 bg-red-100 rounded-lg flex-shrink-0">
                                  <FileText className="w-5 h-5 text-red-600" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium text-gray-900 break-all leading-tight mb-1">
                                    {selectedPdfFiles[0].name}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {(selectedPdfFiles[0].size / 1024 / 1024).toFixed(2)} MB
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                                <button
                                  type="button"
                                  onClick={() => handlePreviewFile(selectedPdfFiles[0])}
                                  className="p-2 text-blue-600 bg-blue-50 rounded-full hover:bg-blue-100 transition-colors"
                                  title="Lihat File"
                                >
                                  <Eye className="w-5 h-5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={removeSelectedPdf}
                                  className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                                  title="Hapus"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-semibold text-[#24364B]">
                            16. Gambar (Opsional)
                          </label>

                          {!selectedImageFile ? (
                            <div
                              onDragOver={handleDragOverImage}
                              onDragLeave={handleDragLeaveImage}
                              onDrop={handleDropImage}
                              onClick={() => document.getElementById("image-file-upload")?.click()}
                              className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-all bg-gray-50 hover:bg-gray-100 ${dragActiveImage ? "border-[#67A1CA] bg-blue-50" : "border-gray-300"
                                }`}
                            >
                              <div className="flex flex-col items-center justify-center pt-2 pb-3">
                                <ImageIcon className="w-8 h-8 mb-2 text-gray-400" />
                                <p className="mb-1 text-sm text-gray-500">
                                  <span className="font-semibold text-[#24364B]">Klik upload</span> / drag & drop
                                </p>
                                <p className="text-xs text-gray-400">JPG, PNG (Maks. 10MB)</p>
                              </div>
                              <input
                                id="image-file-upload"
                                type="file"
                                accept="image/png, image/jpeg, image/gif, image/webp"
                                className="hidden"
                                ref={imageInputRef}
                                onChange={(e) => e.target.files && handleImageFileSelect(e.target.files[0])}
                              />
                            </div>
                          ) : (
                            <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50">
                              <div className="flex items-center space-x-3 overflow-hidden w-full">
                                <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
                                  <ImageIcon className="w-5 h-5 text-blue-600" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium text-gray-900 break-all leading-tight mb-1">
                                    {selectedImageFile.name}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {(selectedImageFile.size / 1024 / 1024).toFixed(2)} MB
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                                <button
                                  type="button"
                                  onClick={() => handlePreviewFile(selectedImageFile)}
                                  className="p-2 text-blue-600 bg-blue-50 rounded-full hover:bg-blue-100 transition-colors"
                                  title="Lihat Gambar"
                                >
                                  <Eye className="w-5 h-5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={removeSelectedImage}
                                  className="p-1.5 text-gray-400 hover:text-red-500 transition-colors"
                                  title="Hapus"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* FOOTER NAVIGATION */}
              <div className="flex justify-between pt-6 border-t border-gray-200 mt-6">
                <button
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
                </button>

                <div className="flex gap-3">
                  {/* Tampilkan Tombol Lanjut jika step < 3 */}
                  {step < 3 && (
                    <button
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
                    </button>
                  )}

                  {/* Tampilkan Tombol Simpan jika step === 3 */}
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