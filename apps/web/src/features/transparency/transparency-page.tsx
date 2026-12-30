import { RiArrowRightUpLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { PortalPageHero, type PortalNavigateFn } from '@/components/portal';
import type { ApbdSector, JdihRegulation, UmkmProduct } from './model';
import { APBD_SECTORS, JDIH_REGULATIONS, UMKM_PRODUCTS } from './model.mock';
import { TransparencyApbdSection } from './transparency-apbd-section';
import { TransparencyJdihSection } from './transparency-jdih-section';
import { TransparencyLkpdSection } from './transparency-lkpd-section';
import { TransparencyLpseSection } from './transparency-lpse-section';
import { ApbdSectorDocModal, RegulationDetailModal, UmkmDetailModal } from './transparency-modals';
import { TransparencyOpenDataSection } from './transparency-open-data-section';
import { TransparencyUmkmSection } from './transparency-umkm-section';

export interface TransparencyModalSelection {
	reg?: string | null;
	sector?: string | null;
	umkm?: string | null;
}

interface PortalTransparencyPageProps {
	selection?: TransparencyModalSelection;
	onNavigate: PortalNavigateFn;
	onChangeSelection?: (next: TransparencyModalSelection) => void;
}

export function PortalTransparencyPage({
	selection,
	onNavigate,
	onChangeSelection
}: PortalTransparencyPageProps) {
	const [localSelection, setLocalSelection] = useState<TransparencyModalSelection>({});
	const current = onChangeSelection ? (selection ?? {}) : localSelection;

	const updateSelection = (next: TransparencyModalSelection) => {
		if (onChangeSelection) {
			onChangeSelection(next);
		} else {
			setLocalSelection(next);
		}
	};

	const activeRegulation: JdihRegulation | null = useMemo(() => {
		if (!current.reg) return null;
		return JDIH_REGULATIONS.find((item) => item.id === current.reg) ?? null;
	}, [current.reg]);

	const activeSectorDoc: ApbdSector | null = useMemo(() => {
		if (!current.sector) return null;
		return APBD_SECTORS.find((item) => item.id === current.sector) ?? null;
	}, [current.sector]);

	const activeUmkm: UmkmProduct | null = useMemo(() => {
		if (!current.umkm) return null;
		return UMKM_PRODUCTS.find((item) => item.id === current.umkm) ?? null;
	}, [current.umkm]);

	const closeModals = () => updateSelection({});

	const goToPpidRequest = (requestType?: string) => {
		closeModals();
		onNavigate({
			to: '/ppid',
			hash: 'permohonan',
			search: requestType ? { type: requestType } : undefined
		});
	};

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
						onClick={() => onNavigate('/ppid')}
						className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
					>
						<span>Buka Arsip &amp; Formulir PPID</span>
						<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				}
			/>
			<TransparencyApbdSection
				onOpenSectorDoc={(sector) => updateSelection({ sector: sector.id })}
			/>
			<TransparencyUmkmSection
				onSelectProduct={(product) => updateSelection({ umkm: product.id })}
			/>
			<TransparencyLkpdSection onOpenPpid={() => onNavigate('/ppid')} />
			<TransparencyJdihSection
				onSelectRegulation={(regulation) => updateSelection({ reg: regulation.id })}
			/>
			<TransparencyLpseSection />
			<TransparencyOpenDataSection />

			<RegulationDetailModal
				regulation={activeRegulation}
				onClose={closeModals}
				onOpenPpidRequest={() => goToPpidRequest('Permohonan Informasi PPID')}
			/>
			<ApbdSectorDocModal
				sectorDoc={activeSectorDoc}
				onClose={closeModals}
				onRequestOfficialCopy={() => goToPpidRequest('Permohonan Informasi PPID')}
			/>
			<UmkmDetailModal
				product={activeUmkm}
				onClose={closeModals}
				onRequestConnection={() => goToPpidRequest('Konsultasi Perizinan & UMKM')}
			/>
		</>
	);
}
