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
		<section aria-label="Saring media kegiatan" className="border-b border-white/10 bg-[#0E0E11]">
			<div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-3.5 px-6 py-4 lg:flex-row lg:items-center lg:px-10">
				<div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
					<div
						role="group"
						aria-label="Pilih jenis media kegiatan"
						className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto border border-white/10 bg-[#131316] p-1"
					>
						{MEDIA_KIND_FILTERS.map((kind) => {
							const isActive = mediaKind === kind;
							return (
								<button
									key={kind}
									type="button"
									aria-pressed={isActive}
									onClick={() => onKindChange(kind)}
									className={`h-9 shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] sm:px-3.5 ${
										isActive
											? 'bg-[#FF4D24] font-semibold text-[#0B0B0C]'
											: 'text-[#8E8E95] hover:text-[#F4F4F0]'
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
						className="inline-flex w-fit max-w-full items-center gap-1 overflow-x-auto border border-white/10 bg-[#131316] p-1"
					>
						{MEDIA_TOPICS.map((topic) => {
							const isActive = activeTopic === topic;
							return (
								<button
									key={topic}
									type="button"
									aria-pressed={isActive}
									onClick={() => onTopicChange(topic)}
									className={`h-9 shrink-0 cursor-pointer px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] sm:px-3 ${
										isActive ? 'bg-[#F4F4F0] text-[#0B0B0C]' : 'text-[#8E8E95] hover:text-[#F4F4F0]'
									}`}
								>
									{topic}
								</button>
							);
						})}
					</div>
				</div>

				<p data-testid="media-count" className="font-mono text-xs text-[#8E8E95] tabular-nums">
					Menampilkan {videoCount} video · {photoCount} album foto kegiatan
				</p>
			</div>
		</section>
	);
}
