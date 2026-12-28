import type {
	ActivityPhoto,
	ActivityVideo,
	AgendaItem,
	ApbdSector,
	CitizenPersona,
	HeroSlide,
	HistoryMilestone,
	LeaderProfile,
	LifeEventStage,
	MediaKindFilter,
	MediaTopic,
	NewsArticle,
	NewsCategory,
	OpdAgency,
	OpdCluster,
	PpidClassification,
	PpidDocument,
	PublicServiceItem,
	ServiceCategory,
	ServiceTicket,
	UmkmCategory,
	UmkmProduct
} from './model.types';

export const GOV_IMAGES = {
	civicHall: '/images/gov_hero_civic_hall_1798119298388.jpg',
	umkmSummit: '/images/gov_news_umkm_summit_1798119300205.jpg',
	infrastructure: '/images/gov_news_infrastructure_1798119300945.jpg',
	umkmTenun: '/images/gov_umkm_tenun_1798119300444.jpg',
	umkmCoffee: '/images/gov_umkm_coffee_cacao_1798119301704.jpg',
	profileGovernor: '/images/gov_profile_governor_1798120352260.jpg',
	profileViceGovernor: '/images/gov_profile_vice_governor_1798120352824.jpg',
	kegiatanField: '/images/gov_kegiatan_field_inspection_1798120353311.jpg',
	kegiatanMpp: '/images/gov_kegiatan_mpp_service_1798120355992.jpg',
	kegiatanFestival: '/images/gov_kegiatan_cultural_festival_1798120357674.jpg'
} as const;

export const PORTAL_METRICS = [
	{ value: '13 & 49', label: 'Kab/Kota & OPD Provinsi aktif' },
	{ value: '89,7%', label: 'Realisasi APBD 2026 (Rp 5,24 T)' },
	{ value: '24 Jam', label: 'Darurat 112 & LaporSulteng' }
] as const;

export const INTEGRATED_SYSTEMS = [
	'LaporSulteng',
	'e-Samsat Sulteng',
	'SPMB Sulteng',
	'OSS RBA',
	'JDIH Sulteng',
	'Satu Data'
] as const;

export const HERO_SLIDES: HeroSlide[] = [
	{
		id: 'spbe-civic-hub',
		index: '01 / 03',
		kicker: 'Program Prioritas · Sulawesi Tengah 2026',
		title: 'Mal Pelayanan Publik Terpadu Kota Palu & 13 Kabupaten/Kota',
		summary:
			'Satu pintu warga Sulawesi Tengah untuk e-Samsat, SPMB SMA/SMK, OSS RBA, RSUD Undata, dan permohonan PPID tanpa wajib login.',
		ctaLabel: 'Buka Layanan Publik',
		targetRoute: '/layanan',
		image: GOV_IMAGES.civicHall,
		imageAlt:
			'Kompleks Kantor Gubernur Provinsi Sulawesi Tengah di Jl. Dr. Sam Ratulangi No. 101 Palu pada senja hari'
	},
	{
		id: 'dokumentasi-kegiatan-2026',
		index: '02 / 03',
		kicker: 'Dokumentasi Resmi · Foto & Video Kegiatan',
		title: 'Tinjauan Lapangan Koridor Kebun Kopi, Jembatan IV Palu & Irigasi Gumbasa',
		summary:
			'Rekam jejak visual pembangunan infrastruktur jalan provinsi, layanan publik jemput bola, dan penguatan UMKM Sulawesi Tengah.',
		ctaLabel: 'Lihat Galeri Kegiatan',
		targetRoute: '/media',
		image: GOV_IMAGES.kegiatanField,
		imageAlt:
			'Tim pejabat Pemerintah Provinsi Sulawesi Tengah dan insinyur meninjau gambar teknis proyek jembatan dan koridor pesisir Palu saat senja'
	},
	{
		id: 'koridor-infrastruktur',
		index: '03 / 03',
		kicker: 'Transparansi Fiskal · APBD Sulteng 2026',
		title: 'Laporan Realisasi APBD Sulawesi Tengah Rp 5,24 T (89,7%) Terbuka Publik',
		summary:
			'Periksa serapan anggaran pendidikan, kesehatan RSUD Undata, infrastruktur jalan, JDIH Perda, dan paket LPSE secara terbuka.',
		ctaLabel: 'Buka Ledger APBD',
		targetRoute: '/transparansi',
		image: GOV_IMAGES.infrastructure,
		imageAlt:
			'Jembatan pesisir Teluk Palu dan koridor logistik utama Sulawesi Tengah yang diterangi lampu jalan pada malam hari'
	}
];

export const CITIZEN_PERSONAS: readonly CitizenPersona[] = [
	'Semua Warga',
	'Warga Umum',
	'Pelaku Usaha',
	'Pencari Kerja',
	'Pelajar & Mahasiswa'
] as const;

export const LIFE_EVENT_STAGES: readonly LifeEventStage[] = [
	'Semua Kebutuhan',
	'Pajak & Kendaraan',
	'Sekolah & Kuliah',
	'Kesehatan & Bantuan',
	'Cari Kerja & Keterampilan',
	'Memulai Usaha',
	'Transportasi & Identitas',
	'Lapor Masalah'
] as const;

export const SERVICE_CATEGORIES: readonly ServiceCategory[] = [
	'Semua Layanan',
	'Pajak & Kendaraan',
	'Pendidikan & Beasiswa',
	'Kesehatan & Sosial',
	'Pekerjaan & Vokasi',
	'Perizinan & UMKM',
	'Transportasi & Kependudukan',
	'Pengaduan'
] as const;

