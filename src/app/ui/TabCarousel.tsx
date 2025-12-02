"use client";

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building,
  ShoppingCart,
  Archive,
  MapPin,
  DollarSign,
  TrendingUp,
  Sparkles,
  LucideIcon,
} from "lucide-react";
import Image from "next/image";

// ======================== TYPES ========================
export interface TabContent {
  id: string;
  title: string;
  icon: LucideIcon;
  description: string;
  features: string[];
  image?: string;
  color: string;
  stats?: { value: string; label: string }[];
}

export interface TabCarouselProps {
  tabs?: TabContent[];
  autoPlay?: boolean;
}

// ======================== DEFAULT DATA ========================
const defaultTabs: TabContent[] = [
  {
    id: "aparatur",
    title: "Aparatur Negara",
    icon: Building,
    image: "/bpd/Negara.png",
    description: "Transformasi digital pengelolaan SDM pemerintah menuju birokrasi yang efisien dan akuntabel",
    features: [
      "Manajemen Karir & Kompetensi Digital",
      "Sistem Penilaian Kinerja Real-time",
      "Platform Pengembangan Talenta",
      "Analytics SDM Berbasis AI"
    ],
    color: "blue",
  },
  {
    id: "pengadaan",
    title: "Pengadaan Barang & Jasa",
    icon: ShoppingCart,
    image: "/bpd/Pengadaan.png",
    description: "Revolusi sistem pengadaan elektronik dengan transparansi penuh dan efisiensi maksimal",
    features: [
      "E-Procurement Terintegrasi Nasional",
      "Marketplace Vendor Terverifikasi",
      "Monitoring Real-time 24/7",
      "Analisis Data Pengadaan Cerdas"
    ],
    color: "emerald",
  },
  {
    id: "kearsipan",
    title: "Kearsipan Nasional",
    icon: Archive,
    image: "/bpd/Arsip.png",
    description: "SRIKANDI - Sistem kearsipan modern yang mengubah dokumen menjadi aset digital bernilai",
    features: [
      "Digitalisasi Arsip Otomatis",
      "Klasifikasi AI & Machine Learning",
      "Blockchain untuk Keamanan",
      "Preservasi Digital Jangka Panjang"
    ],
    color: "violet",
  },
  {
    id: "pemda",
    title: "Pemerintahan Daerah",
    icon: MapPin,
    image: "/bpd/Negara.png",
    description: "Platform terpadu untuk mempercepat transformasi digital pemerintah daerah",
    features: [
      "Satu Data Daerah Terintegrasi",
      "Layanan Publik One-Click",
      "Dashboard Kinerja Real-time",
      "Smart City Integration"
    ],
    color: "amber",
  },
  {
    id: "keuangan",
    title: "Keuangan Negara",
    icon: DollarSign,
    image: "/bpd/Keuangan.png",
    description: "Sistem keuangan pemerintah masa depan dengan prediksi AI dan real-time analytics",
    features: [
      "Sistem Akuntansi Blockchain",
      "Predictive Budget Planning",
      "Real-time Financial Dashboard",
      "Automated Audit & Compliance"
    ],
    color: "rose",
  },
  {
    id: "perencanaan",
    title: "Perencanaan Pembangunan",
    icon: TrendingUp,
    image: "/bpd/Pembangunan.png",
    description: "Platform perencanaan berbasis data untuk akselerasi pembangunan nasional",
    features: [
      "Digital Twin Pembangunan Nasional",
      "AI-Powered Project Monitoring",
      "Impact Analysis Real-time",
      "Collaborative Planning Platform"
    ],
    color: "indigo",
  }
];

