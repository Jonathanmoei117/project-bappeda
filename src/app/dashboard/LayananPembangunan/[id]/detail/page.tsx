"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Cookies from "js-cookie";
import { Card, CardContent, CardHeader, CardTitle } from "@/app/ui/card";
import { Button } from "@/app/ui/button";

interface LayananPembangunan {
  id: number;
  judul_kegiatan: string;
  nama_pemohon: string;
  instansi_pemohon: string;
  deskripsi: string;
  created_at: string;
  status_validasi: string;
  keterangan_validasi?: string; 
}

export default function DetailLayananPembangunanPage() {
  const { id } = useParams();
  const [data, setData] = useState<LayananPembangunan | null>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // 🔑 Ambil token dari cookies atau localStorage
    const cookieToken = Cookies.get("jwt_token");
    const localToken = localStorage.getItem("jwt_token");
    const savedToken = cookieToken || localToken;

    console.log("🔑 Token ditemukan:", savedToken);
    setToken(savedToken);

    if (!savedToken) {
      setLoading(false);
      return;
    }

    const fetchDetail = async () => {
      try {
        const apiUrl =
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api";

        const res = await fetch(`${apiUrl}/layanan/pembangunan/${id}`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${savedToken}`,
          },
        });

        if (!res.ok) throw new Error("Gagal mengambil data");

        const json = await res.json();
        setData(json.data || json);
      } catch (err) {
        console.error("❌ Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchDetail();
  }, [id]);

  if (!token) {
    return (
      <div className="p-6 text-red-500">
        ⚠️ Token tidak ditemukan. Silakan login ulang.
        <div className="mt-3 text-gray-600">
          Token saat ini: {token ?? "null"}
        </div>
        <Button variant="outline" onClick={() => history.back()} className="mt-4">
          ← Kembali
        </Button>
      </div>
    );
  }

  if (loading)
    return <div className="p-6 text-gray-600">Loading...</div>;
  if (!data)
    return <div className="p-6 text-red-500">Data tidak ditemukan.</div>;

  // 🌈 Tentukan warna berdasarkan status validasi
  const statusColor =
    data.status_validasi === "Disetujui"
      ? "text-green-600"
      : data.status_validasi === "Ditolak"
      ? "text-red-600"
      : "text-gray-700";

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Detail Layanan Pembangunan</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div><strong>ID:</strong> {data.id}</div>
          <div><strong>Judul Kegiatan:</strong> {data.judul_kegiatan}</div>
          <div><strong>Nama Pemohon:</strong> {data.nama_pemohon}</div>
          <div><strong>Instansi Pemohon:</strong> {data.instansi_pemohon}</div>
          <div><strong>Deskripsi:</strong> {data.deskripsi || "-"}</div>
          <div><strong>Tanggal Pengajuan:</strong> {new Date(data.created_at).toLocaleDateString("id-ID")}</div>

          {/* ✅ Status validasi dengan warna */}
          <div>
            <strong>Status Validasi:</strong>{" "}
            <span className={statusColor}>{data.status_validasi}</span>
          </div>

          {/* ✅ Tampilkan keterangan hasil validasi */}
          {(data.status_validasi === "Disetujui" || data.status_validasi === "Ditolak") && (
            <div className="bg-gray-50 border rounded-lg p-3 mt-2">
              <strong>Keterangan Hasil Validasi:</strong>
              <p className="text-gray-700 mt-1">
                {data.keterangan_validasi || "Tidak ada keterangan"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Button variant="outline" onClick={() => history.back()}>
        ← Kembali
      </Button>
    </div>
  );
}