export const PUBLIC_SERVICES: PublicServiceItem[] = [
	{
		id: 'pajak-kendaraan-samsat',
		index: '01',
		title: 'Cek & Pembayaran Pajak Kendaraan Bermotor (e-Samsat)',
		category: 'Pajak & Kendaraan',
		lifeEvent: 'Pajak & Kendaraan',
		personas: ['Warga Umum', 'Pelaku Usaha'],
		jurisdiction: 'Kewenangan Provinsi',
		jurisdictionNote:
			'Sesuai UU No. 23/2014 & Perda No. 1/2024, Pajak Kendaraan Bermotor (PKB) dan BBNKB dikelola langsung oleh Bapenda Provinsi.',
		sla: '15 Menit (e-Samsat & Pengesahan STNK)',
		fee: 'Sesuai Tarif PKB Perda No. 1/2024 (Kendaraan Listrik Rp 0 · Tanpa Biaya Tambahan)',
		channel: 'Online e-Samsat, MPP & Samsat Keliling',
		summary:
			'Pengecekan nominal PKB tahunan, kode bayar QRIS/Virtual Account, pengesahan STNK elektronik, serta jadwal Samsat Keliling di 13 kabupaten/kota.',
		requirements: [
			'Nomor Polisi (TNKB) & 5 digit terakhir nomor rangka kendaraan',
			'KTP Elektronik pemilik sesuai nama pada STNK',
			'STNK asli yang masih berlaku (untuk pengesahan 5 tahunan wajib cek fisik)',
			'Bukti lunas SWDKLLJ (otomatis terhitung dalam kode bayar e-Samsat)'
		],
		procedures: [
			'Masukkan nomor polisi dan NIK pemilik untuk melihat rincian pokok PKB serta SWDKLLJ resmi.',
			'Terbitkan kode bayar e-Samsat (berlaku 2×24 jam) dan bayar melalui QRIS, Bank Daerah, atau gerai ritel resmi.',
			'Unduh Tanda Bukti Pelunasan Kewajiban Pembayaran (e-TBPKP) sebagai bukti sah digital atau cetak stiker pengesahan di loket Samsat/MPP.'
		],
		serviceProduct: 'e-TBPKP Digital & Pengesahan STNK Tahunan / 5 Tahunan',
		complaintChannel: 'Helpdesk Bapenda Sulteng (0451) 421111 atau LaporSulteng (bebas pungli)',
		agency: 'Bapenda Provinsi Sulawesi Tengah & UPT Samsat 13 Kab/Kota',
		actionLabel: 'Lihat Panduan & Tarif',
		featured: true
	},
	{
		id: 'ppdb-sma-smk-beasiswa',
		index: '02',
		title: 'Pendaftaran SMA/SMK/SLB Negeri (SPMB/PPDB) & Beasiswa BERANI Cerdas',
		category: 'Pendidikan & Beasiswa',
		lifeEvent: 'Sekolah & Kuliah',
		personas: ['Pelajar & Mahasiswa', 'Warga Umum'],
		jurisdiction: 'Kewenangan Provinsi',
		jurisdictionNote:
			'Pendidikan menengah (SMA, SMK, dan SLB) merupakan kewenangan Pemerintah Provinsi Sulawesi Tengah; SD dan SMP berada pada Dinas Pendidikan Kabupaten/Kota.',
		sla: 'Verifikasi Berkas 2 Hari Kerja · Pengumuman Terjadwal',
		fee: 'Gratis (Rp 0 · Bebas Pungutan Formulir & Pendaftaran)',
		channel: 'Portal SPMB Disdik Sulteng & Posko Bantu di SMA/SMK Negeri',
		summary:
			'Pendaftaran daring SMA/SMK/SLB Negeri jalur domisili, afirmasi, mutasi, dan prestasi, sekaligus pengajuan Beasiswa BERANI Cerdas Mahasiswa Sulawesi Tengah.',
		requirements: [
			'Ijazah atau Surat Keterangan Lulus SMP/MTs sederajat (atau KHS untuk Beasiswa BERANI Cerdas)',
			'Kartu Keluarga berdomisili di Provinsi Sulawesi Tengah minimal 1 tahun sebelum pendaftaran',
			'Akta kelahiran / surat keterangan lahir calon peserta didik',
			'Kartu KIP / PKH / bukti DTKS (khusus jalur afirmasi keluarga prasejahtera)'
		],
		procedures: [
			'Pilih jalur masuk (Domisili, Afirmasi, Prestasi, atau Mutasi) dan cek titik koordinat rumah terhadap sekolah tujuan.',
			'Unggah dokumen secara daring atau datang ke posko bantuan verifikasi di SMA/SMK terdekat bila tidak memiliki perangkat.',
			'Pantau peringkat sementara dan hasil seleksi secara terbuka melalui nomor pendaftaran tanpa perlu login berulang.'
		],
		serviceProduct: 'Bukti Penerimaan Siswa Baru SMA/SMK Negeri atau SK Beasiswa BERANI Cerdas',
		complaintChannel: 'Posko Pengaduan Disdik Sulawesi Tengah & LaporSulteng (1×24 jam)',
		agency: 'Dinas Pendidikan Provinsi Sulawesi Tengah',
		actionLabel: 'Lihat Syarat & Jalur',
		featured: true
	},
	{
		id: 'oss-nib-umkm',
		index: '03',
		title: 'Penerbitan NIB, Sertifikasi Halal & Perizinan Berusaha (OSS RBA)',
		category: 'Perizinan & UMKM',
		lifeEvent: 'Memulai Usaha',
		personas: ['Pelaku Usaha'],
		jurisdiction: 'Kewenangan Provinsi',
		jurisdictionNote:
			'Perizinan berusaha lintas kabupaten/kota dan fasilitasi NIB/Halal UMKM dilaksanakan DPMPTSP & Diskop UKM Provinsi; PBG/IMB bangunan lokal ditangani Kab/Kota.',
		sla: 'Terbit Otomatis · 1 Hari Kerja (Risiko Rendah)',
		fee: 'Gratis (Rp 0)',
		channel: 'Online OSS RBA & Klinik Perizinan Mal Pelayanan Publik',
		summary:
			'Pendaftaran Nomor Induk Berusaha (NIB), sertifikat standar usaha, fasilitasi sertifikasi Halal self-declare, serta rekomendasi KUR elektronik 3 hari kerja.',
		requirements: [
			'KTP Elektronik & NPWP aktif pemilik usaha atau pengurus koperasi',
			'Alamat lokasi usaha yang sesuai peruntukan tata ruang',
			'Kode KBLI 5 digit sesuai bidang kegiatan usaha',
			'Email aktif dan nomor WhatsApp untuk pengiriman berkas elektronik'
		],
		procedures: [
			'Tentukan kode KBLI dan tingkat risiko usaha (Rendah, Menengah, atau Tinggi) bersama panduan HTML atau petugas MPP.',
			'Isi data profil usaha pada sistem OSS RBA atau ikuti pendampingan Klinik Perizinan di Mal Pelayanan Publik.',
			'Terima NIB elektronik bertanda tangan digital; lanjutkan ke menu KUR Elektronik bila membutuhkan akses pembiayaan UMKM.'
		],
		serviceProduct: 'Sertifikat Nomor Induk Berusaha (NIB) & Sertifikat Standar Elektronik',
		complaintChannel: 'Helpdesk DPMPTSP (0451) 424490 atau SP4N-LAPOR!',
		agency: 'Dinas Penanaman Modal & PTSP · Diskop UKM',
		actionLabel: 'Buka Standar OSS',
		featured: true
	},
	{
		id: 'jaminan-kesehatan-dtks',
		index: '04',
		title: 'Antrean RSUD Undata Palu, Program BERANI Sehat & Cek Bansos DTKS',
		category: 'Kesehatan & Sosial',
		lifeEvent: 'Kesehatan & Bantuan',
		personas: ['Warga Umum'],
		jurisdiction: 'Kewenangan Provinsi',
		jurisdictionNote:
			'RSUD Undata Palu (Kelas B Pendidikan) dan RSUD Madani dikelola Pemerintah Provinsi Sulawesi Tengah; Puskesmas dikelola Kabupaten/Kota.',
		sla: 'Respon Rujukan 1×24 Jam · IGD Darurat 24 Jam (PSC 119)',
		fee: 'Gratis (Rp 0 bagi peserta JKN/BPJS & BERANI Sehat)',
		channel: 'RSUD Undata Palu, Call Center 119 & Dinas Sosial Sulteng',
		summary:
			'Pengecekan ketersediaan tempat tidur RSUD Undata Palu, pendaftaran poli rawat jalan daring, aktivasi layanan kesehatan BERANI Sehat, dan usulan pemutakhiran data bansos DTKS.',
		requirements: [
			'Kartu Keluarga dan KTP domisili Provinsi Sulawesi Tengah',
			'Surat rujukan berjenjang dari Puskesmas/FKTP (kecuali kondisi gawat darurat IGD)',
			'Kartu BPJS Kesehatan / KIS aktif atau surat keterangan domisili untuk layanan BERANI Sehat',
			'Berita acara musyawarah desa/kelurahan (khusus usulan pemutakhiran DTKS)'
		],
		procedures: [
			'Periksa jadwal dokter spesialis dan ketersediaan ruang rawat inap RSUD Undata Palu sebelum berangkat.',
			'Daftarkan rujukan secara daring atau hubungi PSC 119 untuk penanganan ambulans dan kegawatdaruratan medis.',
			'Untuk usulan DTKS, ajukan verifikasi melalui desa/kelurahan yang tersinkronisasi dengan Dinas Sosial Provinsi Sulawesi Tengah.'
		],
		serviceProduct:
			'Nomor Antrean Poli RSUD Undata, Jaminan BERANI Sehat, atau Tanda Terima Usulan DTKS',
		complaintChannel: 'PSC 119, Loket Pengaduan RSUD Undata & LaporSulteng',
		agency: 'Dinas Kesehatan · RSUD Undata Palu & Dinas Sosial Sulteng',
		actionLabel: 'Cek Layanan Medis',
		featured: true
	},
	{
		id: 'lowongan-kerja-blk',
		index: '05',
		title: 'Portal Lowongan Kerja Resmi & Pelatihan Vokasi Gratis (BLK Palu)',
		category: 'Pekerjaan & Vokasi',
		lifeEvent: 'Cari Kerja & Keterampilan',
		personas: ['Pencari Kerja', 'Pelajar & Mahasiswa'],
		jurisdiction: 'Kewenangan Provinsi',
		jurisdictionNote:
			'UPT Balai Latihan Kerja (BLK) Palu sertifikasi BNSP dan informasi pasar kerja lintas kabupaten dikelola Disnakertrans Provinsi Sulawesi Tengah.',
		sla: 'Verifikasi Pelatihan 3 Hari Kerja · Pembuatan AK-1 di Hari yang Sama',
		fee: 'Gratis (Rp 0 · Termasuk Modul, Alat Praktik & Uji Kompetensi BNSP)',
		channel: 'Portal Karir Sulteng & UPT BLK Palu',
		summary:
			'Akses lowongan kerja terverifikasi dari perusahaan dan kawasan industri di 13 kabupaten/kota Sulawesi Tengah, pelatihan vokasi bersertifikat BNSP, dan konsultasi ketenagakerjaan.',
		requirements: [
			'KTP Elektronik Provinsi Sulawesi Tengah (usia minimal 17 tahun)',
			'Ijazah pendidikan terakhir (SMP, SMA/SMK, atau Perguruan Tinggi)',
			'Pas foto terbaru berlatar polos untuk kartu peserta & sertifikat',
			'Nomor WhatsApp aktif untuk panggilan wawancara seleksi BLK'
		],
		procedures: [
			'Pilih kejuruan pelatihan BLK yang tersedia atau telusuri lowongan terverifikasi berdasarkan kabupaten tujuan.',
			'Lengkapi formulir pendaftaran daring atau gunakan komputer pendampingan di kantor UPT BLK terdekat.',
			'Ikuti pelatihan intensif (18–30 hari) hingga uji kompetensi BNSP dan penyaluran temu kerja (Job Fair).'
		],
		serviceProduct:
			'Sertifikat Pelatihan Vokasi & Sertifikat Kompetensi BNSP / Kartu Pencari Kerja',
		complaintChannel: 'Pengawas Ketenagakerjaan Disnakertrans Sulteng & LaporSulteng',
		agency: 'Dinas Tenaga Kerja & Transmigrasi · UPT BLK Palu',
		actionLabel: 'Lihat Pelatihan & Kerja'
	},
	{
		id: 'kur-inkubasi-umkm',
		index: '06',
		title: 'Verifikasi KUR Elektronik & Inkubasi Koperasi UMKM Sulawesi Tengah',
		category: 'Perizinan & UMKM',
		lifeEvent: 'Memulai Usaha',
		personas: ['Pelaku Usaha'],
		jurisdiction: 'Kewenangan Provinsi',
		jurisdictionNote:
			'Pembinaan koperasi lintas kabupaten, kurasi e-Katalog Lokal, dan integrasi data KUR Provinsi dilaksanakan Diskop & UKM Provinsi Sulawesi Tengah.',
		sla: 'Verifikasi 3 Hari Kerja',
		fee: 'Gratis (Rp 0)',
		channel: 'Online · Diskop & UKM Provinsi Sulteng & Balai Pelatihan KUKM',
		summary:
			'Rekomendasi percepatan Kredit Usaha Rakyat (KUR) berbasis data NIB, kurasi kemasan produk unggulan Sulawesi Tengah, serta pendaftaran e-Katalog Lokal.',
		requirements: [
			'NIB aktif minimal 6 bulan operasional',
			'Catatan omzet sederhana 3 bulan terakhir',
			'Foto produk dan izin edar PIRT/Halal (dibantu fasilitasi bila belum memiliki)'
		],
		procedures: [
			'Ajukan verifikasi usaha mikro/koperasi dengan melampirkan nomor NIB aktif.',
			'Tim kurator Diskop UKM memverifikasi kelayakan usaha dalam 3 hari kerja tanpa survei berulang.',
			'Terima surat rekomendasi elektronik yang langsung tersambung ke bank penyalur KUR dan e-Katalog Lokal.'
		],
		serviceProduct: 'Sertifikat Rekomendasi KUR Elektronik & Akun Kurasi e-Katalog Lokal',
		complaintChannel: 'Klinik KUKM Sulteng (0451) 481204 & LaporSulteng',
		agency: 'Dinas Koperasi & UKM Provinsi Sulawesi Tengah',
		actionLabel: 'Daftar KUR & Inkubasi'
	},
	{
		id: 'transportasi-dukcapil-router',
		index: '07',
		title: 'Jadwal Bus Trans Palu & Rujukan Satu Pintu Dukcapil 13 Kab/Kota',
		category: 'Transportasi & Kependudukan',
		lifeEvent: 'Transportasi & Identitas',
		personas: ['Warga Umum', 'Pelajar & Mahasiswa', 'Pencari Kerja'],
		jurisdiction: 'Rujukan Satu Pintu (Kab/Kota)',
		jurisdictionNote:
			'Angkutan lintas kabupaten/kota (Palu–Sigi–Donggala) adalah kewenangan Provinsi; penerbitan KTP-el, KK, dan Akta Sipil ditangani Disdukcapil Kabupaten/Kota melalui loket terintegrasi MPP.',
		sla: 'Jadwal Real-Time · Penerbitan Dokumen Dukcapil 1–2 Hari Kerja',
		fee: 'Gratis (Rp 0 untuk seluruh dokumen Dukcapil · Subsidi Pelajar Bus Trans Palu)',
		channel: 'Loket Terpadu MPP Kota Palu & Disdukcapil 13 Kab/Kota',
		summary:
			'Informasi koridor Bus Trans Palu, jadwal pelabuhan penyeberangan rakyat Banggai & Togean, serta rute satu pintu menuju layanan KTP-el, KK, Akta Kelahiran, dan aktivasi IKD.',
		requirements: [
			'Nomor Induk Kependudukan (NIK) pemohon untuk aktivasi Identitas Kependudukan Digital (IKD)',
			'Surat Keterangan Lahir/Nikah/Pindah (khusus pembaruan KK & Akta di Disdukcapil Kab/Kota)',
			'Kartu Pelajar / KTP Lansia (khusus pendaftaran tarif subsidi Rp 0 Bus Trans Palu)'
		],
		procedures: [
			'Periksa kewenangan layanan di kotak panduan ini agar tidak salah mendatangi kantor dinas.',
			'Untuk dokumen kependudukan, bawa berkas ke loket Dukcapil di Mal Pelayanan Publik Kota Palu atau kantor Disdukcapil Kab/Kota domisili Anda.',
			'Untuk rute Bus Trans Palu, cek jam keberangkatan koridor utama (05:30–20:30 WITA) di papan informasi halte.'
		],
		serviceProduct: 'Kartu/Aplikasi IKD Aktif, Kutipan Akta/KK, atau Kartu Subsidi Transportasi',
		complaintChannel: 'Call Center 112 & LaporSulteng (No Wrong Door)',
		agency: 'Dinas Perhubungan Sulteng & Integrasi Disdukcapil Kab/Kota',
		actionLabel: 'Lihat Rute & Rujukan'
	},
	{
		id: 'sp4n-lapor',
		index: '08',
		title: 'Pengaduan Warga LaporSulteng (SP4N-LAPOR! & Mode Anonim)',
		category: 'Pengaduan',
		lifeEvent: 'Lapor Masalah',
		personas: ['Warga Umum', 'Pelaku Usaha', 'Pencari Kerja', 'Pelajar & Mahasiswa'],
		jurisdiction: 'Kewenangan Provinsi',
		jurisdictionNote:
			'Menerapkan kebijakan No Wrong Door: warga tidak perlu menebak dinas pengelola. Sistem LaporSulteng menyalurkan otomatis ke OPD Provinsi atau 13 Kab/Kota berwenang.',
		sla: 'Disposisi Maks. 3 Hari Kerja · Penyelesaian Maks. 60 Hari Kerja',
		fee: 'Gratis (Rp 0)',
		channel: 'Portal Web, Aplikasi LaporSulteng (Mode Anonim/Rahasia), 112 & MPP Palu',
		summary:
			'Laporkan jalan provinsi rusak (termasuk Koridor Kebun Kopi), drainase Sungai Palu & Gumbasa, kendala RSUD Undata/SPMB, atau pungutan liar dengan perlindungan kerahasiaan identitas.',
		requirements: [
			'Kategori masalah dan lokasi kejadian (Kabupaten/Kota & Kecamatan di Sulawesi Tengah)',
			'Uraian singkat kronologi kejadian minimal 20 karakter',
			'Identitas pelapor bersifat opsional apabila Anda mengaktifkan Mode Anonim/Rahasia'
		],
		procedures: [
			'Pilih jenis masalah dan lokasi pada formulir pengaduan; centang Mode Anonim jika ingin menyembunyikan nama.',
			'Kirim laporan untuk langsung menerima Nomor Tiket Registrasi beserta nama Pejabat Penghubung penanggung jawab.',
			'Pantau status tindak lanjut lewat Lacak Tiket; laporan tak tertangani dalam 60 hari kerja otomatis dieskalasi ke Ombudsman RI Perwakilan Sulawesi Tengah.'
		],
		serviceProduct: 'Tanda Terima Nomor Tiket Registrasi & Laporan Tindak Lanjut Resmi',
		complaintChannel: 'Inspektorat Provinsi Sulawesi Tengah & Ombudsman RI Perwakilan Sulteng',
		agency: 'Inspektorat Daerah & Diskominfo Santik Prov. Sulawesi Tengah',
		actionLabel: 'Buat Laporan Sekarang'
	}
];

