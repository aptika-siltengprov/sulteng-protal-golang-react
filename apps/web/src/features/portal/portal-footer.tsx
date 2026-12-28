import type { PortalRoute } from './model.types';

interface PortalFooterProps {
	onNavigate: (route: PortalRoute) => void;
}

export function PortalFooter({ onNavigate }: PortalFooterProps) {
	const handleLinkClick = (route: PortalRoute) => {
		onNavigate(route);
	};

	return (
		<footer className="border-t border-white/10 bg-[#0B0B0C]">
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 gap-10 border-b border-white/10 px-6 py-14 lg:grid-cols-12 lg:px-10">
					<div className="space-y-4 lg:col-span-4">
						<button
							type="button"
							onClick={() => handleLinkClick('/')}
							className="font-display cursor-pointer text-lg font-bold tracking-[-0.03em] text-[#F4F4F0] transition-colors hover:text-[#FF4D24]"
						>
							sultengprov.go.id
						</button>
						<p className="max-w-sm text-xs leading-relaxed text-[#8E8E95]">
							Portal Resmi Pemerintah Provinsi Sulawesi Tengah — Mengintegrasikan profil kelembagaan
							13 kab/kota &amp; 49 OPD, pelayanan publik SPBE, liputan foto &amp; video kegiatan
							daerah, transparansi APBD, serta layanan PPID &amp; LaporSulteng.
						</p>
						<dl className="space-y-1.5 pt-2 text-xs text-[#8E8E95]">
							<div>
								<dt className="sr-only">Alamat</dt>
								<dd>Kantor Gubernur Sulawesi Tengah: Jl. Dr. Sam Ratulangi No. 101, Palu</dd>
							</div>
							<div className="font-mono tabular-nums">
								<dt className="sr-only">Kontak</dt>
								<dd>Darurat 112 · Medis 119 · (0451) 421111 · ppid@sultengprov.go.id</dd>
							</div>
							<div className="font-mono text-[11px] text-[#71717A]">
								<dt className="sr-only">Standar</dt>
								<dd>WCAG 2.2 AA · UU PDP No. 27/2022 · UU KIP No. 14/2008</dd>
							</div>
						</dl>
					</div>

					<div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
						<div className="space-y-3">
							<h3 className="font-mono text-xs text-[#F4F4F0]">Profil &amp; Luring</h3>
							<ul className="space-y-2 text-xs text-[#8E8E95]">
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/profil')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Loket MPP &amp; Jam Layanan
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/profil')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Direktori Perangkat Daerah
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/profil')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Privasi Data (UU PDP)
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/profil')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Pernyataan Aksesibilitas
									</button>
								</li>
							</ul>
						</div>

						<div className="space-y-3">
							<h3 className="font-mono text-xs text-[#F4F4F0]">Layanan Utama</h3>
							<ul className="space-y-2 text-xs text-[#8E8E95]">
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/layanan')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Pajak Kendaraan e-Samsat
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/layanan')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										PPDB SMA/SMK &amp; Beasiswa
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/layanan')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										OSS RBA &amp; Lowongan BLK
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/ppid')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Pengaduan SP4N-LAPOR!
									</button>
								</li>
							</ul>
						</div>

						<div className="space-y-3">
							<h3 className="font-mono text-xs text-[#F4F4F0]">Transparansi</h3>
							<ul className="space-y-2 text-xs text-[#8E8E95]">
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/transparansi')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Realisasi APBD &amp; LKPD WTP
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/transparansi')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										JDIH Perda &amp; Pergub
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/transparansi')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Tender LPSE &amp; RUP
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/transparansi')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Satu Data Terbuka (CSV)
									</button>
								</li>
							</ul>
						</div>

						<div className="space-y-3">
							<h3 className="font-mono text-xs text-[#F4F4F0]">Partisipasi &amp; PPID</h3>
							<ul className="space-y-2 text-xs text-[#8E8E95]">
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/ppid')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Permohonan &amp; Tiket PPID
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/berita')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Konsultasi Publik Raperda
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/media')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Video &amp; Foto Kegiatan
									</button>
								</li>
								<li>
									<button
										type="button"
										onClick={() => handleLinkClick('/profil')}
										className="cursor-pointer text-left transition-colors hover:text-[#F4F4F0]"
									>
										Profil 13 Kab/Kota &amp; 49 OPD
									</button>
								</li>
							</ul>
						</div>
					</div>
				</div>

				<div className="flex flex-col justify-between gap-4 px-6 py-6 text-xs text-[#71717A] sm:flex-row sm:items-center lg:px-10">
					<p className="font-mono">
						© 2026 Dinas Komunikasi, Informatika, Persandian &amp; Statistik Provinsi Sulawesi
						Tengah
					</p>
					<button
						type="button"
						onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
						className="cursor-pointer text-left font-mono text-[#8E8E95] transition-colors hover:text-[#F4F4F0]"
					>
						Kembali ke atas
					</button>
				</div>
			</div>
		</footer>
	);
}
