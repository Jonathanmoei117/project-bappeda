"use client";

import React, { useRef, MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface HoverPanImageProps {
  src: string;
  alt: string;
  panFactor?: number; // Seberapa jauh gambar bergeser (misal 30px)
  scale?: number; // Seberapa besar gambar di-zoom (agar ada ruang gerak)
  className?: string; // Untuk styling div pembungkus (frame)
  imgClassName?: string; // Untuk styling tag <img> di dalam
}

export function HoverPanImage({
  src,
  alt,
  panFactor = 20, // Default: gambar akan gerak total 20px (10px ke kiri/kanan)
  scale = 1.15, // Default: gambar di-zoom 15%
  className = "",
  imgClassName = "",
}: HoverPanImageProps) {
  const ref = useRef<HTMLDivElement>(null);

  // Pakai motion value untuk simpan posisi mouse (0 s/d 1)
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  // Buat nilai 'spring' agar gerakan mulus
  const springConfig = { stiffness: 100, damping: 20 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);

  // Transformasi posisi mouse (0-1) jadi nilai geser (translate)
  // [0, 1] -> [-10, 10] (jika panFactor = 20)
  const translateX = useTransform(
    springX,
    [0, 1],
    [panFactor / -2, panFactor / 2]
  );
  const translateY = useTransform(
    springY,
    [0, 1],
    [panFactor / -2, panFactor / 2]
  );

  // Update posisi mouse saat gerak
  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const { clientX, clientY } = event;
    const { left, top, width, height } = ref.current.getBoundingClientRect();

    // Hitung persentase posisi mouse (0 s/d 1)
    const xPct = (clientX - left) / width;
    const yPct = (clientY - top) / height;

    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  // Reset posisi mouse saat keluar
  const handleMouseLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    // 1. Container/Frame (Ini DIAM dan punya overflow-hidden)
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      // Kelas styling (rounded-xl, shadow-lg, w-full, dll) ditaruh di sini
      className={`relative w-full h-full overflow-hidden ${className}`}
    >
      {/* 2. Gambar (Ini yang BERGERAK & ZOOM) */}
      <motion.img
        src={src}
        alt={alt}
        className={`absolute top-0 left-0 ${imgClassName}`} // imgClassName dari props
        style={{
          // Terapkan nilai geser (pan) dari spring
          x: translateX,
          y: translateY,

          // Buat gambar lebih besar (zoom)
          scale: scale,

          // Atur agar ukuran pas (penting!)
          width: "100%",
          height: "100%",
          objectFit: "cover", // Pastikan gambar tetap proporsional
          pointerEvents: "none", // Biar mouse event tetap di div luar
        }}
        transition={{ type: "spring", ...springConfig }}
      />
    </div>
  );
}