export const NEWS_CATEGORIES: readonly NewsCategory[] = [
	'Semua',
	'Berita',
	'Pelatihan',
	'Pengumuman'
] as const;

export const NEWS_ARTICLES: NewsArticle[] = [
	{
		id: 'rakor-koperasi-desa-2026',
		title:
			'Rapat Koordinasi Penguatan Koperasi Kelurahan & Digitalisasi 25 Ribu Pelaku UMKM Daerah',
		category: 'Berita',
		date: '25 Sep 2026',
		readTime: '3 mnt baca',
		author: 'PPID Pelaksana',
		excerpt:
			'Pemerintah Provinsi menyepakati integrasi data koperasi desa dengan sistem verifikasi KUR elektronik guna mempercepat pembiayaan usaha produktif di 13 kabupaten/kota.',
		body: [
			'Pemerintah Provinsi Sulawesi Tengah bersama 13 pemerintah kabupaten/kota resmi menyepakati peta jalan percepatan digitalisasi koperasi dan UMKM dalam Rapat Koordinasi Evaluasi Ekonomi Daerah Tahun 2026 di Palu.',
			'Melalui integrasi basis data tunggal antara Dinas Koperasi & UKM Provinsi Sulawesi Tengah dengan perbankan penyalur, pelaku usaha mikro yang telah memiliki Nomor Induk Berusaha (NIB) kini dapat memangkas waktu verifikasi Kredit Usaha Rakyat dari 14 hari kerja menjadi maksimal 3 hari kerja.',
			'Selain kemudahan akses modal, program ini dilengkapi pendampingan kurasi kemasan, sertifikasi halal gratis, serta perluasan kanal pemasaran ke jaringan pengadaan barang dan jasa pemerintah melalui e-Katalog Lokal.'
		],
		image: GOV_IMAGES.umkmSummit,
		imageAlt:
			'Peserta rapat koordinasi dan pelaku UMKM Sulawesi Tengah berdiskusi bersama pendamping dinas di auditorium pemerintahan',
		featured: true
	},
	{
		id: 'koridor-pesisir-tw3',
		title: 'Pemutihan Denda Pajak Kendaraan Bermotor & Progres Koridor Kebun Kopi 2026',
		category: 'Pengumuman',
		date: '22 Des 2026',
		readTime: '2 mnt baca',
		author: 'Bapenda & Dinas Bina Marga Sulteng',
		excerpt:
			'Bapenda Provinsi Sulawesi Tengah membuka program pembebasan denda PKB hingga 31 Desember 2026 bersamaan dengan percepatan preservasi jalur logistik Kebun Kopi dan Jembatan IV Palu.',
		body: [
			'Badan Pendapatan Daerah Provinsi Sulawesi Tengah menetapkan pembebasan sanksi administratif keterlambatan Pajak Kendaraan Bermotor (PKB) serta Bea Balik Nama Kendaraan Bermotor (BBNKB) penyerahan kedua hingga 31 Desember 2026 di seluruh 13 UPT Samsat dan gerai MPP Kota Palu.',
			'Secara paralel, Dinas Bina Marga dan Penataan Ruang melaporkan percepatan stabilisasi lereng dan pelebaran bahu jalan di Koridor Kebun Kopi (Palu–Parigi) serta pengujian penerangan Jembatan IV Palu.',
			'Seluruh dokumen kontrak, progres bulanan, dan realisasi APBD 2026 dapat diakses publik melalui menu Transparansi APBD dan portal PPID Utama Provinsi Sulawesi Tengah.'
		],
		image: GOV_IMAGES.infrastructure,
		imageAlt:
			'Jembatan pesisir Teluk Palu dan jalur transportasi logistik utama Sulawesi Tengah pada malam hari'
	},
	{
		id: 'inkubasi-pabeta-2026',
		title: 'Jadwal SPMB SMA/SMK/SLB Negeri & Beasiswa BERANI Cerdas 2026 di 13 Kabupaten/Kota',
		category: 'Pengumuman',
		date: '18 Des 2026',
		readTime: '2 mnt baca',
		author: 'Dinas Pendidikan Prov. Sulawesi Tengah',
		excerpt:
			'Pendaftaran SMA/SMK/SLB Negeri tanpa biaya formulir serta pembukaan verifikasi Beasiswa BERANI Cerdas bagi mahasiswa asal Sulawesi Tengah.',
		body: [
			'Dinas Pendidikan Provinsi Sulawesi Tengah mengumumkan petunjuk teknis Sistem Penerimaan Murid Baru (SPMB/PPDB) jenjang SMA, SMK, dan SLB Negeri Tahun Ajaran 2026/2027 beserta pembukaan gelombang beasiswa BERANI Cerdas.',
			'Posko bantuan verifikasi berkas tersedia di setiap SMA/SMK Negeri serta Mal Pelayanan Publik Kota Palu bagi orang tua atau calon siswa yang belum memiliki perangkat digital.',
			'Pendaftaran dilakukan secara daring gratis (Rp 0) melalui menu Layanan Publik pada portal resmi sultengprov.go.id.'
		]
	},
	{
		id: 'konsultasi-raperda-pemasaran',
		title: 'Uji Publik Raperda Perlindungan Lahan Pertanian & Irigasi Lembah Palu–Sigi',
		category: 'Pengumuman',
		date: '14 Des 2026',
		readTime: '2 mnt baca',
		author: 'Biro Hukum & DTPH Sulawesi Tengah',
		excerpt:
			'Petani, akademisi, dan masyarakat Sulawesi Tengah diundang memberi masukan tertulis atas naskah akademik Raperda perlindungan lahan pangan berkelanjutan.',
		body: [
			'Sesuai prinsip partisipasi bermakna dalam pembentukan peraturan daerah, Biro Hukum Setda Provinsi Sulawesi Tengah membuka ruang konsultasi publik terhadap Rancangan Peraturan Daerah Perlindungan Lahan Pertanian dan Jaringan Irigasi Lembah Palu–Sigi.',
			'Naskah akademik dan draf pasal lengkap tersedia pada bagian Dokumen PPID dengan kode registrasi PPID-2026-019. Tanggapan resmi dapat disampaikan melalui formulir Konsultasi Publik dan PPID di portal ini.'
		]
	},
	{
		id: 'pelatihan-vco-kelapa',
		title:
			'Pelatihan Nilai Tambah Komoditas Kelapa & Produksi VCO Standar Ekspor di Kabupaten Donggala',
		category: 'Pelatihan',
		date: '08 Des 2026',
		readTime: '2 mnt baca',
		author: 'UPT Balai Pelatihan KUKM Sulteng',
		excerpt:
			'Sebanyak 80 pengrajin dan kelompok tani mengikuti bimbingan teknis pengolahan Virgin Coconut Oil berstandar SNI guna meningkatkan margin penjualan petani.',
		body: [
			'Guna mendorong hilirisasi komoditas perkebunan rakyat Sulawesi Tengah, Dinas Koperasi & UKM menyelenggarakan bimbingan teknis produksi Virgin Coconut Oil (VCO) higienis metode cold-pressed selama empat hari di Kabupaten Donggala.',
			'Produk hasil pelatihan langsung difasilitasi uji laboratorium mutu pangan serta didaftarkan ke dalam etalase Direktori Produk Unggulan Provinsi Sulawesi Tengah.'
		]
	}
];

