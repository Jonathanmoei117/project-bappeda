"use client";

import React, { useState, useEffect } from "react";
// Asumsi: toast diimpor dari library yang sama dengan yang digunakan di proyek asli (e.g., react-hot-toast)
import toast from "react-hot-toast"; 
import { CheckCircle, Clock, FileText, Zap } from 'lucide-react'; // Menggunakan lucide-react untuk ikon
import { OpdCombobox } from "../search/combobox";
import { motion } from "framer-motion";

// ======================================================================
// DEFINISI TIPE (INTERFACES) UNTUK TYPE SAFETY
// ======================================================================

interface OPD {
  id_opd: string;
  nama_opd: string;
}

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

interface CardTitleProps {
  children: React.ReactNode;
  className?: string;
}

interface ButtonProps {
  children: React.ReactNode;
  type: "button" | "submit" | "reset";
  disabled: boolean;
  className?: string;
}

interface InputProps {
  name: string;
  placeholder: string;
  value?: string | number | readonly string[];
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  required?: boolean;
  type?: string;
  accept?: string;
  className?: string;
}

interface TextareaProps {
  name: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  required: boolean;
  className?: string;
}

interface FeatureCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface FormData {
  nama_lengkap: string;
  nik: string;
  alamat: string;
  no_hp: string;
  email: string;
  id_opd: string;
  jenis_layanan: string;
  judul: string;
  deskripsi: string;
  dokumen: File | null;
  persetujuan: boolean;
}


// ======================================================================
// KOMPONEN UI DENGAN PENENTUAN TIPE EKSPLISIT
// ======================================================================

const Card: React.FC<CardProps> = ({ children, className = "" }) => <div className={`bg-white border rounded-xl p-6 ${className}`}>{children}</div>;
const CardHeader: React.FC<CardProps> = ({ children }) => <div className="mb-4">{children}</div>;
const CardTitle: React.FC<CardTitleProps> = ({ children, className = "" }) => <h2 className={`text-xl font-bold ${className}`}>{children}</h2>;
const CardContent: React.FC<CardProps> = ({ children }) => <div>{children}</div>;
const Button: React.FC<ButtonProps> = ({ children, type, disabled, className = "" }) => (
  <button 
    type={type} 
    disabled={disabled} 
    className={`w-full py-2 px-4 rounded-lg font-semibold transition-colors ${
      disabled ? 'bg-gray-400 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700 text-white'
    } ${className}`}
  >
    {children}
  </button>
);
const Input: React.FC<InputProps> = ({ name, placeholder, value = "", onChange, required = false, type = "text", accept, className = "" }) => (
  <input
    name={name}
    type={type}
    placeholder={placeholder}
    value={type !== 'file' ? value : undefined}
    onChange={onChange}
    required={required}
    accept={accept}
    className={`w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 ${className}`}
  />
);
const Textarea: React.FC<TextareaProps> = ({ name, placeholder, value, onChange, required, className = "" }) => (
  <textarea
    name={name}
    placeholder={placeholder}
    value={value}
    onChange={onChange as any} // Cast as any because the main handleChange handles multiple element types
    required={required}
    rows={4}
    className={`w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 ${className}`}
  />
);


// ======================================================================
// KOMPONEN UTAMA
// ======================================================================

