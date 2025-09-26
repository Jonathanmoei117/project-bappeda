"use client";

import React, { useEffect, useState } from "react";
import toast, { Toaster } from "react-hot-toast";
import { Table, Columns } from "@/components/table/table";
import Modal from "@/components/modal/modal";
import { LayananInformasiPengaduan } from "@/types/layanan"; 
import { Eye, FileCheck, FileX, Loader2 } from "lucide-react";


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
// MAIN PAGE
// =======================================================
export default function LayananInformasiPengaduanPage() { 
  const [data, setData] = useState<LayananInformasiPengaduan[]>([]); // <-- DIUBAH: Tipe data state
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<LayananInformasiPengaduan | null>(null); // <-- DIUBAH: Tipe data state
  const [validationAction, setValidationAction] = useState<
    "Terima" | "Tolak" | null
  >(null);
  const [keterangan, setKeterangan] = useState("");

  // Ambil data dari API
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
        // <-- DIUBAH: Endpoint API disesuaikan
        const res = await fetch(`${apiUrl}/layanan/informasi`);
        if (!res.ok) throw new Error("Gagal mengambil data dari server");
        const result = await res.json();
        const dataArray = Array.isArray(result) ? result : [];
        dataArray.sort((a, b) => a.id - b.id); 

        setData(dataArray); 
      } catch (err) {
        toast.error("Gagal mengambil data pengaduan."); // <-- DIUBAH: Teks notifikasi
        console.error("Fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Buka modal validasi
  const handleOpenModal = (
    item: LayananInformasiPengaduan, // <-- DIUBAH: Tipe data parameter
    action: "Terima" | "Tolak"
  ) => {
    setSelectedItem(item);
    setValidationAction(action);
    setKeterangan(item.keterangan_validasi || "");
    setModalOpen(true);
  };

  // Konfirmasi validasi
  const handleConfirmValidation = async () => {
    if (!selectedItem || !validationAction) return;

    const toastId = toast.loading("Memproses validasi...");
    const statusValidasi =
      validationAction === "Terima" ? "Disetujui" : "Ditolak";
    const apiUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

    try {
      const response = await fetch(
        // <-- DIUBAH: Endpoint API validasi disesuaikan
        `${apiUrl}/layanan/informasi${selectedItem.id}/validate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status_validasi: statusValidasi,
            keterangan_validasi: keterangan,
          }),
        }
      );

      if (!response.ok) throw new Error("Gagal memvalidasi pengaduan");

      toast.success("Pengaduan berhasil divalidasi!", { id: toastId }); // <-- DIUBAH: Teks notifikasi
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
      toast.error("Gagal memvalidasi pengaduan.", { id: toastId }); // <-- DIUBAH: Teks notifikasi
      console.error(error);
    } finally {
      setModalOpen(false);
    }
  };

  // Filter data (logika tetap sama karena field yang dicari ada di interface baru)
  const filteredData = data.filter(
    (item) =>
      item.judul_kegiatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nama_pemohon.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.instansi_pemohon.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Definisi kolom
  const columns: Columns<LayananInformasiPengaduan>[] = [ 
     { fieldId: "id", label: "no" },
    { fieldId: "judul_kegiatan", label: "Judul Pengaduan" }, 
    { fieldId: "nama_pemohon", label: "Nama Pelapor" }, 
    { fieldId: "instansi_pemohon", label: "Instansi" },
    {
      fieldId: "created_at",
      label: "Tanggal Pengaduan", 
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
            // <-- DIUBAH: Link detail disesuaikan
            href={`/dashboard/layanan-informasi-pengaduan/${row.id}`}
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

  return (
    <div className="w-full min-h-screen flex flex-col p-6 lg:p-8 bg-white">
      <Toaster position="top-center" />
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        Daftar Layanan Informasi Pengaduan {/* <-- DIUBAH: Judul halaman */}
      </h1>

      <div className="flex justify-between items-center mb-5">
        <input
          type="text"
          placeholder="Cari berdasarkan judul, pelapor, instansi..." // <-- DIUBAH: Placeholder
          className="border border-gray-300 px-4 py-2 rounded-lg w-full max-w-md"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {/* Menggunakan komponen tabel generik, tidak perlu diubah */}
        <Table data={filteredData} columns={columns} isLoading={isLoading} />
      </div>

      {isModalOpen && selectedItem && (
        <Modal
          title={`Konfirmasi Aksi: ${validationAction} Pengaduan`} // <-- DIUBAH: Teks modal
          onClose={() => setModalOpen(false)}
        >
          <div>
            <p className="text-sm text-gray-600 mb-4">
              Anda akan <strong>{validationAction?.toLowerCase()}</strong>{" "}
              pengaduan dengan judul{" "}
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
                  ? "Contoh: Mohon lengkapi berkas aduan..."
                  : "Contoh: Pengaduan akan segera ditindaklanjuti..."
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