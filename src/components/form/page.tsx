// "use client";

// import React, { useState, useEffect } from "react"; // <--- Import digabung
// import { toast, Toaster } from "react-hot-toast";
// import LayoutEffect from "@/app/LayoutEffect";
// import axios from "axios"; // <--- Import digabung

// // [BARU] Tipe data untuk OPD, biar lebih rapi
// interface OPD {
//   id_opd: number;
//   nama_opd: string;
// }

// const FormPengajuan = () => {
//   const [formData, setFormData] = useState({
//     nama: "",
//     email: "",
//     telepon: "",
//     nik: "",
//     jenisLayanan: "",
//     opdTujuan: "",
//     judul: "", // <--- [WAJIB] Ditambahkan untuk backend
//     keperluan: "",
//     alamat: "",
//     catatan: "", // (Catatan: field ini tidak dipakai di backend 'CreateFormPemohon')
//     lampiran: null as File | null,
//   });
  
//   const [opdList, setOpdList] = useState<OPD[]>([]); // <--- Pakai tipe OPD
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   // =======================================================
//   // === FETCH DATA OPD (DIPINDAH KE SINI) ===
//   // =======================================================
//   useEffect(() => {
//     const fetchOPD = async () => {
//       try {
//         const resp = await axios.get("http://localhost:8080/api/opd");
//         if (resp.data && Array.isArray(resp.data)) {
//           setOpdList(resp.data);
//         }
//       } catch (error) {
//         console.error("Gagal fetch OPD:", error);
//         toast.error("Gagal memuat daftar OPD.");
//       }
//     };
//     fetchOPD();
//   }, []); // [] = Hanya jalan sekali saat halaman dimuat

//   // =======================================================
//   // === HANDLER UNTUK FORM ===
//   // =======================================================
//   const handleChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
//   ) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
//     setFormData({ ...formData, lampiran: e.target.files ? e.target.files[0] : null });
//   };

//   const handleReset = () => {
//     setFormData({
//       nama: "",
//       email: "",
//       telepon: "",
//       nik: "",
//       jenisLayanan: "",
//       opdTujuan: "",
//       judul: "", // <--- [WAJIB] Ditambahkan
//       keperluan: "",
//       alamat: "",
//       catatan: "",
//       lampiran: null,
//     });
//     // Reset file input secara manual (jika perlu)
//     const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
//     if (fileInput) fileInput.value = "";
//   };
  
//   // =======================================================
//   // === HANDLESUBMIT (HANYA SATU, YANG SUDAH DIPERBAIKI) ===
//   // =======================================================
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setIsSubmitting(true);
//     toast.loading("Mengirim pengajuan...");

//     // 1. Siapkan FormData
//     const submissionData = new FormData();
    
//     // 2. Masukkan semua data form
//     // PENTING: Key disesuaikan dengan 'cruds.go' (CreateFormPemohon)
//     submissionData.append("nama_lengkap", formData.nama);
//     submissionData.append("email", formData.email);
//     submissionData.append("nomor_hp", formData.telepon);
//     submissionData.append("nik", formData.nik);
//     submissionData.append("jenis_layanan", formData.jenisLayanan); // Backend abang terima 'izin', 'pengaduan', dll?
//     submissionData.append("id_opd", formData.opdTujuan); // Ini kirim ID (angka)
//     submissionData.append("judul", formData.judul); // <--- [WAJIB] Ditambahkan
//     submissionData.append("deskripsi", formData.keperluan); 
//     submissionData.append("alamat", formData.alamat);
//     // 'catatan' tidak ada di backend 'CreateFormPemohon'

//     // 3. Masukkan file
//     if (formData.lampiran) {
//       submissionData.append("dokumen", formData.lampiran); // 'lampiran' jadi 'dokumen'
//     }

//     try {
//       // 4. Kirim ke Backend
//       await axios.post("http://localhost:8080/api/form-pemohon", submissionData, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       toast.dismiss(); // Hapus toast loading
//       toast.success("Pengajuan berhasil dikirim!");
//       handleReset(); // Reset form setelah sukses

//     } catch (error: any) {
//       console.error("Gagal submit:", error);
//       toast.dismiss();
//       toast.error(error.response?.data?.error || "Gagal mengirim data.");
//     } finally {
//       setIsSubmitting(false); // Hidupkan tombol lagi
//     }
//   };

//   return (
//     <LayoutEffect>
//       <section className="max-w-3xl mx-auto my-20 bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
//         <Toaster position="top-center" reverseOrder={false} />
//         <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
//           Lengkapi Formulir Pengajuan
//         </h2>

//         <form onSubmit={handleSubmit} className="space-y-5">
//           {/* ================= JENIS LAYANAN ================= */}
//           <div>
//             <label className="block font-medium text-gray-700 mb-1">
//               Jenis Layanan
//             </label>
//             <select
//               name="jenisLayanan"
//               value={formData.jenisLayanan}
//               onChange={handleChange}
//               className="w-full border rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
//               required
//             >
//               <option value="">-- Pilih Jenis Layanan --</option>
//               <option value="1">Permohonan Izin</option>
//               <option value="2">Pengaduan</option>
//               <option value="3">Permintaan Informasi</option>
//               <option value="99">Lainnya</option>
//             </select>
//           </div>

