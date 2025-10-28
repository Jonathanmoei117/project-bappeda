"use client";

import { useEffect, useState } from "react";
import { Table, Columns } from "@/components/table/table";
import { JenisPelayanan } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";
import { ShieldCheck, FileText, XCircle } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/app/ui/card";
import Modal from "@/components/modal/modal";
import { useRouter } from "next/navigation";


const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export const columns: Columns<JenisPelayanan>[] = [
  {
    fieldId: "no",
    label: "No",
    render: (_, __, ___, rowIndex) => (
      <span className="font-medium text-lg text-gray-700">{(rowIndex ?? 0) + 1}</span>
    ),
  },
  { fieldId: "nama_standar", label: "Nama Standar" },
  { fieldId: "produk_pelayanan", label: "Produk" },
  { fieldId: "waktu_pelayanan", label: "Waktu" },

  {
    fieldId: "aksi",
    label: "Aksi",
    render: (item) => {
      const router = useRouter();
      const [openModal, setOpenModal] = useState(false);
      const [modalType, setModalType] = useState<"terima" | "tolak" | null>(null);

      const handleOpenModal = (type: "terima" | "tolak") => {
        setModalType(type);
        setOpenModal(true);
      };

      return (
        <div className="flex flex-wrap items-center gap-2 w-[180px]">
          <button
            onClick={() => handleOpenModal("terima")}
            className="px-3.5 py-1.5 text-[13px] font-semibold text-white rounded-md bg-gradient-to-r from-green-400 to-green-600 hover:from-green-500 hover:to-green-700 transition-all shadow-sm"
          >
            <ShieldCheck className="w-4 h-4 inline-block mr-1" />
            Terima
          </button>

          <button
            onClick={() => handleOpenModal("tolak")}
            className="px-3.5 py-1.5 text-[13px] font-semibold text-white rounded-md bg-gradient-to-r from-red-400 to-red-600 hover:from-red-500 hover:to-red-700 transition-all shadow-sm"
          >
            <XCircle className="w-4 h-4 inline-block mr-1" />
            Tolak
          </button>

          <button
            onClick={() => router.push(`/pemda/dashboard/Layanan/detail/${item.id_jenis_pelayanan}`)}
            className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm"
          >
            <FileText className="w-4 h-4 inline-block mr-1" />
            Detail
          </button>

          {openModal && (
            <Modal
              isOpen={openModal}
              onClose={() => setOpenModal(false)}
              title={modalType === "terima" ? "Terima Layanan" : "Tolak Layanan"}
            >
              {/* isi modal tetap sama */}
            </Modal>
          )}
        </div>
      );
    },
  },
];


export default function LayananPage() {
  const { isTableVisible, selectedOpd } = useLayananStore();
  const [layananData, setLayananData] = useState<JenisPelayanan[]>([]);
  const [isLoading, setIsLoading] = useState(true); // loading awal halaman

  // === LOADING SAAT HALAMAN BARU DIBUKA ===
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  // === FETCH DATA SAAT AKTIFKAN TABEL / GANTI OPD ===
  useEffect(() => {
    async function fetchLayananData() {
      // Selalu mulai dengan loading dulu
      setIsLoading(true);

      // Delay 3 detik sebelum ambil data (biar muncul spinner)
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (!isTableVisible || !selectedOpd) {
        setLayananData([]);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${apiUrl}/standar-pelayanan/opd/${selectedOpd.id_opd}`,
          { credentials: "include" }
        );
        if (!response.ok) throw new Error("Gagal mengambil data standar layanan");

        const result = await response.json();
        setLayananData(result.data || []);
      } catch (error) {
        console.error(error);
        setLayananData([]);
      } finally {
        setIsLoading(false);
      }
    }

    // Jalankan setiap kali OPD berubah atau tabel diaktifkan
    fetchLayananData();
  }, [isTableVisible, selectedOpd]);

  return (
    <div className="p-6 space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            Manajemen Standar Pelayanan
          </CardTitle>
          <CardDescription className="text-gray-600">
            Pilih OPD dan klik tombol "Aktifkan" untuk menampilkan dan mengelola
            standar layanan.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <h2 className="text-xl font-semibold mb-2">
            Daftar Layanan
            {selectedOpd ? `: ${selectedOpd.nama_opd}` : " (Pilih OPD)"}
          </h2>

          <Table
            data={layananData}
            columns={columns}
            isLoading={isLoading}
            emptyMessage={
              isTableVisible
                ? "Tidak ada data standar layanan untuk OPD ini."
                : "Pilih OPD dan aktifkan tabel untuk melihat data."
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}
