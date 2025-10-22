// File: src/app/types/layanan.ts
// Deskripsi: Tipe data ini mendefinisikan struktur objek JSON yang diterima dari backend Go.
// Strukturnya disesuaikan untuk menggunakan model transaksi tunggal `FormPengajuan` dan
// merefleksikan semua nama kolom dan relasi dari models.go yang terbaru.

/**
 * Tipe untuk data master Organisasi Perangkat Daerah (OPD).
 * Sesuai dengan struct `OPD` di Go.
 */
export interface OPD {
  id_opd: number;
  nama_opd: string;
  alamat_opd: string;
}

/**
 * Tipe untuk pengguna dari Pemerintah Daerah (Pemda) yang melakukan validasi.
 * Sesuai dengan struct `UserPemda` di Go.
 */
export interface UserPemda {
  id_user_pemda: number;
  nama: string;
  nip: string;
  jabatan: string;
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
  jabatan: string;
  created_at: string;
  
  // Relasi
  opd: OPD; // Objek OPD akan di-preload
}

/**
 * Tipe untuk Standar Pelayanan (Master Atribut Standar).
 * Sesuai dengan struct `JenisPelayanan` di Go.
 */
export interface JenisPelayanan {
  id_jenis_pelayanan: number;
  id_opd: number;
  nama_standar: string;
  biaya_tarif: string;
  produk_pelayanan: string;
  fasilitas: string; // <-- DIUBAH dari sarana_prasarana
  jaminan_pelayanan: string;
  jaminan_keselamatan: string;
  evaluasi_kinerja: string;
  jumlah_pelaksana: number;
  jangka_waktu: string; // <-- DITAMBAHKAN
  created_at: string; // time.Time

  status_validasi: StatusValidasi;

  // Relasi
  opd: OPD; // Objek OPD akan di-preload
}


/**
 * Tipe spesifik untuk status validasi agar lebih aman (type-safe).
 */
export type StatusValidasi = "Menunggu Validasi" | "Disetujui" | "Ditolak";

// ==============================================================================
// TIPE TRANSAKSI UTAMA (TUNGGAL)
// ==============================================================================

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

/**
 * FormPengajuan merepresentasikan tabel transaksi utama untuk semua pengajuan layanan.
 * Sesuai dengan struct `FormPengajuan` di Go.
 */
export interface FormPengajuan {
  id_form_pengajuan: number;

  // Foreign Keys
  id_user_opd: number;
  id_jenis_pelayanan: number;
  id_validator_pemda: number | null; // *uint di Go -> number | null

  // Atribut Transaksi
  judul_kegiatan: string;
  deskripsi: string;
  nama_pemohon: string;
  nip_pemohon: string | null; // *string di Go -> string | null
  instansi_pemohon: string;
  periode_mulai: string | null; // *time.Time (Date) di Go -> string | null
  periode_selesai: string | null; // *time.Time (Date) di Go -> string | null
  berkas_pengajuan_path: string | null; // *string di Go -> string | null

  // Status & Waktu
  status_proses: string; 
  status_validasi: StatusValidasi;
  keterangan_validasi: string | null; // *string di Go -> string | null
  created_at: string; // time.Time
  tanggal_validasi: string | null; // *time.Time di Go -> string | null

  // Data relasional yang di-preload
  user_opd: UserOPD;
  jenis_pelayanan: JenisPelayanan;
  validator_pemda: UserPemda | null; // *UserPemda di Go -> UserPemda | null
}