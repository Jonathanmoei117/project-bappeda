export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-gradient-to-b from-sky-950 via-sky-900 to-sky-800 text-white pt-16 pb-10 mt-28">
      {/* 🌇 Background samar (foto Balai Kota Madiun) */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-10"
        style={{
          backgroundImage: "url('/bpd/jojo.png')", // ganti sesuai nama file di public/
        }}
      ></div>

      {/* 🌟 Ornamen cahaya lembut */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-sky-600/20 rounded-full blur-3xl"></div>

      <div className="relative max-w-7xl mx-auto px-6 grid lg:grid-cols-3 gap-12 z-10 backdrop-blur-sm">
        {/* === Kolom 1: Identitas === */}
        <div>
          <h2 className="text-3xl font-bold mb-4">Pemerintah Kota Madiun</h2>
          <p className="text-gray-200 text-sm leading-relaxed mb-6">
            Badan Perencanaan Pembangunan Daerah Kota Madiun berkomitmen
            mendukung inovasi, transparansi, dan pembangunan berkelanjutan untuk
            masyarakat yang lebih sejahtera.
          </p>
          <div className="flex gap-3 mt-6">
            {[
              { icon: "facebook-f", color: "hover:bg-blue-600" },
              { icon: "instagram", color: "hover:bg-pink-500" },
              { icon: "youtube", color: "hover:bg-red-600" },
            ].map(({ icon, color }) => (
              <a
                key={icon}
                href="#"
                className={`bg-white/10 ${color} p-3 rounded-full transition hover:scale-110`}
              >
                <i className={`fa-brands fa-${icon} text-lg`}></i>
              </a>
            ))}
          </div>
        </div>

        {/* === Kolom 2: Kontak === */}
        <div className="text-sm space-y-3">
          <h3 className="text-xl font-semibold mb-3 border-l-4 border-sky-400 pl-3">
            Kontak Kami
          </h3>
          <p>
            📍 <span className="font-medium">Alamat:</span> Jl. Pahlawan No.37,
            Kartoharjo, Kota Madiun, Jawa Timur 63121
          </p>
          <p>
            ☎️ <span className="font-medium">Telepon:</span> (0351) 462756
          </p>
          <p>
            ✉️ <span className="font-medium">Email:</span>{" "}
            bappeda@madiunkota.go.id
          </p>
          <p>
            🕓 <span className="font-medium">Jam Layanan:</span> Senin–Jumat,
            08.00–16.00 WIB
          </p>
        </div>

        {/* === Kolom 3: Map === */}
        <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/20">
          <iframe
            title="Lokasi Bappeda Madiun"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3954.3833902493325!2d111.51829307481887!3d-7.636469492368996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e79bd5f7f8c5d9d%3A0x40b4079b77676d4a!2sJl.%20Pahlawan%20No.37%2C%20Kartoharjo%2C%20Kota%20Madiun%2C%20Jawa%20Timur%2063121!5e0!3m2!1sen!2sid!4v1697443545613!5m2!1sen!2sid"
            width="100%"
            height="230"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
          ></iframe>
        </div>
      </div>

      {/* === Garis Pemisah === */}
      <div className="relative max-w-7xl mx-auto mt-10">
        <hr className="border-t border-white/20" />
      </div>

      {/* === Footer Bawah === */}
      <div className="relative text-center text-gray-300 text-sm mt-6 z-10">
        © {new Date().getFullYear()}{" "}
        <span className="font-semibold text-sky-300">Pemerintah Kota Madiun</span> ·
        Semua hak cipta dilindungi
      </div>
    </footer>
  );
}
