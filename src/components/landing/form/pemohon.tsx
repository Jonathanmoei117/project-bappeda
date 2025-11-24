"use client";

import React, { useState, useEffect, DragEvent } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import Image from "next/image"; // [FIX] Import Next/Image

// [FIX] Import OPD dari types agar tidak any
import { FormPemohon, JenisPelayanan, OPD } from "@/types/layanan";
import { OpdCombobox } from "@/components/search/combobox";
import JenisLayananCombobox from "@/components/search/layanancombobox";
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
  House,
} from "lucide-react";
import { AlertNotification } from "@/app/ui/Alert";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export default function PemohonForm() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  
  // [FIX] Berikan tipe yang benar pada destructured store values
  const {
    selectedOpd,
    selectedJenisLayanan,
    setSelectedJenisLayanan,
    setSelectedOpd,
  }: {
    selectedOpd: OPD | null; // Ganti any dengan OPD
    selectedJenisLayanan: JenisPelayanan | null;
    setSelectedJenisLayanan: (v: JenisPelayanan | null) => void;
    setSelectedOpd: (v: OPD | null) => void; // Ganti any dengan OPD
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

  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [jenisLayananItems, setJenisLayananItems] = useState<JenisPelayanan[]>(
    []
  );
  const [isLayananLoading, setIsLayananLoading] = useState(false);

  // ================= FILE HANDLER (Validasi 5MB) =====================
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
      AlertNotification(
        "File Terlalu Besar",
        "Ukuran file maksimal adalah 5MB.",
        "error"
      );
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
      setJenisLayananItems([]);
      setFormData((prev) => ({
        ...prev,
        id_opd: undefined,
        jenis_layanan: undefined,
      }));
      return;
    }

    const fetchJenisLayanan = async () => {
      setIsLayananLoading(true);
      setSelectedJenisLayanan(null);
      try {
        const res = await fetch(
          `${apiUrl}/standar-pelayanan/opd/${selectedOpd.id_opd}`
        );
        if (!res.ok) {
          throw new Error("Gagal mengambil data jenis layanan");
        }
        const data = await res.json();
        const approvedLayanan = data.data.filter(
          (layanan: JenisPelayanan) => layanan.status_validasi === "Disetujui"
        );
        setJenisLayananItems(approvedLayanan);
      } catch (error) {
        console.error(error);
        toast.error("Gagal memuat jenis layanan untuk OPD ini.");
        setJenisLayananItems([]);
      } finally {
        setIsLayananLoading(false);
      }
    };

    fetchJenisLayanan();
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

    if (name === "nik" || name === "nomor_hp") {
      if (!/^\d*$/.test(value)) {
        return; 
      }
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ================= HANDLE SUBMIT ==================
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedOpd || !formData.id_opd) {
      toast.error("Harap pilih OPD terlebih dahulu");
      return;
    }
    if (!selectedJenisLayanan || !formData.jenis_layanan) {
      toast.error("Harap pilih Jenis Layanan");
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
    body.append("nomor_hp", formData.nomor_hp || "");
    body.append("email", formData.email || "");
    body.append("judul", formData.judul || "");
    body.append("deskripsi", formData.deskripsi || "");
    if (file) body.append("dokumen", file);

    try {
      const res = await fetch(`${apiUrl}/form-pemohon`, {
        method: "POST",
        body,
      });

      await res.json();

      AlertNotification(
        "Pengajuan Berhasil",
        "Data Anda berhasil dikirim!",
        "success",
        2000
      );

      saveSubmitDate();
      setIsSubmitted(true);
      setStep(1);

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
    } catch {
      AlertNotification("Gagal", "Gagal mengirim data", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToMenu = () => {
    router.push("/"); 
  };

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
      <Button
        onClick={handleBackToMenu}
        className="mt-4 bg-[#67A1CA] hover:bg-[#5a93bb] transition text-white font-bold rounded-full px-8"
      >
        Kembali ke Menu Utama
      </Button>
    </div>
  );

  return (
    <div className="w-full min-h-screen flex justify-center px-6 sm:px-10 lg:px-20 py-10 relative">
        {!isSubmitted && (
        <div className="absolute top-6 left-6 z-20">
          <Button
            variant="outline"
            onClick={handleBackToMenu}
            className="flex items-center gap-2 rounded-full px-6 h-10 shadow-md border-transparent transition-all duration-300 ease-in-out bg-white text-[#67A1CA] hover:bg-[#67A1CA] hover:text-white hover:shadow-lg hover:-translate-y-0.5"
            title="Kembali ke Halaman Utama"
          >
            <House className="w-4 h-4" />
            <span className="font-semibold text-sm">Beranda</span>
          </Button>
        </div>
        )}

        <Card className="w-full max-w-2xl shadow-2xl rounded-2xl border border-gray-100 relative z-10 bg-white">

        <CardHeader className="rounded-t-2xl p-6 flex flex-col space-y-2 mt-8 sm:mt-0">
          <div className="flex items-center">
            <FileText className="h-6 w-6 text-[#67A1CA] mr-3" />
            <CardTitle className="text-2xl font-extrabold text-black text-center">
              Form Pengajuan Pelayanan
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="p-8">
          {isSubmitted ? (
            <SuccessMessage />
          ) : (
            <>
              <div className="flex justify-center mb-8">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 flex justify-center items-center rounded-full text-white font-bold transition-all
                      ${
                        step === 1
                          ? "bg-[#67A1CA] scale-110"
                          : "bg-gray-300"
                      }`}
                  >
                    1
                  </div>
                  <div className="w-16 h-[3px] bg-gray-300 rounded-full"></div>
                  <div
                    className={`w-10 h-10 flex justify-center items-center rounded-full text-white font-bold transition-all
                      ${
                        step === 2
                          ? "bg-[#67A1CA] scale-110"
                          : "bg-gray-300"
                      }`}
                  >
                    2
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                {step === 1 && (
                  <div className="space-y-10 animate-fadeIn">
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
                        </div>

                        <div>
                          <Label className="text-[#24364B] font-semibold mb-1 block">
                            Jenis Pelayanan{" "}
                            <span className="text-red-500">*</span>
                          </Label>
                          <div className="w-full">
                            <JenisLayananCombobox
                              items={jenisLayananItems}
                              isLoading={isLayananLoading}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="h-px bg-gray-200" />

                    <div className="space-y-6">
                      <h3 className="text-xl font-bold text-[#24364B] border-b-2 border-[#67A1CA] pb-2 flex items-center">
                        <User className="w-5 h-5 mr-2 text-[#67A1CA]" />
                        Data Pemohon
                      </h3>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input
                          name="nama_lengkap"
                          placeholder="Nama Lengkap"
                          value={formData.nama_lengkap || ""}
                          onChange={handleChange}
                          required
                        />
                        <Input
                          name="nik"
                          placeholder="NIK (16 Digit - Angka)"
                          value={formData.nik || ""}
                          onChange={handleChange}
                          required
                          minLength={16}
                          maxLength={16}
                          inputMode="numeric"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input
                          name="nomor_hp"
                          placeholder="Nomor HP (Angka saja)"
                          value={formData.nomor_hp || ""}
                          onChange={handleChange}
                          required
                          inputMode="tel"
                        />
                        <Input
                          type="email"
                          name="email"
                          placeholder="Email (cth: email@anda.com)"
                          value={formData.email || ""}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <Textarea
                        name="alamat"
                        placeholder="Alamat Lengkap Sesuai KTP"
                        rows={3}
                        value={formData.alamat || ""}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <Button
                      type="button"
                      className="w-full py-4 mt-4 bg-[#67A1CA] text-white font-bold rounded-xl"
                      onClick={() => {
                        if (
                          !selectedOpd ||
                          !selectedJenisLayanan ||
                          !formData.nama_lengkap ||
                          !formData.nik ||
                          !formData.nomor_hp ||
                          !formData.email ||
                          !formData.alamat
                        ) {
                          AlertNotification(
                            "Belum Lengkap",
                            "Harap isi semua data pemohon dan layanan terlebih dahulu.",
                            "warning"
                          );
                          return;
                        }
                        setStep(2);
                      }}
                    >
                      Lanjut ke Langkah 2
                    </Button>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-10 animate-fadeIn">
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
                              // [FIX] Ganti img dengan Next/Image
                              <Image
                                src={previewUrl}
                                alt="preview"
                                width={48}
                                height={48}
                                className="w-12 h-12 object-cover rounded-md border flex-shrink-0"
                                unoptimized // Penting karena previewUrl adalah blob:
                              />
                            ) : (
                              <div className="w-12 h-12 flex items-center justify-center bg-[#67A1CA] rounded-md text-white font-bold flex-shrink-0">
                                PDF
                              </div>
                            )}
                            <p className="font-semibold text-[#24364B] truncate">
                              {file.name}
                            </p>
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