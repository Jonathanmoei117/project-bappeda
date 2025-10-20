"use client";

import React, { useState, useEffect, ChangeEvent, FocusEvent } from "react";
import axios from "axios";
import toast from "react-hot-toast";

// ✅ Interface tipe data OPD sesuai backend
interface OPD {
  id_opd: number;
  nama_opd: string;
  alamat_opd?: string;
}

// ✅ Interface untuk form data
interface FormDataType {
  nama_lengkap: string;
  nik: string;
  alamat: string;
  nomor_hp: string;
  email: string;
  id_opd: string;
}

// ✅ Type untuk submit status
type SubmitStatus = "success" | "error" | null;

// ✅ Interface untuk FormField props
interface FormFieldProps {
  label: string;
  name: keyof FormDataType;
  type?: string;
  placeholder?: string;
  required?: boolean;
  rows?: number;
  helpText?: string;
  isFocused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
}

// ✅ Komponen FormField dengan proper typing
const FormField: React.FC<FormFieldProps> = ({
  label,
  name,
  type = "text",
  placeholder,
  required = false,
  rows = null,
  helpText,
  isFocused,
  onFocus,
  onBlur,
  value,
  onChange,
}) => {
  return (
    <div className="mb-6">
      <label className="block mb-2 font-semibold text-gray-700 flex items-center gap-2">
        <span>{label}</span>
        {required && <span className="text-red-500">*</span>}
      </label>
      {rows ? (
        <textarea
          name={name}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          rows={rows}
          required={required}
          className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none resize-none ${
            isFocused ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white"
          }`}
        />
      ) : (
        <input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={onFocus}
          onBlur={onBlur}
          placeholder={placeholder}
          required={required}
          className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none ${
            isFocused ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white"
          }`}
        />
      )}
      {helpText && <p className="text-gray-500 text-sm mt-1">{helpText}</p>}
    </div>
  );
};

