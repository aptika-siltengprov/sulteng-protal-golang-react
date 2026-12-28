import { RiArrowRightUpLine, RiCloseLine, RiMenuLine } from '@remixicon/react';
import { useState } from 'react';
import type { PortalRoute } from './model.types';
import { useDocumentScrollProgress } from './use-scroll-motion';

interface PortalHeaderProps {
	activeRoute: PortalRoute;
	onNavigate: (route: PortalRoute) => void;
	onOpenRequestPage: () => void;
}

const PORTAL_NAV_LINKS: ReadonlyArray<{
	route: PortalRoute;
	label: string;
}> = [
	{ route: '/profil', label: 'Profil' },
	{ route: '/layanan', label: 'Layanan' },
	{ route: '/berita', label: 'Berita' },
	{ route: '/media', label: 'Media' },
	{ route: '/transparansi', label: 'Transparansi' }
] as const;

export function PortalHeader({ activeRoute, onNavigate, onOpenRequestPage }: PortalHeaderProps) {
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const scrollProgress = useDocumentScrollProgress();

	const handleNavClick = (route: PortalRoute) => {
		setMobileMenuOpen(false);
		onNavigate(route);
	};

	return (
		<>
			<a
				href="#portal-main-content"
				className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:border focus:border-[#FF4D24] focus:bg-[#0B0B0C] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[#F4F4F0]"
			>
				Langsung ke konten utama
			</a>
			<header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0C]/90 backdrop-blur-md">
				<div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-8 px-6 lg:px-10">
					<a
						href="/"
						onClick={(event) => {
							event.preventDefault();
							handleNavClick('/');
						}}
						aria-current={activeRoute === '/' ? 'page' : undefined}
						className="font-display shrink-0 text-lg font-bold tracking-[-0.03em] whitespace-nowrap text-[#F4F4F0] transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4D24]"
					>
						sultengprov.go.id
					</a>

					<nav aria-label="Navigasi portal utama" className="hidden items-center gap-8 md:flex">
						{PORTAL_NAV_LINKS.map((link) => {
							const isActive = activeRoute === link.route;
							return (
								<a
									key={link.route}
									href={link.route}
									onClick={(event) => {
										event.preventDefault();
										handleNavClick(link.route);
									}}
									aria-current={isActive ? 'page' : undefined}
									className={`group relative shrink-0 py-1 text-sm font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4D24] ${
										isActive ? 'text-[#F4F4F0]' : 'text-[#8E8E95] hover:text-[#F4F4F0]'
									}`}
								>
									{link.label}
									<span
										aria-hidden="true"
										className={`absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-200 ease-out ${
											isActive
												? 'scale-x-100 bg-[#FF4D24]'
												: 'scale-x-0 bg-[#F4F4F0] group-hover:scale-x-100'
										}`}
									/>
								</a>
							);
						})}
					</nav>

					<div className="flex shrink-0 items-center gap-3">
						<button
							type="button"
							onClick={() => {
								setMobileMenuOpen(false);
								onOpenRequestPage();
							}}
							aria-current={activeRoute === '/ppid' ? 'page' : undefined}
							className={`inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-xs font-semibold tracking-wide whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F4F0] ${
								activeRoute === '/ppid'
									? 'bg-[#F4F4F0] text-[#0B0B0C]'
									: 'bg-[#FF4D24] text-[#0B0B0C] hover:bg-[#FF623D]'
							}`}
						>
							<span>Lapor &amp; PPID</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>

						<button
							type="button"
							aria-label={mobileMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
							aria-expanded={mobileMenuOpen}
							aria-controls="portal-mobile-nav"
							onClick={() => setMobileMenuOpen((open) => !open)}
							className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-white/15 text-[#F4F4F0] transition-colors duration-150 hover:border-white/35 md:hidden"
						>
							{mobileMenuOpen ? (
								<RiCloseLine className="h-5 w-5" aria-hidden="true" />
							) : (
								<RiMenuLine className="h-5 w-5" aria-hidden="true" />
							)}
						</button>
					</div>
				</div>

				<div
					aria-hidden="true"
					data-testid="portal-scroll-progress-bar"
					className="h-[2px] w-full origin-left bg-[#FF4D24]"
					style={{ transform: `scaleX(${scrollProgress})` }}
				/>

				{mobileMenuOpen && (
					<nav
						id="portal-mobile-nav"
						aria-label="Navigasi seluler portal"
						className="border-t border-white/10 bg-[#0B0B0C] px-6 py-5 md:hidden"
					>
						<div className="flex flex-col divide-y divide-white/10">
							<a
								href="/"
								onClick={(event) => {
									event.preventDefault();
									handleNavClick('/');
								}}
								aria-current={activeRoute === '/' ? 'page' : undefined}
								className={`font-display flex min-h-11 items-center justify-between py-3 text-lg font-medium transition-colors ${
									activeRoute === '/' ? 'text-[#FF4D24]' : 'text-[#F4F4F0] hover:text-[#FF4D24]'
								}`}
							>
								<span>Beranda</span>
								<RiArrowRightUpLine className="h-4 w-4 text-[#8E8E95]" aria-hidden="true" />
							</a>
							{PORTAL_NAV_LINKS.map((link) => {
								const isActive = activeRoute === link.route;
								return (
									<a
										key={link.route}
										href={link.route}
										onClick={(event) => {
											event.preventDefault();
											handleNavClick(link.route);
										}}
										aria-current={isActive ? 'page' : undefined}
										className={`font-display flex min-h-11 items-center justify-between py-3 text-lg font-medium transition-colors ${
											isActive ? 'text-[#FF4D24]' : 'text-[#F4F4F0] hover:text-[#FF4D24]'
										}`}
									>
										<span>{link.label}</span>
										<RiArrowRightUpLine className="h-4 w-4 text-[#8E8E95]" aria-hidden="true" />
									</a>
								);
							})}
							<a
								href="/ppid"
								onClick={(event) => {
									event.preventDefault();
									handleNavClick('/ppid');
								}}
								aria-current={activeRoute === '/ppid' ? 'page' : undefined}
								className={`font-display flex min-h-11 items-center justify-between py-3 text-lg font-medium transition-colors ${
									activeRoute === '/ppid' ? 'text-[#FF4D24]' : 'text-[#F4F4F0] hover:text-[#FF4D24]'
								}`}
							>
								<span>PPID &amp; Permohonan</span>
								<RiArrowRightUpLine className="h-4 w-4 text-[#8E8E95]" aria-hidden="true" />
							</a>
						</div>
					</nav>
				)}
			</header>
		</>
	);
}
