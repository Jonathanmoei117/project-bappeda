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
import { UploadCloud, X } from "lucide-react";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function PemohonForm() {
  // ✅ Beri type agar tidak jadi any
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
    email:"",
    judul: "",
    deskripsi: "",
    dokumen: null,
    id_opd: undefined,
    jenis_layanan: undefined,
  });

  const [loadingJenis, setLoadingJenis] = useState(false);
  const [filteredJenisLayanan, setFilteredJenisLayanan] = useState<JenisPelayanan[]>([]);

  // ✅ FILE UPLOAD + PREVIEW
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const processFile = (uploadedFile: File) => {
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

  // ✅ Generate preview otomatis saat file berubah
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

  // ✅ FETCH JENIS LAYANAN BERDASARKAN OPD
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
    setFormData((prev) => ({ ...prev, id_opd: selectedOpd.id_opd }));

    fetch(`${apiUrl}/standar-pelayanan/opd/${selectedOpd.id_opd}`)
      .then((res) => res.json())
      .then((data) => setFilteredJenisLayanan(data.data || data || []))
      .catch(() => toast.error("Gagal memuat jenis pelayanan"))
      .finally(() => setLoadingJenis(false));
  }, [selectedOpd]);

  // ✅ Update jenis layanan otomatis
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

  // ✅ Handle input text
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ SUBMIT FORM
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedOpd || !selectedJenisLayanan) {
      toast.error("Harap pilih OPD dan Jenis Layanan");
      return;
    }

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
      const res = await fetch(`${apiUrl}/form-pemohon`, { method: "POST", body });

      if (!res.ok) throw new Error("Gagal mengirim data");

      toast.success("Data berhasil dikirim ✅");

      // RESET
      setFormData({
        nama_lengkap: "",
        nik: "",
        alamat: "",
        nomor_hp: "",
        email:"",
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
      toast.error("Gagal mengirim data");
    }
  };

  return (
    <Card className="max-w-4xl mx-auto mt-10">
      <CardHeader>
        <CardTitle className="text-xl font-bold">Form Pengajuan Pemohon</CardTitle>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* OPD */}
          <div>
            <Label>Pilih OPD</Label>
            <OpdCombobox />
          </div>

          {/* JENIS LAYANAN */}
          <div>
            <Label>Jenis Pelayanan</Label>
            <JenisLayananCombobox />
          </div>

          {/* INPUT */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input name="nama_lengkap" placeholder="Nama Lengkap"
              value={formData.nama_lengkap || ""} onChange={handleChange} required />
            <Input name="nik" placeholder="NIK"
              value={formData.nik || ""} onChange={handleChange} required />
          </div>

          <Textarea name="alamat" placeholder="Alamat" rows={3}
            value={formData.alamat || ""} onChange={handleChange} required />

          <Input name="nomor_hp" placeholder="Nomor HP"
            value={formData.nomor_hp || ""} onChange={handleChange} required />

          <Input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email || ""}
            onChange={handleChange}
            required
          />


          <Input name="judul" placeholder="Judul Kegiatan"
            value={formData.judul || ""} onChange={handleChange} required />

          <Textarea name="deskripsi" placeholder="Deskripsi"
            value={formData.deskripsi || ""} rows={4} onChange={handleChange} required />

          {/* DRAG DROP AREA */}
          <div>
            <Label>Upload Dokumen</Label>

            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onClick={() => document.getElementById("fileInput")?.click()}
              className="border-2 border-dashed border-gray-400 p-6 mt-2 rounded-xl text-center cursor-pointer hover:border-indigo-500 transition"
            >
              <UploadCloud className="mx-auto mb-2 text-gray-600" size={40} />
              <p className="text-gray-700">Drag & Drop atau klik untuk upload</p>

              <input
                id="fileInput"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* PREVIEW */}
            {file && (
              <div className="mt-4 relative p-4 border rounded-lg bg-white shadow-sm">
                <button
                  onClick={removeFile}
                  type="button"
                  className="absolute right-2 top-2 text-red-500 hover:text-red-700"
                >
                  <X size={20} />
                </button>

                <p className="font-semibold">{file.name}</p>

                {file.type.startsWith("image/") && previewUrl && (
                  <img src={previewUrl} alt="preview" className="w-full mt-3 rounded-lg" />
                )}

                {file.type === "application/pdf" && (
                  <div className="flex items-center gap-3 mt-3">
                    <img src="/pdf-icon.png" className="w-10" />
                    <span>Preview PDF tidak tersedia</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <Button type="submit" className="w-full p-4 mt-4">
            Kirim Pengajuan
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
