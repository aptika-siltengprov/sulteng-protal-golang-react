import { MEDIA_KIND_FILTERS, MEDIA_TOPICS } from '../model.data';
import type { MediaKindFilter, MediaTopic } from '../model.types';

interface MediaFilterBarProps {
	mediaKind: MediaKindFilter;
	activeTopic: MediaTopic;
	videoCount: number;
	photoCount: number;
	onKindChange: (kind: MediaKindFilter) => void;
	onTopicChange: (topic: MediaTopic) => void;
}

export function MediaFilterBar({
	mediaKind,
	activeTopic,
	videoCount,
	photoCount,
	onKindChange,
	onTopicChange
}: MediaFilterBarProps) {
	return (
		<section
			aria-label="Saring media kegiatan"
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3.5 px-6 py-4 lg:flex-row lg:items-center lg:px-10">
				<div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
					<div
						role="group"
						aria-label="Pilih jenis media kegiatan"
						className="bg-portal-elevated inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto border border-white/10 p-1"
					>
						{MEDIA_KIND_FILTERS.map((kind) => {
							const isActive = mediaKind === kind;
							return (
								<button
									key={kind}
									type="button"
									aria-pressed={isActive}
									onClick={() => onKindChange(kind)}
									className={`focus-visible:outline-portal-accent h-9 shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3.5 ${
										isActive
											? 'bg-portal-accent text-portal-bg font-semibold'
											: 'text-portal-muted hover:text-portal-fg'
									}`}
								>
									{kind}
								</button>
							);
						})}
					</div>

					<div
						role="group"
						aria-label="Saring berdasarkan bidang kegiatan"
						className="bg-portal-elevated inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto border border-white/10 p-1"
					>
						{MEDIA_TOPICS.map((topic) => {
							const isActive = activeTopic === topic;
							return (
								<button
									key={topic}
									type="button"
									aria-pressed={isActive}
									onClick={() => onTopicChange(topic)}
									className={`focus-visible:outline-portal-accent h-9 shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 sm:px-3 ${
										isActive
											? 'bg-portal-fg text-portal-bg'
											: 'text-portal-muted hover:text-portal-fg'
									}`}
								>
									{topic}
								</button>
							);
						})}
					</div>
				</div>

				<p data-testid="media-count" className="text-portal-muted font-mono text-xs tabular-nums">
					Menampilkan {videoCount} video · {photoCount} album foto kegiatan
				</p>
			</div>
		</section>
	);
}
