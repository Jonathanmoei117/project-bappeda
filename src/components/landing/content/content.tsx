"use client";

import React from "react";
import { easeInOut, motion } from "framer-motion";
import {
  Target,
  Eye,
  Users,
  BookOpen,
  CheckCircle,
  ClipboardList,
} from "lucide-react";
import PolygonBackground from "@/app/ui/PolygonBackground";
import { Card, CardHeader, CardTitle, CardDescription } from "@/app/ui/card";
import Image from "next/image";
import { ThreeDMarquee, MarqueeImage } from "@/app/ui/3d-marquee"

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

// ======================== DATA KARTU (Layout Baru) ========================
const aboutCards = [
  {
    icon: <Target className="w-6 h-6" />,
    title: "Visi Kami",
    description:
      "Menjadi platform pengajuan digital terdepan di Indonesia, memberikan kemudahan akses layanan publik dan swasta bagi seluruh masyarakat.",
    colSpan: "lg:col-span-1",
    rowSpan: "lg:row-span-1",
    gradient: { from: "#6366F1", to: "#A855F7" }, // Indigo -> Purple
  },
  {
    icon: <Eye className="w-6 h-6" />,
    title: "Misi Kami",
    description:
      "Menyediakan sistem pengajuan yang cepat, transparan, dan terintegrasi penuh, serta terus berinovasi untuk menyederhanakan birokrasi.",
    colSpan: "lg:col-span-1",
    rowSpan: "lg:row-span-1",
    gradient: { from: "#EC4899", to: "#D946EF" }, // Pink -> Fuchsia
  },
  {
    icon: <BookOpen className="w-6 h-6" />,
    title: "Definisi",
    description:
      "Sebuah ekosistem digital terpadu yang memungkinkan pengguna untuk mengajukan berbagai permohonan secara online dengan proses yang cepat, aman, dan efisien.",
    colSpan: "lg:col-span-2", // Kartu besar
    rowSpan: "lg:row-span-2", // Kartu besar
    gradient: { from: "#06B6D4", to: "#8B5CF6" }, // Cyan -> Violet
    image: "/bpd/3bg.png", // Tambahkan gambar
  },
  {
    icon: <ClipboardList className="w-6 h-6" />,
    title: "Standar Pelayanan Publik",
    description:
      "Seluruh layanan kami mengacu pada regulasi pemerintah yang berlaku, menjamin akuntabilitas, kepastian waktu, dan kemudahan akses bagi semua.",
    colSpan: "lg:col-span-2", // Kartu besar
    rowSpan: "lg:row-span-2", // Kartu besar
    gradient: { from: "#10B981", to: "#3B82F6" }, // Green -> Blue
    image: "/bpd/7bg.png", // Tambahkan gambar
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: "Tim Kami",
    description:
      "Terdiri dari para profesional berpengalaman di bidang teknologi, desain, dan pelayanan publik yang berdedikasi untuk menciptakan solusi terbaik.",
    colSpan: "lg:col-span-1",
    rowSpan: "lg:row-span-1",
    gradient: { from: "#F59E0B", to: "#EF4444" }, // Amber -> Red
  },
  {
    icon: <CheckCircle className="w-6 h-6" />,
    title: "Tujuan",
    description:
      "Meningkatkan efisiensi dan efektivitas pelayanan publik maupun korporat melalui digitalisasi proses, mengurangi waktu tunggu, dan memotong alur yang kompleks.",
    colSpan: "lg:col-span-1",
    rowSpan: "lg:row-span-1",
    gradient: { from: "#14B8A6", to: "#059669" }, // Teal -> Green
  },
];

