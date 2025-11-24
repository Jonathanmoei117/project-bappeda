"use client";
import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

interface Polygon {
  points: Point[];
  opacity: number;
  color: string;
  glow: string;
  life: number;
  maxLife: number;
}

export default function PolygonBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const random = (min: number, max: number) =>
      Math.random() * (max - min) + min;

    // ⭐ Prisma Gradient Color Generator
    const prismaColor = () => {
      const colors = [
        "rgba(80, 150, 255, 1)",  // soft blue
        "rgba(0, 220, 255, 1)",   // cyan
        "rgba(110, 60, 255, 1)",  // purple neon
        "rgba(0, 140, 255, 1)",   // electric blue
      ];
      return colors[Math.floor(Math.random() * colors.length)];
    };

    const createPolygon = (): Polygon => {
      const points: Point[] = [];
      const pointCount = 5 + Math.floor(Math.random() * 5);

      // Prisma bentuk kristal menyebar lebih luas
      const centerX = random(-canvas.width * 0.4, canvas.width * 1.4);
      const centerY = random(-canvas.height * 0.4, canvas.height * 1.4);

      const radius = random(120, 350);

      for (let i = 0; i < pointCount; i++) {
        const angle = (Math.PI * 2 * i) / pointCount;

        // bentuk prisma lebih tajam
        const distortion = random(0.4, 1.6);

        points.push({
          x: centerX + Math.cos(angle) * radius * distortion,
          y: centerY + Math.sin(angle) * radius * distortion,
        });
      }

      return {
        points,
        opacity: random(0.08, 0.22),
        color: prismaColor(),
        glow: prismaColor(),
        life: 0,
        maxLife: random(160, 260),
      };
    };

    // [FIX] Gunakan tipe Polygon[] alih-alih any[]
    const polygons: Polygon[] = [];

    const animate = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // ❗ Banyak polygon + muncul lebih sering
      if (polygons.length < 12 && Math.random() < 0.12) {
        polygons.push(createPolygon());
      }

      polygons.forEach((poly, i) => {
        poly.life++;

        const fade =
          poly.life < poly.maxLife / 2
            ? poly.life / (poly.maxLife / 2)
            : 1 - (poly.life - poly.maxLife / 2) / (poly.maxLife / 2);

        ctx.beginPath();
        ctx.moveTo(poly.points[0].x, poly.points[0].y);
        // [FIX] Type point sudah aman (Point)
        poly.points.forEach((p) => ctx.lineTo(p.x, p.y));
        ctx.closePath();

        // 🔷 Prisma fill
        ctx.fillStyle = poly.color.replace("1)", `${poly.opacity * fade})`);
        ctx.fill();

        // ✨ Prisma neon glow
        ctx.shadowColor = poly.glow.replace("1)", "0.6)");
        ctx.shadowBlur = 65;

        if (poly.life > poly.maxLife) polygons.splice(i, 1);
      });

      requestAnimationFrame(animate);
    };

    animate();

    return () => window.removeEventListener("resize", resize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: "100%",
        height: "90%",
        position: "absolute",
        top: "10px",
        left: 0,
        zIndex: 0,
        backgroundColor: "transparent",
        pointerEvents: "none",
      }}
    />
  );
}