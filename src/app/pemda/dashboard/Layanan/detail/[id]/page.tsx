"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  CardHeader,
  CardTitle,
  CardContent,
} from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  ChevronDown,
  Clock,
  FileText,
  ShieldCheck,
  Users,
  BarChart2,
  House,
} from "lucide-react";
import api from "@/lib/axios";
import { JenisPelayanan, StatusValidasi } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
import Image from "next/image";
import ModalValidasi from "@/components/modal/ModalValidasi"
import { AlertNotification } from "@/app/ui/Alert"

interface ApiErrorResponse {
  error?: string;
  message?: string;
}

interface AxiosErrorType {
  response?: {
    data?: ApiErrorResponse;
  };
  message?: string;
}

function isAxiosError(error: unknown): error is AxiosErrorType {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  );
}

function isErrorWithMessage(error: unknown): error is { message: string } {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const errorObj = error as Record<string, unknown>;
  return typeof errorObj.message === 'string';
}

// === DETAIL ITEM ===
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

const AccordionSection = ({
  title,
  icon,
  children,
  defaultOpen = false,
  onOpen, // Prop baru
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
  onOpen?: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const handleToggle = () => {
    if (!isOpen && onOpen) {
      onOpen();
    }
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative w-full my-4 rounded-2xl overflow-hidden shadow-xl border border-gray-200 bg-gradient-to-b from-[#004e5d] to-[#6dc7d1]">
      <CardHeader
        onClick={handleToggle}
        className="flex flex-row justify-between items-center cursor-pointer px-10 py-5 bg-gradient-to-l from-[#E2F3F4] to-[#6DC7D1]"
      >
        <div className="flex items-center gap-3 text-[#004e5d] font-semibold">
          {icon}
          <CardTitle className="text-lg tracking-wide">{title}</CardTitle>
        </div>
        <ChevronDown
          className={`w-6 h-6 text-[#004e5d] transition-transform duration-300 ${isOpen ? "rotate-180" : ""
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

export default function DetailLayananPage() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState<JenisPelayanan | null>(null);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<StatusValidasi | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [readSections, setReadSections] = useState({
    dasar: true,
    fasilitas: false,
    jaminan: false,
    sistem: false,
  });

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
  const { setShouldRefetchLayanan, setShouldRefetchDashboard } = useLayananStore();

  useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), 600);
    const fetchData = async () => {
      try {
        const res = await fetch(`${apiUrl}/standar-pelayanan/${id}`, {
          credentials: "include",
        });
        const json = await res.json();
        setData(json.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
    return () => clearTimeout(timer);
  }, [id, apiUrl]);

  const handleNavigateToLayanan = () => {
    router.push("/pemda/dashboard/Layanan");
  };
  const markAsRead = (section: keyof typeof readSections) => {
    setReadSections((prev) => ({ ...prev, [section]: true }));
  };
  const handleActionClick = (status: StatusValidasi) => {
    const allRead = Object.values(readSections).every((value) => value === true);

    if (!allRead) {
      AlertNotification(
        "Peringatan",
        "Mohon buka dan baca seluruh bagian (Fasilitas, Jaminan, Sistem Mekanisme) terlebih dahulu sebelum melakukan validasi.",
        "warning",
        3000,
        false
      );
      return;
    }

    openModal(status);
  };

  const getStatusColor = (status: StatusValidasi | string) => {
    switch (status) {
      case "Disetujui":
        return "bg-gradient-to-r from-[#1f4037] to-[#61E786] text-white border-none";
      case "Ditolak":
        return "bg-gradient-to-r from-[#dd1818] to-[#333333] text-white border-none";
      default:
        return "bg-gradient-to-r from-[#fdbb2b] to-[#22c1c3] text-white border-none";
    }
  };

  const openModal = (status: StatusValidasi) => {
    setSelectedStatus(status);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedStatus(null);
  };

  const handleValidasi = async (keterangan: string) => {
    if (!selectedStatus) return;

    setIsSubmitting(true);

    try {
      await api.post(`/standar-pelayanan/${id}/validate`, {
        status_validasi: selectedStatus,
        keterangan_validasi: keterangan,
      });

      setShouldRefetchLayanan(true);
      setShouldRefetchDashboard(true);

      AlertNotification(
        "Berhasil!",
        `Layanan berhasil ${selectedStatus.toLowerCase()}!`,
        "success",
        1500,
        false
      );

      setTimeout(() => {
        router.push("/pemda/dashboard/Layanan");
      }, 1600);

    } catch (error: unknown) {
      console.error("Validation error:", error);
      let errorMessage = "Terjadi kesalahan pada server.";

      if (isAxiosError(error)) {
        errorMessage = error.response?.data?.error ||
          error.response?.data?.message ||
          error.message ||
          errorMessage;
      } else if (isErrorWithMessage(error)) {
        errorMessage = error.message;
      } else if (typeof error === 'string') {
        errorMessage = error;
      }

      AlertNotification(
        "Gagal!",
        `Gagal memvalidasi layanan: ${errorMessage}`,
        "error",
        3000,
        true
      );
    } finally {
      setIsSubmitting(false);
      closeModal();
    }
  };


  if (!data || !minTimeElapsed)
    return (
      <div className="flex flex-col items-center justify-center h-screen text-white space-y-4">
        <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-blue-400 text-lg font-medium">Memuat data...</p>
      </div>
    );

  const renderFile = () => {
    if (!data.sistem_mekanisme_prosedur_path)
      return (
        <div className="w-full flex items-center justify-center h-[200px]">
          <p className="italic text-gray-500 text-center text-lg ">
            Tidak ada file diunggah.
          </p>
        </div>
      );

    let rawPath = data.sistem_mekanisme_prosedur_path;
    rawPath = rawPath.replace(/\\/g, "/");
    const cleanPath = rawPath.startsWith("uploads/")
      ? rawPath.replace("uploads/", "")
      : rawPath;
    const backendBaseUrl = "http://localhost:8080";
    const fileUrl = `${backendBaseUrl}/uploads/${cleanPath}`;

    const fileName = cleanPath.split("/").pop() || "";
    const isImage = /\.(jpe?g|png|gif|webp|svg)$/i.test(fileName);
    const isPdf = fileName.toLowerCase().endsWith(".pdf");

    if (isImage)
      return (
        <div className="flex justify-center items-center w-full">
          <Image
            src={fileUrl}
            alt={fileName}
            width={1200}
            height={800}
            unoptimized
            className="w-screen h-auto max-h-screen object-contain rounded-2xl shadow-2xl border border-gray-200"
          />
        </div>
      );

    if (isPdf)
      return (
        <div className="flex justify-center items-center w-full">
          <object
            data={fileUrl}
            type="application/pdf"
            className="w-[90vw] h-[90vh] border rounded-xl shadow-xl"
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
      <div className="flex justify-center items-center w-full">
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-3 px-8 py-5 text-xl text-white font-semibold bg-gradient-to-r from-[#007991] to-[#56CCF2] rounded-2xl shadow-xl hover:scale-105 transition-transform duration-300"
        >
          Unduh File {fileName}
        </a>
      </div>
    );
  };

  return (
    <div className="p-2 min-h-screen w-full">
      {/* Breadcrumb Navigation */}
      <div className="mb-8 mt-2 px-1">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/pemda/dashboard"
                className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-5 h-5" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <Button
                onClick={handleNavigateToLayanan}
                className="flex items-center gap-2 font-normal text-lg text-gray-500 hover:text-black transition-colors duration-200"
              >
                Layanan
              </Button>
            </BreadcrumbItem>
            <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
            <BreadcrumbItem>
              <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                Detail Standar Pelayanan
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      <motion.div
        className="p-4 lg:p-10 w-full mx-auto space-y-8 bg-white rounded-3xl shadow-sm border border-gray-100"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", duration: 0.6 }}
      >
        {/* Header */}
        <div className="text-center space-y-3 pb-6 border-b border-gray-100">
          <h1 className="text-3xl md:text-4xl font-bold text-[#004e5d] leading-tight capitalize">
            {data.nama_standar}
          </h1>
          <p className="text-lg text-gray-500">
            Detail Validasi Layanan Organisasi Perangkat Daerah
          </p>
        </div>

        {/* Grid Info: Status & Keterangan */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-4">
            <div
              className={`p-6 rounded-2xl flex flex-col items-center justify-center gap-3 text-center shadow-lg ${getStatusColor(
                data.status_validasi
              )}`}
            >
              {data.status_validasi === "Disetujui" ? (
                <CheckCircle className="w-10 h-10" />
              ) : data.status_validasi === "Ditolak" ? (
                <XCircle className="w-10 h-10" />
              ) : (
                <Clock className="w-10 h-10" />
              )}
              <div>
                <p className="text-xs uppercase tracking-widest opacity-90 mb-1">
                  Status Validasi
                </p>
                <h3 className="font-bold text-xl">
                  {data.status_validasi || "Menunggu Validasi"}
                </h3>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
              <div className="flex justify-between items-center border-b border-gray-200 pb-2">
                <span className="text-sm text-gray-500">Tanggal Dibuat</span>
                <span className="font-medium text-gray-800">
                  {data.created_at ? new Date(data.created_at).toLocaleDateString("id-ID") : "-"}
                </span>
              </div>
              {data.tanggal_validasi && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-500">Tanggal Validasi</span>
                  <span className="font-medium text-gray-800">
                    {new Date(data.tanggal_validasi).toLocaleDateString("id-ID")}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
            <label className="flex items-center gap-2 text-sm font-bold text-gray-600 mb-3 uppercase tracking-wider">
              <FileText className="w-4 h-4" />
              Catatan / Keterangan Validasi
            </label>
            <div className="bg-gray-50 rounded-xl p-5 min-h-[120px] text-gray-700 whitespace-pre-line leading-relaxed">
              {data.keterangan_validasi || (
                <span className="italic text-gray-400">
                  Belum ada catatan validasi.
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Accordion Sections */}
        <div className="space-y-6">
          <AccordionSection
            title="Dasar & Persyaratan"
            icon={<FileText />}
            defaultOpen={true}
            onOpen={() => markAsRead("dasar")}
          >
            <DetailItem number={1} label="Nama Standar" value={data.nama_standar} />
            <DetailItem number={2} label="Dasar Hukum" value={data.dasar_hukum} />
            <DetailItem number={3} label="Persyaratan" value={data.persyaratan} />
            <DetailItem number={4} label="Produk Pelayanan" value={data.produk_pelayanan} />
            <DetailItem number={5} label="Waktu Pelayanan" value={data.waktu_pelayanan} />
            <DetailItem
              number={6}
              label="Biaya / Tarif"
              value={(() => {
                const tarif = data.biaya_tarif;
                if (!tarif || tarif === "0" || tarif.trim() === "") {
                  return "Gratis";
                }
                const num = Number(tarif);
                if (!isNaN(num)) {
                  return `Rp ${new Intl.NumberFormat("id-ID").format(num)}`;
                }
                return tarif;
              })()}
            />
          </AccordionSection>

          <AccordionSection
            title="Fasilitas & Pelaksana"
            icon={<Users />}
            onOpen={() => markAsRead("fasilitas")}
          >
            <DetailItem number={7} label="Fasilitas" value={data.fasilitas} />
            <DetailItem number={8} label="Kompetensi Pelaksana" value={data.kompetensi_pelaksana} />
            <DetailItem number={9} label="Pengawasan Internal" value={data.pengawasan_internal} />
            <DetailItem number={10} label="Jumlah Pelaksana" value={`${data.jumlah_pelaksana} Orang`} />
          </AccordionSection>

          <AccordionSection
            title="Jaminan & Evaluasi"
            icon={<ShieldCheck />}
            onOpen={() => markAsRead("jaminan")}
          >
            <DetailItem number={11} label="Jaminan Pelayanan" value={data.jaminan_pelayanan} />
            <DetailItem number={12} label="Saran & Masukan" value={data.saran_dan_masukan} />
            <DetailItem number={13} label="Jaminan Keamanan" value={data.jaminan_keamanan} />
            <DetailItem number={14} label="Evaluasi Kinerja" value={data.evaluasi_kinerja} />
          </AccordionSection>

          <AccordionSection
            title="Sistem, Mekanisme & Prosedur"
            icon={<BarChart2 />}
            onOpen={() => markAsRead("sistem")}
          >
            <div className="col-span-1 md:col-span-2 w-full flex flex-col items-center gap-6">
              <h3 className="font-semibold text-lg text-gray-700 text-center">File Mekanisme / Alur</h3>
              {typeof renderFile === 'function' ? renderFile() : null}
            </div>
          </AccordionSection>
        </div>

        {/* Footer: Action Buttons */}
        <div className="flex flex-wrap justify-end gap-3 pt-8 border-t border-gray-100">
          <Button
            onClick={() => handleActionClick("Ditolak")}
            className={`bg-gradient-to-r from-red-500 to-red-700 text-white px-6 py-3 rounded-xl shadow-lg transition-all duration-300 flex items-center gap-2 font-semibold h-12 
            ${!Object.values(readSections).every(Boolean) ? 'opacity-70 hover:opacity-100' : 'hover:from-red-600 hover:to-red-800 hover:shadow-xl'}`}
          >
            <XCircle className="w-5 h-5" /> Tolak
          </Button>

          <Button
            onClick={() => handleActionClick("Disetujui")}
            className={`bg-gradient-to-r from-green-500 to-green-700 text-white px-6 py-3 rounded-xl shadow-lg transition-all duration-300 flex items-center gap-2 font-semibold h-12 
            ${!Object.values(readSections).every(Boolean) ? 'opacity-70 hover:opacity-100' : 'hover:from-green-600 hover:to-green-800 hover:shadow-xl'}`}
          >
            <CheckCircle className="w-5 h-5" /> Terima
          </Button>

          <Button
            onClick={() => router.back()}
            className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-3 rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-800 hover:shadow-xl transition-all duration-300 flex items-center gap-2 font-semibold h-12"
          >
            <ArrowLeft className="w-5 h-5" /> Kembali
          </Button>
        </div>

      </motion.div>

      <ModalValidasi
        isOpen={isModalOpen}
        onClose={closeModal}
        status={selectedStatus!}
        onSubmit={handleValidasi}
        isLoading={isSubmitting}
      />
    </div>
  );
}