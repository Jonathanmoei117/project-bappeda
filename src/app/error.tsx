// app/error.tsx
"use client";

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
    console.error("🔥 TERJADI ERROR FATAL:", error);
  }, [error]);

  return (
    <section className="page_error">
      <div className="content_wrapper">
        
        {/* Gambar Background */}
        <div className="error_bg">
          <h1>500</h1>
        </div>

        <div className="content_box_error">
          <h3 className="h2">Waduh, Sistem Error Bang!</h3>
          <p>Ada fungsi yang bermasalah atau server lagi ngambek.</p>
          <p className="error_message">Pesan Error: {error.message || "Unknown Error"}</p>
          
          <div className="btn_group">
            {/* Tombol 1: Reset (Warna Merah) */}
            <button onClick={() => reset()} className="button-74 button-red">
              Coba Lagi
            </button>

            {/* Tombol 2: Dashboard (Warna Original/Beige) */}
            <Link href="/opd/dashboard" className="button-74">
              Kembali ke Dashboard
            </Link>
          </div>
        </div>

      </div>

      <style jsx global>{`
        @import url("https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600&display=swap");

        .page_error {
          padding: 40px 0;
          background: #fff;
          font-family: "Fredoka", sans-serif;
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
          background-image: url('https://cdn.dribbble.com/users/285475/screenshots/2083086/dribbble_1.gif');
          height: 400px;
          width: 100%;
          background-position: center;
          background-repeat: no-repeat;
        }

        /* [UPDATE 1] Posisi Angka 500 dinaikkan (dari -20px ke -60px) */
        .error_bg h1 {
          font-size: 80px;
          margin: 0;
          color: #d9534f;
          position: relative;
          top: -60px; /* Naik lebih tinggi */
          text-shadow: 2px 2px 0px #fff;
        }

        .content_box_error {
          margin-top: -50px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .h2 {
           font-size: 32px;
           font-weight: 600;
           margin-bottom: 10px;
           color: #333;
        }
        
        p {
           color: #888;
           font-size: 18px;
           margin-bottom: 10px;
        }

        .error_message {
            color: #d9534f;
            font-family: monospace;
            background: #fdf2f2;
            padding: 8px 15px;
            border-radius: 8px;
            font-size: 14px;
            margin-bottom: 30px;
            border: 1px solid #f5c6cb;
            max-width: 90%;
            word-break: break-word;
        }

        .btn_group {
            display: flex;
            gap: 15px;
            flex-wrap: wrap;
            justify-content: center;
            align-items: center;
        }

        /* --- STYLE DASAR BUTTON 74 --- */
        button.button-74, 
        a.button-74 {
          background-color: #fbeee0; /* Beige Original */
          border: 2px solid #422800;
          border-radius: 30px;
          box-shadow: #422800 4px 4px 0 0;
          color: #422800 !important;
          text-decoration: none !important;
          cursor: pointer;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          font-weight: 600;
          font-size: 18px;
          font-family: "Fredoka", sans-serif;
          padding: 0 25px;
          height: 50px;
          text-align: center;
          user-select: none;
          touch-action: manipulation;
          transition: all 0.2s;
          min-width: 160px;
          margin: 0;
          outline: none;
        }

        button.button-74:hover,
        a.button-74:hover {
          background-color: #fff;
          transform: translate(1px, 1px);
        }

        button.button-74:active,
        a.button-74:active {
          box-shadow: #422800 2px 2px 0 0;
          transform: translate(3px, 3px);
        }

        /* [UPDATE 2] STYLE KHUSUS TOMBOL MERAH (Override) */
        button.button-red {
          background-color: #ff3b3b; /* Merah */
          border-color: #960000;     /* Border Merah Gelap */
          box-shadow: #960000 4px 4px 0 0; /* Bayangan Merah Gelap */
          color: #fff !important;    /* Teks Putih */
        }

        button.button-red:hover {
          background-color: #ff5c5c; /* Merah lebih terang pas hover */
          transform: translate(1px, 1px);
        }

        button.button-red:active {
          box-shadow: #960000 2px 2px 0 0;
          transform: translate(3px, 3px);
        }

      `}</style>
    </section>
  );
}