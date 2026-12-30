export type EventCategory =
	| 'Semua Acara'
	| 'Pelatihan & UMKM'
	| 'Forum & Uji Publik'
	| 'Layanan Jemput Bola'
	| 'Festival & Budaya'
	| 'Rapat & Koordinasi';

export type EventFormat = 'Semua Format' | 'Luring' | 'Daring' | 'Hibrida';

export type EventStatus =
	'Pendaftaran Dibuka' | 'Terbuka untuk Umum' | 'Kuota Terbatas' | 'Selesai';

export interface EventScheduleSession {
	time: string;
	title: string;
	speaker?: string;
	note?: string;
}

export interface EventSpeaker {
	name: string;
	role: string;
	institution: string;
}

export interface PortalEvent {
	id: string;
	code: string;
	title: string;
	category: Exclude<EventCategory, 'Semua Acara'>;
	format: Exclude<EventFormat, 'Semua Format'>;
	status: EventStatus;
	featured?: boolean;
	dayNumber: string;
	monthShort: string;
	year: string;
	dateRangeLabel: string;
	timeRangeLabel: string;
	isoStart: string;
	isoEnd: string;
	locationName: string;
	address: string;
	regency: string;
	onlineChannel?: string;
	organizer: string;
	contactUnit: string;
	contactPhone: string;
	feeLabel: string;
	quotaLabel: string;
	capacity: number;
	registeredCount: number;
	summary: string;
	description: string[];
	image: string;
	imageAlt: string;
	requirements: string[];
	benefits: string[];
	rundown: EventScheduleSession[];
	speakers: EventSpeaker[];
	tags: string[];
	relatedArticleId?: string;
}

export const EVENT_CATEGORIES: readonly EventCategory[] = [
	'Semua Acara',
	'Pelatihan & UMKM',
	'Forum & Uji Publik',
	'Layanan Jemput Bola',
	'Festival & Budaya',
	'Rapat & Koordinasi'
] as const;

export const EVENT_FORMATS: readonly EventFormat[] = [
	'Semua Format',
	'Luring',
	'Hibrida',
	'Daring'
] as const;

const EVENT_IMAGES = {
	civicHall: '/images/gov_hero_civic_hall_1798119298388.jpg',
	umkmSummit: '/images/gov_news_umkm_summit_1798119300205.jpg',
	infrastructure: '/images/gov_news_infrastructure_1798119300945.jpg',
	umkmTenun: '/images/gov_umkm_tenun_1798119300444.jpg',
	umkmCoffee: '/images/gov_umkm_coffee_cacao_1798119301704.jpg',
	kegiatanField: '/images/gov_kegiatan_field_inspection_1798120353311.jpg',
	kegiatanMpp: '/images/gov_kegiatan_mpp_service_1798120355992.jpg',
	kegiatanFestival: '/images/gov_kegiatan_cultural_festival_1798120357674.jpg'
} as const;

