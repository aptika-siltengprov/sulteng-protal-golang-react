import { RiArrowRightUpLine } from '@remixicon/react';
import { usePortal } from './portal-context';
import { PortalPageHero } from './portal-page-hero';
import { TransparencyApbdSection } from './transparency/transparency-apbd-section';
import { TransparencyJdihSection } from './transparency/transparency-jdih-section';
import { TransparencyLkpdSection } from './transparency/transparency-lkpd-section';
import { TransparencyLpseSection } from './transparency/transparency-lpse-section';
import { TransparencyOpenDataSection } from './transparency/transparency-open-data-section';
import { TransparencyUmkmSection } from './transparency/transparency-umkm-section';

export function PortalTransparencyPage() {
	const { navigate, openModal } = usePortal();

	return (
		<>
			<PortalPageHero
				indexLabel="Halaman 05 · Transparansi & Data Terbuka"
				breadcrumbLabel="Transparansi & Data"
				eyebrow="APBD · LKPD WTP · JDIH Hukum · LPSE · Satu Data CSV"
				mutedHeadline="Uang rakyat, regulasi, dan pengadaan terbuka."
				primaryHeadline="Periksa belanja APBD, cari Perda, cek tender LPSE, dan unduh CSV."
				description="Seluruh laporan keuangan audited, regulasi daerah (JDIH), rencana pengadaan (LPSE), dataset terbuka siap olah, dan katalog UMKM terverifikasi NIB dapat diakses tanpa login."
				aside={
					<button
						type="button"
						onClick={() => navigate('/ppid')}
						className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
					>
						<span>Buka Arsip &amp; Formulir PPID</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				}
			/>
			<TransparencyApbdSection
				onOpenSectorDoc={(sector) => openModal({ kind: 'sectorDoc', data: sector })}
			/>
			<TransparencyUmkmSection
				onSelectProduct={(product) => openModal({ kind: 'umkm', data: product })}
			/>
			<TransparencyLkpdSection onOpenPpid={() => navigate('/ppid')} />
			<TransparencyJdihSection
				onSelectRegulation={(regulation) => openModal({ kind: 'regulation', data: regulation })}
			/>
			<TransparencyLpseSection />
			<TransparencyOpenDataSection />
		</>
	);
}