export const SERVICE_HOURS = [
	{ label: 'Senin – Kamis', value: '08:00 – 16:00 WITA' },
	{ label: 'Jumat', value: '08:00 – 16:30 WITA' },
	{ label: 'Layanan Darurat', value: 'Call Center 112 (24 Jam)' },
	{ label: 'Kantor Gubernur', value: 'Jl. Dr. Sam Ratulangi No. 101, Palu' }
] as const;

export const REGIONAL_AGENDA: AgendaItem[] = [
	{
		id: 'agenda-digital-marketing',
		date: '04',
		month: 'JAN',
		title: 'Workshop Pemasaran Digital & E-Katalog Lokal UMKM Sulawesi Tengah',
		location: 'Gedung Balai Pelatihan KUKM Palu',
		organizer: 'Dinas Koperasi & UKM Sulteng',
		quota: '120 Peserta · Gratis',
		description:
			'Sesi praktik pendaftaran produk UMKM Sulawesi Tengah ke e-Katalog Pemerintah Daerah serta optimalisasi katalog pemasaran digital.'
	},
	{
		id: 'agenda-konsultasi-raperda',
		date: '09',
		month: 'JAN',
		title: 'Forum Uji Publik Raperda Irigasi Lembah Palu–Sigi & Trans Palu 2027',
		location: 'Gedung Pogombo Kantor Gubernur Palu & Daring',
		organizer: 'Biro Hukum, Dishub & Bappeda Sulteng',
		quota: 'Terbuka untuk Umum',
		description:
			'Pemaparan naskah akademik serta penyerapan aspirasi petani, penumpang bus Trans Palu, akademisi, dan pelaku usaha.'
	},
	{
		id: 'agenda-oss-jemput-bola',
		date: '14',
		month: 'JAN',
		title: 'Klinik Perizinan OSS RBA & Sertifikasi Halal Jemput Bola',
		location: 'MPP Kota Palu, Luwuk & Poso',
		organizer: 'DPMPTSP Prov. Sulawesi Tengah',
		quota: '250 Kuota NIB/Hari',
		description:
			'Pendampingan langsung penerbitan NIB, sertifikat halal self-declare, dan konsultasi tata ruang bagi pelaku usaha mikro.'
	},
	{
		id: 'agenda-temu-bisnis',
		date: '22',
		month: 'JAN',
		title: 'Temu Mitra Bisnis, Perbankan KUR & Pameran Wastra Sutra Donggala',
		location: 'Plaza Kantor Gubernur Sulawesi Tengah, Palu',
		organizer: 'Pemprov Sulteng & Bank Indonesia Perwakilan Sulteng',
		quota: '85 Tenant Terkurasi',
		description:
			'Pertemuan langsung antara produsen komoditas unggulan Sulawesi Tengah dengan eksportir, peritel nasional, dan lembaga pembiayaan.'
	}
];

