"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle, ArrowLeft, Loader2, House, Star, Smile } from "lucide-react";
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import ReCAPTCHA from "react-google-recaptcha";

import { OpdCombobox } from "@/components/search/combobox";
import { JenisLayananCombobox } from "@/components/search/layanancombobox";
import { useLayananStore } from "@/types/layananStore";
import { Button } from "@/app/ui/button";
import { Textarea } from "@/app/ui/textarea";
import { AlertNotification } from "@/app/ui/Alert";
import { Label } from "@radix-ui/react-label";
import { cn } from "@/lib/utils";
import { Card, CardHeader, CardContent } from "@/app/ui/card";
import PolygonBackground from "@/app/ui/PolygonBackground";

// [UPDATE] Import Interface dari layanan.ts
import { Pegawai } from "@/types/layanan"; 

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function PenilaianForm() {
  const [step, setStep] = useState<1 | 2>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  
  // State untuk menyimpan list pegawai (Menggunakan tipe dari layanan.ts)
  const [pegawaiList, setPegawaiList] = useState<Pegawai[]>([]);
  const [isLoadingPegawai, setIsLoadingPegawai] = useState(false);

  const router = useRouter();

  const {
    selectedOpd,
    selectedJenisLayanan,
    setSelectedOpd,
    setSelectedJenisLayanan,
  } = useLayananStore();

  useEffect(() => {
    setSelectedOpd(null);
    setSelectedJenisLayanan(null);
  }, [setSelectedOpd, setSelectedJenisLayanan]);

  // Fetch Pegawai saat OPD dipilih
  useEffect(() => {
    if (selectedOpd?.id_opd) {
      setIsLoadingPegawai(true);
      fetch(`${apiUrl}/pegawai/opd/${selectedOpd.id_opd}/public`)
        .then((res) => res.json())
        .then((data) => {
          setPegawaiList(data.data || []);
        })
        .catch((err) => {
          console.error("Gagal ambil pegawai:", err);
          setPegawaiList([]);
        })
        .finally(() => setIsLoadingPegawai(false));
    } else {
      setPegawaiList([]);
    }
    // Reset nama pengisi jika OPD berubah
    setFormData(prev => ({ ...prev, nama_pengisi: "" }));
  }, [selectedOpd]);

  const [formData, setFormData] = useState({
    nama_pengisi: "", 
    rating_kecepatan: 0,
    rating_ketepatan: 0,
    rating_keramahan: 0,
    saran: "",
    masukan: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // --- VALIDASI LANGKAH 1 ---
  const validateStep1 = () => {
    const e: Record<string, string> = {};
    if (!selectedOpd) e.opd = "Instansi wajib dipilih";
    if (!selectedJenisLayanan) e.jenis = "Jenis layanan wajib dipilih";
    if (!formData.nama_pengisi.trim()) e.nama = "Nama petugas wajib dipilih"; 
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // --- VALIDASI LANGKAH 2 ---
  const validateStep2 = () => {
    const e: Record<string, string> = {};
    if (formData.rating_kecepatan === 0) e.rating_kecepatan = "Wajib memberi nilai";
    if (formData.rating_ketepatan === 0) e.rating_ketepatan = "Wajib memberi nilai";
    if (formData.rating_keramahan === 0) e.rating_keramahan = "Wajib memberi nilai";
    if (!formData.saran.trim()) e.saran = "Saran wajib diisi";
    if (!formData.masukan.trim()) e.masukan = "Masukan wajib diisi";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  // --- SUBMIT DATA ---
  const handleSubmit = async () => {
    if (!validateStep2()) {
       AlertNotification("Peringatan", "Mohon lengkapi semua penilaian dan isian.", "warning");
       return;
    }

    if (!captchaToken) {
        AlertNotification("Peringatan", "Silakan centang Captcha terlebih dahulu.", "warning");
        return;
    }

    setIsLoading(true);

    const totalScore = formData.rating_kecepatan + formData.rating_ketepatan + formData.rating_keramahan;
    const finalRating = Math.round(totalScore / 3);
    
    const body = new FormData();
    body.append("id_opd", String(selectedOpd?.id_opd));
    body.append("id_jenis_pelayanan", String(selectedJenisLayanan?.id_jenis_pelayanan));
    body.append("nama_pengisi", formData.nama_pengisi);
    body.append("rating", String(finalRating)); 
    body.append("saran", formData.saran);
    body.append("masukan", formData.masukan);
    body.append("g-recaptcha-response", captchaToken);

    try {
      const res = await fetch(`${apiUrl}/penilaian`, { 
        method: "POST",
        body,
      });

      if (!res.ok) {
         const data = await res.json();
         throw new Error(data.error || "Gagal mengirim penilaian");
      }

      setIsSubmitted(true);
      
      setStep(1);
      setFormData({
        nama_pengisi: "",
        rating_kecepatan: 0,
        rating_ketepatan: 0,
        rating_keramahan: 0,
        saran: "",
        masukan: "",
      });
      setCaptchaToken(null);
      setSelectedOpd(null);
      setSelectedJenisLayanan(null);
    } catch (err) {
      let errorMessage = "Terjadi kesalahan sistem";
      if (err instanceof Error) {
        errorMessage = err.message;
      }
      AlertNotification("Gagal", errorMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const renderStarRating = (
    label: string, 
    desc: string,
    value: number, 
    field: "rating_kecepatan" | "rating_ketepatan" | "rating_keramahan"
  ) => {
    return (
      <div className="space-y-2 border-b border-gray-100 pb-4 last:border-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
          <div>
            <Label className="font-semibold text-gray-800 text-sm">{label}</Label>
            <p className="text-xs text-gray-500">{desc}</p>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setFormData({ ...formData, [field]: star })}
                className="transition-transform hover:scale-110 focus:outline-none"
              >
                <Star
                  size={28}
                  className={cn(
                    "transition-colors duration-200",
                    star <= value 
                      ? "fill-yellow-400 text-yellow-400" 
                      : "fill-gray-100 text-gray-300"
                  )}
                />
              </button>
            ))}
          </div>
        </div>
        {errors[field] && (
          <p className="text-xs text-red-500 font-medium text-right">{errors[field]}</p>
        )}
      </div>
    );
  };

  if (isSubmitted) {
    return (
      <div className="relative min-h-screen w-full flex items-center justify-center px-6 py-12 overflow-hidden bg-gradient-to-bl from-blue-400 to-indigo-300">
        <div className="absolute inset-0 z-0 ">
          <PolygonBackground />
        </div>

        <div className="relative z-10 w-full max-w-md bg-white/90 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-white/50 text-center space-y-8 animate-in fade-in zoom-in duration-500">
          <div className="bg-green-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle className="w-12 h-12 text-green-500" />
          </div>
          <div className="space-y-3">
            <h2 className="text-3xl font-bold text-gray-900">Terima Kasih!</h2>
            <p className="text-gray-500 text-base leading-relaxed">
              Penilaian Anda telah tersimpan. Masukan Anda sangat berharga bagi kami.
            </p>
          </div>

          <div className="pt-4">
            <Button
              onClick={() => { setIsSubmitted(false); router.push("/"); }}
              className="w-full h-12 bg-blue-600 text-white hover:bg-blue-700 shadow-md transition-all flex items-center justify-center gap-2"
            >
              <House className="w-5 h-5" />
              Kembali ke Halaman Utama
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center px-6 py-8 overflow-hidden bg-gradient-to-bl from-blue-400 to-indigo-300">
      <div className="absolute inset-0 z-0">
        <PolygonBackground />
      </div>
      <button
        onClick={() => router.push("/")}
        className="absolute top-6 right-6 z-50 bg-white/80 hover:bg-white text-gray-600 p-2 rounded-full transition-colors shadow-sm border border-gray-200 backdrop-blur-sm"
        title="Kembali ke Beranda"
      >
        <House className="w-5 h-5" />
      </button>
      <div className="relative z-10 w-full max-w-3xl">

        <Card className="bg-white backdrop-blur-sm rounded-3xl border border-white/50 shadow-2xl shadow-blue-900/10 overflow-hidden">

          <CardHeader className="space-y-6 text-center pb-6 border-b border-gray-100/50 pt-10">
            <div className="flex justify-center mb-4">
              <div className="w-40 h-40">
                <DotLottieReact
                  src="https://lottie.host/96244273-1e09-4f81-ab0c-96079810e52d/Yf4VJK1RL9.lottie"
                  loop
                  autoplay
                />
              </div>
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-extrabold text-gray-900 drop-shadow-sm">Survei Kepuasan Masyarakat</h1>
              <p className="text-gray-600 text-lg font-medium">
                Bantu kami meningkatkan kualitas kinerja petugas pelayanan publik
              </p>
            </div>

            <div className="flex items-center justify-center gap-8 pt-4">
              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all border-2 ${step === 1 ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200" : "bg-white border-gray-300 text-gray-400"}`}>
                  {step === 2 ? <CheckCircle size={18} /> : "1"}
                </div>
                <span className={`text-xs font-bold mt-2 ${step === 1 ? "text-blue-700" : "text-gray-500"}`}>
                  Identitas
                </span>
              </div>

              <div className={`h-[3px] w-20 rounded-full transition-colors duration-300 ${step === 2 ? "bg-blue-500" : "bg-gray-300"}`} />

              <div className="flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all border-2 ${step === 2 ? "bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200" : "bg-white border-gray-300 text-gray-400"}`}>
                  2
                </div>
                <span className={`text-xs font-bold mt-2 ${step === 2 ? "text-blue-700" : "text-gray-500"}`}>
                  Penilaian
                </span>
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-6 md:p-10 pt-8">
            <form onSubmit={(e) => e.preventDefault()} className="space-y-6">

              {/* === LANGKAH 1: IDENTITAS === */}
              {step === 1 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-6">

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-bold flex items-center justify-center">1</div>
                      <Label className="text-base font-semibold text-gray-800">Instansi Tujuan</Label>
                    </div>
                    <div className="relative">
                      <OpdCombobox />
                      {errors.opd && <p className="text-xs text-red-500 mt-1 ml-9 font-medium">{errors.opd}</p>}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-bold flex items-center justify-center">2</div>
                      <Label className="text-base font-semibold text-gray-800">Layanan yang Dinilai</Label>
                    </div>
                    <div className="relative">
                      <JenisLayananCombobox />
                      {errors.jenis && <p className="text-xs text-red-500 mt-1 ml-9 font-medium">{errors.jenis}</p>}
                    </div>
                  </div>

                  <div className="h-px bg-gray-200 my-6" />

                  {/* Dropdown Nama Petugas */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-sm font-bold flex items-center justify-center">3</div>
                      <Label htmlFor="nama" className="text-base font-semibold text-gray-800">Nama Petugas</Label>
                    </div>
                    
                    <div className="relative">
                      <select
                        id="nama"
                        value={formData.nama_pengisi}
                        onChange={(e) => setFormData({ ...formData, nama_pengisi: e.target.value })}
                        className="h-12 w-full rounded-xl border border-gray-300 bg-gray-50 px-3 py-2 text-base ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                        disabled={!selectedOpd || isLoadingPegawai}
                      >
                        <option value="" disabled>
                          {isLoadingPegawai ? "Sedang memuat data..." : "-- Pilih Petugas Pelayanan --"}
                        </option>
                        
                        {pegawaiList.length > 0 ? (
                          pegawaiList.map((p) => (
                            <option key={p.id_user_opd} value={p.nama}>
                              {p.nama} ({p.jabatan || 'Staf'})
                            </option>
                          ))
                        ) : (
                          !isLoadingPegawai && selectedOpd && (
                            <option disabled>Tidak ada data petugas di instansi ini</option>
                          )
                        )}
                      </select>
                      
                      {!selectedOpd && (
                        <p className="text-xs text-gray-500 mt-1 ml-1">*Pilih Instansi terlebih dahulu</p>
                      )}
                      
                      {errors.nama && <p className="text-xs text-red-500 mt-1 ml-1 font-medium">{errors.nama}</p>}
                    </div>
                  </div>

                  <div className="pt-6">
                    <Button
                      type="button"
                      className="w-full h-12 text-base font-bold bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white shadow-lg shadow-blue-200 transition-all rounded-xl"
                      onClick={() => validateStep1() && setStep(2)}
                    >
                      Lanjutkan ke Penilaian
                    </Button>
                  </div>
                </div>
              )}

              {/* === LANGKAH 2: PENILAIAN === */}
              {step === 2 && (
                <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-8">

                  <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 text-blue-800 text-sm mb-6 flex gap-3 items-start">
                    <div className="mt-0.5"><Smile size={20} /></div>
                    <p className="font-medium">Mohon berikan penilaian yang objektif berdasarkan pengalaman Anda menggunakan layanan kami.</p>
                  </div>

                  <div className="space-y-6">
                    <h3 className="text-lg font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4">Kualitas Pelayanan</h3>

                    {renderStarRating(
                      "1. Kecepatan Pelayanan",
                      "Apakah petugas memproses permohonan dengan cepat?",
                      formData.rating_kecepatan,
                      "rating_kecepatan"
                    )}

                    {renderStarRating(
                      "2. Ketepatan Proses",
                      "Apakah data dan dokumen diproses dengan benar dan akurat?",
                      formData.rating_ketepatan,
                      "rating_ketepatan"
                    )}

                    {renderStarRating(
                      "3. Keramahan Petugas",
                      "Apakah petugas bersikap sopan, ramah, dan membantu?",
                      formData.rating_keramahan,
                      "rating_keramahan"
                    )}
                  </div>

                  <div className="space-y-6 pt-4">
                    <h3 className="text-lg font-bold text-gray-900 border-b border-gray-200 pb-2 mb-4">Saran & Masukan</h3>

                    <div className="space-y-2">
                      <Label htmlFor="saran" className="text-base font-semibold text-gray-800">
                        4. Saran <span className="text-red-500">*</span>
                      </Label>
                      <Textarea
                        id="saran"
                        placeholder="Apa saran Anda agar pelayanan kami lebih baik?"
                        value={formData.saran}
                        onChange={(e) => setFormData({ ...formData, saran: e.target.value })}
                        className="min-h-[100px] text-base focus-visible:ring-blue-500 bg-gray-50 border-gray-300"
                      />
                      {errors.saran && <p className="text-xs text-red-500 mt-1 font-medium">{errors.saran}</p>}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="masukan" className="text-base font-semibold text-gray-800">
                        5. Masukan <span className="text-red-500">*</span>
                      </Label>
                      <Textarea
                        id="masukan"
                        placeholder="Tuliskan masukan atau kritik membangun lainnya..."
                        value={formData.masukan}
                        onChange={(e) => setFormData({ ...formData, masukan: e.target.value })}
                        className="min-h-[100px] text-base focus-visible:ring-blue-500 bg-gray-50 border-gray-300"
                      />
                      {errors.masukan && <p className="text-xs text-red-500 mt-1 font-medium">{errors.masukan}</p>}
                    </div>
                  </div>

                  <div className="flex justify-center mb-6 pt-4">
                    <ReCAPTCHA
                      sitekey="6LdvJT8sAAAAAOtz0A5fF8nb4KEh7jP7GlihyU0g"
                      onChange={(token) => setCaptchaToken(token)}
                    />
                  </div>

                  <div className="flex gap-4 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1 h-12 text-base font-bold border-gray-300 hover:bg-gray-50 text-gray-700 rounded-xl"
                      onClick={() => setStep(1)}
                      disabled={isLoading}
                    >
                      <ArrowLeft className="mr-2" size={18} />
                      Kembali
                    </Button>

                    <Button
                      type="button"
                      className="flex-1 h-12 text-base font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200 rounded-xl"
                      onClick={handleSubmit}
                      disabled={isLoading || !captchaToken}
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                          Mengirim...
                        </>
                      ) : (
                        "Kirim Penilaian"
                      )}
                    </Button>
                  </div>

                </div>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}