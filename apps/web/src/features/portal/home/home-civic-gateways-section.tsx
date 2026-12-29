import { RiArrowRightUpLine } from '@remixicon/react';
import type { PortalRoute } from '../model.types';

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
			className="border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="grid grid-cols-1 divide-y divide-white/10 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
					<div className="flex flex-col justify-between gap-6 bg-[#0F0F12] p-6 lg:p-10">
						<div className="space-y-3">
							<p className="font-mono text-xs text-[#FF4D24]">
								02. Uang Rakyat, Regulasi &amp; Data Terbuka
							</p>
							<h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]">
								APBD 2026, Perda JDIH, Tender LPSE &amp; CSV Satu Data.
							</h2>
							<p className="text-sm leading-relaxed text-[#8E8E95]">
								Periksa pagu dan serapan APBD 2026 (89,7% · Rp 5,24 T dari Rp 5,84 T), LKPD Audited
								WTP BPK RI, cari Perda/Pergub di JDIH, cek tender LPSE, serta unduh CSV Satu Data
								Sulawesi Tengah.
							</p>
						</div>
						<button
							type="button"
							onClick={() => onNavigate('/transparansi')}
							className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C]"
						>
							<span>Buka Transparansi, JDIH &amp; LPSE</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>

					<div className="flex flex-col justify-between gap-6 p-6 lg:p-10">
						<div className="space-y-3">
							<p className="font-mono text-xs text-[#FF4D24]">
								03. Pengaduan Tanpa Salah Pintu &amp; PPID
							</p>
							<h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]">
								Laporkan jalan rusak, pungli, atau ajukan informasi PPID.
							</h2>
							<p className="text-sm leading-relaxed text-[#8E8E95]">
								Tersedia Mode Anonim/Rahasia, penyaluran otomatis No Wrong Door (maks. 60 hari kerja
								atau eskalasi Ombudsman RI), pelacakan tiket, dan form PPID 10 hari kerja.
							</p>
						</div>
						<div className="flex flex-wrap items-center gap-3">
							<button
								type="button"
								onClick={onOpenComplaintPage}
								className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 bg-[#FF4D24] px-4 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
							>
								<span>Lapor Masalah (Mode Anonim)</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
							<button
								type="button"
								onClick={() => onNavigate('/ppid')}
								className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-white/45"
							>
								<span>Arsip PPID &amp; Tiket</span>
							</button>
						</div>
					</div>

					<div className="flex flex-col justify-between gap-6 bg-[#0F0F12] p-6 lg:p-10">
						<div className="space-y-3">
							<p className="font-mono text-xs text-[#FF4D24]">
								04. Loket Luring, Kontak &amp; Privasi Data
							</p>
							<h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]">
								Alamat kantor, loket MPP, direktori OPD &amp; hak UU PDP.
							</h2>
							<p className="text-sm leading-relaxed text-[#8E8E95]">
								Bantuan tatap muka bagi warga tanpa internet, jam loket Mal Pelayanan Publik, profil
								pimpinan &amp; OPD, serta jaminan 9 hak perlindungan data pribadi warga.
							</p>
						</div>
						<button
							type="button"
							onClick={() => onNavigate('/profil')}
							className="inline-flex h-10 w-fit cursor-pointer items-center gap-2 border border-white/20 px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C]"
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
