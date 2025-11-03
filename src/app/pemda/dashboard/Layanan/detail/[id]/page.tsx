"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    Card,
    CardHeader,
    CardTitle,
    CardContent,
    CardFooter,
} from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";
import axios from "axios";
import Swal from "sweetalert2";
import { JenisPelayanan, StatusValidasi } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";


// Helper component untuk menampilkan detail item
const DetailItem = ({ number, label, value }: { number: number, label: string; value: string | number | undefined | null }) => (
    <div className="flex space-x-4 items-start">
        <span className="text-lg font-bold text-sky-950 w-6 flex-shrink-0">{number}.</span>
        <div className="flex-1">
            <label className="block text-base font-semibold text-gray-500">{label}</label>
            <p className="border rounded-md px-2 py-1 bg-gray-50 whitespace-pre-wrap text-base mt-0.5">
                {value === null || value === undefined || value === "" ? "N/A" : value}
            </p>
        </div>
    </div>
);




export default function DetailLayananPage() {
    const { id } = useParams();
    const router = useRouter();
    const [data, setData] = useState<JenisPelayanan | null>(null);
    const [minTimeElapsed, setMinTimeElapsed] = useState(false);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
    const { setShouldRefetch } = useLayananStore();


    // Fetch data layanan
    useEffect(() => {
        const timer = setTimeout(() => setMinTimeElapsed(true), 1000);

        const fetchData = async () => {
            try {
                const res = await fetch(`${apiUrl}/standar-pelayanan/${id}`, { credentials: "include" });
                const json = await res.json();
                setData(json.data);
            } catch (err) {
                console.error(err);
            }
        };

        fetchData();

        return () => clearTimeout(timer);
    }, [id, apiUrl]);

    // Fungsi warna status validasi
    const getStatusColor = (status: StatusValidasi | string) => {
        switch (status) {
            case "Disetujui":
                return "text-green-600 bg-green-50";
            case "Ditolak":
                return "text-red-600 bg-red-50";
            default:
                return "text-yellow-600 bg-yellow-50"; // Menunggu Validasi
        }
    };

    // Fungsi validasi layanan
   const handleValidasi = async (status_validasi: StatusValidasi) => {
    const { value: keterangan } = await Swal.fire({
        title: status_validasi === "Disetujui" ? "Masukkan catatan penerimaan" : "Masukkan alasan penolakan",
        input: "textarea",
        inputPlaceholder: "Tulis keterangan di sini...",
        inputAttributes: { "aria-label": "Keterangan Validasi" },
        showCancelButton: true,
        confirmButtonText: status_validasi === "Disetujui" ? "Terima Layanan" : "Tolak Layanan",
        confirmButtonColor: status_validasi === "Disetujui" ? "#16a34a" : "#dc2626",
        cancelButtonText: "Batal",
        preConfirm: (val) => {
            if (!val?.trim()) Swal.showValidationMessage("Keterangan wajib diisi!");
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

        // Trigger refetch di dashboard
        setShouldRefetch(true);

        Swal.fire({
            icon: "success",
            title: `Layanan berhasil ${status_validasi.toLowerCase()}!`,
            showConfirmButton: false,
            timer: 1500,
        }).then(() => router.push("/pemda/dashboard/Layanan")); // tetap navigasi ke dashboard layanan
    } catch (error: any) {
        console.error(error);
        Swal.fire({
            icon: "error",
            title: "Gagal memvalidasi layanan",
            text: error.response?.data?.error || "Terjadi kesalahan pada server.",
        });
    }
};


    if (!data || !minTimeElapsed)
        return (
            <div className="flex flex-col items-center justify-center h-[80vh] space-y-4">
                <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-blue-500 text-lg font-medium">Memuat data...</p>
            </div>
        );

    // File handling
    const renderFile = () => {
        if (!data.sistem_mekanisme_prosedur_path) return <p className="italic text-gray-500 text-center">Tidak ada file diunggah.</p>;

        const rawPath = data.sistem_mekanisme_prosedur_path;
        const fileName = rawPath.split("/").pop() || "";
        const fileUrl = `${apiUrl}/uploads/${fileName}`;
        const isImage = /\.(jpe?g|png|gif|webp|svg)$/i.test(fileName);
        const isPdf = fileName.toLowerCase().endsWith(".pdf");

        if (isImage) return <img src={fileUrl} alt={fileName} className="w-full max-w-3xl h-auto border rounded-md shadow-sm" />;
        if (isPdf)
            return (
                <object data={fileUrl} type="application/pdf" className="w-full max-w-4xl h-[80vh] border rounded-md shadow-sm">
                    <p className="p-3 text-sm text-gray-600 text-center">
                        Browser tidak bisa menampilkan PDF. <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Klik untuk unduh file.</a>
                    </p>
                </object>
            );

        return (
            <a href={fileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800">
                Unduh File {fileName}
            </a>
        );
    };

    return (
        <motion.div className="p-4 flex justify-center" initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", duration: 0.6 }}>
            <Card className="max-w-6xl w-full bg-white shadow-xl border border-gray-200">
                <CardHeader className="border-b pb-3">
                    <CardTitle className="text-xl font-bold text-gray-800 text-center">{data.nama_standar}</CardTitle>
                </CardHeader>

                <CardContent className="p-5">
                    {/* Detail Layanan */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-sky-900 border-b-2 pb-1">1. Dasar & Proses</h3>
                            <DetailItem number={1} label="Nama Standar" value={data.nama_standar} />
                            <DetailItem number={2} label="Dasar Hukum" value={data.dasar_hukum} />
                            <DetailItem number={3} label="Persyaratan" value={data.persyaratan} />
                            <DetailItem number={4} label="Produk Pelayanan" value={data.produk_pelayanan} />
                            <DetailItem number={5} label="Waktu Pelayanan" value={data.waktu_pelayanan} />
                            <DetailItem number={6} label="Biaya / Tarif" value={data.biaya_tarif ? `Rp ${Number(data.biaya_tarif).toLocaleString("id-ID")}` : "-"} />
                        </div>

                        <div className="space-y-4">
                            <h3 className="text-xl font-bold text-sky-900 border-b-2 pb-1">2. Fasilitas & Jaminan</h3>
                            <DetailItem number={7} label="Jumlah Pelaksana" value={data.jumlah_pelaksana} />
                            <DetailItem number={8} label="Kompetensi Pelaksana" value={data.kompetensi_pelaksana} />
                            <DetailItem number={9} label="Fasilitas (Sarana/Prasarana)" value={data.fasilitas} />
                            <DetailItem number={10} label="Jaminan Pelayanan" value={data.jaminan_pelayanan} />
                            <DetailItem number={11} label="Jaminan Keamanan" value={data.jaminan_keamanan} />
                            <DetailItem number={12} label="Pengawasan Internal" value={data.pengawasan_internal} />
                            <DetailItem number={13} label="Evaluasi Kinerja" value={data.evaluasi_kinerja} />
                            <DetailItem number={14} label="Saran dan Masukan" value={data.saran_dan_masukan} />
                        </div>
                    </div>

                    <div className="mt-6 pt-3 border-t">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 text-center">15. Sistem, Mekanisme, dan Prosedur (File)</h3>
                        <div className="flex justify-center">{renderFile()}</div>
                    </div>

                    <div className="mt-6 pt-3 border-t">
                        <h3 className="text-lg font-bold text-gray-800 mb-2">Status Validasi</h3>
                        <div>
                            <label className="block text-sm font-semibold text-gray-600 mb-1">Status</label>
                            <p className={`border rounded-md px-2 py-1 font-bold text-base ${getStatusColor(data.status_validasi)}`}>
                                {data.status_validasi || "Menunggu Validasi"}
                            </p>
                        </div>
                    </div>
                </CardContent>

                <CardFooter className="flex justify-end border-t mt-3 pt-3">
                    <div className="flex gap-3">
                        <Button onClick={() => handleValidasi("Ditolak")} className="bg-gradient-to-r from-red-400 to-red-600 hover:from-red-500 hover:to-red-700 text-white flex items-center gap-2 px-3 py-1.5 text-sm">
                            <XCircle className="w-4 h-4" /> Tolak
                        </Button>

                        <Button onClick={() => handleValidasi("Disetujui")} className="bg-gradient-to-r from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 text-white flex items-center gap-2 px-3 py-1.5 text-sm">
                            <CheckCircle className="w-4 h-4" /> Terima
                        </Button>

                        <Button onClick={() => router.back()} className="bg-blue-500 hover:bg-blue-600 text-white flex items-center gap-2 px-3 py-1.5 text-sm">
                            <ArrowLeft className="w-4 h-4" /> Kembali
                        </Button>
                    </div>
                </CardFooter>
            </Card>
        </motion.div>
    );
}