export const APBD_SECTORS: ApbdSector[] = [
	{
		id: 'infrastruktur',
		code: 'SEKTOR 01',
		title: 'Infrastruktur & Konektivitas Wilayah (Jalan, Irigasi & Air)',
		allocatedBillion: 1680,
		realizedBillion: 1480,
		summary:
			'Preservasi ruas jalan provinsi termasuk Koridor Kebun Kopi, rehabilitasi jaringan irigasi Gumbasa–Palu, drainase pengendali banjir, serta pelabuhan penyeberangan pulau.',
		auditNote: 'Opini BPK RI: Wajar Tanpa Pengecualian (WTP) 11 Tahun Berturut-turut',
		documentRef: 'DPA-BMPR-CIKASDA-2026/01 · Realisasi 88,1%',
		subPrograms: [
			{
				name: 'Preservasi Jalan Provinsi & Koridor Kebun Kopi',
				allocatedT: 'Rp 840 M',
				realizedT: 'Rp 748 M',
				percent: 89.0
			},
			{
				name: 'Irigasi Gumbasa & Pengendalian Sungai Palu',
				allocatedT: 'Rp 510 M',
				realizedT: 'Rp 446 M',
				percent: 87.5
			},
			{
				name: 'Transportasi Trans Palu & Pelabuhan Rakyat',
				allocatedT: 'Rp 330 M',
				realizedT: 'Rp 286 M',
				percent: 86.7
			}
		]
	},
	{
		id: 'pendidikan-kesehatan',
		code: 'SEKTOR 02',
		title: 'Pendidikan (SMA/SMK/Beasiswa) & Kesehatan (RSUD Undata)',
		allocatedBillion: 2510,
		realizedBillion: 2280,
		summary:
			'Pemenuhan alokasi wajib pendidikan SMA/SMK/SLB Negeri, Beasiswa BERANI Cerdas, penguatan peralatan medis RSUD Undata Palu, dan layanan BERANI Sehat di 13 Kab/Kota.',
		auditNote: 'Realisasi BOSDA, BERANI Cerdas & BERANI Sehat tersebar di 13 Kabupaten/Kota',
		documentRef: 'DPA-DIK-KES-2026/02 · Realisasi 90,8%',
		subPrograms: [
			{
				name: 'Operasional & Revitalisasi SMA/SMK/SLB Negeri',
				allocatedT: 'Rp 1.240 M',
				realizedT: 'Rp 1.132 M',
				percent: 91.3
			},
			{
				name: 'RSUD Undata Palu, RSUD Madani & BERANI Sehat',
				allocatedT: 'Rp 890 M',
				realizedT: 'Rp 806 M',
				percent: 90.6
			},
			{
				name: 'Beasiswa BERANI Cerdas & Penanganan Stunting',
				allocatedT: 'Rp 380 M',
				realizedT: 'Rp 342 M',
				percent: 90.0
			}
		]
	},
	{
		id: 'ekonomi-umkm',
		code: 'SEKTOR 03',
		title: 'Ekonomi Kerakyatan, Pangan, Pertanian & UMKM',
		allocatedBillion: 940,
		realizedBillion: 835,
		summary:
			'Stabilisasi harga pangan 26 pasar rakyat, hilirisasi kakao Parigi–Poso, kopi Napu, rumput laut Banggai, perikanan pesisir, serta fasilitasi NIB & KUR UMKM.',
		auditNote: 'Total pagu APBD 2026 Rp 5.840 M · Realisasi keseluruhan Rp 5.240 M (89,7%)',
		documentRef: 'DPA-KUKM-DTPH-2026/03 · Realisasi 88,8%',
		subPrograms: [
			{
				name: 'Ketahanan Pangan & Operasi Pasar 26 Pasar',
				allocatedT: 'Rp 340 M',
				realizedT: 'Rp 304 M',
				percent: 89.4
			},
			{
				name: 'Hilirisasi Kakao, Kopi Napu & Perikanan Banggai',
				allocatedT: 'Rp 360 M',
				realizedT: 'Rp 318 M',
				percent: 88.3
			},
			{
				name: 'Inkubasi Koperasi, UMKM & Sertifikasi Halal',
				allocatedT: 'Rp 240 M',
				realizedT: 'Rp 213 M',
				percent: 88.8
			}
		]
	},
	{
		id: 'transformasi-spbe',
		code: 'SEKTOR 04',
		title: 'Perlindungan Sosial, Kebencanaan & Tata Kelola SPBE',
		allocatedBillion: 710,
		realizedBillion: 645,
		summary:
			'Kesiapsiagaan darurat BPBD & Call Center 112, dukungan sosial warga rentan, operasional 49 OPD Provinsi, keamanan siber CSIRT, dan portal terbuka sultengprov.go.id.',
		auditNote:
			'Total APBD Provinsi Sulawesi Tengah 2026: Pagu Rp 5.840 M · Realisasi Rp 5.240 M (89,7%)',
		documentRef: 'DPA-SETDA-KOMINFO-2026/04 · Realisasi 90,8%',
		subPrograms: [
			{
				name: 'Jaring Pengaman Sosial & Kesiapsiagaan BPBD 112',
				allocatedT: 'Rp 310 M',
				realizedT: 'Rp 283 M',
				percent: 91.3
			},
			{
				name: 'Infrastruktur Digital, Satu Data & CSIRT Sulteng',
				allocatedT: 'Rp 220 M',
				realizedT: 'Rp 199 M',
				percent: 90.5
			},
			{
				name: 'Tata Kelola Pemerintahan & MPP 13 Kab/Kota',
				allocatedT: 'Rp 180 M',
				realizedT: 'Rp 163 M',
				percent: 90.6
			}
		]
	}
];

export const UMKM_CATEGORIES: readonly UmkmCategory[] = [
	'Semua Produk',
	'Wastra & Kerajinan',
	'Kuliner & Olahan',
	'Komoditas Unggulan'
] as const;

export const UMKM_PRODUCTS: UmkmProduct[] = [
	{
		id: 'tenun-donggala-bomba',
		code: 'UMKM-01',
		name: 'Kain Tenun Sutra Donggala Motif Bomba',
		category: 'Wastra & Kerajinan',
		producer: 'Sentra Tenun Donggala Indah',
		region: 'Kabupaten Donggala',
		nibStatus: 'NIB Terverifikasi · Indikasi Geografis',
		priceRange: 'Rp 850.000 – Rp 2.400.000',
		description:
			'Ditenun manual menggunakan alat tenun bukan mesin (ATBM) oleh pengrajin generasi ketiga dengan pewarna alami motif geometris khas pesisir.',
		contactHandle: '@tenun-donggala-indah',
		image: GOV_IMAGES.umkmTenun,
		imageAlt:
			'Kain tenun sutra Donggala bermotif geometris merah tua dan emas di atas batu vulkanik gelap'
	},
	{
		id: 'kopi-kakao-napu',
		code: 'UMKM-02',
		name: 'Kopi Single-Origin Napu & Kakao Fermentasi',
		category: 'Komoditas Unggulan',
		producer: 'Koperasi Tani Mandiri Dataran Napu',
		region: 'Kabupaten Poso',
		nibStatus: 'NIB Terverifikasi · Halal MUI · SNI',
		priceRange: 'Rp 115.000 – Rp 290.000',
		description:
			'Biji arabika dataran tinggi 1.400 mdpl dan kakao fermentasi 72 jam hasil panen koperasi petani binaan dengan standar sangrai ekspor.',
		contactHandle: '@koperasi-tani-napu',
		image: GOV_IMAGES.umkmCoffee,
		imageAlt:
			'Biji kopi sangrai single-origin, buah kakao fermentasi, dan kemasan kaleng hitam matte di atas batu basalt'
	},
	{
		id: 'vco-murni-parigi',
		code: 'UMKM-03',
		name: 'Virgin Coconut Oil (VCO) Cold-Pressed',
		category: 'Kuliner & Olahan',
		producer: 'UD Kelapa Sejahtera Parigi',
		region: 'Kabupaten Parigi Moutong',
		nibStatus: 'NIB Terverifikasi · BPOM MD · Halal',
		priceRange: 'Rp 65.000 – Rp 145.000',
		description:
			'Minyak kelapa murni olahan dingin tanpa pemanasan berlebih, mempertahankan kandungan asam laurat alami untuk kebutuhan pangan dan kesehatan.',
		contactHandle: '@kelapa-sejahtera-parigi'
	},
	{
		id: 'olahan-rumput-laut-banggai',
		code: 'UMKM-04',
		name: 'Dodol & Tepung Rumput Laut Pesisir Banggai',
		category: 'Kuliner & Olahan',
		producer: 'Kelompok Usaha Pesisir Banggai',
		region: 'Kabupaten Banggai Laut',
		nibStatus: 'NIB Terverifikasi · PIRT · Halal',
		priceRange: 'Rp 35.000 – Rp 95.000',
		description:
			'Olahan rumput laut Eucheuma cottonii budidaya nelayan lokal yang diproses higienis menjadi pangan ringan dan bahan baku industri kuliner.',
		contactHandle: '@pesisir-banggai-olahan'
	}
];

export const PPID_CLASSIFICATIONS: readonly PpidClassification[] = [
	'Semua Dokumen',
	'Informasi Berkala',
	'Informasi Setiap Saat',
	'Informasi Serta-Merta',
	'Informasi Dikecualikan'
] as const;

export const PPID_DOCUMENTS: PpidDocument[] = [
	{
		id: 'ppid-apbd-2026',
		code: 'PPID-2026-001',
		title: 'Ringkasan APBD & Laporan Realisasi Anggaran (LRA) Triwulan III 2026',
		classification: 'Informasi Berkala',
		year: '2026',
		unit: 'Badan Pengelola Keuangan & Aset Daerah',
		fileSize: 'PDF · 4,2 MB',
		summary:
			'Memuat rincian postur pendapatan daerah, alokasi belanja per urusan pemerintahan, pembiayaan daerah, serta capaian serapan hingga September 2026.',
		legalBasis: 'UU No. 14 Tahun 2008 Pasal 9 tentang Keterbukaan Informasi Publik'
	},
	{
		id: 'ppid-lkpd-bpk',
		code: 'PPID-2026-004',
		title: 'Laporan Keuangan Pemerintah Daerah (LKPD) Audited BPK RI',
		classification: 'Informasi Berkala',
		year: '2025',
		unit: 'Inspektorat & BPKAD Provinsi',
		fileSize: 'PDF · 8,6 MB',
		summary:
			'Neraca daerah, laporan operasional, laporan arus kas, catatan atas laporan keuangan, beserta opini Wajar Tanpa Pengecualian (WTP) dari BPK RI.',
		legalBasis: 'Peraturan Komisi Informasi No. 1 Tahun 2021'
	},
	{
		id: 'ppid-sop-perizinan',
		code: 'PPID-2026-011',
		title: 'Standar Pelayanan Publik (SPP) & Maklumat Layanan Terpadu OSS',
		classification: 'Informasi Setiap Saat',
		year: '2026',
		unit: 'DPMPTSP Provinsi',
		fileSize: 'PDF · 1,8 MB',
		summary:
			'Daftar lengkap syarat, alur mekanisme, jangka waktu penyelesaian (SLA), dan jaminan layanan bebas biaya (Rp 0) untuk 142 layanan perizinan.',
		legalBasis: 'UU No. 25 Tahun 2009 tentang Pelayanan Publik'
	},
	{
		id: 'ppid-raperda-umkm',
		code: 'PPID-2026-019',
		title: 'Naskah Akademik & Draf Raperda Tata Kelola Pemasaran UMKM',
		classification: 'Informasi Setiap Saat',
		year: '2026',
		unit: 'Biro Hukum & Diskop UKM',
		fileSize: 'PDF · 2,9 MB',
		summary:
			'Dokumen konsultasi publik terbuka bagi masyarakat, pelaku koperasi, dan akademisi untuk menyampaikan masukan pasal regulasi daerah.',
		legalBasis: 'UU No. 13 Tahun 2022 tentang Pembentukan Peraturan Perundang-undangan'
	},
	{
		id: 'ppid-siaga-cuaca',
		code: 'PPID-2026-023',
		title: 'Prosedur Peringatan Dini Banjir Sungai Palu–Gumbasa & Jalur Evakuasi',
		classification: 'Informasi Serta-Merta',
		year: '2026',
		unit: 'BPBD Provinsi Sulawesi Tengah',
		fileSize: 'PDF · 3,1 MB',
		summary:
			'Peta titik kumpul darurat, nomor posko siaga 24 jam, dan protokol tanggap cepat untuk mengantisipasi banjir Sungai Palu, Gumbasa, dan longsor Koridor Kebun Kopi.',
		legalBasis: 'UU No. 14 Tahun 2008 Pasal 10 tentang Informasi Serta-Merta'
	},
	{
		id: 'ppid-daftar-dikecualikan',
		code: 'PPID-2026-027',
		title: 'Penetapan Uji Konsekuensi Daftar Informasi yang Dikecualikan 2026',
		classification: 'Informasi Dikecualikan',
		year: '2026',
		unit: 'PPID Utama Provinsi Sulawesi Tengah',
		fileSize: 'PDF · 1,1 MB',
		summary:
			'Keputusan resmi mengenai rincian data pribadi penduduk (NIK/rekam medis) dan spesifikasi keamanan jaringan CSIRT yang dilindungi kerahasiaannya.',
		legalBasis: 'UU No. 14 Tahun 2008 Pasal 17 & UU No. 27 Tahun 2022 tentang PDP'
	}
];

