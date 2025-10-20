"use client";

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Check, X } from "lucide-react";
import { JenisPelayanan } from "@/types/layanan";

interface UserCookie {
  id: number;
  id_opd: number;
}

interface ApiResponse<T> {
  data: T;
  message?: string;
}

type JenisPelayananFormData = Omit<
  JenisPelayanan,
  "id_jenis_pelayanan" | "created_at" | "opd"
>;

export default function LayananPage() {
  const [formData, setFormData] = useState<JenisPelayananFormData>({
    id_opd: 0,
    nama_standar: "",
    biaya_tarif: "",
    produk_pelayanan: "",
    fasilitas: "",
    jaminan_pelayanan: "",
    jaminan_keselamatan: "",
    evaluasi_kinerja: "",
    jumlah_pelaksana: 0,
    jangka_waktu: "",
  });

  const [jenisPelayanan, setJenisPelayanan] = useState<JenisPelayanan[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [duplicateError, setDuplicateError] = useState<string>("");
  const inputRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});

  const apiUrl = "http://localhost:8080/api";

  // Fetch data jenis pelayanan dari server
  const fetchJenisPelayanan = async () => {
    try {
      const res = await axios.get<ApiResponse<JenisPelayanan[]>>(
        `${apiUrl}/jenis-pelayanan`
      );
      setJenisPelayanan(res.data.data);
      return res.data.data;
    } catch (err) {
      toast.error("Gagal memuat data jenis pelayanan");
      return [];
    }
  };

  // Load user data dari cookie
  useEffect(() => {
    const userData = Cookies.get("user_info");
    if (userData) {
      try {
        const parsed: UserCookie = JSON.parse(userData);
        if (parsed.id_opd) {
          setFormData((prev) => ({ ...prev, id_opd: parsed.id_opd }));
        }
      } catch (err) {
        console.error("Gagal parse user_info:", err);
      }
    }
  }, []);

  // Load data jenis pelayanan saat component mount
  useEffect(() => {
    fetchJenisPelayanan();
  }, []);

  const formatRupiah = (value: string) => {
    const numericValue = value.replace(/[^\d]/g, "");
    return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === "biaya_tarif") {
      const formatted = formatRupiah(value);
      setFormData((prev) => ({ ...prev, [name]: formatted }));
      return;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: name === "jumlah_pelaksana" ? Number(value) : value,
    }));
  };

  // Validasi form dengan data terbaru dari server
  const validateFormWithData = (dataList: JenisPelayanan[]): boolean => {
    const requiredFields: (keyof JenisPelayananFormData)[] = [
      "nama_standar",
      "jangka_waktu",
      "biaya_tarif",
      "produk_pelayanan",
      "fasilitas",
      "jaminan_pelayanan",
      "jaminan_keselamatan",
      "evaluasi_kinerja",
    ];

    // Cek field wajib diisi
    for (const field of requiredFields) {
      if (!formData[field] || formData[field].toString().trim() === "") {
        toast.error(`Kolom "${field.replace(/_/g, " ")}" wajib diisi!`);
        inputRefs.current[field]?.focus();
        return false;
      }
    }

    // Cek jumlah pelaksana
    if (formData.jumlah_pelaksana <= 0) {
      toast.error("Jumlah pelaksana wajib lebih dari 0!");
      inputRefs.current["jumlah_pelaksana"]?.focus();
      return false;
    }

    // Cek duplikasi nama standar untuk OPD yang sama
    const isDuplicate = dataList.some(
      (item) =>
        item.nama_standar.toLowerCase().trim() === formData.nama_standar.toLowerCase().trim() &&
        item.id_opd === formData.id_opd
    );

    if (isDuplicate) {
      const errorMsg = `Standar pelayanan dengan nama "${formData.nama_standar}" sudah terdaftar untuk OPD Anda. Silakan gunakan nama yang berbeda.`;
      setDuplicateError(errorMsg);
      toast.error(errorMsg);
      inputRefs.current["nama_standar"]?.focus();
      return false;
    }

    setDuplicateError("");
    return true;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setDuplicateError("");

    if (!formData.id_opd) {
      toast.error("ID OPD tidak ditemukan. Silakan login ulang.");
      setIsSubmitting(false);
      return;
    }

    // Fetch data terbaru sebelum validasi
    const latestData = await fetchJenisPelayanan();

    // Validasi form dengan data terbaru
    if (!validateFormWithData(latestData)) {
      setIsSubmitting(false);
      return;
    }

    try {
      await axios.post(`${apiUrl}/standar-pelayanan`, formData, {
        withCredentials: true,
      });
      toast.success("Data standar pelayanan berhasil disimpan!");
      setIsSuccess(true);

      // Reset form
      setFormData((prev) => ({
        ...prev,
        nama_standar: "",
        biaya_tarif: "",
        produk_pelayanan: "",
        fasilitas: "",
        jaminan_pelayanan: "",
        jaminan_keselamatan: "",
        evaluasi_kinerja: "",
        jumlah_pelaksana: 0,
        jangka_waktu: "",
      }));

      // Refresh data jenis pelayanan
      await fetchJenisPelayanan();

      setTimeout(() => setIsSuccess(false), 2000);
    } catch (err: any) {
      toast.error("Gagal menyimpan data. " + (err.response?.data?.error || err.message));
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
                className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center bg-white"
              >
                <Check className="w-12 h-12 text-black" strokeWidth={3} />
              </motion.div>
              <motion.h2
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-3xl font-bold text-white mb-2"
              >
                Berhasil Disimpan
              </motion.h2>
              <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="text-gray-300"
              >
                Data pelayanan telah tersimpan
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
        className="w-full max-w-5xl"
      >
        <Card className="border-2 border-black shadow-none">
          <CardHeader className="border-b-2 border-black pb-6">
            <CardTitle className="text-2xl font-bold text-black">
              Form Tambah Jenis Pelayanan
            </CardTitle>
            <p className="text-gray-600 text-sm mt-2">
              Lengkapi formulir di bawah ini dengan informasi yang lengkap dan akurat.
              <br />
              Kolom bertanda <span className="text-black font-semibold">*</span> wajib diisi.
            </p>
          </CardHeader>

          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* OPD Info */}
              <div className="border-2 border-black p-4 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      ID OPD Aktif
                    </p>
                    <p className="text-xl font-bold text-black mt-1">
                      {formData.id_opd || "Belum terdeteksi"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Error Message untuk Duplikasi */}
              {duplicateError && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border-2 border-red-500 bg-red-50 p-4 rounded"
                >
                  <p className="text-red-700 font-semibold flex items-center gap-2">
                    <X className="w-5 h-5" />
                    {duplicateError}
                  </p>
                </motion.div>
              )}

              {/* Input Fields Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    Nama Standar <span className="text-black">*</span>
                  </label>
                  <input
                    ref={(el) => {
                      inputRefs.current["nama_standar"] = el;
                    }}
                    type="text"
                    name="nama_standar"
                    value={formData.nama_standar}
                    onChange={handleChange}
                    className="w-full border-2 border-black focus:ring-0 focus:ring-offset-0 p-3 h-11"
                    placeholder="Masukkan nama standar"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    Jangka Waktu <span className="text-black">*</span>
                  </label>
                  <input
                    ref={(el) => {
                      inputRefs.current["jangka_waktu"] = el;
                    }}
                    type="text"
                    name="jangka_waktu"
                    value={formData.jangka_waktu}
                    onChange={handleChange}
                    className="w-full border-2 border-black focus:ring-0 focus:ring-offset-0 p-3 h-11"
                    placeholder="Contoh: 3 hari kerja"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    Biaya Tarif <span className="text-black">*</span>
                  </label>
                  <input
                    ref={(el) => {
                      inputRefs.current["biaya_tarif"] = el;
                    }}
                    type="text"
                    name="biaya_tarif"
                    value={formData.biaya_tarif}
                    onChange={handleChange}
                    className="w-full border-2 border-black focus:ring-0 focus:ring-offset-0 p-3 h-11"
                    placeholder="Masukkan biaya tarif"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    Produk Pelayanan <span className="text-black">*</span>
                  </label>
                  <input
                    ref={(el) => {
                      inputRefs.current["produk_pelayanan"] = el;
                    }}
                    type="text"
                    name="produk_pelayanan"
                    value={formData.produk_pelayanan}
                    onChange={handleChange}
                    className="w-full border-2 border-black focus:ring-0 focus:ring-offset-0 p-3 h-11"
                    placeholder="Masukkan produk pelayanan"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-black">
                    Jumlah Pelaksana <span className="text-black">*</span>
                  </label>
                  <input
                    ref={(el) => {
                      inputRefs.current["jumlah_pelaksana"] = el;
                    }}
                    type="number"
                    name="jumlah_pelaksana"
                    value={formData.jumlah_pelaksana}
                    onChange={handleChange}
                    className="w-full border-2 border-black focus:ring-0 focus:ring-offset-0 p-3 h-11"
                    placeholder="Masukkan jumlah pelaksana"
                  />
                </div>
              </div>

              {/* Textarea Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    Fasilitas <span className="text-black">*</span>
                  </label>
                  <textarea
                    ref={(el) => {
                      inputRefs.current["fasilitas"] = el;
                    }}
                    name="fasilitas"
                    value={formData.fasilitas}
                    onChange={handleChange}
                    rows={4}
                    className="w-full border-2 border-black focus:ring-0 focus:ring-offset-0 p-3 resize-none"
                    placeholder="Masukkan fasilitas"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    Jaminan Pelayanan <span className="text-black">*</span>
                  </label>
                  <textarea
                    ref={(el) => {
                      inputRefs.current["jaminan_pelayanan"] = el;
                    }}
                    name="jaminan_pelayanan"
                    value={formData.jaminan_pelayanan}
                    onChange={handleChange}
                    rows={4}
                    className="w-full border-2 border-black focus:ring-0 focus:ring-offset-0 p-3 resize-none"
                    placeholder="Masukkan jaminan pelayanan"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    Jaminan Keselamatan <span className="text-black">*</span>
                  </label>
                  <textarea
                    ref={(el) => {
                      inputRefs.current["jaminan_keselamatan"] = el;
                    }}
                    name="jaminan_keselamatan"
                    value={formData.jaminan_keselamatan}
                    onChange={handleChange}
                    rows={4}
                    className="w-full border-2 border-black focus:ring-0 focus:ring-offset-0 p-3 resize-none"
                    placeholder="Masukkan jaminan keselamatan"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    Evaluasi Kinerja <span className="text-black">*</span>
                  </label>
                  <textarea
                    ref={(el) => {
                      inputRefs.current["evaluasi_kinerja"] = el;
                    }}
                    name="evaluasi_kinerja"
                    value={formData.evaluasi_kinerja}
                    onChange={handleChange}
                    rows={4}
                    className="w-full border-2 border-black focus:ring-0 focus:ring-offset-0 p-3 resize-none"
                    placeholder="Masukkan evaluasi kinerja"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end pt-6 border-t-2 border-black">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-8 h-12 font-semibold transition-all ${
                    isSubmitting
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-black text-white hover:bg-gray-800"
                  }`}
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan Data"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}