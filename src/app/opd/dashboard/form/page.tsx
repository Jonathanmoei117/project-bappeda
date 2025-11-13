'use client';

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import Cookies from 'js-cookie'; // <-- This is not used, consider removing it
import { motion, AnimatePresence, Variants } from 'framer-motion';
import {
  Check,
  FileText,
  CalendarDays,
  User,
  Building,
  Hash,
  Type,
  Paperclip,
  X,
  ArrowLeft,
  ArrowRight,
  Send,
  ClipboardList,
  UploadCloud,
} from 'lucide-react';
// Import tipe data lengkap
import { FormPengajuan, JenisPelayanan, OPD } from '@/types/layanan';

// Tipe Data & Interface
type FormPengajuanData = {
  id_jenis_pelayanan: number;
  id_opd_tujuan: number;
  judul_pengajuan: string;
  deskripsi_singkat: string;
  nama_pemohon_lengkap: string;
  instansi_pemohon: string;
  nik_pemohon: string;
  periode_mulai: string;
  periode_selesai: string;
};

interface UserCookie {
  id: number;
  id_opd: number;
  nama: string;
  opd: { nama_opd: string };
}

// Data Dummy (gunakan data asli Anda jika tersedia)
const dummyLayananList: JenisPelayanan[] = [
  {
    id_jenis_pelayanan: 1,
    id_opd: 10,
    nama_standar: 'Penyediaan Data Makro (Internal)',
    status_validasi: 'Disetujui',
    opd: { id_opd: 10, nama_opd: 'BAPPEDA', alamat_opd: '' },
  } as JenisPelayanan,
  {
    id_jenis_pelayanan: 2,
    id_opd: 20,
    nama_standar: 'Permintaan Data Stunting',
    status_validasi: 'Disetujui',
    opd: { id_opd: 20, nama_opd: 'Dinas Kesehatan', alamat_opd: '' },
  } as JenisPelayanan,
  {
    id_jenis_pelayanan: 3,
    id_opd: 30,
    nama_standar: 'Verifikasi Data DTKS',
    status_validasi: 'Disetujui',
    opd: { id_opd: 30, nama_opd: 'Dinas Sosial', alamat_opd: '' },
  } as JenisPelayanan,
];

// Komponen Label
const FormLabel = ({
  htmlFor,
  children,
}: {
  htmlFor: string;
  children: React.ReactNode;
}) => (
  <label htmlFor={htmlFor} className="text-sm font-semibold text-gray-800">
    {children} <span className="text-red-500">*</span>
  </label>
);

