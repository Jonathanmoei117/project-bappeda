"use client";

import React from "react";
import { easeInOut, motion } from "framer-motion";
import PolygonBackground from "@/app/ui/PolygonBackground";
import { Card, CardHeader, CardTitle } from "@/app/ui/card";
import Image from "next/image";
import { ThreeDMarquee, MarqueeImage } from "@/app/ui/3d-marquee";

const images: MarqueeImage[] = [
  { src: "/bpd/1bg.png", alt: "Description 1" },
  { src: "/bpd/2bg.png", alt: "Description 2" },
  { src: "/bpd/3bg.png", alt: "Description 3" },
  { src: "/bpd/4bg.png", alt: "Description 4" },
  { src: "/bpd/5bg.png", alt: "Description 5" },
  { src: "/bpd/6bg.png", alt: "Description 6" },
  { src: "/bpd/7bg.png", alt: "Description 7" },
  { src: "/bpd/8bg.png", alt: "Description 8" },
  { src: "/bpd/9bg.png", alt: "Description 9" },
  { src: "/bpd/2bg.png", alt: "Description 10" },
  { src: "/bpd/7bg.png", alt: "Description 11" },
  { src: "/bpd/8bg.png", alt: "Description 12" },
  { src: "/bpd/5bg.png", alt: "Description 13" },
  { src: "/bpd/3bg.png", alt: "Description 14" },
  { src: "/bpd/2bg.png", alt: "Description 15" },
  { src: "/bpd/4bg.png", alt: "Description 16" },
  { src: "/bpd/5bg.png", alt: "Description 17" },
  { src: "/bpd/7bg.png", alt: "Description 18" },
  { src: "/bpd/8bg.png", alt: "Description 19" },
  { src: "/bpd/9bg.png", alt: "Description 20" }
];

const aboutCards = [
  {
    title: "Permohonan Magang",
    description:
      "Layanan pengajuan magang/praktek kerja bagi mahasiswa.",
    colSpan: "lg:col-span-1",
    rowSpan: "lg:row-span-1",
    gradient: { from: "#3B82F6", to: "#2563EB" },
    image: "/bpd/magang.png",
    imageAlt: "Permohonan Magang",
    showImage: true,
  },
  {
    title: "Surat Keterangan Usaha (SKU)",
    description:
      "Permohonan pembuatan Surat Keterangan Usaha bagi pelaku UMKM.",
    colSpan: "lg:col-span-1",
    rowSpan: "lg:row-span-1",
    gradient: { from: "#22C55E", to: "#16A34A" },
    image: "/bpd/izin usaha.png",
    imageAlt: "Surat Keterangan Usaha",
    showImage: true,
  },
  {
    title: "Surat Keterangan Tidak Mampu (SKTM)",
    description:
      "Pengajuan surat keterangan bagi masyarakat kurang mampu.",
    colSpan: "lg:col-span-1",
    rowSpan: "lg:row-span-1",
    gradient: { from: "#F59E0B", to: "#D97706" },
    image: "/bpd/ktm.png",
    imageAlt: "Surat Keterangan Tidak Mampu",
    showImage: true,
  },
  {
    title: "Permohonan Data & Informasi Publik",
    description:
      "Layanan permintaan data sesuai UU Keterbukaan Informasi Publik.",
    colSpan: "lg:col-span-1",
    rowSpan: "lg:row-span-1",
    gradient: { from: "#EC4899", to: "#DB2777" },
    image: "/bpd/Shiny Happy.png",
    imageAlt: "Permohonan Data & Informasi Publik",
    showImage: true,
  },
  {
    title: "Pengajuan Surat Rekomendasi",
    description:
      "Permohonan surat rekomendasi kegiatan, penelitian, bantuan, dll.",
    colSpan: "lg:col-span-1",
    rowSpan: "lg:row-span-1",
    gradient: { from: "#8B5CF6", to: "#7C3AED" },
    image: "/bpd/rekomen.png",
    imageAlt: "Pengajuan Surat Rekomendasi",
    showImage: true,
  },
  {
    title: "Ajukan Permohonan Lainnya",
    description:
      "Tidak menemukan kebutuhan layanan yang Anda cari? Ajukan permohonan lainnya.",
    colSpan: "lg:col-span-2",
    rowSpan: "lg:row-span-1",
    gradient: { from: "#14B8A6", to: "#0D9488" },
    image: "/bpd/tanya.png",
    imageAlt: "Ajukan Permohonan Lainnya",
    showImage: true,
  },
  {
    title: "Pelayanan Pariwisata & Kebudayaan",
    description:
      "Layanan informasi, promosi, dan pengembangan destinasi wisata serta pelestarian budaya daerah.",
    colSpan: "lg:col-span-1",
    rowSpan: "lg:row-span-1",
    gradient: { from: "#F97316", to: "#EA580C" },
    image: "/bpd/pariwisata.png",
    imageAlt: "Pelayanan Pariwisata dan Kebudayaan",
    showImage: true,
  },
  {
    title: "Pelayanan Kesehatan",
    description: "Layanan kesehatan masyarakat di fasilitas kesehatan daerah.",
    colSpan: "lg:col-span-1",
    gradient: { from: "#EF4444", to: "#DC2626" },
    image: "/bpd/kesehatan.png",
    imageAlt: "Pelayanan Kesehatan",
  },
  {
    title: "Pelayanan Pendidikan",
    description: "Layanan pendidikan dan bantuan belajar untuk masyarakat.",
    colSpan: "lg:col-span-1",
    gradient: { from: "#3B82F6", to: "#1D4ED8" },
    image: "/bpd/pendidikan.png",
    imageAlt: "Pelayanan Pendidikan",
  },
  {
    title: "Pelayanan Sosial",
    description: "Layanan bantuan dan pendampingan sosial untuk masyarakat.",
    colSpan: "lg:col-span-1",
    gradient: { from: "#10B981", to: "#059669" },
    image: "/bpd/sosial.png",
    imageAlt: "Pelayanan Sosial",
  },
  {
    title: "Pelayanan Infrastruktur",
    description: "Layanan perbaikan dan pemeliharaan fasilitas umum.",
    colSpan: "lg:col-span-1",
    gradient: { from: "#6B7280", to: "#4B5563" },
    image: "/bpd/infrastruktur.png",
    imageAlt: "Pelayanan Infrastruktur",
  },
];

