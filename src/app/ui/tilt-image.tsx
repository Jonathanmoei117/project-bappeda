"use client";

import React, { useRef, MouseEvent, CSSProperties } from "react"; // [FIX] Hapus useState
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import Image from "next/image"; // [FIX] Import Next Image

interface TiltImageProps {
  src: string;
  alt: string;
  maxTilt?: number;
  perspective?: number;
  scaleOnHover?: number;
  resetOnLeave?: boolean;
  className?: string;
  imgClassName?: string;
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
  imgClassName = "",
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
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative overflow-hidden ${className}`}
      style={{
        perspective: `${perspective}px`,
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        scale: 1,
        ...style,
      }}
      whileHover={{ scale: scaleOnHover }}
      transition={{
        type: "spring",
        stiffness: springConfig.stiffness,
        damping: springConfig.damping,
      }}
    >
      {/* [FIX] Gunakan Next Image dengan fill */}
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className={`object-cover pointer-events-none ${imgClassName}`}
        unoptimized // Tambahkan jika load gambar eksternal tanpa config
      />
    </motion.div>
  );
}