// ======================== MAIN COMPONENT ========================
const TabCarousel: React.FC<TabCarouselProps> = ({
  tabs = defaultTabs,
  autoPlay = true
}) => {
  const [activeTab, setActiveTab] = useState(0);
  const nextTab = useCallback(() => {
    setActiveTab((prev) => (prev + 1) % tabs.length);
  }, [tabs.length]);

  // ✅ hapus prevTab dan setIsPlaying, karena tidak dipakai
  useEffect(() => {
    if (!autoPlay) return;

    const interval = setInterval(() => {
      nextTab();
    }, 5000);

    return () => clearInterval(interval);
  }, [autoPlay, nextTab]);

  const getColorClasses = (color: string) => {
    const colorMap: {
      [key: string]: {
        gradient: string;
        light: string;
        dark: string;
        bg: string;
        text: string;
        border: string;
        glow: string;
      }
    } = {
      blue: {
        gradient: "from-blue-500 via-blue-600 to-blue-700",
        light: "border-blue-400",
        dark: "blue-600",
        bg: "bg-blue-500/10",
        text: "text-blue-600",
        border: "border-blue-200",
        glow: "shadow-lg shadow-blue-500/25"
      },
      emerald: {
        gradient: "from-emerald-500 via-emerald-600 to-emerald-700",
        light: "border-emerald-400",
        dark: "emerald-600",
        bg: "bg-emerald-500/10",
        text: "text-emerald-600",
        border: "border-emerald-200",
        glow: "shadow-lg shadow-emerald-500/25"
      },
      violet: {
        gradient: "from-violet-500 via-violet-600 to-violet-700",
        light: "border-violet-400",
        dark: "violet-600",
        bg: "bg-violet-500/10",
        text: "text-violet-600",
        border: "border-violet-200",
        glow: "shadow-lg shadow-violet-500/25"
      },
      amber: {
        gradient: "from-amber-500 via-amber-600 to-amber-700",
        light: "border-amber-400",
        dark: "amber-600",
        bg: "bg-amber-500/10",
        text: "text-amber-600",
        border: "border-amber-200",
        glow: "shadow-lg shadow-amber-500/25"
      },
      rose: {
        gradient: "from-rose-500 via-rose-600 to-rose-700",
        light: "border-rose-400",
        dark: "rose-600",
        bg: "bg-rose-500/10",
        text: "text-rose-600",
        border: "border-rose-200",
        glow: "shadow-lg shadow-rose-500/25"
      },
      indigo: {
        gradient: "from-indigo-500 via-indigo-600 to-indigo-700",
        light: "border-indigo-400",
        dark: "indigo-600",
        bg: "bg-indigo-500/10",
        text: "text-indigo-600",
        border: "border-indigo-200",
        glow: "shadow-lg shadow-indigo-500/25"
      }
    };
    return colorMap[color] || colorMap.blue;
  };

  const currentColor = getColorClasses(tabs[activeTab].color);

  return (
    <div className="w-full max-w-7xl mx-auto">
      {/* Header dengan Controls */}
      <div className="flex items-center justify-between mb-12">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-yellow-500" />
            <h3 className="text-2xl font-bold text-gray-900">Layanan Digital</h3>
          </div>
          <div className="h-6 w-px bg-gray-300"></div>
          <span className="text-sm text-gray-500 font-medium">
            {activeTab + 1} / {tabs.length}
          </span>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-2 gap-12 items-start">
        {/* Left Side - Navigation & Content */}
        <div className="space-y-8">
          {/* Tab Navigation */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {tabs.map((tab, index) => {
              const isActive = activeTab === index;
              const tabColor = getColorClasses(tab.color);
              const IconComponent = tab.icon;

              return (
                <motion.button
                  key={tab.id}
                  onClick={() => setActiveTab(index)}
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className={`p-4 rounded-2xl border-2 transition-all duration-300 text-left group ${isActive
                    ? `${tabColor.border} ${tabColor.glow} ${tabColor.light} bg-white`
                    : "border-gray-100 bg-gray-50/50 hover:bg-white hover:border-gray-200 hover:shadow-md"
                    }`}
                >
                  <div className={`p-2 rounded-lg w-10 h-10 flex items-center justify-center mb-2 ${isActive ? tabColor.bg : "bg-gray-100"
                    }`}>
                    <IconComponent className={`w-4 h-4 ${isActive ? tabColor.text : "text-gray-500"}`} />
                  </div>
                  <span className={`font-semibold text-sm leading-tight block ${isActive ? tabColor.text : "text-gray-700"
                    }`}>
                    {tab.title}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className="space-y-6"
            >
              <div>
                <h3 className="text-3xl font-bold text-gray-900 mb-4 leading-tight">
                  {tabs[activeTab].description}
                </h3>

                <div className="space-y-3">
                  {tabs[activeTab].features.map((feature, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center space-x-3 group"
                    >
                      <div className={`w-2 h-2 rounded-full ${currentColor.bg} transition-all duration-300 group-hover:scale-150`} />
                      <span className="text-gray-700 group-hover:text-gray-900 transition-colors">
                        {feature}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* CTA Button */}

            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right Side - Visual dengan Gambar FULL SCREEN */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.8, rotateY: -10 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              exit={{ opacity: 0, scale: 0.8, rotateY: 10 }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
              {/* Main Card dengan Gambar FULL SCREEN */}
              <div className={`relative rounded-3xl aspect-square max-w-md mx-auto ${currentColor.glow} overflow-hidden border-4 ${currentColor.light}`}>

                {/* Floating Elements */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-2xl p-3 shadow-2xl z-10"
                >
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900">🚀</div>
                    <div className="text-xs font-semibold text-gray-600">Digital</div>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-2xl p-3 shadow-2xl z-10"
                >
                  <div className="text-center">
                    <div className="text-xl font-bold text-gray-900">⚡</div>
                    <div className="text-xs font-semibold text-gray-600">Fast</div>
                  </div>
                </motion.div>

                {/* Gambar Utama - FULL SCREEN */}
                <div className="relative w-full h-full">
                  {tabs[activeTab].image ? (
                    <motion.div
                      initial={{ scale: 1.1, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.3, duration: 0.8 }}
                      className="relative w-full h-full"
                    >
                      <Image
                        src={tabs[activeTab].image!}
                        alt={tabs[activeTab].title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        priority
                      />
                      {/* Overlay Gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

                      {/* Content Overlay */}
                      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                        <motion.h3
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.6 }}
                          className="text-2xl font-bold mb-2 drop-shadow-lg"
                        >
                          {tabs[activeTab].title}
                        </motion.h3>
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.8 }}
                          className="text-white/90 text-sm font-medium drop-shadow-lg"
                        >
                          Platform Terintegrasi
                        </motion.p>
                      </div>
                    </motion.div>
                  ) : (
                    // Fallback ke gradient background jika gambar tidak ada
                    <div className={`w-full h-full bg-gradient-to-br ${currentColor.gradient} flex flex-col items-center justify-center p-8`}>
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3, type: "spring" }}
                        className="text-6xl mb-6 text-white"
                      >
                        {React.createElement(tabs[activeTab].icon, { className: "w-20 h-20" })}
                      </motion.div>
                      <motion.h3
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="text-2xl font-bold text-white mb-3 text-center"
                      >
                        {tabs[activeTab].title}
                      </motion.h3>
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.7 }}
                        className="text-white/80 text-sm text-center"
                      >
                        Platform Terintegrasi
                      </motion.p>
                    </div>
                  )}
                </div>

                {/* Corner Accents */}
                <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-white/30 rounded-tl-3xl" />
                <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-white/30 rounded-tr-3xl" />
                <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-white/30 rounded-bl-3xl" />
                <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-white/30 rounded-br-3xl" />
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="flex justify-center space-x-1 mt-12">
        {tabs.map((_, index) => (
          <button
            key={index}
            onClick={() => setActiveTab(index)}
            className="group"
          >
            <motion.div
              className={`h-1 rounded-full transition-all duration-300 ${activeTab === index
                ? `bg-gradient-to-r ${currentColor.gradient} w-8`
                : "bg-gray-300 w-3 group-hover:bg-gray-400 group-hover:w-4"
                }`}
              whileHover={{ scaleY: 1.5 }}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default TabCarousel;