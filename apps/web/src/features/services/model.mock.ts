import type { CitizenPersona, LifeEventStage, PublicServiceItem, ServiceCategory } from './model';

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

export const SERVICE_CHARTER_STATEMENT = {
	title: 'Maklumat Pelayanan Publik Provinsi Sulawesi Tengah',
	legalBasis: 'UU No. 25 Tahun 2009 Pasal 21 & PermenPAN-RB No. 15 Tahun 2014',
	pledge:
		'Dengan ini seluruh 49 perangkat daerah Provinsi Sulawesi Tengah menyatakan sanggup menyelenggarakan pelayanan sesuai standar persyaratan, prosedur, waktu, dan biaya (Rp 0 untuk layanan gratis) yang ditetapkan. Apabila tidak menepati janji ini, kami siap menerima sanksi dan memberikan kompensasi layanan sesuai peraturan perundang-undangan.',
	browseWithoutLoginNote:
		'Prinsip Minimisasi Data (UU PDP No. 27/2022): Warga dapat membaca seluruh syarat, langkah prosedur, tarif resmi, dan dokumen publik sultengprov.go.id tanpa wajib membuat akun.'
} as const;
