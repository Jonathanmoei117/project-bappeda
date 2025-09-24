"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Table, Columns } from "@/components/table/table";
import { IoCreate } from "react-icons/io5";
import { LayananAdministrasi } from "@/types/layanan";

const StatusBadge = ({ status }: { status: string }) => {
  const base = "px-2.5 py-1 text-xs font-semibold rounded-full";
  let color = "";
  switch (status) {
    case "Disetujui": color = "bg-green-100 text-green-800"; break;
    case "Ditolak": color = "bg-red-100 text-red-800"; break;
    default: color = "bg-yellow-100 text-yellow-800";
  }
  return <span className={`${base} ${color}`}>{status}</span>;
};

export default function LayananAdminPage() {
  const [data, setData] = useState<LayananAdministrasi[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/layanan-administrasi`);
        const result = await res.json();
        setData(Array.isArray(result) ? result : []);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredData = data.filter(
    (item) =>
      item.nama_pemohon.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nama_instansi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.jenis_fasilitasi.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const columns: Columns<LayananAdministrasi>[] = [
    { fieldId: "jenis_fasilitasi", label: "Jenis Fasilitasi" },
    { fieldId: "nama_pemohon", label: "Nama Pemohon" },
    { fieldId: "nama_instansi", label: "Instansi" },
    { fieldId: "status_permohonan", label: "Status Permohonan" },
    {
      fieldId: "status_validasi",
      label: "Status Validasi",
      render: (row) => <StatusBadge status={row.status_validasi} />,
    },
    {
      fieldId: "action",
      label: "Aksi",
      render: (row) => (
        <button
          className="px-3 py-1 text-sm text-white bg-blue-500 rounded hover:bg-blue-600"
          onClick={() => router.push(`/dashboard/LayananAdministrasi/${row.id}/edit`)}
        >
          Edit
        </button>
      ),
    },
  ];

  return (
    <div className="max-w-screen-xl min-h-screen flex flex-col p-6 lg:p-8 bg-gray-50">
      <h1 className="text-3xl font-bold mb-6">Daftar Layanan Administrasi</h1>

      <div className="flex justify-between items-center mb-5">
        <input
          type="text"
          placeholder="Cari layanan..."
          className="border px-4 py-2 rounded"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button
          type="button"
          className="py-2 px-4 inline-flex items-center gap-x-2 text-sm font-medium rounded-lg border border-transparent bg-blue-600 text-white hover:bg-blue-700"
          onClick={() => router.push("/dashboard/LayananAdministrasi/tambah")}
        >
          Tambah Data
          <IoCreate />
        </button>
      </div>

      <Table data={filteredData} columns={columns} isLoading={loading} />
    </div>
  );
}
