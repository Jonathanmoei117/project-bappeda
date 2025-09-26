"use client";

import React, { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { Table, Columns } from "@/components/table/table";
import Modal from "@/components/modal/modal";
import { LayananPembangunan } from "@/types/layanan";
import { Eye, FileCheck, FileX, } from "lucide-react";

const StatusBadge = ({ status }: { status: string }) => {
  const base = "px-2.5 py-1 text-xs font-semibold rounded-full inline-block";
  let color = "";
  switch (status) {
    case "Disetujui":
      color = "bg-green-100 text-green-800";
      break;
    case "Ditolak":
      color = "bg-red-100 text-red-800";
      break;
    default:
      color = "bg-yellow-100 text-yellow-800";
  }
  return <span className={`${base} ${color}`}>{status}</span>;
};

// =======================================================
// HALAMAN UTAMA
// =======================================================
export default function LayananPembangunanPage() {
  const [data, setData] = useState<LayananPembangunan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<LayananPembangunan | null>(null);
  const [validationAction, setValidationAction] = useState<"Terima" | "Tolak" | null>(null);
  const [keterangan, setKeterangan] = useState("");

  // =====================================================
  // AMBIL DATA DARI API
  // =====================================================
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
        const res = await fetch(`${apiUrl}/layanan/pembangunan`);
        if (!res.ok) throw new Error("Gagal mengambil data dari server");
        const result = await res.json();
        const dataArray = Array.isArray(result) ? result : [];
        dataArray.sort((a, b) => a.id - b.id); 

        setData(dataArray); 
      } catch (err) {
        toast.error("Gagal mengambil data layanan.");
        console.error("Fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // =====================================================
  // MODAL VALIDASI
  // =====================================================
  const handleOpenModal = (item: LayananPembangunan, action: "Terima" | "Tolak") => {
    setSelectedItem(item);
    setValidationAction(action);
    setKeterangan(item.keterangan_validasi || "");
    setModalOpen(true);
  };

  const handleConfirmValidation = async () => {
    if (!selectedItem || !validationAction) return;

    const toastId = toast.loading("Memproses validasi...");
    const statusValidasi = validationAction === "Terima" ? "Disetujui" : "Ditolak";
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

    try {
      const response = await fetch(
        `${apiUrl}/layanan/pembangunan/${selectedItem.id}/validate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status_validasi: statusValidasi,
            keterangan_validasi: keterangan,
          }),
        }
      );

      if (!response.ok) throw new Error("Gagal memvalidasi layanan");

      toast.success("Layanan berhasil divalidasi!", { id: toastId });

      // Update data lokal
      setData((prevData) =>
        prevData.map((item) =>
          item.id === selectedItem.id
            ? {
                ...item,
                status_validasi: statusValidasi,
                keterangan_validasi: keterangan,
              }
            : item
        )
      );
    } catch (error) {
      toast.error("Gagal memvalidasi layanan.", { id: toastId });
      console.error(error);
    } finally {
      setModalOpen(false);
    }
  };

  // =====================================================
  // FILTER DATA
  // =====================================================
  const filteredData = data.filter(
    (item) =>
      item.judul_kegiatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nama_pemohon.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.instansi_pemohon.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // =====================================================
  // DEFINISI KOLOM TABEL
  // =====================================================
  const columns: Columns<LayananPembangunan>[] = [
    { fieldId: "id", label: "no" },
    { fieldId: "judul_kegiatan", label: "Judul Kegiatan" },
    { fieldId: "nama_pemohon", label: "Nama Pemohon" },
    { fieldId: "instansi_pemohon", label: "Instansi" },
    {
      fieldId: "created_at",
      label: "Tanggal Pengajuan",
      render: (row) => new Date(row.created_at).toLocaleDateString("id-ID"),
    },
    {
      fieldId: "status_validasi",
      label: "Status Validasi",
      render: (row) => <StatusBadge status={row.status_validasi} />,
    },
    {
      fieldId: "action",
      label: "Aksi",
      render: (row) => (
        <div className="flex items-center gap-2">
          <a
            href={`/dashboard/layanan-pembangunan/${row.id}`}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200"
          >
            <Eye size={14} /> Detail
          </a>
          {row.status_validasi === "Menunggu Validasi" && (
            <>
              <button
                onClick={() => handleOpenModal(row, "Terima")}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-green-700 bg-green-100 rounded-md hover:bg-green-200"
              >
                <FileCheck size={14} /> Terima
              </button>
              <button
                onClick={() => handleOpenModal(row, "Tolak")}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-100 rounded-md hover:bg-red-200"
              >
                <FileX size={14} /> Tolak
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  // =====================================================
  // RENDER
  // =====================================================
  return (
    <div className="w-full min-h-screen flex flex-col p-6 lg:p-8 bg-white">
      <Toaster position="top-center" />
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        Daftar Layanan Pembangunan
      </h1>

      <div className="flex justify-between items-center mb-5">
        <input
          type="text"
          placeholder="Cari berdasarkan judul, pemohon, instansi..."
          className="border border-gray-300 px-4 py-2 rounded-lg w-full max-w-md"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <Table data={filteredData} columns={columns} isLoading={isLoading} />
      </div>

      {isModalOpen && selectedItem && (
        <Modal
          title={`Konfirmasi Aksi: ${validationAction} Pengajuan`}
          onClose={() => setModalOpen(false)}
        >
          <div>
            <p className="text-sm text-gray-600 mb-4">
              Anda akan <strong>{validationAction?.toLowerCase()}</strong>{" "}
              pengajuan dengan judul{" "}
              <span className="font-semibold">
                "{selectedItem.judul_kegiatan}"
              </span>
              .
            </p>
            <label
              htmlFor="keterangan"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Keterangan / Alasan
            </label>
            <textarea
              id="keterangan"
              rows={3}
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500"
              placeholder={
                validationAction === "Tolak"
                  ? "Contoh: Mohon lengkapi berkas..."
                  : "Contoh: Berkas sudah lengkap..."
              }
            />
            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmValidation}
                className={`px-4 py-2 text-sm font-medium text-white rounded-md ${
                  validationAction === "Terima"
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-red-600 hover:bg-red-700"
                }`}
              >
                Ya, Konfirmasi
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
