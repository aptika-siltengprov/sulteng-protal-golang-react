import { RiArrowLeftSLine, RiArrowRightSLine, RiCloseLine } from '@remixicon/react';
import { useEffect } from 'react';
import { getOrientationLabel, type ArticleMediaImage } from '../model.article-blocks';
import { ResilientImage } from '../resilient-image';

interface ArticleLightboxModalProps {
	images: readonly ArticleMediaImage[];
	activeImageId: string | null;
	onSelectImageId: (id: string | null) => void;
}

export function ArticleLightboxModal({
	images,
	activeImageId,
	onSelectImageId
}: ArticleLightboxModalProps) {
	const activeIndex = activeImageId ? images.findIndex((img) => img.id === activeImageId) : -1;
	const activeImage = activeIndex >= 0 ? images[activeIndex] : null;

	useEffect(() => {
		if (!activeImage) return;
		const handleKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onSelectImageId(null);
			} else if (event.key === 'ArrowRight' && images.length > 1) {
				const nextIdx = (activeIndex + 1) % images.length;
				const next = images[nextIdx];
				if (next) onSelectImageId(next.id);
			} else if (event.key === 'ArrowLeft' && images.length > 1) {
				const prevIdx = (activeIndex - 1 + images.length) % images.length;
				const prev = images[prevIdx];
				if (prev) onSelectImageId(prev.id);
			}
		};
		window.addEventListener('keydown', handleKey);
		return () => window.removeEventListener('keydown', handleKey);
	}, [activeImage, activeIndex, images, onSelectImageId]);

	if (!activeImage) return null;

	const isPortrait = activeImage.orientation === 'portrait';

	const handleStep = (delta: -1 | 1) => {
		if (images.length <= 1) return;
		const nextIdx = (activeIndex + delta + images.length) % images.length;
		const next = images[nextIdx];
		if (next) onSelectImageId(next.id);
	};

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm sm:p-6"
			role="dialog"
			aria-modal="true"
			aria-labelledby="article-lightbox-title"
			onClick={(event) => {
				if (event.target === event.currentTarget) {
					onSelectImageId(null);
				}
			}}
		>
			<div className="bg-portal-bg text-portal-fg max-h-[92vh] w-full max-w-5xl overflow-y-auto border border-white/15 shadow-2xl">
				<div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
					<div className="space-y-1">
						<p className="text-portal-muted font-mono text-xs tabular-nums">
							<span className="text-portal-accent">
								{String(activeIndex + 1).padStart(2, '0')} /{' '}
								{String(images.length).padStart(2, '0')}
							</span>{' '}
							· {activeImage.figureLabel ?? getOrientationLabel(activeImage.orientation)}
							{activeImage.credit ? ` · ${activeImage.credit}` : ''}
						</p>
						<h2
							id="article-lightbox-title"
							className="font-display text-portal-fg text-lg leading-snug font-bold tracking-[-0.02em] sm:text-xl"
						>
							{activeImage.title ?? activeImage.alt}
						</h2>
					</div>

					<button
						type="button"
						aria-label="Tutup penampil gambar"
						onClick={() => onSelectImageId(null)}
						className="text-portal-muted hover:text-portal-fg inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 transition-colors hover:border-white/40"
					>
						<RiCloseLine className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<div className="space-y-4 p-5 sm:p-6">
					<div className="bg-portal-bg-deep flex w-full items-center justify-center border border-white/10 p-3 sm:p-5">
						{isPortrait ? (
							<div className="bg-portal-elevated aspect-[3/4] h-[54vh] max-h-[560px] w-auto overflow-hidden border border-white/10">
								<ResilientImage
									src={activeImage.src}
									alt={activeImage.alt}
									title={activeImage.title ?? activeImage.alt}
									className="h-full w-full"
									imgClassName="bg-portal-bg object-contain"
								/>
							</div>
						) : (
							<div className="bg-portal-elevated aspect-[16/9] max-h-[56vh] w-full overflow-hidden">
								<ResilientImage
									src={activeImage.src}
									alt={activeImage.alt}
									title={activeImage.title ?? activeImage.alt}
									className="h-full w-full"
									imgClassName="bg-portal-bg-deep object-contain"
								/>
							</div>
						)}
					</div>

					{activeImage.caption && (
						<p className="text-portal-fg-secondary text-sm leading-relaxed">
							{activeImage.caption}
						</p>
					)}

					<div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
						<div className="flex items-center gap-2">
							{images.length > 1 && (
								<>
									<button
										type="button"
										aria-label="Gambar sebelumnya"
										onClick={() => handleStep(-1)}
										className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap transition-colors"
									>
										<RiArrowLeftSLine className="h-4 w-4" aria-hidden="true" />
										<span>Sebelumnya</span>
									</button>
									<button
										type="button"
										aria-label="Gambar berikutnya"
										onClick={() => handleStep(1)}
										className="text-portal-fg hover:border-portal-accent hover:text-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap transition-colors"
									>
										<span>Berikutnya</span>
										<RiArrowRightSLine className="h-4 w-4" aria-hidden="true" />
									</button>
								</>
							)}
						</div>

						<button
							type="button"
							onClick={() => onSelectImageId(null)}
							className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 shrink-0 cursor-pointer items-center px-5 text-xs font-semibold whitespace-nowrap transition-colors"
						>
							Tutup Penampil
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
