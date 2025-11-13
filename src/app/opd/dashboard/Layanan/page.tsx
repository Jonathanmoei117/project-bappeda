"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  File as FileIcon,
  UploadCloud,
  Image as ImageIcon,
  ArrowLeft,
  ArrowRight,
} from "lucide-react"; // <-- Tambah ArrowLeft/Right
import { JenisPelayanan } from "@/types/layanan";
import Cookies from "js-cookie";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/app/ui/card";
import { AlertNotification } from "@/app/ui/Alert";
import ImagePreviewModal from "@/app/ui/ImagePreviewModal";
import PdfPreviewModal from "@/app/ui/PdfPreviewModal";
import FileUploadInput from "@/app/ui/FileUploadInput";

// =======================================================
// === KOMPONEN BANTUAN UNTUK FORM INPUT ===
// =======================================================
const FormField = React.forwardRef<
  HTMLInputElement | HTMLTextAreaElement,
  { label: string; name: string; children: React.ReactNode }
>(({ label, name, children }, ref) => (
  <div className="space-y-2">
    <label htmlFor={name} className="text-sm font-semibold text-black">
      {label} <span className="text-red-500">*</span>
    </label>
    {React.cloneElement(
      children as React.ReactElement,
      {
        id: name,
        ref: (el: HTMLInputElement | HTMLTextAreaElement) => {
          if (typeof ref === "function") {
            ref(el);
          } else if (ref) {
            ref.current = el;
          }
        },
      } as any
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
}

// [BARU] Konstanta untuk batas ukuran file (dalam byte)
const MAX_PDF_SIZE = 50 * 1024 * 1024; // 50 MB
const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB

const numberInputStyle = `
  input[type=number]::-webkit-inner-spin-button,
  input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
  input[type=number] { -moz-appearance: textfield; }
`;

export default function LayananPage() {
  // [BARU] State untuk langkah form (Stepper)
  const [step, setStep] = useState(1);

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
  const [isPdfModalOpen, setIsPdfModalOpen] = useState(false);
  const [currentPdfFile, setCurrentPdfFile] = useState<File | null>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldownEndTime, setCooldownEndTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState("");

  const inputRefs = useRef<
    Record<string, HTMLInputElement | HTMLTextAreaElement | null>
  >({});

  const pdfInputRef = useRef<HTMLInputElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  // =======================================================
  // === FUNGSI HELPER UNTUK AMBIL ID USER ===
  // =======================================================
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
    if (userData) {
      try {
        const parsed: UserCookie = JSON.parse(userData);
        if (parsed.id_opd) {
          setFormData((prev) => ({ ...prev, id_opd: parsed.id_opd }));
        }
      } catch (err) {
        console.error("Gagal parse cookie user_info:", err);
        AlertNotification(
          "Error",
          "Gagal memuat data pengguna.",
          "error",
          3000,
          false
        );
      }
    } else {
      AlertNotification(
        "Error",
        "Sesi tidak ditemukan, silakan login kembali.",
        "error",
        3000,
        false
      );
    }
  }, []);

  // =======================================================
  // === FITUR BACA COOLDOWN (PER AKUN) ===
  // =======================================================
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
        if (userId) {
          localStorage.removeItem(dynamicKey);
        }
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

  // =======================================================
  // === HANDLER UNTUK FILE INPUT (VERSI BERSIH) ===
  // =======================================================

  // Handler BARU untuk komponen FileUploadInput
  const handlePdfFileSelect = (file: File) => {
// [VALIDASI UKURAN DITAMBAHKAN]
    if (file.size > MAX_PDF_SIZE) {
      AlertNotification(
        "Ukuran File Gagal",
        `Ukuran file PDF tidak boleh melebihi 50 MB.`,
        "error",
        3000,
        false
      );
      if (pdfInputRef.current) pdfInputRef.current.value = ""; // Reset input
      return; // Batalkan
    }
    setSelectedPdfFiles([file]);
  };

  const handleImageFileSelect = (file: File) => {
// [VALIDASI UKURAN DITAMBAHKAN]
    if (file.size > MAX_IMAGE_SIZE) {
      AlertNotification(
        "Ukuran File Gagal",
        `Ukuran file Gambar tidak boleh melebihi 10 MB.`,
        "error",
        3000,
        false
      );
      if (imageInputRef.current) imageInputRef.current.value = ""; // Reset input
      return; // Batalkan
    }
    setSelectedImageFile(file);
  };

  // Handler Hapus (sudah disederhanakan)
  const removeSelectedPdf = () => {
    setSelectedPdfFiles([]);
    if (pdfInputRef.current) pdfInputRef.current.value = ""; // Tambahan: reset input
  };

  const removeSelectedImage = () => {
    setSelectedImageFile(null);
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  // =======================================================
  // === HANDLER UNTUK TEXT INPUT ===
  // =======================================================
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    if (name === "biaya_tarif") {
      const numericValue = value.replace(/\D/g, "");
      const formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      setFormData((prev) => ({ ...prev, [name]: formattedValue }));
      return;
    }
    if (name === "jumlah_pelaksana") {
      const numValue = value === "" ? 0 : parseInt(value, 10);
      setFormData((prev) => ({
        ...prev,
        [name]: isNaN(numValue) ? 0 : numValue,
      }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // =======================================================
  // === [BARU] FUNGSI NAVIGASI STEPPER ===
  // =======================================================
  const nextStep = () => setStep((s) => Math.min(s + 1, 4));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  // =======================================================
  // === HANDLER SUBMIT ===
  // =======================================================
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.id_opd || formData.id_opd === 0) {
      AlertNotification(
        "Error",
        "ID OPD tidak ditemukan. Silakan login kembali.",
        "error",
        3000,
        false
      );
      return;
    }

    setIsSubmitting(true);

    // ... (Validasi field text)
    const requiredFields: {
      key: keyof JenisPelayananFormData;
      label: string;
    }[] = [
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
    for (const field of requiredFields) {
      const value = formData[field.key];
      if (!value || String(value).trim() === "") {
        AlertNotification(
          "Validasi Gagal",
          `Kolom "${field.label}" wajib diisi!`,
          "warning",
          3000,
          false
        );
        inputRefs.current[field.key]?.focus();
        setIsSubmitting(false);
        return;
      }
    }
    if (!formData.jumlah_pelaksana || formData.jumlah_pelaksana <= 0) {
      AlertNotification(
        "Validasi Gagal",
        `Kolom "Jumlah Pelaksana" wajib diisi dan harus lebih dari 0!`,
        "warning",
        3000,
        false
      );
      inputRefs.current["jumlah_pelaksana"]?.focus();
      setIsSubmitting(false);
      return;
    }

    // ... (Validasi file)
    if (selectedPdfFiles.length === 0) {
      AlertNotification(
        "Validasi Gagal",
        `Kolom "Sistem, Mekanisme, dan Prosedur (File PDF)" wajib diisi!`,
        "warning",
        3000,
        false
      );
      setIsSubmitting(false);
      return;
    }
    if (!selectedImageFile) {
      AlertNotification(
        "Validasi Gagal",
        `Kolom "Gambar Alur" wajib diisi!`,
        "warning",
        3000,
        false
      );
      setIsSubmitting(false);
      return;
    }

    const submissionData = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      if (
        value !== undefined &&
        value !== null &&
        key !== "sistem_mekanisme_prosedur_path"
      ) {
        if (key === "biaya_tarif") {
          submissionData.append(key, String(value).replace(/\./g, ""));
        } else {
          submissionData.append(key, String(value));
        }
      }
    });

    submissionData.append(
      "sistem_mekanisme_prosedur_path",
      selectedPdfFiles[0]
    );
    submissionData.append("gambar_alur_path", selectedImageFile);

    try {
      await axios.post(`${apiUrl}/standar-pelayanan`, submissionData, {
        withCredentials: true,
      });

      AlertNotification(
        "Berhasil Disimpan",
        "Data pelayanan telah tersimpan.",
        "success",
        2000,
        false
      );

      setFormData({
        id_opd: formData.id_opd,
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
      setSelectedPdfFiles([]);
      setSelectedImageFile(null);
      if (imageInputRef.current) imageInputRef.current.value = "";

      setStep(1); // [BARU] Kembalikan ke langkah 1 setelah sukses

      // ... (Cooldown logic) ...
      const userId = getUserIdFromCookie();
      if (userId) {
        const COOLDOWN_MENIT = 10;
        const cooldownDuration = COOLDOWN_MENIT * 60 * 1000;
        const endTime = Date.now() + cooldownDuration;

        const dynamicKey = `cooldownEndTime_user_${userId}`;
        localStorage.setItem(dynamicKey, String(endTime));

        setCooldownEndTime(endTime);
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.error || err.response?.data?.message || err.message;
      AlertNotification(
        "Gagal Menyimpan",
        `Gagal menyimpan data: ${errorMessage}`,
        "error",
        4000,
        false
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="px-8 py-6 w-full">
      <style>{numberInputStyle}</style>

      {/* === MODAL PREVIEW GAMBAR (VERSI KOMPONEN) === */}
      <ImagePreviewModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        imageFile={selectedImageFile}
      />

      {/* TAMBAHKAN INI: Modal PDF */}
      <PdfPreviewModal
        isOpen={isPdfModalOpen}
        onClose={() => {
          setIsPdfModalOpen(false);
          setCurrentPdfFile(null); // Bersihkan file saat ditutup
        }}
        pdfFile={currentPdfFile}
      />

      {/* [DIHAPUS] AnimatePresence dan motion.div pop-up (sudah pakai AlertNotification) */}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full"
      >
        <Card className="bg-white border border-gray-200 overflow-hidden shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">
              Tambah Standar Pelayanan Baru
            </CardTitle>
            <CardDescription>
              Daftarkan standar pelayanan baru untuk OPD Anda. Pastikan semua
              data terisi dengan benar.
            </CardDescription>
          </CardHeader>

          <CardContent className="bg-gray-50 p-6 md:p-8">
            {/* Progress Bar Stepper */}
            <div className="mb-6">
              <div className="flex justify-between mb-1">
                <span className="text-sm font-semibold text-sky-600">
                  Langkah {step} dari 4
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5">
                <div
                  className="bg-sky-600 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${(step / 4) * 100}%` }}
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
                  {/* === KOTAK 1: INFORMASI DASAR (1-6) === */}
                  {step === 1 && (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-900 mb-5 border-b border-gray-200 pb-4">
                        Informasi Dasar
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div className="md:col-span-2">
                          <FormField
                            label="1. Nama Standar"
                            name="nama_standar"
                            ref={(el) => {
                              if (el) inputRefs.current["nama_standar"] = el;
                            }}
                          >
                            {/* [STYLE BARU] bg-white, border-2, shadow-none, ring-offset */}
                            <input
                              type="text"
                              name="nama_standar"
                              value={formData.nama_standar}
                              onChange={handleChange}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 h-11 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Penerbitan Surat Izin Usaha Mikro
                          </p>
                        </div>
                        <div className="md:col-span-2">
                          <FormField
                            label="2. Dasar Hukum"
                            name="dasar_hukum"
                            ref={(el) => {
                              if (el) inputRefs.current["dasar_hukum"] = el;
                            }}
                          >
                            <textarea
                              name="dasar_hukum"
                              value={formData.dasar_hukum}
                              onChange={handleChange}
                              rows={4}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 rounded-lg resize-y transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Peraturan Pemerintah No. 7 Tahun 2021...
                          </p>
                        </div>
                        <div className="md:col-span-2">
                          <FormField
                            label="3. Persyaratan"
                            name="persyaratan"
                            ref={(el) => {
                              if (el) inputRefs.current["persyaratan"] = el;
                            }}
                          >
                            <textarea
                              name="persyaratan"
                              value={formData.persyaratan}
                              onChange={handleChange}
                              rows={4}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 rounded-lg resize-y transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: - Fotokopi KTP Pemohon - Pas Foto Berwarna
                            4x6 - Surat Keterangan Usaha (SKU)
                          </p>
                        </div>
                        <div>
                          <FormField
                            label="4. Waktu Pelayanan"
                            name="waktu_pelayanan"
                            ref={(el) => {
                              if (el) inputRefs.current["waktu_pelayanan"] = el;
                            }}
                          >
                            <input
                              type="text"
                              name="waktu_pelayanan"
                              value={formData.waktu_pelayanan}
                              onChange={handleChange}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 h-11 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: 3 Hari Kerja
                          </p>
                        </div>
                        <div>
                          <FormField
                            label="5. Biaya Tarif"
                            name="biaya_tarif"
                            ref={(el) => {
                              if (el) inputRefs.current["biaya_tarif"] = el;
                            }}
                          >
                            <input
                              type="text"
                              name="biaya_tarif"
                              value={formData.biaya_tarif}
                              onChange={handleChange}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 h-11 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              inputMode="numeric"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Ketik 0 jika gratis
                          </p>
                        </div>
                        <div className="md:col-span-2">
                          <FormField
                            label="6. Produk Pelayanan"
                            name="produk_pelayanan"
                            ref={(el) => {
                              if (el)
                                inputRefs.current["produk_pelayanan"] = el;
                            }}
                          >
                            <input
                              type="text"
                              name="produk_pelayanan"
                              value={formData.produk_pelayanan}
                              onChange={handleChange}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 h-11 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Dokumen Resmi Izin Usaha
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === KOTAK 2: DETAIL PELAKSANA (7-10) === */}
                  {step === 2 && (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                      <h3 className="text-xl font-bold text-gray-900 mb-5 border-b border-gray-200 pb-4">
                        Standar Internal & Pelaksana
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <FormField
                            label="7. Fasilitas"
                            name="fasilitas"
                            ref={(el) => {
                              if (el) inputRefs.current["fasilitas"] = el;
                            }}
                          >
                            <textarea
                              name="fasilitas"
                              value={formData.fasilitas}
                              onChange={handleChange}
                              rows={4}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 rounded-lg resize-y transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Ruang tunggu ber-AC, loket informasi...
                          </p>
                        </div>
                        <div>
                          <FormField
                            label="8. Kompetensi Pelaksana"
                            name="kompetensi_pelaksana"
                            ref={(el) => {
                              if (el)
                                inputRefs.current["kompetensi_pelaksana"] = el;
                            }}
                          >
                            <textarea
                              name="kompetensi_pelaksana"
                              value={formData.kompetensi_pelaksana}
                              onChange={handleChange}
                              rows={4}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 rounded-lg resize-y transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Mampu mengoperasikan sistem OSS...
                          </p>
                        </div>
                        <div className="md:col-span-2">
                          <FormField
                            label="9. Pengawasan Internal"
                            name="pengawasan_internal"
                            ref={(el) => {
                              if (el)
                                inputRefs.current["pengawasan_internal"] = el;
                            }}
                          >
                            <textarea
                              name="pengawasan_internal"
                              value={formData.pengawasan_internal}
                              onChange={handleChange}
                              rows={4}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 rounded-lg resize-y transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Dilakukan review bulanan oleh Kepala
                            Bidang...
                          </p>
                        </div>
                        <div>
                          <FormField
                            label="10. Jumlah Pelaksana"
                            name="jumlah_pelaksana"
                            ref={(el) => {
                              if (el)
                                inputRefs.current["jumlah_pelaksana"] = el;
                            }}
                          >
                            <input
                              type="number"
                              name="jumlah_pelaksana"
                              value={formData.jumlah_pelaksana}
                              onChange={handleChange}
                              onWheel={(e) => (e.target as HTMLElement).blur()}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 h-11 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: 3
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === KOTAK 3: JAMINAN & EVALUASI (11-14) === */}
                  {step === 3 && (
                    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-200 pb-3">
                        Jaminan & Evaluasi
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                          <FormField
                            label="11. Jaminan Pelayanan"
                            name="jaminan_pelayanan"
                            ref={(el) => {
                              if (el)
                                inputRefs.current["jaminan_pelayanan"] = el;
                            }}
                          >
                            <textarea
                              name="jaminan_pelayanan"
                              value={formData.jaminan_pelayanan}
                              onChange={handleChange}
                              rows={4}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 rounded-lg resize-y transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Jaminan kepastian waktu penyelesaian...
                          </p>
                        </div>
                        <div>
                          <FormField
                            label="13. Jaminan Keamanan"
                            name="jaminan_keamanan"
                            ref={(el) => {
                              if (el)
                                inputRefs.current["jaminan_keamanan"] = el;
                            }}
                          >
                            <textarea
                              name="jaminan_keamanan"
                              value={formData.jaminan_keamanan}
                              onChange={handleChange}
                              rows={4}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 rounded-lg resize-y transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Keamanan data dijamin sesuai UU Perlindungan
                            Data...
                          </p>
                        </div>
                        <div className="md:col-span-2">
                          <FormField
                            label="12. Saran dan Masukan"
                            name="saran_dan_masukan"
                            ref={(el) => {
                              if (el)
                                inputRefs.current["saran_dan_masukan"] = el;
                            }}
                          >
                            <textarea
                              name="saran_dan_masukan"
                              value={formData.saran_dan_masukan}
                              onChange={handleChange}
                              rows={4}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 rounded-lg resize-y transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Dapat disampaikan melalui kotak saran atau
                            email...
                          </p>
                        </div>
                        <div className="md:col-span-2">
                          <FormField
                            label="14. Evaluasi Kinerja"
                            name="evaluasi_kinerja"
                            ref={(el) => {
                              if (el)
                                inputRefs.current["evaluasi_kinerja"] = el;
                            }}
                          >
                            <textarea
                              name="evaluasi_kinerja"
                              value={formData.evaluasi_kinerja}
                              onChange={handleChange}
                              rows={4}
                              className="w-full bg-sky-50 border-2 border-sky-500 p-3 rounded-lg resize-y transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 focus:border-sky-500"
                              placeholder=""
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Melalui Survei Kepuasan Masyarakat (SKM)...
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === KOTAK 4: UPLOAD FILE (VERSI KOMPONEN BARU) === */}
                  {step === 4 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 border-b border-gray-200 pb-3">
                        Lampiran Wajib
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* === UPLOAD PDF === */}
                        <FileUploadInput
                          label="15. Sistem, Mekanisme, dan Prosedur (Wajib PDF)"
                          inputId="pdf-file-upload"
                          name="sistem_mekanisme_prosedur_path"
                          accept="application/pdf"
                          selectedFile={
                            selectedPdfFiles.length > 0
                              ? selectedPdfFiles[0]
                              : null
                          }
                          inputRef={pdfInputRef}
                          emptyIcon={
                            <FileIcon className="mx-auto h-12 w-12 text-gray-400" />
                          }
                          detailButtonText="Detail PDF"
                          onFileChange={handlePdfFileSelect} // <-- Handler bersih
                          onFileRemove={removeSelectedPdf} // <-- Handler bersih
                          onDetailClick={() => {
                            if (selectedPdfFiles.length > 0) {
                              setCurrentPdfFile(selectedPdfFiles[0]);
                              setIsPdfModalOpen(true);
                            }
                          }}
                        />

                        {/* === UPLOAD GAMBAR === */}
                        <FileUploadInput
                          label="16. Gambar Alur (Wajib Gambar)"
                          inputId="image-file-upload"
                          name="gambar_alur_path"
                          accept="image/png, image/jpeg, image/gif, image/webp"
                          selectedFile={selectedImageFile}
                          inputRef={imageInputRef}
                          emptyIcon={
                            <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                          }
                          detailButtonText="Lihat Gambar"
                          onFileChange={handleImageFileSelect} // <-- Handler bersih
                          onFileRemove={removeSelectedImage} // <-- Handler bersih
                          onDetailClick={() => {
                            if (selectedImageFile) {
                              setIsImageModalOpen(true);
                            }
                          }}
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* === NAVIGASI STEPPER (WARNA BARU) === */}
              <div className="flex justify-between pt-6">
                {/* Tombol Kembali (Mundur) */}
                <button
                  type="button"
                  onClick={prevStep}
                  className={`flex items-center justify-center px-6 h-12 font-semibold transition-all duration-200 w-[150px] rounded-md bg-white text-sky-700 border border-sky-500 hover:bg-sky-50 ${
                    step === 1 ? "opacity-0 invisible" : "opacity-100 visible"
                  }`}
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Kembali
                </button>

                {/* Tombol Lanjut (Maju) */}
                {step < 4 && (
                  <button
                    type="button"
                    onClick={nextStep}
                    className={`flex items-center justify-center px-6 h-12 font-semibold transition-colors w-[150px] rounded-md bg-sky-600 text-white hover:bg-sky-700`}
                  >
                    Lanjut
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </button>
                )}

                {/* Tombol Simpan Data (Hanya di Langkah 4) */}
                {step === 4 && (
                  <button
                    type="submit"
                    disabled={isSubmitting || !!timeLeft}
                    className={`flex items-center justify-center px-8 h-12 font-semibold transition-colors w-[180px] rounded-md ${
                      isSubmitting || !!timeLeft
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-sky-900 text-white hover:bg-sky-800"
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <svg
                          className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        <span>Menyimpan...</span>
                      </>
                    ) : timeLeft ? (
                      <span>{timeLeft}</span>
                    ) : (
                      "Simpan Data"
                    )}
                  </button>
                )}
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
