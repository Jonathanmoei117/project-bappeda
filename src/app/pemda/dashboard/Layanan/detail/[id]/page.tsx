"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image"; 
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
import axios from "axios";
import Swal from "sweetalert2";
import { JenisPelayanan, StatusValidasi } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";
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

// === ACCORDION SECTION ===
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
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
    const { setShouldRefetchLayanan, setShouldRefetchDashboard } = useLayananStore();

    useEffect(() => {
        const timer = setTimeout(() => setMinTimeElapsed(true), 600);
        const fetchData = async () => {
            try {
                const res = await fetch(`${apiUrl}/standar-pelayanan/${id}`, {
                    credentials: "include",
                });
                const json: { data: JenisPelayanan } = await res.json();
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


    const handleValidasi = async (status_validasi: StatusValidasi) => {
        const { value: keterangan } = await Swal.fire({
            title:
                status_validasi === "Disetujui"
                    ? "Masukkan catatan penerimaan"
                    : "Masukkan alasan penolakan",
            input: "textarea",
            inputPlaceholder: "Tulis keterangan di sini...",
            showCancelButton: true,
            confirmButtonText:
                status_validasi === "Disetujui" ? "Terima Layanan" : "Tolak Layanan",
            confirmButtonColor:
                status_validasi === "Disetujui" ? "#16a34a" : "#dc2626",
            cancelButtonText: "Batal",
            preConfirm: (val) => {
                if (!val?.trim())
                    Swal.showValidationMessage("Keterangan wajib diisi!");
                return val?.trim();
            },
        });

        if (!keterangan) return;

        try {
            await axios.post(
                `${apiUrl}/standar-pelayanan/${id}/validate`,
                { status_validasi, keterangan_validasi: keterangan },
                { withCredentials: true }
            );

            setShouldRefetchLayanan(true);
            setShouldRefetchDashboard(true);

            Swal.fire({
                icon: "success",
                title: `Layanan berhasil ${status_validasi.toLowerCase()}!`,
                showConfirmButton: false,
                timer: 1500,
            }).then(() => router.replace("/pemda/dashboard/Layanan"));
        } catch (error) {
            console.error(error);
            
            // [FIX] Hapus 'error: any' dan ganti dengan casting yang aman
            const err = error as { response?: { data?: { error?: string } } };
            const errorMessage = err.response?.data?.error || "Terjadi kesalahan pada server.";

            Swal.fire({
                icon: "error",
                title: "Gagal memvalidasi layanan",
                text: errorMessage,
            });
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
                <p className="italic text-gray-500 text-center text-lg mt-4">
                    Tidak ada file diunggah.
                </p>
            );

        const rawPath = data.sistem_mekanisme_prosedur_path;
        const fileName = rawPath.split("/").pop() || "";
        const fileUrl = `${apiUrl}/uploads/${fileName}`;
        const isImage = /\.(jpe?g|png|gif|webp|svg)$/i.test(fileName);
        const isPdf = fileName.toLowerCase().endsWith(".pdf");

        if (isImage)
            return (
                <div className="flex justify-center items-center w-full">
                    <div className="relative w-[85vw] h-[85vh] max-w-4xl max-h-[800px]">
                        <Image
                            src={fileUrl}
                            alt={fileName}
                            fill
                            className="object-contain rounded-xl shadow-2xl border border-gray-300"
                            unoptimized
                        />
                    </div>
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
        <div className="p-2">
            <div className="mb-12 -mt-2">
                <Breadcrumb>
                    <BreadcrumbList>
                        <BreadcrumbItem>
                            <BreadcrumbLink
                                href="/pemda/dashboard"
                                className="flex items-center gap-2 text-gray-700 hover:text-black transition-colors duration-200">
                                <House className="w-6 h-6 text-gray-600 hover:text-black transition-colors duration-200" />
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <button
                                onClick={handleNavigateToLayanan}
                                className="flex items-center gap-2 font-normal text-lg text-gray-500 hover:text-black transition-colors duration-200">
                                Layanan
                            </button>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator />
                        <BreadcrumbItem>
                            <BreadcrumbPage className="text-gray-500">
                                DetailLayanan
                            </BreadcrumbPage>
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
            </div>

            <motion.div
                className="p-6 lg:p-10 max-w-7xl mx-auto space-y-8"
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: "spring", duration: 0.6 }}
            >
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-bold text-[#004e5d]">{data.nama_standar}</h1>
                    <p className="text-base text-gray-600">Detail Standar Pelayanan</p>
                </div>

                <div className="space-y-3">
                    <div
                        className={`p-4 rounded-lg flex items-center gap-4 border shadow-sm ${getStatusColor(
                            data.status_validasi
                        )}`}
                    >
                        {data.status_validasi === "Disetujui" ? (
                            <CheckCircle className="w-7 h-7" />
                        ) : data.status_validasi === "Ditolak" ? (
                            <XCircle className="w-7 h-7" />
                        ) : (
                            <Clock className="w-7 h-7" />
                        )}
                        <h3 className="font-semibold text-lg">
                            {data.status_validasi || "Menunggu Validasi"}
                        </h3>
                    </div>

                    <div className="border border-gray-200 rounded-lg bg-gray-50 p-4">
                        <label className="block text-sm font-medium text-gray-600 mb-1">
                            Keterangan Validasi
                        </label>
                        <p className="text-gray-800 text-base whitespace-pre-wrap break-words">
                            {data.keterangan_validasi || "Belum ada keterangan validasi."}
                        </p>
                    </div>
                </div>

                <div className="space-y-5">
                    <AccordionSection title="Dasar & Proses Layanan" icon={<FileText />} defaultOpen>
                        <DetailItem number={1} label="Nama Standar" value={data.nama_standar} />
                        <DetailItem number={2} label="Dasar Hukum" value={data.dasar_hukum} />
                        <DetailItem number={3} label="Persyaratan" value={data.persyaratan} />
                        <DetailItem number={4} label="Produk Pelayanan" value={data.produk_pelayanan} />
                        <DetailItem number={5} label="Waktu Pelayanan" value={data.waktu_pelayanan} />
                        <DetailItem number={6} label="Biaya / Tarif" value={data.biaya_tarif ? `Rp ${Number(data.biaya_tarif).toLocaleString("id-ID")}` : "-"} />
                    </AccordionSection>

                    <AccordionSection title="Fasilitas & Pelaksana" icon={<Users />}>
                        <DetailItem number={7} label="Jumlah Pelaksana" value={data.jumlah_pelaksana} />
                        <DetailItem number={8} label="Kompetensi Pelaksana" value={data.kompetensi_pelaksana} />
                        <DetailItem number={9} label="Fasilitas (Sarana/Prasarana)" value={data.fasilitas} />
                    </AccordionSection>

                    <AccordionSection title="Jaminan & Evaluasi" icon={<ShieldCheck />}>
                        <DetailItem number={10} label="Jaminan Pelayanan" value={data.jaminan_pelayanan} />
                        <DetailItem number={11} label="Jaminan Keamanan" value={data.jaminan_keamanan} />
                        <DetailItem number={12} label="Pengawasan Internal" value={data.pengawasan_internal} />
                        <DetailItem number={13} label="Evaluasi Kinerja" value={data.evaluasi_kinerja} />
                        <DetailItem number={14} label="Saran dan Masukan" value={data.saran_dan_masukan} />
                    </AccordionSection>

                    <AccordionSection
                        title="Sistem, Mekanisme, dan Prosedur"
                        icon={<BarChart2 />}
                        defaultOpen
                    >
                        <div className="w-full flex flex-col items-center gap-6">
                            <h3 className="font-semibold text-lg text-gray-700 text-center">
                                15. File Mekanisme
                            </h3>
                            {renderFile()}
                        </div>
                    </AccordionSection>
                </div>
                <div className="flex flex-wrap justify-end gap-3 pt-6">
                    <Button
                        onClick={() => handleValidasi("Ditolak")}
                        className="bg-gradient-to-r from-red-500 to-red-700 text-white px-4 py-2 rounded-lg shadow-md hover:from-red-600 hover:to-red-800 flex items-center gap-2"
                    >
                        <XCircle className="w-4 h-4" /> Tolak
                    </Button>

                    <Button
                        onClick={() => handleValidasi("Disetujui")}
                        className="bg-gradient-to-r from-green-500 to-green-700 text-white px-4 py-2 rounded-lg shadow-md hover:from-green-600 hover:to-green-800 flex items-center gap-2"
                    >
                        <CheckCircle className="w-4 h-4" /> Terima
                    </Button>

                    <Button
                        onClick={() => router.back()}
                        className="bg-gradient-to-r from-blue-500 to-blue-700 text-white px-4 py-2 rounded-lg shadow-md hover:from-blue-600 hover:to-blue-800 flex items-center gap-2"
                    >
                        <ArrowLeft className="w-4 h-4" /> Kembali
                    </Button>
                </div>
            </motion.div>
        </div>
    );
}