export const PORTAL_EVENTS: PortalEvent[] = [
	{
		id: 'agenda-digital-marketing',
		code: 'ACARA-2027-01',
		title: 'Workshop Pemasaran Digital & E-Katalog Lokal UMKM Sulawesi Tengah',
		category: 'Pelatihan & UMKM',
		format: 'Hibrida',
		status: 'Pendaftaran Dibuka',
		featured: true,
		dayNumber: '04',
		monthShort: 'JAN',
		year: '2027',
		dateRangeLabel: 'Senin, 04 Januari 2027',
		timeRangeLabel: '08:30 – 15:30 WITA',
		isoStart: '2027-01-04T08:30:00+08:00',
		isoEnd: '2027-01-04T15:30:00+08:00',
		locationName: 'Gedung Balai Pelatihan KUKM Palu',
		address: 'Jl. Kartini No. 48, Lolu Selatan, Kota Palu & Zoom Resmi Diskop UKM',
		regency: 'Kota Palu',
		onlineChannel: 'Tautan Zoom & Siaran YouTube Pemprov Sulteng dikirim pasca-registrasi',
		organizer: 'Dinas Koperasi & UKM Prov. Sulawesi Tengah',
		contactUnit: 'UPT Balai Pelatihan KUKM Sulteng',
		contactPhone: '(0451) 481204',
		feeLabel: 'Gratis (Rp 0)',
		quotaLabel: '120 Peserta Luring · Daring Tanpa Batas',
		capacity: 120,
		registeredCount: 84,
		summary:
			'Sesi praktik pendaftaran produk UMKM Sulawesi Tengah ke e-Katalog Pemerintah Daerah, fotografi produk standar ritel, dan verifikasi KUR elektronik berbasis NIB.',
		description: [
			'Workshop intensif satu hari ini dirancang khusus bagi pelaku UMKM, pengurus koperasi kelurahan, dan pengrajin lokal dari 13 kabupaten/kota agar dapat menembus belanja pengadaan pemerintah melalui e-Katalog Lokal.',
			'Peserta membawa langsung sampel produk dan perangkat telepon pintar atau laptop untuk mempraktikkan pembuatan akun penyedia LKPP, penyusunan deskripsi spesifikasi teknis, hingga pengunggahan foto katalog yang terstandar.',
			'Di sela sesi praktik, tim DPMPTSP dan perbankan penyalur turut membuka meja verifikasi cepat bagi peserta yang ingin memproses NIB OSS RBA atau rekomendasi KUR elektronik 3 hari kerja.'
		],
		image: EVENT_IMAGES.umkmSummit,
		imageAlt:
			'Peserta workshop UMKM Sulawesi Tengah mengikuti pendampingan pemasaran digital dan e-Katalog Lokal di auditorium pelatihan',
		requirements: [
			'Memiliki KTP Elektronik berdomisili di Provinsi Sulawesi Tengah',
			'Memiliki usaha berjalan minimal 3 bulan (diutamakan sudah memiliki NIB, atau akan dibantu pembuatan di lokasi)',
			'Membawa 1–2 contoh produk jadi dan perangkat ponsel/laptop untuk praktik katalog'
		],
		benefits: [
			'Pendampingan langsung penerbitan akun e-Katalog Lokal & kurasi foto produk',
			'Sertifikat pelatihan resmi Dinas Koperasi & UKM Provinsi Sulawesi Tengah',
			'Modul cetak & digital panduan harga pengadaan barang/jasa pemerintah',
			'Akses jalur cepat rekomendasi KUR elektronik 3 hari kerja'
		],
		rundown: [
			{
				time: '08:30 – 09:00 WITA',
				title: 'Registrasi Ulang & Pemeriksaan Kelengkapan NIB',
				note: 'Meja verifikasi OSS RBA terbuka di lobi utama'
			},
			{
				time: '09:00 – 10:15 WITA',
				title: 'Kebijakan Belanja Produk Dalam Negeri & Peluang e-Katalog Lokal 2027',
				speaker: 'Kepala Dinas Koperasi & UKM Prov. Sulteng'
			},
			{
				time: '10:30 – 12:00 WITA',
				title: 'Praktik Pendaftaran Penyedia & Penayangan Produk di e-Katalog',
				speaker: 'Tim Biro Pengadaan Barang & Jasa (LPSE Sulteng)'
			},
			{
				time: '13:00 – 14:30 WITA',
				title: 'Klinik Foto Produk, Label Halal Self-Declare & Narasi Pemasaran Digital',
				speaker: 'Kurator Kemasan UPT Balai Pelatihan KUKM'
			},
			{
				time: '14:30 – 15:30 WITA',
				title: 'Meja Konsultasi KUR Elektronik & Penyerahan Sertifikat',
				speaker: 'Perbankan Penyalur KUR & Tim Diskop UKM'
			}
		],
		speakers: [
			{
				name: 'Sisliandy Ponulele, S.STP., M.Si.',
				role: 'Kepala Dinas Koperasi & UKM',
				institution: 'Pemerintah Provinsi Sulawesi Tengah'
			},
			{
				name: 'Rahmat Hidayat, S.Kom.',
				role: 'Koordinator Katalog Elektronik Lokal',
				institution: 'Biro Pengadaan Barang & Jasa Setda Sulteng'
			},
			{
				name: 'Nadia Kusuma Putri',
				role: 'Kurator Desain Kemasan & Pemasaran Digital',
				institution: 'UPT Balai Pelatihan KUKM Palu'
			}
		],
		tags: ['UMKM', 'e-Katalog', 'Pelatihan Gratis', 'KUR', 'NIB'],
		relatedArticleId: 'rakor-koperasi-desa-2026'
	},
	{
		id: 'agenda-konsultasi-raperda',
		code: 'ACARA-2027-02',
		title: 'Forum Uji Publik Raperda Irigasi Lembah Palu–Sigi & Trans Palu 2027',
		category: 'Forum & Uji Publik',
		format: 'Hibrida',
		status: 'Terbuka untuk Umum',
		dayNumber: '09',
		monthShort: 'JAN',
		year: '2027',
		dateRangeLabel: 'Sabtu, 09 Januari 2027',
		timeRangeLabel: '09:00 – 13:00 WITA',
		isoStart: '2027-01-09T09:00:00+08:00',
		isoEnd: '2027-01-09T13:00:00+08:00',
		locationName: 'Gedung Pogombo Kantor Gubernur Palu',
		address: 'Jl. Dr. Sam Ratulangi No. 101, Besusu Barat, Kota Palu & Siaran Daring',
		regency: 'Kota Palu & Sigi',
		onlineChannel: 'Ruang Webinar Interaktif & Kanal Masukan Tertulis PPID',
		organizer: 'Biro Hukum, Dishub & Bappeda Prov. Sulawesi Tengah',
		contactUnit: 'Biro Hukum Setda Prov. Sulawesi Tengah',
		contactPhone: '(0451) 421111 ext. 214',
		feeLabel: 'Gratis · Terbuka Umum',
		quotaLabel: '200 Kursi Gedung Pogombo · Terbuka Daring',
		capacity: 200,
		registeredCount: 118,
		summary:
			'Pemaparan naskah akademik serta penyerapan aspirasi tertulis petani, penumpang Bus Trans Palu, akademisi, dan pelaku usaha sebelum pembahasan DPRD Provinsi.',
		description: [
			'Sebagai wujud amanat partisipasi bermakna dalam UU No. 13 Tahun 2022, Pemerintah Provinsi Sulawesi Tengah mengundang warga, gabungan kelompok tani (Gapoktan), komunitas transportasi publik, dan akademisi untuk meninjau pasal demi pasal dua Raperda prioritas.',
			'Forum ini membedah perlindungan lahan pertanian pangan berkelanjutan di kawasan irigasi Gumbasa–Lembah Palu serta standar subsidi tarif dan rute koridor Bus Trans Palu tahun anggaran 2027.',
			'Seluruh masukan lisan dan tertulis akan dicatat dalam berita acara terbuka dan dipublikasikan kembali pada laman Konsultasi Kebijakan dan Arsip PPID.'
		],
		image: EVENT_IMAGES.civicHall,
		imageAlt:
			'Kompleks Kantor Gubernur dan Gedung Pogombo Provinsi Sulawesi Tengah tempat berlangsungnya Forum Uji Publik Raperda',
		requirements: [
			'Terbuka bagi seluruh warga Sulawesi Tengah, akademisi, petani, dan perwakilan organisasi masyarakat',
			'Peserta disarankan mengunduh draf naskah akademik PPID-2026-019 sebelum forum berlangsung',
			'Masukan pasal tertulis dapat diserahkan di meja sekretariat atau dikirim lewat formulir pendaftaran'
		],
		benefits: [
			'Salinan naskah akademik & ringkasan pasal dalam format cetak dan PDF terbuka',
			'Hak pencatatan resmi tanggapan dalam matriks evaluasi Biro Hukum Provinsi',
			'Akses dialog langsung bersama tim penyusun Raperda dan dinas teknis'
		],
		rundown: [
			{
				time: '09:00 – 09:30 WITA',
				title: 'Pembukaan & Penyerahan Ringkasan Naskah Akademik',
				speaker: 'Sekretaris Daerah Provinsi Sulawesi Tengah'
			},
			{
				time: '09:30 – 10:45 WITA',
				title: 'Paparan Pasal Raperda Perlindungan Lahan Pertanian & Irigasi Gumbasa',
				speaker: 'Kepala Biro Hukum & Dinas Tanaman Pangan dan Hortikultura'
			},
			{
				time: '10:45 – 11:45 WITA',
				title: 'Paparan Standar Layanan & Subsidi Koridor Bus Trans Palu 2027',
				speaker: 'Kepala Dinas Perhubungan Prov. Sulawesi Tengah'
			},
			{
				time: '11:45 – 13:00 WITA',
				title: 'Sesi Tanggapan Warga, Petani & Penetapan Berita Acara Uji Publik',
				note: 'Penyerapan aspirasi peserta luring dan kolom pertanyaan daring'
			}
		],
		speakers: [
			{
				name: 'Dr. Fahrudin, S.H., M.H.',
				role: 'Kepala Biro Hukum Setda',
				institution: 'Pemerintah Provinsi Sulawesi Tengah'
			},
			{
				name: 'Ir. Nelson Metubun, SP.',
				role: 'Kepala Dinas Tanaman Pangan & Hortikultura',
				institution: 'Pemerintah Provinsi Sulawesi Tengah'
			},
			{
				name: 'Sumarno, S.E., M.Si.',
				role: 'Kepala Dinas Perhubungan',
				institution: 'Pemerintah Provinsi Sulawesi Tengah'
			}
		],
		tags: ['Raperda', 'Uji Publik', 'Irigasi Gumbasa', 'Trans Palu', 'JDIH'],
		relatedArticleId: 'konsultasi-raperda-pemasaran'
	},
	{
		id: 'agenda-oss-jemput-bola',
		code: 'ACARA-2027-03',
		title: 'Klinik Perizinan OSS RBA, e-Samsat & Sertifikasi Halal Jemput Bola',
		category: 'Layanan Jemput Bola',
		format: 'Luring',
		status: 'Pendaftaran Dibuka',
		dayNumber: '14',
		monthShort: 'JAN',
		year: '2027',
		dateRangeLabel: 'Kamis – Jumat, 14–15 Januari 2027',
		timeRangeLabel: '08:00 – 15:00 WITA',
		isoStart: '2027-01-14T08:00:00+08:00',
		isoEnd: '2027-01-15T15:00:00+08:00',
		locationName: 'MPP Kota Palu, Alun-alun Luwuk & Taman Kota Poso',
		address: '3 Titik Serentak: Jl. Balai Kota Palu · Luwuk (Banggai) · Poso Kota',
		regency: 'Palu, Banggai & Poso',
		organizer: 'DPMPTSP & Bapenda Prov. Sulawesi Tengah',
		contactUnit: 'Helpdesk Klinik Perizinan DPMPTSP',
		contactPhone: '(0451) 424490',
		feeLabel: 'Gratis (Rp 0 · Tanpa Calo)',
		quotaLabel: '250 Kuota NIB & Halal/Hari',
		capacity: 250,
		registeredCount: 162,
		summary:
			'Layanan terpadu jemput bola untuk penerbitan NIB OSS RBA di hari yang sama, pengajuan sertifikat halal self-declare, serta gerai pengesahan pajak kendaraan e-Samsat.',
		description: [
			'Tim terpadu DPMPTSP, Bapenda, dan Pendamping Proses Produk Halal (PPH) membuka gerai layanan serentak di tiga kota strategis untuk memudahkan pelaku usaha mikro dan pemilik kendaraan mengurus dokumen tanpa antre panjang.',
			'Warga cukup membawa KTP-el, NPWP (bila ada), serta foto produk usaha untuk dibantu langsung hingga sertifikat NIB elektronik tercetak di tempat.',
			'Tersedia pula gerai Mobil Samsat Keliling dan konsultasi penyesuaian tata ruang usaha bagi investor skala menengah.'
		],
		image: EVENT_IMAGES.kegiatanMpp,
		imageAlt:
			'Loket pelayanan publik dan klinik perizinan OSS RBA di Mal Pelayanan Publik Provinsi Sulawesi Tengah',
		requirements: [
			'KTP Elektronik asli & nomor HP/WhatsApp aktif untuk menerima dokumen elektronik',
			'Alamat lokasi usaha dan informasi bidang kegiatan usaha (KBLI dibantu petugas)',
			'STNK asli & KTP pemilik (khusus layanan pengesahan pajak kendaraan di Mobil Samsat)'
		],
		benefits: [
			'Penerbitan NIB OSS RBA risiko rendah langsung selesai di hari yang sama',
			'Pendaftaran sertifikasi Halal self-declare bebas biaya untuk UMKM pangan',
			'Konsultasi tata ruang, PIRT, dan pengesahan STNK tahunan dalam satu lokasi'
		],
		rundown: [
			{
				time: '08:00 – 08:30 WITA',
				title: 'Pembukaan Loket & Pengambilan Nomor Antrean Prioritas Lansia/Disabilitas'
			},
			{
				time: '08:30 – 12:00 WITA',
				title: 'Layanan Sesi Pagi: Penerbitan NIB OSS RBA, Halal Self-Declare & Samsat Keliling',
				speaker: 'Tim DPMPTSP, Bapenda & Pendamping PPH'
			},
			{
				time: '13:00 – 15:00 WITA',
				title: 'Layanan Sesi Siang: Klinik LKPM, Kurasi PIRT & Pencetakan Sertifikat NIB',
				speaker: 'Petugas Layanan Terpadu MPP'
			}
		],
		speakers: [
			{
				name: 'Moh. Rifani, S.Sos., M.Si.',
				role: 'Kepala DPMPTSP',
				institution: 'Pemerintah Provinsi Sulawesi Tengah'
			},
			{
				name: 'Tim Pendamping Proses Produk Halal (PPH)',
				role: 'Fasilitator Sertifikasi Halal',
				institution: 'Satgas Halal Sulawesi Tengah'
			}
		],
		tags: ['OSS RBA', 'NIB', 'Halal', 'Samsat Keliling', 'MPP'],
		relatedArticleId: 'koridor-pesisir-tw3'
	},
	{
		id: 'agenda-temu-bisnis',
		code: 'ACARA-2027-04',
		title: 'Temu Mitra Bisnis, Perbankan KUR & Pameran Wastra Sutra Donggala',
		category: 'Festival & Budaya',
		format: 'Luring',
		status: 'Kuota Terbatas',
		dayNumber: '22',
		monthShort: 'JAN',
		year: '2027',
		dateRangeLabel: 'Jumat – Minggu, 22–24 Januari 2027',
		timeRangeLabel: '09:00 – 21:00 WITA',
		isoStart: '2027-01-22T09:00:00+08:00',
		isoEnd: '2027-01-24T21:00:00+08:00',
		locationName: 'Plaza Kantor Gubernur Sulawesi Tengah, Palu',
		address: 'Jl. Dr. Sam Ratulangi No. 101, Kota Palu',
		regency: 'Kota Palu',
		organizer: 'Pemprov Sulawesi Tengah & Bank Indonesia Perwakilan Sulteng',
		contactUnit: 'Sekretariat Pameran Ekonomi Kreatif Sulteng',
		contactPhone: '(0451) 421111',
		feeLabel: 'Gratis Masuk Pengunjung',
		quotaLabel: '85 Tenant Terkurasi · Terbuka Umum',
		capacity: 300,
		registeredCount: 256,
		summary:
			'Pertemuan bisnis (business matching) antara penenun sutra Donggala, koperasi kopi Napu, dan petani kakao Poso dengan eksportir, peritel nasional, dan perbankan.',
		description: [
			'Ajang tahunan tiga hari ini memadukan pameran budaya wastra khas Sulawesi Tengah dengan sesi temu mitra bisnis terkurasi yang menghubungkan langsung produsen daerah ke rantai pasok nasional.',
			'Pengunjung dapat menyaksikan langsung demonstrasi alat tenun bukan mesin (ATBM) motif Bomba dari pengrajin Donggala, sesi seduh kopi single-origin Dataran Napu, serta pertunjukan musik tradisional Kaili dan Poso pada sore hari.',
			'Seluruh transaksi stan mendukung pembayaran QRIS dan dilengkapi meja konsultasi pembiayaan usaha rakyat.'
		],
		image: EVENT_IMAGES.kegiatanFestival,
		imageAlt:
			'Suasana pameran wastra sutra Donggala, komoditas unggulan, dan pentas budaya Sulawesi Tengah di Palu',
		requirements: [
			'Terbuka untuk masyarakat umum tanpa tiket masuk (Gratis Rp 0)',
			'Pendaftaran daring ditujukan bagi peserta sesi Business Matching, pembeli grosir, dan sesi lokakarya tenun'
		],
		benefits: [
			'Akses ruang temu bisnis terjadwal bersama buyer ritel nasional & eksportir',
			'Demonstrasi tenun ATBM Donggala, cupping kopi Napu & pameran kakao fermentasi',
			'Katalog digital 85 UMKM terverifikasi NIB dari 13 kabupaten/kota'
		],
		rundown: [
			{
				time: '09:00 – 10:30 WITA',
				title: 'Pembukaan Resmi & Parade Wastra Sutra Donggala Motif Bomba',
				speaker: 'Gubernur Sulawesi Tengah & Kepala Perwakilan BI Sulteng'
			},
			{
				time: '10:30 – 15:00 WITA',
				title: 'Sesi Business Matching Komoditas Kakao, Kopi Napu, VCO & Rumput Laut',
				note: 'Meja negosiasi terjadwal untuk koperasi dan buyer nasional'
			},
			{
				time: '16:00 – 21:00 WITA',
				title: 'Pameran Terbuka UMKM, Cupping Kopi Napu & Pentas Seni Tradisional'
			}
		],
		speakers: [
			{
				name: 'Dr. H. Anwar Hafid, M.Si.',
				role: 'Gubernur Provinsi Sulawesi Tengah',
				institution: 'Pemerintah Provinsi Sulawesi Tengah'
			},
			{
				name: 'Rony Hartawan',
				role: 'Kepala Perwakilan Bank Indonesia',
				institution: 'Bank Indonesia Provinsi Sulawesi Tengah'
			}
		],
		tags: ['Wastra Donggala', 'Festival', 'Kopi Napu', 'Business Matching', 'Budaya'],
		relatedArticleId: 'rakor-koperasi-desa-2026'
	},
	{
		id: 'agenda-jobfair-vokasi-blk',
		code: 'ACARA-2027-05',
		title: 'Bursa Kerja Daerah (Job Fair) & Pendaftaran Pelatihan Sertifikasi BNSP',
		category: 'Pelatihan & UMKM',
		format: 'Luring',
		status: 'Pendaftaran Dibuka',
		dayNumber: '28',
		monthShort: 'JAN',
		year: '2027',
		dateRangeLabel: 'Kamis – Jumat, 28–29 Januari 2027',
		timeRangeLabel: '08:30 – 16:00 WITA',
		isoStart: '2027-01-28T08:30:00+08:00',
		isoEnd: '2027-01-29T16:00:00+08:00',
		locationName: 'UPT Balai Latihan Kerja (BLK) Palu',
		address: 'Jl. Soekarno-Hatta KM 5, Talise, Kota Palu',
		regency: 'Kota Palu',
		organizer: 'Dinas Tenaga Kerja & Transmigrasi Prov. Sulawesi Tengah',
		contactUnit: 'UPT BLK Palu & Bidang Penempatan Kerja',
		contactPhone: '(0451) 452810',
		feeLabel: 'Gratis (Rp 0)',
		quotaLabel: '42 Perusahaan · 1.200+ Lowongan Terverifikasi',
		capacity: 600,
		registeredCount: 342,
		summary:
			'Wawancara kerja langsung dengan 42 perusahaan di Sulawesi Tengah, layanan penerbitan Kartu Pencari Kerja (AK-1) di tempat, dan seleksi pelatihan vokasi gratis bersertifikat BNSP.',
		description: [
			'Dinas Tenaga Kerja dan Transmigrasi Provinsi Sulawesi Tengah menghadirkan 42 perusahaan terverifikasi dari sektor industri pengolahan, perhotelan, konstruksi, perbankan, hingga agribisnis.',
			'Pencari kerja juga dapat langsung mendaftar gelombang pertama pelatihan vokasi gratis di UPT BLK Palu untuk kejuruan teknik listrik, las industri, tata boga, pengolahan hasil pertanian, serta desain grafis.'
		],
		image: EVENT_IMAGES.kegiatanField,
		imageAlt:
			'Kegiatan pelatihan vokasi teknis dan pembinaan tenaga kerja terampil Provinsi Sulawesi Tengah',
		requirements: [
			'Membawa KTP-el, salinan ijazah terakhir, dan daftar riwayat hidup (CV) terbaru',
			'Pendaftaran daring menghasilkan kode antrean cepat tanpa perlu antre registrasi manual'
		],
		benefits: [
			'Wawancara langsung (walk-in interview) bersama HRD 42 perusahaan resmi',
			'Pembuatan Kartu Kuning (AK-1) selesai di hari yang sama tanpa biaya',
			'Pendaftaran pelatihan vokasi 18–30 hari termasuk uji kompetensi BNSP gratis'
		],
		rundown: [
			{
				time: '08:30 – 09:30 WITA',
				title: 'Pembukaan Bursa Kerja & Layanan Cetak Kartu AK-1 Cepat'
			},
			{
				time: '09:30 – 12:00 WITA',
				title: 'Sesi Walk-In Interview & Pendaftaran Gelombang I Pelatihan BLK'
			},
			{
				time: '13:00 – 16:00 WITA',
				title: 'Klinik Penulisan CV, Simulasi Wawancara & Konsultasi Ketenagakerjaan',
				speaker: 'Instruktur UPT BLK Palu & Pengawas Ketenagakerjaan'
			}
		],
		speakers: [
			{
				name: 'Drs. Arnold Firdaus, M.TP.',
				role: 'Kepala Dinas Tenaga Kerja & Transmigrasi',
				institution: 'Pemerintah Provinsi Sulawesi Tengah'
			}
		],
		tags: ['Job Fair', 'Lowongan Kerja', 'BLK Palu', 'BNSP', 'Vokasi']
	},
	{
		id: 'agenda-rakor-spmb-beasiswa',
		code: 'ACARA-2027-06',
		title: 'Sosialisasi Daring SPMB SMA/SMK/SLB Negeri & Beasiswa BERANI Cerdas 2027',
		category: 'Rapat & Koordinasi',
		format: 'Daring',
		status: 'Terbuka untuk Umum',
		dayNumber: '03',
		monthShort: 'FEB',
		year: '2027',
		dateRangeLabel: 'Rabu, 03 Februari 2027',
		timeRangeLabel: '10:00 – 12:30 WITA',
		isoStart: '2027-02-03T10:00:00+08:00',
		isoEnd: '2027-02-03T12:30:00+08:00',
		locationName: 'Ruang Webinar Disdik Sulteng & YouTube Resmi Pemprov',
		address: 'Siaran Langsung Daring dari Dinas Pendidikan Prov. Sulteng, Kota Palu',
		regency: '13 Kabupaten/Kota (Daring)',
		onlineChannel: 'Zoom Interaktif (1.000 peserta) & Live YouTube Disdik Sulawesi Tengah',
		organizer: 'Dinas Pendidikan Prov. Sulawesi Tengah',
		contactUnit: 'Posko Informasi SPMB & Beasiswa BERANI Cerdas',
		contactPhone: '(0451) 421290',
		feeLabel: 'Gratis (Rp 0)',
		quotaLabel: '1.000 Peserta Daring · Terbuka untuk Orang Tua & Siswa',
		capacity: 1000,
		registeredCount: 410,
		summary:
			'Penjelasan menyeluruh petunjuk teknis 4 jalur SPMB SMA/SMK/SLB Negeri (Domisili, Afirmasi, Prestasi, Mutasi) serta mekanisme pendaftaran Beasiswa BERANI Cerdas mahasiswa.',
		description: [
			'Dinas Pendidikan Provinsi Sulawesi Tengah memandu langsung calon siswa, orang tua, kepala sekolah, dan mahasiswa daerah mengenai alur verifikasi berkas Kartu Keluarga, titik koordinat domisili, serta jadwal seleksi tanpa pungutan biaya.',
			'Tersedia sesi tanya jawab interaktif secara langsung mengenai kendala umum pendaftaran daring serta daftar posko bantuan tatap muka di seluruh 13 kabupaten/kota.'
		],
		image: EVENT_IMAGES.infrastructure,
		imageAlt:
			'Konektivitas pendidikan digital menjangkau 13 kabupaten dan kota di Provinsi Sulawesi Tengah',
		requirements: [
			'Terbuka untuk calon peserta didik, orang tua/wali, guru BK, dan mahasiswa asal Sulawesi Tengah',
			'Siapkan pertanyaan spesifik terkait jalur domisili, afirmasi KIP/DTKS, atau persyaratan IPK beasiswa'
		],
		benefits: [
			'Panduan resmi Buku Saku SPMB & Beasiswa BERANI Cerdas 2027 (PDF)',
			'Simulasi langsung pengecekan koordinat zonasi/domisili dan unggah berkas',
			'Daftar lengkap kontak Posko Pengaduan 1×24 jam bebas pungli'
		],
		rundown: [
			{
				time: '10:00 – 10:45 WITA',
				title: 'Paparan Juknis 4 Jalur SPMB SMA/SMK/SLB Negeri Tahun 2027',
				speaker: 'Tim Teknis SPMB Dinas Pendidikan Sulteng'
			},
			{
				time: '10:45 – 11:30 WITA',
				title: 'Syarat, Nominal & Linimasa Verifikasi Beasiswa BERANI Cerdas',
				speaker: 'Bidang Pendidikan Tinggi & Beasiswa Daerah'
			},
			{
				time: '11:30 – 12:30 WITA',
				title: 'Tanya Jawab Interaktif Orang Tua, Siswa & Mahasiswa 13 Kab/Kota'
			}
		],
		speakers: [
			{
				name: 'Yudiawati V. Windarrusliana, SKM., M.Kes.',
				role: 'Kepala Dinas Pendidikan',
				institution: 'Pemerintah Provinsi Sulawesi Tengah'
			}
		],
		tags: ['SPMB', 'PPDB', 'Beasiswa BERANI Cerdas', 'Pendidikan', 'Webinar'],
		relatedArticleId: 'inkubasi-pabeta-2026'
	}
];

export function getEventById(id: string): PortalEvent | undefined {
	const normalized = id.trim().toLowerCase();
	return PORTAL_EVENTS.find((ev) => ev.id.toLowerCase() === normalized);
}

export interface AgendaItem {
	id: string;
	date: string;
	month: string;
	title: string;
	location: string;
	organizer: string;
	quota: string;
	description: string;
}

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
