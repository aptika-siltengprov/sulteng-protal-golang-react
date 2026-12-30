import { GOV_IMAGES } from '@/components/portal';
import type { ActivityPhoto, ActivityVideo, MediaKindFilter, MediaTopic } from './model';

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
