"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page_404">
      <div className="content_wrapper">
        <div className="four_zero_four_bg">
          <h1>404</h1>
        </div>

        <div className="contant_box_404">
          <h3 className="h2">Sepertinya Abang Tersesat</h3>
          <p>Halaman yang Abang cari tidak tersedia!</p>

          {/* Ganjalan biar tombol turun ke bawah */}
          <div className="spacer_ganjal"></div>

          {/* Tombol dengan gaya Button 74 */}
          <Link
            href="/opd/dashboard"
            className="
                inline-block px-[25px] leading-[50px] text-[18px] font-semibold text-center no-underline cursor-pointer select-none touch-manipulation
                bg-[#fbeee0] border-2 border-[#422800] rounded-[30px] text-[#422800]
                shadow-[4px_4px_0_0_#422800] 
                transition-all duration-200
                hover:bg-white 
                active:shadow-[2px_2px_0_0_#422800] active:translate-x-[2px] active:translate-y-[2px]
            "
          >
            Kembali ke Dashboard
          </Link>
        </div>
      </div>

      <style jsx>{`
        @import url("https://fonts.googleapis.com/css2?family=Fredoka:wght@400;600&display=swap");

        .page_404 {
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

        .four_zero_four_bg {
          background-image: url("https://cdn.dribbble.com/users/285475/screenshots/2083086/dribbble_1.gif");
          height: 400px;
          width: 100%;
          background-position: center;
          background-repeat: no-repeat;
        }

        .four_zero_four_bg h1 {
          font-size: 120px;
          margin: 0;
          color: #333;
          position: relative;
          top: -150px;
          font-weight: 600;
        }

        .contant_box_404 {
          margin-top: -80px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .h2 {
          font-size: 32px;
          font-weight: 600;
          margin-bottom: 15px;
          color: #444;
        }

        p {
          color: #888;
          font-size: 20px;
          margin-bottom: 0;
        }

        .spacer_ganjal {
          height: 60px;
          width: 100%;
        }

        /* --- STYLE BUTTON 74 --- */
        .button-74 {
          background-color: #fbeee0;
          border: 2px solid #422800;
          border-radius: 30px;
          box-shadow: #422800 4px 4px 0 0;
          color: #422800;
          cursor: pointer;
          display: inline-block;
          font-weight: 600;
          font-size: 18px;
          padding: 0 18px;
          line-height: 50px;
          text-align: center;
          text-decoration: none;
          user-select: none;
          -webkit-user-select: none;
          touch-action: manipulation;
          transition: all 0.2s;
        }

        .button-74:hover {
          background-color: #fff;
        }

        .button-74:active {
          box-shadow: #422800 2px 2px 0 0;
          transform: translate(2px, 2px);
        }

        @media (min-width: 768px) {
          .button-74 {
            min-width: 120px;
            padding: 0 25px;
          }
        }
      `}</style>
    </section>
  );
}