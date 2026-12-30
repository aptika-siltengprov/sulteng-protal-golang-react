-- +goose Up
CREATE TABLE IF NOT EXISTS portal_navigation (
    id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    variant TEXT NOT NULL DEFAULT 'priority-rail' CHECK (variant IN ('priority-rail', 'editorial-index')),
    cta JSONB NOT NULL,
    menus JSONB NOT NULL DEFAULT '[]'::jsonb,
    version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_by UUID REFERENCES staff_members(id) ON DELETE SET NULL
);

INSERT INTO portal_navigation (
    id,
    variant,
    cta,
    menus,
    version
) VALUES (
    1,
    'priority-rail',
    '{"label": "Lapor & PPID", "href": "/ppid#permohonan", "visible": true}'::jsonb,
    $$[
        {
            "id": "menu-profil",
            "label": "Profil & Daerah",
            "href": "/profil",
            "type": "mega",
            "visible": true,
            "description": "Struktur kepemimpinan, 13 Kab/Kota, dan direktori 49 OPD Sulawesi Tengah.",
            "columns": [
                {
                    "id": "col-profil-gov",
                    "title": "Pemerintahan Provinsi",
                    "items": [
                        {
                            "id": "sub-visi",
                            "label": "Visi, Misi & RPJMD",
                            "description": "Arah pembangunan jangka menengah Sulawesi Tengah 2025–2029.",
                            "href": "/profil"
                        },
                        {
                            "id": "sub-pimpinan",
                            "label": "Gubernur & Wakil Gubernur",
                            "description": "Profil kepala daerah, LHKPN terbuka, dan agenda kerja.",
                            "href": "/profil",
                            "children": [
                                { "id": "nest-gub", "label": "Profil Gubernur", "href": "/profil" },
                                { "id": "nest-wagub", "label": "Profil Wakil Gubernur", "href": "/profil" },
                                { "id": "nest-sekda", "label": "Sekretariat Daerah", "href": "/profil" }
                            ]
                        },
                        {
                            "id": "sub-opd",
                            "label": "Direktori 49 OPD & Biro",
                            "description": "Alamat kantor, kontak resmi, dan tugas pokok perangkat daerah.",
                            "href": "/profil"
                        }
                    ]
                },
                {
                    "id": "col-profil-wilayah",
                    "title": "Wilayah & Geografi",
                    "items": [
                        {
                            "id": "sub-kabkota",
                            "label": "13 Kabupaten & Kota",
                            "description": "Palu, Donggala, Sigi, Parigi Moutong, Poso, hingga Morowali.",
                            "href": "/profil",
                            "children": [
                                { "id": "nest-palu", "label": "Kota Palu & Sigi", "href": "/profil" },
                                { "id": "nest-morowali", "label": "Morowali & Morowali Utara", "href": "/profil" },
                                { "id": "nest-banggai", "label": "Banggai Raya & Kepulauan", "href": "/profil" }
                            ]
                        },
                        {
                            "id": "sub-lambang",
                            "label": "Sejarah & Lambang Daerah",
                            "description": "Makna simbol Provinsi Sulawesi Tengah dan identitas resmi.",
                            "href": "/profil"
                        },
                        {
                            "id": "sub-prestasi",
                            "label": "Capaian & Penghargaan",
                            "description": "Opini WTP BPK, evaluasi SPBE, dan keterbukaan informasi.",
                            "href": "/profil"
                        }
                    ]
                }
            ],
            "spotlight": {
                "kicker": "Direktori Terpadu",
                "title": "Temukan 49 Perangkat Daerah & 13 Pemda",
                "description": "Akses kontak resmi, jam layanan loket, serta pembagian kewenangan provinsi dan kabupaten/kota tanpa salah alamat.",
                "ctaLabel": "Buka Profil Daerah",
                "href": "/profil"
            }
        },
        {
            "id": "menu-layanan",
            "label": "Layanan Publik",
            "href": "/layanan",
            "type": "mega",
            "visible": true,
            "description": "Layanan berbasis siklus hidup warga dengan standar waktu, biaya, dan syarat jelas.",
            "columns": [
                {
                    "id": "col-layanan-warga",
                    "title": "Kebutuhan Dasar Warga",
                    "items": [
                        {
                            "id": "sub-pajak",
                            "label": "Pajak & Samsat Digital",
                            "description": "Cek PKB, pengesahan STNK tahunan, dan pemutihan denda.",
                            "href": "/layanan",
                            "children": [
                                { "id": "nest-pkb", "label": "Info Pajak Kendaraan (PKB)", "href": "/layanan" },
                                { "id": "nest-samsat", "label": "Jadwal Samsat Keliling", "href": "/layanan" }
                            ]
                        },
                        {
                            "id": "sub-pendidikan",
                            "label": "Pendidikan & Beasiswa",
                            "description": "PPDB SMA/SMK Negeri dan Beasiswa Berani Cerdas.",
                            "href": "/layanan"
                        },
                        {
                            "id": "sub-kesehatan",
                            "label": "Kesehatan & Rujukan RSUD",
                            "description": "Antrean RSUD Undata, UHC BPJS, dan bantuan sosial.",
                            "href": "/layanan"
                        }
                    ]
                },
                {
                    "id": "col-layanan-usaha",
                    "title": "Usaha, Kerja & Investasi",
                    "items": [
                        {
                            "id": "sub-oss",
                            "label": "Perizinan OSS & NIB",
                            "description": "Pendampingan izin usaha, sertifikasi halal, dan DPMPTSP.",
                            "href": "/layanan"
                        },
                        {
                            "id": "sub-kerja",
                            "label": "Lowongan & Pelatihan BLK",
                            "description": "Kartu kuning AK-1, bursa kerja, dan sertifikasi vokasi gratis.",
                            "href": "/layanan"
                        },
                        {
                            "id": "sub-transport",
                            "label": "Transportasi & Identitas",
                            "description": "Trayek angkutan antar kabupaten dan rujukan adminduk.",
                            "href": "/layanan"
                        }
                    ]
                },
                {
                    "id": "col-layanan-aduan",
                    "title": "Perlindungan & Darurat",
                    "items": [
                        {
                            "id": "sub-sp4n",
                            "label": "Pengaduan SP4N-LAPOR!",
                            "description": "Kanal No Wrong Door untuk kendala layanan dan pungli.",
                            "href": "/ppid#permohonan"
                        },
                        {
                            "id": "sub-kebencanaan",
                            "label": "Siaga Bencana & 112",
                            "description": "Panduan evakuasi BPBD, peta rawan, dan hotline 24 jam.",
                            "href": "/ppid"
                        }
                    ]
                }
            ],
            "spotlight": {
                "kicker": "UU No. 25/2009",
                "title": "6 Standar Wajib Tanpa Login",
                "description": "Setiap layanan memuat syarat, prosedur, jangka waktu (SLA), tarif resmi, dan saluran aduan secara terbuka.",
                "ctaLabel": "Jelajahi Semua Layanan",
                "href": "/layanan"
            }
        },
        {
            "id": "menu-transparansi",
            "label": "Transparansi",
            "href": "/transparansi",
            "type": "mega",
            "visible": true,
            "description": "APBD terbuka, regulasi JDIH, tender LPSE, dan dataset CSV Satu Data.",
            "columns": [
                {
                    "id": "col-trans-anggaran",
                    "title": "Keuangan & Anggaran",
                    "items": [
                        {
                            "id": "sub-apbd",
                            "label": "Realisasi APBD 2026",
                            "description": "Rincian alokasi dan serapan anggaran per sektor prioritas.",
                            "href": "/transparansi"
                        },
                        {
                            "id": "sub-lkpd",
                            "label": "Laporan Keuangan (LKPD WTP)",
                            "description": "Dokumen audit BPK RI yang dapat diunduh publik.",
                            "href": "/transparansi"
                        },
                        {
                            "id": "sub-lpse",
                            "label": "Pengadaan & Tender LPSE",
                            "description": "SIRUP, paket lelang aktif, dan realisasi kontrak daerah.",
                            "href": "/transparansi#lpse"
                        }
                    ]
                },
                {
                    "id": "col-trans-hukum",
                    "title": "Hukum, Data & Ekonomi",
                    "items": [
                        {
                            "id": "sub-jdih",
                            "label": "JDIH Produk Hukum Daerah",
                            "description": "Pencarian Perda, Pergub, dan naskah akademik terbaru.",
                            "href": "/transparansi",
                            "children": [
                                { "id": "nest-perda", "label": "Peraturan Daerah (Perda)", "href": "/transparansi" },
                                { "id": "nest-pergub", "label": "Peraturan Gubernur (Pergub)", "href": "/transparansi" }
                            ]
                        },
                        {
                            "id": "sub-satudata",
                            "label": "Satu Data Sulteng (CSV)",
                            "description": "Dataset statistik terbuka siap olah lintas instansi.",
                            "href": "/transparansi#satu-data"
                        },
                        {
                            "id": "sub-umkm",
                            "label": "Katalog UMKM Terverifikasi",
                            "description": "Produk wastra, kuliner, dan komoditas unggulan ber-NIB.",
                            "href": "/transparansi"
                        }
                    ]
                }
            ],
            "spotlight": {
                "kicker": "Data Terbuka",
                "title": "Periksa APBD & Unduh Dataset CSV",
                "description": "Transparansi fiskal dan katalog produk hukum tersedia gratis dalam format ramah mesin tanpa registrasi.",
                "ctaLabel": "Buka Portal Transparansi",
                "href": "/transparansi"
            }
        },
        {
            "id": "menu-berita",
            "label": "Berita & Agenda",
            "href": "/berita",
            "type": "dropdown",
            "visible": true,
            "description": "Siaran pers resmi, jadwal kegiatan daerah, dan konsultasi Raperda.",
            "items": [
                {
                    "id": "sub-siaran-pers",
                    "label": "Siaran Pers & Berita Resmi",
                    "description": "Kabar terkini kebijakan dan kegiatan perangkat daerah.",
                    "href": "/berita"
                },
                {
                    "id": "sub-agenda",
                    "label": "Agenda & Acara Daerah",
                    "description": "Kalender pelatihan UMKM, uji publik Raperda, klinik OSS & pameran budaya.",
                    "href": "/acara",
                    "children": [
                        { "id": "nest-acara-semua", "label": "Semua Kalender Acara (/acara)", "href": "/acara" },
                        { "id": "nest-acara-umkm", "label": "Workshop e-Katalog & UMKM", "href": "/acara/agenda-digital-marketing" },
                        { "id": "nest-acara-raperda", "label": "Forum Uji Publik Raperda", "href": "/acara/agenda-konsultasi-raperda" }
                    ]
                },
                {
                    "id": "sub-konsultasi",
                    "label": "Uji Publik & Konsultasi Raperda",
                    "description": "Kirim masukan warga terhadap rancangan peraturan daerah.",
                    "href": "/berita",
                    "children": [
                        { "id": "nest-raperda-aktif", "label": "Raperda Terbuka Saat Ini", "href": "/berita" },
                        { "id": "nest-rekap-masukan", "label": "Rekap Tanggapan Publik", "href": "/berita" }
                    ]
                }
            ]
        },
        {
            "id": "menu-media",
            "label": "Media & Galeri",
            "href": "/media",
            "type": "dropdown",
            "visible": true,
            "description": "Dokumentasi video kegiatan, arsip foto resmi, dan infografis.",
            "items": [
                {
                    "id": "sub-video",
                    "label": "Video Dokumentasi & Liputan",
                    "description": "Rekaman kunjungan kerja, forum daerah, dan sosialisasi.",
                    "href": "/media"
                },
                {
                    "id": "sub-foto",
                    "label": "Galeri Foto Resmi",
                    "description": "Arsip fotografi resolusi tinggi dengan keterangan pers.",
                    "href": "/media"
                },
                {
                    "id": "sub-rilis-kit",
                    "label": "Materi Publikasi & Identitas",
                    "description": "Panduan logo resmi daerah dan bahan informasi warga.",
                    "href": "/media"
                }
            ]
        },
        {
            "id": "menu-ppid",
            "label": "PPID & Aduan",
            "href": "/ppid",
            "type": "dropdown",
            "visible": true,
            "description": "Permohonan informasi publik, keberatan, dan pelacakan tiket.",
            "items": [
                {
                    "id": "sub-daftar-info",
                    "label": "Daftar Informasi Publik (DIP)",
                    "description": "Informasi berkala, serta-merta, dan tersedia setiap saat.",
                    "href": "/ppid"
                },
                {
                    "id": "sub-form-ppid",
                    "label": "Ajukan Permohonan Informasi",
                    "description": "Tanggapan tertulis maksimal 10 hari kerja sesuai UU KIP.",
                    "href": "/ppid#permohonan"
                },
                {
                    "id": "sub-lacak-tiket",
                    "label": "Lacak Status Tiket Warga",
                    "description": "Pantau disposisi SP4N dan permohonan PPID secara langsung.",
                    "href": "/ppid"
                }
            ]
        },
        {
            "id": "menu-blok",
            "label": "Halaman & Blok",
            "href": "/halaman",
            "type": "dropdown",
            "visible": true,
            "description": "Sistem blok modular untuk membangun halaman informatif dinamis dan katalog lengkap 22 blok.",
            "items": [
                {
                    "id": "sub-halaman-dinamis",
                    "label": "Halaman Dinamis (Acak & Susun)",
                    "description": "Campur dan acak blok modular menjadi halaman informasi penuh secara instan.",
                    "href": "/halaman"
                },
                {
                    "id": "sub-semua-blok",
                    "label": "Katalog Semua Blok (22 Modul)",
                    "description": "Halaman khusus menampilkan seluruh 22 blok desain halaman dalam tampilan langsung.",
                    "href": "/blok"
                }
            ]
        },
        {
            "id": "menu-beranda",
            "label": "Beranda",
            "href": "/",
            "type": "link",
            "visible": true,
            "description": "Halaman utama portal Provinsi Sulawesi Tengah."
        }
    ]$$::jsonb,
    1
) ON CONFLICT (id) DO NOTHING;

-- +goose Down
DROP TABLE IF EXISTS portal_navigation;
