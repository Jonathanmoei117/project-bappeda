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

export default function FormPengajuanLayanan() {
  const [form, setForm] = useState({
    user_opd_id: "",
    jenis_layanan: "",
    nama_pengajuan: "",
    deskripsi_pengajuan: "",
  });

  const [layananList, setLayananList] = useState<
    { id_jenis_pelayanan: number; nama_standar: string }[]
  >([]);

  // Ambil data user dan daftar layanan dari API
  useEffect(() => {
    const userDataCookie = Cookies.get("user_data");

    if (userDataCookie) {
      try {
        const parsedData = JSON.parse(userDataCookie);
        if (parsedData?.user?.id) {
          const opdId = String(parsedData.user.id);
          setForm((prev) => ({ ...prev, user_opd_id: opdId }));

          const apiUrl =
            process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

          fetch(`${apiUrl}/jenis_pelayanan/opd/${opdId}`)
            .then((res) => res.json())
            .then((data) => {
              if (Array.isArray(data)) {
                setLayananList(
                  data.filter(
                    (item) =>
                      item.id_jenis_pelayanan &&
                      item.nama_standar &&
                      item.nama_standar.trim() !== ""
                  )
                );
              }
            })
            .catch((err) => console.error("❌ Gagal ambil daftar layanan:", err));
        }
      } catch (err) {
        console.error("❌ Gagal parsing cookie user_data:", err);
      }
    }
  }, []);

  // Fungsi submit dengan validasi
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validasi semua field wajib terisi
    if (
      !form.jenis_layanan.trim() ||
      !form.nama_pengajuan.trim() ||
      !form.deskripsi_pengajuan.trim()
    ) {
      toast.error("⚠️ Semua field wajib diisi sebelum menyimpan!");
      return;
    }

    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

    try {
      await axios.post(`${apiUrl}/pengajuan`, form);
      toast.success("✅ Pengajuan berhasil disimpan!");

      // Reset form setelah sukses
      setForm((prev) => ({
        ...prev,
        jenis_layanan: "",
        nama_pengajuan: "",
        deskripsi_pengajuan: "",
      }));
    } catch (err: any) {
      console.error("❌ Gagal submit:", err);
      toast.error("Gagal menyimpan pengajuan.");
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
                Jenis Layanan <span className="text-red-500">*</span>
              </Label>
              <Select
                onValueChange={(value) =>
                  setForm((prev) => ({ ...prev, jenis_layanan: value }))
                }
                value={form.jenis_layanan}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jenis layanan" />
                </SelectTrigger>
                <SelectContent>
                  {layananList.length > 0 ? (
                    layananList.map((layanan) => (
                      <SelectItem
                        key={layanan.id_jenis_pelayanan}
                        value={layanan.nama_standar}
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

            {/* NAMA PENGAJUAN */}
            <div className="space-y-2">
              <Label htmlFor="nama_pengajuan">
                Nama Pengajuan <span className="text-red-500">*</span>
              </Label>
              <Input
                id="nama_pengajuan"
                name="nama_pengajuan"
                placeholder="Masukkan nama pengajuan"
                value={form.nama_pengajuan}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    nama_pengajuan: e.target.value,
                  }))
                }
                required
              />
            </div>

            {/* DESKRIPSI */}
            <div className="space-y-2">
              <Label htmlFor="deskripsi_pengajuan">
                Deskripsi Pengajuan <span className="text-red-500">*</span>
              </Label>
              <Textarea
                id="deskripsi_pengajuan"
                name="deskripsi_pengajuan"
                placeholder="Tuliskan deskripsi pengajuan..."
                value={form.deskripsi_pengajuan}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    deskripsi_pengajuan: e.target.value,
                  }))
                }
                required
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
