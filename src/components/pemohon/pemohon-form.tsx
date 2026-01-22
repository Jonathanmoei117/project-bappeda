"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, UploadCloud,  ArrowLeft, Loader2, House, Clock, ImageIcon, Eye, FileText, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import { OpdCombobox } from "@/components/search/combobox";
import { JenisLayananCombobox } from "@/components/search/layanancombobox";
import { useLayananStore } from "@/types/layananStore";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { Textarea } from "@/app/ui/textarea";
import { AlertNotification } from "@/app/ui/Alert";
import { Label } from "@radix-ui/react-label";
import ReCAPTCHA from "react-google-recaptcha";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
const MAX_FILE_SIZE = 100 * 1024 * 1024;

export default function Pemohon() {
  const [step, setStep] = useState<1 | 2>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLocked] = useState(false)
  const [files, setFiles] = useState<File[]>([]);
  const [captchaToken, setCaptchaToken] = React.useState<string | null>(null);
  const router = useRouter();

  const {
    selectedOpd,
    selectedJenisLayanan,
    setSelectedOpd,
    setSelectedJenisLayanan,
  } = useLayananStore();

  useEffect(() => {
    setSelectedOpd(null);
    setSelectedJenisLayanan(null);
  }, [setSelectedOpd, setSelectedJenisLayanan]);

  const [formData, setFormData] = useState({
    nama_lengkap: "",
    alamat: "",
    nomor_hp: "",
    email: "",
    judul: "",
    deskripsi: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // useEffect(() => {
  //   const lastSubmission = localStorage.getItem("last_submission_timestamp");
  //   if (lastSubmission) {
  //     const lastDate = parseInt(lastSubmission);
  //     const now = new Date().getTime();
  //     const oneDay = 24 * 60 * 60 * 1000;

  //     if (now - lastDate < oneDay) {
  //       setIsLocked(true);
  //     }
  //   }
  // }, []);


  const validateStep1 = () => {
    const e: Record<string, string> = {};

    if (!selectedOpd) e.opd = "OPD wajib dipilih";
    if (!selectedJenisLayanan) e.jenis = "Jenis layanan wajib dipilih";
    if (!formData.nama_lengkap) e.nama = "Nama wajib diisi";

    // 1. Validasi Alamat (Maksimal 50 Kata)
    if (!formData.alamat) {
      e.alamat = "Alamat wajib diisi";
    } else if (formData.alamat.length < 50) {
      // Jika karakter kurang dari 50, maka error muncul
      e.alamat = `Alamat terlalu pendek (Minimal 50 karakter, saat ini: ${formData.alamat.length})`;
    }

    // 2. Validasi Nomor HP (+62 dan Maksimal 15 Karakter)
    if (!formData.nomor_hp) {
      e.hp = "Nomor HP wajib diisi";
    } else if (!formData.nomor_hp.startsWith("+62")) {
      e.hp = "Nomor WhatsApp harus diawali dengan +62";
    } else if (formData.nomor_hp.length < 10) {
      e.hp = "Nomor WhatsApp terlalu pendek";
    } else if (formData.nomor_hp.length > 15) {
      e.hp = "Nomor WhatsApp maksimal 15 karakter (termasuk +62)";
    }

    // 3. Validasi Email (Harus ada @ dan domain .com)
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email) {
      e.email = "Email wajib diisi";
    } else if (!formData.email.includes("@")) {
      e.email = "Email harus mengandung karakter '@'";
    } else if (!formData.email.toLowerCase().endsWith(".com")) {
      e.email = "Email harus menggunakan domain '.com'";
    } else if (!emailRegex.test(formData.email)) {
      e.email = "Format email tidak valid (Contoh: nama@gmail.com)";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateStep2 = () => {
    const e: Record<string, string> = {};
    if (!formData.judul) e.judul = "Judul wajib diisi";
    if (!formData.deskripsi) e.deskripsi = "Deskripsi wajib diisi";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const processFile = (f: File) => {
    // 1. Cek Ukuran
    if (f.size > MAX_FILE_SIZE) {
      toast.error(`File ${f.name} terlalu besar (Maksimal 5MB)`);
      return;
    }

    // 2. Cek Duplikasi (Agar tidak upload file yang sama persis dua kali)
    const isDuplicate = files.some(existingFile =>
      existingFile.name === f.name && existingFile.size === f.size
    );

    if (isDuplicate) {
      toast.error(`File ${f.name} sudah ditambahkan.`);
      return;
    }

    // 3. Tambahkan ke state
    setFiles((prev) => [...prev, f]);

    // Reset value input agar bisa upload file lain dengan nama sama jika diperlukan nanti
    const inputElement = document.getElementById("file") as HTMLInputElement;
    if (inputElement) inputElement.value = "";
  };

  // [UBAH 3] Fungsi Hapus File
  const removeFile = (indexToRemove: number) => {
    setFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  // [UBAH 4] Fungsi Preview File
  const handlePreview = (fileToPreview: File) => {
    const url = URL.createObjectURL(fileToPreview);
    window.open(url, "_blank");
  };

  const handleSubmit = async () => {
    if (!captchaToken) {
      AlertNotification("Peringatan", "Silakan centang Captcha terlebih dahulu.", "warning");
      return;
    }


    if (!validateStep2()) return;
    setIsLoading(true);
    const body = new FormData();
    body.append("id_opd", String(selectedOpd?.id_opd));
    body.append(
      "id_jenis_pelayanan",
      String(selectedJenisLayanan?.id_jenis_pelayanan)
    );
    body.append("g-recaptcha-response", captchaToken);
    Object.entries(formData).forEach(([k, v]) => body.append(k, v));
    if (files.length > 0) {
      files.forEach((file) => {
        body.append("dokumen_path", file);
      });
    }

    try {
      const res = await fetch(`${apiUrl}/form-pemohon`, {
        method: "POST",
        body,
      });
      if (!res.ok) throw new Error();
      localStorage.setItem("last_submission_timestamp", new Date().getTime().toString());
      setIsSubmitted(true);
      setStep(1);
      setFormData({
        nama_lengkap: "",
        alamat: "",
        nomor_hp: "",
        email: "",
        judul: "",
        deskripsi: "",
      });
      setFiles([]);
      setSelectedOpd(null);
      setSelectedJenisLayanan(null);
    } catch {
      AlertNotification("Gagal", "Terjadi kesalahan", "error");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLocked && !isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md text-center space-y-6">
          <div className="bg-yellow-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto">
            <Clock className="w-10 h-10 text-yellow-600" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-gray-900">Batas Pengiriman Tercapai</h2>
            <p className="text-gray-500">
              Anda hanya dapat mengirimkan satu permohonan dalam 24 jam. Silakan kembali lagi besok.
            </p>
          </div>
          <Button onClick={() => router.push("/")} className="w-full bg-blue-500">
            Kembali ke Beranda
          </Button>
        </div>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md text-center space-y-8 animate-in fade-in zoom-in duration-500">
          <div className="bg-green-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
          <div className="space-y-3">
            <h2 className="text-3xl font-bold text-gray-900">Berhasil Terkirim!</h2>
            <p className="text-gray-500 text-base leading-relaxed">
              Permohonan Anda telah kami terima dan akan segera diproses oleh tim terkait
            </p>
            <p className="text-xs text-amber-600 bg-amber-50 py-2 px-3 rounded-md border border-amber-100 mt-4">
              Catatan: Anda hanya dapat mengirimkan satu permohonan dalam 24 jam.
            </p>
          </div>

          <div className="pt-4">
            <Button
              onClick={() => router.push("/")}
              className="w-full h-12 bg-blue-600 text-white hover:bg-blue-700 shadow-md transition-all flex items-center justify-center gap-2"
            >
              <House className="w-5 h-5" />
              Kembali ke Halaman Utama
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-8 relative">
      {/* Close Button */}
      <button
        onClick={() => router.push("/")}
        className="absolute top-6 right-6 z-50 bg-gray-100 hover:bg-gray-200 text-gray-600 p-2 rounded-full transition-colors shadow-sm"
        title="Kembali ke Beranda"
      >
        <House className="w-5 h-5" />
      </button>
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="space-y-6 text-center mb-8">
          <div className="flex justify-center mb-4">
            <DotLottieReact
              src="https://lottie.host/96244273-1e09-4f81-ab0c-96079810e52d/Yf4VJK1RL9.lottie"
              loop
              autoplay

            />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Formulir Pelayanan</h1>
          <p className="text-gray-600 text-base">
            Isi formulir berikut untuk mengajukan permohonan layanan
          </p>

          {/* Stepper */}
          <div className="flex items-center justify-center gap-8 pt-6">
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step === 1 ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-400"}`}>
                {step === 2 ? "✓" : "1"}
              </div>
              <span className={`text-xs font-medium mt-2 ${step === 1 ? "text-blue-500" : "text-gray-400"}`}>
                Data Diri
              </span>
            </div>

            <div className="h-[2px] w-12 bg-gray-200" />

            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step === 2 ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-400"}`}>
                2
              </div>
              <span className={`text-xs font-medium mt-2 ${step === 2 ? "text-blue-500" : "text-gray-400"}`}>
                Permohonan
              </span>
            </div>
          </div>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 md:p-8">
          <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
            {step === 1 ? (
              <>
                {/* OPD Selection */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">
                      1
                    </div>
                    <Label htmlFor="opd" className="text-sm font-semibold text-gray-700">
                      Instansi Tujuan
                    </Label>
                  </div>
                  <div className="relative">
                    <OpdCombobox />
                    {errors.opd && (
                      <p className="text-xs text-red-500 mt-1 ml-8">{errors.opd}</p>
                    )}
                  </div>
                </div>

                {/* Jenis Layanan Selection */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">
                      2
                    </div>
                    <Label htmlFor="jenis-layanan" className="text-sm font-semibold text-gray-700">
                      Jenis Layanan
                    </Label>
                  </div>
                  <div className="relative">
                    <JenisLayananCombobox />
                    {errors.jenis && (
                      <p className="text-xs text-red-500 mt-1 ml-8">{errors.jenis}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 my-6">
                  <div className="h-px bg-gray-200 flex-1" />
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Identitas Pemohon
                  </span>
                  <div className="h-px bg-gray-200 flex-1" />
                </div>

                {/* Nama Lengkap */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">
                      3
                    </div>
                    <Label htmlFor="nama" className="text-sm font-semibold text-gray-700">
                      Nama Lengkap
                    </Label>
                  </div>
                  <Input
                    id="nama"
                    placeholder="Masukkan nama lengkap sesuai identitas"
                    value={formData.nama_lengkap}
                    onChange={(e) => setFormData({ ...formData, nama_lengkap: e.target.value })}
                    disabled={isLoading}
                    className="h-12 text-base"
                  />
                  {errors.nama && (
                    <p className="text-xs text-red-500 mt-1 ml-8">{errors.nama}</p>
                  )}
                </div>

                {/* Nomor HP */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">
                      4
                    </div>
                    <Label htmlFor="nomor_hp" className="text-sm font-semibold text-gray-700">
                      Nomor WhatsApp
                    </Label>
                  </div>
                  <Input
                    id="nomor_hp"
                    placeholder="+62812XXXXXXXX"
                    value={formData.nomor_hp}
                    onChange={(e) => {
                      let value = e.target.value;
                      if (value.startsWith('0')) {
                        value = '+62' + value.substring(1);
                      }
                      setFormData({ ...formData, nomor_hp: value });
                    }}
                    disabled={isLoading}
                    className="h-12 text-base"
                  />
                  {errors.hp && (
                    <p className="text-xs text-red-500 mt-1 ml-8">{errors.hp}</p>
                  )}
                </div>

                {/* Email */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">
                      5
                    </div>
                    <Label htmlFor="email" className="text-sm font-semibold text-gray-700">
                      Email Aktif
                    </Label>
                  </div>
                  <Input
                    id="email"
                    type="email"
                    placeholder="alamat.email@anda.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    disabled={isLoading}
                    className="h-12 text-base"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-500 mt-1 ml-8">{errors.email}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">
                      6
                    </div>
                    <Label htmlFor="alamat" className="text-sm font-semibold text-gray-700">
                      Alamat Lengkap
                    </Label>
                  </div>

                  <Textarea
                    id="alamat"
                    placeholder="Tuliskan alamat domisili lengkap Anda (Minimal 50 karakter)"
                    value={formData.alamat}
                    onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                    disabled={isLoading}
                    // PENTING: Jangan gunakan maxLength={50} di sini karena kita butuh minimal 50
                    className="min-h-[100px] text-base"
                  />

                  <div className="flex justify-between items-center mt-1 px-1">
                    <p className="text-[11px] text-gray-500 italic">
                      *Mohon isi alamat dengan detail (RT/RW, No. Rumah, Kelurahan)
                    </p>
                    {/* Warna merah jika masih di bawah 50, hijau jika sudah memenuhi syarat */}
                    <p className={`text-xs font-bold ${formData.alamat.length < 50 ? 'text-red-500' : 'text-green-600'}`}>
                      {formData.alamat.length} / Minimal 50 karakter
                    </p>
                  </div>

                  {errors.alamat && (
                    <p className="text-xs text-red-500 mt-1 ml-8 font-medium">
                      {errors.alamat}
                    </p>
                  )}
                </div>

                {/* Next Button */}
                <div className="pt-6">
                  <Button
                    type="button"
                    className="w-full h-12 text-base font-medium bg-blue-500 text-white hover:bg-blue-400"
                    onClick={() => validateStep1() && setStep(2)}
                    disabled={isLoading}
                  >
                    Lanjutkan ke Langkah Berikutnya
                  </Button>
                </div>
              </>
            ) : (
              <>
                {/* Judul Permohonan */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">
                      1
                    </div>
                    <Label htmlFor="judul" className="text-sm font-semibold text-gray-700">
                      Judul Permohonan
                    </Label>
                  </div>
                  <Input
                    id="judul"
                    placeholder="Apa permohonan yang ingin Anda sampaikan?"
                    value={formData.judul}
                    onChange={(e) => setFormData({ ...formData, judul: e.target.value })}
                    disabled={isLoading}
                    className="h-12 text-base"
                  />
                  {errors.judul && (
                    <p className="text-xs text-red-500 mt-1 ml-8">{errors.judul}</p>
                  )}
                </div>

                {/* Deskripsi */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">
                      2
                    </div>
                    <Label htmlFor="deskripsi" className="text-sm font-semibold text-gray-700">
                      Deskripsi Lengkap
                    </Label>
                  </div>
                  <Textarea
                    id="deskripsi"
                    placeholder="Jelaskan secara mendalam mengenai kebutuhan permohonan Anda..."
                    value={formData.deskripsi}
                    onChange={(e) => setFormData({ ...formData, deskripsi: e.target.value })}
                    disabled={isLoading}
                    className="min-h-[150px] text-base"
                  />
                  {errors.deskripsi && (
                    <p className="text-xs text-red-500 mt-1 ml-8">{errors.deskripsi}</p>
                  )}
                </div>

                {/* File Upload */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center">3</div>
                      <Label htmlFor="file" className="text-sm font-semibold text-gray-700">Lampiran Pendukung (tidak wajib)</Label>
                    </div>

                    <div
                      className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50/20 transition-colors"
                      onClick={() => document.getElementById("file")?.click()}
                    >
                      <div className="bg-blue-50 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4">
                        <UploadCloud className="text-blue-500" size={22} />
                      </div>
                      <p className="font-medium text-gray-800">Klik untuk Unggah Berkas</p>
                      <p className="text-sm text-gray-500 mt-1">PDF, PNG, atau JPG (Maksimal 5 MB per file)</p>
                      <input
                        id="file"
                        type="file"
                        hidden
                        // Reset value biar onChange mentrigger ulang jika file sama dipilih
                        onClick={(e) => (e.currentTarget.value = "")}
                        onChange={(e) => e.target.files && processFile(e.target.files[0])}
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                 {files.length > 0 && (
                    <div className="grid gap-2">
                      {files.map((f, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded-md border border-gray-200">
                          <div className="flex items-center gap-2 overflow-hidden">
                            {/* Icon lebih kecil & rounded-md */}
                            <div className={`w-8 h-8 rounded-md flex items-center justify-center font-medium text-xs flex-shrink-0 ${f.type.includes('image') ? 'bg-purple-100 text-purple-600' : 'bg-red-100 text-red-600'}`}>
                              {f.type.includes('image') ? <ImageIcon size={16} /> : <FileText size={16} />}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-700 truncate leading-tight">{f.name}</p>
                              <p className="text-[10px] text-gray-500">{(f.size / 1024 / 1024).toFixed(2)} MB</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-1 flex-shrink-0">
                            {/* Tombol Preview */}
                            <button
                              type="button"
                              onClick={() => handlePreview(f)}
                              className="p-1.5 hover:bg-blue-100 text-blue-600 rounded-md transition-colors"
                              title="Lihat File"
                              disabled={isLoading}
                            >
                              <Eye size={16} />
                            </button>
                            {/* Tombol Hapus */}
                            <button
                              type="button"
                              onClick={() => removeFile(index)}
                              className="p-1.5 hover:bg-red-100 text-red-600 rounded-md transition-colors"
                              title="Hapus File"
                              disabled={isLoading}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-center mb-6">
                  <ReCAPTCHA
                    sitekey="6LdvJT8sAAAAAOtz0A5fF8nb4KEh7jP7GlihyU0g"
                    onChange={(token) => setCaptchaToken(token)}
                  />
                </div>
                <div className="flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 h-12 text-base font-medium"
                    onClick={() => setStep(1)}
                    disabled={isLoading}
                  >
                    <ArrowLeft className="mr-2" size={16} />
                    Kembali
                  </Button>

                  <Button
                    type="button"
                    className="flex-1 h-12 text-base font-medium bg-blue-500 text-white hover:bg-blue-400"
                    onClick={handleSubmit}
                    // LOGIKA PENTING: Tombol mati jika isLoading ATAU captcha belum diisi
                    disabled={isLoading || !captchaToken}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Mengirim...
                      </>
                    ) : (
                      "Kirim Pengajuan"
                    )}
                  </Button>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}