export const SEED_TICKETS: ServiceTicket[] = [
	{
		code: 'REG-2026-0841',
		applicantName: 'Rahmawati Suryani',
		requestType: 'Permohonan Informasi PPID',
		submittedAt: '21 Des 2026 · 10:14 WITA',
		status: 'Diproses Unit Teknis (Hari ke-3 dari 10)',
		unit: 'PPID Pelaksana · BPKAD Prov. Sulawesi Tengah',
		note: 'Dokumen rincian realisasi hibah koperasi tahun anggaran 2026 sedang dalam tahap verifikasi akhir sebelum dikirim ke email pemohon.'
	},
	{
		code: 'REG-2026-0819',
		applicantName: 'Hendro Prasetyo',
		requestType: 'Pengaduan Layanan Publik (SP4N)',
		submittedAt: '18 Des 2026 · 14:40 WITA',
		status: 'Selesai Ditindaklanjuti',
		unit: 'Dinas Bina Marga & Penataan Ruang Sulteng',
		note: 'Perbaikan lampu penerangan jalan dan drainase di Ruas Koridor Kebun Kopi KM 14 telah selesai dilaksanakan pada 20 Des 2026.'
	},
	{
		code: 'REG-2026-0792',
		applicantName: 'Koperasi Harapan Maju',
		requestType: 'Konsultasi Perizinan & UMKM',
		submittedAt: '15 Des 2026 · 09:05 WITA',
		status: 'Terverifikasi · Siap Unduh Sertifikat',
		unit: 'Dinas Koperasi & UKM Prov. Sulawesi Tengah',
		note: 'Rekomendasi percepatan KUR elektronik telah diterbitkan dan disinkronkan dengan bank penyalur.'
	}
];

// --- PROFIL PEMERINTAH DATA ---

export const VISION_MISSION = {
	period: 'RPJMD 2025 – 2030 · Sulawesi Tengah BERANI',
	vision:
		'Terwujudnya Sulawesi Tengah yang Lebih Maju, Sejahtera, Berdaya Saing, dan Berkelanjutan Berlandaskan Pelayanan Publik Terbuka.',
	missions: [
		{
			index: '01',
			title: 'BERANI Cerdas & BERANI Sehat bagi Seluruh Warga',
			description:
				'Memperluas akses pendidikan SMA/SMK/SLB gratis, beasiswa mahasiswa daerah, serta layanan kesehatan merata berpusat di RSUD Undata Palu.'
		},
		{
			index: '02',
			title: 'BERANI Lancar: Infrastruktur Jalan, Irigasi & Konektivitas Pulau',
			description:
				'Mempercepat preservasi jalan provinsi, Koridor Kebun Kopi, irigasi Lembah Palu–Gumbasa, serta akses pelabuhan rakyat Banggai & Togean.'
		},
		{
			index: '03',
			title: 'BERANI Makmur: Hilirisasi Pangan, Kakao, Kopi & UMKM',
			description:
				'Mendorong nilai tambah komoditas unggulan Sulawesi Tengah, stabilisasi 26 pasar rakyat, dan pembiayaan KUR elektronik bagi koperasi & UMKM.'
		},
		{
			index: '04',
			title: 'BERANI Berintegritas: Birokrasi Terbuka, Digital & Bebas Pungli',
			description:
				'Menyatukan 49 OPD Provinsi dan rujukan 13 Kabupaten/Kota dalam standar pelayanan transparan, APBD terbuka, serta pengaduan LaporSulteng.'
		}
	]
} as const;

export const PROFILE_LEADERS: LeaderProfile[] = [
	{
		id: 'gubernur',
		role: 'Gubernur Provinsi Sulawesi Tengah',
		name: 'Dr. H. Anwar Hafid, M.Si.',
		term: 'Masa Jabatan 2025 – 2030',
		portrait: GOV_IMAGES.profileGovernor,
		portraitAlt: 'Potret resmi Gubernur Provinsi Sulawesi Tengah di gedung pemerintahan',
		education: 'Doktor Ilmu Pemerintahan · Institut Pemerintahan Dalam Negeri (IPDN)',
		previousRole: 'Anggota DPR RI (2019–2024) & Bupati Morowali Dua Periode (2007–2018)',
		statement:
			'Kepercayaan masyarakat lahir dari layanan publik yang pasti waktunya dan anggaran yang terbuka rinciannya. Portal sultengprov.go.id menjadi ruang kerja terbuka bagi seluruh warga di 13 kabupaten dan kota Sulawesi Tengah.'
	},
	{
		id: 'wakil-gubernur',
		role: 'Wakil Gubernur Provinsi Sulawesi Tengah',
		name: 'dr. Reny A. Lamadjido, Sp.PK., M.Kes.',
		term: 'Masa Jabatan 2025 – 2030',
		portrait: GOV_IMAGES.profileViceGovernor,
		portraitAlt:
			'Potret resmi Wakil Gubernur Provinsi Sulawesi Tengah di atrium kantor pemerintahan',
		education: 'Dokter Spesialis Patologi Klinik & Magister Kesehatan · Universitas Hasanuddin',
		previousRole: 'Wakil Wali Kota Palu (2021–2025) & Direktur RSUD Undata Palu',
		statement:
			'Pelayanan kesehatan, pendidikan, dan pemberdayaan ekonomi rakyat harus hadir nyata tanpa berbelit-belit. Setiap warga berhak mendapatkan akses informasi dan bantuan tatap muka maupun digital yang setara.'
	}
];

export const REGIONAL_STATS = [
	{
		label: 'Wilayah Administrasi',
		value: '13 Kab/Kota',
		detail: '175 Kecamatan · 2.017 Desa/Kelurahan'
	},
	{ label: 'Luas Wilayah Daratan', value: '61.841 km²', detail: 'Ibu Kota: Kota Palu · Zona WITA' },
	{ label: 'Jumlah Penduduk', value: '3,12 Juta', detail: 'Proyeksi BPS Sulawesi Tengah 2026' },
	{ label: 'Perangkat Daerah', value: '49 OPD · WTP', detail: '11× Opini WTP BPK RI · 3 MPP Aktif' }
] as const;

export const OPD_CLUSTERS: readonly OpdCluster[] = [
	'Semua Unit',
	'Sekretariat & Pengawasan',
	'Pelayanan Dasar',
	'Ekonomi & Infrastruktur'
] as const;

