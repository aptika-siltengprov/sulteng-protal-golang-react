import type { ArticleBlock } from './model.article-blocks';

const ARTICLE_IMAGES = {
	civicHall: '/images/gov_hero_civic_hall_1798119298388.jpg',
	umkmSummit: '/images/gov_news_umkm_summit_1798119300205.jpg',
	infrastructure: '/images/gov_news_infrastructure_1798119300945.jpg',
	umkmTenun: '/images/gov_umkm_tenun_1798119300444.jpg',
	umkmCoffee: '/images/gov_umkm_coffee_cacao_1798119301704.jpg',
	profileGovernor: '/images/gov_profile_governor_1798120352260.jpg',
	profileViceGovernor: '/images/gov_profile_vice_governor_1798120352824.jpg',
	kegiatanField: '/images/gov_kegiatan_field_inspection_1798120353311.jpg',
	kegiatanMpp: '/images/gov_kegiatan_mpp_service_1798120355992.jpg',
	kegiatanFestival: '/images/gov_kegiatan_cultural_festival_1798120357674.jpg',
	portraitTenun: '/images/gov_portrait_artisan_tenun_1798512025542.jpg',
	portraitBridge: '/images/gov_portrait_bridge_tower_1798512025949.jpg',
	verticalField: '/images/gov_vertical_field_report_1798512026579.jpg'
} as const;

