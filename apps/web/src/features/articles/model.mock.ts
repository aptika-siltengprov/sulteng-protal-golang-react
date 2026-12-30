import { GOV_IMAGES } from '@/components/portal';
import type { NewsArticle, NewsCategory, PolicyConsultation } from './model.public';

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

export const POLICY_CONSULTATIONS: PolicyConsultation[] = [
	{
		id: 'konsultasi-raperda-umkm',
		code: 'KONSUL-2026-01',
		title: 'Uji Publik Raperda Perlindungan Lahan Pertanian & Irigasi Lembah Palu–Sigi',
		agency: 'Biro Hukum & Dinas Tanaman Pangan Hortikultura Sulteng',
		deadline: '31 Januari 2027',
		status: 'Dibuka',
		summary:
			'Mengundang petani, akademisi, dan masyarakat Sulawesi Tengah memberi masukan atas penetapan zona lahan pangan berkelanjutan dan skema insentif petani.',
		keyQuestions: [
			'Apakah batas zona lindung irigasi Gumbasa–Palu sudah selaras dengan kebutuhan petani lokal?',
			'Dukungan sarana pascapanen apa yang paling mendesak diatur dalam pasal turunan?'
		],
		initialCommentCount: 276
	},
	{
		id: 'konsultasi-tarif-brt',
		code: 'KONSUL-2026-02',
		title: 'Konsultasi Rancangan Pergub Rute Baru Koridor Trans Palu–Sigi–Donggala 2027',
		agency: 'Dinas Perhubungan Prov. Sulawesi Tengah',
		deadline: '20 Januari 2027',
		status: 'Dibuka',
		summary:
			'Penjaringan usulan titik halte prioritas dekat sekolah dan pasar rakyat, jam operasional pagi/malam, serta tarif subsidi Rp 0 bagi pelajar SMA/SMK, lansia, dan penyandang disabilitas.',
		keyQuestions: [
			'Koridor atau kawasan permukiman mana yang paling membutuhkan penambahan jam keberangkatan?',
			'Fasilitas aksesibilitas halte apa yang perlu diprioritaskan pada tahap pertama?'
		],
		initialCommentCount: 418
	}
];
