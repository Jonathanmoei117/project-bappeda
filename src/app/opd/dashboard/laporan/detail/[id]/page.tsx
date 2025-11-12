"use client";

import React, { useEffect, useState, use } from "react";
import axios from "axios";
import Cookies from "js-cookie"; // <-- 1. Impor Cookies
import Link from "next/link";
import { motion } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowLeft,
  DownloadCloud,
} from "lucide-react";
import { JenisPelayanan } from "@/types/layanan";

// =======================================================
// --- TIPE DATA & INTERFACE ---
// =======================================================
// 2. Tambahkan Tipe UserCookie
interface UserCookie {
  id: number;
  id_opd: number;
}
type LaporanData = JenisPelayanan & {
  validator_nama: string | null;
};

// =======================================================
// --- FUNGSI HELPER (Format Tanggal & Status Badge) ---
// =======================================================
const formatDate = (dateString?: string | null): string => {
  if (!dateString) return "Belum ada";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch (error) {
    console.error("Error formatting date:", dateString, error);
    return "Format tanggal salah";
  }
};

const renderStatusBadge = (status: string) => {
  let color = "",
    icon = null;

  switch (status) {
    case "Diterima":
      color = "bg-emerald-100 text-emerald-800";
      icon = <CheckCircle className="w-4 h-4 mr-1" />;
      break;
    case "Ditolak":
      color = "bg-red-100 text-red-800";
      icon = <AlertCircle className="w-4 h-4 mr-1" />;
      break;
    default:
      color = "bg-amber-100 text-amber-800";
      icon = <Clock className="w-4 h-4 mr-1" />;
      break;
  }

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border border-current ${color}`}
    >
      {icon} {status}
    </span>
  );
};

// =======================================================
// --- KOMPONEN BANTUAN UNTUK DETAIL ITEM ---
// =======================================================
const DetailItem = ({
  label,
  children,
  preLine = false,
}: {
  label: string;
  children: React.ReactNode;
  preLine?: boolean;
}) => (
  <div>
    <h4 className="text-sm font-bold text-black tracking-wider">{label}</h4>
    <div
      className={`mt-1 text-base p-3 border border-gray-800 rounded-md text-gray-800
        ${preLine ? "whitespace-pre-line" : ""}
        ${!children ? "italic text-gray-500" : ""}`}
    >
      {children || "—"}
    </div>
  </div>
);

// =======================================================
// --- KOMPONEN UTAMA ---
// =======================================================
export default function DetailLaporanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [item, setItem] = useState<LaporanData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [apiUrl, setApiUrl] = useState("http://localhost:8080/api");

  useEffect(() => {
    setApiUrl(process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api");
    if (!id) return;

    const fetchData = async () => {
      setIsLoading(true);

      const userInfoCookie = Cookies.get("user_info");
      if (!userInfoCookie) {
        toast.error("Sesi tidak ditemukan...");
        setIsLoading(false);
        return;
      }

      try {
        const parsedData: UserCookie = JSON.parse(userInfoCookie);
        const opdId = parsedData.id_opd;
        if (!opdId) {
          toast.error("ID OPD tidak ditemukan...");
          setIsLoading(false);
          return;
        }

        const response = await axios.get<{ data: JenisPelayanan[] }>(
          `${apiUrl}/standar-pelayanan/opd/${opdId}`,
          { withCredentials: true }
        );

        const allData = Array.isArray(response.data)
          ? response.data
          : (response.data as any)?.data || [];

        const foundItem = allData.find(
          (sp: JenisPelayanan) => sp.id_jenis_pelayanan === parseInt(id, 10)
        );

        if (foundItem) {
          const processedItem: LaporanData = {
            ...foundItem,
            validator_nama: foundItem.validator_pemda?.nama || null,
          };
          setItem(processedItem);
        } else {
          toast.error("Data laporan tidak ditemukan.");
        }
      } catch (error) {
        console.error("Gagal mengambil data:", error);
        toast.error("Gagal mengambil data dari server.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, apiUrl]);

  // =======================================================
  // --- RENDER UI ---
  // =======================================================
  return (
    // [PENJELASAN]: div terluar ini sudah benar.
    // Dia yang mengatur batas "garis hijau" Anda (max-w-7xl).
    <div className="w-full h-full bg-white p-6 border-2 border-black rounded-lg shadow-md font-sans max-w-7xl mx-auto">
      <Toaster position="top-center" />

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <svg
            className="animate-spin h-8 w-8 text-black"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291
              A7.962 7.962 0 014 12H0c0 3.042 
              1.135 5.824 3 7.938l3-2.647z"
            ></path>
          </svg>
        </div>
      ) : !item ? (
        <div className="text-center text-gray-500 h-64 flex items-center justify-center">
          Data detail tidak ditemukan.
        </div>
      ) : (
        // [PERUBAHAN]: Kelas "max-w-4xl" dan "mx-auto" dihapus dari sini
        // agar konten mengisi div terluar (sesuai garis hijau).
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full"
        >
          {/* Header Detail */}
          <div className="p-6 border-b-2 border-black">
            <h3 className="text-2xl font-bold text-black">
              Detail Standar Pelayanan
            </h3>
            <p className="text-lg text-gray-600 mt-1">{item.nama_standar}</p>
          </div>

          {/* =======================================================
          === STRUKTUR GRID PALING RAPI ===
          =======================================================
          */}
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            {/* --- KOLOM KIRI (Data 1-7) --- */}
            <div className="space-y-5">
              <DetailItem label="1. Nama Standar Pelayanan">
                {item.nama_standar}
              </DetailItem>
              <DetailItem label="2. Dasar Hukum" preLine>
                {item.dasar_hukum}
              </DetailItem>
              <DetailItem label="3. Persyaratan" preLine>
                {item.persyaratan}
              </DetailItem>
              <DetailItem label="4. Waktu Pelayanan">
                {item.waktu_pelayanan}
              </DetailItem>
              <DetailItem label="5. Biaya / Tarif">
                {item.biaya_tarif || "Gratis"}
              </DetailItem>
              <DetailItem label="6. Produk Pelayanan">
                {item.produk_pelayanan}
              </DetailItem>
              <DetailItem label="7. Fasilitas" preLine>
                {item.fasilitas}
              </DetailItem>
            </div>

            {/* --- KOLOM KANAN (Data 8-14 SAJA) --- */}
            <div className="space-y-5">
              <DetailItem label="8. Kompetensi Pelaksana" preLine>
                {item.kompetensi_pelaksana}
              </DetailItem>
              <DetailItem label="9. Pengawasan Internal" preLine>
                {item.pengawasan_internal}
              </DetailItem>
              <DetailItem label="10. Jumlah Pelaksana">{`${
                item.jumlah_pelaksana || 0
              } orang`}</DetailItem>
              <DetailItem label="11. Jaminan Pelayanan" preLine>
                {item.jaminan_pelayanan}
              </DetailItem>
              <DetailItem label="12. Saran dan Masukan" preLine>
                {item.saran_dan_masukan}
              </DetailItem>
              <DetailItem label="13. Jaminan Keamanan" preLine>
                {item.jaminan_keamanan}
              </DetailItem>
              <DetailItem label="14. Evaluasi Kinerja" preLine>
                {item.evaluasi_kinerja}
              </DetailItem>

              {/* // Validator & Tanggal dipindah ke bawah file */}
            </div>

            {/* --- BLOK FILE (Nomor 15) - BARIS BARU FULL WIDTH --- */}
            {/* // [PERUBAHAN]: Garis diubah jadi border-t-2 border-black */}
            <div className="md:col-span-2 pt-5 border-t-2 border-black mt-6">
              <div>
                <h4 className="text-sm font-bold text-black tracking-wider mb-1">
                  {" "}
                  {/* // Margin bawah ditambahkan */}
                  15. Sistem, Mekanisme, dan Prosedur (File)
                </h4>
                <div className="text-base rounded-md flex justify-center items-center">
                  {" "}
                  {/* // Hapus mt-1 */}
                  {item.sistem_mekanisme_prosedur_path ? (
                    (() => {
                      // [MODIFIKASI] Logika untuk memprioritaskan PDF
                      const paths = item.sistem_mekanisme_prosedur_path.split(',').map(p => p.trim());
                      const pdfPath = paths.find(p => p.toLowerCase().endsWith('.pdf'));
                      const imagePath = paths.find(p => /\.(jpe?g|png|gif|webp)$/i.test(p));

                      // Prioritaskan PDF, jika tidak ada, gunakan gambar pertama
                      const prioritizedPath = pdfPath || imagePath;

                      if (!prioritizedPath) {
                        return (
                          <div className="p-4 border-2 border-dashed border-gray-400 rounded-md text-center text-gray-600">
                            <p>Format file tidak didukung untuk pratinjau.</p>
                             <a href={`${apiUrl}/uploads/${paths[0].split("/").pop()}`} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline mt-2 inline-block">
                              Unduh file
                            </a>
                          </div>
                        );
                      }

                      const fileName = prioritizedPath.split("/").pop() || "";
                      const fileUrl = `${apiUrl}/uploads/${fileName}`;
                      const isPdf = prioritizedPath.toLowerCase().endsWith('.pdf');
                      const isImage = /\.(jpe?g|png|gif|webp)$/i.test(prioritizedPath);

                      if (isPdf) {
                        return (
                          <object
                            data={fileUrl}
                            type="application/pdf"
                            title={`Dokumen PDF: ${fileName}`}
                            className="w-full max-w-3xl h-[80vh] border-2 border-black rounded-md mx-auto"
                          >
                            <div className="p-4 text-sm text-gray-700 text-center">
                              Browser tidak bisa menampilkan PDF.
                              <a
                                href={fileUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-indigo-600 hover:underline ml-1"
                              >
                                Klik di sini untuk mengunduh file.
                              </a>
                            </div>
                          </object>
                        );
                      } else if (isImage) {
                        return (
                          <img
                            src={fileUrl}
                            alt={`Pratinjau ${fileName}`}
                            className="w-full max-w-3xl h-auto border-2 border-black rounded-md mx-auto"
                          />
                        );
                      }
                    })()
                  ) : (
                    <div className="p-3 border border-gray-300 rounded-md">
                      <span className="italic text-gray-500">⚠️ Tidak ada file yang ditemukan untuk bagian </span>
                    </div>
                  )}
                </div>
              </div>

              {/* // [PERUBAHAN]: Validator & Tanggal dipindah ke sini, di bawah file */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mt-6">
                {" "}
                {/* // Dibuat grid lagi agar rapi */}
                <DetailItem label="Validator">
                  {item.validator_nama || "—"}
                </DetailItem>
                <DetailItem label="Tanggal Pengajuan">
                  {formatDate(item.created_at)}
                </DetailItem>
              </div>
            </div>
            {/* --- AKHIR BLOK FILE --- */}

            {/* Info Validasi tetap di bawah, full width */}
            <div className="md:col-span-2 pt-5 mt-5 border-t-2 border-black">
              <h3 className="text-lg font-semibold text-black mb-4 uppercase">
                Info Validasi
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                <div>
                  {/* // [PERBAIKAN]: Tambahkan font-bold dan text-black */}
                  <h4 className="text-sm font-bold text-black tracking-wider ">
                    Status Validasi
                  </h4>
                  <div className="mt-1">
                    {renderStatusBadge(item.status_validasi)}
                  </div>
                </div>

                {/* // [PERBAIKAN]: Ubah DetailItem jadi manual agar bisa di-style */}
                <div>
                  <h4 className="text-sm font-bold text-black tracking-wider">
                    Tanggal Validasi
                  </h4>
                  <div className="mt-1 text-base p-3 border border-black rounded-md text-gray-800">
                    {" "}
                    {/* // Border diubah */}
                    {formatDate(item.tanggal_validasi)}
                  </div>
                </div>

                {/* // [PERBAIKAN]: Ubah DetailItem jadi manual agar bisa di-style */}
                <div className="md:col-span-2">
                  <h4 className="text-sm font-bold text-black tracking-wider">
                    Catatan dari Pemda
                  </h4>
                  <div
                    className={`mt-1 text-base p-3 border border-black rounded-md text-gray-800 whitespace-pre-line ${
                      !item.keterangan_validasi ? "italic text-gray-500" : ""
                    }`}
                  >
                    {item.keterangan_validasi ? (
                      item.keterangan_validasi
                    ) : (
                      <span>Tidak ada catatan.</span> // italic sudah di div atas
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
            {/* Tombol Kembali */}
            <div className="flex justify-end pt-5 mt-5 border-t-2 border-black">
              <Link
                href="/opd/dashboard/laporan"
                className="flex items-center gap-2 px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-all border-b-4 border-gray-900 active:scale-95"
              >
                <ArrowLeft className="w-4 h-4" />
                Kembali
              </Link>
            </div>
          {/* =======================================================
          === AKHIR STRUKTUR GRID PALING RAPI ===
          =======================================================
          */}

        </motion.div>
      )}
    </div>
  );
}