const containerMotion = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: easeInOut,
    },
  },
};

export default function LayananPengajuanLandingPage() {
  return (
    <div className="relative w-full min-h-screen py-20 overflow-hidden">

      {/* Background */}
      <div className="fixed inset-0 -z-50 bg-gradient-to-br from-[#f2fcfe] to-[#1c92d2]">
        <PolygonBackground />
      </div>

      {/* Section 1: Tentang Aplikasi */}
      <section id="tentang" className="py-2">
        <div className="px-4 py-16 mx-auto sm:max-w-xl md:max-w-full lg:max-w-screen-xl md:px-24 lg:px-8 lg:py-20">

          {/* Header Section */}
          <div className="text-center mb-8 lg:mb-12">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-3"
            >
              Sistem Informasi Pelayanan Publik
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                Kota Madiun
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-base md:text-lg text-gray-700 max-w-2xl mx-auto"
            >
              SIPP adalah platform digital yang memudahkan masyarakat mengajukan permohonan
              layanan publik secara online dengan proses yang cepat, transparan, dan terintegrasi.
            </motion.p>
          </div>

          {/* Konten dua kolom dengan layout yang rapi */}
          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
            {/* Bagian kiri: Langkah-langkah - DIBUAT LEBIH KOMPAK */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="lg:w-1/2 flex flex-col"
            >
              <Card className="relative bg-white border border-gray-200 shadow-md hover:shadow-lg transition-all duration-300 rounded-xl overflow-hidden hover:scale-[1.02] flex-1">

                {/* Accent Border Top - Gradient Biru */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-blue-700"></div>

                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-3">
                  <div
                    className="absolute inset-0"
                    style={{
                      background: `linear-gradient(45deg, #3B82F6 25%, transparent 25%), linear-gradient(-45deg, #1D4ED8 25%, transparent 25%)`,
                      backgroundSize: '15px 15px',
                    }}
                  />
                </div>

                <div className="relative z-10 h-full flex flex-col">
                  <CardHeader className="p-0 pt-4 px-5">
                    <CardTitle className="flex flex-col items-center gap-3 text-gray-900">
                      {/* Icon dengan Background Subtle */}
                      <div
                        className="flex items-center justify-center w-10 h-10 rounded-lg"
                        style={{
                          background: `linear-gradient(135deg, #3B82F615, #1D4ED815)`,
                          border: `1px solid #3B82F630`,
                        }}
                      >
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                        </svg>
                      </div>
                      <span className="text-lg font-bold text-center">Langkah-Langkah Pengajuan</span>
                    </CardTitle>
                  </CardHeader>

                  <div className="relative z-10 space-y-3 px-5 py-3 flex-1">
                    {/* Langkah 1 */}
                    <div className="flex items-start">
                      <div className="flex-shrink-0 mr-3">
                        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 text-white font-bold text-xs shadow-sm">
                          1
                        </div>
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-sm text-gray-800 mb-1">Ajukan Permohonan</h4>
                        <p className="text-gray-700 text-xs text-justify leading-relaxed">
                          Klik menu <span className="font-semibold text-blue-600">Layanan</span> untuk mengisi formulir pengajuan sesuai kebutuhan.
                        </p>
                      </div>
                    </div>

                    {/* Langkah 2 */}
                    <div className="flex items-start">
                      <div className="flex-shrink-0 mr-3">
                        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-r from-green-500 to-green-600 text-white font-bold text-xs shadow-sm">
                          2
                        </div>
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-sm text-gray-800 mb-1">Isi Data Lengkap</h4>
                        <p className="text-gray-700 text-xs text-justify leading-relaxed">
                          Masukkan data diri dengan benar dan lengkap sesuai form yang disediakan.
                        </p>
                      </div>
                    </div>

                    {/* Langkah 3 */}
                    <div className="flex items-start">
                      <div className="flex-shrink-0 mr-3">
                        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 text-white font-bold text-xs shadow-sm">
                          3
                        </div>
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-sm text-gray-800 mb-1">Lampirkan Dokumen</h4>
                        <p className="text-gray-700 text-xs text-justify leading-relaxed">
                          Tambahkan dokumen pendukung seperti KTP, KK, atau surat pengantar.
                        </p>
                      </div>
                    </div>

                    {/* Langkah 4 */}
                    <div className="flex items-start">
                      <div className="flex-shrink-0 mr-3">
                        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold text-xs shadow-sm">
                          4
                        </div>
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-sm text-gray-800 mb-1">Kirim & Tunggu Konfirmasi</h4>
                        <p className="text-gray-700 text-xs text-justify leading-relaxed">
                          Anda akan menerima konfirmasi melalui WhatsApp atau Email untuk status permohonan.
                        </p>
                      </div>
                    </div>

                    {/* Langkah 5 */}
                    <div className="flex items-start">
                      <div className="flex-shrink-0 mr-3">
                        <div className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-white font-bold text-xs shadow-sm">
                          ☆
                        </div>
                      </div>
                      <div className="flex-grow">
                        <h4 className="font-bold text-sm text-gray-800 mb-1">Beri Penilaian</h4>
                        <p className="text-gray-700 text-xs text-justify leading-relaxed">
                          Berikan penilaian terhadap pelayanan petugas untuk membantu meningkatkan kualitas layanan.
                          <a href="/rating" className="text-blue-600 hover:text-blue-800 hover:underline ml-1">
                            klik di sini
                          </a>
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Catatan di bagian bawah */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    className="relative z-10 mt-2 pt-3 px-5 pb-4 border-t border-gray-200"
                  >
                    <p className="text-xs text-gray-600">
                      <span className="font-semibold text-gray-800">Proses Verifikasi:</span> Permohonan Anda akan diverifikasi oleh petugas terkait sebelum diproses lebih lanjut.
                    </p>
                  </motion.div>
                </div>
              </Card>
            </motion.div>

            {/* Bagian kanan: Animasi */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="lg:w-1/2"
            >
              <div className="scale-100 lg:scale-110 transform origin-center">
                <ThreeDMarquee images={images} cols={5} />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section 2: Layanan SIPP - Design with Medium Image on Top */}
      <section className="py-16">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Judul */}
          <div className="text-center mb-12">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-5xl font-bold text-gray-900 mb-4"
            >
              Layanan SIPP
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-gray-600 text-lg md:text-xl max-w-3xl mx-auto"
            >
              Akses berbagai layanan publik secara online dengan mudah dan cepat
            </motion.p>
          </div>

          {/* GRID CARD - Medium Image on Top Design */}
          <motion.div
            variants={containerMotion}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          >
            {aboutCards.map((card, index) => (
              <motion.div
                key={index}
                variants={cardVariants}
                className={`${card.colSpan} ${card.rowSpan}`}
              >
                {/* Card dengan gambar di atas dan teks di bawah */}
                <Card className="group relative w-full h-full bg-white border border-gray-200/70 shadow-sm hover:shadow-xl transition-all duration-300 rounded-2xl overflow-hidden hover:scale-[1.02] hover:border-gray-300">

                  {/* Accent Border Top */}
                  <div
                    className="absolute top-0 left-0 right-0 h-1.5"
                    style={{
                      background: `linear-gradient(90deg, ${card.gradient.from}, ${card.gradient.to})`,
                    }}
                  />

                  {/* Container utama */}
                  <div className="flex flex-col h-full">
                    {/* Bagian Gambar - Medium Size */}
                    <div className="relative h-40 bg-gradient-to-br from-gray-50 to-white overflow-hidden">
                      {card.image && (
                        <>
                          {/* Background gradient subtle */}
                          <div className="absolute inset-0 opacity-10"
                            style={{
                              background: `linear-gradient(135deg, ${card.gradient.from}, ${card.gradient.to})`,
                            }}
                          />

                          {/* Gambar utama */}
                          <div className="relative h-full w-full flex items-center justify-center p-6">
                            <div className="relative w-full h-full max-w-[180px] max-h-[140px] mx-auto">
                              <Image
                                src={card.image}
                                alt={card.imageAlt || card.title}
                                fill
                                className="object-contain transition-transform duration-500 group-hover:scale-110"
                                sizes="(max-width: 768px) 180px, 180px"
                              />
                            </div>
                          </div>

                          {/* Overlay effect */}
                          <div className="absolute inset-0 bg-gradient-to-t from-white/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                          {/* Corner accent */}
                          <div className="absolute top-3 right-3 w-6 h-6 rounded-full"
                            style={{
                              background: `radial-gradient(circle, ${card.gradient.from}40, transparent)`,
                            }}
                          />
                        </>
                      )}
                    </div>

                    {/* Bagian Konten Teks */}
                    <div className="p-5 flex-grow flex flex-col">
                      {/* Title */}
                      <div className="mb-3 flex-grow">
                        <h3 className="text-lg font-bold text-gray-900 text-center line-clamp-2 group-hover:text-gray-800 transition-colors">
                          {card.title}
                        </h3>
                      </div>

                      {/* Description */}
                      <div className="mb-4">
                        <p className="text-gray-600 text-sm leading-relaxed text-center line-clamp-3 group-hover:text-gray-700 transition-colors">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Section 3: Layanan Kami */}
      <section className="py-10">
        <div className="px-4 py-16 mx-auto sm:max-w-xl md:max-w-full lg:max-w-screen-xl md:px-24 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-2 text-justify">
            {/* Gambar di Kiri */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center justify-center -mx-4 lg:pr-8 order-2 lg:order-1"
            >
              <div className="flex flex-col items-start px-3">
                <div className="relative mb-6 rounded shadow-lg h-28 sm:h-48 xl:h-56 w-28 sm:w-48 xl:w-56">
                  <Image
                    src="/bpd/bps.png"
                    alt="Tim profesional"
                    fill
                    className="object-cover rounded"
                    sizes="(max-width: 640px) 112px, (max-width: 1280px) 192px, 224px"
                  />
                </div>
                <div className="relative w-20 h-20 rounded shadow-lg sm:h-32 xl:h-40 sm:w-32 xl:w-40">
                  <Image
                    src="/bpd/dindik.png"
                    alt="Layanan digital"
                    fill
                    className="object-cover rounded"
                    sizes="(max-width: 640px) 80px, (max-width: 1280px) 128px, 160px"
                  />
                </div>
              </div>
              <div className="px-3">
                <div className="relative bg-white rounded shadow-lg sm:h-64 xl:h-80 sm:w-64 xl:w-80">
                  <Image
                    src="/bpd/bapenda.png"
                    alt="Layanan digital"
                    fill
                    className="object-contain rounded"
                    sizes="(max-width: 640px) 160px, (max-width: 1280px) 256px, 320px"
                  />
                </div>
              </div>
            </motion.div>

            {/* Tulisan di Kanan */}
            <div className="flex flex-col justify-center md:pl-8 xl:pl-0 lg:max-w-lg order-1 lg:order-2">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-xl mb-6"
              >
                <h2 className="max-w-lg mb-6 font-sans text-3xl font-bold tracking-tight text-center text-gray-900 sm:text-4xl sm:leading-none">
                  Layanan Terpadu
                  <br className="hidden md:block" />
                  untuk{' '}
                  <span className="inline-block text-center text-blue-600">
                    Kebutuhan Anda
                  </span>
                </h2>
                <p className="text-base text-gray-700 md:text-lg">
                  SIPP ini terhubung langsung dengan seluruh Organisasi Perangkat Daerah (OPD) di Kota Madiun. Anda dapat mengajukan kebutuhan layanan sesuai dengan instansi OPD yang dituju, dengan proses digital yang terintegrasi untuk mempermudah administrasi dan mempercepat waktu penyelesaian.
                </p>
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
              >
                <a
                  href="/layanan"
                  aria-label=""
                  className="inline-flex items-center font-semibold transition-colors duration-200 text-blue-600 hover:text-blue-800 text-lg"
                >
                  Ajukan Keperluan Layanan Anda
                  <svg
                    className="inline-block w-4 ml-2"
                    fill="currentColor"
                    viewBox="0 0 12 12"
                  >
                    <path d="M9.707,5.293l-5-5A1,1,0,0,0,3.293,1.707L7.586,6,3.293,10.293a1,1,0,1,0,1.414,1.414l5-5A1,1,0,0,0,9.707,5.293Z" />
                  </svg>
                </a>
              </motion.div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}