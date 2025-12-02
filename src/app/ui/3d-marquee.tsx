"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import React from "react";

export interface MarqueeImage {
  src: string;
  alt: string;
  href?: string;
  target?: "_blank" | "_self" | "_parent" | "_top";
}

export interface ThreeDMarqueeProps {
  images: MarqueeImage[];
  className?: string;
  cols?: number; // jumlah kolom
  onImageClick?: (image: MarqueeImage, index: number) => void;
}

export const ThreeDMarquee: React.FC<ThreeDMarqueeProps> = ({
  images,
  className = "",
  cols = 5, // default 5 baris
  onImageClick,
}) => {
  const handleImageClick = (image: MarqueeImage, index: number) => {
    if (onImageClick) return onImageClick(image, index);
    if (image.href) window.open(image.href, image.target || "_self");
  };

  // Buat beberapa baris dengan gambar yang digandakan
  const createMarqueeRow = (rowIndex: number, direction: "left" | "right") => {
    const duplicatedImages = [...images, ...images, ...images, ...images]; // lebih banyak gambar

    return (
      <motion.div
        key={`marquee-${rowIndex}`}
        className="flex gap-4 py-2" // kurangi gap dan padding
        animate={{
          x: direction === "left" ? ["0%", "-100%"] : ["-100%", "0%"]
        }}
        transition={{
          duration: 25 + rowIndex * 3, // Durasi lebih cepat
          repeat: Infinity,
          ease: "linear",
        }}
      >
        {duplicatedImages.map((image, index) => (
          <motion.div
            key={`${rowIndex}-${index}`}
            whileHover={{ y: -4, scale: 1.02 }} // efek hover lebih subtle
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="flex-shrink-0"
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={112} // lebar dalam pixel (112px ≈ w-28)
              height={128} // tinggi dalam pixel (128px ≈ h-32)
              className="w-24 h-28 sm:w-28 sm:h-32 object-cover rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer border border-white/10"
              onClick={() => handleImageClick(image, index)}
            />

          </motion.div>
        ))}
      </motion.div>
    );
  };

  // Buat array baris berdasarkan jumlah cols
  const rows = Array.from({ length: cols }, (_, index) => index);

  return (
    <section
      className={`mx-auto block h-[500px] max-sm:h-[350px] overflow-hidden rounded-2xl ${className}`} // tinggi lebih kecil
    >
      <div className="flex flex-col h-full justify-center gap-2"> {/* gap lebih kecil */}
        {rows.map((rowIndex) => (
          <div key={rowIndex} className="overflow-hidden">
            {createMarqueeRow(
              rowIndex,
              rowIndex % 2 === 0 ? "left" : "right" // alternating direction
            )}
          </div>
        ))}
      </div>
    </section>
  );
};