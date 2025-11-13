 "use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Table, Columns } from "@/components/table/table";
import { JenisPelayanan } from "@/types/layanan";
import { useLayananStore } from "@/types/layananStore";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/app/ui/card";
import { FileText, CheckCircle, XCircle, Clock, House } from "lucide-react";
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator, BreadcrumbPage } from "@/app/ui/breadcrumb";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

export default function LaporanPage() {
  const [layananData, setLayananData] = useState<JenisPelayanan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { isTableVisible, selectedOpd, selectedYear } = useLayananStore();
  const router = useRouter();
  const pathname = usePathname();
  const idOpd = selectedOpd?.id_opd ?? null;
  const year = selectedYear ?? null;

  useEffect(() => {
    async function fetchLayananData() {
      setIsLoading(true);
      // Beri sedikit jeda agar loading state terlihat
      await new Promise((resolve) => setTimeout(resolve, 600));

      // Pastikan hanya fetch bila tabel aktif dan OPD + tahun terpilih
      if (!isTableVisible || !idOpd || !year) {
        setLayananData([]);
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `${apiUrl}/standar-pelayanan/opd/${idOpd}`,
          { credentials: "include" }
        );
        if (!response.ok) throw new Error("Gagal mengambil data");

        const result = await response.json();
        // Filter data berdasarkan tahun yang dipilih di dashboard
        const filteredByYear = (result.data || []).filter((item: any) => {
          const itemYear = new Date(item.created_at).getFullYear();
          return itemYear === year;
        });

        setLayananData(filteredByYear);
      } catch (error) {
        console.error(error);
        setLayananData([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchLayananData();
  }, [isTableVisible, idOpd, year, pathname]);

  const columns: Columns<JenisPelayanan>[] = [
    {
      fieldId: "no",
      label: "No",
      render: (_, __, ___, rowIndex) => (
        <span className="font-medium text-lg text-gray-700">
          {(rowIndex ?? 0) + 1}
        </span>
      ),
    },
    { fieldId: "nama_standar", label: "Nama Standar" },
    {
      fieldId: "status_validasi",
      label: "Status Validasi",
      render: (item) => {
        const status = item.status_validasi || "Menunggu Validasi";
        let color, icon;
        if (status === "Disetujui") {
          color = "bg-green-100 text-green-800";
          icon = <CheckCircle className="w-4 h-4 mr-1.5" />;
        } else if (status === "Ditolak") {
          color = "bg-red-100 text-red-800";
          icon = <XCircle className="w-4 h-4 mr-1.5" />;
        } else {
          color = "bg-yellow-100 text-yellow-800";
          icon = <Clock className="w-4 h-4 mr-1.5" />;
        }
        return (
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${color}`}
          >
            {icon}
            {status}
          </span>
        );
      },
    },
    {
      fieldId: "aksi",
      label: "Aksi",
      render: (item) => (
        <div className="flex items-center justify-center">
          <button
            onClick={() =>
              router.push(
                `/pemda/dashboard/laporan/detail/${item.id_jenis_pelayanan}`
              )
            }
            className="px-3.5 py-1.5 text-[13px] font-semibold rounded-md bg-gradient-to-r from-gray-100 to-gray-300 hover:from-gray-200 hover:to-gray-400 text-gray-700 border transition-all shadow-sm flex items-center gap-1"
          >
            <FileText className="w-4 h-4" />
            Detail
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-2">
    <div className="space-y-4">
      <div className="mb-12 -mt-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink
                href="/pemda/dashboard"
                className="flex items-center gap-2 text-gray-700 hover:text-black transition-colors duration-200"
              >
                <House className="w-6 h-6 text-gray-600 hover:text-black transition-colors duration-200" />
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Laporan</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            Laporan Standar Pelayanan
          </CardTitle>
          <CardDescription className="text-gray-600">
            Berikut adalah daftar semua standar pelayanan berdasarkan OPD dan
            Tahun yang dipilih.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <h2 className="text-xl font-semibold mb-2">
            Daftar Laporan {selectedOpd ? `: ${selectedOpd.nama_opd}` : ""}
          </h2>
          <Table
            data={layananData}
            columns={columns}
            isLoading={isLoading}
            emptyMessage={
              isTableVisible
                ? "Tidak ada data laporan untuk OPD dan tahun ini."
                : "Pilih OPD dan Tahun, lalu aktifkan tabel untuk melihat laporan."
            }
          />
        </CardContent>
      </Card>
    </div>
  </div>
  );
}
