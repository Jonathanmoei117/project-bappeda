"use client";

import React, { useState, useEffect, DragEvent } from "react";
import toast from "react-hot-toast";

import { FormPemohon, JenisPelayanan } from "@/types/layanan";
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
} from "lucide-react";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const COLOR_NAVY = "#24364B";
const COLOR_ACCENT = "#67A1CA";

export default function PemohonForm() {
  const {
    selectedOpd,
    selectedJenisLayanan,
    setSelectedJenisLayanan,
    setSelectedOpd,
  }: {
    selectedOpd: any;
    selectedJenisLayanan: JenisPelayanan | null;
    setSelectedJenisLayanan: (v: JenisPelayanan | null) => void;
    setSelectedOpd: (v: any | null) => void;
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
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loadingJenis, setLoadingJenis] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [filteredJenisLayanan, setFilteredJenisLayanan] = useState<JenisPelayanan[]>([]);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // ================= FILE HANDLER =====================
  const processFile = (uploadedFile: File) => {
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"];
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
    }
  }, [file]);

  const removeFile = () => {
    setFile(null);
    setPreviewUrl(null);
    setFormData((prev) => ({ ...prev, dokumen: null }));
  };

  // ================== FETCH JENIS LAYANAN ==================
  useEffect(() => {
    if (!selectedOpd) {
      setFilteredJenisLayanan([]);
      setSelectedJenisLayanan(null);
      setFormData((prev) => ({
        ...prev,
        id_opd: undefined,
        jenis_layanan: undefined,
      }));
      return;
    }

    setLoadingJenis(true);
    // Update ID OPD saat OPD dipilih
    setFormData((prev) => ({ ...prev, id_opd: selectedOpd.id_opd }));

    fetch(`${apiUrl}/standar-pelayanan/opd/${selectedOpd.id_opd}`)
      .then((res) => res.json())
      .then((data) => setFilteredJenisLayanan(data.data || data || []))
      .catch(() => toast.error("Gagal memuat jenis pelayanan"))
      .finally(() => setLoadingJenis(false));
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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ================= HANDLE SUBMIT (FIXED) ==================
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validasi manual sebelum kirim
    if (!selectedOpd || !formData.id_opd) {
      toast.error("Harap pilih OPD terlebih dahulu");
      return;
    }
    if (!selectedJenisLayanan || !formData.jenis_layanan) {
      toast.error("Harap pilih Jenis Layanan");
      return;
    }

    setIsLoading(true);

    const body = new FormData();
    // Pastikan konversi ke String aman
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

      const responseData = await res.json(); // Ambil pesan dari server

      if (!res.ok) {
        // Tampilkan pesan error spesifik dari backend (misal: "Tidak ada user OPD...")
        throw new Error(responseData.error || responseData.message || "Gagal mengirim data");
      }

      toast.success("Data berhasil dikirim ✅");
      setIsSubmitted(true);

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

    } catch (err: any) {
      console.error("Submit Error:", err);
      toast.error(err.message || "Terjadi kesalahan sistem");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNewSubmission = () => setIsSubmitted(false);

  // ================ COMPONENT: SUCCESS MESSAGE ===================
  const SuccessMessage = () => (
    <div className="flex flex-col items-center justify-center text-center p-12 space-y-6">
      <CheckCircle className={`w-20 h-20 text-[#67A1CA]`} />
      <h2 className={`text-3xl font-extrabold text-[#24364B]`}>
        Pengajuan Berhasil Dikirim!
      </h2>
      <p className="text-gray-600 text-lg max-w-md">
        Terima kasih, permohonan layanan Anda telah kami terima.
      </p>
      <Button
        onClick={handleNewSubmission}
        className={`mt-4 bg-[#67A1CA] hover:bg-[#5a93bb] transition text-white font-bold rounded-full`}
        >
        Ajukan Permohonan Baru
      </Button>
    </div>
  );
  
  console.log("Data Layanan:", filteredJenisLayanan);
  // ====================== RETURN ==========================
  return (
    <div className="w-full flex justify-start px-6 sm:px-10 lg:px-20 py-10">
      <Card className="w-full max-w-2xl shadow-2xl rounded-2xl border border-gray-100">
        <CardHeader
          className={`bg-[${COLOR_NAVY}] rounded-t-2xl p-6 flex-row items-center space-y-0`}
          >
          <FileText className={`h-6 w-6 text-[${COLOR_ACCENT}] mr-3`} />
          <CardTitle className="text-2xl font-extrabold text-black">
            Form Pengajuan Pelayanan Publik
          </CardTitle>
        </CardHeader>

        <CardContent className="p-8">
          {isSubmitted ? (
            <SuccessMessage />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-10">
              {/* === DETAIL LAYANAN === */}
              <div className="space-y-6">
                <h3
                  className={`text-xl font-bold text-[${COLOR_NAVY}] border-b-2 border-[${COLOR_ACCENT}] pb-2 flex items-center`}
                  >
                  <FileText className={`w-5 h-5 mr-2 text-[${COLOR_ACCENT}]`} />
                  Detail Layanan
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className={`text-[${COLOR_NAVY}] font-semibold mb-1 block`}>
                      Pilih OPD <span className="text-red-500">*</span>
                    </Label>
                    <OpdCombobox />
                  </div>

                  <div>
                    <Label className={`text-[${COLOR_NAVY}] font-semibold mb-1 block`}>
                      Jenis Pelayanan <span className="text-red-500">*</span>
                    </Label>
                    <JenisLayananCombobox items={filteredJenisLayanan} isLoading={loadingJenis} />
                  </div>
                </div>
              </div>

              <div className="h-px bg-gray-200" />

              {/* === DATA PEMOHON === */}
              <div className="space-y-6">
                <h3
                  className={`text-xl font-bold text-[${COLOR_NAVY}] border-b-2 border-[${COLOR_ACCENT}] pb-2 flex items-center`}
                >
                  <User className={`w-5 h-5 mr-2 text-[${COLOR_ACCENT}]`} />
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
                    type="text"
                    inputMode="numeric"
                    maxLength={16}
                    placeholder="NIK (Nomor Induk Kependudukan)"
                    value={formData.nik || ""}
                    onChange={(e) =>{
                      const numericValue = e.target.value.replace(/\D/g, "");
                      setFormData((prev) => ({ ...prev, nik: numericValue }));
                    }}
                    required
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    name="nomor_hp"
                    placeholder="Nomor HP Aktif"
                    value={formData.nomor_hp || ""}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    type="email"
                    name="email"
                    placeholder="Alamat Email"
                    value={formData.email || ""}
                    onChange={handleChange}
                    required
                  />
                </div>

                <Textarea
                  name="alamat"
                  placeholder="Alamat Lengkap"
                  rows={3}
                  value={formData.alamat || ""}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="h-px bg-gray-200" />

              {/* === DESKRIPSI PENGAJUAN === */}
              <div className="space-y-6">
                <h3
                  className={`text-xl font-bold text-[${COLOR_NAVY}] border-b-2 border-[${COLOR_ACCENT}] pb-2 flex items-center`}
                >
                  <Smartphone className={`w-5 h-5 mr-2 text-[${COLOR_ACCENT}]`} />
                  Deskripsi Pengajuan
                </h3>

                <Input
                  name="judul"
                  placeholder="Judul Pengajuan/Kegiatan"
                  value={formData.judul || ""}
                  onChange={handleChange}
                  required
                />

                <Textarea
                  name="deskripsi"
                  placeholder="Deskripsikan detail pengajuan Anda secara jelas..."
                  rows={5}
                  value={formData.deskripsi || ""}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="h-px bg-gray-200" />

              {/* === UPLOAD DOKUMEN === */}
              <div className="space-y-4">
                <Label className={`text-[${COLOR_NAVY}] font-extrabold text-lg block`}>
                  Dokumen Pendukung <span className="text-sm font-normal text-gray-500">(Opsional)</span>
                </Label>

                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onClick={() => document.getElementById("fileInput")?.click()}
                  className={`border-4 border-dashed border-[${COLOR_ACCENT}] bg-sky-50/20 p-8 rounded-2xl text-center cursor-pointer transition-all hover:bg-sky-50/50 hover:shadow-lg`}
                >
                  <UploadCloud className={`mx-auto mb-3 text-[${COLOR_NAVY}]`} size={48} />
                  <p className={`text-lg font-bold text-[${COLOR_NAVY}]`}>
                    Seret & Lepas Dokumen di Sini
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    atau klik untuk memilih file. (Maks. 5MB, format PDF, JPG, PNG)
                  </p>

                  <input
                    id="fileInput"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>

                {file && (
                  <div className={`mt-4 relative p-4 border-2 border-[${COLOR_ACCENT}] rounded-xl bg-white shadow-lg flex items-center justify-between`}>
                    <div className="flex items-center gap-3">
                      {file.type.startsWith("image/") && previewUrl ? (
                        <img src={previewUrl} alt="preview" className="w-12 h-12 object-cover rounded-md border" />
                      ) : (
                        <div className="w-12 h-12 flex items-center justify-center bg-[#67A1CA] rounded-md text-white font-bold">PDF</div>
                      )}
                      <p className={`font-semibold text-[${COLOR_NAVY}] truncate max-w-xs`}>{file.name}</p>
                    </div>

                    <button
                      onClick={removeFile}
                      type="button"
                      className="text-red-500 hover:text-red-700 p-1 rounded-full transition"
                    >
                      <X size={24} />
                    </button>
                  </div>
                )}
              </div>

              {/* === SUBMIT BUTTON === */}
              <Button
                type="submit"
                disabled={isLoading}
                className={`w-full py-4 mt-6 bg-[${COLOR_ACCENT}] hover:bg-[#5a93bb] transition-all text-white font-extrabold text-xl shadow-xl hover:shadow-2xl rounded-xl ${
                  isLoading ? "opacity-70 cursor-not-allowed" : ""
                }`}
              >
                {isLoading ? "Mengirim Data..." : "Kirim Pengajuan"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}