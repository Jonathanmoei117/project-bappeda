"use client";

import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import { toast, Toaster } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Check, File as FileIcon, UploadCloud } from "lucide-react";
import { JenisPelayanan } from "@/types/layanan";
import Cookies from "js-cookie";

type JenisPelayananFormData = Partial<Omit<JenisPelayanan, "id_jenis_pelayanan" | "created_at" | "opd" | "validator_pemda">>;

// Interface untuk struktur data di dalam cookie
interface UserCookie {
  id: number;
  id_opd: number;
}

const numberInputStyle = `
  input[type=number]::-webkit-inner-spin-button,
  input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
  input[type=number] { -moz-appearance: textfield; }
`;

export default function LayananPage() {
  const [formData, setFormData] = useState<JenisPelayananFormData>({
    // 2. Ubah nilai awal id_opd menjadi 0 (atau null)
    id_opd: 0,
    nama_standar: "",
    dasar_hukum: "",
    persyaratan: "",
    sistem_mekanisme_prosedur_path: "",
    waktu_pelayanan: "",
    biaya_tarif: "",
    produk_pelayanan: "",
    fasilitas: "",
    kompetensi_pelaksana: "",
    pengawasan_internal: "",
    jumlah_pelaksana: 0,
    jaminan_pelayanan: "",
    saran_dan_masukan: "",
    jaminan_keamanan: "",
    evaluasi_kinerja: "",
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cooldownEndTime, setCooldownEndTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | HTMLTextAreaElement | null>>({});
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
  
  // 3. Tambahkan useEffect untuk membaca cookie saat komponen dimuat
  useEffect(() => {
    const userData = Cookies.get("user_info");
    if (userData) {
      try {
        const parsed: UserCookie = JSON.parse(userData);
        if (parsed.id_opd) {
          setFormData((prev) => ({ ...prev, id_opd: parsed.id_opd }));
        }
      } catch (err) {
        console.error("Gagal parse cookie user_info:", err);
        toast.error("Gagal memuat data pengguna.");
      }
    } else {
        toast.error("Sesi tidak ditemukan, silakan login kembali.");
    }
  }, []); // Array kosong berarti efek ini hanya berjalan sekali saat komponen mount

// =======================================================
// === FITUR PEMBACAAN COOLDOWN ( BISA DINONAKTIFKAN SEMENTARA) ===
// =======================================================

useEffect(() => {
  const savedEndTime = localStorage.getItem("cooldownEndTime");
  if (savedEndTime) {
    const endTime = parseInt(savedEndTime, 10);
    if (endTime > Date.now()) {
      setCooldownEndTime(endTime);
    }
  }
}, []);
  useEffect(() => {
    if (!cooldownEndTime) {
      setTimeLeft("");
      return;
    }
    const updateTimer = () => {
      const now = Date.now();
      const remaining = cooldownEndTime - now;
      if (remaining <= 0) {
        setTimeLeft("");
        setCooldownEndTime(null);
        localStorage.removeItem("cooldownEndTime");
        clearInterval(intervalId);
        return;
      }
      const minutes = Math.floor(remaining / 1000 / 60);
      const seconds = Math.floor((remaining / 1000) % 60);
      setTimeLeft(`Tunggu ${minutes}:${seconds.toString().padStart(2, '0')}`);
    };
    const intervalId = setInterval(updateTimer, 1000);
    updateTimer(); 
    return () => clearInterval(intervalId);
  }, [cooldownEndTime]);
  
  // ... (semua handler lainnya tetap sama)
  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      const droppedFile = files[0];
      
      // --- PERUBAHAN DI SINI ---
      const acceptedTypes = [
        // "application/pdf", 
        // "application/msword", 
        // "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "image/jpeg", // <-- Tambahkan
        "image/png",  // <-- Tambahkan
        "image/gif",  // <-- Tambahkan
        "image/webp"  // <-- Tambahkan
      ];
      
      if (acceptedTypes.includes(droppedFile.type)) {
        setSelectedFile(droppedFile);
      } else {
        // Perbarui juga pesan error
        toast.error("Format file tidak didukung. Harap gunakan PDF.");
      }
      // --- AKHIR PERUBAHAN ---

      e.dataTransfer.clearData();
    }
  };
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === "biaya_tarif") {
      const numericValue = value.replace(/\D/g, '');
      const formattedValue = numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      setFormData((prev) => ({ ...prev, [name]: formattedValue }));
      return;
    }
    if (name === "jumlah_pelaksana") {
      const numValue = value === '' ? 0 : parseInt(value, 10);
      setFormData(prev => ({ ...prev, [name]: isNaN(numValue) ? 0 : numValue }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
        setSelectedFile(e.target.files[0]);
      }
  };
  const removeSelectedFile = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      setSelectedFile(null);
      if (fileInputRef.current) {
          fileInputRef.current.value = "";
      }
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // 4. Tambahkan validasi untuk memastikan id_opd sudah terisi
    if (!formData.id_opd || formData.id_opd === 0) {
      toast.error("ID OPD tidak ditemukan. Silakan login kembali.");
      return;
    }

    setIsSubmitting(true);
    // ... (sisa logika handleSubmit tidak berubah)
    const requiredFields: { key: keyof JenisPelayananFormData; label: string }[] = [
        { key: "nama_standar", label: "Nama Standar" },
        { key: "produk_pelayanan", label: "Produk Pelayanan" },
        { key: "dasar_hukum", label: "Dasar Hukum" },
        { key: "persyaratan", label: "Persyaratan" },
        { key: "waktu_pelayanan", label: "Waktu Pelayanan" },
        { key: "biaya_tarif", label: "Biaya Tarif" },
        { key: "fasilitas", label: "Fasilitas" },
        { key: "kompetensi_pelaksana", label: "Kompetensi Pelaksana" },
        { key: "pengawasan_internal", label: "Pengawasan Internal" },
        { key: "jaminan_pelayanan", label: "Jaminan Pelayanan" },
        { key: "jaminan_keamanan", label: "Jaminan Keamanan" },
        { key: "evaluasi_kinerja", label: "Evaluasi Kinerja" },
        { key: "saran_dan_masukan", label: "Saran dan Masukan" },
    ];
    for (const field of requiredFields) {
      const value = formData[field.key];
      if (!value || String(value).trim() === "") {
        toast.error(`Kolom "${field.label}" wajib diisi!`);
        inputRefs.current[field.key]?.focus();
        setIsSubmitting(false);
        return;
      }
    }
    if (!formData.jumlah_pelaksana || formData.jumlah_pelaksana <= 0) {
        toast.error(`Kolom "Jumlah Pelaksana" wajib diisi dan harus lebih dari 0!`);
        inputRefs.current['jumlah_pelaksana']?.focus();
        setIsSubmitting(false);
        return;
    }
    if (!selectedFile) {
        toast.error(`Kolom "Sistem, Mekanisme, dan Prosedur (File)" wajib diisi!`);
        setIsSubmitting(false);
        return;
    }
    const submissionData = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null && key !== 'sistem_mekanisme_prosedur_path') {
        if (key === 'biaya_tarif') {
          submissionData.append(key, String(value).replace(/\./g, ''));
        } else {
          submissionData.append(key, String(value));
        }
      }
    });
    if (selectedFile) {
      submissionData.append("sistem_mekanisme_prosedur_path", selectedFile);
    }
    try {
      await axios.post(`${apiUrl}/standar-pelayanan`, submissionData, {
        withCredentials: true,
      });

      // =======================================================
      // === NOTIFIKASI TOAST (DARI ATAS) DINONAKTIFKAN SESUAI PERMINTAAN ===
      // =======================================================
      // toast.success("Data standar pelayanan berhasil disimpan!");
      // =======================================================

      setIsSuccess(true); // Ini memicu notifikasi modal pop-up
      setFormData({
        id_opd: formData.id_opd,
        nama_standar: "", dasar_hukum: "", persyaratan: "",
        sistem_mekanisme_prosedur_path: "", waktu_pelayanan: "", biaya_tarif: "",
        produk_pelayanan: "", fasilitas: "", kompetensi_pelaksana: "",
        pengawasan_internal: "", jumlah_pelaksana: 0, jaminan_pelayanan: "",
        saran_dan_masukan: "", jaminan_keamanan: "", evaluasi_kinerja: "",
      });
      removeSelectedFile(e as any);
      setTimeout(() => setIsSuccess(false), 2000);
      
      // =======================================================
      // === FITUR COOLDOWN 10 MENIT (BISA DINONAKTIFKAN SEMENTARA) ===
      // =======================================================
      const COOLDOWN_MENIT = 10;
      const cooldownDuration = COOLDOWN_MENIT * 60 * 1000;
      const endTime = Date.now() + cooldownDuration;
      localStorage.setItem("cooldownEndTime", String(endTime));
      setCooldownEndTime(endTime);
      // =======================================================
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.response?.data?.message || err.message;
      toast.error("Gagal menyimpan data: " + errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    // ... (JSX tidak berubah, tampilan ID OPD akan otomatis terisi)
    <div className="min-h-screen flex items-center p-4 bg-white">
      <style>{numberInputStyle}</style>
      <Toaster position="top-center" />
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex items-center justify-center bg-black/90 backdrop-blur-sm z-50"
          >
            <motion.div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center bg-white"
              >
                <Check className="w-12 h-12 text-black" strokeWidth={3} />
              </motion.div>
              <h2 className="text-3xl font-bold text-white mb-2">Berhasil Disimpan</h2>
              <p className="text-gray-300">Data pelayanan telah tersimpan.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full"
      >
        <div className="border-2 border-black shadow-none">
          <div className="border-b-2 border-black pb-6 p-6">
            <h2 className="text-2xl font-bold text-black">Form Tambah Jenis Pelayanan</h2>
            <p className="text-gray-600 text-sm mt-2">
              Lengkapi formulir di bawah ini. Kolom bertanda <span className="text-red-500 font-semibold">*</span> wajib diisi.
            </p>
          </div>
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="border-2 border-black p-4 bg-gray-50">
                <p className="text-xs font-semibold text-gray-600 uppercase">ID OPD Aktif</p>
                <p className="text-xl font-bold text-black mt-1">{formData.id_opd || "Belum terdeteksi"}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    1. Nama Standar <span className="text-red-500">*</span>
                  </label>
                  <input ref={(el) => { if(el) inputRefs.current['nama_standar'] = el; }} type="text" name="nama_standar" value={formData.nama_standar} onChange={handleChange} className="w-full border-2 border-black p-3 h-11" placeholder="Cth: Penerbitan Surat Izin Usaha Mikro"/>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-black">
                    2. Dasar Hukum <span className="text-red-500">*</span>
                  </label>
                  <textarea ref={(el) => { if(el) inputRefs.current['dasar_hukum'] = el; }} name="dasar_hukum" value={formData.dasar_hukum} onChange={handleChange} rows={4} className="w-full border-2 border-black p-3 resize-y" placeholder="Cth: Peraturan Pemerintah No. 7 Tahun 2021..."/>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-black">
                    3. Persyaratan <span className="text-red-500">*</span>
                  </label>
                  <textarea ref={(el) => { if(el) inputRefs.current['persyaratan'] = el; }} name="persyaratan" value={formData.persyaratan} onChange={handleChange} rows={4} className="w-full border-2 border-black p-3 resize-y" placeholder="- Fotokopi KTP Pemohon&#10;- Pas Foto Berwarna 4x6&#10;- Surat Keterangan Usaha (SKU)" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 5. Waktu Pelayanan */}
                    4. Waktu Pelayanan <span className="text-red-500">*</span>
                  </label>
                  <input ref={(el) => { if(el) inputRefs.current['waktu_pelayanan'] = el; }} type="text" name="waktu_pelayanan" value={formData.waktu_pelayanan} onChange={handleChange} className="w-full border-2 border-black p-3 h-11" placeholder="Cth: 3 Hari Kerja" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 6. Biaya Tarif */}
                    5. Biaya Tarif <span className="text-red-500">*</span>
                  </label>
                  <input ref={(el) => { if(el) inputRefs.current['biaya_tarif'] = el; }} type="text" name="biaya_tarif" value={formData.biaya_tarif} onChange={handleChange} className="w-full border-2 border-black p-3 h-11" inputMode="numeric" placeholder="Ketik 0 jika gratis"/>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 7. Produk Pelayanan */}
                    6. Produk Pelayanan <span className="text-red-500">*</span>
                  </label>
                  <input ref={(el) => { if(el) inputRefs.current['produk_pelayanan'] = el; }} type="text" name="produk_pelayanan" value={formData.produk_pelayanan} onChange={handleChange} className="w-full border-2 border-black p-3 h-11" placeholder="Cth: Dokumen Resmi Izin Usaha" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 8. Fasilitas */}
                    7. Fasilitas <span className="text-red-500">*</span>
                  </label>
                  <textarea ref={(el) => { if(el) inputRefs.current['fasilitas'] = el; }} name="fasilitas" value={formData.fasilitas} onChange={handleChange} rows={4} className="w-full border-2 border-black p-3 resize-y" placeholder="Cth: Ruang tunggu ber-AC, loket informasi..."/>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 9. Kompetensi Pelaksana */}
                    8. Kompetensi Pelaksana <span className="text-red-500">*</span>
                  </label>
                  <textarea ref={(el) => { if(el) inputRefs.current['kompetensi_pelaksana'] = el; }} name="kompetensi_pelaksana" value={formData.kompetensi_pelaksana} onChange={handleChange} rows={4} className="w-full border-2 border-black p-3 resize-y" placeholder="Cth: Mampu mengoperasikan sistem OSS..." />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 10. Pengawasan Internal */}
                    9. Pengawasan Internal <span className="text-red-500">*</span>
                  </label>
                  <textarea ref={(el) => { if(el) inputRefs.current['pengawasan_internal'] = el; }} name="pengawasan_internal" value={formData.pengawasan_internal} onChange={handleChange} rows={4} className="w-full border-2 border-black p-3 resize-y" placeholder="Cth: Dilakukan review bulanan oleh Kepala Bidang..." />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 11. Jumlah Pelaksana */}
                    10. Jumlah Pelaksana <span className="text-red-500">*</span>
                  </label>
                  <input ref={(el) => { if(el) inputRefs.current['jumlah_pelaksana'] = el; }} type="number" name="jumlah_pelaksana" value={formData.jumlah_pelaksana} onChange={handleChange} onWheel={(e) => (e.target as HTMLElement).blur()} className="w-full border-2 border-black p-3 h-11" placeholder="Cth: 3"/>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 12. Jaminan Pelayanan */}
                    11. Jaminan Pelayanan <span className="text-red-500">*</span>
                  </label>
                  <textarea ref={(el) => { if(el) inputRefs.current['jaminan_pelayanan'] = el; }} name="jaminan_pelayanan" value={formData.jaminan_pelayanan} onChange={handleChange} rows={4} className="w-full border-2 border-black p-3 resize-y" placeholder="Cth: Jaminan kepastian waktu penyelesaian..."/>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 13. Saran dan Masukan */}
                    12. Saran dan Masukan <span className="text-red-500">*</span>
                  </label>
                  <textarea ref={(el) => { if(el) inputRefs.current['saran_dan_masukan'] = el; }} name="saran_dan_masukan" value={formData.saran_dan_masukan} onChange={handleChange} rows={4} className="w-full border-2 border-black p-3 resize-y" placeholder="Cth: Dapat disampaikan melalui kotak saran atau email..."/>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 14. Jaminan Keamanan */}
                    13. Jaminan Keamanan <span className="text-red-500">*</span>
                  </label>
                  <textarea ref={(el) => { if(el) inputRefs.current['jaminan_keamanan'] = el; }} name="jaminan_keamanan" value={formData.jaminan_keamanan} onChange={handleChange} rows={4} className="w-full border-2 border-black p-3 resize-y" placeholder="Cth: Keamanan data dijamin sesuai UU Perlindungan Data..."/>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 15. Evaluasi Kinerja */}
                    14. Evaluasi Kinerja <span className="text-red-500">*</span>
                  </label>
                  <textarea ref={(el) => { if(el) inputRefs.current['evaluasi_kinerja'] = el; }} name="evaluasi_kinerja" value={formData.evaluasi_kinerja} onChange={handleChange} rows={4} className="w-full border-2 border-black p-3 resize-y" placeholder="Cth: Melalui Survei Kepuasan Masyarakat (SKM)..."/>
                </div>
              </div> {/* Akhir dari grid */}
                {/*khusus untuk upload file*/}
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-semibold text-black">
                    {/* 4. Sistem, Mekanisme, dan Prosedur */}
                    15. Sistem, Mekanisme, dan Prosedur (File) <span className="text-red-500">*</span>
                  </label>
                  <label
                    htmlFor="file-upload"
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md cursor-pointer transition 
                                ${isDragging ? "border-indigo-600 bg-indigo-50" : "border-black hover:bg-gray-50"}`}
                  >
                      <div className="space-y-1 text-center">
                          {selectedFile ? (
                              <>
                                  <FileIcon className="mx-auto h-12 w-12 text-gray-400" />
                                  <p className="font-semibold text-green-600">{selectedFile.name}</p>
                                  <button type="button" onClick={removeSelectedFile} className="text-sm text-red-500 hover:underline relative z-10">
                                    Hapus file
                                  </button>
                              </>
                          ) : (
                              <>
                                  <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                                  <div className="flex text-sm text-gray-600">
                                      <span className="relative bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500">
                                          Unggah file
                                      </span>
                                      <p className="pl-1">atau seret dan lepas</p>
                                  </div>
                              </>
                          )}
                          <input ref={fileInputRef} id="file-upload" name="sistem_mekanisme_prosedur_path" type="file" className="sr-only" onChange={handleFileChange} accept="image/jpeg, image/png, image/gif, image/webp" />
                      </div>
                  </label>
                </div>

              <div className="flex justify-end pt-6 border-t-2 border-black">
                <button
                  type="submit"
                  disabled={isSubmitting || !!timeLeft}
                  className={`flex items-center justify-center px-8 h-12 font-semibold transition-colors w-[180px] rounded-md ${
                    isSubmitting || !!timeLeft
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-black text-white hover:bg-gray-800"
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span>Menyimpan...</span>
                    </>
                  ) : timeLeft ? (
                    <span>{timeLeft}</span>
                  ) : (
                    "Simpan Data"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
