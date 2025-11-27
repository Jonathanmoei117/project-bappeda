"use client";

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

// Icons
import {
  ArrowLeft,
  ArrowRight,
  Send,
  UploadCloud,
  FileText,
  Image as ImageIcon,
  X,
  House,
  Calendar as CalendarIcon,
  ChevronDown,
  Check,
  ChevronsUpDown,
  Search,
} from "lucide-react";

// --- IMPORTS UI ---
import { Button } from "@/app/ui/button";

import { Calendar } from "@/app/ui/calendar";
import { id } from "date-fns/locale";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/ui/popover";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/app/ui/card";
import { JenisPelayanan } from "@/types/layanan";
import { AlertNotification, AlertQuestion } from "@/app/ui/Alert";

import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";

// --- Custom Type untuk Error Handling ---
interface ApiError {
  response?: {
    data?: {
      error?: string;
      message?: string;
    };
  };
  message?: string;
}

const FormField = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="space-y-2">
    <label className="text-sm font-semibold text-[#24364B]">
      {label} <span className="text-red-500">*</span>
    </label>
    {children}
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

  const [openCombobox, setOpenCombobox] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Helper untuk mengelompokkan layanan berdasarkan OPD
  const groupedLayanan = useMemo(() => {
    const groups: Record<string, JenisPelayanan[]> = {};

    // Filter berdasarkan search query
    const filtered = layananList.filter(
      (item) =>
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

  // State untuk Popover Kalender
  const [isCalendarMulaiOpen, setIsCalendarMulaiOpen] = useState(false);
  const [isCalendarSelesaiOpen, setIsCalendarSelesaiOpen] = useState(false);

  const [step, setStep] = useState(1);
  const totalSteps = 3;

  const nextStep = () => setStep((prev) => Math.min(prev + 1, totalSteps));
  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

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

  // Handler Date Picker Custom
  const handleDateSelect = (
    field: "periode_mulai" | "periode_selesai",
    date: Date | undefined
  ) => {
    if (date) {
      const formattedDate = format(date, "yyyy-MM-dd");
      setForm((prev) => ({ ...prev, [field]: formattedDate }));

      // Tutup popover setelah memilih
      if (field === "periode_mulai") setIsCalendarMulaiOpen(false);
      if (field === "periode_selesai") setIsCalendarSelesaiOpen(false);
    }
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (step === 1) {
      nextStep();
      return;
    }

    if (step === 2) {
      nextStep();
      return;
    }

    if (step === 3) {
      if (!form.id_jenis_pelayanan || form.id_jenis_pelayanan === 0) {
        AlertNotification(
          "Layanan Belum Dipilih",
          "Mohon kembali ke Langkah 1 dan pilih 'Layanan OPD Tujuan' agar data bisa disimpan.",
          "warning"
        );
        return;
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
      } catch (err) {
        console.error(err);
        const error = err as ApiError;
        const errorMessage =
          error.response?.data?.error ||
          error.message ||
          "Terjadi kesalahan koneksi server.";

        AlertNotification("Gagal Mengirim Pengajuan", errorMessage, "error");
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
              <BreadcrumbLink
                href="/opd/dashboard"
                className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200"
              >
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
        <Card className="bg-white border border-gray-200 overflow-hidden shadow-md">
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
                  {step === 1 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-[#24364B] mb-5 border-b border-gray-200 pb-4">
                        Detail Layanan
                      </h3>
                      <div className="grid grid-cols-1 gap-5">
                        <FormField label="1. Layanan OPD Tujuan">
                          <Popover
                            open={openCombobox}
                            onOpenChange={setOpenCombobox}
                          >
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                role="combobox"
                                aria-expanded={openCombobox}
                                className="w-full justify-between bg-gray-50 border-gray-300 text-left font-normal h-[46px] hover:bg-white"
                              >
                                {form.id_jenis_pelayanan
                                  ? layananList.find(
                                      (l) =>
                                        l.id_jenis_pelayanan ===
                                        form.id_jenis_pelayanan
                                    )?.nama_standar
                                  : "Cari atau pilih layanan..."}
                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-[400px] p-0 bg-white"
                              align="start"
                            >
                              <div className="flex items-center border-b px-3">
                                <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                                <input
                                  className="flex h-11 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-gray-400"
                                  placeholder="Cari layanan..."
                                  value={searchQuery}
                                  onChange={(e) =>
                                    setSearchQuery(e.target.value)
                                  }
                                />
                              </div>
                              <div className="max-h-[300px] overflow-y-auto p-1">
                                {Object.keys(groupedLayanan).length === 0 ? (
                                  <div className="py-6 text-center text-sm text-gray-500">
                                    Layanan tidak ditemukan.
                                  </div>
                                ) : (
                                  Object.entries(groupedLayanan).map(
                                    ([opdName, items]) => (
                                      <div key={opdName}>
                                        <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 bg-gray-50">
                                          {opdName}
                                        </div>
                                        {items.map((layanan) => (
                                          <div
                                            key={layanan.id_jenis_pelayanan}
                                            onClick={() => {
                                              setForm((prev) => ({
                                                ...prev,
                                                id_jenis_pelayanan:
                                                  layanan.id_jenis_pelayanan,
                                                id_opd_tujuan:
                                                  layanan.id_opd || 0,
                                              }));
                                              setOpenCombobox(false);
                                            }}
                                            className={cn(
                                              "relative flex select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-blue-50 hover:text-blue-700 cursor-pointer transition-colors",
                                              form.id_jenis_pelayanan ===
                                                layanan.id_jenis_pelayanan
                                                ? "bg-blue-50 text-blue-700"
                                                : "text-gray-900"
                                            )}
                                          >
                                            <Check
                                              className={cn(
                                                "mr-2 h-4 w-4",
                                                form.id_jenis_pelayanan ===
                                                  layanan.id_jenis_pelayanan
                                                  ? "opacity-100"
                                                  : "opacity-0"
                                              )}
                                            />
                                            {layanan.nama_standar}
                                          </div>
                                        ))}
                                      </div>
                                    )
                                  )
                                )}
                              </div>
                            </PopoverContent>
                          </Popover>
                        </FormField>

                        <FormField label="2. Judul Kegiatan">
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

                        <FormField label="3. Deskripsi / Keperluan">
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

                  {step === 2 && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                      <h3 className="text-xl font-bold text-[#24364B] mb-5 border-b border-gray-200 pb-4">
                        Identitas Pemohon & Waktu
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* --- CALENDAR CUSTOM 1: TANGGAL MULAI --- */}
                        <div>
                          <FormField label="4. Tanggal Mulai">
                            <Popover
                              open={isCalendarMulaiOpen}
                              onOpenChange={setIsCalendarMulaiOpen}
                            >
                              <PopoverTrigger asChild>
                                <Button
                                  variant={"outline"}
                                  className={cn(
                                    "w-full justify-between text-left font-normal bg-gray-50 border-gray-300 h-[46px] hover:bg-white group", // Tambahkan 'group'
                                    !form.periode_mulai &&
                                      "text-muted-foreground",
                                    isCalendarMulaiOpen &&
                                      "border-blue-500 ring-2 ring-blue-100" // Highlight saat aktif
                                  )}
                                >
                                  <div className="flex items-center">
                                    <CalendarIcon className="mr-2 h-4 w-4 text-gray-500 group-hover:text-blue-600 transition-colors" />
                                    {form.periode_mulai ? (
                                      <span className="text-gray-900">
                                        {format(
                                          new Date(form.periode_mulai),
                                          "dd/MM/yyyy"
                                        )}
                                      </span>
                                    ) : (
                                      <span className="text-gray-400">
                                        Pilih tanggal
                                      </span>
                                    )}
                                  </div>
                                  {/* LOGIKA ANIMASI PANAH DISINI */}
                                  <ChevronDown
                                    className={cn(
                                      "h-4 w-4 opacity-50 transition-transform duration-300 ease-in-out",
                                      isCalendarMulaiOpen &&
                                        "rotate-180 opacity-100 text-blue-600"
                                    )}
                                  />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-auto p-0 border-none shadow-xl rounded-lg"
                                align="start"
                              >
                                <Calendar 
                                  mode="single"
                                  selected={form.periode_mulai ? new Date(form.periode_mulai) : undefined}
                                  onSelect={(date) => handleDateSelect("periode_mulai", date)}
                                  initialFocus
                                  locale={id} 
                                  captionLayout="dropdown" 
                                  fromYear={2000} 
                                  toYear={2030}
                                />
                              </PopoverContent>
                            </Popover>
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Pilih tanggal mulai kegiatan (dd/mm/yyyy).
                          </p>
                        </div>

                        {/* --- CALENDAR CUSTOM 2: TANGGAL SELESAI --- */}
                        <div>
                          <FormField label="5. Tanggal Selesai">
                            <Popover
                              open={isCalendarSelesaiOpen}
                              onOpenChange={setIsCalendarSelesaiOpen}
                            >
                              <PopoverTrigger asChild>
                                <Button
                                  variant={"outline"}
                                  className={cn(
                                    "w-full justify-between text-left font-normal bg-gray-50 border-gray-300 h-[46px] hover:bg-white group",
                                    !form.periode_selesai &&
                                      "text-muted-foreground",
                                    isCalendarSelesaiOpen &&
                                      "border-blue-500 ring-2 ring-blue-100"
                                  )}
                                >
                                  <div className="flex items-center">
                                    <CalendarIcon className="mr-2 h-4 w-4 text-gray-500 group-hover:text-blue-600 transition-colors" />
                                    {form.periode_selesai ? (
                                      <span className="text-gray-900">
                                        {format(
                                          new Date(form.periode_selesai),
                                          "dd/MM/yyyy"
                                        )}
                                      </span>
                                    ) : (
                                      <span className="text-gray-400">
                                        Pilih tanggal
                                      </span>
                                    )}
                                  </div>
                                  {/* LOGIKA ANIMASI PANAH DISINI */}
                                  <ChevronDown
                                    className={cn(
                                      "h-4 w-4 opacity-50 transition-transform duration-300 ease-in-out",
                                      isCalendarSelesaiOpen &&
                                        "rotate-180 opacity-100 text-blue-600"
                                    )}
                                  />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-auto p-0 border-none shadow-xl rounded-lg"
                                align="start"
                              >
                                <Calendar 
                                  mode="single"
                                  selected={form.periode_mulai ? new Date(form.periode_mulai) : undefined}
                                  onSelect={(date) => handleDateSelect("periode_mulai", date)}
                                  initialFocus
                                  locale={id} 
                                  captionLayout="dropdown" 
                                  fromYear={2000} 
                                  toYear={2030}
                                />
                              </PopoverContent>
                            </Popover>
                          </FormField>
                          <p className="text-xs text-gray-500 mt-1.5">
                            Pilih estimasi tanggal selesai (dd/mm/yyyy).
                          </p>
                        </div>

                        <div>
                          <FormField label="6. Nama Lengkap Pemohon">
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

                        <div>
                          <FormField label="7. Instansi / OPD Pemohon">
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

                        <div className="md:col-span-2">
                          <FormField label="8. NIK Pemohon">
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
                              <button
                                type="button"
                                onClick={handlePreviewFile}
                                className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition-colors whitespace-nowrap"
                              >
                                {getDetailButtonText()}
                              </button>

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

              <div className="flex justify-between pt-6 border-t border-gray-200 mt-6">
                {/* TOMBOL KEMBALI */}
                {/* Warna: Gradasi Silver/Putih + NEON SILVER LEBIH TERANG */}
                <button
                  type="button"
                  onClick={prevStep}
                  className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg 
                  border border-gray-400 text-gray-800 
                  bg-gradient-to-r from-gray-500 via-gray-300 to-white hover:from-gray-600 hover:via-gray-400 hover:to-gray-100 
                  
                  /* EFEK NEON SILVER GLOWING */
                  /* Normal: Cahaya abu-abu perak menyebar lebih luas (20px) dan lebih tebal (0.6) */
                  shadow-[0_0_20px_rgba(192,192,192,0.6)] 
                  
                  /* Hover: Menjadi putih berkilau sangat terang */
                  hover:shadow-[0_0_35px_rgba(255,255,255,1)] 
                  hover:scale-[1.02] 

                  ${step === 1 ? "opacity-0 invisible" : "opacity-100 visible"}`}
                >
                  <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                  Kembali
                </button>

                {/* TOMBOL LANJUT / KIRIM (TETAP SAMA) */}
                <button
                  type="submit"
                  disabled={isSubmitting || isLoadingLayanan}
                  className={`group flex items-center justify-center px-6 h-12 font-bold transition-all duration-300 min-w-[150px] rounded-lg hover:scale-[1.02]
                    ${
                      isSubmitting || isLoadingLayanan
                        ? "bg-gray-300 cursor-not-allowed text-gray-500 shadow-none"
                        : step === 3
                        ? // Style saat KIRIM (Biru Solid + Neon Biru Kuat)
                          "bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.6)] hover:shadow-[0_0_35px_rgba(37,99,235,0.9)]"
                        : // Style saat LANJUT (Gradasi Putih-Biru + Neon Biru Muda)
                          "border border-blue-300 text-blue-900 bg-gradient-to-r from-white via-blue-300 to-blue-600 hover:from-blue-50 hover:via-blue-400 hover:to-blue-700 shadow-[0_0_15px_rgba(96,165,250,0.5)] hover:shadow-[0_0_25px_rgba(96,165,250,0.8)]"
                    }`}
                >
                  {isSubmitting ? (
                    "Mengirim..."
                  ) : step === 3 ? (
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