//           {/* ================= DATA PRIBADI ================= */}
//           <div>
//             <label className="block font-medium text-gray-700 mb-1">
//               Nama Lengkap
//             </label>
//             <input
//               type="text"
//               name="nama"
//               value={formData.nama}
//               onChange={handleChange}
//               className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
//               placeholder="Masukkan nama lengkap"
//               required
//             />
//           </div>

//           <div>
//             <label className="block font-medium text-gray-700 mb-1">
//               Email
//             </label>
//             <input
//               type="email"
//               name="email"
//               value={formData.email}
//               onChange={handleChange}
//               className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
//               placeholder="Masukkan email aktif"
//               required
//             />
//           </div>

//           <div>
//             <label className="block font-medium text-gray-700 mb-1">
//               Nomor Telepon / WhatsApp
//             </label>
//             <input
//               type="tel"
//               name="telepon"
//               value={formData.telepon}
//               onChange={(e) => {
//                 const onlyNumbers = e.target.value.replace(/\D/g, "");
//                 setFormData({ ...formData, telepon: onlyNumbers });
//               }}
//               placeholder="Masukkan nomor HP aktif (cth: 081234...)"
//               pattern="[0-9]*"
//               className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
//               required
//             />
//           </div>

//           <div>
//             <label className="block font-medium text-gray-700 mb-1">
//               NIK (Nomor Induk Kependudukan)
//             </label>
//             <input
//               type="text"
//               name="nik"
//               value={formData.nik}
//               onChange={handleChange}
//               className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
//               placeholder="Masukkan NIK 16 digit"
//               required
//             />
//           </div>

//           <hr className="my-16 border-gray-200" />

//           {/* ================= INFORMASI PENGAJUAN ================= */}
//           <div>
//             <label className="block font-medium text-gray-700 mb-1">
//               OPD Tujuan
//             </label>
//             <select
//               name="opdTujuan"
//               value={formData.opdTujuan}
//               onChange={handleChange}
//               className="w-full border rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
//               required
//             >
//               <option value="">-- Pilih OPD Tujuan --</option>
//               {/* LOOPING DATA OPD DARI BACKEND */}
//               {opdList.map((opd) => (
//                 <option key={opd.id_opd} value={opd.id_opd}>
//                   {opd.nama_opd}
//                 </option>
//               ))}
//             </select>
//           </div>

//           {/* [FIELD BARU YANG WAJIB] */}
//           <div>
//             <label className="block font-medium text-gray-700 mb-1">
//               Judul Pengajuan
//             </label>
//             <input
//               type="text"
//               name="judul"
//               value={formData.judul}
//               onChange={handleChange}
//               className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
//               placeholder="Cth: Permohonan Data Izin Mendirikan Bangunan"
//               required
//             />
//           </div>

//           <div>
//             <label className="block font-medium text-gray-700 mb-1">
//               Deskripsi / Keperluan Pengajuan
//             </label>
//             <textarea
//               name="keperluan"
//               value={formData.keperluan}
//               onChange={handleChange}
//               className="w-full border rounded-lg px-4 py-2 h-24 focus:ring-2 focus:ring-indigo-500 outline-none"
//               placeholder="Tuliskan detail keperluan Anda"
//               required
//             />
//           </div>

//           {/* ================= INFORMASI TAMBAHAN ================= */}
//           <div>
//             <label className="block font-medium text-gray-700 mb-1">
//               Alamat Lengkap (Opsional)
//             </label>
//             <textarea
//               name="alamat"
//               value={formData.alamat}
//               onChange={handleChange}
//               className="w-full border rounded-lg px-4 py-2 h-20 focus:ring-2 focus:ring-indigo-500 outline-none"
//               placeholder="Masukkan alamat lengkap Anda"
//             />
//           </div>

//           <div>
//             <label className="block font-medium text-gray-700 mb-1">
//               Lampiran Dokumen (PDF/JPG/PNG) (Opsional)
//             </label>
//             <input
//               type="file"
//               name="lampiran"
//               accept=".pdf,.jpg,.jpeg,.png"
//               onChange={handleFileChange}
//               className="w-full border rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
//             />
//           </div>

//           {/* FIELD CATATAN SAYA HAPUS KARENA TIDAK ADA DI BACKEND */}

//           {/* ================= PERSETUJUAN ================= */}
//           <div className="flex items-start">
//             <input type="checkbox" required className="mr-2 mt-1" />
//             <span className="text-sm text-gray-700">
//               Saya menyatakan bahwa data yang saya isi adalah benar dan dapat
//               dipertanggungjawabkan.
//             </span>
//           </div>

//           {/* ================= TOMBOL ================= */}
//           <div className="flex gap-4">
//             <button
//               type="submit"
//               disabled={isSubmitting}
//               className={`flex-1 text-white font-semibold py-2 rounded-lg transition-all duration-200 ${
//                 isSubmitting
//                   ? "bg-indigo-400 cursor-not-allowed"
//                   : "bg-indigo-600 hover:bg-indigo-700"
//               }`}
//             >
//               {isSubmitting ? "Mengirim..." : "Kirim Pengajuan"}
//             </button>{" "}
//             {/* <--- SUDAH DIGANTI DARI </Hapus> */}
//             <button
//               type="button"
//               onClick={handleReset}
//               className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 rounded-lg transition-all duration-200"
//             >
//               Reset Formulir
//             </button>
//           </div>
//         </form>
//       </section>
//     </LayoutEffect>
//   );
// };

// export default FormPengajuan;