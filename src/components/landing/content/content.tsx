"use client"

import { motion } from "framer-motion"
import { Clock, FileText, Zap } from "lucide-react"
import PemohonForm from "../form/pemohon"

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
  viewport: { once: true },
}

export default function LayananPengajuanContent() {
  return (
    <div className="min-h-screen bg-white text-white">
      {/* ===================== SECTION 1: TENTANG ===================== */}
      <section
        id="tentang"
        className="relative py-24 px-6 sm:px-8 lg:px-12 bg-white text-gray-900"
      >
        <div className="max-w-6xl mx-auto">
          <motion.div className="text-center mb-16" {...fadeInUp}>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Fitur Unggulan Platform
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Kami berkomitmen memberikan pengalaman pengajuan terbaik dengan teknologi terkini
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Clock,
                title: "Pelacakan Real-Time",
                desc: "Pantau perkembangan pengajuan Anda kapan saja",
              },
              {
                icon: Zap,
                title: "Integrasi Multi-OPD",
                desc: "Semua pengajuan terintegrasi dalam satu platform",
              },
              {
                icon: FileText,
                title: "Keamanan Terjamin",
                desc: "Dokumen dienkripsi dengan standar keamanan tertinggi",
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                className="p-8 bg-gray-50 rounded-xl border border-gray-200 hover:border-indigo-500 transition-colors"
                {...fadeInUp}
                transition={{ delay: i * 0.1 }}
              >
                <div className="w-12 h-12 rounded-lg bg-indigo-100 flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== SECTION 2: FORM PEMOHON ===================== */}
      <section
        id="layanan"
        className="relative py-24 px-6 sm:px-8 lg:px-12 bg-gray-50 text-gray-900"
      >
        <div className="max-w-4xl mx-auto">
          <motion.div className="text-center mb-12" {...fadeInUp}>
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Formulir Pengajuan
            </h2>
            <p className="text-gray-600">
              Silakan isi data berikut untuk mengajukan permohonan layanan
            </p>
          </motion.div>

          <motion.div {...fadeInUp}>
            <PemohonForm />
          </motion.div>
        </div>
      </section>


      {/* ===================== SECTION 3: KOSONG ===================== */}
      <section className="py-24 bg-gray-50 text-center text-gray-500">
        <p>Konten berikutnya akan ditambahkan di sini...</p>
      </section>
    </div>
  )
}
