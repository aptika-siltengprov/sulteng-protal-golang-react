import { RiArrowRightUpLine } from '@remixicon/react';
import { usePortal } from './portal-context';
import { PortalPageHero } from './portal-page-hero';
import {
	ProfileHistorySection,
	ProfileOfflineCountersSection,
	ProfilePrivacySection
} from './profile/profile-governance-sections';
import { ProfileLeadersSection } from './profile/profile-leaders-section';
import { ProfileOpdSection } from './profile/profile-opd-section';
import { ProfileVisionSection } from './profile/profile-vision-section';

export function PortalProfilePage() {
	const { navigate } = usePortal();

	return (
		<div className="bg-portal-bg">
			<PortalPageHero
				indexLabel="Halaman 01 · Profil Kelembagaan"
				breadcrumbLabel="Profil Pemerintah"
				eyebrow="Pemerintah Provinsi Sulawesi Tengah · RPJMD 2025–2030"
				mutedHeadline="Profil kelembagaan dan kepemimpinan daerah."
				primaryHeadline="Mandat pelayanan yang terbuka, terukur, dan melayani 13 kabupaten/kota."
				description="Mengenal arah kebijakan pembangunan daerah, jajaran pimpinan provinsi, struktur perangkat daerah (OPD), serta tonggak transformasi layanan publik."
				aside={
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={() => navigate('/media')}
							className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<span>Lihat Kegiatan Pimpinan</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => navigate('/transparansi')}
							className="text-portal-fg inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap transition-colors hover:border-white/40"
						>
							<span>Laporan APBD 2026</span>
							<RiArrowRightUpLine className="text-portal-muted h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				}
			/>
			<ProfileLeadersSection />
			<ProfileVisionSection />
			<ProfileOpdSection onOpenServices={() => navigate('/layanan')} />
			<ProfileHistorySection />
			<ProfileOfflineCountersSection />
			<ProfilePrivacySection />
		</div>
	);
}