export default function LayananPengajuanLandingPage() {
  // Catatan: Gunakan URL API yang sebenarnya, jika tersedia.
  const apiUrl = "https://api.example.com/api"; 
  
  const [loading, setLoading] = useState(false);
  const [opdList, setOpdList] = useState<OPD[]>([]);

  const [formData, setFormData] = useState<FormData>({
    nama_lengkap: "",
    nik: "",
    alamat: "",
    no_hp: "",
    email: "",
    id_opd: "",
    jenis_layanan: "",
    judul: "",
    deskripsi: "",
    dokumen: null,
    persetujuan: false,
  });

  // Logika Ambil daftar OPD dari API (Diperbarui)
  useEffect(() => {
    async function fetchOPD() {
      if (!apiUrl) {
        console.error("API URL tidak terdefinisi.");
        return;
      }
      
      try {
        setLoading(true);
        // Menggunakan apiUrl dan endpoint /opd
       const response = await fetch(`${apiUrl}/opd`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          },
      });
        
        if (!response.ok) {
          throw new Error("Gagal mengambil data OPD dari server");
        }
        
        const data: OPD[] = await response.json();
        setOpdList(data);
        
      } catch (error) {
        console.error("Error fetching OPD:", error);
        // Menampilkan pesan error toast ke pengguna
        toast.error(`Gagal memuat daftar OPD. Server Error: ${error instanceof Error ? error.message : "Tidak diketahui"}`);
        
        // Menggunakan data dummy jika gagal (opsional, untuk memastikan UI tetap bisa dites)
        const dummyOpd: OPD[] = [
          { id_opd: "1", nama_opd: "Dinas Komunikasi dan Informatika (DEMO)" },
          { id_opd: "2", nama_opd: "Dinas Penanaman Modal (DEMO)" },
        ];
        setOpdList(dummyOpd);
        
      } finally {
        setLoading(false);
      }
    }
    fetchOPD();
  }, [apiUrl]);

  // Handle perubahan input dengan tipe eksplisit
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const target = e.target;
    const name = target.name;
    const type = target.type;

    if (type === "checkbox" && target instanceof HTMLInputElement) {
      setFormData({ ...formData, [name]: target.checked });
    } else if (type === "file" && target instanceof HTMLInputElement) {
      setFormData({ ...formData, dokumen: target.files ? target.files[0] : null });
    } else {
      setFormData({ ...formData, [name]: target.value });
    }
  };

  // Kirim data form dengan tipe eksplisit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.persetujuan) {
      toast.error("Harap centang persetujuan terlebih dahulu.");
      return;
    }

    try {
      setLoading(true);
      
      // Simulasi pengiriman data
      await new Promise(resolve => setTimeout(resolve, 1500)); 
      console.log("Data Terkirim (Simulasi):", formData);
      
      toast.success("Pengajuan berhasil dikirim! Kami akan segera memproses permohonan Anda.");
      
      // Reset form
      setFormData({
        nama_lengkap: "",
        nik: "",
        alamat: "",
        no_hp: "",
        email: "",
        id_opd: "",
        jenis_layanan: "",
        judul: "",
        deskripsi: "",
        dokumen: null,
        persetujuan: false,
      });
    } catch (err) {
      toast.error("Gagal mengirim pengajuan. Silakan coba lagi.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };


  // ======================================================================
  // Bagian Konten Landing Page Statis (Diadaptasi dari kode input)
  // ======================================================================
  
  const FeatureCard: React.FC<FeatureCardProps> = ({ title, description, icon }) => (
    <div className="flex flex-col mb-10 lg:items-start items-center">
      <div className="w-12 h-12 inline-flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600 mb-5">
        {icon}
      </div>
      <div className="flex-grow">
        <h3 className="text-gray-900 text-lg title-font font-medium mb-3">
          {title}
        </h3>
        <p className="leading-relaxed text-base text-gray-700">
          {description}
        </p>
      </div>
    </div>
  );


  // ======================================================================
  // Struktur Layout Gabungan
  // ======================================================================

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <div className="px-4 py-16 mx-auto sm:max-w-xl md:max-w-full lg:max-w-screen-xl md:px-24 lg:px-8 lg:py-20">

        {/* ===================== SECTION 1 — HERO HEADING & FORM ===================== */}
        <section className="max-w-4xl mb-16 md:mx-auto lg:max-w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* KOLOM KIRI: Heading dan Deskripsi */}
            <div className="lg:sticky lg:top-8 lg:mt-10">
              <p className="inline-block px-3 py-px mb-4 text-xs font-semibold tracking-wider text-white uppercase rounded-full bg-indigo-500">
                Layanan Digital Terpadu
              </p>
              <h1 className="max-w-lg mb-6 font-sans text-4xl font-bold leading-tight tracking-tight text-gray-900 sm:text-5xl">
                <span className="relative inline-block text-indigo-600">
                  Ajukan Permohonan
                </span>{" "}
                Apapun ke OPD Secara Online.
              </h1>
              <p className="text-lg text-gray-700 md:text-xl leading-relaxed">
                Platform terintegrasi untuk mempermudah pengajuan layanan publik dan birokrasi, memastikan proses yang cepat, transparan, dan dapat dilacak kapan saja.
              </p>
              
              <div className="mt-8 space-y-4">
                <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                  <Zap className="w-5 h-5 mr-2 text-indigo-600" /> Proses Cepat & Mudah
                </h3>
                <ul className="space-y-3 text-gray-700">
                  <li className="flex items-center">
                    <CheckCircle className="w-5 h-5 mr-2 text-green-500 flex-shrink-0" /> Isi data diri dan detail pengajuan.
                  </li>
                  <li className="flex items-center">
                    <Clock className="w-5 h-5 mr-2 text-green-500 flex-shrink-0" /> Pantau status pengajuan secara real-time.
                  </li>
                  <li className="flex items-center">
                    <FileText className="w-5 h-5 mr-2 text-green-500 flex-shrink-0" /> Dokumen otomatis terarsip dengan aman.
                  </li>
                </ul>
              </div>
            </div>
            
            {/* KOLOM KANAN: Form Pengajuan */}
            <div className="w-full">
              <Card className="shadow-2xl rounded-2xl border-indigo-200 border-t-8">
                <CardHeader>
                  <CardTitle className="text-2xl text-indigo-800">Lengkapi Formulir Pengajuan</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                    <OpdCombobox/>
                   </div>
                    {/* Data Dasar Pemohon */}
                    <div>
                      <h3 className="text-lg font-semibold mb-3 text-gray-700">1. Data Pemohon</h3>
                      <div className="space-y-3">
                        <Input name="nama_lengkap" placeholder="Nama Lengkap" value={formData.nama_lengkap} onChange={handleChange} required={true} />
                        <Input name="nik" placeholder="NIK" value={formData.nik} onChange={handleChange} required={true} />
                        <Input name="alamat" placeholder="Alamat (Kelurahan/Kecamatan)" value={formData.alamat} onChange={handleChange} required={true} />
                        <Input name="no_hp" placeholder="Nomor HP / WhatsApp Aktif" value={formData.no_hp} onChange={handleChange} required={true} />
                        <Input name="email" type="email" placeholder="Email (opsional)" value={formData.email} onChange={handleChange} required={false} />
                      </div>
                    </div>

                    {/* Data Pengajuan */}
                    <div>
                      <h3 className="text-lg font-semibold mb-3 text-gray-700">2. Detail Permohonan</h3>
                      <div className="space-y-3">
                        {/* Pilih OPD */}
                        {/* Akhir Pilih OPD */}

                        {/* Jenis Layanan */}
                        <select
                          name="jenis_layanan"
                          value={formData.jenis_layanan}
                          onChange={handleChange}
                          required
                          className="w-full p-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        >
                          <option value="">Pilih Jenis Layanan</option>
                          <option value="Administrasi">Administrasi</option>
                          <option value="Informasi">Informasi/Permintaan Data</option>
                          <option value="Pembangunan">Perizinan/Pembangunan</option>
                          <option value="Lainnya">Lainnya</option>
                        </select>

                        <Input name="judul" placeholder="Judul Pengajuan (Contoh: Permohonan Izin Usaha)" value={formData.judul} onChange={handleChange} required={true} />
                        <Textarea name="deskripsi" placeholder="Deskripsi Singkat / Keterangan Permohonan secara detail" value={formData.deskripsi} onChange={handleChange as any} required={true} />

                        <div>
                          <label className="block text-sm font-medium mb-1 text-gray-700">Upload Dokumen Pendukung (.pdf, .jpg, .png - Opsional)</label>
                          <Input 
                            type="file" 
                            name="dokumen" 
                            accept=".pdf,.jpg,.jpeg,.png" 
                            onChange={handleChange} 
                            required={false}
                            placeholder="" // Placeholder is required by InputProps, although unused for file input
                          />
                        </div>
                      </div>
                    </div>

                    {/* Persetujuan */}
                    <div>
                      <h3 className="text-lg font-semibold mb-3 text-gray-700">3. Persetujuan</h3>
                      <div className="flex items-start space-x-2">
                        <input
                          type="checkbox"
                          name="persetujuan"
                          id="persetujuan-checkbox"
                          checked={formData.persetujuan}
                          onChange={handleChange}
                          className="mt-1 w-4 h-4 text-indigo-600 bg-gray-100 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <label htmlFor="persetujuan-checkbox" className="text-sm text-gray-600 cursor-pointer">
                          Saya menyatakan **data yang saya isi benar** dan dapat dipertanggungjawabkan.
                        </label>
                      </div>
                    </div>

                    {/* Tombol Kirim */}
                    <Button type="submit" disabled={loading || !formData.persetujuan} className="w-full">
                      {loading ? "Mengirim Pengajuan..." : "Kirim Pengajuan Sekarang"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <hr className="my-16 border-gray-200" />
        
       {/* ===================== SECTION 2 — FITUR CARDS ===================== */}
<section className="text-gray-600 body-font">
  <div className="max-w-xl mb-10 md:mx-auto sm:text-center lg:max-w-2xl md:mb-16">
    <h2 className="max-w-lg mb-4 font-sans text-3xl font-bold leading-none tracking-tight text-gray-900 sm:text-4xl md:mx-auto">
      Fitur Utama yang Memudahkan Anda
    </h2>
    <p className="text-base text-gray-700 md:text-lg">
      Kami berkomitmen untuk menyediakan pengalaman pengajuan layanan yang paling efisien dan transparan.
    </p>
  </div>

  <div className="container mx-auto flex flex-wrap">
    {/* Gambar Ilustrasi di Kiri */}
    <div className="lg:w-1/2 w-full mb-10 lg:mb-0 rounded-xl overflow-hidden shadow-lg">
      <img
        src="/bpd/blublu.png"
        alt="Fitur Sistem"
        className="object-cover object-center h-full w-full rounded-xl"
      />
    </div>

    {/* Daftar Fitur di Kanan */}
    <div className="flex flex-col flex-wrap lg:py-6 -mb-10 lg:w-1/2 lg:pl-12 lg:text-left text-center">
      <FeatureCard
        title="Pelacakan Real-Time"
        description="Pantau perkembangan status pengajuan Anda dari awal hingga selesai, kapan saja dan di mana saja."
        icon={<Clock className="w-6 h-6" />}
      />
      <FeatureCard
        title="Integrasi Multi-OPD"
        description="Semua pengajuan ditujukan ke Organisasi Perangkat Daerah (OPD) yang tepat dalam satu platform terpadu."
        icon={<Zap className="w-6 h-6" />}
      />
      <FeatureCard
        title="Keamanan Dokumen Terjamin"
        description="Dokumen dan data pribadi Anda dienkripsi dan disimpan dengan standar keamanan tertinggi."
        icon={<FileText className="w-6 h-6" />}
      />
    </div>
  </div>
</section>

<hr className="my-16 border-gray-200" />

{/* ===================== SECTION 3 — KOLOM GAMBAR & TEXT (Manfaat) ===================== */}
<section className="grid gap-10 lg:grid-cols-2 items-center">
  <div className="flex flex-col justify-center md:pr-8 xl:pr-0 lg:max-w-lg">
    <div className="max-w-xl mb-6">
      <h2 className="max-w-lg mb-6 font-sans text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl sm:leading-none">
        Transformasi Pelayanan Publik
        <br className="hidden md:block" />
        untuk Masa{" "}
        <span className="inline-block text-indigo-600">
          Depan yang Lebih Baik
        </span>
      </h2>
      <p className="text-base text-gray-700 md:text-lg">
        Sistem ini didesain untuk menciptakan birokrasi yang lebih efisien, menghilangkan antrian panjang, dan memastikan setiap warga mendapatkan pelayanan yang prima.
      </p>
    </div>
  </div>

  <div className="flex items-center justify-center -mx-4 lg:pl-8">
    <div className="flex flex-col items-end px-3">
      <img
        src="/bpd/blabla.png"
        alt="Waktu Efisien"
        className="object-cover mb-6 rounded-xl shadow-lg h-28 sm:h-48 xl:h-56 w-28 sm:w-48 xl:w-56"
      />
      <img
        src="/bpd/bleble.png"
        alt="Transparan"
        className="object-cover w-20 h-20 rounded-xl shadow-lg sm:h-32 xl:h-40 sm:w-32 xl:w-40"
      />
    </div>
    <div className="px-3">
      <img
        src="/bpd/blibli.png"
        alt="Pelayanan Prima"
        className="object-cover w-40 h-40 rounded-xl shadow-lg sm:h-64 xl:h-80 sm:w-64 xl:w-80"
      />
    </div>
  </div>
</section>

{/* ===================== SECTION 4 — TESTIMONI PENGGUNA ===================== */}
<section className="py-20 bg-indigo-50 rounded-2xl mt-16">
  <div className="max-w-5xl mx-auto text-center">
    <h2 className="text-3xl font-bold text-gray-900 mb-10">
      Apa Kata Pengguna?
    </h2>
    <div className="grid md:grid-cols-3 gap-8">
      
      {/* Testimoni 1 */}
      <div className="bg-white shadow-md rounded-xl p-6 flex flex-col items-center">
        <img
          src="/bpd/ji.png"
          alt="Foto Rina"
          className="w-20 h-20 rounded-full object-cover mb-4 border-4 border-indigo-100 shadow-sm"
        />
        <p className="text-gray-700 italic mb-4 text-center">
          “Proses pengajuan izin jadi jauh lebih cepat, nggak perlu antre ke kantor lagi. Sangat membantu!”
        </p>
        <h4 className="font-semibold text-indigo-700">— Rina, Warga Sleman</h4>
      </div>

      {/* Testimoni 2 */}
      <div className="bg-white shadow-md rounded-xl p-6 flex flex-col items-center">
        <img
          src="/bpd/jo.png"
          alt="Foto Dwi"
          className="w-20 h-20 rounded-full object-cover mb-4 border-4 border-indigo-100 shadow-sm"
        />
        <p className="text-gray-700 italic mb-4 text-center">
          “Antarmuka mudah dipahami, dan saya bisa pantau status pengajuan tanpa harus nelpon petugas.”
        </p>
        <h4 className="font-semibold text-indigo-700">— Dwi, ASN Pemda</h4>
      </div>

      {/* Testimoni 3 */}
      <div className="bg-white shadow-md rounded-xl p-6 flex flex-col items-center">
        <img
          src="/bpd/nk.png"
          alt="Foto Andi"
          className="w-20 h-20 rounded-full object-cover mb-4 border-4 border-indigo-100 shadow-sm"
        />
        <p className="text-gray-700 italic mb-4 text-center">
          “Sistem ini benar-benar menghemat waktu. Dokumen saya aman dan prosesnya transparan.”
        </p>
        <h4 className="font-semibold text-indigo-700">— Andi, Pelaku Usaha</h4>
      </div>

    </div>
  </div>
</section>

<hr className="my-16 border-gray-200" />

{/* ===================== SECTION 5 — FAQ (Accordion) ===================== */}
<section className="max-w-6xl mx-auto py-20 flex flex-col md:flex-row items-center gap-12">
  {/* Kiri — Gambar Ilustrasi */}
  <div className="md:w-1/2 flex justify-center">
    <img
      src="/bpd/blibli.png" // 👉 ganti sesuai nama file ilustrasi kamu
      alt="Ilustrasi warga bertanya tentang layanan"
      className="w-80 md:w-96 rounded-2xl shadow-lg"
    />
  </div>

  {/* Kanan — Accordion FAQ */}
  <div className="md:w-1/2">
    <h2 className="text-3xl font-bold mb-8 text-gray-900 text-center md:text-left">
      Pertanyaan yang Sering Diajukan
    </h2>

    {/* Gunakan Framer Motion untuk animasi */}
    {[
      {
        q: "Apakah saya harus datang ke kantor untuk konfirmasi?",
        a: "Tidak perlu. Semua proses dilakukan secara online, termasuk verifikasi dan konfirmasi dokumen.",
      },
      {
        q: "Bagaimana saya tahu jika pengajuan sudah diproses?",
        a: "Anda bisa memantau status pengajuan langsung di dashboard sistem secara real-time.",
      },
      {
        q: "Dokumen saya aman nggak kalau diunggah ke sistem ini?",
        a: "Aman. Semua dokumen dienkripsi dan disimpan di server yang sudah bersertifikasi keamanan.",
      },
    ].map((faq, i) => (
      <details
        key={i}
        className="group bg-white shadow-md p-5 rounded-xl transition-all duration-300 hover:shadow-lg mb-4"
      >
        <summary className="flex justify-between items-center cursor-pointer font-semibold text-indigo-700">
          {faq.q}
          <span className="transition-transform duration-300 group-open:rotate-90 text-gray-500">
            ▶
          </span>
        </summary>
        <motion.p
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-3 text-gray-600 leading-relaxed"
        >
          {faq.a}
        </motion.p>
      </details>
    ))}
  </div>
</section>

<hr className="my-16 border-gray-200" />

              
      </div>
    </div>

  );
}