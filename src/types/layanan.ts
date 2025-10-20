// File: src/app/types/layanan.ts
// Deskripsi: Tipe data ini mendefinisikan struktur objek JSON yang diterima dari backend Go.
// Strukturnya disesuaikan untuk merefleksikan semua nama kolom dan relasi dari models.go (Final V9).

/**
 * Tipe untuk data master Organisasi Perangkat Daerah (OPD).
 * Sesuai dengan struct `OPD` di Go.
 */
export interface OPD {
  id_opd: number;
  nama_opd: string;
  alamat_opd: string | null; // Di Go 'text' bisa null
}

/**
 * Tipe untuk pengguna dari Pemerintah Daerah (Pemda) yang melakukan validasi.
 * Sesuai dengan struct `UserPemda` di Go.
 */
export interface UserPemda {
  id_user_pemda: number;
  nama: string;
  nip: string;
  jabatan: string | null; // Di Go 'varchar' bisa null
  created_at: string; // time.Time
}

/**
 * Tipe untuk pengguna dari OPD yang menginput data layanan.
 * Sesuai dengan struct `UserOPD` di Go.
 */
export interface UserOPD {
  id_user_opd: number;
  id_opd: number;
  nama: string;
  nip: string;
  jabatan: string | null;
  created_at: string;

  // Relasi
  opd: OPD; // Objek OPD akan di-preload
}

/**
 * Tipe spesifik untuk status validasi agar lebih aman (type-safe).
 * Ini sekarang digunakan oleh JenisPelayanan.
 */
export type StatusValidasi = "Menunggu Validasi" | "Disetujui" | "Ditolak";

/**
 * Tipe untuk Standar Pelayanan (Master Atribut Standar).
 * Sesuai dengan struct `JenisPelayanan` di Go. (Struktur dirombak)
 */
export interface JenisPelayanan {
  id_jenis_pelayanan: number;
  id_opd: number;
  id_validator_pemda: number | null; // *uint

  // --- Atribut Standar Pelayanan Baru ---
  nama_standar: string;
  dasar_hukum: string | null;
  persyaratan: string | null;
  sistem_mekanisme_prosedur_path: string | null;
  waktu_pelayanan: string | null;
  biaya_tarif: string | null;
  produk_pelayanan: string | null;
  fasilitas: string | null;
  kompetensi_pelaksana: string | null;
  pengawasan_internal: string | null;
  jumlah_pelaksana: number | null; // int (bisa 0, tapi kita buat nullable agar aman)
  jaminan_pelayanan: string | null;
  saran_dan_masukan: string | null;
  jaminan_keamanan: string | null;
  evaluasi_kinerja: string | null;

  // --- Kolom Validasi Standar ---
  status_validasi: StatusValidasi;
  keterangan_validasi: string | null; // *string
  tanggal_validasi: string | null; // *time.Time

  created_at: string; // time.Time

  // Relasi
  opd: OPD; // Objek OPD akan di-preload
  validator_pemda: UserPemda | null; // *UserPemda
}

// ==============================================================================
// TIPE MASTER BARU
// ==============================================================================

/**
 * Tipe untuk Data Master Pemohon (BARU).
 * Sesuai dengan struct `FormPemohon` di Go.
 */
export interface FormPemohon {
  id_form_pemohon: number;
  id_user_opd_input: number;
  id_opd: number; // Relasi baru

  // --- Data Pemohon ---
  nama_lengkap: string;
  nik: string;
  alamat: string | null;
  nomor_hp: string | null;
  email: string | null;

  created_at: string; // time.Time

  // Relasi
  user_opd_input: UserOPD;
  opd: OPD;
}


// ==============================================================================
// TIPE TRANSAKSI UTAMA
// ==============================================================================

/**
 * FormPengajuan merepresentasikan tabel transaksi utama untuk semua pengajuan layanan.
 * Sesuai dengan struct `FormPengajuan` di Go. (Struktur dirombak)
 */
export interface FormPengajuan {
  id_form_pengajuan: number;

  // Foreign Keys
  id_opd: number; // <-- BARU
  id_jenis_pelayanan: number;
  id_user_opd: number;
  // id_validator_pemda DIHAPUS

  // --- Data Pemohon (Eksplisit) ---
  nama_pemohon_lengkap: string;
  nik_pemohon: string;
  alamat_pemohon: string | null;
  nomor_hp_pemohon: string | null;
  email_pemohon: string | null;

  // --- Detail Pengajuan ---
  judul_pengajuan: string;
  deskripsi_singkat: string | null;
  dokumen_pengajuan_path: string | null; // *string
  is_agreed: boolean; // bool

  // --- Atribut Tambahan Transaksi ---
  periode_mulai: string | null; // *time.Time (Date)
  periode_selesai: string | null; // *time.Time (Date)

  // Status & Waktu
  status_proses: string;
  created_at: string; // time.Time
  // Kolom validasi DIHAPUS

  // Data relasional yang di-preload
  opd: OPD; // <-- BARU
  jenis_pelayanan: JenisPelayanan;
  user_opd: UserOPD;
  // validator_pemda DIHAPUS
}