// ✅ Komponen utama dengan proper typing
export const FormPemohon: React.FC = () => {
  // ✅ State untuk form input dengan type yang jelas
  const [formData, setFormData] = useState<FormDataType>({
    nama_lengkap: "",
    nik: "",
    alamat: "",
    nomor_hp: "",
    email: "",
    id_opd: "",
  });

  // ✅ State untuk daftar OPD
  const [opdList, setOpdList] = useState<OPD[]>([]);

  // ✅ State untuk field yang sedang difokus
  const [focusedField, setFocusedField] = useState<keyof FormDataType | null>(null);

  // ✅ State untuk submit status dengan proper type
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>(null);

  // ✅ Ambil data OPD dari backend
  useEffect(() => {
    const fetchOPD = async (): Promise<void> => {
      try {
        const res = await axios.get<OPD[]>(
          `${process.env.NEXT_PUBLIC_API_URL}/opd`
        );
        setOpdList(res.data);
      } catch (err) {
        console.error("Gagal mengambil data OPD:", err);
        toast.error("Gagal memuat daftar OPD.");
      }
    };
    fetchOPD();
  }, []);

  // ✅ Handle perubahan input form dengan proper typing
  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name as keyof FormDataType]: value,
    }));
  };

  // ✅ Handle focus dengan proper typing
  const handleFocus = (field: keyof FormDataType): void => {
    setFocusedField(field);
  };

  // ✅ Handle blur
  const handleBlur = (): void => {
    setFocusedField(null);
  };

  // ✅ Kirim data ke backend dengan proper typing
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ): Promise<void> => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/form-pemohon`,
        formData
      );
      setSubmitStatus("success");
      toast.success("✅ Pengajuan berhasil dikirim!");
      
      // Reset form
      setFormData({
        nama_lengkap: "",
        nik: "",
        alamat: "",
        nomor_hp: "",
        email: "",
        id_opd: "",
      });

      // Hapus status message setelah 3 detik
      setTimeout(() => setSubmitStatus(null), 3000);
    } catch (err) {
      console.error(err);
      setSubmitStatus("error");
      toast.error("❌ Gagal mengirim pengajuan, coba lagi.");
      setTimeout(() => setSubmitStatus(null), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-16 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-block mb-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl shadow-lg">
              📋
            </div>
          </div>
          <h2 className="text-4xl font-bold text-gray-800 mb-3">
            Form Pengajuan Layanan
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Isi formulir berikut dengan data yang lengkap dan akurat untuk
            mengajukan permohonan layanan ke Pemerintah Daerah
          </p>
        </div>

        {/* Main Form Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
          {/* Form Header Bar */}
          <div className="h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

          <form onSubmit={handleSubmit} className="p-8 md:p-12">
            {/* Section: Data Pribadi */}
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full"></div>
                <h3 className="text-xl font-bold text-gray-800">Data Pribadi</h3>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl mb-6">
                <FormField
                  label="Nama Lengkap"
                  name="nama_lengkap"
                  placeholder="Masukkan nama lengkap Anda"
                  required
                  helpText="Sesuai dengan identitas resmi"
                  isFocused={focusedField === "nama_lengkap"}
                  onFocus={() => handleFocus("nama_lengkap")}
                  onBlur={handleBlur}
                  value={formData.nama_lengkap}
                  onChange={handleChange}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    label="NIK"
                    name="nik"
                    placeholder="Contoh: 3507151234567890"
                    required
                    helpText="Nomor Identitas Kependudukan (16 digit)"
                    isFocused={focusedField === "nik"}
                    onFocus={() => handleFocus("nik")}
                    onBlur={handleBlur}
                    value={formData.nik}
                    onChange={handleChange}
                  />

                  <FormField
                    label="Nomor HP"
                    name="nomor_hp"
                    type="tel"
                    placeholder="Contoh: 081234567890"
                    helpText="Gunakan format dengan 0 di awal"
                    isFocused={focusedField === "nomor_hp"}
                    onFocus={() => handleFocus("nomor_hp")}
                    onBlur={handleBlur}
                    value={formData.nomor_hp}
                    onChange={handleChange}
                  />
                </div>

                <FormField
                  label="Email"
                  name="email"
                  type="email"
                  placeholder="Contoh: nama@email.com"
                  helpText="Email akan digunakan untuk komunikasi resmi"
                  isFocused={focusedField === "email"}
                  onFocus={() => handleFocus("email")}
                  onBlur={handleBlur}
                  value={formData.email}
                  onChange={handleChange}
                />

                <FormField
                  label="Alamat"
                  name="alamat"
                  placeholder="Masukkan alamat lengkap Anda"
                  rows={3}
                  helpText="Sertakan jalan, nomor rumah, dan kelurahan"
                  isFocused={focusedField === "alamat"}
                  onFocus={() => handleFocus("alamat")}
                  onBlur={handleBlur}
                  value={formData.alamat}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Section: Pilih Layanan */}
            <div className="mb-10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-1 h-8 bg-gradient-to-b from-purple-500 to-pink-600 rounded-full"></div>
                <h3 className="text-xl font-bold text-gray-800">Pilih Layanan</h3>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-xl">
                <label className="block mb-3 font-semibold text-gray-700 flex items-center gap-2">
                  <span>OPD Tujuan</span>
                  <span className="text-red-500">*</span>
                </label>
                <select
                  name="id_opd"
                  value={formData.id_opd}
                  onChange={handleChange}
                  onFocus={() => handleFocus("id_opd")}
                  onBlur={handleBlur}
                  required
                  className={`w-full px-4 py-3 rounded-lg border-2 transition-all duration-300 focus:outline-none appearance-none bg-white ${
                    focusedField === "id_opd"
                      ? "border-purple-500 bg-purple-50"
                      : "border-gray-300"
                  }`}
                >
                  <option value="">-- Pilih OPD Tujuan --</option>
                  {opdList.map((opd) => (
                    <option key={opd.id_opd} value={opd.id_opd}>
                      {opd.nama_opd}
                    </option>
                  ))}
                </select>
                <p className="text-gray-500 text-sm mt-2">
                  Pilih dinas/badan yang sesuai dengan jenis layanan yang Anda
                  butuhkan
                </p>
              </div>
            </div>

            {/* Info Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold text-blue-600">💡 Tips:</span>{" "}
                  Pastikan semua data sudah benar sebelum mengirim
                </p>
              </div>
              <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold text-green-600">✓ Keamanan:</span>{" "}
                  Data Anda terlindungi dan terenkripsi
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 rounded-lg font-bold text-white text-lg transition-all duration-300 transform ${
                isSubmitting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg hover:shadow-xl hover:scale-105 active:scale-95"
              }`}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Mengirim Pengajuan...
                </span>
              ) : (
                "Kirim Pengajuan"
              )}
            </button>

            {/* Status Message */}
            {submitStatus === "success" && (
              <div className="mt-4 p-4 bg-green-50 border border-green-300 rounded-lg text-green-700 text-center font-semibold">
                ✅ Pengajuan berhasil dikirim! Tim kami akan segera memproses.
              </div>
            )}
            {submitStatus === "error" && (
              <div className="mt-4 p-4 bg-red-50 border border-red-300 rounded-lg text-red-700 text-center font-semibold">
                ❌ Gagal mengirim pengajuan, silakan coba lagi.
              </div>
            )}
          </form>
        </div>

        {/* Bottom Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-12">
          <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-blue-500 hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-3">📞</div>
            <h4 className="font-bold text-gray-800 mb-2">Butuh Bantuan?</h4>
            <p className="text-gray-600 text-sm">
              Hubungi customer service kami di nomor (0274) 123-4567
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-purple-500 hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-3">⏱️</div>
            <h4 className="font-bold text-gray-800 mb-2">Waktu Respons</h4>
            <p className="text-gray-600 text-sm">
              Pengajuan Anda akan direspons dalam 1-2 hari kerja
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-pink-500 hover:shadow-lg transition-shadow">
            <div className="text-3xl mb-3">📧</div>
            <h4 className="font-bold text-gray-800 mb-2">Notifikasi</h4>
            <p className="text-gray-600 text-sm">
              Kami akan mengirimkan update melalui email Anda
            </p>
          </div>
        </div>

        {/* Footer Message */}
        <div className="mt-12 text-center">
          <p className="text-gray-600">
            Dengan mengirimkan formulir ini, Anda setuju dengan{" "}
            <span className="text-blue-600 font-semibold cursor-pointer hover:underline">
              Kebijakan Privasi
            </span>{" "}
            kami
          </p>
        </div>
      </div>
    </div>
  );
};