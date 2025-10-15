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

// LANGKAH 1: Impor tipe data dari file terpusat
import { FormPengajuan, JenisPelayanan } from "@/types/layanan";

// LANGKAH 2: Buat tipe data khusus untuk form menggunakan Pick dari TypeScript
// Kita hanya mengambil field yang perlu diisi oleh pengguna saat membuat pengajuan baru.
type FormPengajuanData = Pick<
  FormPengajuan,
  | "id_jenis_pelayanan"
  | "judul_kegiatan"
  | "deskripsi"
  | "nama_pemohon"
  | "instansi_pemohon"
  | "nip_pemohon"
>;

// Interface untuk data user dari cookie
interface UserCookie {
  id: number;
  id_opd: number;
}

export default function FormPengajuanLayanan() {
  // LANGKAH 3: Gunakan tipe baru untuk state form
  const [form, setForm] = useState<FormPengajuanData>({
    id_jenis_pelayanan: 0,
    judul_kegiatan: "",
    deskripsi: "",
    nama_pemohon: "",
    instansi_pemohon: "",
    nip_pemohon: "",
  });

  const [layananList, setLayananList] = useState<JenisPelayanan[]>([]);
  const [idUserOPD, setIdUserOPD] = useState<number | null>(null);

  useEffect(() => {
    // Ambil data user dan daftar layanan dari API
    const userInfoCookie = Cookies.get("user_info"); // Sesuaikan dengan nama cookie Anda


    // Definisikan tipe untuk struktur respons API Anda
      interface ApiResponse {
        data: JenisPelayanan[];
        message?: string;
      }

    if (userInfoCookie) {
      try {
        const parsedData: UserCookie = JSON.parse(userInfoCookie);
        if (parsedData?.id_opd) {
          const opdId = parsedData.id_opd;
          setIdUserOPD(parsedData.id); // Simpan ID user untuk dikirim

          const apiUrl =
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
          
          // Fetch daftar layanan berdasarkan ID OPD user
        axios.get<ApiResponse>(`${apiUrl}/standar-pelayanan/opd/${opdId}`, {
            withCredentials: true, // PENTING: Untuk mengatasi error 401 Unauthorized
          })
            .then((response) => {
              // Sekarang TypeScript tahu 'response.data' memiliki properti 'data'
              if (Array.isArray(response.data.data)) {
                setLayananList(response.data.data);
              }
            })
        }
      } catch (err) {
        console.error("❌ Gagal parsing cookie user:", err);
      }
    }
  }, []);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSelectChange = (value: string) => {
    setForm(prev => ({ ...prev, id_jenis_pelayanan: parseInt(value, 10) }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!idUserOPD) {
      toast.error("⚠️ Sesi berakhir. Silakan login ulang.");
      return;
    }

    // Validasi field wajib
    if (
      !form.id_jenis_pelayanan ||
      !form.judul_kegiatan.trim() ||
      !form.deskripsi.trim() ||
      !form.nama_pemohon.trim() ||
      !form.instansi_pemohon.trim()
    ) {
      toast.error("⚠️ Semua kolom bertanda * wajib diisi!");
      return;
    }

    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
      
    // Siapkan payload sesuai ekspektasi backend
    const formData = new FormData();

    formData.append("id_jenis_pelayanan", String(form.id_jenis_pelayanan));
    formData.append("judul_kegiatan", form.judul_kegiatan);
    formData.append("deskripsi", form.deskripsi);
    formData.append("nama_pemohon", form.nama_pemohon);
    formData.append("instansi_pemohon", form.instansi_pemohon);

      if (form.nip_pemohon && form.nip_pemohon.trim()) {
      formData.append("nip_pemohon", form.nip_pemohon);
  }

  // Jika Anda punya input file, tambahkan di sini. Contoh:
  // if (file) {
  //   formData.append("berkas_pengajuan", file);
  // }

   console.log("FormData yang akan dikirim:");
  for (let [key, value] of formData.entries()) {
    console.log(`${key}:`, value);
  }
  
    try {
       await axios.post(`${apiUrl}/pengajuan`, formData, {
      withCredentials: true,
    });
      toast.success("✅ Pengajuan berhasil disimpan!");

      // Reset form setelah sukses
      setForm({
        id_jenis_pelayanan: 0,
        judul_kegiatan: "",
        deskripsi: "",
        nama_pemohon: "",
        instansi_pemohon: "",
        nip_pemohon: "",
      });
    } catch (err: any) {
      console.error("❌ Gagal submit:", err);
      toast.error(err.response?.data?.error || "Gagal menyimpan pengajuan.");
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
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
                  <SelectValue placeholder="Pilih standar layanan yang tersedia" />
                </SelectTrigger>
                <SelectContent>
                  {layananList.length > 0 ? (
                    layananList.map((layanan) => (
                      <SelectItem
                        key={layanan.id_jenis_pelayanan}
                        value={String(layanan.id_jenis_pelayanan)} // Kirim ID sebagai value
                      >
                        {layanan.nama_standar}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="__none" disabled>
                      Tidak ada layanan terdaftar untuk OPD Anda
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* JUDUL KEGIATAN */}
            <div className="space-y-2">
              <Label htmlFor="judul_kegiatan">
                Judul Kegiatan <span className="text-red-500">*</span>
              </Label>
              <Input
                id="judul_kegiatan"
                name="judul_kegiatan"
                placeholder="Contoh: Pengajuan Izin Pembangunan Gedung Baru"
                value={form.judul_kegiatan}
                onChange={handleInputChange}
              />
            </div>

            {/* DESKRIPSI */}
            <div className="space-y-2">
              <Label htmlFor="deskripsi">
                Deskripsi <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="deskripsi"
                name="deskripsi"
                placeholder="Jelaskan secara singkat mengenai kegiatan yang diajukan..."
                value={form.deskripsi}
                onChange={handleInputChange}
              />
            </div>
            
            {/* NAMA PEMOHON */}
            <div className="space-y-2">
              <Label htmlFor="nama_pemohon">
                Nama Pemohon <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nama_pemohon"
                name="nama_pemohon"
                placeholder="Nama perorangan atau nama institusi"
                value={form.nama_pemohon}
                onChange={handleInputChange}
              />
            </div>

            {/* INSTANSI PEMOHON */}
            <div className="space-y-2">
              <Label htmlFor="instansi_pemohon">
                Instansi Pemohon <span className="text-red-500">*</span>
              </Label>
              <Input
                id="instansi_pemohon"
                name="instansi_pemohon"
                placeholder="Contoh: Pribadi, Swasta, Pemerintah"
                value={form.instansi_pemohon}
                onChange={handleInputChange}
              />
            </div>

            {/* NIP PEMOHON (Opsional) */}
            <div className="space-y-2">
              <Label htmlFor="nip_pemohon">
                NIP Pemohon (Jika ada)
              </Label>
              <Input
                id="nip_pemohon"
                name="nip_pemohon"
                placeholder="Masukkan NIP jika pemohon adalah ASN"
                value={form.nip_pemohon || ""}
                onChange={handleInputChange}
              />
            </div>

          </CardContent>

          <CardFooter className="flex justify-end">
            <Button type="submit" className="px-6">
              Kirim Pengajuan
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}