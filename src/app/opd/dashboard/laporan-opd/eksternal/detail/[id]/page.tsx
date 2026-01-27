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
    Eye,
    X,
} from "lucide-react";
import { FormPengajuan, OPD } from "@/types/layanan";
import NextImage from "next/image";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";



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

export default function DetailLaporanEksternalPage() {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<FormPengajuan | null>(null);
    const [previewFile, setPreviewFile] = useState<{ url: string; type: 'image' | 'pdf'; name: string } | null>(null);
    
    // [TAMBAH] Handler Preview
    const handlePreview = (fileUrl: string, fileName: string) => {
        const lowerName = fileName.toLowerCase();
        if (/\.(jpg|jpeg|png|webp)$/i.test(lowerName)) {
            setPreviewFile({ url: fileUrl, type: 'image', name: fileName });
        } else if (lowerName.endsWith(".pdf")) {
            setPreviewFile({ url: fileUrl, type: 'pdf', name: fileName });
        } else {
            window.open(fileUrl, "_blank");
        }
    };
    
    const [opdInfo, setOpdInfo] = useState<OPD | null>(null);
    const [opdPengirimInfo, setOpdPengirimInfo] = useState<OPD | null>(null);
    const [minTimeElapsed, setMinTimeElapsed] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

    // Fetch data pengajuan
    useEffect(() => {
        const timer = setTimeout(() => setMinTimeElapsed(true), 600);

        const fetchOpdInfo = async (opdId: number, isPengirim: boolean = false) => {
            try {
                const res = await fetch(`${apiUrl}/opd/${opdId}`, {
                    credentials: "include",
                });
                if (res.ok) {
                    const json = await res.json();
                    if (isPengirim) {
                        setOpdPengirimInfo(json);
                    } else {
                        setOpdInfo(json);
                    }
                }
            } catch (err) {
                console.error("Gagal fetch info OPD:", err);
            }
        };

        const fetchData = async () => {
            setIsLoading(true);
            try {
                const res = await fetch(`${apiUrl}/pengajuan/${id}`, {
                    credentials: "include",
                });
                const json = await res.json();
                setData(json.data);

                // Fetch info OPD tujuan (yang dipilih di form)
                if (json.data && json.data.id_opd) {
                    fetchOpdInfo(json.data.id_opd);
                }

                // Fetch info OPD pengirim (dari user_opd)
                if (json.data && json.data.user_opd && json.data.user_opd.id_opd) {
                    fetchOpdInfo(json.data.user_opd.id_opd, true);
                }

            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
        return () => clearTimeout(timer);
    }, [id, apiUrl]);

    const handleNavigateToLaporan = () => {
        router.push("/opd/dashboard/laporan-opd/eksternal");
    };

     const getStatusColor = (status: string) => {
            switch (status) {
                case "Disetujui":
                    return "bg-gradient-to-r from-[#1f4037] to-[#61E786] text-white border-none";
                case "Ditolak":
                    return "bg-gradient-to-r from-[#dd1818] to-[#333333] text-white border-none";
                default:
                    return "bg-gradient-to-r from-[#fdbb2b] to-[#22c1c3] text-white border-none";
            }
        };

   

    if (isLoading || !minTimeElapsed) {
        return (
            <div className="flex flex-col items-center justify-center h-screen space-y-4">
                <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-600 text-lg font-medium">Memuat data...</p>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="flex flex-col items-center justify-center h-screen space-y-4">
                <div className="text-gray-400">
                    <FileText className="w-16 h-16 mx-auto" />
                </div>
                <p className="text-gray-600 text-lg font-medium">Data tidak ditemukan</p>
                <Button
                    onClick={() => router.back()}
                    className="mt-4 bg-blue-600 hover:bg-blue-700"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Kembali
                </Button>
            </div>
        );
    }

    return (
        <div className="p-4 min-h-screen w-full">
            {/* Breadcrumb Navigation */}
            <div className="mb-6">
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink
                                href="/opd/dashboard"
                                className="flex items-center gap-2 text-gray-600 hover:text-black transition-colors"
                            >
                                <House className="w-5 h-5" />
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <button
                                onClick={handleNavigateToLaporan}
                                className="flex items-center gap-2 font-normal text-gray-600 hover:text-black transition-colors"
                            >
                                Laporan
                            </button>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <button
                                onClick={handleNavigateToLaporan}
                                className="flex items-center gap-2 font-normal text-gray-600 hover:text-black transition-colors"
                            >
                                Eksternal
                            </button>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage className="text-gray-900 font-semibold">
                                Detail Pengajuan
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

                     {opdPengirimInfo && (
                    <div className="flex items-center justify-center gap-2">
                        <Building className="w-5 h-5 text-gray-700" />
                        <p className="font-medium text-gray-700 text-base">
                            Dari: {opdPengirimInfo.nama_opd}
                        </p>
                    </div>
                )}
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

                    >
                        <DetailItem number={1} label="Judul Pengajuan" value={data.judul_pengajuan} />
                        <DetailItem number={2} label="Deskripsi Singkat" value={data.deskripsi_singkat} />
                    </AccordionSection>

                    {/* 3. Dokumen Pendukung */}
                    <AccordionSection
                        title="Dokumen Pendukung"
                        icon={<FolderOpen className="w-5 h-5" />}
                    >
                        <div className="w-full flex flex-col items-start gap-4 p-2 col-span-full">
                            <h3 className="font-semibold text-gray-700 text-lg border-l-4 border-blue-600 pl-3">
                                File Lampiran Pengajuan
                            </h3>

                            {data.dokumen_pengajuan_path ? (
                                <div className="w-full space-y-4">
                                    {/* Baris Info File */}
                                    <div className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-blue-100 p-2.5 rounded-lg text-blue-600">
                                                <FileText className="w-6 h-6" />
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-bold text-gray-900 truncate max-w-xs md:max-w-md">
                                                    {data.dokumen_pengajuan_path.split('/').pop()}
                                                </span>
                                                <span className="text-xs text-gray-500 uppercase font-medium">Dokumen Pendukung</span>
                                            </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-2 w-full sm:w-auto">
                                            {/* TOMBOL MATA (PREVIEW) */}
                                            <button 
                                                type="button"
                                                onClick={() => handlePreview(
                                                    `${apiUrl.replace('/api', '')}${data.dokumen_pengajuan_path}`, 
                                                    data.dokumen_pengajuan_path.split('/').pop() || "Dokumen"
                                                )}
                                                className="flex-1 sm:flex-none p-2.5 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-all flex justify-center items-center"
                                                title="Preview File"
                                            >
                                                <Eye className="w-5 h-5" />
                                            </button>

                                            <a
                                                href={`${apiUrl.replace('/api', '')}${data.dokumen_pengajuan_path}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex-1 sm:flex-none px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all text-center shadow-md"
                                            >
                                                Unduh
                                            </a>
                                        </div>
                                    </div>

                                    {/* AREA PREVIEW BOX */}
                                    <AnimatePresence>
                                        {previewFile && (
                                            <motion.div 
                                                initial={{ opacity: 0, height: 0 }} 
                                                animate={{ opacity: 1, height: "auto" }} 
                                                exit={{ opacity: 0, height: 0 }}
                                                className="relative w-full border border-gray-300 rounded-2xl overflow-hidden bg-white shadow-2xl"
                                            >
                                                <div className="flex justify-between items-center p-4 bg-gray-50 border-b border-gray-200">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                                                        <span className="text-sm font-bold text-gray-700 truncate px-1">
                                                            Meninjau: {previewFile.name}
                                                        </span>
                                                    </div>
                                                    <button 
                                                        onClick={() => setPreviewFile(null)} 
                                                        className="p-1.5 hover:bg-gray-200 rounded-full text-gray-500 transition-colors"
                                                    >
                                                        <X className="w-5 h-5" />
                                                    </button>
                                                </div>

                                                <div className="p-4 flex justify-center bg-[#f8fafc] min-h-[400px]">
                                                    {previewFile.type === 'image' && (
                                                        <div className="relative w-full h-[500px] md:h-[650px]">
                                                            <NextImage 
                                                                src={previewFile.url} 
                                                                alt="Preview" 
                                                                fill 
                                                                className="object-contain rounded-lg shadow-sm" 
                                                                unoptimized 
                                                            />
                                                        </div>
                                                    )}
                                                    
                                                    {previewFile.type === 'pdf' && (
                                                        <iframe 
                                                            src={`${previewFile.url}#toolbar=0`} 
                                                            className="w-full h-[500px] md:h-[700px] rounded-lg border border-gray-200 shadow-sm" 
                                                            title="PDF Preview"
                                                        />
                                                    )}
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ) : (
                                <div className="w-full p-10 text-center bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200 text-gray-400 font-medium">
                                    <FolderOpen className="w-10 h-10 mx-auto mb-2 opacity-20" />
                                    Tidak ada dokumen yang dilampirkan.
                                </div>
                            )}
                        </div>
                    </AccordionSection>

                </div>

                {/* Footer: Action Buttons */}
                <div className="flex flex-wrap justify-end gap-3 pt-8 border-t border-gray-100">




                    <Button
                        onClick={() => router.back()}
                        className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-6 py-3 rounded-xl shadow-lg hover:from-blue-600 hover:to-blue-800 hover:shadow-xl transition-all duration-300 flex items-center gap-2 font-semibold h-12"
                    >
                        <ArrowLeft className="w-5 h-5" /> Kembali
                    </Button>
                </div>

            </motion.div>
        </div>
    );
}