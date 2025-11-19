// File: src/types/layanan.ts

/**
 * Tipe untuk data master Organisasi Perangkat Daerah (OPD).
 */
export interface OPD {
  id_opd: number;
  nama_opd: string;
  alamat_opd: string;
  created_at: string;
  updated_at: string;
}

/**
 * Tipe untuk pengguna Pemda (Validator).
 */
export interface UserPemda {
  id_user_pemda: number;
  nama: string;
  nip: string;
  jabatan: string;
  created_at: string;
}

/**
 * Tipe untuk pengguna OPD (Inputter).
 */
export interface UserOPD {
  id_user_opd: number;
  id_opd: number;
  nama: string;
  nip: string;
  jabatan: string;
  created_at: string;
  opd: OPD;
}

export type StatusValidasi = "Menunggu Validasi" | "Disetujui" | "Ditolak";

/**
 * Tipe untuk Standar Pelayanan.
 */
export interface JenisPelayanan {
  id_jenis_pelayanan: number;
  id_opd: number;
  id_validator_pemda?: number;

  nama_standar: string;
  dasar_hukum: string;
  persyaratan: string;
  sistem_mekanisme_prosedur_path: string;
  // gambar_alur_path: string; // Jika ada field ini, pastikan ada di backend model
  
  waktu_pelayanan: string;
  biaya_tarif: string;
  produk_pelayanan: string;
  fasilitas: string;
  kompetensi_pelaksana: string;
  pengawasan_internal: string;
  jumlah_pelaksana: number;
  jaminan_pelayanan: string;
  saran_dan_masukan: string;
  jaminan_keamanan: string;
  evaluasi_kinerja: string;

  status_validasi: StatusValidasi;
  keterangan_validasi?: string;
  tanggal_validasi?: string;
  created_at: string;

  opd: OPD;
  validator_pemda?: UserPemda;
}


// ==============================================================================
// TIPE TRANSAKSI UTAMA (FORM PENGAJUAN) - DISESUAIKAN DENGAN models.go
// ==============================================================================

/**
 * FormPengajuan merepresentasikan tabel 'form_pengajuan' di backend.
 * Field JSON harus SAMA PERSIS dengan json tag di models.go
 */
export interface FormPengajuan {
  id_form_pengajuan: number;

  // Foreign Keys (sesuai backend models.go)
  id_opd: number;
  id_jenis_pelayanan: number;
  id_user_opd: number; // Di backend 'not null', jadi di frontend required

  // --- DATA PEMOHON ---
  nama_pemohon_lengkap: string;
  instansi_pemohon: string;     // <-- Ini sudah benar, pastikan backend juga punya field ini
  nik_pemohon: string;
  alamat_pemohon: string | null;
  nomor_hp_pemohon: string | null;
  email_pemohon: string | null;

  // --- DETAIL PENGAJUAN ---
  judul_pengajuan: string;
  deskripsi_singkat: string;
  dokumen_pengajuan_path: string | null; // <-- FIX: Mengganti nama 'berkas_pengajuan_path'
  is_agreed: boolean;

  // --- ATRIBUT TAMBAHAN TRANSAKSI ---
  // Di backend 'type:date' dan pointer (*time.Time), jadi bisa null
  periode_mulai: string | null;
  periode_selesai: string | null;

  // --- KOLOM STATUS & WAKTU ---
  status_proses: string | null; // "Baru", "Diproses", "Selesai", "Ditolak"
  created_at: string; // ISO Date string

  // --- Data Relasional (Hasil Preload) ---
  // Nama field JSON harus sama dengan tag `json:"..."` di models.go
  opd: OPD;
  jenis_pelayanan: JenisPelayanan;
  user_opd: UserOPD;
}