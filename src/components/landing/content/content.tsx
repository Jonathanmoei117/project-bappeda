"use client";

import React from "react";
import { motion } from "framer-motion";
import { FileText, Clock, CheckCircle, Zap, Shield, TrendingUp, Award, HelpCircle, Users, Target, Eye, Heart } from "lucide-react";
import PemohonForm from "../form/pemohon";
import { SeasonalHoverCards } from "@/app/ui/seasonal-hover-cards";
import Galaxy from "@/app/ui/Galaxy";
import TeamCarousel from "@/app/ui/team-carousel"; // Import TeamCarousel

const COLOR_ACCENT = "#4f46e5";

const featureCardsData = [
  {
    title: "Kemudahan",
    subtitle: "Formulir Mudah",
    description: "Form pengajuan cepat, mudah, dan praktis.",
    icon: <FileText className="w-8 h-8" />,
    color: COLOR_ACCENT,
    imageSrc: "/bpd/blabla.png" 
  },
  {
    title: "Cepat Diproses", 
    subtitle: "Proses Cepat",
    description: "Setiap pengajuan diproses dengan sigap.",
    icon: <Clock className="w-8 h-8" />,
    color: COLOR_ACCENT,
    imageSrc: "/bpd/blibli.png" 
  },
  {
    title: "Transparan",
    subtitle: "Transparansi Penuh", 
    description: "Status pengajuan dipantau real-time.",
    icon: <CheckCircle className="w-8 h-8" />,
    color: COLOR_ACCENT,
    imageSrc: "/bpd/blublu.png" 
  },
  {
    title: "Efisien",
    subtitle: "Efisiensi Sistem",
    description: "Sistem meminimalkan duplikasi.",
    icon: <Zap className="w-8 h-8" />,
    color: COLOR_ACCENT,
    imageSrc: "/bpd/BG1.png" 
  }
];

// Data untuk section Tentang Kami
const aboutData = [
  {
    icon: <Target className="w-6 h-6" />,
    title: "Visi Kami",
    description: "Menjadi platform pengajuan terdepan yang memberikan kemudahan akses layanan digital bagi seluruh masyarakat Indonesia.",
    color: "from-blue-500 to-blue-600"
  },
  {
    icon: <Eye className="w-6 h-6" />,
    title: "Misi Kami",
    description: "Menyediakan sistem pengajuan yang cepat, transparan, dan terintegrasi untuk mendukung transformasi digital Indonesia.",
    color: "from-green-500 to-green-600"
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: "Tim Kami",
    description: "Didukung oleh profesional berpengalaman di bidang teknologi dan layanan publik yang berkomitmen memberikan yang terbaik.",
    color: "from-purple-500 to-purple-600"
  },
  {
    icon: <Heart className="w-6 h-6" />,
    title: "Nilai Kami",
    description: "Integritas, inovasi, dan pelayanan terbaik adalah nilai utama yang kami junjung dalam setiap layanan.",
    color: "from-pink-500 to-pink-600"
  }
];

// Data untuk timeline perkembangan
const timelineData = [
  { year: "2020", event: "Platform pertama kali diluncurkan" },
  { year: "2021", event: "10.000+ pengajuan pertama berhasil diproses" },
  { year: "2022", event: "Integrasi sistem dengan multiple layanan" },
  { year: "2023", event: "Pencapaian 98% kepuasan pengguna" },
  { year: "2024", event: "Ekspansi fitur dan peningkatan keamanan" }
];

// Data untuk Team Carousel
const teamMembers = [
  {
    id: "1",
    name: "Ahmad Wijaya",
    role: "Project Manager",
    image: "/bpd/jo.png", 
    bio: "Memimpin tim dengan pengalaman 10+ tahun di bidang teknologi"
  },
  {
    id: "2", 
    name: "Sari Dewi",
    role: "UI/UX Designer",
    image: "/bpd/ji.png",
    bio: "Spesialis dalam desain pengalaman pengguna yang intuitif"
  },
  {
    id: "3",
    name: "Budi Santoso",
    role: "Fullstack Developer",
    image: "/bpd/jojo.png",
    bio: "Ahli dalam pengembangan aplikasi web modern dan scalable"
  },
  {
    id: "4",
    name: "Maya Pertiwi",
    role: "Data Analyst",
    image: "/bpd/nk.png",
    bio: "Analisis data untuk pengambilan keputusan yang tepat"
  },
  {
    id: "5",
    name: "Rizki Pratama",
    role: "DevOps Engineer",
    image: "/bpd/madiun.png",
    bio: "Mengoptimalkan infrastruktur dan deployment sistem"
  }
];

