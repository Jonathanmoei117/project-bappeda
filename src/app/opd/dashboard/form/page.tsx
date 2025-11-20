"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check,
  ArrowLeft,
  ArrowRight,
  Send,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  Eye,
  X,
  House, // [BARU] Tambah icon House
} from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/app/ui/card";
import { JenisPelayanan } from "@/types/layanan";
import { AlertNotification, AlertQuestion } from "@/app/ui/Alert";

// [BARU] Import Breadcrumb
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";

// =======================================================
// === KOMPONEN BANTUAN STYLE ===
// =======================================================
const FormField = ({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-2">
    <label htmlFor={htmlFor} className="text-sm font-semibold text-[#24364B]">
      {label} <span className="text-red-500">*</span>
    </label>
    {children}
  </div>
);

const inputStyle =
  "w-full bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-[#67A1CA] focus:border-[#67A1CA] block p-3 transition-all duration-200 outline-none";

// Tipe Data
type FormPengajuanData = {
  id_jenis_pelayanan: number;
  id_opd_tujuan: number;
  judul_pengajuan: string;
  deskripsi_singkat: string;
  nama_pemohon_lengkap: string;
  instansi_pemohon: string;
  nik_pemohon: string;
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
    id_jenis_pelayanan: 0,
    id_opd_tujuan: 0,
    judul_pengajuan: "",
    deskripsi_singkat: "",
    periode_mulai: "",
    periode_selesai: "",
    nama_pemohon_lengkap: "",
    instansi_pemohon: "",
    nik_pemohon: "",
  });

  const [fileBerkas, setFileBerkas] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [layananList, setLayananList] = useState<JenisPelayanan[]>([]);
  const [idUserOPD, setIdUserOPD] = useState<number | null>(null);
  const [isLoadingLayanan, setIsLoadingLayanan] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [step, setStep] = useState(1);
  const totalSteps = 3;

  const nextStep = () => setStep((prev) => Math.min(prev + 1, totalSteps));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  // =================================================================
  // === FETCH DATA LAYANAN ===
  // =================================================================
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
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
        // Menggunakan endpoint yang benar sesuai Backend Anda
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

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = parseInt(e.target.value, 10);
    const selectedLayanan = layananList.find(
      (l) => l.id_jenis_pelayanan === selectedId
    );
    setForm((prev) => ({
      ...prev,
      id_jenis_pelayanan: selectedId,
      id_opd_tujuan: selectedLayanan?.id_opd || 0,
    }));
  };

  const handleFileChange = (file: File | null) => {
    if (file) {
      const allowedExtensions = [
        ".pdf",
        ".doc",
        ".docx",
        ".jpg",
        ".jpeg",
        ".png",
      ];
      const fileExtension = file.name
        .slice(file.name.lastIndexOf("."))
        .toLowerCase();

      if (!allowedExtensions.includes(fileExtension)) {
        AlertNotification(
          "Format File Salah",
          "Format file tidak didukung (Hanya PDF, Word, Gambar).",
          "error"
        );
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        AlertNotification(
          "Ukuran File Terlalu Besar",
          "Ukuran file maksimal 10MB!",
          "error"
        );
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
  const handleDragLeave = () => setDragActive(false);
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) handleFileChange(droppedFile);
  };

  const handlePreviewFile = () => {
    if (fileBerkas) {
      const fileURL = URL.createObjectURL(fileBerkas);
      window.open(fileURL, "_blank");
    }
  };

  const getDetailButtonText = () => {
    if (!fileBerkas) return "";
    const type = fileBerkas.type;
    if (type === "application/pdf") return "Detail PDF";
    if (type.startsWith("image/")) return "Detail Gambar";
    if (
      type.includes("word") ||
      fileBerkas.name.endsWith(".doc") ||
      fileBerkas.name.endsWith(".docx")
    )
      return "Detail Doc";
    return "Lihat File";
  };

  // =================================================================
  // === HANDLER SUBMIT & VALIDASI ===
  // =================================================================
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // --- LANGKAH 1 (Detail Layanan) ---
    if (step === 1) {
      // Validasi dimatikan agar bisa next walau kosong
      nextStep();
      return;
    }

    // --- VALIDASI LANGKAH 2 (Identitas) ---
    if (step === 2) {
      // Validasi dimatikan agar bisa next walau kosong
      nextStep();
      return;
    }

    // --- LANGKAH 3 (SUBMIT KE SERVER) ---
    if (step === 3) {
      
      // [PERBAIKAN UTAMA] 
      // Mencegah pengiriman jika ID Layanan masih 0 (default)
      // Ini untuk mencegah error database "Violates foreign key constraint"
      if (!form.id_jenis_pelayanan || form.id_jenis_pelayanan === 0) {
        AlertNotification(
          "Layanan Belum Dipilih",
          "Mohon kembali ke Langkah 1 dan pilih 'Layanan OPD Tujuan' agar data bisa disimpan.",
          "warning"
        );
        return; // Berhenti di sini, jangan lanjut ke axios
      }

      setIsSubmitting(true);

      const result = await AlertQuestion(
        "Konfirmasi Pengajuan",
        "Pastikan semua data sudah benar. Apakah Anda yakin ingin mengirim pengajuan layanan ini?",
        "question",
        "Ya, Kirim!",
        "Batal"
      );

      if (!result.isConfirmed) {
        setIsSubmitting(false);
        return;
      }

      const apiUrl =
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
      const formDataSubmit = new FormData();

      // Append data text
      formDataSubmit.append(
        "id_jenis_pelayanan",
        String(form.id_jenis_pelayanan)
      );
      formDataSubmit.append("id_opd", String(form.id_opd_tujuan));
      if (idUserOPD) formDataSubmit.append("id_user_opd", String(idUserOPD));

      formDataSubmit.append("judul_pengajuan", form.judul_pengajuan || "");
      formDataSubmit.append("deskripsi_singkat", form.deskripsi_singkat || "");
      formDataSubmit.append("periode_mulai", form.periode_mulai || "");
      formDataSubmit.append("periode_selesai", form.periode_selesai || "");
      formDataSubmit.append(
        "nama_pemohon_lengkap",
        form.nama_pemohon_lengkap || ""
      );
      formDataSubmit.append("instansi_pemohon", form.instansi_pemohon || "");
      formDataSubmit.append("nik_pemohon", form.nik_pemohon || "");
      formDataSubmit.append("is_agreed", "true");

      // LOGIKA BARU: Hanya append file KALO fileBerkas ada
      if (fileBerkas) {
        formDataSubmit.append("dokumen_pengajuan", fileBerkas as Blob);
      }

      try {
        await axios.post(`${apiUrl}/pengajuan`, formDataSubmit, {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        });

        AlertNotification(
          "Pengajuan Terkirim!",
          "Data pengajuan Anda telah berhasil disimpan ke dalam sistem.",
          "success",
          3000,
          false
        );

        // Reset form setelah sukses
        setForm({
          id_jenis_pelayanan: 0,
          id_opd_tujuan: 0,
          judul_pengajuan: "",
          deskripsi_singkat: "",
          periode_mulai: "",
          periode_selesai: "",
          nama_pemohon_lengkap: "",
          instansi_pemohon: "",
          nik_pemohon: "",
        });
        setFileBerkas(null);
        setStep(1);
      } catch (err: any) {
        console.error(err);
        AlertNotification(
          "Gagal Mengirim Pengajuan",
          err.response?.data?.error || "Terjadi kesalahan koneksi server.",
          "error"
        );
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <div className="px-4 py-4 w-full">

      {/* === [BARU] BREADCRUMB === */}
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
                 Buat Pengajuan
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
        {/* === CARD UTAMA === */}
        <Card className="bg-white border border-gray-200 overflow-hidden shadow-md">
          {/* Header Card */}
          <CardHeader className="bg-white border-b border-gray-200 p-6">
            <CardTitle className="text-2xl font-bold text-[#24364B]">
              Buat Pengajuan Layanan
            </CardTitle>
            <CardDescription className="text-gray-500">
              Ajukan permohonan data atau layanan ke OPD terkait. Pastikan data
              valid.
            </CardDescription>
          </CardHeader>

          <CardContent className="bg-white p-6 md:p-8">
            {/* Progress Bar */}
            <div className="mb-8">
              <div className="flex justify-between mb-2">
                <span className="text-sm font-medium text-blue-600">
                  Langkah {step} dari {totalSteps}
                </span>
                <span className="text-sm text-gray-500">
                  {step === 1
                    ? "Detail Layanan"
                    : step === 2
                    ? "Identitas Pemohon"
                    : "Upload Berkas"}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-blue-600 h-2.5 rounded-full transition-all duration-300"
                  style={{ width: `${(step / totalSteps) * 100}%` }}
                ></div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-0">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* === LANGKAH 1: DETAIL LAYANAN === */}
                  {step === 1 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-[#24364B] mb-5 border-b border-gray-200 pb-4">
                        Detail Layanan
                      </h3>
                      <div className="grid grid-cols-1 gap-5">
                        {/* 1. Layanan */}
                        <FormField
                          label="1. Layanan OPD Tujuan"
                          htmlFor="id_jenis_pelayanan"
                        >
                          <select
                            id="id_jenis_pelayanan"
                            name="id_jenis_pelayanan"
                            value={form.id_jenis_pelayanan || ""}
                            onChange={handleSelectChange}
                            className={inputStyle}
                            disabled={isLoadingLayanan}
                          >
                            <option value="" disabled>
                              {isLoadingLayanan
                                ? "-- Memuat layanan... --"
                                : layananList.length === 0
                                ? "-- Tidak ada layanan tersedia --"
                                : "-- Pilih standar layanan --"}
                            </option>
                            {layananList.map((layanan) => (
                              <option
                                key={layanan.id_jenis_pelayanan}
                                value={layanan.id_jenis_pelayanan}
                              >
                                [{layanan.opd?.nama_opd}] {layanan.nama_standar}
                              </option>
                            ))}
                          </select>
                          {isLoadingLayanan ? (
                            <p className="text-xs text-blue-500 mt-1.5">
                              Memuat daftar layanan...
                            </p>
                          ) : (
                            <p className="text-xs text-gray-500 mt-1.5">
                              Pilih layanan yang sesuai dengan kebutuhan Anda.
                            </p>
                          )}
                        </FormField>

                        {/* 2. Judul Kegiatan */}
                        <FormField
                          label="2. Judul Kegiatan"
                          htmlFor="judul_pengajuan"
                        >
                          <input
                            type="text"
                            id="judul_pengajuan"
                            name="judul_pengajuan"
                            placeholder="Masukkan Judul Kegiatan"
                            value={form.judul_pengajuan}
                            onChange={handleInputChange}
                            className={inputStyle}
                          />
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Permintaan Data Statistik 2024
                          </p>
                        </FormField>

                        {/* 3. Deskripsi */}
                        <FormField
                          label="3. Deskripsi / Keperluan"
                          htmlFor="deskripsi_singkat"
                        >
                          <textarea
                            id="deskripsi_singkat"
                            name="deskripsi_singkat"
                            rows={3}
                            placeholder="Masukkan Deskripsi Keperluan Pengajuan"
                            value={form.deskripsi_singkat}
                            onChange={handleInputChange}
                            className={inputStyle}
                          />
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Untuk keperluan penyusunan Laporan Kinerja
                            (LKIP) Tahun 2024.
                          </p>
                        </FormField>
                      </div>
                    </div>
                  )}

                  {/* === LANGKAH 2: IDENTITAS PEMOHON === */}
                  {step === 2 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-[#24364B] mb-5 border-b border-gray-200 pb-4">
                        Identitas Pemohon & Waktu
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* 4. Tanggal Mulai */}
                        <div>
                          <FormField
                            label="4. Tanggal Mulai"
                            htmlFor="periode_mulai"
                          >
                            <input
                              type="date"
                              id="periode_mulai"
                              name="periode_mulai"
                              value={form.periode_mulai}
                              onChange={handleInputChange}
                              className={inputStyle}
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Pilih tanggal mulai kegiatan.
                          </p>
                        </div>

                        {/* 5. Tanggal Selesai */}
                        <div>
                          <FormField
                            label="5. Tanggal Selesai"
                            htmlFor="periode_selesai"
                          >
                            <input
                              type="date"
                              id="periode_selesai"
                              name="periode_selesai"
                              value={form.periode_selesai}
                              onChange={handleInputChange}
                              className={inputStyle}
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Pilih estimasi tanggal selesai.
                          </p>
                        </div>

                        {/* 6. Nama Lengkap */}
                        <div>
                          <FormField
                            label="6. Nama Lengkap Pemohon"
                            htmlFor="nama_pemohon_lengkap"
                          >
                            <input
                              type="text"
                              id="nama_pemohon_lengkap"
                              name="nama_pemohon_lengkap"
                              placeholder="Masukkan Nama Lengkap"
                              value={form.nama_pemohon_lengkap}
                              onChange={handleInputChange}
                              className={inputStyle}
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Budi Santoso, S.Kom.
                          </p>
                        </div>

                        {/* 7. Instansi */}
                        <div>
                          <FormField
                            label="7. Instansi / OPD Pemohon"
                            htmlFor="instansi_pemohon"
                          >
                            <input
                              type="text"
                              id="instansi_pemohon"
                              name="instansi_pemohon"
                              placeholder="Masukkan Instansi Asal"
                              value={form.instansi_pemohon}
                              onChange={handleInputChange}
                              className={inputStyle}
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: Dinas Komunikasi dan Informatika.
                          </p>
                        </div>

                        {/* 8. NIK */}
                        <div className="md:col-span-2">
                          <FormField label="8. NIK Pemohon" htmlFor="nik_pemohon">
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={16}
                              id="nik_pemohon"
                              name="nik_pemohon"
                              placeholder="Masukkan NIK (16 Digit)"
                              value={form.nik_pemohon}
                              onChange={(e) => {
                                const val = e.target.value.replace(/\D/g, "");
                                setForm((p) => ({ ...p, nik_pemohon: val }));
                              }}
                              className={inputStyle}
                            />
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Contoh: 3577012301850001 (Sesuai KTP 16 Digit).
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* === LANGKAH 3: UPLOAD BERKAS === */}
                  {step === 3 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-[#24364B] mb-5 border-b border-gray-200 pb-4">
                        Berkas Pendukung
                      </h3>
                      <div className="grid grid-cols-1 gap-5">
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
                            className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition-all bg-gray-50 hover:bg-gray-100 ${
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
                          // STATE TERISI (FILE CARD)
                          <div className="flex items-center justify-between p-3 border border-gray-200 rounded-lg bg-gray-50 h-20">
                            <div className="flex items-center space-x-3 w-full overflow-hidden">
                              <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
                                {fileBerkas.type.startsWith("image/") ? (
                                  <ImageIcon className="w-5 h-5 text-blue-600" />
                                ) : (
                                  <FileText className="w-5 h-5 text-blue-600" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-sm font-medium text-gray-900 truncate">
                                  {fileBerkas.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {(fileBerkas.size / 1024 / 1024).toFixed(2)}{" "}
                                  MB
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                              {/* TOMBOL PREVIEW */}
                              <button
                                type="button"
                                onClick={handlePreviewFile}
                                className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition-colors whitespace-nowrap"
                              >
                                {getDetailButtonText()}
                              </button>

                              {/* TOMBOL HAPUS */}
                              <button
                                type="button"
                                onClick={handleRemoveFile}
                                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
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
                  )}
                </motion.div>
              </AnimatePresence>

              {/* === NAVIGATION BUTTONS === */}
              <div className="flex justify-between pt-6 border-t border-gray-200 mt-6">
                {/* Tombol Kembali (Style Baru: Gray Shadow & Scale Effect) */}
                <button
                  type="button"
                  onClick={prevStep}
                  className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg border border-gray-300 text-gray-700 bg-white shadow-[0_4px_14px_0_rgba(0,0,0,0.1)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.15)] hover:scale-[1.02] hover:bg-gray-50 ${
                    step === 1 ? "opacity-0 invisible" : "opacity-100 visible"
                  }`}
                >
                  {/* Icon Panah bergerak ke KIRI saat hover */}
                  <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                  Kembali
                </button>

                {/* Tombol Lanjut / Submit (Style Baru: Blue Shadow & Scale Effect) */}
                <button
                  type="submit"
                  disabled={isSubmitting || isLoadingLayanan}
                  className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg 
                    ${isSubmitting || isLoadingLayanan
                      ? "bg-gray-300 cursor-not-allowed text-gray-500 shadow-none"
                      : "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-[0_4px_14px_0_rgba(0,118,255,0.39)] hover:shadow-[0_6px_20px_rgba(0,118,255,0.23)] hover:scale-[1.02]"
                    }`}
                >
                  {isSubmitting ? (
                    "Mengirim..."
                  ) : step === 3 ? (
                    <>
                      Kirim Pengajuan
                      {/* [ANIMASI] Icon Send bergerak serong kanan atas */}
                      <Send className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </>
                  ) : (
                    <>
                      Lanjut
                      {/* [ANIMASI] Icon Panah bergerak ke kanan */}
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