"use client";

import React from "react";
import { CheckCircle, Clock, FileText, Zap } from "lucide-react";
import { motion } from "framer-motion";
import { HoverPanImage } from "@/app/ui/hover-pan-image";
// import FormPengajuan from "@/components/form/page"; // ✅ Tambahkan import ini

// ======================================================================
// KOMPONEN UI SEDERHANA
// ======================================================================

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

interface FeatureCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ children, className = "" }) => (
  <div className={`bg-white border rounded-xl p-6 ${className}`}>{children}</div>
);

const FeatureCard: React.FC<FeatureCardProps> = ({ title, description, icon }) => (
  <div className="flex flex-col mb-10 lg:items-start items-center">
    <div className="w-12 h-12 inline-flex items-center justify-center rounded-full bg-indigo-100 text-indigo-600 mb-5">
      {icon}
    </div>
    <div className="flex-grow text-center lg:text-left">
      <h3 className="text-gray-900 text-lg font-semibold mb-2">{title}</h3>
      <p className="text-gray-700 leading-relaxed">{description}</p>
    </div>
  </div>
);

// ======================================================================
// KOMPONEN UTAMA
// ======================================================================

export default function LayananPengajuanLandingPage() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <div className="px-4 py-16 mx-auto sm:max-w-xl md:max-w-full lg:max-w-screen-xl md:px-24 lg:px-8 lg:py-20">

        {/* ===================== SECTION 1 — HERO ===================== */}
        <section className="max-w-5xl mx-auto text-center mb-20">
          <p className="inline-block px-4 py-1 mb-4 text-xs font-semibold tracking-wider text-white uppercase rounded-full bg-indigo-500">
            Layanan Digital Terpadu
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-6">
            <span className="text-indigo-600">Ajukan Permohonan</span> Ke OPD
            Secara Online & Cepat
          </h1>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto">
            Platform terintegrasi untuk mempermudah pengajuan layanan publik dan
            birokrasi, tanpa harus datang langsung ke kantor.
          </p>

          <div className="mt-10 grid sm:grid-cols-3 gap-6 text-left sm:text-center">
            <div className="flex items-start sm:flex-col sm:items-center">
              <CheckCircle className="w-6 h-6 mr-3 sm:mr-0 text-green-500" />
              <p className="text-gray-700 font-medium">Isi Data & Ajukan Online</p>
            </div>
            <div className="flex items-start sm:flex-col sm:items-center">
              <Clock className="w-6 h-6 mr-3 sm:mr-0 text-green-500" />
              <p className="text-gray-700 font-medium">Pantau Proses Real-Time</p>
            </div>
            <div className="flex items-start sm:flex-col sm:items-center">
              <FileText className="w-6 h-6 mr-3 sm:mr-0 text-green-500" />
              <p className="text-gray-700 font-medium">Dokumen Aman & Tersimpan</p>
            </div>
          </div>
        </section>

        <hr className="my-16 border-gray-200" />

        {/* ===================== SECTION FORM ===================== */}
        {/* <FormPengajuan /> ✅ Dipanggil di tengah sini */}

        <hr className="my-16 border-gray-200" />

        {/* ===================== SECTION 2 — FITUR ===================== */}
        <section className="text-gray-600 body-font">
          <div className="max-w-xl mb-10 md:mx-auto sm:text-center lg:max-w-2xl md:mb-16">
            <h2 className="max-w-lg mb-4 font-sans text-3xl font-bold leading-none tracking-tight text-gray-900 sm:text-4xl md:mx-auto">
              Fitur Utama yang Memudahkan Anda
            </h2>
            <p className="text-base text-gray-700 md:text-lg">
              Kami berkomitmen menyediakan pengalaman pengajuan layanan yang
              efisien dan transparan.
            </p>
          </div>

          <div className="container mx-auto flex flex-wrap">
            <div className="lg:w-1/2 w-full mb-10 lg:mb-0 rounded-xl overflow-hidden shadow-lg">
              <HoverPanImage
                src="/bpd/blublu.png"
                alt="Fitur Sistem"
                imgClassName="object-cover object-center h-full w-full"
              />
            </div>

            <div className="flex flex-col flex-wrap lg:py-6 -mb-10 lg:w-1/2 lg:pl-12 lg:text-left text-center">
              <FeatureCard
                title="Pelacakan Real-Time"
                description="Pantau perkembangan status pengajuan Anda dari awal hingga selesai, kapan saja dan di mana saja."
                icon={<Clock className="w-6 h-6" />}
              />
              <FeatureCard
                title="Integrasi Multi-OPD"
                description="Semua pengajuan ditujukan ke OPD yang tepat dalam satu platform terpadu."
                icon={<Zap className="w-6 h-6" />}
              />
              <FeatureCard
                title="Keamanan Dokumen Terjamin"
                description="Dokumen dan data pribadi Anda dienkripsi dan disimpan dengan standar keamanan tinggi."
                icon={<FileText className="w-6 h-6" />}
              />
            </div>
          </div>
        </section>

        <hr className="my-16 border-gray-200" />

        {/* ===================== SECTION 3 — MANFAAT ===================== */}
        <section className="grid gap-10 lg:grid-cols-2 items-center">
          <div className="flex flex-col justify-center md:pr-8 xl:pr-0 lg:max-w-lg">
            <div className="max-w-xl mb-6">
              <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl mb-4">
                Transformasi Pelayanan Publik{" "}
                <span className="text-indigo-600">Untuk Masa Depan</span>
              </h2>
              <p className="text-gray-700 md:text-lg">
                Sistem ini menciptakan birokrasi yang lebih efisien, menghilangkan
                antrian panjang, dan memastikan setiap warga mendapatkan pelayanan
                yang prima.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center -mx-4 lg:pl-8">
            <div className="flex flex-col items-end px-3">
              <HoverPanImage
                src="/bpd/blabla.png"
                alt="Efisien"
                className="mb-6 rounded-xl shadow-lg h-28 sm:h-48 xl:h-56 w-28 sm:w-48 xl:w-56"
                imgClassName="object-cover w-full h-full"
              />
              <HoverPanImage
                src="/bpd/bleble.png"
                alt="Transparan"
                className="rounded-xl shadow-lg w-20 h-20 sm:h-32 xl:h-40 sm:w-32 xl:w-40"
                imgClassName="object-cover w-full h-full"
              />
            </div>
            <div className="px-3">
              <HoverPanImage
                src="/bpd/blibli.png"
                alt="Pelayanan Prima"
                className="rounded-xl shadow-lg w-40 h-40 sm:h-64 xl:h-80 sm:w-64 xl:w-80"
                imgClassName="object-cover w-full h-full"
              />
            </div>
          </div>
        </section>

        <hr className="my-16 border-gray-200" />

        {/* ===================== SECTION 4 — TESTIMONI ===================== */}
        <section className="py-20 bg-indigo-50 rounded-2xl mt-16">
          <div className="max-w-5xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-10">
              Apa Kata Pengguna?
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  img: "/bpd/ji.png",
                  nama: "Rina, Warga Sleman",
                  quote:
                    "Proses pengajuan izin jadi jauh lebih cepat, nggak perlu antre ke kantor lagi. Sangat membantu!",
                },
                {
                  img: "/bpd/jo.png",
                  nama: "Dwi, ASN Pemda",
                  quote:
                    "Antarmuka mudah dipahami, dan saya bisa pantau status pengajuan tanpa harus nelpon petugas.",
                },
                {
                  img: "/bpd/nk.png",
                  nama: "Andi, Pelaku Usaha",
                  quote:
                    "Sistem ini benar-benar menghemat waktu. Dokumen saya aman dan prosesnya transparan.",
                },
              ].map((t, i) => (
                <div
                  key={i}
                  className="bg-white shadow-md rounded-xl p-6 flex flex-col items-center"
                >
                  <img
                    src={t.img}
                    alt={t.nama}
                    className="w-20 h-20 rounded-full object-cover mb-4 border-4 border-indigo-100 shadow-sm"
                  />
                  <p className="text-gray-700 italic mb-4 text-center">“{t.quote}”</p>
                  <h4 className="font-semibold text-indigo-700">— {t.nama}</h4>
                </div>
              ))}
            </div>
          </div>
        </section>

        <hr className="my-16 border-gray-200" />

        {/* ===================== SECTION 5 — FAQ ===================== */}
        <section className="max-w-6xl mx-auto py-20 flex flex-col md:flex-row items-center gap-12">
          <div className="md:w-1/2 flex justify-center">
            <HoverPanImage
              src="/bpd/blibli.png"
              alt="Ilustrasi warga bertanya"
              className="w-80 md:h-96 rounded-2xl shadow-lg overflow-hidden"
              imgClassName="object-cover w-full h-full"
            />
          </div>

          <div className="md:w-1/2">
            <h2 className="text-3xl font-bold mb-8 text-gray-900 text-center md:text-left">
              Pertanyaan yang Sering Diajukan
            </h2>
            {[
              {
                q: "Apakah saya harus datang ke kantor untuk konfirmasi?",
                a: "Tidak perlu. Semua proses dilakukan secara online, termasuk verifikasi dan konfirmasi dokumen.",
              },
              {
                q: "Bagaimana saya tahu jika pengajuan sudah diproses?",
                a: "Anda bisa memantau status pengajuan langsung di dashboard sistem secara real-time.",
              },
              {
                q: "Apakah dokumen saya aman?",
                a: "Aman. Semua dokumen dienkripsi dan disimpan di server bersertifikasi keamanan.",
              },
            ].map((faq, i) => (
              <details
                key={i}
                className="group bg-white shadow-md p-5 rounded-xl transition-all duration-300 hover:shadow-lg mb-4"
              >
                <summary className="flex justify-between items-center cursor-pointer font-semibold text-indigo-700">
                  {faq.q}
                  <span className="transition-transform duration-300 group-open:rotate-90 text-gray-500">
                    ▶
                  </span>
                </summary>
                <motion.p
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="mt-3 text-gray-600 leading-relaxed"
                >
                  {faq.a}
                </motion.p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}