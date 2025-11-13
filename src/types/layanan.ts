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
  created_at: string; // atau Date jika mau convert ke Date object
  updated_at: string; // atau Date jika mau convert ke Date object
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
  // ATRIBUT PRIMER & FK
  id_jenis_pelayanan: number; // ID (uint)
  id_opd: number; // IDOPD (uint)
  id_validator_pemda?: number; // IDValidatorPemda (*uint)

  // --- ATRIBUT STANDAR PELAYANAN ---
  nama_standar: string; // NamaStandar (varchar/unique)
  dasar_hukum: string; // DasarHukum (text)
  persyaratan: string; // Persyaratan (text)
  sistem_mekanisme_prosedur_path: string; // SistemMekanismeProsedurPath (varchar)
  
  // ===============================================
  // === TAMBAHKAN BARIS INI, BANG ===
  gambar_alur_path: string; // (varchar) Sesuai kolom baru di database
  // ===============================================

  waktu_pelayanan: string; // WaktuPelayanan (varchar)
  biaya_tarif: string; // BiayaTarif (varchar)
  produk_pelayanan: string; // ProdukPelayanan (varchar)
  fasilitas: string; // Fasilitas (text)
  kompetensi_pelaksana: string; // KompetensiPelaksana (text)
  pengawasan_internal: string; // PengawasanInternal (text)
  jumlah_pelaksana: number; // JumlahPelaksana (int)
  jaminan_pelayanan: string; // JaminanPelayanan (text)
  saran_dan_masukan: string; // SaranDanMasukan (text)
  jaminan_keamanan: string; // JaminanKeamanan (text)
  evaluasi_kinerja: string; // EvaluasiKinerja (text)

  // --- KOLOM STATUS & WAKTU VALIDASI STANDAR ---
  status_validasi: StatusValidasi; // StatusValidasi (varchar, menggunakan string untuk konsistensi dengan Go)
  keterangan_validasi?: string; // KeteranganValidasi (*string)
  tanggal_validasi?: string; // TanggalValidasi (*time.Time)

  created_at: string; // CreatedAt (time.Time)

  // Relasi
  opd: OPD; // OPD (OPD)
  validator_pemda?: UserPemda; // ValidatorPemda (*UserPemda)
  // FormPengajuans tidak disertakan karena relasi ini di-ignore di FormPengajuan (`json:"-"`)
}


/**
 * Tipe spesifik untuk status validasi agar lebih aman (type-safe).
 */
export type StatusValidasi = "Menunggu Validasi" | "Disetujui" | "Ditolak";

// ==============================================================================
// TIPE TRANSAKSI UTAMA (TUNGGAL)
// ==============================================================================

export interface FormPemohon {
  id: number;                 
  nama_lengkap: string;       
  nik: string;                
  alamat: string | null;      
  nomor_hp: string | null;    
  email: string | null;       

  judul: string;              
  deskripsi: string;         

  id_opd: number;             
  jenis_layanan: number;      
  id_user_opd_input: number;  

  dokumen: File | null;           
  status_validasi: string;    
  created_at: string;         

  // Relasi
  user_opd_input: UserOPD;    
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
  file_url?: string | null;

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