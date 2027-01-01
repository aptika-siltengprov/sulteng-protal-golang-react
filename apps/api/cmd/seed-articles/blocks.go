package main

import (
	"fmt"

	"gov-portal/api/internal/modules/articles"
)

func intPtr(v int) *int {
	return &v
}

func buildArticleBlocks(index int, item articleSeed, eventIDs []string) []articles.Block {
	slug := item.slug
	imgA := item.coverImageURL
	imgB := imagePool[(index+1)%len(imagePool)]
	imgC := imagePool[(index+3)%len(imagePool)]
	imgD := imagePool[(index+5)%len(imagePool)]

	blocks := []articles.Block{
		{
			ID:   fmt.Sprintf("%s-text-1", slug),
			Type: articles.BlockTypeText,
			Text: &articles.TextBlock{
				IndexLabel: "01",
				Heading:    "Ringkasan & Konteks Kebijakan",
				Lead:       true,
				DropCap:    true,
				Content:    item.paragraphs[0],
			},
		},
		{
			ID:   fmt.Sprintf("%s-text-2", slug),
			Type: articles.BlockTypeText,
			Text: &articles.TextBlock{
				HeadingLevel: intPtr(2),
				Heading:      "Pelaksanaan Lapangan & Koordinasi Lintas Perangkat Daerah",
				Content:      buildLongParagraph(item, 1),
			},
		},
	}

	if item.quote != nil {
		blocks = append(blocks, articles.Block{
			ID:    fmt.Sprintf("%s-quote-1", slug),
			Type:  articles.BlockTypeQuote,
			Quote: item.quote,
		})
	} else {
		blocks = append(blocks, articles.Block{
			ID:   fmt.Sprintf("%s-quote-1", slug),
			Type: articles.BlockTypeQuote,
			Quote: &articles.QuoteBlock{
				Quote:       fmt.Sprintf("Seluruh tahapan %s dijalankan dengan prinsip transparansi, akuntabilitas anggaran, dan keterlibatan aktif masyarakat di kabupaten/kota.", item.category),
				Speaker:     "Dr. H. Rusli Dg. Palabbi, M.Si.",
				Role:        "Koordinator Kebijakan & Pelaksanaan",
				Institution: item.publishingUnit,
			},
		})
	}

	blocks = append(blocks, articles.Block{
		ID:   fmt.Sprintf("%s-callout-1", slug),
		Type: articles.BlockTypeCallout,
		Callout: &articles.CalloutBlock{
			Tone:    calloutToneForIndex(index),
			Eyebrow: "Informasi Resmi",
			Title:   "Poin Penting Pelaksanaan Program",
			Body:    fmt.Sprintf("Pemerintah Provinsi Sulawesi Tengah melalui %s memastikan pelaksanaan program ini terintegrasi dengan dokumen perencanaan daerah 2026–2027 dan dapat dipantau secara berkala oleh publik.", item.publishingUnit),
			Items: []string{
				"Pelayanan dan informasi teknis tersedia pada jam kerja Senin–Jumat pukul 08.00–16.00 WITA.",
				"Evaluasi capaian dilakukan setiap triwulan bersama pemerintah kabupaten/kota terkait.",
				"Laporan dan dokumen pendukung resmi dapat diunduh melalui kanal portal pemerintah provinsi.",
			},
		},
	})

	blocks = append(blocks, articles.Block{
		ID:   fmt.Sprintf("%s-divider-1", slug),
		Type: articles.BlockTypeDivider,
		Divider: &articles.DividerBlock{
			Label: "Rincian Teknis & Dokumentasi",
		},
	})

	blocks = append(blocks, articles.Block{
		ID:   fmt.Sprintf("%s-list-1", slug),
		Type: articles.BlockTypeList,
		List: &articles.ListBlock{
			Title:   "Langkah Prioritas & Tahapan Tindak Lanjut",
			Ordered: index%2 == 0,
			Items: []articles.ListItem{
				{
					Label: "Tahap I — Pendataan & Verifikasi",
					Text:  fmt.Sprintf("Validasi data penerima manfaat, pemetaan kebutuhan lapangan, serta sinkronisasi basis data bersama perangkat daerah dan perwakilan masyarakat di sektor %s.", item.category),
				},
				{
					Label: "Tahap II — Penguatan Kapasitas",
					Text:  "Pelaksanaan bimbingan teknis, pendampingan operasional, dan penyediaan sarana pendukung agar pelaksanaan berjalan sesuai standar pelayanan minimal.",
				},
				{
					Label: "Tahap III — Implementasi & Pemantauan",
					Text:  "Eksekusi program di titik prioritas dengan pelaporan progres berkala melalui dasbor monitoring terpadu Pemerintah Provinsi Sulawesi Tengah.",
				},
				{
					Label: "Tahap IV — Evaluasi & Keberlanjutan",
					Text:  "Pengukuran dampak sosial-ekonomi, penyusunan rekomendasi perbaikan kebijakan, serta publikasi laporan akhir untuk masyarakat luas.",
				},
			},
		},
	})

	blocks = append(blocks, articles.Block{
		ID:   fmt.Sprintf("%s-text-3", slug),
		Type: articles.BlockTypeText,
		Text: &articles.TextBlock{
			IndexLabel:   "02",
			HeadingLevel: intPtr(2),
			Heading:      "Dampak yang Diharapkan & Rencana Jangka Menengah",
			Content:      buildLongClosingParagraph(item),
		},
	})

	switch index % 4 {
	case 0:
		blocks = append(blocks,
			articles.Block{
				ID:   fmt.Sprintf("%s-image-1", slug),
				Type: articles.BlockTypeImage,
				Image: &articles.ImageBlock{
					Layout: "wide",
					Image: articles.MediaImage{
						ID:          fmt.Sprintf("%s-img-1", slug),
						Src:         imgA,
						Alt:         item.coverImageAlt,
						Title:       "Dokumentasi Kegiatan Utama",
						Orientation: "landscape",
						FigureLabel: "Gambar 1",
						Caption:     fmt.Sprintf("Suasana pelaksanaan dan koordinasi lapangan terkait %s bersama %s.", item.title, item.publishingUnit),
						Credit:      "Humas & Protokol Prov. Sulawesi Tengah",
					},
				},
			},
			articles.Block{
				ID:   fmt.Sprintf("%s-table-1", slug),
				Type: articles.BlockTypeTable,
				Table: &articles.TableBlock{
					Title:    "Ringkasan Target & Realisasi Indikator",
					Subtitle: "Rekapitulasi triwulanan berdasarkan laporan perangkat daerah pengampu",
					Columns: []articles.TableColumn{
						{Key: "wilayah", Label: "Wilayah / Fokus", Align: "left"},
						{Key: "target", Label: "Target 2027", Align: "right", Numeric: true},
						{Key: "realisasi", Label: "Capaian Awal", Align: "right", Numeric: true},
						{Key: "status", Label: "Status", Align: "left"},
					},
					Rows: []map[string]string{
						{"wilayah": "Kota Palu & Sigi", "target": "100%", "realisasi": "68%", "status": "Berjalan Sesuai Jadwal"},
						{"wilayah": "Donggala & Parigi Moutong", "target": "100%", "realisasi": "54%", "status": "Tahap Implementasi"},
						{"wilayah": "Poso & Tojo Una-Una", "target": "100%", "realisasi": "49%", "status": "Pendampingan Teknis"},
						{"wilayah": "Banggai & Tolitoli", "target": "100%", "realisasi": "42%", "status": "Verifikasi Lapangan"},
					},
					FooterRow: map[string]string{
						"wilayah":   "Rata-rata Provinsi",
						"target":    "100%",
						"realisasi": "53%",
						"status":    "Aktif",
					},
					SourceNote:          fmt.Sprintf("Sumber: Laporan Pemantauan %s (Data Simulasi Portal Beta).", item.publishingUnit),
					DownloadableCsvName: fmt.Sprintf("rekap-%s.csv", slug),
				},
			},
		)

	case 1:
		blocks = append(blocks,
			articles.Block{
				ID:   fmt.Sprintf("%s-grid-1", slug),
				Type: articles.BlockTypeImageGrid,
				ImageGrid: &articles.ImageGridBlock{
					Title:    "Galeri Dokumentasi Lapangan",
					Subtitle: "Rangkaian kegiatan koordinasi, pelayanan, dan pemantauan di Sulawesi Tengah",
					Caption:  "Dokumentasi lintas lokasi yang dihimpun oleh tim liputan resmi pemerintah provinsi.",
					Layout:   "2-col",
					Items: []articles.MediaImage{
						{
							ID:          fmt.Sprintf("%s-grid-img-1", slug),
							Src:         imgA,
							Alt:         item.coverImageAlt,
							Orientation: "landscape",
							Caption:     "Koordinasi teknis bersama pimpinan unit pelaksana.",
						},
						{
							ID:          fmt.Sprintf("%s-grid-img-2", slug),
							Src:         imgB,
							Alt:         "Aktivitas lapangan pemerintah Provinsi Sulawesi Tengah",
							Orientation: "landscape",
							Caption:     "Peninjauan fasilitas dan kesiapan layanan masyarakat.",
						},
						{
							ID:          fmt.Sprintf("%s-grid-img-3", slug),
							Src:         imgC,
							Alt:         "Partisipasi warga dalam program pembangunan daerah",
							Orientation: "landscape",
							Caption:     "Dialog terbuka dengan pemangku kepentingan daerah.",
						},
						{
							ID:          fmt.Sprintf("%s-grid-img-4", slug),
							Src:         imgD,
							Alt:         "Penerapan standar layanan publik Sulawesi Tengah",
							Orientation: "landscape",
							Caption:     "Evaluasi progres berkala untuk memastikan ketepatan sasaran.",
						},
					},
				},
			},
			articles.Block{
				ID:   fmt.Sprintf("%s-file-1", slug),
				Type: articles.BlockTypeFile,
				File: &articles.FileBlock{
					Title:    "Dokumen Resmi & Lampiran Unduhan",
					Subtitle: "Panduan pelaksanaan, ringkasan kebijakan, dan format pelaporan terkait",
					Files: []articles.AttachmentFile{
						{
							ID:               fmt.Sprintf("%s-file-pdf", slug),
							Code:             fmt.Sprintf("DOC-%02dA", index+1),
							Title:            fmt.Sprintf("Ringkasan Eksekutif: %s", item.title),
							Format:           "PDF",
							SizeLabel:        "2.4 MB",
							UpdatedAt:        "2026-12-28",
							Unit:             item.publishingUnit,
							Summary:          "Dokumen ringkasan kebijakan, dasar hukum, dan tahapan pelaksanaan program.",
							DownloadFilename: fmt.Sprintf("ringkasan-%s.pdf", slug),
							DownloadURL:      fmt.Sprintf("https://portal.sultengprov.go.id/docs/%s.pdf", slug),
						},
						{
							ID:               fmt.Sprintf("%s-file-xlsx", slug),
							Code:             fmt.Sprintf("DATA-%02dB", index+1),
							Title:            fmt.Sprintf("Lampiran Data Teknis %s", item.category),
							Format:           "XLSX",
							SizeLabel:        "840 KB",
							UpdatedAt:        "2026-12-28",
							Unit:             item.publishingUnit,
							Summary:          "Tabel rekapitulasi indikator per kabupaten/kota untuk kebutuhan evaluasi.",
							DownloadFilename: fmt.Sprintf("lampiran-data-%s.xlsx", slug),
							DownloadURL:      fmt.Sprintf("https://portal.sultengprov.go.id/docs/%s.xlsx", slug),
						},
					},
				},
			},
		)

	case 2:
		blocks = append(blocks,
			articles.Block{
				ID:   fmt.Sprintf("%s-carousel-1", slug),
				Type: articles.BlockTypeImageCarousel,
				ImageCarousel: &articles.ImageCarouselBlock{
					Title:    "Sorotan Visual Kegiatan",
					Subtitle: "Geser untuk melihat rangkaian dokumentasi pelaksanaan program",
					Slides: []articles.MediaImage{
						{
							ID:          fmt.Sprintf("%s-slide-1", slug),
							Src:         imgA,
							Alt:         item.coverImageAlt,
							Orientation: "landscape",
							Caption:     "Pembukaan kegiatan dan pemaparan arah kebijakan tahun 2027.",
							Credit:      "Diskominfo Prov. Sulawesi Tengah",
						},
						{
							ID:          fmt.Sprintf("%s-slide-2", slug),
							Src:         imgB,
							Alt:         "Sesi diskusi teknis perangkat daerah",
							Orientation: "landscape",
							Caption:     "Diskusi panel bersama perwakilan kabupaten/kota dan mitra strategis.",
							Credit:      "Diskominfo Prov. Sulawesi Tengah",
						},
						{
							ID:          fmt.Sprintf("%s-slide-3", slug),
							Src:         imgC,
							Alt:         "Monitoring pelaksanaan program di lapangan",
							Orientation: "landscape",
							Caption:     "Kunjungan lapangan untuk memverifikasi kesiapan infrastruktur dan layanan.",
							Credit:      "Diskominfo Prov. Sulawesi Tengah",
						},
					},
				},
			},
			articles.Block{
				ID:   fmt.Sprintf("%s-video-1", slug),
				Type: articles.BlockTypeVideo,
				Video: &articles.VideoBlock{
					Title:         fmt.Sprintf("Liputan Video: %s", item.title),
					Caption:       fmt.Sprintf("Rekaman singkat pemaparan dan dokumentasi lapangan dari %s.", item.publishingUnit),
					SourceType:    "youtube",
					URL:           "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
					Orientation:   "landscape",
					DurationLabel: "04:15",
					Credit:        "Kanal Resmi Pemerintah Provinsi Sulawesi Tengah",
					Poster:        imgA,
					PosterAlt:     item.coverImageAlt,
					Chapters: []articles.VideoChapter{
						{TimeLabel: "00:00", Title: "Pengantar & Latar Belakang"},
						{TimeLabel: "01:20", Title: "Pemaparan Program Prioritas"},
						{TimeLabel: "02:45", Title: "Tinjauan Lapangan & Tanggapan Warga"},
						{TimeLabel: "03:40", Title: "Rencana Tindak Lanjut 2027"},
					},
					Transcript: fmt.Sprintf("Video ini menyajikan rangkuman pelaksanaan %s oleh %s sebagai bagian dari keterbukaan informasi publik Provinsi Sulawesi Tengah.", item.title, item.publishingUnit),
				},
			},
		)

	case 3:
		blocks = append(blocks,
			articles.Block{
				ID:   fmt.Sprintf("%s-table-1", slug),
				Type: articles.BlockTypeTable,
				Table: &articles.TableBlock{
					Title:    "Matriks Jadwal Pelaksanaan Program 2027",
					Subtitle: "Linimasa indikatif pelaksanaan dan pelaporan per triwulan",
					Columns: []articles.TableColumn{
						{Key: "periode", Label: "Periode", Align: "left"},
						{Key: "kegiatan", Label: "Agenda Utama", Align: "left"},
						{Key: "penanggung_jawab", Label: "Unit Pengampu", Align: "left"},
					},
					Rows: []map[string]string{
						{"periode": "Triwulan I", "kegiatan": "Sosialisasi & Verifikasi Data", "penanggung_jawab": item.publishingUnit},
						{"periode": "Triwulan II", "kegiatan": "Pelaksanaan Tahap Inti", "penanggung_jawab": "OPD Teknis & Kab/Kota"},
						{"periode": "Triwulan III", "kegiatan": "Monitoring & Evaluasi Tengah Tahun", "penanggung_jawab": "Bappeda & Inspektorat"},
						{"periode": "Triwulan IV", "kegiatan": "Pelaporan Akhir & Publikasi", "penanggung_jawab": item.publishingUnit},
					},
					SourceNote: "Jadwal dapat disesuaikan mengikuti dinamika anggaran dan kebutuhan lapangan.",
				},
			},
			articles.Block{
				ID:   fmt.Sprintf("%s-file-1", slug),
				Type: articles.BlockTypeFile,
				File: &articles.FileBlock{
					Title:    "Materi Sosialisasi & Panduan",
					Subtitle: "Tersedia untuk diunduh oleh perangkat daerah dan masyarakat",
					Files: []articles.AttachmentFile{
						{
							ID:               fmt.Sprintf("%s-guide-pdf", slug),
							Code:             fmt.Sprintf("PANDUAN-%02d", index+1),
							Title:            fmt.Sprintf("Panduan Teknis %s", item.category),
							Format:           "PDF",
							SizeLabel:        "1.8 MB",
							UpdatedAt:        "2026-12-27",
							Unit:             item.publishingUnit,
							Summary:          "Petunjuk praktis mekanisme layanan, persyaratan administrasi, dan alur pengaduan.",
							DownloadFilename: fmt.Sprintf("panduan-%s.pdf", slug),
							DownloadURL:      fmt.Sprintf("https://portal.sultengprov.go.id/docs/panduan-%s.pdf", slug),
						},
					},
				},
			},
		)
	}

	if len(eventIDs) > 0 {
		selected := make([]string, 0, 2)
		selected = append(selected, eventIDs[index%len(eventIDs)])
		if len(eventIDs) > 1 {
			selected = append(selected, eventIDs[(index+1)%len(eventIDs)])
		}
		blocks = append(blocks, articles.Block{
			ID:   fmt.Sprintf("%s-event-1", slug),
			Type: articles.BlockTypeEvent,
			Event: &articles.EventBlock{
				Title:    "Agenda Terkait",
				Subtitle: "Kegiatan resmi Pemerintah Provinsi Sulawesi Tengah yang relevan dengan informasi ini",
				Layout:   "cards",
				EventIDs: selected,
			},
		})
	}

	return blocks
}