export const OPD_DIRECTORY: OpdAgency[] = [
	{
		id: 'setda',
		code: 'OPD-01',
		name: 'Sekretariat Daerah Provinsi Sulawesi Tengah',
		cluster: 'Sekretariat & Pengawasan',
		headName: 'Dra. Novalina, M.M. (Sekretaris Daerah)',
		address: 'Jl. Dr. Sam Ratulangi No. 101, Besusu Barat, Palu',
		phone: '(0451) 421111',
		serviceCount: 18,
		mandate:
			'Koordinasi perumusan kebijakan daerah, tata pemerintahan, hukum (JDIH), dan pembinaan 49 perangkat daerah.'
	},
	{
		id: 'inspektorat',
		code: 'OPD-02',
		name: 'Inspektorat Daerah Provinsi Sulawesi Tengah',
		cluster: 'Sekretariat & Pengawasan',
		headName: 'Ir. Bambang Wicaksono, CGCAE',
		address: 'Jl. Sam Ratulangi No. 48, Palu',
		phone: '(0451) 422019',
		serviceCount: 9,
		mandate:
			'Pengawasan penyelenggaraan pemerintahan daerah, audit internal, serta tindak lanjut pengaduan LaporSulteng (SP4N-LAPOR!).'
	},
	{
		id: 'diskominfo',
		code: 'OPD-03',
		name: 'Dinas Komunikasi, Informatika, Persandian & Statistik',
		cluster: 'Sekretariat & Pengawasan',
		headName: 'Sudaryano Lamangkona, S.Sos., M.Si.',
		address: 'Jl. R.A. Kartini No. 106, Palu',
		phone: '(0451) 428810',
		serviceCount: 24,
		mandate:
			'Pengelolaan SPBE, PPID Utama sultengprov.go.id, Satu Data Sulawesi Tengah, CSIRT, dan dokumentasi publik.'
	},
	{
		id: 'dpmptsp',
		code: 'OPD-04',
		name: 'Dinas Penanaman Modal & PTSP Prov. Sulawesi Tengah',
		cluster: 'Ekonomi & Infrastruktur',
		headName: 'Moh. Rifani Pakamundi, S.Sos., M.Si.',
		address: 'Jl. Pramuka No. 23 & MPP Kota Palu',
		phone: '(0451) 424490',
		serviceCount: 38,
		mandate:
			'Penyelenggaraan perizinan berusaha OSS RBA, layanan non-perizinan terpadu, dan koordinasi MPP se-Sulawesi Tengah.'
	},
	{
		id: 'diskop-ukm',
		code: 'OPD-05',
		name: 'Dinas Koperasi, Usaha Kecil & Menengah',
		cluster: 'Ekonomi & Infrastruktur',
		headName: 'Sisliandy Ponulele, S.STP., M.Si.',
		address: 'Jl. Prof. Moh. Yamin No. 32, Palu',
		phone: '(0451) 481204',
		serviceCount: 16,
		mandate:
			'Pembinaan koperasi modern, inkubasi usaha mikro, verifikasi KUR elektronik, sertifikasi halal, dan kurasi produk UMKM.'
	},
	{
		id: 'dinas-pupr',
		code: 'OPD-06',
		name: 'Dinas Bina Marga & Penataan Ruang · Dinas CIKASDA',
		cluster: 'Ekonomi & Infrastruktur',
		headName: 'Ir. Faidul Keteng, S.T., M.Si.',
		address: 'Jl. Prof. Moh. Yamin No. 33, Palu',
		phone: '(0451) 482311',
		serviceCount: 14,
		mandate:
			'Preservasi jalan provinsi (Koridor Kebun Kopi), jembatan, irigasi Gumbasa–Palu, air baku, dan penataan ruang wilayah.'
	},
	{
		id: 'disdukcapil',
		code: 'OPD-07',
		name: 'Badan Pendapatan Daerah (Bapenda) & Dukcapil Terpadu',
		cluster: 'Pelayanan Dasar',
		headName: 'Drs. Rifki Anata Mustaqim, M.Si.',
		address: 'Jl. Prof. Moh. Yamin No. 12, Palu',
		phone: '(0451) 423901',
		serviceCount: 12,
		mandate:
			'Pengelolaan e-Samsat 13 UPT Kabupaten/Kota, PKB/BBNKB, serta integrasi data kependudukan dan IKD bersama 13 Kab/Kota.'
	},
	{
		id: 'dinkes-pendidikan',
		code: 'OPD-08',
		name: 'Dinas Pendidikan, Dinas Kesehatan & RSUD Undata Palu',
		cluster: 'Pelayanan Dasar',
		headName: 'dr. I Komang Adi Sujendra, Sp.PD',
		address: 'Jl. Setia Budi No. 9 & Jl. RE Martadinata (RSUD Undata), Palu',
		phone: '(0451) 421982',
		serviceCount: 15,
		mandate:
			'Pengelolaan RSUD Undata & RSUD Madani, program BERANI Sehat, SPMB SMA/SMK/SLB Negeri, serta Beasiswa BERANI Cerdas.'
	}
];

export const HISTORY_MILESTONES: HistoryMilestone[] = [
	{
		year: '1964',
		title: 'Pembentukan Daerah Otonom Provinsi',
		summary:
			'Penetapan resmi tata pemerintahan provinsi beserta perangkat daerah pertama untuk mempercepat pemerataan pembangunan wilayah pesisir dan pedalaman.'
	},
	{
		year: '2014',
		title: 'Transformasi Layanan Terpadu Satu Pintu',
		summary:
			'Konsolidasi perizinan daerah ke dalam satu sistem terpadu dan penetapan standar pelayanan publik bebas pungutan.'
	},
	{
		year: '2022',
		title: 'Integrasi Satu Data & PPID Utama',
		summary:
			'Peluncuran repositori terbuka APBD, JDIH Hukum Daerah, dan kanal layanan informasi publik sesuai UU No. 14 Tahun 2008.'
	},
	{
		year: '2026',
		title: 'Mal Pelayanan Publik Digital 13 Kab/Kota',
		summary:
			'Penyatuan 142 layanan SPBE, katalog UMKM terverifikasi NIB, serta pelacakan tiket permohonan warga secara waktu nyata.'
	}
];

// --- MEDIA & KEGIATAN (VIDEO & FOTO) DATA ---

export const MEDIA_KIND_FILTERS: readonly MediaKindFilter[] = [
	'Semua Media',
	'Video Kegiatan',
	'Foto Kegiatan'
] as const;

export const MEDIA_TOPICS: readonly MediaTopic[] = [
	'Semua Bidang',
	'Pembangunan',
	'Pelayanan Publik',
	'UMKM & Ekonomi',
	'Sosial & Budaya'
] as const;

export const ACTIVITY_VIDEOS: ActivityVideo[] = [
	{
		id: 'vid-inspeksi-koridor-pesisir',
		code: 'VID-2026-014',
		title: 'Tinjauan Lapangan Progres Jembatan & Koridor Logistik Pesisir Triwulan III',
		topic: 'Pembangunan',
		date: '24 Sep 2026',
		durationSec: 225,
		durationLabel: '03:45',
		location: 'Koridor Pelabuhan Utara · Ruas KM 18',
		organizer: 'Dinas PUPR & Biro Adbang',
		speaker: 'Gubernur & Kepala Dinas PUPR Provinsi',
		summary:
			'Liputan lapangan pemeriksaan struktur bentang utama jembatan pesisir, pengujian beban konstruksi, dan peninjauan penerangan jalan koridor logistik pelabuhan.',
		poster: GOV_IMAGES.kegiatanField,
		posterAlt:
			'Tim pejabat dan insinyur meninjau cetak biru proyek jembatan pesisir pada senja hari',
		scenes: [
			{
				label: '01 · Evaluasi Gambar Kerja',
				caption:
					'Pemeriksaan detail struktur bentang utama bersama konsultan pengawas dan pejabat Dinas PUPR.',
				image: GOV_IMAGES.kegiatanField,
				imageAlt: 'Pejabat dan insinyur meninjau gambar teknis jembatan'
			},
			{
				label: '02 · Uji Penerangan & Akses',
				caption:
					'Pengujian koridor transportasi pesisir 28,4 km yang menghubungkan sentra panen langsung ke pelabuhan.',
				image: GOV_IMAGES.infrastructure,
				imageAlt: 'Koridor jembatan pesisir yang diterangi lampu jalan pada malam hari'
			},
			{
				label: '03 · Laporan Realisasi APBD',
				caption:
					'Paparan serapan anggaran 89,7% (Rp 5,24 T dari Rp 5,84 T) dan penyelesaian koridor strategis Sulawesi Tengah.',
				image: GOV_IMAGES.civicHall,
				imageAlt: 'Kompleks Kantor Gubernur Provinsi Sulawesi Tengah pada senja hari'
			}
		]
	},
	{
		id: 'vid-mpp-digital-2026',
		code: 'VID-2026-012',
		title: 'Pelayanan Terpadu 28 Loket di Mal Pelayanan Publik Kota Palu',
		topic: 'Pelayanan Publik',
		date: '20 Des 2026',
		durationSec: 170,
		durationLabel: '02:50',
		location: 'Mal Pelayanan Publik Kota Palu · Jl. Balai Kota',
		organizer: 'DPMPTSP & Diskominfo Santik Sulteng',
		speaker: 'Kepala DPMPTSP & Tim SPBE Provinsi Sulawesi Tengah',
		summary:
			'Dokumentasi operasional harian 28 loket terpadu untuk e-Samsat, penerbitan NIB OSS RBA, aktivasi IKD, serta meja layanan permohonan informasi PPID.',
		poster: GOV_IMAGES.kegiatanMpp,
		posterAlt:
			'Suasana pelayanan warga di dalam gedung Mal Pelayanan Publik Kota Palu dengan loket terpadu dan anjungan digital',
		scenes: [
			{
				label: '01 · Anjungan Mandiri Digital',
				caption:
					'Petugas mendampingi warga mengaktifkan Identitas Kependudukan Digital dan verifikasi berkas OSS RBA.',
				image: GOV_IMAGES.kegiatanMpp,
				imageAlt: 'Petugas pelayanan publik mendampingi warga di anjungan digital'
			},
			{
				label: '02 · Integrasi 13 Kab/Kota',
				caption:
					'Penyatuan loket perangkat daerah provinsi, perbankan daerah, dan layanan administrasi terpadu di Palu.',
				image: GOV_IMAGES.civicHall,
				imageAlt: 'Fasad arsitektur modern Kompleks Kantor Gubernur Sulawesi Tengah'
			},
			{
				label: '03 · Standar Layanan Rp 0',
				caption:
					'Komitmen maklumat pelayanan publik tanpa biaya tambahan dengan nomor registrasi terlacak.',
				image: GOV_IMAGES.umkmSummit,
				imageAlt:
					'Sosialisasi standar layanan publik kepada pelaku usaha dan masyarakat Sulawesi Tengah'
			}
		]
	},
	{
		id: 'vid-rakor-umkm-ekspor',
		code: 'VID-2026-009',
		title: 'Rapat Koordinasi Digitalisasi Koperasi & Temu Mitra Ekspor UMKM Sulteng',
		topic: 'UMKM & Ekonomi',
		date: '16 Des 2026',
		durationSec: 250,
		durationLabel: '04:10',
		location: 'Gedung Pogombo · Kantor Gubernur Sulawesi Tengah',
		organizer: 'Dinas Koperasi & UKM Prov. Sulawesi Tengah',
		speaker: 'Wakil Gubernur & Kepala Diskop UKM Sulteng',
		summary:
			'Rangkaian sesi pleno percepatan KUR elektronik 3 hari kerja, kurasi kemasan produk kopi Napu Poso dan tenun Donggala, serta kemitraan ritel.',
		poster: GOV_IMAGES.umkmSummit,
		posterAlt:
			'Suasana rapat koordinasi dan lokakarya digitalisasi koperasi UMKM di Gedung Pogombo Palu',
		scenes: [
			{
				label: '01 · Pleno Ekonomi Daerah',
				caption:
					'Penyepakatan integrasi basis data koperasi desa dan verifikasi KUR di 13 kabupaten/kota Sulawesi Tengah.',
				image: GOV_IMAGES.umkmSummit,
				imageAlt: 'Peserta forum rapat koordinasi UMKM di auditorium'
			},
			{
				label: '02 · Kurasi Komoditas Ekspor',
				caption:
					'Pameran produk unggulan kopi single-origin Napu dan kakao fermentasi standar ekspor dari Poso & Parigi.',
				image: GOV_IMAGES.umkmCoffee,
				imageAlt: 'Kopi sangrai dan kakao fermentasi binaan koperasi petani Sulawesi Tengah'
			},
			{
				label: '03 · Etalase Wastra Daerah',
				caption: 'Pendampingan sertifikasi indikasi geografis bagi sentra tenun sutra Donggala.',
				image: GOV_IMAGES.umkmTenun,
				imageAlt: 'Kain tenun sutra Donggala motif tradisional'
			}
		]
	},
	{
		id: 'vid-festival-wastra-nusantara',
		code: 'VID-2026-006',
		title: 'Pameran Wastra Sutra Donggala & Dialog Kebudayaan Sulawesi Tengah',
		topic: 'Sosial & Budaya',
		date: '11 Des 2026',
		durationSec: 195,
		durationLabel: '03:15',
		location: 'Plaza Kantor Gubernur Sulawesi Tengah, Palu',
		organizer: 'Dinas Kebudayaan & Dekranasda Sulteng',
		speaker: 'Wakil Gubernur & Maestro Tenun Donggala',
		summary:
			'Dokumentasi malam pembukaan pameran tenun sutra Donggala, dialog terbuka pelestarian pewarna alami bersama perajin lintas generasi, dan pertunjukan budaya.',
		poster: GOV_IMAGES.kegiatanFestival,
		posterAlt:
			'Pameran malam kain tenun tradisional dan dialog budaya masyarakat di Plaza Kantor Gubernur Palu',
		scenes: [
			{
				label: '01 · Pembukaan Pameran Plaza',
				caption:
					'Instalasi galeri terbuka wastra Sulawesi Tengah yang dikunjungi warga, perajin, dan kolektor nasional.',
				image: GOV_IMAGES.kegiatanFestival,
				imageAlt: 'Warga dan perajin berdiskusi di pameran tenun malam hari'
			},
			{
				label: '02 · Detail Tenun ATBM',
				caption:
					'Pengenalan motif geometris Bomba hasil tenunan tangan generasi ketiga pengrajin Donggala.',
				image: GOV_IMAGES.umkmTenun,
				imageAlt: 'Detail tenun sutra Donggala motif geometris'
			},
			{
				label: '03 · Dialog Regenerasi Perajin',
				caption:
					'Komitmen Pemerintah Provinsi Sulawesi Tengah mendukung sekolah tenun muda dan e-Katalog budaya.',
				image: GOV_IMAGES.civicHall,
				imageAlt: 'Kompleks Kantor Gubernur Provinsi Sulawesi Tengah pada senja hari'
			}
		]
	}
];

