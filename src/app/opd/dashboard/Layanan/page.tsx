"use client";

import React, { useState, useRef } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import Cookies from "js-cookie";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";

export default function FormLayanan() {
  const [formData, setFormData] = useState({
    biaya_tarif: "",
    jangka_waktu: "",
    fasilitas: "",
    jaminan_pelayanan: "",
    jaminan_keselamatan: "",
    evaluasi_kinerja: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const token = Cookies.get("token");
      const response = await axios.post(
        "/api/layanan",
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Data berhasil disimpan!");
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 2000);

      setFormData({
        biaya_tarif: "",
        jangka_waktu: "",
        fasilitas: "",
        jaminan_pelayanan: "",
        jaminan_keselamatan: "",
        evaluasi_kinerja: "",
      });
    } catch (error) {
      toast.error("Gagal menyimpan data!");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="p-6 shadow-md">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Form Layanan</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Baris 1 */}
          <div>
            <label className="block font-medium">Biaya Tarif</label>
            <input
              ref={(el) => {
                inputRefs.current["biaya_tarif"] = el;
              }}
              type="text"
              name="biaya_tarif"
              value={formData.biaya_tarif}
              onChange={handleChange}
              className="w-full border border-gray-300 p-2 rounded-lg mt-1 focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
            />
          </div>

          <div>
            <label className="block font-medium">Jangka Waktu</label>
            <input
              ref={(el) => {
                inputRefs.current["jangka_waktu"] = el;
              }}
              type="text"
              name="jangka_waktu"
              value={formData.jangka_waktu}
              onChange={handleChange}
              className="w-full border border-gray-300 p-2 rounded-lg mt-1 focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
            />
          </div>

          {/* Baris 2 */}
          <div>
            <label className="block font-medium">Fasilitas</label>
            <textarea
              ref={(el) => {
                inputRefs.current["fasilitas"] = el;
              }}
              name="fasilitas"
              value={formData.fasilitas}
              onChange={handleChange}
              className="w-full border border-gray-300 p-2 rounded-lg mt-1 h-20 focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
            />
          </div>

          <div>
            <label className="block font-medium">Jaminan Pelayanan</label>
            <textarea
              ref={(el) => {
                inputRefs.current["jaminan_pelayanan"] = el;
              }}
              name="jaminan_pelayanan"
              value={formData.jaminan_pelayanan}
              onChange={handleChange}
              className="w-full border border-gray-300 p-2 rounded-lg mt-1 h-20 focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
            />
          </div>

          {/* Baris 3 */}
          <div>
            <label className="block font-medium">Jaminan Keselamatan</label>
            <textarea
              ref={(el) => {
                inputRefs.current["jaminan_keselamatan"] = el;
              }}
              name="jaminan_keselamatan"
              value={formData.jaminan_keselamatan}
              onChange={handleChange}
              className="w-full border border-gray-300 p-2 rounded-lg mt-1 h-20 focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
            />
          </div>

          <div>
            <label className="block font-medium">Evaluasi Kinerja</label>
            <textarea
              ref={(el) => {
                inputRefs.current["evaluasi_kinerja"] = el;
              }}
              name="evaluasi_kinerja"
              value={formData.evaluasi_kinerja}
              onChange={handleChange}
              className="w-full border border-gray-300 p-2 rounded-lg mt-1 h-20 focus:ring-2 focus:ring-black focus:border-black transition-all duration-200"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "Menyimpan..." : "Simpan"}
          </Button>
        </div>

        <AnimatePresence>
          {isSuccess && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed top-5 right-5 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg"
            >
              ✅ Data berhasil disimpan!
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
