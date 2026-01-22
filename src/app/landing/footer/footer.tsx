import { FaMapMarkerAlt, FaPhone, FaEnvelope, FaClock, FaFacebook, FaInstagram, FaYoutube } from 'react-icons/fa';

const COLOR_NAVY = "#24364B";
const COLOR_ACCENT = "#67A1CA"; 

export default function Footer() {
  return (
    <footer
      id="kontak"
      className="relative overflow-hidden text-white pt-20 pb-10"
      style={{ backgroundColor: COLOR_ACCENT }}
    >
      {/* Background samar */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-5"
        style={{
          backgroundImage: "url('/bpd/IMG1.png')",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6 grid lg:grid-cols-3 gap-12 z-10">
        
        {/* === Kolom 1 === */}
        <div>
          <h2 className="text-3xl font-bold mb-4 text-[#24364B]">
            Pemerintah Kota Madiun
          </h2>

          <p className="text-white/80 text-sm text-justify leading-relaxed mb-6">
           Pemkot Madiun terus berinovasi dalam pelayanan publik dengan mengedepankan transparansi dan prinsip pembangunan berkelanjutan untuk kemajuan kota.
          </p>

          {/* Social Media dengan React Icons */}
          <div className="flex gap-3 mt-6">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white/20 p-3 rounded-full transition hover:scale-110 hover:bg-white/30"
              aria-label="Facebook"
            >
              <FaFacebook size={20} className="text-white" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white/20 p-3 rounded-full transition hover:scale-110 hover:bg-white/30"
              aria-label="Instagram"
            >
              <FaInstagram size={20} className="text-white" />
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white/20 p-3 rounded-full transition hover:scale-110 hover:bg-white/30"
              aria-label="YouTube"
            >
              <FaYoutube size={20} className="text-white" />
            </a>
          </div>
        </div>

        {/* === Kolom 2 === */}
        <div className="text-sm space-y-4">
          <h3 className="text-xl font-semibold mb-4 border-l-4 pl-3"
            style={{ borderColor: COLOR_NAVY }}
          >
            Kontak Kami
          </h3>

          <div className="flex items-start gap-3 text-white/90">
            <FaMapMarkerAlt size={20} className="mt-0.5 text-[#24364B] flex-shrink-0" />
            <p>
              <span className="font-semibold text-[#24364B]">Alamat:</span> Jl. Pahlawan No.37,
              Kartoharjo, Kota Madiun, Jawa Timur 63121
            </p>
          </div>

          <div className="flex items-center gap-3 text-white/90">
            <FaPhone size={20} className="text-[#24364B] flex-shrink-0" />
            <p>
              <span className="font-semibold text-[#24364B]">Telepon:</span> (0351) 462756
            </p>
          </div>

          <div className="flex items-center gap-3 text-white/90">
            <FaEnvelope size={20} className="text-[#24364B] flex-shrink-0" />
            <p>
              <span className="font-semibold text-[#24364B]">Email:</span> pemkot@madiunkota.go.id
            </p>
          </div>

          <div className="flex items-center gap-3 text-white/90">
            <FaClock size={20} className="text-[#24364B] flex-shrink-0" />
            <p>
              <span className="font-semibold text-[#24364B]">Jam Layanan:</span> Senin–Jumat,
              08.00–16.00 WIB
            </p>
          </div>
        </div>

        {/* === Kolom 3 Map === */}
        <div
          className="rounded-2xl overflow-hidden shadow-xl border-4"
          style={{ borderColor: `${COLOR_NAVY}50` }}
        >
          <iframe
            title="Lokasi Bappeda Madiun"
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3954.3833902493325!2d111.51829307481887!3d-7.636469492368996!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e79bd5f7f8c5d9d%3A0x40b4079b77676d4a!2sJl.%20Pahlawan%20No.37%2C%20Kartoharjo%2C%20Kota%20Madiun%2C%20Jawa%20Timur%2063121!5e0!3m2!1sen!2sid!4v1697443545613!5m2!1sen!2sid"
            width="100%"
            height="230"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto mt-12">
        <hr className="border-t border-white/40" />
      </div>

      <div className="relative text-center text-white/80 text-sm mt-6 z-10">
        © {new Date().getFullYear()}{" "}
        <span className="font-semibold text-white">Pemerintah Kota Madiun</span> · Semua hak cipta dilindungi
      </div>
    </footer>
  );
}