var imagePool = []string{
	"/images/gov_hero_civic_hall_1798119298388.jpg",
	"/images/gov_kegiatan_cultural_festival_1798120357674.jpg",
	"/images/gov_kegiatan_field_inspection_1798120353311.jpg",
	"/images/gov_kegiatan_mpp_service_1798120355992.jpg",
	"/images/gov_news_infrastructure_1798119300945.jpg",
	"/images/gov_news_umkm_summit_1798119300205.jpg",
	"/images/gov_umkm_coffee_cacao_1798119301704.jpg",
	"/images/gov_umkm_tenun_1798119300444.jpg",
}

func calloutToneForIndex(index int) string {
	switch index % 3 {
	case 0:
		return "info"
	case 1:
		return "notice"
	default:
		return "legal"
	}
}

func buildLongParagraph(item articleSeed, idx int) string {
	base := ""
	if idx < len(item.paragraphs) {
		base = item.paragraphs[idx]
	}
	return fmt.Sprintf(
		"%s Dalam pelaksanaan di lapangan, %s menekankan pentingnya sinergi antara pemerintah provinsi, pemerintah kabupaten/kota, serta perwakilan masyarakat penerima manfaat. Setiap unit kerja diminta memastikan data pendukung terverifikasi dengan baik agar alokasi sumber daya tepat sasaran, tidak tumpang tindih, dan memberikan manfaat nyata dalam jangka pendek maupun menengah. Selain itu, pendampingan berkala disiapkan bagi pelaksana daerah untuk mengantisipasi kendala teknis dan administratif yang mungkin muncul selama masa transisi implementasi.",
		base,
		item.publishingUnit,
	)
}

func buildLongClosingParagraph(item articleSeed) string {
	return fmt.Sprintf(
		"Ke depan, Pemerintah Provinsi Sulawesi Tengah menargetkan %s dapat menjadi model kolaborasi yang berkelanjutan di sektor %s. Transparansi capaian, kemudahan akses informasi melalui portal resmi, dan kanal umpan balik masyarakat akan terus diperkuat. Warga yang memerlukan informasi lanjutan atau ingin menyampaikan masukan terkait pelaksanaan program dapat menghubungi unit pengampu resmi atau memantau pembaruan berkala melalui menu Berita dan Agenda di portal ini.",
		item.title,
		item.category,
	)
}
