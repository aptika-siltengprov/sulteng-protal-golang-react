import { Link } from '@tanstack/react-router';

export function PortalFooter() {
	return (
		<footer className="bg-portal-bg border-t border-white/10">
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 gap-10 border-b border-white/10 px-6 py-14 lg:grid-cols-12 lg:px-10">
					<div className="space-y-4 lg:col-span-4">
						<Link
							to="/"
							className="font-display text-portal-fg hover:text-portal-accent inline-block text-lg font-bold tracking-[-0.03em] transition-colors"
						>
							sultengprov.go.id
						</Link>
						<p className="text-portal-muted max-w-sm text-xs leading-relaxed">
							Portal Resmi Pemerintah Provinsi Sulawesi Tengah — Mengintegrasikan profil kelembagaan
							13 kab/kota &amp; 49 OPD, pelayanan publik SPBE, liputan foto &amp; video kegiatan
							daerah, transparansi APBD, serta layanan PPID &amp; LaporSulteng.
						</p>
						<dl className="text-portal-muted space-y-1.5 pt-2 text-xs">
							<div>
								<dt className="sr-only">Alamat</dt>
								<dd>Kantor Gubernur Sulawesi Tengah: Jl. Dr. Sam Ratulangi No. 101, Palu</dd>
							</div>
							<div className="font-mono tabular-nums">
								<dt className="sr-only">Kontak</dt>
								<dd>Darurat 112 · Medis 119 · (0451) 421111 · ppid@sultengprov.go.id</dd>
							</div>
							<div className="text-portal-subtle font-mono text-[11px]">
								<dt className="sr-only">Standar</dt>
								<dd>WCAG 2.2 AA · UU PDP No. 27/2022 · UU KIP No. 14/2008</dd>
							</div>
						</dl>
					</div>

					<div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
						<div className="space-y-3">
							<h3 className="text-portal-fg font-mono text-xs">Profil &amp; Luring</h3>
							<ul className="text-portal-muted space-y-2 text-xs">
								<li>
									<Link to="/profil" className="hover:text-portal-fg transition-colors">
										Loket MPP &amp; Jam Layanan
									</Link>
								</li>
								<li>
									<Link to="/profil" className="hover:text-portal-fg transition-colors">
										Direktori Perangkat Daerah
									</Link>
								</li>
								<li>
									<Link to="/profil" className="hover:text-portal-fg transition-colors">
										Privasi Data (UU PDP)
									</Link>
								</li>
								<li>
									<Link to="/profil" className="hover:text-portal-fg transition-colors">
										Pernyataan Aksesibilitas
									</Link>
								</li>
							</ul>
						</div>

						<div className="space-y-3">
							<h3 className="text-portal-fg font-mono text-xs">Layanan Utama</h3>
							<ul className="text-portal-muted space-y-2 text-xs">
								<li>
									<Link to="/layanan" className="hover:text-portal-fg transition-colors">
										Pajak Kendaraan e-Samsat
									</Link>
								</li>
								<li>
									<Link to="/layanan" className="hover:text-portal-fg transition-colors">
										PPDB SMA/SMK &amp; Beasiswa
									</Link>
								</li>
								<li>
									<Link to="/layanan" className="hover:text-portal-fg transition-colors">
										OSS RBA &amp; Lowongan BLK
									</Link>
								</li>
								<li>
									<Link
										to="/ppid"
										hash="permohonan"
										search={{ type: 'Pengaduan Layanan Publik (SP4N)' }}
										className="hover:text-portal-fg transition-colors"
									>
										Pengaduan SP4N-LAPOR!
									</Link>
								</li>
							</ul>
						</div>

						<div className="space-y-3">
							<h3 className="text-portal-fg font-mono text-xs">Transparansi</h3>
							<ul className="text-portal-muted space-y-2 text-xs">
								<li>
									<Link to="/transparansi" className="hover:text-portal-fg transition-colors">
										Realisasi APBD &amp; LKPD WTP
									</Link>
								</li>
								<li>
									<Link to="/transparansi" className="hover:text-portal-fg transition-colors">
										JDIH Perda &amp; Pergub
									</Link>
								</li>
								<li>
									<Link
										to="/transparansi"
										hash="lpse"
										className="hover:text-portal-fg transition-colors"
									>
										Tender LPSE &amp; RUP
									</Link>
								</li>
								<li>
									<Link
										to="/transparansi"
										hash="satu-data"
										className="hover:text-portal-fg transition-colors"
									>
										Satu Data Terbuka (CSV)
									</Link>
								</li>
							</ul>
						</div>

						<div className="space-y-3">
							<h3 className="text-portal-fg font-mono text-xs">Partisipasi &amp; PPID</h3>
							<ul className="text-portal-muted space-y-2 text-xs">
								<li>
									<Link to="/ppid" className="hover:text-portal-fg transition-colors">
										Permohonan &amp; Tiket PPID
									</Link>
								</li>
								<li>
									<Link to="/acara" className="hover:text-portal-fg transition-colors">
										Kalender &amp; Agenda Acara Daerah
									</Link>
								</li>
								<li>
									<Link to="/berita" className="hover:text-portal-fg transition-colors">
										Berita &amp; Uji Publik Raperda
									</Link>
								</li>
								<li>
									<Link to="/media" className="hover:text-portal-fg transition-colors">
										Video &amp; Foto Kegiatan
									</Link>
								</li>
								<li>
									<Link to="/halaman" className="hover:text-portal-fg transition-colors">
										Halaman Dinamis (Acak Blok)
									</Link>
								</li>
								<li>
									<Link to="/blok" className="hover:text-portal-fg transition-colors">
										Katalog Semua Blok (22 Modul)
									</Link>
								</li>
							</ul>
						</div>
					</div>
				</div>

				<div className="text-portal-subtle flex flex-col justify-between gap-4 px-6 py-6 text-xs sm:flex-row sm:items-center lg:px-10">
					<p className="font-mono">
						© 2026 Dinas Komunikasi, Informatika, Persandian &amp; Statistik Provinsi Sulawesi
						Tengah
					</p>
					<button
						type="button"
						onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
						className="text-portal-muted hover:text-portal-fg cursor-pointer text-left font-mono transition-colors"
					>
						Kembali ke atas
					</button>
				</div>
			</div>
		</footer>
	);
}
