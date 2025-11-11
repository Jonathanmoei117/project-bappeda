"use client";

import React from "react";
import { motion } from "framer-motion";
import { FileText, Clock, CheckCircle, Zap } from "lucide-react";
import PemohonForm from "../form/pemohon";

// ==================== WARNA DINAMIS ======================
const COLOR_ACCENT = "#4f46e5"; 
// ==========================================================

// =============== ANIMASI ❄️ SALJU JATUH (GLOBAL) ===============
const fallingShapes = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  size: Math.random() * 18 + 8,
  left: Math.random() * 100,
  delay: Math.random() * 4,
  duration: Math.random() * 12 + 8,
}));

function FallingSnow() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {fallingShapes.map((s) => (
        <motion.div
          key={s.id}
          initial={{ y: -60 }}
          animate={{ y: "110vh" }}
          transition={{
            duration: s.duration,
            delay: s.delay,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute opacity-30"
          style={{
            width: s.size,
            height: s.size,
            left: `${s.left}%`,
            borderRadius: 6,
            border: `2px solid ${COLOR_ACCENT}`,
            transform: "rotate(45deg)",
          }}
        />
      ))}
    </div>
  );
}
// ===================================================================

// =============== ANIMASI GEOMETRI FLOATING (KHUSUS FORM) ===============
const floatingShapes = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  size: Math.random() * 25 + 10,
  side: i % 2 === 0 ? "left" : "right",
  yStart: Math.random() * 80 + 10,
  delay: Math.random() * 3,
}));

function FloatingGeometry() {
  return (
    <>
      {floatingShapes.map((s) => (
        <motion.div
          key={s.id}
          className="absolute opacity-40 pointer-events-none"
          initial={{ y: s.yStart }}
          animate={{ y: s.yStart - 30 }}
          transition={{
            repeat: Infinity,
            repeatType: "reverse",
            duration: 4,
            delay: s.delay,
            ease: "easeInOut",
          }}
          style={{
            width: s.size,
            height: s.size,
            borderRadius: 6,
            border: `2px solid ${COLOR_ACCENT}`,
            transform: "rotate(45deg)",
            left: s.side === "left" ? "-40px" : "calc(100% + 20px)",
          }}
        />
      ))}
    </>
  );
}
// ===================================================================

export default function LayananPengajuanLandingPage() {
  return (
    <div className="relative w-full min-h-screen bg-white py-20 overflow-hidden">

      {/* ✅ Animasi global ❄️ */}
      <FallingSnow />

      <div className="relative max-w-6xl mx-auto px-6">
        
        {/* ======= JUDUL ======= */}
        <div className="text-center mb-12">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl font-bold text-gray-900"
          >
            Layanan Pengajuan
          </motion.h1>

          <p className="mt-3 text-gray-600 text-lg">
            Kemudahan pengajuan layanan untuk masa depan digital yang lebih baik.
          </p>
        </div>

        {/* ======= 4 FITUR ======= */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-20">
          <FeatureCard
            icon={<FileText className="w-10 h-10" style={{ color: COLOR_ACCENT }} />}
            title="Kemudahan"
            description="Form pengajuan cepat, mudah, dan praktis."
          />

          <FeatureCard
            icon={<Clock className="w-10 h-10" style={{ color: COLOR_ACCENT }} />}
            title="Cepat Diproses"
            description="Setiap pengajuan diproses dengan sigap."
          />

          <FeatureCard
            icon={<CheckCircle className="w-10 h-10" style={{ color: COLOR_ACCENT }} />}
            title="Transparan"
            description="Status pengajuan dipantau real-time."
          />

          <FeatureCard
            icon={<Zap className="w-10 h-10" style={{ color: COLOR_ACCENT }} />}
            title="Efisien"
            description="Sistem meminimalkan duplikasi."
          />
        </div>

        {/* ✅ ======= FORM SECTION (DENGAN ANIMASI FLOATING) ======= */}
        <div className="relative max-w-4xl mx-auto">

          {/* ✅ Floating geometric di kiri & kanan */}
          <FloatingGeometry />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="bg-white shadow-xl p-8 rounded-2xl border border-gray-200 relative z-[2]"
          >
            <h2 className="text-3xl font-bold mb-6 text-center">Formulir Pengajuan</h2>

            {/* ✅ FORM MU DIMUNCULKAN LAGI */}
            <PemohonForm />
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// ====================== CARD KOMPONEN ======================
type FeatureCardProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      transition={{ type: "spring", stiffness: 200, damping: 12 }}
      className="bg-white shadow-lg rounded-2xl p-6 flex flex-col items-center text-center border border-gray-200"
    >
      <div
        className="rounded-full p-4 mb-4"
        style={{
          background: COLOR_ACCENT + "22",
          border: `2px solid ${COLOR_ACCENT}`,
        }}
      >
        {icon}
      </div>

      <h3 className="font-semibold text-lg text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </motion.div>
  );
}
