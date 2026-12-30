package main

import "gov-portal/api/internal/modules/events"

type eventSeed struct {
	slug               string
	title              string
	category           string
	attendanceMode     string
	featured           bool
	isoStart           string
	isoEnd             string
	locationName       string
	address            string
	regency            string
	onlineURL          string
	organizer          string
	contactUnit        string
	contactPhone       string
	feeLabel           string
	capacity           int32
	registeredCount    int32
	summary            string
	description        []string
	image              string
	imageAlt           string
	requirements       []string
	benefits           []string
	rundown            []events.RundownItem
	speakers           []events.Speaker
	tags               []string
	relatedArticleSlug string
}

func defaultEventSeeds() []eventSeed {
	return []eventSeed{
		{
			slug:            "agenda-digital-marketing",
			title:           "Workshop Pemasaran Digital & E-Katalog Lokal UMKM Sulawesi Tengah",
			category:        "Pelatihan & UMKM",
			attendanceMode:  events.AttendanceHybrid,
			featured:        true,
			isoStart:        "2027-01-04T08:30:00+08:00",
			isoEnd:          "2027-01-04T15:30:00+08:00",
			locationName:    "Gedung Balai Pelatihan KUKM Palu",
			address:         "Jl. Kartini No. 48, Lolu Selatan, Kota Palu & Zoom Resmi Diskop UKM",
			regency:         "Kota Palu",
			onlineURL:       "https://portal.sultengprov.go.id/live/agenda-digital-marketing",
			organizer:       "Dinas Koperasi & UKM Prov. Sulawesi Tengah",
			contactUnit:     "UPT Balai Pelatihan KUKM Sulteng",
			contactPhone:    "(0451) 481204",
			feeLabel:        "Gratis (Rp 0)",
			capacity:        120,
			registeredCount: 84,
			summary:         "Sesi praktik pendaftaran produk UMKM Sulawesi Tengah ke e-Katalog Pemerintah Daerah, fotografi produk standar ritel, dan verifikasi KUR elektronik berbasis NIB.",
			description: []string{
				"Workshop intensif satu hari ini dirancang khusus bagi pelaku UMKM, pengurus koperasi kelurahan, dan pengrajin lokal dari 13 kabupaten/kota agar dapat menembus belanja pengadaan pemerintah melalui e-Katalog Lokal.",
				"Peserta membawa langsung sampel produk dan perangkat telepon pintar atau laptop untuk mempraktikkan pembuatan akun penyedia LKPP, penyusunan deskripsi spesifikasi teknis, hingga pengunggahan foto katalog yang terstandar.",
				"Di sela sesi praktik, tim DPMPTSP dan perbankan penyalur turut membuka meja verifikasi cepat bagi peserta yang ingin memproses NIB OSS RBA atau rekomendasi KUR elektronik 3 hari kerja.",
			},
			image:    "/images/gov_news_umkm_summit_1798119300205.jpg",
			imageAlt: "Peserta workshop UMKM Sulawesi Tengah mengikuti pendampingan pemasaran digital dan e-Katalog Lokal di auditorium pelatihan",
			requirements: []string{
				"Memiliki KTP Elektronik berdomisili di Provinsi Sulawesi Tengah",
				"Memiliki usaha berjalan minimal 3 bulan (diutamakan sudah memiliki NIB, atau akan dibantu pembuatan di lokasi)",
				"Membawa 1–2 contoh produk jadi dan perangkat ponsel/laptop untuk praktik katalog",
			},
			benefits: []string{
				"Pendampingan langsung penerbitan akun e-Katalog Lokal & kurasi foto produk",
				"Sertifikat pelatihan resmi Dinas Koperasi & UKM Provinsi Sulawesi Tengah",
				"Modul cetak & digital panduan harga pengadaan barang/jasa pemerintah",
				"Akses jalur cepat rekomendasi KUR elektronik 3 hari kerja",
			},
			rundown: []events.RundownItem{
				{Time: "08:30 – 09:00 WITA", Title: "Registrasi Ulang & Pemeriksaan Kelengkapan NIB", Note: strPtr("Meja verifikasi OSS RBA terbuka di lobi utama")},
				{Time: "09:00 – 10:15 WITA", Title: "Kebijakan Belanja Produk Dalam Negeri & Peluang e-Katalog Lokal 2027", Speaker: strPtr("Kepala Dinas Koperasi & UKM Prov. Sulteng")},
				{Time: "10:30 – 12:00 WITA", Title: "Praktik Pendaftaran Penyedia & Penayangan Produk di e-Katalog", Speaker: strPtr("Tim Biro Pengadaan Barang & Jasa (LPSE Sulteng)")},
				{Time: "13:00 – 14:30 WITA", Title: "Klinik Foto Produk, Label Halal Self-Declare & Narasi Pemasaran Digital", Speaker: strPtr("Kurator Kemasan UPT Balai Pelatihan KUKM")},
				{Time: "14:30 – 15:30 WITA", Title: "Meja Konsultasi KUR Elektronik & Penyerahan Sertifikat", Speaker: strPtr("Perbankan Penyalur KUR & Tim Diskop UKM")},
			},
			speakers: []events.Speaker{
				{Name: "Sisliandy Ponulele, S.STP., M.Si.", Role: "Kepala Dinas Koperasi & UKM", Institution: "Pemerintah Provinsi Sulawesi Tengah"},
				{Name: "Rahmat Hidayat, S.Kom.", Role: "Koordinator Katalog Elektronik Lokal", Institution: "Biro Pengadaan Barang & Jasa Setda Sulteng"},
				{Name: "Nadia Kusuma Putri", Role: "Kurator Desain Kemasan & Pemasaran Digital", Institution: "UPT Balai Pelatihan KUKM Palu"},
			},
			tags:               []string{"UMKM", "e-Katalog", "Pelatihan Gratis", "KUR", "NIB"},
			relatedArticleSlug: "rakor-koperasi-desa-2026",
		},
		{
			slug:            "agenda-konsultasi-raperda",
			title:           "Forum Uji Publik Raperda Irigasi Lembah Palu–Sigi & Trans Palu 2027",
			category:        "Forum & Uji Publik",
			attendanceMode:  events.AttendanceHybrid,
			featured:        false,
			isoStart:        "2027-01-09T09:00:00+08:00",
			isoEnd:          "2027-01-09T13:00:00+08:00",
			locationName:    "Gedung Pogombo Kantor Gubernur Palu",
			address:         "Jl. Dr. Sam Ratulangi No. 101, Besusu Barat, Kota Palu & Siaran Daring",
			regency:         "Kota Palu & Sigi",
			onlineURL:       "https://portal.sultengprov.go.id/live/agenda-konsultasi-raperda",
			organizer:       "Biro Hukum, Dishub & Bappeda Prov. Sulawesi Tengah",
			contactUnit:     "Biro Hukum Setda Prov. Sulawesi Tengah",
			contactPhone:    "(0451) 421111 ext. 214",
			feeLabel:        "Gratis · Terbuka Umum",
			capacity:        200,
			registeredCount: 118,
			summary:         "Pemaparan naskah akademik serta penyerapan aspirasi tertulis petani, penumpang Bus Trans Palu, akademisi, dan pelaku usaha sebelum pembahasan DPRD Provinsi.",
			description: []string{
				"Sebagai wujud amanat partisipasi bermakna dalam UU No. 13 Tahun 2022, Pemerintah Provinsi Sulawesi Tengah mengundang warga, gabungan kelompok tani (Gapoktan), komunitas transportasi publik, dan akademisi untuk meninjau pasal demi pasal dua Raperda prioritas.",
				"Forum ini membedah perlindungan lahan pertanian pangan berkelanjutan di kawasan irigasi Gumbasa–Lembah Palu serta standar subsidi tarif dan rute koridor Bus Trans Palu tahun anggaran 2027.",
				"Seluruh masukan lisan dan tertulis akan dicatat dalam berita acara terbuka dan dipublikasikan kembali pada laman Konsultasi Kebijakan dan Arsip PPID.",
			},
			image:    "/images/gov_hero_civic_hall_1798119298388.jpg",
			imageAlt: "Kompleks Kantor Gubernur dan Gedung Pogombo Provinsi Sulawesi Tengah tempat berlangsungnya Forum Uji Publik Raperda",
			requirements: []string{
				"Terbuka bagi seluruh warga Sulawesi Tengah, akademisi, petani, dan perwakilan organisasi masyarakat",
				"Peserta disarankan mengunduh draf naskah akademik PPID-2026-019 sebelum forum berlangsung",
				"Masukan pasal tertulis dapat diserahkan di meja sekretariat atau dikirim lewat formulir pendaftaran",
			},
			benefits: []string{
				"Salinan naskah akademik & ringkasan pasal dalam format cetak dan PDF terbuka",
				"Hak pencatatan resmi tanggapan dalam matriks evaluasi Biro Hukum Provinsi",
				"Akses dialog langsung bersama tim penyusun Raperda dan dinas teknis",
			},
			rundown: []events.RundownItem{
				{Time: "09:00 – 09:30 WITA", Title: "Pembukaan & Penyerahan Ringkasan Naskah Akademik", Speaker: strPtr("Sekretaris Daerah Provinsi Sulawesi Tengah")},
				{Time: "09:30 – 10:45 WITA", Title: "Paparan Pasal Raperda Perlindungan Lahan Pertanian & Irigasi Gumbasa", Speaker: strPtr("Kepala Biro Hukum & Dinas Tanaman Pangan dan Hortikultura")},
				{Time: "10:45 – 11:45 WITA", Title: "Paparan Standar Layanan & Subsidi Koridor Bus Trans Palu 2027", Speaker: strPtr("Kepala Dinas Perhubungan Prov. Sulawesi Tengah")},
				{Time: "11:45 – 13:00 WITA", Title: "Sesi Tanggapan Warga, Petani & Penetapan Berita Acara Uji Publik", Note: strPtr("Penyerapan aspirasi peserta luring dan kolom pertanyaan daring")},
			},
			speakers: []events.Speaker{
				{Name: "Dr. Fahrudin, S.H., M.H.", Role: "Kepala Biro Hukum Setda", Institution: "Pemerintah Provinsi Sulawesi Tengah"},
				{Name: "Ir. Nelson Metubun, SP.", Role: "Kepala Dinas Tanaman Pangan & Hortikultura", Institution: "Pemerintah Provinsi Sulawesi Tengah"},
				{Name: "Sumarno, S.E., M.Si.", Role: "Kepala Dinas Perhubungan", Institution: "Pemerintah Provinsi Sulawesi Tengah"},
			},
			tags:               []string{"Raperda", "Uji Publik", "Irigasi Gumbasa", "Trans Palu", "JDIH"},
			relatedArticleSlug: "konsultasi-raperda-pemasaran",
		},
		{
			slug:            "agenda-oss-jemput-bola",
			title:           "Klinik Perizinan OSS RBA, e-Samsat & Sertifikasi Halal Jemput Bola",
			category:        "Layanan Jemput Bola",
			attendanceMode:  events.AttendanceInPerson,
			featured:        false,
			isoStart:        "2027-01-14T08:00:00+08:00",
			isoEnd:          "2027-01-15T15:00:00+08:00",
			locationName:    "MPP Kota Palu, Alun-alun Luwuk & Taman Kota Poso",
			address:         "3 Titik Serentak: Jl. Balai Kota Palu · Luwuk (Banggai) · Poso Kota",
			regency:         "Palu, Banggai & Poso",
			organizer:       "DPMPTSP & Bapenda Prov. Sulawesi Tengah",
			contactUnit:     "Helpdesk Klinik Perizinan DPMPTSP",
			contactPhone:    "(0451) 424490",
			feeLabel:        "Gratis (Rp 0 · Tanpa Calo)",
			capacity:        250,
			registeredCount: 162,
			summary:         "Layanan terpadu jemput bola untuk penerbitan NIB OSS RBA di hari yang sama, pengajuan sertifikat halal self-declare, serta gerai pengesahan pajak kendaraan e-Samsat.",
			description: []string{
				"Tim terpadu DPMPTSP, Bapenda, dan Pendamping Proses Produk Halal (PPH) membuka gerai layanan serentak di tiga kota strategis untuk memudahkan pelaku usaha mikro dan pemilik kendaraan mengurus dokumen tanpa antre panjang.",
				"Warga cukup membawa KTP-el, NPWP (bila ada), serta foto produk usaha untuk dibantu langsung hingga sertifikat NIB elektronik tercetak di tempat.",
				"Tersedia pula gerai Mobil Samsat Keliling dan konsultasi penyesuaian tata ruang usaha bagi investor skala menengah.",
			},
			image:    "/images/gov_kegiatan_mpp_service_1798120355992.jpg",
			imageAlt: "Loket pelayanan publik dan klinik perizinan OSS RBA di Mal Pelayanan Publik Provinsi Sulawesi Tengah",
			requirements: []string{
				"KTP Elektronik asli & nomor HP/WhatsApp aktif untuk menerima dokumen elektronik",
				"Alamat lokasi usaha dan informasi bidang kegiatan usaha (KBLI dibantu petugas)",
				"STNK asli & KTP pemilik (khusus layanan pengesahan pajak kendaraan di Mobil Samsat)",
			},
			benefits: []string{
				"Penerbitan NIB OSS RBA risiko rendah langsung selesai di hari yang sama",
				"Pendaftaran sertifikasi Halal self-declare bebas biaya untuk UMKM pangan",
				"Konsultasi tata ruang, PIRT, dan pengesahan STNK tahunan dalam satu lokasi",
			},
			rundown: []events.RundownItem{
				{Time: "08:00 – 08:30 WITA", Title: "Pembukaan Loket & Pengambilan Nomor Antrean Prioritas Lansia/Disabilitas"},
				{Time: "08:30 – 12:00 WITA", Title: "Layanan Sesi Pagi: Penerbitan NIB OSS RBA, Halal Self-Declare & Samsat Keliling", Speaker: strPtr("Tim DPMPTSP, Bapenda & Pendamping PPH")},
				{Time: "13:00 – 15:00 WITA", Title: "Layanan Sesi Siang: Klinik LKPM, Kurasi PIRT & Pencetakan Sertifikat NIB", Speaker: strPtr("Petugas Layanan Terpadu MPP")},
			},
			speakers: []events.Speaker{
				{Name: "Moh. Rifani, S.Sos., M.Si.", Role: "Kepala DPMPTSP", Institution: "Pemerintah Provinsi Sulawesi Tengah"},
				{Name: "Tim Pendamping Proses Produk Halal (PPH)", Role: "Fasilitator Sertifikasi Halal", Institution: "Satgas Halal Sulawesi Tengah"},
			},
			tags:               []string{"OSS RBA", "NIB", "Halal", "Samsat Keliling", "MPP"},
			relatedArticleSlug: "koridor-pesisir-tw3",
		},
		{
			slug:            "agenda-temu-bisnis",
			title:           "Temu Mitra Bisnis, Perbankan KUR & Pameran Wastra Sutra Donggala",
			category:        "Festival & Budaya",
			attendanceMode:  events.AttendanceInPerson,
			featured:        false,
			isoStart:        "2027-01-22T09:00:00+08:00",
			isoEnd:          "2027-01-24T21:00:00+08:00",
			locationName:    "Plaza Kantor Gubernur Sulawesi Tengah, Palu",
			address:         "Jl. Dr. Sam Ratulangi No. 101, Kota Palu",
			regency:         "Kota Palu",
			organizer:       "Pemprov Sulawesi Tengah & Bank Indonesia Perwakilan Sulteng",
			contactUnit:     "Sekretariat Pameran Ekonomi Kreatif Sulteng",
			contactPhone:    "(0451) 421111",
			feeLabel:        "Gratis Masuk Pengunjung",
			capacity:        300,
			registeredCount: 256,
			summary:         "Pertemuan bisnis (business matching) antara penenun sutra Donggala, koperasi kopi Napu, dan petani kakao Poso dengan eksportir, peritel nasional, dan perbankan.",
			description: []string{
				"Ajang tahunan tiga hari ini memadukan pameran budaya wastra khas Sulawesi Tengah dengan sesi temu mitra bisnis terkurasi yang menghubungkan langsung produsen daerah ke rantai pasok nasional.",
				"Pengunjung dapat menyaksikan langsung demonstrasi alat tenun bukan mesin (ATBM) motif Bomba dari pengrajin Donggala, sesi seduh kopi single-origin Dataran Napu, serta pertunjukan musik tradisional Kaili dan Poso pada sore hari.",
				"Seluruh transaksi stan mendukung pembayaran QRIS dan dilengkapi meja konsultasi pembiayaan usaha rakyat.",
			},
			image:    "/images/gov_kegiatan_cultural_festival_1798120357674.jpg",
			imageAlt: "Suasana pameran wastra sutra Donggala, komoditas unggulan, dan pentas budaya Sulawesi Tengah di Palu",
			requirements: []string{
				"Terbuka untuk masyarakat umum tanpa tiket masuk (Gratis Rp 0)",
				"Pendaftaran daring ditujukan bagi peserta sesi Business Matching, pembeli grosir, dan sesi lokakarya tenun",
			},
			benefits: []string{
				"Akses ruang temu bisnis terjadwal bersama buyer ritel nasional & eksportir",
				"Demonstrasi tenun ATBM Donggala, cupping kopi Napu & pameran kakao fermentasi",
				"Katalog digital 85 UMKM terverifikasi NIB dari 13 kabupaten/kota",
			},
			rundown: []events.RundownItem{
				{Time: "09:00 – 10:30 WITA", Title: "Pembukaan Resmi & Parade Wastra Sutra Donggala Motif Bomba", Speaker: strPtr("Gubernur Sulawesi Tengah & Kepala Perwakilan BI Sulteng")},
				{Time: "10:30 – 15:00 WITA", Title: "Sesi Business Matching Komoditas Kakao, Kopi Napu, VCO & Rumput Laut", Note: strPtr("Meja negosiasi terjadwal untuk koperasi dan buyer nasional")},
				{Time: "16:00 – 21:00 WITA", Title: "Pameran Terbuka UMKM, Cupping Kopi Napu & Pentas Seni Tradisional"},
			},
			speakers: []events.Speaker{
				{Name: "Dr. H. Anwar Hafid, M.Si.", Role: "Gubernur Provinsi Sulawesi Tengah", Institution: "Pemerintah Provinsi Sulawesi Tengah"},
				{Name: "Rony Hartawan", Role: "Kepala Perwakilan Bank Indonesia", Institution: "Bank Indonesia Provinsi Sulawesi Tengah"},
			},
			tags:               []string{"Wastra Donggala", "Festival", "Kopi Napu", "Business Matching", "Budaya"},
			relatedArticleSlug: "rakor-koperasi-desa-2026",
		},
		{
			slug:            "agenda-jobfair-vokasi-blk",
			title:           "Bursa Kerja Daerah (Job Fair) & Pendaftaran Pelatihan Sertifikasi BNSP",
			category:        "Pelatihan & UMKM",
			attendanceMode:  events.AttendanceInPerson,
			featured:        false,
			isoStart:        "2027-01-28T08:30:00+08:00",
			isoEnd:          "2027-01-29T16:00:00+08:00",
			locationName:    "UPT Balai Latihan Kerja (BLK) Palu",
			address:         "Jl. Soekarno-Hatta KM 5, Talise, Kota Palu",
			regency:         "Kota Palu",
			organizer:       "Dinas Tenaga Kerja & Transmigrasi Prov. Sulawesi Tengah",
			contactUnit:     "UPT BLK Palu & Bidang Penempatan Kerja",
			contactPhone:    "(0451) 452810",
			feeLabel:        "Gratis (Rp 0)",
			capacity:        600,
			registeredCount: 342,
			summary:         "Wawancara kerja langsung dengan 42 perusahaan di Sulawesi Tengah, layanan penerbitan Kartu Pencari Kerja (AK-1) di tempat, dan seleksi pelatihan vokasi gratis bersertifikat BNSP.",
			description: []string{
				"Dinas Tenaga Kerja dan Transmigrasi Provinsi Sulawesi Tengah menghadirkan 42 perusahaan terverifikasi dari sektor industri pengolahan, perhotelan, konstruksi, perbankan, hingga agribisnis.",
				"Pencari kerja juga dapat langsung mendaftar gelombang pertama pelatihan vokasi gratis di UPT BLK Palu untuk kejuruan teknik listrik, las industri, tata boga, pengolahan hasil pertanian, serta desain grafis.",
			},
			image:    "/images/gov_kegiatan_field_inspection_1798120353311.jpg",
			imageAlt: "Kegiatan pelatihan vokasi teknis dan pembinaan tenaga kerja terampil Provinsi Sulawesi Tengah",
			requirements: []string{
				"Membawa KTP-el, salinan ijazah terakhir, dan daftar riwayat hidup (CV) terbaru",
				"Pendaftaran daring menghasilkan kode antrean cepat tanpa perlu antre registrasi manual",
			},
			benefits: []string{
				"Wawancara langsung (walk-in interview) bersama HRD 42 perusahaan resmi",
				"Pembuatan Kartu Kuning (AK-1) selesai di hari yang sama tanpa biaya",
				"Pendaftaran pelatihan vokasi 18–30 hari termasuk uji kompetensi BNSP gratis",
			},
			rundown: []events.RundownItem{
				{Time: "08:30 – 09:30 WITA", Title: "Pembukaan Bursa Kerja & Layanan Cetak Kartu AK-1 Cepat"},
				{Time: "09:30 – 12:00 WITA", Title: "Sesi Walk-In Interview & Pendaftaran Gelombang I Pelatihan BLK"},
				{Time: "13:00 – 16:00 WITA", Title: "Klinik Penulisan CV, Simulasi Wawancara & Konsultasi Ketenagakerjaan", Speaker: strPtr("Instruktur UPT BLK Palu & Pengawas Ketenagakerjaan")},
			},
			speakers: []events.Speaker{
				{Name: "Drs. Arnold Firdaus, M.TP.", Role: "Kepala Dinas Tenaga Kerja & Transmigrasi", Institution: "Pemerintah Provinsi Sulawesi Tengah"},
			},
			tags: []string{"Job Fair", "Lowongan Kerja", "BLK Palu", "BNSP", "Vokasi"},
		},
		{
			slug:            "agenda-rakor-spmb-beasiswa",
			title:           "Sosialisasi Daring SPMB SMA/SMK/SLB Negeri & Beasiswa BERANI Cerdas 2027",
			category:        "Rapat & Koordinasi",
			attendanceMode:  events.AttendanceOnline,
			featured:        false,
			isoStart:        "2027-02-03T10:00:00+08:00",
			isoEnd:          "2027-02-03T12:30:00+08:00",
			locationName:    "Ruang Webinar Disdik Sulteng & YouTube Resmi Pemprov",
			address:         "Siaran Langsung Daring dari Dinas Pendidikan Prov. Sulteng, Kota Palu",
			regency:         "13 Kabupaten/Kota (Daring)",
			onlineURL:       "https://portal.sultengprov.go.id/live/agenda-rakor-spmb-beasiswa",
			organizer:       "Dinas Pendidikan Prov. Sulawesi Tengah",
			contactUnit:     "Posko Informasi SPMB & Beasiswa BERANI Cerdas",
			contactPhone:    "(0451) 421290",
			feeLabel:        "Gratis (Rp 0)",
			capacity:        1000,
			registeredCount: 410,
			summary:         "Penjelasan menyeluruh petunjuk teknis 4 jalur SPMB SMA/SMK/SLB Negeri (Domisili, Afirmasi, Prestasi, Mutasi) serta mekanisme pendaftaran Beasiswa BERANI Cerdas mahasiswa.",
			description: []string{
				"Dinas Pendidikan Provinsi Sulawesi Tengah memandu langsung calon siswa, orang tua, kepala sekolah, dan mahasiswa daerah mengenai alur verifikasi berkas Kartu Keluarga, titik koordinat domisili, serta jadwal seleksi tanpa pungutan biaya.",
				"Tersedia sesi tanya jawab interaktif secara langsung mengenai kendala umum pendaftaran daring serta daftar posko bantuan tatap muka di seluruh 13 kabupaten/kota.",
			},
			image:    "/images/gov_news_infrastructure_1798119300945.jpg",
			imageAlt: "Konektivitas pendidikan digital menjangkau 13 kabupaten dan kota di Provinsi Sulawesi Tengah",
			requirements: []string{
				"Terbuka untuk calon peserta didik, orang tua/wali, guru BK, dan mahasiswa asal Sulawesi Tengah",
				"Siapkan pertanyaan spesifik terkait jalur domisili, afirmasi KIP/DTKS, atau persyaratan IPK beasiswa",
			},
			benefits: []string{
				"Panduan resmi Buku Saku SPMB & Beasiswa BERANI Cerdas 2027 (PDF)",
				"Simulasi langsung pengecekan koordinat zonasi/domisili dan unggah berkas",
				"Daftar lengkap kontak Posko Pengaduan 1×24 jam bebas pungli",
			},
			rundown: []events.RundownItem{
				{Time: "10:00 – 10:45 WITA", Title: "Paparan Juknis 4 Jalur SPMB SMA/SMK/SLB Negeri Tahun 2027", Speaker: strPtr("Tim Teknis SPMB Dinas Pendidikan Sulteng")},
				{Time: "10:45 – 11:30 WITA", Title: "Syarat, Nominal & Linimasa Verifikasi Beasiswa BERANI Cerdas", Speaker: strPtr("Bidang Pendidikan Tinggi & Beasiswa Daerah")},
				{Time: "11:30 – 12:30 WITA", Title: "Tanya Jawab Interaktif Orang Tua, Siswa & Mahasiswa 13 Kab/Kota"},
			},
			speakers: []events.Speaker{
				{Name: "Yudiawati V. Windarrusliana, SKM., M.Kes.", Role: "Kepala Dinas Pendidikan", Institution: "Pemerintah Provinsi Sulawesi Tengah"},
			},
			tags:               []string{"SPMB", "PPDB", "Beasiswa BERANI Cerdas", "Pendidikan", "Webinar"},
			relatedArticleSlug: "inkubasi-pabeta-2026",
		},
	}
}
