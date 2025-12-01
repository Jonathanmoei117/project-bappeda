"use client";

import { useEffect, useState } from "react";
import { Table, Columns } from "@/components/table/table";
import { OPD } from "@/types/layanan";
import { FileText, House, Plus, Edit } from "lucide-react";
// PERBAIKAN: Mengganti path import agar konsisten
import { Button } from "@/app/ui/button";
import { Textarea } from "@/app/ui/textarea";
import { Card, CardHeader, CardContent } from "@/app/ui/card";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/app/ui/breadcrumb";
import Modal from "@/components/modal/modal";
import { AlertNotification } from "@/app/ui/Alert"; // Pastikan path import alert benar
import { useLayananStore } from "@/types/layananStore";
import Search from "@/components/search/search";


const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function OPDPage() {
  const [opdData, setOpdData] = useState<OPD[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOPD, setSelectedOPD] = useState<OPD | null>(null);
  const [modalType, setModalType] = useState<"detail" | "edit" | "tambah" | null>(null);
  const [formData, setFormData] = useState({ nama_opd: "", alamat_opd: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const { triggerRefresh } = useLayananStore();

  const filteredOPDData = opdData.filter(
    (opd) =>
      opd.nama_opd.toLowerCase().includes(searchQuery.toLowerCase()) ||
      opd.alamat_opd.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openModal = (opd: OPD | null, type: "detail" | "edit" | "tambah") => {
    setSelectedOPD(opd);
    setModalType(type);
    if (type === "edit" && opd) {
      setFormData({
        nama_opd: opd.nama_opd,
        alamat_opd: opd.alamat_opd,
      });
    } else if (type === "tambah") {
      setFormData({ nama_opd: "", alamat_opd: "" });
    }
  };

  const closeModal = () => {
    setSelectedOPD(null);
    setModalType(null);
    setFormData({ nama_opd: "", alamat_opd: "" });
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleUpdateOPD = async () => {
    if (!selectedOPD) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/opd/${selectedOPD.id_opd}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Gagal mengupdate data OPD");
      }

      const result = await response.json();
      console.log("Update success:", result);

      // Update data di state
      setOpdData((prev) =>
        prev.map((opd) =>
          opd.id_opd === selectedOPD.id_opd ? { ...opd, ...formData } : opd
        )
      );

      closeModal();

      triggerRefresh();

      AlertNotification(
        "Berhasil!",
        "Data OPD berhasil diupdate",
        "success",
        1000
      );
    } catch (error) {
      console.error("Error updating OPD:", error);
      AlertNotification("Gagal!", "Gagal mengupdate data OPD", "error", 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTambahOPD = async () => {
    // Validasi field required
    if (!formData.nama_opd?.trim()) {
      AlertNotification("Gagal!", "Nama OPD belum diisi", "error", 3000);
      return;
    }

    if (!formData.alamat_opd?.trim()) {
      AlertNotification("Gagal!", "Alamat OPD belum diisi", "error", 3000);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/opd`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        if (response.status === 409) {
          AlertNotification(
            "Gagal!",
            errorData.error || "Nama OPD ini sudah terdaftar.",
            "error",
            3000
          );
        } else {
          AlertNotification(
            "Gagal!",
            errorData.error || "Terjadi kesalahan di server.",
            "error",
            3000
          );
        }
        return;
      }

      const result = await response.json();
      console.log("Create success:", result);

      // Tambah data baru ke state
      setOpdData((prev) => [result, ...prev]);
      triggerRefresh();

      // Show success alert first
      AlertNotification(
        "Berhasil!",
        "Data OPD berhasil ditambahkan",
        "success",
        100
      );

      setTimeout(() => {
        closeModal();
      }, 100);
    } catch (error) {
      console.error("Error creating OPD:", error);
      AlertNotification(
        "Gagal!",
        "Gagal menambahkan data OPD",
        "error",
        300
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredOPDData.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredOPDData.length / itemsPerPage);

  // Handler untuk ganti page
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Reset ke page 1 ketika search berubah
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const columns: Columns<OPD>[] = [
    {
      fieldId: "no",
      label: "No",
      className: 'w-16',
      cellClassName: 'w-16 whitespace-nowrap',
      render: (_, __, ___, rowIndex) => (
        <span className="font-medium text-lg text-gray-700">
          {(rowIndex ?? 0) + 1 + (currentPage - 1) * itemsPerPage}
        </span>
      ),
    },
    {
      fieldId: "nama_opd",
      label: "Nama OPD",
    },
    {
      fieldId: "alamat_opd",
      label: "Alamat",
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      className: 'w-32',
      cellClassName: 'w-32 whitespace-nowrap',
      render: (item) => (
        <div className="flex items-center justify-center gap-2">
          <Button
            onClick={(e) => {
              e.stopPropagation(); // Mencegah onRowClick
              openModal(item, "detail");
            }}
            className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm flex items-center gap-1"
          >
            <FileText className="w-4 h-4" />
            Detail
          </Button>
          <Button
            onClick={(e) => {
              e.stopPropagation(); // Mencegah onRowClick
              openModal(item, "edit");
            }}
            className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white border transition-all shadow-sm flex items-center gap-1"
          >
            <Edit className="w-4 h-4" />
            Ubah
          </Button>
        </div>
      ),
    },
  ];

  useEffect(() => {
    async function fetchOPDData() {
      setIsLoading(true);

      try {
        const response = await fetch(`${apiUrl}/opd`, {
          credentials: "include",
        });

        console.log("Response status:", response.status);
        if (!response.ok) throw new Error("Gagal mengambil data OPD");

        const result = await response.json();
        console.log("API Response:", result);

        let data = result;

        if (result.data) {
          data = result.data;
        } else if (result.opd) {
          data = result.opd;
        } else if (Array.isArray(result)) {
          data = result;
        }

        // ✅ SORTING BERDASARKAN created_at DESCENDING (data terbaru di atas)
        const sortedData = (data || []).sort(
          (a: OPD, b: OPD) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );

        console.log("Processed and sorted data:", sortedData);
        setOpdData(sortedData);
      } catch (error) {
        console.error("Error fetching OPD data:", error);
        setOpdData([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchOPDData();
  }, [pathname]); // pathname dependency is fine

  return (
    <div className="p-2">
      {/* BREADCRUMB dengan icon house */}
      <div className="mb-6 -mt-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/pemda/dashboard"
                className="flex items-center gap-2 text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-6 h-6 text-gray-500 hover:text-black transition-colors duration-200" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Data OPD</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>

      {/* HEADER DI ATAS CARD */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Data OPD (Organisasi Perangkat Daerah)
        </h1>
        <p className="text-gray-600">
          Kelola data Organisasi Perangkat Daerah Kota Madiun
        </p>
      </div>

      {/* CONTENT */}
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              {/* SEARCH DI SISI KIRI */}
              <div className="flex-1 max-w-md">
                {/* Ganti dengan komponen Search Anda */}
                <Search
                  placeholder="Cari OPD..."
                  value={searchQuery} // Tambah state untuk search
                  onChange={(e) => setSearchQuery(e.target.value)} // Tambah handler untuk search
                />
              </div>

              {/* TOMBOL TAMBAH DI SISI KANAN */}
              <Button
                onClick={() => openModal(null, "tambah")}
                className="px-4 py-2 text-sm font-semibold rounded-md bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white border transition-all shadow-sm flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Tambah OPD
              </Button>
            </div>
          </CardHeader>

          <CardContent>
            <Table
              data={currentItems}
              columns={columns}
              isLoading={isLoading}
              emptyMessage={
                searchQuery
                  ? `Tidak ditemukan OPD dengan kata kunci "${searchQuery}"`
                  : "Tidak ada data OPD."
              }
              // Tambahkan onRowClick di sini jika ingin
              // onRowClick={(item) => openModal(item, "detail")}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              itemsPerPage={itemsPerPage}
            />
          </CardContent>
        </Card>
      </div>

      {/* Modal Detail */}
      <Modal
        isOpen={modalType === "detail" && selectedOPD !== null}
        onClose={closeModal}
        closeOnOverlayClick={false} // Tambahkan ini
        closeOnEsc={false}
        title="Detail OPD"
      >
        {selectedOPD && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nama OPD
              </label>
              <p className="text-gray-900 bg-gray-50 p-3 rounded-lg border">
                {selectedOPD.nama_opd}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alamat
              </label>
              <p className="text-gray-900 bg-gray-50 p-3 rounded-lg border">
                {selectedOPD.alamat_opd}
              </p>
            </div>
            <div className="flex justify-end pt-4">
              <button
                onClick={closeModal}
                className="px-4 py-2 text-sm font-semibold rounded-md bg-gradient-to-r from-gray-600 to-slate-800 hover:from-slate-700 hover:to-gray-500 text-white border transition-all shadow-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Edit */}
      <Modal
        isOpen={modalType === "edit" && selectedOPD !== null}
        onClose={closeModal}
        title="Edit OPD"
        closeOnOverlayClick={false} // Tambahkan ini
        closeOnEsc={false}
      >
        {selectedOPD && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nama OPD
              </label>
              <input
                type="text"
                name="nama_opd"
                value={formData.nama_opd}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alamat
              </label>
              <Textarea
                name="alamat_opd"
                value={formData.alamat_opd}
                onChange={handleInputChange}
                rows={3}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button
                onClick={closeModal}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-semibold rounded-md bg-gradient-to-r from-gray-600 to-slate-800 hover:from-slate-700 hover:to-gray-500 text-white border transition-all shadow-sm disabled:opacity-50"
              >
                Batal
              </Button>
              <Button
                onClick={handleUpdateOPD}
                disabled={isSubmitting}
                className="px-4 py-2 text-sm font-semibold rounded-md bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white border transition-all shadow-sm disabled:opacity-50 flex items-center gap-2"
              >
                {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal Tambah */}
      <Modal
        isOpen={modalType === "tambah"}
        onClose={closeModal}
        title="Tambah OPD Baru"
        closeOnOverlayClick={false} // Tambahkan ini
        closeOnEsc={false} // Tambahkan ini
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nama OPD
            </label>
            <input
              type="text"
              name="nama_opd"
              value={formData.nama_opd}
              onChange={handleInputChange}
              placeholder="Masukkan nama OPD"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Alamat
            </label>
            <Textarea
              name="alamat_opd"
              value={formData.alamat_opd}
              onChange={handleInputChange}
              placeholder="Masukkan alamat OPD"
              rows={3}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button
              onClick={closeModal}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-semibold rounded-md bg-gradient-to-r from-gray-600 to-slate-800 hover:from-slate-700 hover:to-gray-500 text-white border transition-all shadow-sm disabled:opacity-50"
            >
              Batal
            </Button>
            <button
              onClick={handleTambahOPD}
              disabled={isSubmitting}
              className="px-4 py-2 text-sm font-semibold rounded-md bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500 text-white border transition-all shadow-sm flex items-center gap-2"
              suppressHydrationWarning
            >
              {isSubmitting ? "Menambahkan..." : "Tambah OPD"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}