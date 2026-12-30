import { RiArrowRightUpLine } from '@remixicon/react';
import type { PortalRoute } from '@/components/portal';

interface HomeCivicGatewaysSectionProps {
	onNavigate: (route: PortalRoute) => void;
	onOpenComplaintPage: () => void;
}

export function HomeCivicGatewaysSection({
	onNavigate,
	onOpenComplaintPage
}: HomeCivicGatewaysSectionProps) {
	return (
		<section
			aria-label="Pintu masuk transparansi, pengaduan, dan layanan luring"
			className="bg-portal-bg border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
					<div className="bg-portal-surface flex flex-col justify-between gap-6 p-6 lg:p-10">
						<div className="space-y-3">
							<p className="text-portal-accent font-mono text-xs">
								02. Uang Rakyat, Regulasi &amp; Data Terbuka
							</p>
							<h2 className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em]">
								APBD 2026, Perda JDIH, Tender LPSE &amp; CSV Satu Data.
							</h2>
							<p className="text-portal-muted text-sm leading-relaxed">
								Periksa pagu dan serapan APBD 2026 (89,7% · Rp 5,24 T dari Rp 5,84 T), LKPD Audited
								WTP BPK RI, cari Perda/Pergub di JDIH, cek tender LPSE, serta unduh CSV Satu Data
								Sulawesi Tengah.
							</p>
						</div>
						<button
							type="button"
							onClick={() => onNavigate('/transparansi')}
							className="text-portal-fg hover:border-portal-accent hover:bg-portal-accent hover:text-portal-bg inline-flex h-10 w-fit cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold transition-colors"
						>
							<span>Buka Transparansi, JDIH &amp; LPSE</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>

					<div className="flex flex-col justify-between gap-6 p-6 lg:p-10">
						<div className="space-y-3">
							<p className="text-portal-accent font-mono text-xs">
								03. Pengaduan Tanpa Salah Pintu &amp; PPID
							</p>
							<h2 className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em]">
								Laporkan jalan rusak, pungli, atau ajukan informasi PPID.
							</h2>
							<p className="text-portal-muted text-sm leading-relaxed">
								Tersedia Mode Anonim/Rahasia, penyaluran otomatis No Wrong Door (maks. 60 hari kerja
								atau eskalasi Ombudsman RI), pelacakan tiket, dan form PPID 10 hari kerja.
							</p>
						</div>
						<div className="flex flex-wrap items-center gap-3">
							<button
								type="button"
								onClick={onOpenComplaintPage}
								className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 w-fit cursor-pointer items-center gap-2 px-4 text-xs font-semibold transition-colors"
							>
								<span>Lapor Masalah (Mode Anonim)</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
							<button
								type="button"
								onClick={() => onNavigate('/ppid')}
								className="text-portal-fg inline-flex h-10 w-fit cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold transition-colors hover:border-white/45"
							>
								<span>Arsip PPID &amp; Tiket</span>
							</button>
						</div>
					</div>

					<div className="bg-portal-surface flex flex-col justify-between gap-6 p-6 lg:p-10">
						<div className="space-y-3">
							<p className="text-portal-accent font-mono text-xs">
								04. Loket Luring, Kontak &amp; Privasi Data
							</p>
							<h2 className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em]">
								Alamat kantor, loket MPP, direktori OPD &amp; hak UU PDP.
							</h2>
							<p className="text-portal-muted text-sm leading-relaxed">
								Bantuan tatap muka bagi warga tanpa internet, jam loket Mal Pelayanan Publik, profil
								pimpinan &amp; OPD, serta jaminan 9 hak perlindungan data pribadi warga.
							</p>
						</div>
						<button
							type="button"
							onClick={() => onNavigate('/profil')}
							className="text-portal-fg hover:border-portal-accent hover:bg-portal-accent hover:text-portal-bg inline-flex h-10 w-fit cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold transition-colors"
						>
							<span>Lihat Loket Luring &amp; Profil</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				</div>
			</div>
		</section>
	);
}
