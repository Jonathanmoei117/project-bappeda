// app/error.tsx
"use client"; // Error components wajib Client Component

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  
  useEffect(() => {
    // Log error ke console browser biar Abang tau kenapa error
    console.error("🔥 TERJADI ERROR FATAL:", error);
  }, [error]);

  return (
    <section className="page_error">
      <div className="content_wrapper">
        
        {/* Gambar Background (Bisa pakai GIF yang sama atau beda) */}
        <div className="error_bg">
          <h1>500</h1>
        </div>

        <div className="content_box_error">
          <h3 className="h2">Waduh, Sistem Error Bang!</h3>
          <p>Ada fungsi yang bermasalah atau server lagi ngambek.</p>
          <p className="error_message">Pesan Error: {error.message || "Unknown Error"}</p>
          
          <div className="btn_group">
            {/* Tombol Reset (Fitur Sakti Next.js buat reload ulang bagian yang error aja) */}
            <button onClick={() => reset()} className="link_error reset_btn">
              Coba Lagi (Refresh)
            </button>

            {/* Tombol Pulang */}
            <Link href="/opd/dashboard" className="link_error home_btn">
              Kembali ke Dashboard
            </Link>
          </div>
        </div>

      </div>

      {/* =========================================
          CSS KHUSUS HALAMAN ERROR
      ========================================= */}
      <style jsx>{`
        .page_error {
          padding: 40px 0;
          background: #fff;
          font-family: 'Arvo', serif;
          min-height: 100vh;
          width: 100%;
          display: flex;
          justify-content: center;
          align-items: center;
          flex-direction: column;
        }

        .content_wrapper {
          text-align: center;
          width: 100%;
          max-width: 800px;
          margin: 0 auto;
        }

        .error_bg {
          /* Contoh pakai GIF beda biar kerasa bedanya sama 404 */
          /* Atau pakai yang sama juga gapapa: https://cdn.dribbble.com/users/285475/screenshots/2083086/dribbble_1.gif */
          background-image: url('https://cdn.dribbble.com/users/285475/screenshots/2083086/dribbble_1.gif');
          height: 400px;
          width: 100%;
          background-position: center;
          background-repeat: no-repeat;
        }

        .error_bg h1 {
          font-size: 80px;
          margin: 0;
          color: #d9534f; /* Warna Merah buat Error */
          position: relative;
          top: -20px; 
        }

        .content_box_error {
          margin-top: -50px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .h2 {
           font-size: 28px;
           font-weight: bold;
           margin-bottom: 10px;
           color: #333;
        }
        
        p {
           color: #666;
           font-size: 16px;
           margin-bottom: 10px;
        }

        .error_message {
            color: #d9534f;
            font-family: monospace;
            background: #fdf2f2;
            padding: 5px 10px;
            border-radius: 5px;
            font-size: 14px;
            margin-bottom: 20px;
        }

        .btn_group {
            display: flex;
            gap: 15px;
        }

        .link_error {
          color: #fff !important;
          padding: 12px 30px;
          text-decoration: none;
          border-radius: 50px;
          font-weight: bold;
          transition: all 0.3s ease;
          border: none;
          cursor: pointer;
          font-size: 16px;
        }

        .reset_btn {
            background: #d9534f; /* Merah */
            box-shadow: 0 4px 15px rgba(217, 83, 79, 0.3);
        }
        .reset_btn:hover {
            background: #c9302c;
            transform: translateY(-2px);
        }

        .home_btn {
            background: #39ac31; /* Hijau */
            box-shadow: 0 4px 15px rgba(57, 172, 49, 0.3);
        }
        .home_btn:hover {
            background: #2d8a26;
            transform: translateY(-2px);
        }
      `}</style>
    </section>
  );
}