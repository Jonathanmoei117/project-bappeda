"use client";

import React, { useState, useEffect, DragEvent } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

import { FormPemohon, JenisPelayanan, OPD } from "@/types/layanan";
import { OpdCombobox } from "@/components/search/combobox";
import { JenisLayananCombobox } from "@/components/search/layanancombobox";
import { useLayananStore } from "@/types/layananStore";
import { Card, CardHeader, CardTitle, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { Textarea } from "@/app/ui/textarea";
import { Label } from "@/app/ui/label";

import {
  UploadCloud,
  X,
  User,
  FileText,
  Smartphone,
  CheckCircle,
  Home,
} from "lucide-react";
import { AlertNotification } from "@/app/ui/Alert";
import Image from "next/image";


const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export default function PemohonForm() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const {
    selectedOpd,
    selectedJenisLayanan,
    setSelectedJenisLayanan,
    setSelectedOpd,
  }: {
    selectedOpd: OPD | null;
    selectedJenisLayanan: JenisPelayanan | null;
    setSelectedJenisLayanan: (v: JenisPelayanan | null) => void;
    setSelectedOpd: (v: OPD | null) => void;
  } = useLayananStore();

  const [formData, setFormData] = useState<Partial<FormPemohon>>({
    nama_lengkap: "",
    nik: "",
    alamat: "",
    nomor_hp: "",
    email: "",
    judul: "",
    deskripsi: "",
    dokumen: null,
    id_opd: undefined,
    jenis_layanan: undefined,
  });

  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // ================= VALIDATION FUNCTIONS =====================
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateNIK = (nik: string): boolean => {
    const nikRegex = /^\d{0,16}$/;
    return nikRegex.test(nik);
  };

  const validatePhone = (phone: string): boolean => {
    const phoneRegex = /^\d{0,15}$/;
    return phoneRegex.test(phone);
  };

  // ================= FILE HANDLER =====================
  const processFile = (uploadedFile: File) => {
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/jpg",
    ];
    if (!allowedTypes.includes(uploadedFile.type)) {
      toast.error("Tipe file tidak diizinkan. Harap unggah PDF atau gambar.");
      return;
    }

    if (uploadedFile.size > MAX_FILE_SIZE) {
      toast.error("Ukuran file terlalu besar. Maksimal 5MB.");
      return;
    }

    setFile(uploadedFile);
    setFormData((prev) => ({ ...prev, dokumen: uploadedFile }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = e.target.files?.[0];
    if (uploaded) processFile(uploaded);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const dropped = e.dataTransfer.files[0];
    if (dropped) processFile(dropped);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(null);
    }
  }, [file]);

  const removeFile = () => {
    setFile(null);
    setPreviewUrl(null);
    setFormData((prev) => ({ ...prev, dokumen: null }));
  };

  // ================= SUBMISSION LIMITER =====================
  const canSubmitToday = () => {
    const nik = formData.nik;
    if (!nik) return true;

    const key = `submit_${nik}`;
    const last = localStorage.getItem(key);

    if (!last) return true;

    const lastDate = new Date(last);
    const now = new Date();

    return (
      lastDate.getFullYear() !== now.getFullYear() ||
      lastDate.getMonth() !== now.getMonth() ||
      lastDate.getDate() !== now.getDate()
    );
  };

  const saveSubmitDate = () => {
    const nik = formData.nik;
    if (!nik) return;
    localStorage.setItem(`submit_${nik}`, new Date().toString());
  };

  // ================== FORM STATE SYNC ==================
  useEffect(() => {
    if (!selectedOpd) {
      setSelectedJenisLayanan(null);
      setFormData((prev) => ({
        ...prev,
        id_opd: undefined,
        jenis_layanan: undefined,
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, id_opd: selectedOpd.id_opd }));
  }, [selectedOpd, setSelectedJenisLayanan]);

  useEffect(() => {
    if (selectedJenisLayanan) {
      setFormData((prev) => ({
        ...prev,
        jenis_layanan: selectedJenisLayanan.id_jenis_pelayanan,
      }));
    } else {
      setFormData((prev) => ({ ...prev, jenis_layanan: undefined }));
    }
  }, [selectedJenisLayanan]);

  // ================= HANDLE INPUT ==================
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;

    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: "" }));
    }

    // Special handling for NIK and phone number
    if (name === "nik") {
      if (validateNIK(value)) {
        setFormData((prev) => ({ ...prev, [name]: value }));
      }
      return;
    }

    if (name === "nomor_hp") {
      if (validatePhone(value)) {
        setFormData((prev) => ({ ...prev, [name]: value }));
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ================= VALIDATE STEP 1 ==================
  const validateStep1 = (): boolean => {
    const errors: { [key: string]: string } = {};

    if (!selectedOpd) {
      errors.opd = "Harap pilih OPD";
    }

    if (!selectedJenisLayanan) {
      errors.jenisLayanan = "Harap pilih Jenis Layanan";
    }

    if (!formData.nama_lengkap?.trim()) {
      errors.nama_lengkap = "Nama lengkap harus diisi";
    }

    if (!formData.nik?.trim()) {
      errors.nik = "NIK harus diisi";
    } else if (formData.nik.length !== 16) {
      errors.nik = "NIK harus 16 digit";
    }

    if (!formData.nomor_hp?.trim()) {
      errors.nomor_hp = "Nomor HP harus diisi";
    } else if (formData.nomor_hp.length < 10) {
      errors.nomor_hp = "Nomor HP minimal 10 digit";
    }

    if (!formData.email?.trim()) {
      errors.email = "Email harus diisi";
    } else if (!validateEmail(formData.email)) {
      errors.email = "Format email tidak valid (contoh: email@anda.com)";
    }

    if (!formData.alamat?.trim()) {
      errors.alamat = "Alamat harus diisi";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ================= HANDLE SUBMIT ==================
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedOpd || !selectedJenisLayanan) {
      toast.error("Harap pilih OPD dan Jenis Layanan");
      return;
    }

    if (!validateStep1()) {
      AlertNotification(
        "Data Belum Lengkap",
        "Harap perbaiki data yang masih salah sebelum melanjutkan",
        "warning"
      );
      return;
    }

    if (!canSubmitToday()) {
      AlertNotification(
        "Gagal",
        "Anda sudah mengajukan permohonan dengan NIK ini hari ini. Silakan coba lagi besok.",
        "warning",
        3000
      );
      return;
    }

    setIsLoading(true);

    const body = new FormData();
    body.append("id_opd", String(formData.id_opd));
    body.append("jenis_layanan", String(formData.jenis_layanan));
    body.append("nama_lengkap", formData.nama_lengkap || "");
    body.append("nik", formData.nik || "");
    body.append("alamat", formData.alamat || "");
    body.append("nomor_hp", `+62${formData.nomor_hp}` || "");
    body.append("email", formData.email || "");
    body.append("judul", formData.judul || "");
    body.append("deskripsi", formData.deskripsi || "");
    if (file) body.append("dokumen", file);

    try {
      const res = await fetch(`${apiUrl}/form-pemohon`, {
        method: "POST",
        body,
      });

      if (!res.ok) throw new Error("Gagal mengirim data");

      AlertNotification(
        "Pengajuan Berhasil",
        "Data Anda berhasil dikirim!",
        "success",
        2000
      );

      saveSubmitDate();
      setIsSubmitted(true);
      setStep(1);

      // RESET FORM
      setFormData({
        nama_lengkap: "",
        nik: "",
        alamat: "",
        nomor_hp: "",
        email: "",
        judul: "",
        deskripsi: "",
        dokumen: null,
        id_opd: undefined,
        jenis_layanan: undefined,
      });

      setFile(null);
      setPreviewUrl(null);
      setSelectedOpd(null);
      setSelectedJenisLayanan(null);
      setFormErrors({});
    } catch {
      AlertNotification("Gagal", "Gagal mengirim data", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewSubmission = () => setIsSubmitted(false);
  const handleBackToHome = () => router.push("/");

  // ================ COMPONENT: SUCCESS MESSAGE ===================
  const SuccessMessage = () => (
    <div className="flex flex-col items-center justify-center text-center p-12 space-y-6">
      <CheckCircle className="w-20 h-20 text-[#67A1CA]" />
      <h2 className="text-3xl font-extrabold text-[#24364B]">
        Pengajuan Berhasil Dikirim!
      </h2>
      <p className="text-gray-600 text-lg max-w-md">
        Terima kasih, permohonan layanan Anda telah kami terima. Anda dapat
        memeriksa status pengajuan melalui Whatsapp atau email Anda.
      </p>
      <div className="flex flex-col sm:flex-row gap-4 mt-6 w-full max-w-xs">
        <Button
          onClick={handleBackToHome}
          className="bg-gray-300 hover:bg-gray-400 text-[#24364B] font-bold rounded-full transition flex items-center justify-center gap-2"
        >
          <Home className="w-4 h-4" />
          Kembali ke Menu Utama
        </Button>
        <Button
          onClick={handleNewSubmission}
          className="bg-[#67A1CA] hover:bg-[#5a93bb] transition text-white font-bold rounded-full"
        >
          Ajukan Permohonan Baru
        </Button>
      </div>
    </div>
  );

  // ====================== RETURN ==========================
  return (
    <div className="w-full flex justify-center px-6 sm:px-10 lg:px-20 py-10">
      <button
        onClick={() => router.push("/")}
        className="absolute top-6 right-6 bg-gray-200 hover:bg-gray-300 text-gray-700 p-2 rounded-full shadow-md transition-all"
        title="Tutup Form"
      >
        <X className="w-5 h-5" />
      </button>
      <Card className="w-full max-w-2xl shadow-2xl rounded-2xl border border-gray-100">
        <CardHeader className="rounded-t-2xl p-6 flex-row items-center space-y-0">
          <FileText className="h-6 w-6 text-[#67A1CA] mr-3" />
          <CardTitle className="text-2xl font-extrabold text-black">
            Form Pengajuan Pelayanan Publik
          </CardTitle>
        </CardHeader>

        <CardContent className="p-8">
          {isSubmitted ? (
            <SuccessMessage />
          ) : (
            <>
              {/* INDIKATOR STEP */}
              <div className="flex justify-center mb-8">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 flex justify-center items-center rounded-full text-white font-bold transition-all
                      ${step === 1
                        ? "bg-[#67A1CA] scale-110"
                        : "bg-gray-300"
                      }`}
                  >
                    1
                  </div>
                  <div className="w-16 h-[3px] bg-gray-300 rounded-full"></div>
                  <div
                    className={`w-10 h-10 flex justify-center items-center rounded-full text-white font-bold transition-all
                      ${step === 2
                        ? "bg-[#67A1CA] scale-110"
                        : "bg-gray-300"
                      }`}
                  >
                    2
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {/* ====================== STEP 1 ====================== */}
                {step === 1 && (
                  <div className="space-y-10 animate-fadeIn">
                    {/* ==== DETAIL LAYANAN ==== */}
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold text-[#24364B] border-b-2 border-[#67A1CA] pb-2 flex items-center">
                        <FileText className="w-5 h-5 mr-2 text-[#67A1CA]" />
                        Detail Layanan
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Label className="text-[#24364B] font-semibold mb-1 block">
                            Pilih OPD <span className="text-red-500">*</span>
                          </Label>
                          <OpdCombobox />
                          {formErrors.opd && (
                            <p className="text-red-500 text-sm mt-1">{formErrors.opd}</p>
                          )}
                        </div>

                        <div>
                          <Label className="text-[#24364B] font-semibold mb-1 block">
                            Jenis Pelayanan{" "}
                            <span className="text-red-500">*</span>
                          </Label>
                          <JenisLayananCombobox />
                          {formErrors.jenisLayanan && (
                            <p className="text-red-500 text-sm mt-1">{formErrors.jenisLayanan}</p>
                          )}
                          {selectedJenisLayanan && (
                            <p className="text-sm text-gray-600 mt-2 break-words">
                              {selectedJenisLayanan.id_jenis_pelayanan}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="h-px bg-gray-200" />

                    {/* ==== DATA PEMOHON ==== */}
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold text-[#24364B] border-b-2 border-[#67A1CA] pb-2 flex items-center">
                        <User className="w-5 h-5 mr-2 text-[#67A1CA]" />
                        Data Pemohon
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Input
                            name="nama_lengkap"
                            placeholder="Nama Lengkap"
                            value={formData.nama_lengkap || ""}
                            onChange={handleChange}
                            required
                            className={formErrors.nama_lengkap ? "border-red-500" : ""}
                          />
                          {formErrors.nama_lengkap && (
                            <p className="text-red-500 text-sm mt-1">{formErrors.nama_lengkap}</p>
                          )}
                        </div>
                        <div>
                          <Input
                            name="nik"
                            placeholder="NIK (16 Digit)"
                            value={formData.nik || ""}
                            onChange={handleChange}
                            required
                            maxLength={16}
                            className={formErrors.nik ? "border-red-500" : ""}
                          />
                          {formErrors.nik && (
                            <p className="text-red-500 text-sm mt-1">{formErrors.nik}</p>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <div className="flex items-center">
                            <span className="bg-gray-200 px-3 py-2 rounded-l-md border border-r-0 text-gray-600">
                              +62
                            </span>
                            <Input
                              name="nomor_hp"
                              placeholder="81234567890"
                              value={formData.nomor_hp || ""}
                              onChange={handleChange}
                              required
                              className={`rounded-l-none ${formErrors.nomor_hp ? "border-red-500" : ""}`}
                            />
                          </div>
                          {formErrors.nomor_hp && (
                            <p className="text-red-500 text-sm mt-1">{formErrors.nomor_hp}</p>
                          )}
                        </div>
                        <div>
                          <Input
                            type="email"
                            name="email"
                            placeholder="Email (cth: email@anda.com)"
                            value={formData.email || ""}
                            onChange={handleChange}
                            required
                            className={formErrors.email ? "border-red-500" : ""}
                          />
                          {formErrors.email && (
                            <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <Textarea
                          name="alamat"
                          placeholder="Alamat Lengkap Sesuai KTP"
                          rows={3}
                          value={formData.alamat || ""}
                          onChange={handleChange}
                          required
                          className={formErrors.alamat ? "border-red-500" : ""}
                        />
                        {formErrors.alamat && (
                          <p className="text-red-500 text-sm mt-1">{formErrors.alamat}</p>
                        )}
                      </div>
                    </div>

                    <Button
                      type="button"
                      className="w-full py-4 mt-4 bg-[#67A1CA] text-white font-bold rounded-xl"
                      onClick={() => {
                        if (validateStep1()) {
                          setStep(2);
                        }
                      }}
                    >
                      Lanjut ke Langkah 2
                    </Button>
                  </div>
                )}

                {/* ====================== STEP 2 ====================== */}
                {step === 2 && (
                  <div className="space-y-10 animate-fadeIn">
                    {/* === DESKRIPSI === */}
                    <div className="space-y-6">
                      <h3 className="text-xl font-bold text-[#24364B] border-b-2 border-[#67A1CA] pb-2 flex items-center">
                        <Smartphone className="w-5 h-5 mr-2 text-[#67A1CA]" />
                        Deskripsi Pengajuan
                      </h3>

                      <Input
                        name="judul"
                        placeholder="Judul Pengajuan (cth: Permohonan IMB)"
                        value={formData.judul || ""}
                        onChange={handleChange}
                        required
                      />

                      <Textarea
                        name="deskripsi"
                        placeholder="Deskripsikan kebutuhan pengajuan Anda secara jelas..."
                        rows={5}
                        value={formData.deskripsi || ""}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="h-px bg-gray-200" />

                    {/* === UPLOAD === */}
                    <div className="space-y-4">
                      <Label className="text-[#24364B] font-extrabold text-lg block">
                        Dokumen Pendukung{" "}
                        <span className="text-sm font-normal text-gray-500">
                          (Opsional)
                        </span>
                      </Label>

                      <div
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onClick={() =>
                          document.getElementById("fileInput")?.click()
                        }
                        className="border-4 border-dashed border-[#67A1CA] bg-sky-50/20 p-8 rounded-2xl text-center cursor-pointer transition-all hover:bg-sky-50/50"
                      >
                        <UploadCloud
                          className="mx-auto mb-3 text-[#24364B]"
                          size={48}
                        />
                        <p className="font-bold text-[#24364B]">
                          Seret atau klik untuk upload
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          (Maks. 5MB, format PDF, JPG, PNG)
                        </p>
                        <input
                          id="fileInput"
                          type="file"
                          className="hidden"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleFileChange}
                        />
                      </div>

                      {file && (
                        <div className="mt-4 relative p-4 border-2 border-[#67A1CA] rounded-xl bg-white shadow-lg flex items-center justify-between">
                          <div className="flex items-center gap-3 overflow-hidden">
                            {previewUrl ? (
                              <Image
                                src={previewUrl}
                                alt="preview"
                                width={48}
                                height={48}
                                className="w-12 h-12 object-cover rounded-md border flex-shrink-0"
                              />

                            ) : (
                              <div className="w-12 h-12 flex items-center justify-center bg-[#67A1CA] rounded-md text-white font-bold flex-shrink-0">
                                PDF
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-[#24364B] break-all">
                                {file.name}
                              </p>
                              <p className="text-sm text-gray-500">
                                {(file.size / (1024 * 1024)).toFixed(2)} MB
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={removeFile}
                            type="button"
                            className="text-red-500 hover:text-red-700 p-1 rounded-full transition flex-shrink-0 ml-2"
                          >
                            <X size={24} />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* === BUTTON === */}
                    <div className="flex flex-col sm:flex-row gap-4 mt-6">
                      <Button
                        type="button"
                        className="w-full sm:w-1/2 bg-gray-300 hover:bg-gray-400 text-[#24364B] font-bold"
                        onClick={() => setStep(1)}
                      >
                        Kembali
                      </Button>

                      <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full sm:w-1/2 bg-[#67A1CA] hover:bg-[#5a93bb] text-white font-bold"
                      >
                        {isLoading ? "Mengirim..." : "Kirim Pengajuan"}
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}