import { GOV_IMAGES } from '@/components/portal';
import type { DailyEssentialPulse, EmergencyAlert, HeroSlide, PopularSearchTag } from './model';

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

export const ACTIVE_EMERGENCY_ALERT: EmergencyAlert = {
	id: 'alert-cuaca-pesisir-2026-12',
	level: 'Waspada',
	category: 'Informasi Serta-Merta · Sungai Palu & Gumbasa',
	title: 'Hujan Lebat & Kenaikan Debit Sungai Palu–Gumbasa serta Potensi Longsor Kebun Kopi',
	summary:
		'BMKG Stasiun Meteorologi Mutiara SIS Al-Jufri Palu dan BPBD Provinsi Sulawesi Tengah menetapkan status Waspada kenaikan debit Sungai Palu (165 cm) dan potensi longsor ringan di Koridor Kebun Kopi. Posko evakuasi siaga 24 jam.',
	affectedAreas:
		'Kota Palu (Bantaran Sungai Palu), Kab. Sigi (Gumbasa & Dolo), Kab. Donggala & Koridor Kebun Kopi',
	updatedAt: 'Diperbarui 25 Des 2026 · 08:15 WITA',
	sourceAgency: 'BPBD Provinsi Sulawesi Tengah & BMKG Mutiara SIS Al-Jufri Palu',
	legalBasis: 'UU No. 14/2008 & PerKI No. 1/2021 Pasal 19 (Informasi Serta-Merta)',
	actionSteps: [
		'Waspadai genangan di bantaran Sungai Palu–Gumbasa dan pantau tinggi muka air pos Jembatan IV Palu.',
		'Tunda perjalanan malam melintasi Koridor Kebun Kopi (Palu–Parigi) saat hujan berintensitas lebat.',
		'Laporkan tanggul kritis, pohon tumbang, atau kebutuhan evakuasi medis segera ke Call Center 112 (bebas pulsa).'
	],
	evacuationPoints: [
		'Posko Utama BPBD Prov. Sulawesi Tengah · Jl. Soekarno-Hatta KM 5 Palu (Kapasitas 600 warga)',
		'GOR Siranindi Kota Palu · Jl. Moh. Hatta (Akses ramah kursi roda & posko medis)',
		'Kantor Kecamatan Dolo · Kabupaten Sigi & Aula Banawa · Kabupaten Donggala (Posko logistik 24 jam)'
	],
	hotlines: [
		{
			label: 'Darurat Terpadu Sulawesi Tengah',
			number: '112',
			note: 'Gratis 24 Jam · Bencana, Damkar, Evakuasi'
		},
		{
			label: 'Bantuan Medis & RSUD Undata',
			number: '119',
			note: 'PSC 119 · Ambulans & IGD Rujukan'
		},
		{
			label: 'Basarnas Palu & Pusdalops BPBD',
			number: '115 · (0451) 421111',
			note: 'Evakuasi Banjir & Longsor 24 Jam'
		}
	]
};

export const DAILY_ESSENTIALS_PULSE: DailyEssentialPulse = {
	weather: {
		location: 'Kota Palu & Teluk Palu',
		tempC: 30,
		condition: 'Berawan · Hujan Sore',
		humidity: '76%',
		windKmh: '16 km/j Barat Laut',
		advisory: 'Potensi hujan sedang di Palu, Sigi & Parigi pada pukul 15:30–20:00 WITA.'
	},
	floodMonitor: {
		station: 'Pos Sungai Palu · Jembatan IV Palu',
		waterLevelCm: 165,
		status: 'Waspada',
		updatedAt: '08:15 WITA',
		note: 'Tinggi muka air 165 cm (Waspada); Pos Sungai Poso & Sungai Lariang dalam status Normal.'
	},
	staplePrices: [
		{
			commodity: 'Beras Medium',
			price: 'Rp 13.800 / kg',
			trend: 'Stabil',
			market: 'Rata-rata 26 Pasar Rakyat Sulteng'
		},
		{
			commodity: 'Minyak Goreng Minyakita',
			price: 'Rp 15.700 / L',
			trend: 'Stabil',
			market: 'Sesuai HET Nasional'
		},
		{
			commodity: 'Cabai Rawit Merah',
			price: 'Rp 48.000 / kg',
			trend: 'Turun 3%',
			market: 'Pasokan Panen Parigi & Sigi'
		},
		{
			commodity: 'Telur Ayam Ras',
			price: 'Rp 30.000 / kg',
			trend: 'Stabil',
			market: 'Rata-rata 26 Pasar Rakyat Sulteng'
		}
	],
	counterStatus: {
		statusLabel: 'Loket MPP Kota Palu & Samsat Buka Normal',
		hoursToday: '08:00 – 16:00 WITA (Istirahat 12:00–13:00)',
		holidayNotice:
			'Hari libur nasional loket tatap muka tutup; layanan daring, IGD RSUD Undata, dan Call Center 112 tetap aktif 24 jam.'
	}
};

export const POPULAR_SEARCH_TAGS: readonly PopularSearchTag[] = [
	{ label: 'Pajak Kendaraan', query: 'Pajak Kendaraan' },
	{ label: 'PPDB / SPMB', query: 'PPDB' },
	{ label: 'OSS / NIB', query: 'OSS' },
	{ label: 'LaporSulteng', query: 'SP4N' },
	{ label: 'APBD 2026', query: 'APBD' },
	{ label: 'Perda JDIH', query: 'Perda' },
	{ label: 'RSUD Undata', query: 'RSUD' }
] as const;

export const ACCESSIBILITY_COMMITMENT = {
	standard:
		'WCAG 2.2 Level AA · UU No. 8 Tahun 2016 (Penyandang Disabilitas) & PP No. 42 Tahun 2020',
	features: [
		'Tautan "Langsung ke Konten Utama" (Skip-to-Content) dan navigasi penuh dengan papan ketik (Tab / Enter / Escape).',
		'Seluruh syarat layanan, tarif, prosedur, dan ringkasan regulasi ditulis langsung dalam HTML terbaca layar (bukan PDF hasil pindai).',
		'Kontras warna teks >= 4.5:1, penanda fokus terlihat jelas, dan kendali ukuran huruf (Normal / Besar) yang mendukung perbesaran hingga 400%.',
		'Jalur layanan luring (Call Center 112, telepon kantor, dan loket pendampingan MPP Palu, Banggai & Poso) tersedia bagi warga tanpa internet.'
	],
	alternativeFormatContact:
		'Membutuhkan dokumen dalam format suara, huruf besar, atau pendampingan? Hubungi PPID Utama Sulawesi Tengah di (0451) 421111 atau ppid@sultengprov.go.id.'
} as const;
