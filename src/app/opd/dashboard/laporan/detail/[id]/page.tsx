"use client";

import React, { useEffect, useState, use } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import toast, { Toaster } from "react-hot-toast";
import {
  AlertCircle,
  CheckCircle,
  Clock,
  ArrowLeft,
  ChevronDown,
  FileText,
  Users,
  ShieldCheck,
  BarChart2,
  House,
  XCircle,
  Download,
} from "lucide-react";
import { JenisPelayanan, StatusValidasi } from "@/types/layanan";
import { CardHeader, CardTitle, CardContent } from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/app/ui/breadcrumb";

// =======================================================
// --- TIPE DATA ---
// =======================================================
interface UserCookie {
  id: number;
  id_opd: number;
}
type LaporanData = JenisPelayanan & {
  validator_nama: string | null;
};

// =======================================================
// --- KOMPONEN UI BANTUAN (Accordion & DetailItem) ---
// =======================================================

// 1. Detail Item (Format Tampilan Data)
const DetailItem = ({
  number,
  label,
  value,
}: {
  number: number;
  label: string;
  value: string | number | undefined | null;
}) => (
  <div className="border border-gray-200 rounded-lg bg-gray-50 p-4">
    <label className="block text-sm font-medium text-gray-500 mb-1">
      {number}. {label}
    </label>
    <div className="text-gray-800 text-base whitespace-pre-wrap break-words mt-2">
      {value === null || value === undefined || String(value).trim() === "" ? (
        <span className="italic text-gray-400">Tidak ada</span>
      ) : (
        value
      )}
    </div>
  </div>
);