// ======================== ANIMASI ========================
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

      {/* Section 1: Hero dengan Marquee */}
      <section id="tentang" className="py-2">
        <div className="px-4 py-16 mx-auto sm:max-w-xl md:max-w-full lg:max-w-screen-xl md:px-24 lg:px-8 lg:py-20">
          <div className="grid gap-16 lg:gap-20 lg:grid-cols-2 items-center">
            <div className="lg:pr-10 lg:-mt-10">
              <motion.h5
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="mb-6 text-4xl font-extrabold leading-none text-gray-900"
              >
                Platform Pengajuan Digital
                <br className="hidden md:block" />
                Terdepan di{" "}
                <span className="inline-block text-blue-600">Kota Madiun</span>
              </motion.h5>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mb-8 text-gray-700 text-lg leading-relaxed"
              >
                Menyediakan sistem pengajuan yang cepat, transparan, dan
                terintegrasi penuh untuk memudahkan akses layanan publik dan
                swasta bagi seluruh masyarakat di kota Madiun.
              </motion.p>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="flex items-center space-x-4 mt-8"
              >
                {/* Social icons bisa ditambahkan di sini */}
              </motion.div>
            </div>
            <div className="relative">
              <div className="scale-125 transform origin-center lg:scale-150 lg:translate-x-12">
                <ThreeDMarquee images={images} cols={5} />
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Section 2: Tentang Kami */}
      <section className="py-10">
        <div className="relative max-w-7xl mx-auto px-6">
          {/* Judul */}
          <div className="text-center mb-16">
            <motion.h1
              initial={{ opacity: 0, y: -20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-4xl md:text-5xl font-bold text-gray-900 mb-4"
            >
              Tentang Kami
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-gray-700 text-lg md:text-xl max-w-2xl mx-auto"
            >
              Kemudahan pengajuan layanan untuk masa depan digital yang lebih
              baik.
            </motion.p>
          </div>

          {/* GRID CARD */}
          <motion.div
            variants={containerMotion}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {aboutCards.map((card, index) => (
              <motion.div
                key={index}
                variants={cardVariants}
                className={`${card.colSpan} ${card.rowSpan}`}
              >
                <Card
                  className="relative w-full h-full text-white border-0 shadow-xl hover:shadow-2xl transition-all rounded-2xl p-2 overflow-hidden"
                  style={{
                    backgroundImage: `linear-gradient(to bottom right, ${card.gradient.from}, ${card.gradient.to})`,
                  }}
                >
                  {/* Elemen Dekorasi - Kanan Atas */}
                  <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
                  {/* Elemen Dekorasi - Kiri Bawah */}
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-10 -translate-x-10" />

                  <CardHeader className="relative z-10">
                    <CardTitle className="flex items-center gap-3 text-white text-lg font-semibold mb-2">
                      {/* Gambar kecil di kiri untuk kartu tertentu */}
                      {card.image ? (
                        <div className="relative w-12 h-12 flex-shrink-0">
                          <Image
                            src={card.image}
                            alt={card.title}
                            fill
                            className="object-cover rounded-lg"
                            sizes="48px"
                          />
                          <div className="absolute inset-0 bg-black/10 rounded-lg" />
                        </div>
                      ) : (
                        card.icon
                      )}
                      <span>{card.title}</span>
                    </CardTitle>
                    <CardDescription className="text-white/90 leading-relaxed text-base font-medium">
                      {card.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Section 3: Layanan Kami */}
      <section className="py-10">
        <div className="px-4 py-16 mx-auto sm:max-w-xl md:max-w-full lg:max-w-screen-xl md:px-24 lg:px-8 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-2">
            <div className="flex flex-col justify-center md:pr-8 xl:pr-0 lg:max-w-lg">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                className="max-w-xl mb-6"
              >
                <h2 className="max-w-lg mb-6 font-sans text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl sm:leading-none">
                  Layanan Terpadu
                  <br className="hidden md:block" />
                  untuk{" "}
                  <span className="inline-block text-blue-600">
                    Kebutuhan Anda
                  </span>
                </h2>
                <p className="text-base text-gray-700 md:text-lg">
                  Kami menyediakan berbagai layanan pengajuan digital yang
                  terintegrasi, memudahkan proses administrasi dan mengurangi
                  waktu tunggu secara signifikan.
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
                  Pelajari Lebih Lanjut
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
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="flex items-center justify-center -mx-4 lg:pl-8"
            >
              <div className="flex flex-col items-end px-3">
                <div className="relative mb-6 rounded shadow-lg h-28 sm:h-48 xl:h-56 w-28 sm:w-48 xl:w-56">
                  <Image
                    src="/bpd/blabla.png"
                    alt="Tim profesional"
                    fill
                    className="object-cover rounded"
                    sizes="(max-width: 640px) 112px, (max-width: 1280px) 192px, 224px"
                  />
                </div>
                <div className="relative w-20 h-20 rounded shadow-lg sm:h-32 xl:h-40 sm:w-32 xl:w-40">
                  <Image
                    src="/bpd/blublu.png"
                    alt="Layanan digital"
                    fill
                    className="object-cover rounded"
                    sizes="(max-width: 640px) 80px, (max-width: 1280px) 128px, 160px"
                  />
                </div>
              </div>
              <div className="px-3">
                <div className="relative w-40 h-40 rounded shadow-lg sm:h-64 xl:h-80 sm:w-64 xl:w-80">
                  <Image
                    src="/bpd/blibli.png"
                    alt="Layanan digital"
                    fill
                    className="object-cover rounded"
                    sizes="(max-width: 640px) 160px, (max-width: 1280px) 256px, 320px"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}