export default function LayananPengajuanLandingPage() {
  return (
    <div className="relative w-full min-h-screen py-20 overflow-hidden"> 

      {/* ✅ Background Galaxy Only - tanpa overlay */}
      <div className="fixed inset-0 -z-50">
        <Galaxy
          starSpeed={0.3}
          density={0.8}
          hueShift={200}
          speed={0.5}
          glowIntensity={0.4}
          saturation={0.3}
          mouseInteraction={true}
          mouseRepulsion={true}
          twinkleIntensity={0.5}
          rotationSpeed={0.05}
          repulsionStrength={1.5}
          transparent={true}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6">

        {/* ======= JUDUL ======= */}
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl font-bold text-white drop-shadow-lg"
          >
            Layanan Pengajuan
          </motion.h1>

          <p className="mt-3 text-white/90 text-lg drop-shadow">
            Kemudahan pengajuan layanan untuk masa depan digital yang lebih baik.
          </p>
        </div>

        {/* ======= 4 FITUR DENGAN SEASONAL HOVER CARDS ======= */}
        <div className="mb-12">
          <SeasonalHoverCards cards={featureCardsData} />
        </div>

        {/* ✅ FORM & TENTANG KAMI SECTION */}
        <div className="relative max-w-7xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 lg:grid-cols-5 gap-8"
          >
            {/* FORM DI KIRI - 3/5 LEBAR */}
            <div className="lg:col-span-3">
              <div className="">
                <PemohonForm />
              </div>
            </div>

            {/* TENTANG KAMI & INFORMASI TAMBAHAN DI KANAN - 2/5 LEBAR */}
            <div className="lg:col-span-2 space-y-8 mt-9">
              
              {/* ✅ SECTION TENTANG KAMI */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/30"
              >
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="font-bold text-2xl text-gray-900">Tentang Kami</h2>
                </div>
                
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Kami adalah platform pengajuan layanan digital terpercaya yang berkomitmen 
                  memberikan pengalaman terbaik bagi masyarakat dalam mengakses berbagai layanan publik.
                </p>

                {/* Grid Visi Misi */}
                <div className="grid grid-cols-1 gap-4 mb-6">
                  {aboutData.map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + index * 0.1 }}
                      className={`bg-gradient-to-r ${item.color} rounded-xl p-4 text-white`}
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-1 bg-white/20 rounded-lg">
                          {item.icon}
                        </div>
                        <h3 className="font-semibold text-lg">{item.title}</h3>
                      </div>
                      <p className="text-white/90 text-sm leading-relaxed">
                        {item.description}
                      </p>
                    </motion.div>
                  ))}
                </div>

                {/* Timeline Perkembangan */}
                <div className="border-t border-gray-200 pt-4">
                  <h4 className="font-semibold text-gray-900 mb-4">Perjalanan Kami</h4>
                  <div className="space-y-3">
                    {timelineData.map((item, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + index * 0.1 }}
                        className="flex items-start gap-3"
                      >
                        <div className="w-12 h-6 bg-blue-100 text-blue-600 text-xs font-bold rounded-full flex items-center justify-center flex-shrink-0">
                          {item.year}
                        </div>
                        <span className="text-gray-600 text-sm flex-1">{item.event}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* INFORMASI TAMBAHAN */}
              <div className="space-y-6">
                {/* Card Keamanan Data */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="bg-white/95 backdrop-blur-md rounded-2xl shadow-lg p-6 border border-white/30"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Shield className="w-6 h-6 text-green-600" />
                    </div>
                    <h3 className="font-bold text-xl text-gray-900">Keamanan Data</h3>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    Data Anda dilindungi dengan sistem keamanan tingkat tinggi dan enkripsi end-to-end.
                  </p>
                </motion.div>

                {/* Card Proses Berjalan */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                  className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl shadow-lg p-6 text-white"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <TrendingUp className="w-6 h-6" />
                    <h3 className="font-bold text-xl">Proses Real-time</h3>
                  </div>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                      <span>Notifikasi status otomatis</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                      <span>Update progres langsung</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                      <span>Tracking pengajuan mudah</span>
                    </li>
                  </ul>
                </motion.div>

                {/* Card Pencapaian */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="bg-white/95 backdrop-blur-md rounded-2xl shadow-lg p-6 border border-white/30"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Award className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-bold text-xl text-gray-900">Pencapaian</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-blue-600">98%</div>
                      <div className="text-xs text-gray-500">Kepuasan</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">4.2K+</div>
                      <div className="text-xs text-gray-500">Pengajuan</div>
                    </div>
                  </div>
                </motion.div>

                {/* Card Bantuan */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                  className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl shadow-lg p-6 text-white"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <HelpCircle className="w-6 h-6" />
                    <h3 className="font-bold text-xl">Butuh Bantuan?</h3>
                  </div>
                  <p className="text-sm mb-4">
                    Ada pertanyaan seputar pengajuan? Tim kami siap membantu Anda.
                  </p>
                  <button className="w-full bg-white text-orange-600 py-2 px-4 rounded-lg font-semibold text-sm hover:bg-gray-100 transition-colors">
                    Lihat Panduan
                  </button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ✅ TEAM CAROUSEL SECTION - MEMANJANG KE SAMPING DI BAWAH FORM */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-20"
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-4">Tim Kami</h2>
            <p className="text-white/70 text-lg">
              Profesional berpengalaman yang siap membantu Anda
            </p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20">
            <TeamCarousel
              members={teamMembers}
              title="TIM KAMI"
              titleSize="lg"
              titleColor="#ffffff"
              background="transparent"
              cardWidth={280}
              cardHeight={400}
              cardRadius={20}
              showArrows={true}
              showDots={true}
              autoPlay={4000}
              pauseOnHover={true}
              visibleCards={2}
              sideCardScale={0.85}
              sideCardOpacity={0.7}
              grayscaleEffect={true}
              infoPosition="bottom"
              infoTextColor="#ffffff"
              infoBackground="linear-gradient(transparent, rgba(0,0,0,0.8))"
              className="min-h-[500px]"
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
}