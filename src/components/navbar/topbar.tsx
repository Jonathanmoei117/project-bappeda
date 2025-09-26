"use client";

import { useState } from "react";

export default function Topbar() {
  const [opd, setOpd] = useState("");
  const [tahun, setTahun] = useState("");

  return (
    <div className="mt-4 w-full bg-teal-600 rounded-md border-b px-6 py-3 flex justify-between items-center">
      <h1 className="text-xl font-bold text-white">Dashboard Bappeda</h1>
      <div className="flex gap-4 items-center">
        <select
          value={opd}
          onChange={(e) => setOpd(e.target.value)}
          className="border p-2 rounded bg-teal-600 text-white"
        >
          <option value="">Pilih OPD</option>
          <option value="dinas1">Dinas Pendidikan</option>
          <option value="dinas2">Dinas Kesehatan</option>
          <option value="dinas3">Dinas PU</option>
        </select>

        <select
          value={tahun}
          onChange={(e) => setTahun(e.target.value)}
          className="border p-2 rounded bg-teal-600 text-white"
        >
          <option value="">Pilih Tahun</option>
          <option value="2024">2024</option>
          <option value="2025">2025</option>
          <option value="2026">2026</option>
        </select>

        <button className="px-4 py-2 rounded bg-teal-600 border text-white hover:bg-white hover:text-black transition">
          Aktifasi
        </button>
      </div>
    </div>
  );
}
