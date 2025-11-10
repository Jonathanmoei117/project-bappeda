"use client";

import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { JenisPelayanan } from "@/types/layanan";
import { OpdCombobox } from "@/components/search/combobox";
import { JenisLayananCombobox } from "@/components/search/layanancombobox";
import { useLayananStore } from "@/types/layananStore";

// ✅ Gunakan komponen UI modular
import { Button } from "@/app/ui/button";
import { Input } from "@/app/ui/input";
import { Textarea } from "@/app/ui/textarea";
import { Label } from "@/app/ui/label";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function PemohonForm() {
  // ============================
  // STATE
  // ============================
  const [loadingJenis, setLoadingJenis] = useState(false);
  const [filteredJenisLayanan, setFilteredJenisLayanan] = useState<JenisPelayanan[]>([]);

  const { selectedOpd, selectedJenisLayanan, setSelectedJenisLayanan } = useLayananStore();

  const [formData, setFormData] = useState({
    id_opd: "",
    id_jenis_pelayanan: "",
    nama_pemohon: "",
    nik: "",
    alamat: "",
    nomor_hp: "",
    dokumen: null as File | null,
  });

  // ============================
  // FETCH JENIS LAYANAN (by OPD)
  // ============================
  useEffect(() => {
    if (!selectedOpd) {
      setFilteredJenisLayanan([]);
      setSelectedJenisLayanan(null);
      setFormData((prev) => ({ ...prev, id_opd: "", id_jenis_pelayanan: "" }));
      return;
    }

    setLoadingJenis(true);
    setFormData((prev) => ({ ...prev, id_opd: selectedOpd.id_opd.toString() }));

    fetch(`${apiUrl}/standar-pelayanan/opd/${selectedOpd.id_opd}`)
      .then((res) => res.json())
      .then((data) => setFilteredJenisLayanan(data.data || data || []))
      .catch(() => toast.error("Gagal memuat jenis pelayanan"))
      .finally(() => setLoadingJenis(false));
  }, [selectedOpd, setSelectedJenisLayanan]);

  // ============================
  // UPDATE FORM DATA (by Jenis Layanan)
  // ============================
  useEffect(() => {
    if (selectedJenisLayanan) {
      setFormData((prev) => ({
        ...prev,
        id_jenis_pelayanan: selectedJenisLayanan.id_jenis_pelayanan.toString(),
      }));
    } else {
      setFormData((prev) => ({ ...prev, id_jenis_pelayanan: "" }));
    }
  }, [selectedJenisLayanan]);

  // ============================
  // HANDLE CHANGE INPUT
  // ============================
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ============================
  // HANDLE FILE UPLOAD
  // ============================
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setFormData((prev) => ({ ...prev, dokumen: file }));
  };

  // ============================
  // HANDLE SUBMIT
  // ============================
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedOpd || !selectedJenisLayanan) {
      toast.error("Harap pilih OPD dan Jenis Layanan");
      return;
    }

    const data = new FormData();
    data.append("id_opd", formData.id_opd);
    data.append("id_jenis_pelayanan", formData.id_jenis_pelayanan);
    data.append("nama_pemohon", formData.nama_pemohon);
    data.append("nik", formData.nik);
    data.append("alamat", formData.alamat);
    data.append("nomor_hp", formData.nomor_hp);
    if (formData.dokumen) data.append("dokumen", formData.dokumen);

    try {
      const res = await fetch(`${apiUrl}/form-pemohon`, {
        method: "POST",
        body: data,
      });

      if (!res.ok) throw new Error("Gagal mengirim data");

      toast.success("Data berhasil dikirim!");

      // Reset form & store
      setFormData({
        id_opd: "",
        id_jenis_pelayanan: "",
        nama_pemohon: "",
        nik: "",
        alamat: "",
        nomor_hp: "",
        dokumen: null,
      });
      useLayananStore.getState().setSelectedOpd(null);
      useLayananStore.getState().setSelectedJenisLayanan(null);
    } catch {
      toast.error("Gagal mengirim data");
    }
  };

  // ============================
  // RENDER FORM
  // ============================
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* === OPD COMBOBOX === */}
      <div>
        <Label className="block mb-2 font-semibold text-gray-700">Pilih OPD</Label>
        <OpdCombobox />
        {selectedOpd && (
          <p className="mt-2 text-sm text-green-600">
            OPD terpilih: <strong>{selectedOpd.nama_opd}</strong>
          </p>
        )}
      </div>

      {/* === JENIS LAYANAN === */}
      <div>
        <Label className="block mb-2 font-semibold text-gray-700">Jenis Pelayanan</Label>
        <JenisLayananCombobox />
        {loadingJenis && (
          <p className="mt-2 text-sm text-blue-600">Memuat jenis layanan...</p>
        )}
        {selectedJenisLayanan && (
          <p className="mt-2 text-sm text-green-600">
            Jenis Layanan terpilih: <strong>{selectedJenisLayanan.nama_standar}</strong>
          </p>
        )}
        {selectedOpd && filteredJenisLayanan.length === 0 && !loadingJenis && (
          <p className="mt-2 text-sm text-yellow-600">
            Tidak ada jenis layanan untuk OPD ini.
          </p>
        )}
      </div>

      {/* === FORM INPUT === */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          type="text"
          name="nama_pemohon"
          placeholder="Nama Pemohon"
          value={formData.nama_pemohon}
          onChange={handleChange}
          required
        />
        <Input
          type="text"
          name="nik"
          placeholder="NIK"
          value={formData.nik}
          onChange={handleChange}
          required
        />
      </div>

      <Textarea
        name="alamat"
        placeholder="Alamat Lengkap"
        rows={3}
        value={formData.alamat}
        onChange={handleChange}
        required
      />

      <Input
        type="tel"
        name="nomor_hp"
        placeholder="Nomor HP / WhatsApp"
        value={formData.nomor_hp}
        onChange={handleChange}
        required
      />

      {/* === FILE UPLOAD === */}
      <div>
        <Label className="block mb-2 font-semibold text-gray-700">
          Upload Dokumen Pendukung
        </Label>
        <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-blue-400 transition-colors duration-300">
          <Input
            type="file"
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png"
          />
          <p className="text-sm text-gray-500 mt-2">
            Format: PDF, JPG, PNG (Maks. 5MB)
          </p>
        </div>
      </div>

      {/* === SUBMIT BUTTON === */}
      <Button
        type="submit"
        className="w-full p-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300"
      >
        Ajukan Permohonan
      </Button>
    </form>
  );
}