export const ARTICLE_BLOCKS_BY_ID: Record<string, ArticleBlock[]> = {
	'rakor-koperasi-desa-2026': [
		{
			id: 'intro-text',
			type: 'text',
			lead: true,
			dropCap: true,
			paragraphs: [
				'Pemerintah Provinsi Sulawesi Tengah bersama 13 pemerintah kabupaten dan kota resmi menyepakati peta jalan percepatan digitalisasi koperasi kelurahan dan UMKM dalam Rapat Koordinasi Evaluasi Ekonomi Daerah Tahun 2026 di Palu.',
				'Melalui integrasi basis data tunggal antara Dinas Koperasi & UKM Provinsi Sulawesi Tengah dengan perbankan penyalur, pelaku usaha mikro yang telah memiliki Nomor Induk Berusaha (NIB) kini dapat memangkas waktu verifikasi Kredit Usaha Rakyat (KUR) dari 14 hari kerja menjadi maksimal 3 hari kerja tanpa survei dokumen berulang.'
			]
		},
		{
			id: 'callout-ringkasan',
			type: 'callout',
			tone: 'info',
			eyebrow: 'Pokok Kebijakan · Berlaku Q4 2026',
			title: 'Tiga percepatan utama bagi 25.000 pelaku UMKM Sulawesi Tengah',
			body: 'Seluruh fasilitasi dilakukan tanpa biaya (Rp 0) melalui klinik pendampingan Mal Pelayanan Publik Kota Palu dan 13 kabupaten/kota.',
			items: [
				'Verifikasi KUR elektronik berbasis NIB selesai maksimal 3 hari kerja.',
				'Fasilitasi sertifikasi Halal self-declare dan kurasi kemasan ekspor gratis.',
				'Akses langsung ke pengadaan barang/jasa pemerintah melalui e-Katalog Lokal.'
			]
		},
		{
			id: 'bagian-01-integrasi',
			type: 'text',
			indexLabel: '01.',
			heading: 'Integrasi data koperasi lintas 13 kabupaten dan kota',
			headingLevel: 2,
			paragraphs: [
				'Selama dua tahun terakhir, kendala terbesar koperasi desa dan pelaku usaha kecil di luar Kota Palu adalah pencatatan keuangan yang masih terpisah antarlembaga. Pemohon pembiayaan kerap diminta menyerahkan berkas legalitas berulang kali di kantor dinas maupun bank penyalur.',
				'Skema baru ini menyambungkan langsung data NIB dari OSS RBA, status keanggotaan koperasi aktif, serta riwayat kurasi produk unggulan daerah ke dalam satu kanal verifikasi elektronik terpadu.'
			]
		},
		{
			id: 'gambar-murni-lanskap',
			type: 'image',
			hideText: true,
			image: {
				id: 'fig-pure-landscape',
				src: ARTICLE_IMAGES.kegiatanMpp,
				alt: 'Loket konsultasi UMKM dan perizinan berusaha di Mal Pelayanan Publik Kota Palu',
				orientation: 'landscape',
				aspectRatio: '16/9'
			}
		},
		{
			id: 'kutipan-gubernur',
			type: 'quote',
			quote:
				'Pelaku usaha kecil di Donggala, Parigi, Poso, hingga Banggai tidak boleh kalah cepat hanya karena urusan berkas. Begitu NIB terbit dan koperasi aktif, pembiayaan produktif harus bisa diverifikasi dalam tiga hari kerja.',
			speaker: 'Dr. H. Anwar Hafid, M.Si.',
			role: 'Gubernur Provinsi Sulawesi Tengah',
			institution: 'Rapat Koordinasi Ekonomi Daerah · Palu, 25 Sep 2026'
		},
		{
			id: 'bagian-02-hilirisasi',
			type: 'text',
			indexLabel: '02.',
			heading: 'Kurasi wastra Donggala, kopi Napu, dan komoditas unggulan',
			headingLevel: 2,
			paragraphs: [
				'Selain pembiayaan, rapat koordinasi menetapkan standar kurasi baru untuk tiga klaster unggulan Sulawesi Tengah: wastra sutra Donggala, komoditas kopi serta kakao dataran tinggi Napu–Poso, dan olahan pangan pesisir Parigi–Banggai.',
				'Setiap sentra produksi akan didampingi tenaga kurator desain kemasan dan pencatatan indikasi geografis agar nilai jual produk meningkat sebelum masuk ke pasar ritel nasional dan ekspor.'
			]
		},
		{
			id: 'gambar-murni-potret',
			type: 'image',
			hideText: true,
			image: {
				id: 'fig-pure-portrait',
				src: ARTICLE_IMAGES.portraitTenun,
				alt: 'Pengrajin tenun sutra Donggala mengerjakan motif Bomba pada alat tenun bukan mesin',
				orientation: 'portrait',
				aspectRatio: '3/4'
			}
		},
		{
			id: 'grid-galeri-3',
			type: 'image-grid',
			layout: 'grid-3',
			caption:
				'Galeri Grid 3 · Koridor logistik Teluk Palu, komoditas kopi Napu, dan etalase pameran produk daerah.',
			items: [
				{
					id: 'grid3-1',
					src: ARTICLE_IMAGES.portraitBridge,
					alt: 'Pilon jembatan pesisir Teluk Palu sebagai urat nadi distribusi UMKM',
					title: 'Koridor Logistik Teluk Palu',
					orientation: 'portrait',
					caption:
						'Akses distribusi utama komoditas unggulan dari sentra produksi menuju pelabuhan dan pasar regional.',
					credit: 'Biro Adpim Sulteng'
				},
				{
					id: 'grid3-2',
					src: ARTICLE_IMAGES.umkmCoffee,
					alt: 'Kopi arabika Napu dan biji kakao fermentasi',
					title: 'Klaster Kopi Napu & Kakao Poso',
					orientation: 'landscape',
					caption: 'Sampel kopi arabika Napu dan kakao fermentasi 72 jam hasil koperasi tani Poso.',
					credit: 'Diskop UKM Sulteng'
				},
				{
					id: 'grid3-3',
					src: ARTICLE_IMAGES.kegiatanFestival,
					alt: 'Pameran produk kerajinan dan budaya Sulawesi Tengah',
					title: 'Pameran Produk Regional',
					orientation: 'landscape',
					caption: 'Etalase produk UMKM binaan 13 kabupaten/kota di Palu.',
					credit: 'Diskominfo Santik Sulteng'
				}
			]
		},
		{
			id: 'grid-galeri-4',
			type: 'image-grid',
			layout: 'grid-4',
			caption:
				'Galeri Grid 4 · Rangkaian koordinasi dinas, loket perizinan MPP, wastra Donggala, dan tinjauan lapangan.',
			items: [
				{
					id: 'grid4-1',
					src: ARTICLE_IMAGES.umkmSummit,
					alt: 'Peserta rapat koordinasi UMKM Sulawesi Tengah',
					title: 'Rapat Koordinasi UMKM',
					orientation: 'landscape'
				},
				{
					id: 'grid4-2',
					src: ARTICLE_IMAGES.kegiatanMpp,
					alt: 'Loket layanan Mal Pelayanan Publik Palu',
					title: 'Loket MPP Kota Palu',
					orientation: 'landscape'
				},
				{
					id: 'grid4-3',
					src: ARTICLE_IMAGES.umkmTenun,
					alt: 'Kain tenun sutra Donggala motif Bomba',
					title: 'Wastra Sutra Donggala',
					orientation: 'landscape'
				},
				{
					id: 'grid4-4',
					src: ARTICLE_IMAGES.kegiatanField,
					alt: 'Peninjauan proyek infrastruktur lapangan',
					title: 'Tinjauan Lapangan Provinsi',
					orientation: 'landscape'
				}
			]
		},
		{
			id: 'grid-galeri-5',
			type: 'image-grid',
			layout: 'grid-5',
			caption:
				'Galeri Grid 5 · Sorotan komoditas ekspor, infrastruktur logistik, dan sentra kerajinan binaan.',
			items: [
				{
					id: 'grid5-1',
					src: ARTICLE_IMAGES.infrastructure,
					alt: 'Jembatan pesisir Teluk Palu pada malam hari',
					title: 'Koridor Logistik Teluk Palu',
					orientation: 'landscape'
				},
				{
					id: 'grid5-2',
					src: ARTICLE_IMAGES.civicHall,
					alt: 'Kompleks Kantor Gubernur Provinsi Sulawesi Tengah',
					title: 'Kantor Gubernur Sulawesi Tengah',
					orientation: 'landscape'
				},
				{
					id: 'grid5-3',
					src: ARTICLE_IMAGES.umkmCoffee,
					alt: 'Kopi single-origin Napu dan kakao fermentasi',
					title: 'Kopi Napu & Kakao',
					orientation: 'landscape'
				},
				{
					id: 'grid5-4',
					src: ARTICLE_IMAGES.portraitBridge,
					alt: 'Pilon jembatan kabel pesisir Teluk Palu',
					title: 'Pilon Jembatan Pesisir',
					orientation: 'portrait'
				},
				{
					id: 'grid5-5',
					src: ARTICLE_IMAGES.umkmTenun,
					alt: 'Kain tenun Donggala terkurasi',
					title: 'Kurasi Wastra Daerah',
					orientation: 'landscape'
				}
			]
		},
		{
			id: 'grid-galeri-6',
			type: 'image-grid',
			layout: 'grid-6',
			caption:
				'Galeri Grid 6 · Arsip lengkap 6 momen utama penguatan ekonomi daerah dan infrastruktur penunjang.',
			items: [
				{
					id: 'grid6-1',
					src: ARTICLE_IMAGES.umkmSummit,
					alt: 'Forum rapat koordinasi ekonomi daerah',
					title: 'Forum Ekonomi Daerah',
					orientation: 'landscape'
				},
				{
					id: 'grid6-2',
					src: ARTICLE_IMAGES.kegiatanMpp,
					alt: 'Klinik perizinan berusaha MPP Palu',
					title: 'Klinik OSS & KUR MPP',
					orientation: 'landscape'
				},
				{
					id: 'grid6-3',
					src: ARTICLE_IMAGES.portraitTenun,
					alt: 'Pengrajin tenun sutra Donggala',
					title: 'Pengrajin Sutra Donggala',
					orientation: 'portrait'
				},
				{
					id: 'grid6-4',
					src: ARTICLE_IMAGES.umkmCoffee,
					alt: 'Komoditas kopi dan kakao Napu',
					title: 'Komoditas Napu & Poso',
					orientation: 'landscape'
				},
				{
					id: 'grid6-5',
					src: ARTICLE_IMAGES.kegiatanFestival,
					alt: 'Etalase budaya dan UMKM Sulawesi Tengah',
					title: 'Pameran UMKM Daerah',
					orientation: 'landscape'
				},
				{
					id: 'grid6-6',
					src: ARTICLE_IMAGES.infrastructure,
					alt: 'Infrastruktur jembatan pesisir Palu',
					title: 'Konektivitas Logistik Palu',
					orientation: 'landscape'
				}
			]
		},
		{
			id: 'bagian-03-tabel',
			type: 'text',
			indexLabel: '03.',
			heading: 'Target distribusi digitalisasi & pembiayaan per wilayah',
			headingLevel: 2,
			paragraphs: [
				'Tabel berikut merangkum alokasi target pelaku UMKM terdigitalisasi, jumlah koperasi aktif yang terintegrasi ke sistem KUR elektronik, serta proyeksi penyaluran pembiayaan hingga penutupan triwulan IV 2026.'
			]
		},
		{
			id: 'tabel-distribusi-umkm',
			type: 'table',
			title: 'Rekapitulasi target digitalisasi UMKM & koperasi Sulawesi Tengah 2026',
			subtitle: 'Data konsolidasi Diskop & UKM Provinsi bersama perbankan penyalur KUR',
			columns: [
				{ key: 'wilayah', label: 'Klaster Wilayah', align: 'left' },
				{ key: 'koperasi', label: 'Koperasi Terintegrasi', align: 'right', numeric: true },
				{ key: 'umkm', label: 'Target UMKM NIB', align: 'right', numeric: true },
				{ key: 'kur', label: 'Proyeksi KUR (Rp M)', align: 'right', numeric: true },
				{ key: 'sla', label: 'SLA Verifikasi', align: 'center' }
			],
			rows: [
				{
					wilayah: 'Kota Palu, Sigi & Donggala',
					koperasi: '184',
					umkm: '9.450',
					kur: '342,5',
					sla: '2–3 Hari Kerja'
				},
				{
					wilayah: 'Parigi Moutong & Poso',
					koperasi: '142',
					umkm: '6.820',
					kur: '248,0',
					sla: '3 Hari Kerja'
				},
				{
					wilayah: 'Banggai, Banggai Kepulauan & Banggai Laut',
					koperasi: '118',
					umkm: '4.610',
					kur: '176,4',
					sla: '3 Hari Kerja'
				},
				{
					wilayah: 'Morowali, Morowali Utara, Tolitoli, Buol & Touna',
					koperasi: '106',
					umkm: '4.120',
					kur: '158,1',
					sla: '3 Hari Kerja'
				}
			],
			footerRow: {
				wilayah: 'Total Provinsi Sulawesi Tengah (13 Kab/Kota)',
				koperasi: '550',
				umkm: '25.000',
				kur: '925,0',
				sla: 'Maks. 3 Hari Kerja'
			},
			sourceNote:
				'Sumber: Basis Data Terpadu Dinas Koperasi & UKM Prov. Sulawesi Tengah (Pemutakhiran 25 Sep 2026).',
			downloadableCsvName: 'target-digitalisasi-umkm-sulteng-2026.csv'
		},
		{
			id: 'carousel-rangkaian-rakor',
			type: 'image-carousel',
			title: 'Karusel dokumentasi rangkaian kegiatan (lanskap & potret)',
			subtitle:
				'Gunakan panah kiri/kanan atau pilih thumbnail untuk meninjau foto lanskap maupun potret',
			slides: [
				{
					id: 'slide-1',
					src: ARTICLE_IMAGES.umkmSummit,
					alt: 'Sidang pleno Rapat Koordinasi UMKM Sulawesi Tengah di Palu',
					title: 'Sidang Pleno Rakor Ekonomi Daerah',
					orientation: 'landscape',
					aspectRatio: '16/9',
					figureLabel: 'Slide 01 · Lanskap 16:9',
					caption:
						'Pembukaan rapat koordinasi yang dihadiri perwakilan 13 Dinas Koperasi Kab/Kota dan himpunan bank daerah.',
					credit: 'Humas Prov. Sulteng'
				},
				{
					id: 'slide-2',
					src: ARTICLE_IMAGES.profileGovernor,
					alt: 'Gubernur Sulawesi Tengah menyampaikan arahan kebijakan penguatan koperasi',
					title: 'Arahan Kebijakan Pembiayaan Produktif',
					orientation: 'portrait',
					aspectRatio: '3/4',
					figureLabel: 'Slide 02 · Potret 3:4',
					caption:
						'Arahan strategis mengenai pemangkasan birokrasi verifikasi KUR dan kewajiban kurasi e-Katalog Lokal.',
					credit: 'Biro Administrasi Pimpinan'
				},
				{
					id: 'slide-3',
					src: ARTICLE_IMAGES.civicHall,
					alt: 'Kompleks Kantor Gubernur Provinsi Sulawesi Tengah di Jl. Dr. Sam Ratulangi Palu',
					title: 'Kantor Gubernur Sulawesi Tengah',
					orientation: 'landscape',
					aspectRatio: '16/9',
					figureLabel: 'Slide 03 · Lanskap 16:9',
					caption:
						'Lokasi penandatanganan nota kesepahaman integrasi data koperasi dan UMKM lintas kabupaten/kota.',
					credit: 'Diskominfo Santik Sulteng'
				},
				{
					id: 'slide-4',
					src: ARTICLE_IMAGES.profileViceGovernor,
					alt: 'Wakil Gubernur Sulawesi Tengah memaparkan penguatan UMKM perempuan',
					title: 'Penguatan Koperasi Perempuan & Kesehatan Usaha',
					orientation: 'portrait',
					aspectRatio: '3/4',
					figureLabel: 'Slide 04 · Potret 3:4',
					caption:
						'Pemaparan program pendampingan koperasi perempuan dan sertifikasi higienitas pangan UMKM.',
					credit: 'Biro Administrasi Pimpinan'
				}
			]
		},
		{
			id: 'bagian-04-video',
			type: 'text',
			indexLabel: '04.',
			heading: 'Liputan video resmi & laporan singkat lapangan',
			headingLevel: 2,
			paragraphs: [
				'Masyarakat dan jurnalis dapat menyaksikan rekaman ringkasan rapat koordinasi dalam format video lanskap YouTube serta cuplikan laporan singkat vertikal (9:16) dari kunjungan pendampingan lapangan.'
			]
		},
		{
			id: 'video-youtube-landscape',
			type: 'video',
			title: 'Liputan Utama: Integrasi Data Koperasi & Percepatan KUR Elektronik 2026',
			caption:
				'Rekaman resmi pemaparan mekanisme integrasi NIB ke sistem verifikasi perbankan 3 hari kerja beserta sesi tanya jawab pelaku UMKM.',
			sourceType: 'youtube',
			url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
			orientation: 'landscape',
			durationLabel: '04:18',
			credit: 'Kanal Resmi YouTube Pemprov Sulawesi Tengah',
			poster: ARTICLE_IMAGES.umkmSummit,
			posterAlt: 'Cuplikan video liputan rapat koordinasi UMKM Sulawesi Tengah',
			chapters: [
				{ timeLabel: '00:00', title: 'Pembukaan & Evaluasi Capaian UMKM 2026' },
				{ timeLabel: '01:25', title: 'Demo Alur Verifikasi KUR 3 Hari Kerja' },
				{ timeLabel: '03:05', title: 'Testimoni Koperasi Tani Napu & Penenun Donggala' }
			],
			transcript:
				'Ringkasan narasi: Integrasi basis data OSS RBA dan Diskop UKM memungkinkan bank penyalur membaca validitas NIB secara real-time, memangkas waktu proses dari 14 hari kerja menjadi 3 hari kerja tanpa pungutan biaya.'
		},
		{
			id: 'video-portrait-shorts',
			type: 'video',
			title: 'Laporan Vertikal (9:16): Cek Cepat Klinik NIB & Kurasi Lapangan',
			caption:
				'Format video potret 9:16 (YouTube Shorts / Reels) untuk konsumsi perangkat seluler mengenai langkah pendaftaran NIB dan kurasi kemasan di gerai MPP.',
			sourceType: 'youtube',
			url: 'https://www.youtube.com/shorts/aqz-KE-bpKQ',
			orientation: 'portrait',
			durationLabel: '00:58',
			credit: 'Tim Liputan Cepat · Diskominfo Santik Sulteng',
			poster: ARTICLE_IMAGES.verticalField,
			posterAlt: 'Cuplikan video vertikal laporan lapangan petugas provinsi Sulawesi Tengah',
			chapters: [
				{ timeLabel: '00:00', title: 'Persiapan Berkas KTP & NPWP' },
				{ timeLabel: '00:22', title: 'Verifikasi Kode KBLI di Loket MPP' },
				{ timeLabel: '00:40', title: 'Terbit NIB & Rekomendasi KUR Digital' }
			],
			transcript:
				'Panduan singkat 58 detik: Bawa KTP-el aktif dan foto produk Anda ke Klinik Perizinan MPP Kota Palu atau loket kabupaten. Petugas membantu memilih KBLI hingga NIB elektronik terbit di hari yang sama.'
		},
		{
			id: 'bagian-05-lampiran',
			type: 'text',
			indexLabel: '05.',
			heading: 'Dokumen siaran pers & panduan pendaftaran',
			headingLevel: 2,
			paragraphs: [
				'Seluruh bahan paparan, petunjuk teknis pendaftaran e-Katalog Lokal, serta format surat rekomendasi koperasi tersedia terbuka di bawah ini dan dapat diunduh langsung tanpa login.'
			]
		},
		{
			id: 'berkas-lampiran-rakor',
			type: 'file',
			title: 'Lampiran Dokumen Resmi & Materi Rapat',
			subtitle: 'Tersedia untuk diunduh terbuka oleh warga, koperasi, dan awak media',
			files: [
				{
					id: 'file-siaran-pers-01',
					code: 'SP-PPID-2026-094',
					title: 'Siaran Pers Lengkap & Keputusan Rakor Digitalisasi UMKM 2026',
					format: 'PDF',
					sizeLabel: '1,4 MB',
					updatedAt: '25 Sep 2026',
					unit: 'PPID Pelaksana · Diskop & UKM Sulteng',
					summary:
						'Memuat naskah lengkap kesepakatan 13 kabupaten/kota, alur SLA verifikasi KUR 3 hari kerja, serta daftar kontak narahubung klinik perizinan.',
					downloadFilename: 'SP-PPID-2026-094-Siaran-Pers-UMKM-Sulteng.txt',
					downloadContent:
						'SIARAN PERS RESMI PEMERINTAH PROVINSI SULAWESI TENGAH\nKode: SP-PPID-2026-094\nTanggal: 25 September 2026\nJudul: Penguatan Koperasi Kelurahan & Digitalisasi 25 Ribu Pelaku UMKM Daerah\n\nRingkasan:\n1. Verifikasi KUR elektronik berbasis NIB selesai maksimal 3 hari kerja.\n2. Fasilitasi sertifikasi Halal self-declare dan kurasi kemasan Rp 0.\n3. Akses katalog pengadaan barang dan jasa pemerintah via e-Katalog Lokal.\n'
				},
				{
					id: 'file-juknis-kur-02',
					code: 'JUKNIS-KUR-2026-02',
					title: 'Daftar Periksa Berkas & Format Rekomendasi Koperasi Elektronik',
					format: 'DOCX',
					sizeLabel: '620 KB',
					updatedAt: '25 Sep 2026',
					unit: 'Bidang Pembiayaan KUKM Sulteng',
					summary:
						'Templat surat keterangan usaha aktif, lembar pencatatan omzet sederhana 3 bulan terakhir, dan panduan pengunggahan foto produk.',
					downloadFilename: 'JUKNIS-KUR-2026-02-Panduan-Koperasi.txt',
					downloadContent:
						'PANDUAN VERIFIKASI KUR ELEKTRONIK SULAWESI TENGAH 2026\nSyarat Wajib:\n- NIB aktif minimal 6 bulan operasional\n- Catatan omzet sederhana 3 bulan terakhir\n- KTP-el & NPWP aktif pemilik usaha\n- Bebas biaya (Rp 0)\n'
				},
				{
					id: 'file-dataset-umkm-03',
					code: 'DATA-UMKM-2026-Q3',
					title: 'Dataset Sebaran Target Koperasi & UMKM 13 Kabupaten/Kota',
					format: 'CSV',
					sizeLabel: '148 KB',
					updatedAt: '25 Sep 2026',
					unit: 'Satu Data Provinsi Sulawesi Tengah',
					summary:
						'Data tabular siap olah berisi jumlah koperasi terintegrasi, target NIB, dan proyeksi plafon KUR menurut klaster wilayah.',
					downloadFilename: 'DATA-UMKM-2026-Q3-Sulteng.csv',
					downloadContent:
						'Klaster Wilayah,Koperasi Terintegrasi,Target UMKM NIB,Proyeksi KUR (Rp M),SLA Verifikasi\n"Kota Palu, Sigi & Donggala",184,9450,342.5,2-3 Hari Kerja\n"Parigi Moutong & Poso",142,6820,248.0,3 Hari Kerja\n"Banggai, Banggai Kepulauan & Banggai Laut",118,4610,176.4,3 Hari Kerja\n"Morowali, Morowali Utara, Tolitoli, Buol & Touna",106,4120,158.1,3 Hari Kerja\n'
				}
			]
		},
		{
			id: 'blok-acara-terkait-umkm',
			type: 'event',
			title: 'Agenda Tindak Lanjut & Pendaftaran Pelatihan UMKM',
			subtitle: 'Ikuti langsung sesi praktik e-Katalog Lokal dan temu mitra bisnis perbankan KUR',
			layout: 'featured',
			eventIds: ['agenda-digital-marketing', 'agenda-temu-bisnis']
		}
	],

	'koridor-pesisir-tw3': [
		{
			id: 'pkb-intro',
			type: 'text',
			lead: true,
			dropCap: true,
			paragraphs: [
				'Badan Pendapatan Daerah (Bapenda) Provinsi Sulawesi Tengah menetapkan pembebasan sanksi administratif keterlambatan Pajak Kendaraan Bermotor (PKB) serta Bea Balik Nama Kendaraan Bermotor (BBNKB) penyerahan kedua hingga 31 Desember 2026 di seluruh 13 UPT Samsat dan gerai MPP Kota Palu.',
				'Secara paralel, Dinas Bina Marga dan Penataan Ruang melaporkan percepatan stabilisasi lereng di Koridor Kebun Kopi (Palu–Parigi) serta pengujian sistem penerangan struktural Jembatan IV Palu.'
			]
		},
		{
			id: 'pkb-callout',
			type: 'callout',
			tone: 'notice',
			eyebrow: 'Batas Waktu Program · Hingga 31 Des 2026',
			title: 'Pembebasan denda 100% tanpa syarat tambahan',
			body: 'Wajib pajak cukup membayar pokok PKB tahun berjalan melalui e-Samsat, QRIS, gerai MPP, atau Samsat Keliling. Bebas biaya administrasi tambahan.'
		},
		{
			id: 'pkb-gambar-jembatan-potret',
			type: 'image',
			layout: 'split-portrait',
			image: {
				id: 'fig-jembatan-portrait',
				src: ARTICLE_IMAGES.portraitBridge,
				alt: 'Menara jembatan kabel pesisir Teluk Palu dengan pencahayaan malam',
				title: 'Pengujian Pencahayaan Pilon Jembatan Pesisir Palu',
				orientation: 'portrait',
				aspectRatio: '3/4',
				figureLabel: 'Fig. 01 · Potret 3:4',
				caption:
					'Uji beban pencahayaan pilon dan jalur pejalan kaki koridor pesisir Teluk Palu yang menjadi penghubung utama logistik kota dan kawasan wisata bahari.',
				credit: 'Dokumentasi Dinas Bina Marga & Penataan Ruang Sulteng'
			}
		},
		{
			id: 'pkb-tabel-progres',
			type: 'table',
			title: 'Status fisik proyek infrastruktur strategis & target operasional',
			subtitle: 'Pemantauan bulanan Dinas BMPR Provinsi Sulawesi Tengah (Desember 2026)',
			columns: [
				{ key: 'ruas', label: 'Ruas / Infrastruktur', align: 'left' },
				{ key: 'panjang', label: 'Cakupan', align: 'right', numeric: true },
				{ key: 'progres', label: 'Progres Fisik', align: 'right', numeric: true },
				{ key: 'status', label: 'Status Lapangan', align: 'left' }
			],
			rows: [
				{
					ruas: 'Koridor Kebun Kopi (Palu–Parigi)',
					panjang: '48,6 km',
					progres: '91,4%',
					status: 'Stabilisasi lereng & bahu jalan tahap akhir'
				},
				{
					ruas: 'Jembatan IV Palu & Akses Pesisir',
					panjang: '2,4 km',
					progres: '96,2%',
					status: 'Uji lampu & marka lalu lintas'
				},
				{
					ruas: 'Jaringan Irigasi Gumbasa Sekunder',
					panjang: '34,0 km',
					progres: '87,5%',
					status: 'Normalisasi saluran & pintu air'
				}
			],
			sourceNote: 'Sumber: Laporan Realisasi Fisik Dinas BMPR Prov. Sulteng · Desember 2026.',
			downloadableCsvName: 'progres-koridor-infrastruktur-sulteng-2026.csv'
		},
		{
			id: 'pkb-video-lapangan',
			type: 'video',
			title: 'Laporan Lapangan Vertikal: Tinjauan Teknis Koridor Kebun Kopi',
			caption:
				'Dokumentasi langsung tim teknis Bina Marga meninjau titik penanganan drainase lereng dan pengamanan badan jalan jalur Palu–Parigi.',
			sourceType: 'native',
			url: '',
			orientation: 'portrait',
			durationLabel: '01:45',
			credit: 'Unit Dokumentasi Teknis · Dinas BMPR Sulteng',
			poster: ARTICLE_IMAGES.verticalField,
			posterAlt: 'Insinyur provinsi memeriksa gambar kerja di koridor jalan pegunungan Kebun Kopi',
			chapters: [
				{ timeLabel: '00:00', title: 'Pemeriksaan Peta Drainase KM 14' },
				{ timeLabel: '00:42', title: 'Pengecekan Struktur Penahan Tebing' },
				{ timeLabel: '01:15', title: 'Rencana Buka-Tutup Lalu Lintas Terbatas' }
			],
			transcript:
				'Tim lapangan memastikan sistem buka-tutup arus kendaraan hanya dilakukan pada jam non-sibuk pukul 10:00–12:00 WITA agar distribusi logistik antarkabupaten tetap berjalan lancar.'
		},
		{
			id: 'pkb-berkas',
			type: 'file',
			title: 'Dokumen Jadwal Samsat Keliling & Peta Rekayasa Lalu Lintas',
			files: [
				{
					id: 'file-samsat-jadwal',
					code: 'BAPENDA-2026-12',
					title: 'Jadwal Samsat Keliling & Titik Gerai Pemutihan 13 Kab/Kota',
					format: 'PDF',
					sizeLabel: '940 KB',
					updatedAt: '22 Des 2026',
					unit: 'Bapenda Provinsi Sulawesi Tengah',
					summary:
						'Daftar lengkap jadwal operasional 13 UPT Samsat, gerai MPP, dan bus Samsat Keliling hingga 31 Desember 2026.',
					downloadFilename: 'BAPENDA-2026-12-Jadwal-Pemutihan-PKB.txt',
					downloadContent:
						'JADWAL PEMUTIHAN DENDA PKB & BBNKB II SULAWESI TENGAH\nPeriode: s.d. 31 Desember 2026\nLokasi: Seluruh 13 UPT Samsat & MPP Kota Palu\nJam Layanan: Senin-Kamis 08:00-15:00 WITA, Jumat 08:00-15:30 WITA\n'
				}
			]
		}
	],

	'inkubasi-pabeta-2026': [
		{
			id: 'spmb-intro',
			type: 'text',
			lead: true,
			dropCap: true,
			paragraphs: [
				'Dinas Pendidikan Provinsi Sulawesi Tengah mengumumkan petunjuk teknis Sistem Penerimaan Murid Baru (SPMB/PPDB) jenjang SMA, SMK, dan SLB Negeri Tahun Ajaran 2026/2027 beserta pembukaan gelombang verifikasi Beasiswa BERANI Cerdas.',
				'Pendaftaran dilaksanakan secara daring dan sepenuhnya gratis (Rp 0) melalui portal resmi provinsi, dengan posko pendampingan tatap muka di setiap sekolah negeri dan Mal Pelayanan Publik Kota Palu.'
			]
		},
		{
			id: 'spmb-daftar-jalur',
			type: 'list',
			title: 'Empat jalur masuk resmi SPMB SMA/SMK/SLB Negeri 2026',
			ordered: true,
			items: [
				{
					label: 'Jalur Domisili (Min. 35%)',
					text: 'Berdasarkan kedekatan alamat pada Kartu Keluarga yang diterbitkan minimal 1 tahun sebelum tanggal pendaftaran.'
				},
				{
					label: 'Jalur Afirmasi (Min. 30%)',
					text: 'Diperuntukkan bagi calon murid dari keluarga prasejahtera (KIP/PKH/DTKS) dan penyandang disabilitas.'
				},
				{
					label: 'Jalur Prestasi (Maks. 30%)',
					text: 'Menggunakan nilai rapor lima semester terakhir serta sertifikat prestasi akademik/non-akademik terverifikasi.'
				},
				{
					label: 'Jalur Mutasi Orang Tua (Maks. 5%)',
					text: 'Bagi anak dari orang tua/wali yang berpindah tugas resmi atau anak guru pada satuan pendidikan tujuan.'
				}
			]
		},
		{
			id: 'spmb-tabel-jadwal',
			type: 'table',
			title: 'Linimasa pendaftaran SPMB & Beasiswa BERANI Cerdas 2026',
			columns: [
				{ key: 'tahap', label: 'Tahapan Pelaksanaan', align: 'left' },
				{ key: 'tanggal', label: 'Jadwal Resmi', align: 'left' },
				{ key: 'kanal', label: 'Kanal Layanan', align: 'left' }
			],
			rows: [
				{
					tahap: 'Pembuatan Akun & Verifikasi KK/Rapor',
					tanggal: '05 – 14 Jan 2027',
					kanal: 'Portal SPMB & Posko SMA/SMK'
				},
				{
					tahap: 'Pendaftaran Jalur Afirmasi & Mutasi',
					tanggal: '15 – 20 Jan 2027',
					kanal: 'Online & MPP Kota Palu'
				},
				{
					tahap: 'Pendaftaran Jalur Domisili & Prestasi',
					tanggal: '22 – 28 Jan 2027',
					kanal: 'Online Portal SPMB Sulteng'
				},
				{
					tahap: 'Pengumuman Terbuka & Daftar Ulang',
					tanggal: '02 – 06 Feb 2027',
					kanal: 'Portal SPMB (Tanpa Login Ulang)'
				}
			],
			sourceNote: 'Sumber: Pergub Sulawesi Tengah tentang Petunjuk Teknis SPMB 2026/2027.',
			downloadableCsvName: 'jadwal-spmb-beasiswa-sulteng-2026.csv'
		},
		{
			id: 'spmb-lampiran',
			type: 'file',
			title: 'Petunjuk Teknis & Formulir Afirmasi',
			files: [
				{
					id: 'file-juknis-spmb',
					code: 'DISDIK-SPMB-2026',
					title: 'Buku Saku SPMB SMA/SMK/SLB Negeri & Beasiswa BERANI Cerdas',
					format: 'PDF',
					sizeLabel: '2,1 MB',
					updatedAt: '18 Des 2026',
					unit: 'Dinas Pendidikan Prov. Sulawesi Tengah',
					summary:
						'Penjelasan lengkap kuota per jalur, tata cara pengecekan titik koordinat rumah, dan mekanisme pengaduan gratis bebas pungutan.',
					downloadFilename: 'DISDIK-SPMB-2026-Buku-Saku.txt',
					downloadContent:
						'BUKU SAKU SPMB & BEASISWA BERANI CERDAS 2026\nBiaya Pendaftaran: GRATIS (Rp 0)\nPosko Pengaduan: Disdik Sulteng & LaporSulteng 1x24 Jam\n'
				}
			]
		}
	],

	'konsultasi-raperda-pemasaran': [
		{
			id: 'raperda-intro',
			type: 'text',
			lead: true,
			dropCap: true,
			paragraphs: [
				'Sesuai prinsip partisipasi bermakna dalam pembentukan peraturan daerah, Biro Hukum Setda Provinsi Sulawesi Tengah bersama Dinas Tanaman Pangan dan Hortikultura membuka ruang uji publik terhadap Rancangan Peraturan Daerah Perlindungan Lahan Pertanian dan Jaringan Irigasi Lembah Palu–Sigi.',
				'Petani, gabungan kelompok tani, akademisi, asosiasi usaha pangan, serta warga umum dapat menyampaikan masukan pasal secara tertulis sebelum naskah diajukan ke pembahasan DPRD Provinsi.'
			]
		},
		{
			id: 'raperda-callout',
			type: 'callout',
			tone: 'legal',
			eyebrow: 'Dasar Hukum · UU No. 13 Tahun 2022',
			title: 'Hak masyarakat memberi masukan naskah akademik & draf pasal',
			body: 'Setiap masukan tertulis akan dihimpun dalam matriks tanggapan resmi dan dipublikasikan kembali sebagai bagian dari keterbukaan informasi PPID.'
		},
		{
			id: 'raperda-image-grid',
			type: 'image-grid',
			layout: 'grid-2',
			caption: 'Dokumentasi survei kawasan irigasi dan ruang forum uji publik Gedung Pogombo Palu.',
			items: [
				{
					id: 'raperda-img-1',
					src: ARTICLE_IMAGES.kegiatanField,
					alt: 'Peninjauan lapangan jaringan irigasi dan infrastruktur pendukung pertanian Sulawesi Tengah',
					title: 'Tinjauan Teknis Jaringan Irigasi',
					orientation: 'landscape',
					aspectRatio: '16/9',
					figureLabel: 'Fig. 01 · Lanskap 16:9',
					caption: 'Koordinasi teknis penentuan zona lindung saluran irigasi primer dan sekunder.',
					credit: 'Biro Hukum & DTPH Sulteng'
				},
				{
					id: 'raperda-img-2',
					src: ARTICLE_IMAGES.civicHall,
					alt: 'Gedung Pogombo Kantor Gubernur Sulawesi Tengah lokasi forum uji publik',
					title: 'Ruang Forum Uji Publik',
					orientation: 'landscape',
					aspectRatio: '16/9',
					figureLabel: 'Fig. 02 · Lanskap 16:9',
					caption:
						'Gedung Pogombo Kantor Gubernur Palu tempat digelarnya forum dengar pendapat luring & daring.',
					credit: 'Humas Prov. Sulteng'
				}
			]
		},
		{
			id: 'raperda-files',
			type: 'file',
			title: 'Naskah Akademik & Draf Pasal untuk Ditinjau Publik',
			files: [
				{
					id: 'file-ppid-019',
					code: 'PPID-2026-019',
					title: 'Naskah Akademik & Draf Pasal Raperda Perlindungan Lahan Pertanian',
					format: 'PDF',
					sizeLabel: '2,9 MB',
					updatedAt: '14 Des 2026',
					unit: 'Biro Hukum Setda Prov. Sulawesi Tengah',
					summary:
						'Naskah lengkap Bab I–IX mencakup penetapan peta lahan pangan berkelanjutan, insentif petani, dan sanksi alih fungsi ilegal.',
					downloadFilename: 'PPID-2026-019-Raperda-Lahan-Pertanian.txt',
					downloadContent:
						'DRAF RAPERDA PERLINDUNGAN LAHAN PERTANIAN & IRIGASI LEMBAH PALU-SIGI\nKode PPID: PPID-2026-019\nTerbuka untuk masukan tertulis publik melalui portal sultengprov.go.id/berita dan /ppid.\n'
				}
			]
		},
		{
			id: 'blok-acara-uji-publik',
			type: 'event',
			title: 'Jadwal Forum Uji Publik Terbuka',
			subtitle: 'Daftar hadir luring di Gedung Pogombo Palu atau ikuti sesi daring',
			layout: 'compact',
			eventIds: ['agenda-konsultasi-raperda']
		}
	],

	'pelatihan-vco-kelapa': [
		{
			id: 'vco-intro',
			type: 'text',
			lead: true,
			dropCap: true,
			paragraphs: [
				'Guna mendorong hilirisasi komoditas perkebunan rakyat Sulawesi Tengah, Dinas Koperasi & UKM melalui UPT Balai Pelatihan KUKM menyelenggarakan bimbingan teknis produksi Virgin Coconut Oil (VCO) higienis metode cold-pressed selama empat hari di Kabupaten Donggala.',
				'Sebanyak 80 pengrajin dan kelompok tani kelapa menerima pendampingan mulai dari seleksi buah kelapa tua, pengendalian kadar air, hingga pengemasan botol kaca berstandar SNI dan BPOM.'
			]
		},
		{
			id: 'vco-carousel',
			type: 'image-carousel',
			title: 'Galeri pelatihan & produk olahan hilirisasi',
			subtitle: 'Cuplikan dokumentasi komoditas dan kegiatan pelatihan vokasi KUKM',
			slides: [
				{
					id: 'vco-slide-1',
					src: ARTICLE_IMAGES.umkmCoffee,
					alt: 'Contoh standar kemasan dan kurasi mutu pangan olahan ekspor Sulawesi Tengah',
					title: 'Standar Kemasan & Label Nutrisi Ekspor',
					orientation: 'landscape',
					aspectRatio: '16/9',
					figureLabel: 'Slide 01 · Lanskap 16:9',
					caption: 'Sesi pembandingan kemasan ekspor dan pencantuman nomor izin edar PIRT/BPOM.',
					credit: 'UPT Balai Pelatihan KUKM'
				},
				{
					id: 'vco-slide-2',
					src: ARTICLE_IMAGES.portraitTenun,
					alt: 'Pengrajin lokal Donggala dalam program pembinaan ekonomi kreatif',
					title: 'Pembinaan Kelompok Perajin Kabupaten Donggala',
					orientation: 'portrait',
					aspectRatio: '3/4',
					figureLabel: 'Slide 02 · Potret 3:4',
					caption:
						'Sinergi pembinaan kelompok perajin dan pengolahan komoditas desa di pesisir Donggala.',
					credit: 'Diskop UKM Sulteng'
				}
			]
		},
		{
			id: 'vco-video',
			type: 'video',
			title: 'Video Panduan Singkat: Proses Cold-Pressed VCO Standar SNI',
			caption:
				'Materi visual pelatihan produksi minyak kelapa murni tanpa pemanasan berlebih untuk menjaga kandungan asam laurat alami.',
			sourceType: 'youtube',
			url: 'https://youtu.be/M7lc1UVf-VE',
			orientation: 'landscape',
			durationLabel: '03:12',
			credit: 'UPT Balai Pelatihan KUKM Sulteng',
			poster: ARTICLE_IMAGES.kegiatanFestival,
			posterAlt: 'Dokumentasi kegiatan pelatihan olahan komoditas unggulan Sulawesi Tengah',
			chapters: [
				{ timeLabel: '00:00', title: 'Seleksi Kelapa & Sanitasi Alat' },
				{ timeLabel: '01:10', title: 'Ekstraksi Dingin & Pemisahan Alami' },
				{ timeLabel: '02:20', title: 'Pengujian Kadar Air & Pembotolan' }
			]
		}
	]
};
