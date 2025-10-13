"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/app/ui/card";
import { Input } from "@/app/ui/input";
import { Textarea } from "@/app/ui/textarea";
import { Button } from "@/app/ui/button";
import { Label } from "@/app/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/app/ui/select";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, UploadCloud } from "lucide-react";
import { FormPengajuan, JenisPelayanan } from "@/types/layanan";

type FormPengajuanData = Pick<
  FormPengajuan,
  | "id_jenis_pelayanan"
  | "judul_kegiatan"
  | "deskripsi"
  | "nama_pemohon"
  | "instansi_pemohon"
  | "nip_pemohon"
> & {
  tanggal_mulai: string;
  tanggal_selesai: string;
};

interface UserCookie {
  id: number;
  id_opd: number;
}

export default function FormPengajuanLayanan() {
  const [form, setForm] = useState<FormPengajuanData>({
    id_jenis_pelayanan: 0,
    judul_kegiatan: "",
    deskripsi: "",
    tanggal_mulai: "",
    tanggal_selesai: "",
    nama_pemohon: "",
    instansi_pemohon: "",
    nip_pemohon: "",
  });

  const [fileBerkas, setFileBerkas] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [layananList, setLayananList] = useState<JenisPelayanan[]>([]);
  const [idUserOPD, setIdUserOPD] = useState<number | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    const userInfoCookie = Cookies.get("user_info");

    interface ApiResponse {
      data: JenisPelayanan[];
    }

    if (userInfoCookie) {
      try {
        const parsedData: UserCookie = JSON.parse(userInfoCookie);
        if (parsedData?.id_opd) {
          const opdId = parsedData.id_opd;
          setIdUserOPD(parsedData.id);

          const apiUrl =
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

          axios
            .get<ApiResponse>(`${apiUrl}/standar-pelayanan/opd/${opdId}`, {
              withCredentials: true,
            })
            .then((response) => {
              if (Array.isArray(response.data.data)) {
                setLayananList(response.data.data);
              }
            });
        }
      } catch (err) {
        console.error("❌ Gagal parsing cookie user:", err);
      }
    }
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value: string) => {
    setForm((prev) => ({ ...prev, id_jenis_pelayanan: parseInt(value, 10) }));
  };

  const handleFileChange = (file: File | null) => {
    if (file) {
      const allowed = [".pdf", ".doc", ".docx"];
      const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();

      if (!allowed.includes(ext)) {
        toast.error("❌ Hanya file PDF, DOC, atau DOCX yang diperbolehkan!");
        return;
      }
      setFileBerkas(file);
    }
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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!idUserOPD) {
      toast.error("⚠️ Sesi berakhir. Silakan login ulang.");
      return;
    }

    if (
      !form.id_jenis_pelayanan ||
      !form.judul_kegiatan.trim() ||
      !form.deskripsi.trim() ||
      !form.tanggal_mulai ||
      !form.tanggal_selesai ||
      !form.nama_pemohon.trim() ||
      !form.instansi_pemohon.trim() ||
      !fileBerkas
    ) {
      toast.error("⚠️ Semua kolom bertanda * wajib diisi!");
      return;
    }

    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

    const formData = new FormData();
    formData.append("id_jenis_pelayanan", String(form.id_jenis_pelayanan));
    formData.append("judul_kegiatan", form.judul_kegiatan);
    formData.append("deskripsi", form.deskripsi);
    formData.append("tanggal_mulai", form.tanggal_mulai);
    formData.append("tanggal_selesai", form.tanggal_selesai);
    formData.append("nama_pemohon", form.nama_pemohon);
    formData.append("instansi_pemohon", form.instansi_pemohon);
    if (form.nip_pemohon) formData.append("nip_pemohon", form.nip_pemohon);
    formData.append("id_user_opd", String(idUserOPD));
    formData.append("file", fileBerkas);

    try {
      await axios.post(`${apiUrl}/pengajuan`, formData, {
        withCredentials: true,
      });

      toast.success("✅ Pengajuan berhasil disimpan!");
      setIsSuccess(true);

      setForm({
        id_jenis_pelayanan: 0,
        judul_kegiatan: "",
        deskripsi: "",
        tanggal_mulai: "",
        tanggal_selesai: "",
        nama_pemohon: "",
        instansi_pemohon: "",
        nip_pemohon: "",
      });
      setFileBerkas(null);

      setTimeout(() => setIsSuccess(false), 2500);
    } catch (err: any) {
      console.error("❌ Gagal submit:", err);
      toast.error(err.response?.data?.error || "Gagal menyimpan pengajuan.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 relative">
      <Card>
        <CardHeader>
          <CardTitle>Form Pengajuan Layanan</CardTitle>
          <CardDescription>
            Isi data dengan lengkap sebelum mengirim pengajuan.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {/* JENIS LAYANAN */}
            <div className="space-y-2">
              <Label>
                Jenis Layanan (Standar) <span className="text-red-500">*</span>
              </Label>
              <Select
                onValueChange={handleSelectChange}
                value={String(form.id_jenis_pelayanan || "")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih standar layanan" />
                </SelectTrigger>
                <SelectContent>
                  {layananList.length > 0 ? (
                    layananList.map((layanan) => (
                      <SelectItem
                        key={layanan.id_jenis_pelayanan}
                        value={String(layanan.id_jenis_pelayanan)}
                      >
                        {layanan.nama_standar}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="__none" disabled>
                      Tidak ada layanan terdaftar
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* JUDUL */}
            <div className="space-y-2">
              <Label>
                Judul Kegiatan <span className="text-red-500">*</span>
              </Label>
              <Input
                name="judul_kegiatan"
                placeholder="Contoh: Pengajuan Izin Pembangunan Gedung Baru"
                value={form.judul_kegiatan}
                onChange={handleInputChange}
              />
            </div>

            {/* DESKRIPSI */}
            <div className="space-y-2">
              <Label>
                Deskripsi <span className="text-red-500">*</span>
              </Label>
              <Textarea
                name="deskripsi"
                placeholder="Jelaskan secara singkat mengenai kegiatan..."
                value={form.deskripsi}
                onChange={handleInputChange}
              />
            </div>

            {/* TANGGAL MULAI & SELESAI */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>
                  Tanggal Mulai <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="date"
                  name="tanggal_mulai"
                  value={form.tanggal_mulai}
                  onChange={handleInputChange}
                />
              </div>
              <div className="space-y-2">
                <Label>
                  Tanggal Selesai <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="date"
                  name="tanggal_selesai"
                  value={form.tanggal_selesai}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* NAMA & INSTANSI */}
            <div className="space-y-2">
              <Label>
                Nama Pemohon <span className="text-red-500">*</span>
              </Label>
              <Input
                name="nama_pemohon"
                placeholder="Nama perorangan atau institusi"
                value={form.nama_pemohon}
                onChange={handleInputChange}
              />
            </div>

            <div className="space-y-2">
              <Label>
                Instansi Pemohon <span className="text-red-500">*</span>
              </Label>
              <Input
                name="instansi_pemohon"
                placeholder="Contoh: Pribadi, Swasta, Pemerintah"
                value={form.instansi_pemohon}
                onChange={handleInputChange}
              />
            </div>

            {/* NIP */}
            <div className="space-y-2">
              <Label>NIP Pemohon (Jika ada)</Label>
              <Input
                name="nip_pemohon"
                placeholder="Masukkan NIP jika ASN"
                value={form.nip_pemohon || ""}
                onChange={handleInputChange}
              />
            </div>

            {/* UPLOAD FILE */}
            <div className="space-y-2">
              <Label>
                Upload Berkas (PDF/Word) <span className="text-red-500">*</span>
              </Label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${
                  dragActive
                    ? "border-blue-500 bg-blue-50"
                    : "border-gray-300 hover:border-blue-400"
                }`}
                onClick={() =>
                  document.getElementById("fileInput")?.click()
                }
              >
                <UploadCloud className="mx-auto text-blue-500 w-10 h-10 mb-2" />
                <p className="text-gray-700 font-medium">
                  {fileBerkas ? (
                    <>📎 {fileBerkas.name}</>
                  ) : (
                    "Tarik & jatuhkan file Anda di sini atau klik untuk memilih"
                  )}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  (Hanya .pdf, .doc, .docx)
                </p>
                <input
                  id="fileInput"
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) =>
                    handleFileChange(e.target.files?.[0] || null)
                  }
                  className="hidden"
                />
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex justify-end mt-6">
            <Button type="submit" className="px-6">
              Kirim Pengajuan
            </Button>
          </CardFooter>
        </form>
      </Card>

      {/* ✅ ANIMASI SUKSES */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -30 }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50"
          >
            <motion.div
              initial={{ rotate: -10 }}
              animate={{ rotate: 0 }}
              className="bg-white p-8 rounded-3xl shadow-2xl text-center"
            >
              <CheckCircle className="mx-auto text-green-500 w-20 h-20 mb-4 animate-bounce" />
              <h2 className="text-2xl font-semibold text-gray-800">
                🎉 Data berhasil disimpan!
              </h2>
              <p className="text-gray-500 mt-2">
                Terima kasih, pengajuanmu telah terkirim.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
