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
import { Upload, Check } from "lucide-react";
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
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    setIsSubmitting(true);

    if (!idUserOPD) {
      toast.error("⚠️ Sesi berakhir. Silakan login ulang.");
      setIsSubmitting(false);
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
      setIsSubmitting(false);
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

      setTimeout(() => setIsSuccess(false), 2000);
    } catch (err: any) {
      console.error("❌ Gagal submit:", err);
      toast.error(err.response?.data?.error || "Gagal menyimpan pengajuan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center p-4 bg-white">
      {/* Success Overlay */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-black/90 backdrop-blur-sm z-50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-white flex items-center justify-center"
              >
                <Check className="w-12 h-12 text-black" strokeWidth={3} />
              </motion.div>
              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-bold text-white mb-2"
              >
                Berhasil Terkirim
              </motion.h2>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-gray-300"
              >
                Pengajuan layanan Anda telah disimpan
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-3xl"
      >
        <Card className="border-2 border-black shadow-none">
          <CardHeader className="border-b-2 border-black pb-6">
            <CardTitle className="text-2xl font-bold text-black">
              Form Pengajuan Layanan
            </CardTitle>
            <CardDescription className="text-gray-600 mt-2">
              Lengkapi formulir di bawah ini dengan informasi yang akurat.
              <br />
              Kolom bertanda <span className="text-black font-semibold">*</span> wajib diisi.
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleSubmit}>
            <CardContent className="p-6 space-y-5">
              {/* Jenis Layanan */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-black">
                  Jenis Layanan <span className="text-black">*</span>
                </Label>
                <Select
                  onValueChange={handleSelectChange}
                  value={String(form.id_jenis_pelayanan || "")}
                >
                  <SelectTrigger className="border-2 border-black focus:ring-0 focus:ring-offset-0 h-11">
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

              {/* Judul Kegiatan */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-black">
                  Judul Kegiatan <span className="text-black">*</span>
                </Label>
                <Input
                  name="judul_kegiatan"
                  placeholder="Masukkan judul kegiatan"
                  value={form.judul_kegiatan}
                  onChange={handleInputChange}
                  className="border-2 border-black focus:ring-0 focus:ring-offset-0 h-11"
                />
              </div>

              {/* Deskripsi */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-black">
                  Deskripsi <span className="text-black">*</span>
                </Label>
                <Textarea
                  name="deskripsi"
                  placeholder="Jelaskan kegiatan secara singkat"
                  value={form.deskripsi}
                  onChange={handleInputChange}
                  rows={4}
                  className="border-2 border-black focus:ring-0 focus:ring-offset-0 resize-none"
                />
              </div>

              {/* Tanggal */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-black">
                    Tanggal Mulai <span className="text-black">*</span>
                  </Label>
                  <Input
                    type="date"
                    name="tanggal_mulai"
                    value={form.tanggal_mulai}
                    onChange={handleInputChange}
                    className="border-2 border-black focus:ring-0 focus:ring-offset-0 h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-black">
                    Tanggal Selesai <span className="text-black">*</span>
                  </Label>
                  <Input
                    type="date"
                    name="tanggal_selesai"
                    value={form.tanggal_selesai}
                    onChange={handleInputChange}
                    className="border-2 border-black focus:ring-0 focus:ring-offset-0 h-11"
                  />
                </div>
              </div>

              {/* Nama & Instansi */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-black">
                    Nama Pemohon <span className="text-black">*</span>
                  </Label>
                  <Input
                    name="nama_pemohon"
                    placeholder="Nama lengkap"
                    value={form.nama_pemohon}
                    onChange={handleInputChange}
                    className="border-2 border-black focus:ring-0 focus:ring-offset-0 h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-black">
                    Instansi Pemohon <span className="text-black">*</span>
                  </Label>
                  <Input
                    name="instansi_pemohon"
                    placeholder="Nama instansi"
                    value={form.instansi_pemohon}
                    onChange={handleInputChange}
                    className="border-2 border-black focus:ring-0 focus:ring-offset-0 h-11"
                  />
                </div>
              </div>

              {/* NIP */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-black">
                  NIP Pemohon (Opsional)
                </Label>
                <Input
                  name="nip_pemohon"
                  placeholder="Masukkan NIP jika ada"
                  value={form.nip_pemohon || ""}
                  onChange={handleInputChange}
                  className="border-2 border-black focus:ring-0 focus:ring-offset-0 h-11"
                />
              </div>

              {/* Upload File */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-black">
                  Upload Berkas <span className="text-black">*</span>
                </Label>
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-none p-8 text-center transition-all cursor-pointer ${
                    dragActive
                      ? "border-black bg-gray-50"
                      : "border-gray-400 hover:border-black hover:bg-gray-50"
                  }`}
                  onClick={() => document.getElementById("fileInput")?.click()}
                >
                  <Upload className="mx-auto text-black w-10 h-10 mb-3" />
                  <p className="text-sm font-medium text-black mb-1">
                    {fileBerkas ? (
                      <span>{fileBerkas.name}</span>
                    ) : (
                      "Klik atau seret file ke sini"
                    )}
                  </p>
                  <p className="text-xs text-gray-500">
                    Format: PDF, DOC, DOCX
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

            <CardFooter className="border-t-2 border-black p-6">
              <Button
                type="submit"
                disabled={isSubmitting}
                className={`w-full h-12 font-semibold transition-all ${
                  isSubmitting
                    ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                    : "bg-black text-white hover:bg-gray-800"
                }`}
              >
                {isSubmitting ? "Mengirim..." : "Kirim Pengajuan"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </motion.div>
    </div>
  );
}