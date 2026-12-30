import { RiArrowRightSLine } from '@remixicon/react';
import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';

interface PortalPageHeroProps {
	indexLabel: string;
	breadcrumbLabel: string;
	eyebrow: string;
	mutedHeadline: string;
	primaryHeadline: string;
	description: string;
	aside?: ReactNode;
}

export function PortalPageHero({
	indexLabel,
	breadcrumbLabel,
	eyebrow,
	mutedHeadline,
	primaryHeadline,
	description,
	aside
}: PortalPageHeroProps) {
	return (
		<section className="bg-portal-bg relative border-b border-white/10">
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-6 py-3.5 lg:px-10">
					<nav aria-label="Breadcrumb" className="flex items-center gap-2 font-mono text-xs">
						<Link
							to="/"
							className="text-portal-muted hover:text-portal-fg focus-visible:outline-portal-accent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
						>
							Beranda
						</Link>
						<RiArrowRightSLine className="text-portal-dim h-3.5 w-3.5" aria-hidden="true" />
						<span className="text-portal-fg" aria-current="page">
							{breadcrumbLabel}
						</span>
					</nav>
					<p className="text-portal-muted font-mono text-xs">{indexLabel}</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="hero-enter order-2 flex flex-col justify-between gap-5 border-b border-white/10 px-6 py-7 lg:order-1 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-10 lg:py-9">
						<div className="space-y-3">
							<p className="text-portal-accent font-mono text-xs">{eyebrow}</p>
							<p className="text-portal-muted max-w-md text-sm leading-relaxed">{description}</p>
						</div>
						{aside && <div className="border-t border-white/10 pt-4">{aside}</div>}
					</div>

					<div className="hero-enter-delay-1 order-1 flex flex-col justify-end px-6 py-7 lg:order-2 lg:col-span-7 lg:px-12 lg:py-9">
						<h1 className="font-display text-[clamp(1.95rem,3.2vw,3rem)] leading-[1.03] font-bold tracking-[-0.035em] [text-wrap:balance]">
							<span className="text-portal-subtle">{mutedHeadline} </span>
							<span className="text-portal-fg">{primaryHeadline}</span>
						</h1>
					</div>
				</div>

				<div className="relative border-t border-white/10">
					<div
						aria-hidden="true"
						className="bg-portal-bg pointer-events-none absolute top-0 left-[41.6667%] hidden h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center font-mono text-base font-light text-white/50 select-none lg:flex"
					>
						+
					</div>
				</div>
			</div>
		</section>
	);
}
