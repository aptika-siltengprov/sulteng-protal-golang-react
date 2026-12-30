import { RiArrowRightUpLine, RiImageLine } from '@remixicon/react';
import type { ActivityPhoto } from './model';
import { ResilientImage } from '@/components/portal';
import { Reveal } from '@/components/portal';

interface MediaPhotoCardProps {
	photo: ActivityPhoto;
	delayMs: number;
	onOpen: (photoId: string) => void;
}

function MediaPhotoCard({ photo, delayMs, onOpen }: MediaPhotoCardProps) {
	return (
		<Reveal
			delayMs={delayMs}
			className="group flex flex-col justify-between gap-5 border-b border-white/10 p-6 md:odd:border-r md:odd:border-white/10 lg:p-8 lg:odd:border-r-0 lg:[&:not(:nth-child(3n))]:border-r lg:[&:not(:nth-child(3n))]:border-white/10"
		>
			<div className="space-y-4">
				<button
					type="button"
					onClick={() => onOpen(photo.id)}
					aria-label={`Buka foto kegiatan: ${photo.title}`}
					className="bg-portal-elevated focus-visible:outline-portal-accent block aspect-[16/10] w-full cursor-pointer overflow-hidden border border-white/10 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
				>
					<ResilientImage
						src={photo.image}
						alt={photo.imageAlt}
						title={photo.title}
						className="h-full w-full"
						imgClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
					/>
				</button>

				<div className="space-y-2">
					<div className="text-portal-muted flex flex-wrap items-center gap-2 font-mono text-xs">
						<span className="text-portal-accent">{photo.topic}</span>
						<span aria-hidden="true">·</span>
						<span className="tabular-nums">{photo.date}</span>
						<span aria-hidden="true">·</span>
						<span className="tabular-nums">{photo.frameCount} Foto</span>
					</div>

					<h3 className="font-display text-portal-fg text-lg leading-snug font-bold tracking-[-0.02em]">
						{photo.title}
					</h3>

					<p className="text-portal-muted text-xs leading-relaxed">{photo.caption}</p>
				</div>
			</div>

			<div className="flex items-center justify-between gap-3 border-t border-white/10 pt-4">
				<div className="min-w-0 space-y-0.5 text-xs">
					<p className="text-portal-fg-secondary truncate font-medium">{photo.location}</p>
					<p className="text-portal-muted truncate font-mono text-[11px]">
						{photo.code} · {photo.organizer}
					</p>
				</div>

				<button
					type="button"
					onClick={() => onOpen(photo.id)}
					className="text-portal-fg hover:border-portal-accent hover:bg-portal-accent hover:text-portal-bg inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 border border-white/15 px-3 text-xs font-semibold whitespace-nowrap transition-colors"
				>
					<span>Buka Foto</span>
					<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
		</Reveal>
	);
}

interface MediaPhotoGallerySectionProps {
	photos: ActivityPhoto[];
	sectionIndexLabel: string;
	onOpenPhoto: (photoId: string) => void;
}

export function MediaPhotoGallerySection({
	photos,
	sectionIndexLabel,
	onOpenPhoto
}: MediaPhotoGallerySectionProps) {
	return (
		<section aria-labelledby="foto-kegiatan-heading" className="bg-portal-bg">
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10 lg:py-14">
					<div className="space-y-2">
						<p className="text-portal-accent font-mono text-xs">
							{sectionIndexLabel} Galeri Foto Kegiatan Lapangan
						</p>
						<h2
							id="foto-kegiatan-heading"
							className="font-display text-portal-fg text-[clamp(1.75rem,3vw,2.6rem)] leading-[1.05] font-bold tracking-[-0.03em]"
						>
							Arsip foto dokumentasi resmi perangkat daerah.
						</h2>
					</div>
					<div className="text-portal-muted flex items-center gap-2 font-mono text-xs">
						<RiImageLine className="text-portal-accent h-4 w-4" aria-hidden="true" />
						<span>Klik foto untuk membuka penampil resolusi penuh</span>
					</div>
				</div>

				<div className="grid grid-cols-1 divide-y divide-white/10 md:grid-cols-2 lg:grid-cols-3 lg:divide-y-0">
					{photos.map((photo, idx) => (
						<MediaPhotoCard key={photo.id} photo={photo} delayMs={idx * 45} onOpen={onOpenPhoto} />
					))}
				</div>
			</div>
		</section>
	);
}