export const ACTIVITY_PHOTOS: ActivityPhoto[] = [
	{
		id: 'foto-tinjauan-jembatan-pesisir',
		code: 'FOTO-2026-041',
		title: 'Tinjauan Lapangan Proyek Jembatan IV Palu & Koridor Kebun Kopi',
		topic: 'Pembangunan',
		date: '24 Des 2026',
		location: 'Teluk Palu & Koridor Kebun Kopi',
		organizer: 'Dinas Bina Marga & Penataan Ruang Sulteng',
		photographer: 'Biro Adpim Setda Sulteng',
		frameCount: 16,
		caption:
			'Gubernur bersama jajaran Dinas Bina Marga dan konsultan teknik memeriksa gambar kerja akhir serta uji kelayakan penerangan jalan sebelum pembukaan akses logistik pesisir.',
		image: GOV_IMAGES.kegiatanField,
		imageAlt:
			'Pejabat pemerintah dan insinyur meninjau gambar teknis jembatan pesisir Palu saat senja'
	},
	{
		id: 'foto-operasional-mpp-digital',
		code: 'FOTO-2026-039',
		title: 'Pelayanan Terpadu 28 Loket di Mal Pelayanan Publik Kota Palu',
		topic: 'Pelayanan Publik',
		date: '20 Des 2026',
		location: 'Mal Pelayanan Publik Kota Palu',
		organizer: 'DPMPTSP & Disdukcapil',
		photographer: 'Tim Dokumentasi Diskominfo Santik',
		frameCount: 14,
		caption:
			'Petugas loket terpadu membantu warga menyelesaikan aktivasi Identitas Kependudukan Digital (IKD) serta penerbitan NIB OSS RBA dalam waktu kurang dari 20 menit.',
		image: GOV_IMAGES.kegiatanMpp,
		imageAlt:
			'Petugas loket dan anjungan digital melayani masyarakat di aula Mal Pelayanan Publik Kota Palu'
	},
	{
		id: 'foto-pameran-wastra-senja',
		code: 'FOTO-2026-035',
		title: 'Malam Pameran Wastra Sutra Donggala & Temu Perajin Sulawesi Tengah',
		topic: 'Sosial & Budaya',
		date: '11 Des 2026',
		location: 'Plaza Kantor Gubernur Sulawesi Tengah, Palu',
		organizer: 'Dinas Kebudayaan & Dekranasda Sulteng',
		photographer: 'Biro Adpim Setda Sulteng',
		frameCount: 22,
		caption:
			'Ratusan pengunjung dan perajin berdialog mengenai pelestarian motif tradisional Donggala serta akses pemasaran nasional pada malam pameran wastra di Palu.',
		image: GOV_IMAGES.kegiatanFestival,
		imageAlt:
			'Pengunjung dan perajin berdiskusi di pameran tenun terbuka di plaza pemerintahan pada senja hari'
	},
	{
		id: 'foto-rakor-koperasi-umkm',
		code: 'FOTO-2026-032',
		title: 'Rapat Koordinasi Penguatan Koperasi & Digitalisasi UMKM 13 Kab/Kota',
		topic: 'UMKM & Ekonomi',
		date: '16 Des 2026',
		location: 'Gedung Pogombo · Kantor Gubernur Palu',
		organizer: 'Dinas Koperasi & UKM Sulteng',
		photographer: 'Tim Dokumentasi Diskominfo Santik',
		frameCount: 18,
		caption:
			'Perwakilan 13 kabupaten/kota Sulawesi Tengah dan perbankan penyalur KUR membahas sinkronisasi basis data UMKM terverifikasi NIB untuk percepatan pembiayaan usaha produktif.',
		image: GOV_IMAGES.umkmSummit,
		imageAlt:
			'Peserta rapat koordinasi UMKM dan koperasi mengikuti sesi pemaparan di Gedung Pogombo Palu'
	},
	{
		id: 'foto-uji-fungsional-koridor',
		code: 'FOTO-2026-028',
		title: 'Uji Coba Penerangan & Jalur Distribusi Malam Jembatan IV Teluk Palu',
		topic: 'Pembangunan',
		date: '12 Des 2026',
		location: 'Jembatan IV Teluk Palu, Sulawesi Tengah',
		organizer: 'Biro Administrasi Pembangunan Sulteng',
		photographer: 'Tim Lapangan BMPR Sulteng',
		frameCount: 12,
		caption:
			'Pengujian sistem penerangan jalan hemat energi dan kesiapan marka jalur angkutan logistik di sepanjang bentang jembatan penghubung Teluk Palu.',
		image: GOV_IMAGES.infrastructure,
		imageAlt: 'Jembatan kabel pesisir Teluk Palu yang diterangi lampu jalan pada malam hari'
	},
	{
		id: 'foto-gedung-pusat-pemerintahan',
		code: 'FOTO-2026-021',
		title: 'Kompleks Kantor Gubernur Provinsi Sulawesi Tengah & Ruang Baca PPID',
		topic: 'Pelayanan Publik',
		date: '04 Des 2026',
		location: 'Jl. Dr. Sam Ratulangi No. 101, Besusu Barat, Palu',
		organizer: 'Sekretariat Daerah Prov. Sulawesi Tengah',
		photographer: 'Biro Adpim Setda Sulteng',
		frameCount: 10,
		caption:
			'Fasad Kompleks Kantor Gubernur Provinsi Sulawesi Tengah yang dilengkapi jalur ramah disabilitas dan ruang baca PPID Utama terbuka bagi masyarakat.',
		image: GOV_IMAGES.civicHall,
		imageAlt:
			'Kompleks Kantor Gubernur Provinsi Sulawesi Tengah berarsitektur batu gelap dan kaca pada senja hari'
	}
];
