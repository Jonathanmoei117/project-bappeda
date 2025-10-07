"use client";

import React, { useEffect, useState, useMemo } from "react";
import toast, { Toaster } from "react-hot-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/app/ui/card";
import { Button } from "@/app/ui/button";
import { Textarea } from "@/app/ui/textarea";
import { LayananInformasiPengaduan } from "@/types/layanan";
import { Eye, FileCheck, FileX } from "lucide-react";
import { cn } from "@/lib/utils";
import { Table } from "@/components/table/table";
import Search from "@/components/search/search";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

// =======================================================
// STATUS BADGE
// =======================================================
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
// MODAL KONFIRMASI
// =======================================================
const ConfirmationModal = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
    <div className="bg-white rounded-lg shadow-xl w-full max-w-md m-4">
      <div className="p-6 border-b">
        <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
      </div>
      <div className="p-6">{children}</div>
    </div>
  </div>
);

// =======================================================
// HALAMAN UTAMA
// =======================================================
export default function LayananAdminPage() {
  const router = useRouter();
  const [data, setData] = useState<LayananInformasiPengaduan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<LayananInformasiPengaduan | null>(null);
  const [validationAction, setValidationAction] = useState<"Terima" | "Tolak" | null>(null);
  const [keterangan, setKeterangan] = useState("");

  // =======================================================
  // FETCH DATA
  // =======================================================
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const token = Cookies.get("jwt_token");
        if (!token) throw new Error("Token tidak ditemukan. Silakan login kembali.");

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";
        const res = await fetch(`${apiUrl}/layanan/informasi`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 401) {
          Cookies.remove("jwt_token");
          router.push("/login");
          throw new Error("Sesi Anda telah berakhir. Silakan login kembali.");
        }

        if (!res.ok) throw new Error("Gagal mengambil data dari server");
        const result: LayananInformasiPengaduan[] = await res.json();
        result.sort((a, b) => a.id - b.id);
        setData(Array.isArray(result) ? result : []);
      } catch (err) {
        toast.error("Gagal mengambil data layanan.");
        console.error("Fetch error:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [router]);

  // =======================================================
  // MODAL VALIDASI
  // =======================================================
  const handleOpenModal = (item: LayananInformasiPengaduan, action: "Terima" | "Tolak") => {
    setSelectedItem(item);
    setValidationAction(action);
    setKeterangan(item.keterangan_validasi || "");
    setModalOpen(true);
  };

  // =======================================================
  // KONFIRMASI VALIDASI
  // =======================================================
  const handleConfirmValidation = async () => {
    if (!selectedItem || !validationAction) return;

    const toastId = toast.loading("Memproses validasi...");
    const statusValidasi = validationAction === "Terima" ? "Disetujui" : "Ditolak";
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

    try {
      const token = Cookies.get("jwt_token");
      if (!token) throw new Error("Token tidak ditemukan. Silakan login kembali.");

      const response = await fetch(`${apiUrl}/layanan/informasi/${selectedItem.id}/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // ✅ Tambahkan token
        },
        body: JSON.stringify({
          status_validasi: statusValidasi,
          keterangan_validasi: keterangan,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        console.error("❌ Response error:", result);
        throw new Error(result.message || "Gagal memvalidasi layanan.");
      }

      toast.success("Layanan berhasil divalidasi!", { id: toastId });

      // ✅ Update data di frontend
      setData((prev) =>
        prev.map((item) =>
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
      console.error("❌ Error:", error);
    } finally {
      setModalOpen(false);
    }
  };

  // =======================================================
  // SEARCH FILTER
  // =======================================================
  const filteredData = useMemo(
    () =>
      data.filter(
        (item) =>
          item.judul_kegiatan.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.nama_pemohon.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.instansi_pemohon.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [data, searchQuery]
  );

  // =======================================================
  // TABEL KOLOM
  // =======================================================
  const columns = useMemo(
    () => [
      { fieldId: "id", label: "No" },
      {
        fieldId: "judul_kegiatan",
        label: "Judul Kegiatan",
        render: (row: LayananInformasiPengaduan) => (
          <span className="font-medium text-gray-800">{row.judul_kegiatan}</span>
        ),
      },
      { fieldId: "nama_pemohon", label: "Nama Pemohon" },
      { fieldId: "instansi_pemohon", label: "Instansi" },
      {
        fieldId: "created_at",
        label: "Tanggal Pengajuan",
        render: (row: LayananInformasiPengaduan) =>
          new Date(row.created_at).toLocaleDateString("id-ID"),
      },
      {
        fieldId: "status_validasi",
        label: "Status Validasi",
        render: (row: LayananInformasiPengaduan) => <StatusBadge status={row.status_validasi} />,
      },
      {
        fieldId: "action",
        label: "Aksi",
        render: (row: LayananInformasiPengaduan) => (
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" asChild>
              <a href={`/dashboard/LayananInformasiPengaduan/${row.id}/detail`}>
                <Eye size={14} className="mr-1.5" /> Detail
              </a>
            </Button>
            {row.status_validasi === "Menunggu Validasi" && (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-green-600 border-green-300 hover:bg-green-50 hover:text-green-700"
                  onClick={() => handleOpenModal(row, "Terima")}
                >
                  <FileCheck size={14} className="mr-1.5" /> Terima
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 border-red-300 hover:bg-red-50 hover:text-red-700"
                  onClick={() => handleOpenModal(row, "Tolak")}
                >
                  <FileX size={14} className="mr-1.5" /> Tolak
                </Button>
              </>
            )}
          </div>
        ),
      },
    ],
    []
  );

  // =======================================================
  // RETURN
  // =======================================================
  return (
    <div className="w-full min-h-screen p-4 md:p-6 lg:p-8">
      <Toaster position="top-center" />

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Daftar Layanan Pengaduan</CardTitle>
          <CardDescription>
            Cari, lihat, dan validasi pengajuan layanan yang masuk.
          </CardDescription>
          <div className="pt-4">
            <Search
              placeholder="Cari berdasarkan judul, pemohon, atau instansi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardHeader>

        <CardContent>
          <Table data={filteredData} columns={columns} isLoading={isLoading} />
        </CardContent>

        <CardFooter className="text-xs text-gray-500">
          Menampilkan {filteredData.length} dari {data.length} total data.
        </CardFooter>
      </Card>

      {isModalOpen && selectedItem && (
        <ConfirmationModal title={`Konfirmasi Aksi: ${validationAction} Pengajuan`}>
          <p className="text-sm text-gray-600 mb-4">
            Anda akan <strong>{validationAction?.toLowerCase()}</strong> pengajuan dengan judul{" "}
            <span className="font-semibold">"{selectedItem.judul_kegiatan}"</span>.
          </p>
          <label htmlFor="keterangan" className="block text-sm font-medium text-gray-700 mb-1">
            Keterangan / Alasan
          </label>
          <Textarea
            id="keterangan"
            rows={3}
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
          />
          <div className="flex justify-end gap-3 mt-5">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={handleConfirmValidation}
              className={cn(
                validationAction === "Terima" && "bg-green-600 hover:bg-green-700",
                validationAction === "Tolak" && "bg-red-600 hover:bg-red-700"
              )}
            >
              Ya, Konfirmasi
            </Button>
          </div>
        </ConfirmationModal>
      )}
    </div>
  );
}