// Komponen Navigasi Step
const StepNavigation = ({
  step,
  totalSteps,
  onNavigateBack,
  isSubmitting,
}: {
  step: number;
  totalSteps: number;
  onNavigateBack: () => void;
  isSubmitting: boolean;
}) => (
  // [PERBAIKAN DI SINI]
  // Kita gunakan logika: 
  // - Jika step 1, pakai 'justify-end' (tombol di kanan)
  // - Jika step > 1, pakai 'justify-between' (tombol pisah kiri-kanan)
  <div 
    className={`flex ${step === 1 ? 'justify-end' : 'justify-between'} items-center px-8 py-4 border-t border-gray-200`}
  >
    {step > 1 && (
      <button
        type="button"
        onClick={onNavigateBack}
        disabled={isSubmitting}
        className="flex items-center gap-2 px-4 py-2 mr-4 rounded-lg text-sm font-medium transition-all 
                  border border-gray-400 text-gray-800bg-gradient-to-r from-gray-400 from-60% to-white
                hover:from-gray-500 hover:from-60% hover:to-gray-100
                  disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ArrowLeft className="w-4 h-4" />
        Kembali
      </button>
    )}

    <button
      type="submit" // Tombol ini selalu 'submit', memicu handleSubmit
      disabled={isSubmitting}
      className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-white transition-all shadow-md hover:shadow-lg ${
        isSubmitting
          ? 'bg-blue-400 cursor-not-allowed'
          : 'bg-blue-600 hover:bg-blue-700'
      }`}
    >
      {step === totalSteps ? (
        isSubmitting ? (
          'Mengirim...'
        ) : (
          <>
            Kirim Pengajuan <Send className="w-4 h-4" />
          </>
        )
      ) : (
        <>
          Lanjut <ArrowRight className="w-4 h-4" />
        </>
      )}
    </button>
  </div>
);

// Animasi Step
const variants: Variants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 200 : -200,
    opacity: 0,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  }),
  center: {
    zIndex: 1,
    x: 0,
    opacity: 1,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
  exit: (direction: number) => ({
    zIndex: 0,
    x: direction < 0 ? 200 : -200,
    opacity: 0,
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  }),
};

// --- NEW: Top Progress Bar ---
const TopProgressBar = ({ step, totalSteps }: { step: number; totalSteps: number }) => {
  const progress = (step / totalSteps) * 100;

  const stepTitles = [
    'Detail Layanan',
    'Info Pemohon',
    'Upload Berkas',
  ];

  return (
    <div className="bg-white p-6 border-b border-gray-200 rounded-t-lg">
      <h1 className="text-xl font-bold text-gray-800 mb-2">
        {stepTitles[step - 1]}
      </h1>
      <p className="text-gray-600 text-sm mb-4">
        Lengkapi informasi yang dibutuhkan untuk langkah ini.
      </p>
      <div className="text-sm font-medium text-blue-600 mb-2">
        Langkah {step} dari {totalSteps}
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5">
        <motion.div
          className="bg-blue-600 h-2.5 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        ></motion.div>
      </div>
    </div>
  );
};

// Komponen Utama Form
export default function FormPengajuanLayanan() {
  const [form, setForm] = useState<FormPengajuanData>({
    id_jenis_pelayanan: 0,
    id_opd_tujuan: 0,
    judul_pengajuan: '',
    deskripsi_singkat: '',
    periode_mulai: '',
    periode_selesai: '',
    nama_pemohon_lengkap: '',
    instansi_pemohon: '',
    nik_pemohon: '',
  });

  const [fileBerkas, setFileBerkas] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [layananList, setLayananList] = useState<JenisPelayanan[]>([]);
  const [idUserOPD, setIdUserOPD] = useState<number | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // [Wizard Logic] 1. State untuk melacak langkah saat ini
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(0); // Untuk animasi
  const totalSteps = 3; // Total langkah dalam formulir

  // Fungsi untuk pindah langkah (maju/mundur)
  const paginate = (newDirection: number) => {
    setDirection(newDirection);
    setStep((prevStep) => prevStep + newDirection);
  };

  // Ambil data user & layanan saat komponen dimuat
  useEffect(() => {
    const userInfoCookie = Cookies.get('user_info');
    if (userInfoCookie) {
      try {
        const parsedData: UserCookie = JSON.parse(userInfoCookie);
        const myUserId = parsedData?.id;

        if (myUserId) {
          setIdUserOPD(myUserId);
        }
      } catch (err) {
        console.error('❌ Gagal parsing cookie user:', err);
      }
    }

    // Ganti ini dengan fetch API Anda
    toast.success('Mode Testing: Daftar layanan dummy dimuat.');
    setLayananList(dummyLayananList);
  }, []);

  // Handler untuk input form (text, textarea)
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Handler untuk input form (select)
  const handleSelectChange = (value: string) => {
    const selectedId = parseInt(value, 10);
    const selectedLayanan = layananList.find(
      (l) => l.id_jenis_pelayanan === selectedId
    );
    setForm((prev) => ({
      ...prev,
      id_jenis_pelayanan: selectedId,
      id_opd_tujuan: selectedLayanan?.id_opd || 0,
    }));
  };

  // Handler untuk input file (termasuk validasi)
  const handleFileChange = (file: File | null) => {
    if (file) {
      const allowed = ['.pdf', '.doc', '.docx'];
      const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      if (!allowed.includes(ext)) {
        toast.error('❌ Hanya file PDF, DOC, atau DOCX yang diperbolehkan!');
        return;
      }
      if (file.size > 10 * 1024 * 1024) { // 10 MB limit
        toast.error('❌ Ukuran file maksimal 10MB!');
        return;
      }
      setFileBerkas(file);
    }
  };

  // Handler untuk hapus file
  const handleRemoveFile = () => {
    setFileBerkas(null);
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  // Handler untuk file drag & drop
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

  // [Wizard Logic] 2. Fungsi utama yang menangani validasi langkah & submit akhir
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // [PERUBAHAN] Jika ini bukan langkah terakhir, langsung pindah ke langkah berikutnya.
    // Validasi per langkah dihapus dari sini.
    if (step < totalSteps) {
      paginate(1);
      return;
    }

    // === BAGIAN SUBMIT AKHIR (HANYA JIKA step === totalSteps) ===
    // [PERUBAHAN] Validasi total semua langkah (1, 2, dan 3) dilakukan di sini.
    
    // Validasi Langkah 1
    if (
      !form.id_jenis_pelayanan ||
      !form.judul_pengajuan.trim() ||
      !form.deskripsi_singkat.trim()
    ) {
      toast.error('⚠️ Detail Layanan (Langkah 1) belum lengkap!');
      setStep(1); // Kembali ke Langkah 1
      return; // Berhenti
    }

    // Validasi Langkah 2
    if (
      !form.periode_mulai ||
      !form.periode_selesai ||
      !form.nama_pemohon_lengkap.trim() ||
      !form.instansi_pemohon.trim() ||
      !form.nik_pemohon.trim()
    ) {
      toast.error('⚠️ Info Pemohon (Langkah 2) belum lengkap!');
      setStep(2); // Kembali ke Langkah 2
      return; // Berhenti
    }
    if (form.nik_pemohon.trim().length !== 16 || !/^\d+$/.test(form.nik_pemohon.trim())) {
      toast.error('⚠️ NIK di Langkah 2 harus 16 digit angka!');
      setStep(2); // Kembali ke Langkah 2
      return; // Berhenti
    }

    // Validasi Langkah 3 (Langkah saat ini)
    if (!fileBerkas) {
      toast.error('⚠️ Harap upload berkas pendukung (Langkah 3)!');
      // Tidak perlu setStep(3) karena sudah di langkah 3
      return; // Berhenti
    }

    // --- Jika semua validasi Lolos ---
    
    setIsSubmitting(true);

    if (!idUserOPD) {
      toast.error('⚠️ Sesi berakhir. Silakan login ulang.');
      setIsSubmitting(false);
      return;
    }

    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api';
    const formDataSubmit = new FormData();

    // Append semua data form
    formDataSubmit.append(
      'id_jenis_pelayanan',
      String(form.id_jenis_pelayanan)
    );
    formDataSubmit.append('id_opd', String(form.id_opd_tujuan));
    formDataSubmit.append('id_user_opd', String(idUserOPD));
    formDataSubmit.append('judul_pengajuan', form.judul_pengajuan);
    formDataSubmit.append('deskripsi_singkat', form.deskripsi_singkat);
    formDataSubmit.append('periode_mulai', form.periode_mulai);
    formDataSubmit.append('periode_selesai', form.periode_selesai);
    formDataSubmit.append('nama_pemohon_lengkap', form.nama_pemohon_lengkap);
    formDataSubmit.append('instansi_pemohon', form.instansi_pemohon);
    formDataSubmit.append('nik_pemohon', form.nik_pemohon);
    formDataSubmit.append('alamat_pemohon', ''); 
    formDataSubmit.append('nomor_hp_pemohon', '');
    formDataSubmit.append('email_pemohon', ''); 
    formDataSubmit.append('is_agreed', 'true');
    formDataSubmit.append('dokumen_pengajuan', fileBerkas as Blob); 

    // Kirim data
    try {
      await axios.post(`${apiUrl}/pengajuan`, formDataSubmit, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true,
      });
      toast.success('✅ Pengajuan berhasil disimpan!');
      setIsSuccess(true);
      // Reset form
      setForm({
        id_jenis_pelayanan: 0,
        id_opd_tujuan: 0,
        judul_pengajuan: '',
        deskripsi_singkat: '',
        periode_mulai: '',
        periode_selesai: '',
        nama_pemohon_lengkap: '',
        instansi_pemohon: '',
        nik_pemohon: '',
      });
      handleRemoveFile();
      // Kembali ke langkah 1 setelah sukses
      setTimeout(() => {
        setIsSuccess(false);
        setStep(1);
        setDirection(0); // Reset direction
      }, 2500);
    } catch (err: any) {
      console.error('❌ Gagal submit:', err);
      toast.error(err.response?.data?.error || 'Gagal menyimpan pengajuan.');
    } finally {
      setIsSubmitting(false);
    }
  };

return (
    <div className="min-h-screen w-full bg-blue-50 flex justify-center p-4 md:p-8">
      <Toaster position="top-center" reverseOrder={false} />

      {/* Overlay Sukses */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex justify-center items-center"
          >
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="bg-white p-12 rounded-2xl shadow-xl flex flex-col items-center"
            >
              <Check className="w-20 h-20 text-green-500 bg-green-100 rounded-full p-3 mb-6" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Pengajuan Terkirim!
              </h2>
              <p className="text-gray-600">Data Anda telah berhasil disimpan.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Form Wizard */}
      <div className="w-full max-w-7xl bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
        
        {/* NEW: Top Progress Bar */}
        <TopProgressBar step={step} totalSteps={totalSteps} />

        <form onSubmit={handleSubmit}>
          {/* [PERBAIKAN 1] 
            Hapus 'relative', 'overflow-hidden', & 'min-h-[400px]'.
            Biarkan padding 'p-8' standar agar kontainer bisa tumbuh otomatis.
          */}
            <div className="p-8 min-h-[550px]">
            <AnimatePresence initial={false} custom={direction} mode="wait">
              <motion.div
                key={step}
                custom={direction}
                variants={variants}
                initial="enter"
                animate="center"
                exit="exit"
                className="space-y-6"
              >
                {/* === LANGKAH 1: Detail Layanan === */}
                {step === 1 && (
                  <>
                    <div className="space-y-2">
                      <FormLabel htmlFor="id_jenis_pelayanan">
                        Layanan OPD Tujuan
                      </FormLabel>
                      <select
                        id="id_jenis_pelayanan"
                        name="id_jenis_pelayanan"
                        value={String(form.id_jenis_pelayanan || '')}
                        onChange={(e) => handleSelectChange(e.target.value)}
                        disabled={isSubmitting}
                        // [PERBAIKAN] Ganti border dan tambahkan bg-gray-50
                        className="w-full h-11 rounded-lg text-sm border-gray-200 bg-gray-50 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                      >
                        <option value="" disabled>
                          Pilih standar layanan
                        </option>
                        {layananList.length > 0 ? (
                          layananList.map((layanan) => (
                            <option
                              key={layanan.id_jenis_pelayanan}
                              value={String(layanan.id_jenis_pelayanan)}
                            >
                              [{layanan.opd?.nama_opd || 'OPD'}]{' '}
                              {layanan.nama_standar}
                            </option>
                          ))
                        ) : (
                          <option value="__none" disabled>
                            Tidak ada layanan (Disetujui) ditemukan
                          </option>
                        )}
                      </select>
                      <p className="mt-1.5 text-xs text-gray-600">
                        Pilih layanan yang akan dituju.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <FormLabel htmlFor="judul_pengajuan">
                        Judul Kegiatan
                      </FormLabel>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                          <Type className="w-5 h-5 text-gray-400" />
                        </div>
                        <input
                          id="judul_pengajuan"
                          name="judul_pengajuan"
                          placeholder="Contoh: Permintaan Data Statistik 2024"
                          value={form.judul_pengajuan}
                          onChange={handleInputChange}
                          // [PERBAIKAN] Ganti border dan tambahkan bg-gray-50
                          className="pl-11 h-11 rounded-lg w-full border border-gray-200 bg-gray-50 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                          disabled={isSubmitting}
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-gray-600">
                        Contoh: Permintaan Data Statistik 2024
                      </p>
                    </div>

                    <div className="space-y-2">
                      <FormLabel htmlFor="deskripsi_singkat">
                        Deskripsi
                      </FormLabel>
                      <textarea
                        id="deskripsi_singkat"
                        name="deskripsi_singkat"
                        placeholder="Jelaskan detail keperluan atau kegiatan Anda"
                        value={form.deskripsi_singkat}
                        onChange={handleInputChange}
                        rows={6}
                        // [PERBAIKAN] Ganti border dan tambahkan bg-gray-50
                        className="rounded-lg resize-none w-full border border-gray-200 bg-gray-50 shadow-sm focus:border-blue-500 focus:ring-blue-500 px-3 py-2"
                        disabled={isSubmitting}
                      />
                      <p className="mt-1.5 text-xs text-gray-600">
                        Jelaskan detail keperluan atau kegiatan Anda.
                      </p>
                    </div>
                  </>
                )}

                {/* === LANGKAH 2: Detail Pemohon & Waktu === */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <FormLabel htmlFor="periode_mulai">
                          Tanggal Mulai
                        </FormLabel>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                            <CalendarDays className="w-5 h-5 text-gray-400" />
                          </div>
                          <input
                            type="date"
                            id="periode_mulai"
                            name="periode_mulai"
                            value={form.periode_mulai}
                            onChange={handleInputChange}
                            // [PERBAIKAN] Ganti border dan tambahkan bg-gray-50
                            className="pl-11 h-11 rounded-lg w-full border border-gray-200 bg-gray-50 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <FormLabel htmlFor="periode_selesai">
                          Tanggal Selesai
                        </FormLabel>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                            <CalendarDays className="w-5 h-5 text-gray-400" />
                          </div>
                          <input
                            type="date"
                            id="periode_selesai"
                            name="periode_selesai"
                            value={form.periode_selesai}
                            onChange={handleInputChange}
                            // [PERBAIKAN] Ganti border dan tambahkan bg-gray-50
                            className="pl-11 h-11 rounded-lg w-full border border-gray-200 bg-gray-50 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <FormLabel htmlFor="nama_pemohon_lengkap">
                          Nama Pemohon
                        </FormLabel>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                            <User className="w-5 h-5 text-gray-400" />
                          </div>
                          <input
                            id="nama_pemohon_lengkap"
                            name="nama_pemohon_lengkap"
                            placeholder="Masukkan nama lengkap pemohon"
                            value={form.nama_pemohon_lengkap}
                            onChange={handleInputChange}
                            // [PERBAIKAN] Ganti border dan tambahkan bg-gray-50
                            className="pl-11 h-11 rounded-lg w-full border border-gray-200 bg-gray-50 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            disabled={isSubmitting}
                          />
                        </div>
                        <p className="mt-1.5 text-xs text-gray-600">
                          Isi dengan nama lengkap penanggung jawab.
                        </p>
                      </div>
                      <div className="space-y-2">
                        <FormLabel htmlFor="instansi_pemohon">
                          Instansi Pemohon
                        </FormLabel>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                            <Building className="w-5 h-5 text-gray-400" />
                          </div>
                          <input
                            id="instansi_pemohon"
                            name="instansi_pemohon"
                            placeholder="Masukkan nama instansi (OPD)"
                            value={form.instansi_pemohon}
                            onChange={handleInputChange}
                            // [PERBAIKAN] Ganti border dan tambahkan bg-gray-50
                            className="pl-11 h-11 rounded-lg w-full border border-gray-200 bg-gray-50 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                            disabled={isSubmitting}
                          />
                        </div>
                        <p className="mt-1.5 text-xs text-gray-600">
                          Nama OPD, Dinas, atau Instansi asal pemohon.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <FormLabel htmlFor="nik_pemohon">
                        NIK Pemohon
                      </FormLabel>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none">
                          <Hash className="w-5 h-5 text-gray-400" />
                        </div>
                        <input
                          id="nik_pemohon"
                          name="nik_pemohon"
                          placeholder="Masukkan NIK 16 digit"
                          value={form.nik_pemohon}
                          onChange={handleInputChange}
                          // [PERBAIKAN] Ganti border dan tambahkan bg-gray-50
                          className="pl-11 h-11 rounded-lg w-full border border-gray-200 bg-gray-50 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                          disabled={isSubmitting}
                          maxLength={16}
                          inputMode="numeric"
                          pattern="[0-9]*" 
                        />
                      </div>
                      <p className="mt-1.5 text-xs text-gray-600">
                        NIK 16 digit sesuai KTP penanggung jawab.
                      </p>
                    </div>
                  </div>
                )}

                {/* === LANGKAH 3: Upload Berkas Pendukung === */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <FormLabel htmlFor="fileInput">Upload Berkas</FormLabel>
                      {fileBerkas ? (
                        <div className="flex items-center justify-between h-16 w-full rounded-lg border border-green-300 bg-green-50 px-4">
                          <div className="flex items-center gap-3">
                            <FileText className="w-6 h-6 text-green-600" />
                            <span className="text-sm font-medium text-green-800">
                              {fileBerkas.name}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={handleRemoveFile}
                            className="text-gray-500 hover:text-red-500 hover:bg-red-100 p-2 rounded-full"
                            disabled={isSubmitting}
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          // [PERBAIKAN] Ganti border dan bg
                          className={`group relative flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-12 text-center transition-all cursor-pointer ${
                            dragActive
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-300 bg-gray-50 hover:border-gray-400'
                          }`}
                          onClick={() =>
                            document.getElementById('fileInput')?.click()
                          }
                        >
                          <UploadCloud className="w-12 h-12 text-gray-400 mb-4 transition-all group-hover:text-blue-600" />
                          <p className="text-base font-semibold text-gray-800 mb-1">
                            Klik atau seret file ke sini
                          </p>
                          <p className="text-xs text-gray-600">
                            Format: PDF, DOC, DOCX (Maks. 10MB)
                          </p>
                          <input
                            id="fileInput"
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={(e) =>
                              handleFileChange(e.target.files?.[0] || null)
                            }
                            className="hidden"
                            disabled={isSubmitting}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Navigasi Footer */}
          <StepNavigation
            step={step}
            totalSteps={totalSteps}
            onNavigateBack={() => paginate(-1)}
            isSubmitting={isSubmitting}
          />
        </form>
      </div>
    </div>
  );
}