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
import { ArrowLeft } from "lucide-react";
// Import JenisPelayanan dari file types Anda
import { JenisPelayanan } from "@/types/layanan";

// Komponen Pembantu untuk menampilkan setiap item detail
// DISESUAIkan: Ukuran font dan padding diperkecil
const DetailItem = ({ number, label, value }: { number: number, label: string; value: string | number | undefined | null }) => (
    // space-x-2 bisa diubah menjadi space-x-4
    <div className="flex space-x-4 items-start"> 
        {/* w-4 bisa diubah menjadi w-6 untuk memberi jarak lebih */}
        <span className="text-lg font-bold text-sky-950 w-6 flex-shrink-0">{number}.</span> 
        
        <div className="flex-1">
            <label className="block text-base font-semibold text-gray-500">
                {label}
            </label>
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

    useEffect(() => {
        const minTimeTimer = setTimeout(() => {
            setMinTimeElapsed(true);
        }, 1000);

        fetch(`http://localhost:8080/api/standar-pelayanan/${id}`, {
            credentials: "include",
        })
            .then((res) => res.json())
            .then((res) => setData(res.data))
            .catch(console.error);

        return () => clearTimeout(minTimeTimer);
    }, [id]);

    // Fungsi untuk mendapatkan warna status
    const getStatusColor = (status: string) => {
        if (status === "Disetujui") {
            return "text-green-600 bg-green-50";
        }
        if (status === "Ditolak") {
            return "text-red-600 bg-red-50";
        }
        return "text-yellow-600 bg-yellow-50"; // Default: Menunggu Validasi atau Status Lain
    };


    if (!data || !minTimeElapsed)
        return (
            <div className="flex flex-col items-center justify-center h-[80vh] space-y-4">
                <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-blue-500 text-lg font-medium">Memuat data...</p>
            </div>
        );

    return (
        <motion.div
            className="p-4 flex justify-center" // p-6 menjadi p-4
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", duration: 0.6 }}
        >
            <Card className="max-w-6xl w-full bg-white shadow-xl border border-gray-200"> {/* max-w-6xl menjadi max-w-5xl */}
                <CardHeader className="border-b pb-3"> {/* pb-4 menjadi pb-3 */}
                    <CardTitle className="text-xl font-bold text-gray-800 text-center"> {/* text-2xl menjadi text-xl */}
                        {data.nama_standar}
                    </CardTitle>
                </CardHeader>

                <CardContent className="p-5"> {/* p-6 menjadi p-5 */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5"> {/* gap-x-10 menjadi gap-x-8, gap-y-6 menjadi gap-y-5 */}

                        {/* ======================= KOLOM KIRI ======================= */}
                        <div className="space-y-4"> {/* space-y-6 menjadi space-y-4 */}
                            <h3 className="text-xl font-bold text-sky-900 border-b-2 pb-1">1. Dasar & Proses</h3> {/* text-2xl menjadi text-xl, border-b-4 menjadi border-b-2, pb-2 menjadi pb-1 */}

                            <DetailItem number={1} label="Nama Standar" value={data.nama_standar} />
                            <DetailItem number={2} label="Dasar Hukum" value={data.dasar_hukum} />
                            <DetailItem number={3} label="Persyaratan" value={data.persyaratan} />
                            <DetailItem number={4} label="Produk Pelayanan" value={data.produk_pelayanan} />
                            <DetailItem number={5} label="Waktu Pelayanan" value={data.waktu_pelayanan} />
                            <DetailItem number={6} label="Biaya / Tarif" value={data.biaya_tarif} />

                            {/* Link Path Sistem Mekanisme Prosedur (7) */}
                            <DetailItem
                                number={7}
                                label="Dokumen Mekanisme & Prosedur"
                                value={data.sistem_mekanisme_prosedur_path}
                            />
                        </div>
                        {/* ======================= KOLOM KANAN ======================= */}
                        <div className="space-y-4"> {/* space-y-6 menjadi space-y-4 */}
                            <h3 className="text-xl font-bold text-sky-900 border-b-2 pb-1">2. Fasilitas & Jaminan</h3> {/* text-2xl menjadi text-xl, border-b-4 menjadi border-b-2, pb-2 menjadi pb-1 */}

                            <DetailItem number={8} label="Jumlah Pelaksana" value={data.jumlah_pelaksana} />
                            <DetailItem number={9} label="Kompetensi Pelaksana" value={data.kompetensi_pelaksana} />
                            <DetailItem number={10} label="Fasilitas (Sarana/Prasarana)" value={data.fasilitas} />
                            <DetailItem number={11} label="Jaminan Pelayanan" value={data.jaminan_pelayanan} />
                            <DetailItem number={12} label="Jaminan Keamanan" value={data.jaminan_keamanan} />
                            <DetailItem number={13} label="Pengawasan Internal" value={data.pengawasan_internal} />
                            <DetailItem number={14} label="Evaluasi Kinerja" value={data.evaluasi_kinerja} />
                            <DetailItem number={15} label="Saran dan Masukan" value={data.saran_dan_masukan} />
                        </div>
                    </div>

                    {/* ======================= STATUS VALIDASI (Full Width) ======================= */}
                    <div className="mt-6 pt-3 border-t"> {/* mt-8 menjadi mt-6, pt-4 menjadi pt-3 */}
                        <h3 className="text-lg font-bold text-gray-800 mb-2">Status Validasi</h3> {/* text-lg menjadi text-lg (sudah pas), mb-3 menjadi mb-2 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3"> {/* gap-4 menjadi gap-3 */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-600">
                                    Status
                                </label>
                                <p
                                    className={`border rounded-md px-2 py-1 font-bold text-base ${getStatusColor( // px-3 py-2 menjadi px-2 py-1, text-base (sebelumnya tidak ada explicit size)
                                        data.status_validasi,
                                    )}`}
                                >
                                    {data.status_validasi}
                                </p>
                            </div>
                            {/* Untuk DetailItem di sini, karena mereka tidak butuh nomor, kita bisa hapus prop number=0 */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-600">
                                    Validator Pemda
                                </label>
                                <p className="border rounded-md px-2 py-1 bg-gray-50 whitespace-pre-wrap text-base mt-0.5">
                                    {data.validator_pemda?.nama || "Belum Divalidasi"}
                                </p>
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-600">
                                    Tanggal Validasi
                                </label>
                                <p className="border rounded-md px-2 py-1 bg-gray-50 whitespace-pre-wrap text-base mt-0.5">
                                    {data.tanggal_validasi ? new Date(data.tanggal_validasi).toLocaleDateString() : "N/A"}
                                </p>
                            </div>
                            <div className="md:col-span-3">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-600">
                                        Keterangan Validasi
                                    </label>
                                    <p className="border rounded-md px-2 py-1 bg-gray-50 whitespace-pre-wrap text-base mt-0.5">
                                        {data.keterangan_validasi === null || data.keterangan_validasi === undefined || data.keterangan_validasi === "" ? "N/A" : data.keterangan_validasi}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </CardContent>

                <CardFooter className="flex justify-end border-t mt-3 pt-3"> {/* mt-4 menjadi mt-3, pt-4 menjadi pt-3 */}
                    <Button
                        onClick={() => router.back()}
                        className="bg-blue-500 hover:bg-blue-600 text-white flex items-center gap-2 px-3 py-1.5 text-sm" // px-4 py-2 menjadi px-3 py-1.5, text-base menjadi text-sm
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Kembali
                    </Button>
                </CardFooter>
            </Card>
        </motion.div>
    );
}