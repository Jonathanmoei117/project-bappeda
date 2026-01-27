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
    Users,
    House,
    FolderOpen,
    Building,
} from "lucide-react";
import api from "@/lib/axios";
import { FormPengajuan, StatusValidasi, OPD } from "@/types/layanan";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";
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
    onOpen,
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
    const [data, setData] = useState<FormPengajuan | null>(null);
    const [opdInfo, setOpdInfo] = useState<OPD | null>(null);
    const [minTimeElapsed, setMinTimeElapsed] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState<StatusValidasi | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [readSections, setReadSections] = useState({
        identitas: true,
        detail: false,
        dokumen: false,
    });

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

    // Fetch data pengajuan
    useEffect(() => {
    const timer = setTimeout(() => setMinTimeElapsed(true), 600);
    
    // Pindahkan fetchOpdInfo ke dalam useEffect
    const fetchOpdInfo = async (opdId: number) => {
        try {
            const res = await fetch(`${apiUrl}/opd/${opdId}`, {
                credentials: "include",
            });
            if (res.ok) {
                const json = await res.json();
                setOpdInfo(json);
            }
        } catch (err) {
            console.error("Gagal fetch info OPD:", err);
        }
    };

    const fetchData = async () => {
        try {
            const res = await fetch(`${apiUrl}/pengajuan/${id}`, {
                credentials: "include",
            });
            const json = await res.json();
            setData(json.data);

            // Jika ada data, fetch info OPD pengirim
            if (json.data && json.data.id_opd) {
                fetchOpdInfo(json.data.id_opd);
            }
        } catch (err) {
            console.error(err);
        }
    };
    
    fetchData();
    return () => clearTimeout(timer);
}, [id, apiUrl]); // fetchOpdInfo tidak perlu di dependencies karena sekarang di dalam

    // Fetch informasi OPD berdasarkan id_opd
    

    const handleNavigateToLayanan = () => {
        router.push("/opd/dashboard/validasi-opd/eksternal");
    };

    const markAsRead = (section: keyof typeof readSections) => {
        setReadSections((prev) => ({ ...prev, [section]: true }));
    };

    const handleActionClick = (status: StatusValidasi) => {
        const allRead = Object.values(readSections).every((value) => value === true);

        if (!allRead) {
            AlertNotification(
                "Peringatan",
                "Mohon buka dan baca seluruh bagian terlebih dahulu sebelum melakukan validasi.",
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
            await api.post(`/pengajuan/${id}/validasi`, {
                status_validasi: selectedStatus,
                keterangan_validasi: keterangan,
            });

            AlertNotification(
                "Berhasil!",
                `Layanan berhasil ${selectedStatus.toLowerCase()}!`,
                "success",
                1500,
                false
            );

            setTimeout(() => {
                router.push("/opd/dashboard/validasi-opd/eksternal");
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
                `Gagal memvalidasi Pengajuan: ${errorMessage}`,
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


    return (
        <div className="p-2 min-h-screen w-full">
            {/* Breadcrumb Navigation */}
            <div className="mb-8 mt-2 px-1">
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink
                                href="/opd/dashboard"
                                className="flex items-center gap-2 text-lg text-gray-700 hover:text-black transition-colors duration-200"
                            >
                                <House className="w-5 h-5" />
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
                        <BreadcrumbItem>
                            <button
                                onClick={handleNavigateToLayanan}
                                className="flex items-center gap-2 font-normal text-lg text-gray-500 hover:text-black transition-colors duration-200"
                            >
                                Pengajuan
                            </button>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator className="[&>svg]:w-5 [&>svg]:h-5" />
                        <BreadcrumbItem>
                            <BreadcrumbPage className="text-lg text-gray-900 font-semibold">
                                Detail Pengajuan Eksternal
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
                        {data.judul_pengajuan}
                    </h1>
                    
                    {/* Info Pemohon (User yang input) */}
                    <div className="flex items-center justify-center gap-2">
                        <Users className="w-5 h-5 text-gray-700" />
                        <p className="font-medium text-gray-700 text-base">
                            Pemohon: {data.user_opd?.nama || "Tidak diketahui"}
                        </p>
                    </div>
                    
                    {/* Info OPD Tujuan (OPD yang dipilih di form) */}
                    <div className="flex items-center justify-center gap-2">
                        <Building className="w-5 h-5 text-gray-700" />
                        <p className="font-bold text-gray-800 text-lg">
                            {opdInfo ? `Untuk: ${opdInfo.nama_opd}` : "Memuat data instansi..."}
                        </p>
                    </div>
                </div>

                {/* Grid Info: Status & Keterangan */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Box 1: Status Badge */}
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

                        {/* Box 2: Periode Waktu dan Info OPD */}
                        <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
                            {/* Info OPD Pengirim */}
                            {opdInfo && (
                                <div className="flex flex-col border-b border-gray-200 pb-2">
                                    <span className="text-sm text-gray-500 mb-1">Instansi Pengirim</span>
                                    <div className="flex items-center gap-2 font-medium text-gray-800">
                                        <Building className="w-4 h-4 text-blue-500" />
                                        <div className="flex flex-col">
                                            <span>{opdInfo.nama_opd}</span>
                                            {opdInfo.singkatan && (
                                                <span className="text-xs text-gray-600">({opdInfo.singkatan})</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Periode Waktu */}
                            <div className="flex flex-col pt-2">
                                <span className="text-sm text-gray-500 mb-1">Periode Pelaksanaan</span>
                                <div className="flex items-center gap-2 font-medium text-gray-800">
                                    <Clock className="w-4 h-4 text-blue-500" />
                                    <span>
                                        {data.periode_mulai ? new Date(data.periode_mulai).toLocaleDateString("id-ID") : "-"}
                                        <span className="mx-1 text-gray-400">s/d</span>
                                        {data.periode_selesai ? new Date(data.periode_selesai).toLocaleDateString("id-ID") : "-"}
                                    </span>
                                </div>
                            </div>

                            {data.tanggal_validasi && (
                                <div className="flex justify-between items-center pt-1">
                                    <span className="text-sm text-gray-500">Divalidasi Pada</span>
                                    <span className="font-medium text-gray-800 text-sm">
                                        {new Date(data.tanggal_validasi).toLocaleDateString("id-ID")}
                                    </span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Box 3: Catatan Validasi */}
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

                {/* Accordion Sections (RESTRUCTURED to 3 Parts) */}
                <div className="space-y-6">

                    {/* 1. Data Diri Pemohon */}
                    <AccordionSection
                        title="Data Diri Pemohon"
                        icon={<Users className="w-5 h-5" />}
                        defaultOpen={true}
                        onOpen={() => markAsRead("identitas")}
                    >
                        <DetailItem number={1} label="Nama Lengkap" value={data.nama_pemohon} />
                        <DetailItem number={2} label="NIP" value={data.nip_pemohon} />
                        <DetailItem number={3} label="No. Handphone" value={data.nomor_hp_pemohon} />
                        <DetailItem number={4} label="Email" value={data.email_pemohon} />
                    </AccordionSection>

                    {/* 2. Detail Pengajuan */}
                    <AccordionSection
                        title="Detail Pengajuan"
                        icon={<FileText className="w-5 h-5" />}
                        onOpen={() => markAsRead("detail")}
                    >
                        <DetailItem number={1} label="Judul Pengajuan" value={data.judul_pengajuan} />
                        <DetailItem number={2} label="Deskripsi Singkat" value={data.deskripsi_singkat} />
                    </AccordionSection>

                    {/* 3. Dokumen Pendukung */}
                    <AccordionSection
                        title="Dokumen Pendukung"
                        icon={<FolderOpen className="w-5 h-5" />}
                        onOpen={() => markAsRead("dokumen")}
                    >
                        <div className="w-full flex flex-col items-start gap-4 p-2">
                            <h3 className="font-semibold text-gray-700">File Lampiran Pengajuan</h3>

                            {data.dokumen_pengajuan_path ? (
                                <div className="w-full bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                                            <FileText className="w-6 h-6" />
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-sm font-medium text-gray-900 truncate max-w-xs md:max-w-md">
                                                {data.dokumen_pengajuan_path.split('/').pop()}
                                            </span>
                                            <span className="text-xs text-gray-500">Dokumen Pengajuan</span>
                                        </div>
                                    </div>
                                    <a
                                        href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'}${data.dokumen_pengajuan_path}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
                                    >
                                        Lihat / Unduh
                                    </a>
                                </div>
                            ) : (
                                <div className="w-full p-6 text-center bg-gray-50 rounded-lg border border-dashed border-gray-300 text-gray-500">
                                    Tidak ada dokumen yang dilampirkan.
                                </div>
                            )}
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