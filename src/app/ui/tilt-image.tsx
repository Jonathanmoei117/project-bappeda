"use client";

import React, { useState, useRef, MouseEvent, CSSProperties } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface TiltImageProps {
  src: string;
  alt: string;
  maxTilt?: number;
  perspective?: number;
  scaleOnHover?: number;
  resetOnLeave?: boolean;
  className?: string; // className sekarang untuk div luar
  imgClassName?: string; // Kelas khusus untuk tag <img>
  style?: CSSProperties;
}

export function TiltImage({
  src,
  alt,
  maxTilt = 8,
  perspective = 800,
  scaleOnHover = 1.03,
  resetOnLeave = true,
  className = "",
  imgClassName = "", // Default class img kosong
  style = {},
}: TiltImageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const springConfig = { stiffness: 150, damping: 20 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);
  const rotateX = useTransform(springY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(springX, [0, 1], [-maxTilt, maxTilt]);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const { clientX, clientY } = event;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const xPct = (clientX - left) / width;
    const yPct = (clientY - top) / height;
    mouseX.set(xPct);
    mouseY.set(yPct);
  };

  const handleMouseLeave = () => {
    if (resetOnLeave) {
      mouseX.set(0.5);
      mouseY.set(0.5);
    }
  };

  return (
    // [PERUBAHAN]: motion.div luar SEKARANG menerapkan rotasi & scale
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      // className sekarang diterapkan di sini (termasuk rounded, shadow, overflow)
      className={`relative ${className}`}
      style={{
        perspective: `${perspective}px`,
        // Terapkan rotasi dari useTransform langsung di sini
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        // Default scale 1
        scale: 1,
        ...style,
      }}
      // Terapkan scaleOnHover hanya saat hover
      whileHover={{ scale: scaleOnHover }}
      transition={{
        type: "spring",
        stiffness: springConfig.stiffness,
        damping: springConfig.damping,
      }}
    >
      {/* Gambar sekarang langsung di dalam div luar */}
      <img
        src={src}
        alt={alt}
        // Gunakan imgClassName untuk styling gambar
        className={`block w-full h-full object-cover pointer-events-none ${imgClassName}`}
      />
      {/* Div dalam tidak diperlukan lagi untuk rotasi */}
    </motion.div>
  );
}
