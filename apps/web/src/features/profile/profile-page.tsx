import { RiArrowRightUpLine } from '@remixicon/react';
import { PortalPageHero, type PortalRoute } from '@/components/portal';
import type { SiteSettings } from '@/features/site-settings';
import {
	ProfileHistorySection,
	ProfileOfflineCountersSection,
	ProfilePrivacySection
} from './profile-governance-sections';
import { ProfileLeadersSection } from './profile-leaders-section';
import { ProfileOpdSection } from './profile-opd-section';
import { ProfileVisionSection } from './profile-vision-section';

interface PortalProfilePageProps {
	onNavigate: (to: PortalRoute) => void;
	siteSettings?: SiteSettings;
}

export function PortalProfilePage({ onNavigate, siteSettings }: PortalProfilePageProps) {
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
							onClick={() => onNavigate('/media')}
							className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							<span>Lihat Kegiatan Pimpinan</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => onNavigate('/transparansi')}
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
			<ProfileOpdSection onOpenServices={() => onNavigate('/layanan')} />
			<ProfileHistorySection />
			<ProfileOfflineCountersSection siteSettings={siteSettings} />
			<ProfilePrivacySection siteSettings={siteSettings} />
		</div>
	);
}