// 2. Accordion Section (Dropdown Animasi)
const AccordionSection = ({
  title,
  icon,
  children,
  defaultOpen = false,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="relative w-full my-4 rounded-2xl overflow-hidden shadow-xl border border-gray-200 bg-gradient-to-b from-[#004e5d] to-[#6dc7d1]">
      <CardHeader
        onClick={() => setIsOpen(!isOpen)}
        className="flex flex-row justify-between items-center cursor-pointer px-10 py-5 bg-gradient-to-l from-[#E2F3F4] to-[#6DC7D1]"
      >
        <div className="flex items-center gap-3 text-[#004e5d] font-semibold">
          {icon}
          <CardTitle className="text-lg tracking-wide">{title}</CardTitle>
        </div>
        <ChevronDown
          className={`w-6 h-6 text-[#004e5d] transition-transform duration-300 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </CardHeader>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
          >
            <CardContent className="p-8 grid grid-cols-1 md:grid-cols-2 gap-5 bg-white">
              {children}
            </CardContent>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// =======================================================
// --- FUNGSI HELPER ---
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
    return "Format tanggal salah";
  }
};

const getStatusColor = (status: StatusValidasi | string) => {
  switch (status) {
    case "Disetujui":
    case "Diterima":
      return "bg-gradient-to-r from-[#1f4037] to-[#61E786] text-white border-none";
    case "Ditolak":
      return "bg-gradient-to-r from-[#dd1818] to-[#333333] text-white border-none";
    default:
      return "bg-gradient-to-r from-[#fdbb2b] to-[#22c1c3] text-white border-none";
  }
};

// =======================================================
// --- MAIN PAGE COMPONENT ---
// =======================================================
export default function DetailLaporanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [item, setItem] = useState<LaporanData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  // Tambahkan state delay agar loading tidak 'kedip' terlalu cepat
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), 600);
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
    return () => clearTimeout(timer);
  }, [id, apiUrl]);

  // --- RENDER FILE LOGIC (Diadaptasi untuk Accordion) ---
  const renderFileContent = () => {
    if (!item?.sistem_mekanisme_prosedur_path)
      return (
        <p className="italic text-gray-500 text-center text-lg mt-4 col-span-2">
          Tidak ada file diunggah.
        </p>
      );

    // Logic split path jika ada multiple file (seperti di kode lama)
    const paths = item.sistem_mekanisme_prosedur_path
      .split(",")
      .map((p) => p.trim());
    const prioritizedPath =
      paths.find((p) => p.toLowerCase().endsWith(".pdf")) ||
      paths.find((p) => /\.(jpe?g|png|gif|webp)$/i.test(p)) ||
      paths[0];

    const fileName = prioritizedPath.split("/").pop() || "";
    const fileUrl = `${apiUrl}/uploads/${fileName}`;
    const isPdf = prioritizedPath.toLowerCase().endsWith(".pdf");
    const isImage = /\.(jpe?g|png|gif|webp)$/i.test(prioritizedPath);

    if (isImage)
      return (
        <div className="flex justify-center items-center w-full col-span-2">
          <img
            src={fileUrl}
            alt={fileName}
            className="w-full h-auto max-h-[80vh] object-contain rounded-2xl shadow-2xl border border-gray-200"
          />
        </div>
      );

    if (isPdf)
      return (
        <div className="flex justify-center items-center w-full col-span-2">
          <object
            data={fileUrl}
            type="application/pdf"
            className="w-full h-[80vh] rounded-2xl shadow-2xl border border-gray-200"
          >
            <p className="p-4 text-lg text-gray-700 text-center">
              Browser tidak bisa menampilkan PDF.{" "}
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#007991] font-semibold hover:underline"
              >
                Klik untuk unduh file.
              </a>
            </p>
          </object>
        </div>
      );

    return (
      <div className="flex justify-center items-center w-full col-span-2">
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-3 px-8 py-5 text-xl text-white font-semibold bg-gradient-to-r from-[#007991] to-[#56CCF2] rounded-2xl shadow-xl hover:scale-105 transition-transform duration-300"
        >
          <Download className="w-6 h-6" />
          Unduh File {fileName}
        </a>
      </div>
    );
  };

  // =======================================================
  // --- RENDER UI ---
  // =======================================================

  if (isLoading || !minTimeElapsed || !item) {
    return (
      <div className="flex flex-col items-center justify-center h-screen text-gray-600 space-y-4 bg-gray-50">
        <div className="w-16 h-16 border-4 border-[#004e5d] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[#004e5d] text-lg font-medium">
          {isLoading ? "Memuat data..." : "Data tidak ditemukan"}
        </p>
      </div>
    );
  }

  return (
    <div className="p-2 min-h-screen">
      <Toaster position="top-center" />

      {/* Breadcrumb */}
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/opd/dashboard"
                className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-6 h-6" />
                Dashboard
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <Link
                href="/opd/dashboard/laporan"
                className="flex items-center gap-2 font-normal text-lg text-gray-500 hover:text-black transition-colors duration-200"
              >
                Laporan
              </Link>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-medium">
                Detail Layanan
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* Main Content */}
      <motion.div
        className="p-4 lg:p-10 max-w-full mx-auto space-y-8 bg-white rounded-3xl shadow-sm border border-gray-100"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.6 }}
      >
        {/* Judul Tengah */}
        <div className="text-center space-y-3 pb-6 border-b border-gray-100">
          <h1 className="text-3xl md:text-4xl font-bold text-[#004e5d] leading-tight">
            {item.nama_standar}
          </h1>
          <p className="text-base text-gray-500">Detail Laporan Pelayanan</p>
        </div>

        {/* Status Validasi & Keterangan */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Kolom Status */}
          <div className="lg:col-span-1 space-y-4">
            <div
              className={`p-6 rounded-2xl flex flex-col items-center justify-center gap-3 text-center shadow-lg ${getStatusColor(
                item.status_validasi
              )}`}
            >
              {item.status_validasi === "Disetujui" ||
              item.status_validasi === "Diterima" ? (
                <CheckCircle className="w-10 h-10" />
              ) : item.status_validasi === "Ditolak" ? (
                <XCircle className="w-10 h-10" />
              ) : (
                <Clock className="w-10 h-10" />
              )}
              <div>
                <p className="text-xs uppercase tracking-widest opacity-90 mb-1">
                  Status Validasi
                </p>
                <h3 className="font-bold text-xl">
                  {item.status_validasi || "Menunggu Validasi"}
                </h3>
              </div>
            </div>

            {/* Info Tambahan (Validator & Tanggal) */}
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
              <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                <span className="text-sm text-gray-500">Validator</span>
                <span className="font-medium text-gray-800">
                  {item.validator_nama || "-"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">Tanggal Validasi</span>
                <span className="font-medium text-gray-800">
                  {formatDate(item.tanggal_validasi)}
                </span>
              </div>
            </div>
          </div>

          {/* Kolom Keterangan */}
          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-600 mb-3 uppercase tracking-wider">
              <FileText className="w-4 h-4" />
              Catatan / Keterangan Pemda
            </label>
            <div className="bg-gray-50 rounded-xl p-5 min-h-[120px] text-gray-700 whitespace-pre-line leading-relaxed">
              {item.keterangan_validasi || (
                <span className="italic text-gray-400">
                  Tidak ada catatan dari validator.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Accordion Sections */}
        <div className="space-y-6">
          <AccordionSection
            title="Dasar & Proses Layanan"
            icon={<FileText />}
            defaultOpen
          >
            <DetailItem
              number={1}
              label="Nama Standar"
              value={item.nama_standar}
            />
            <DetailItem
              number={2}
              label="Dasar Hukum"
              value={item.dasar_hukum}
            />
            <DetailItem
              number={3}
              label="Persyaratan"
              value={item.persyaratan}
            />
            <DetailItem
              number={4}
              label="Produk Pelayanan"
              value={item.produk_pelayanan}
            />
            <DetailItem
              number={5}
              label="Waktu Pelayanan"
              value={item.waktu_pelayanan}
            />
            <DetailItem
              number={6}
              label="Biaya / Tarif"
              value={
                item.biaya_tarif && item.biaya_tarif !== "Gratis"
                  ? `Rp ${Number(
                      item.biaya_tarif.replace(/[^0-9]/g, "")
                    ).toLocaleString("id-ID")}`
                  : item.biaya_tarif || "Gratis"
              }
            />
          </AccordionSection>

          <AccordionSection title="Fasilitas & Pelaksana" icon={<Users />}>
            <DetailItem
              number={7}
              label="Jumlah Pelaksana"
              value={item.jumlah_pelaksana ? `${item.jumlah_pelaksana} orang` : "tidak ada petugas pelaksana"}
            />
            <DetailItem
              number={8}
              label="Kompetensi Pelaksana"
              value={item.kompetensi_pelaksana}
            />
            <DetailItem
              number={9}
              label="Fasilitas (Sarana/Prasarana)"
              value={item.fasilitas}
            />
          </AccordionSection>

          <AccordionSection title="Jaminan & Evaluasi" icon={<ShieldCheck />}>
            <DetailItem
              number={10}
              label="Jaminan Pelayanan"
              value={item.jaminan_pelayanan}
            />
            <DetailItem
              number={11}
              label="Jaminan Keamanan"
              value={item.jaminan_keamanan}
            />
            <DetailItem
              number={12}
              label="Pengawasan Internal"
              value={item.pengawasan_internal}
            />
            <DetailItem
              number={13}
              label="Evaluasi Kinerja"
              value={item.evaluasi_kinerja}
            />
            <DetailItem
              number={14}
              label="Saran dan Masukan"
              value={item.saran_dan_masukan}
            />
          </AccordionSection>

          <AccordionSection
            title="Sistem, Mekanisme, dan Prosedur"
            icon={<BarChart2 />}
          >
            <div className="col-span-1 md:col-span-2 w-full flex flex-col items-center gap-6">
              <h3 className="font-semibold text-lg text-gray-700 text-center">
                15. File Mekanisme
              </h3>
              {renderFileContent()}
            </div>
          </AccordionSection>
        </div>

        {/* Tombol kembali */}
        <div className="flex justify-end pt-6 border-t border-gray-100">
          <Button
            onClick={() => router.back()}
            className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-3 rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-800 hover:shadow-xl transition-all duration-300 flex items-center gap-2 font-semibold"
          >
            <ArrowLeft className="w-5 h-5" /> Kembali
          </Button>
        </div>
      </motion.div>
    </div>
  );
}