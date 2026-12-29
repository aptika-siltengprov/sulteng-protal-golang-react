import { RiFileTextLine } from '@remixicon/react';
import { useMemo, useState } from 'react';
import { filterByCategory } from '../model';
import { PPID_CLASSIFICATIONS, PPID_DOCUMENTS } from '../model.data';
import type { PpidClassification, PpidDocument } from '../model.types';

interface PpidDocumentRowProps {
	doc: PpidDocument;
	onSelect: (doc: PpidDocument) => void;
}

function PpidDocumentRow({ doc, onSelect }: PpidDocumentRowProps) {
	return (
		<div className="grid grid-cols-1 gap-4 px-6 py-6 transition-colors hover:bg-[#111114] lg:grid-cols-12 lg:items-center lg:px-10">
			<div className="space-y-1 lg:col-span-2">
				<p className="font-mono text-xs font-medium text-[#FF4D24] tabular-nums">{doc.code}</p>
				<p className="font-mono text-xs text-[#8E8E95] tabular-nums">
					{doc.year} · HTML &amp; {doc.fileSize}
				</p>
			</div>

			<div className="space-y-1 lg:col-span-6">
				<h3 className="font-display text-base leading-snug font-semibold text-[#F4F4F0] sm:text-lg">
					{doc.title}
				</h3>
				<p className="text-xs leading-relaxed text-[#8E8E95]">{doc.summary}</p>
			</div>

			<div className="space-y-0.5 text-xs lg:col-span-2">
				<p className="font-medium text-[#D4D4D8]">{doc.classification}</p>
				<p className="text-[#8E8E95]">{doc.unit}</p>
			</div>

			<div className="flex lg:col-span-2 lg:justify-end">
				<button
					type="button"
					onClick={() => onSelect(doc)}
					className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
				>
					<RiFileTextLine className="h-3.5 w-3.5" aria-hidden="true" />
					<span>Baca Ringkasan</span>
				</button>
			</div>
		</div>
	);
}

interface PpidDocumentsSectionProps {
	onSelectDocument: (doc: PpidDocument) => void;
}

export function PpidDocumentsSection({ onSelectDocument }: PpidDocumentsSectionProps) {
	const [activeClassification, setActiveClassification] =
		useState<PpidClassification>('Semua Dokumen');

	const visibleDocuments = useMemo(
		() => filterByCategory(PPID_DOCUMENTS, activeClassification, 'Semua Dokumen'),
		[activeClassification]
	);

	return (
		<section
			id="ppid"
			aria-labelledby="ppid-heading"
			className="scroll-mt-16 border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-8 border-b border-white/10 px-6 py-14 lg:flex-row lg:items-end lg:px-10 lg:py-16">
					<div className="max-w-xl space-y-3">
						<p className="font-mono text-xs text-[#8E8E95]">
							02. Daftar Informasi Publik (DIP) · 4 Klasifikasi PerKI No. 1 Tahun 2021
						</p>
						<h2
							id="ppid-heading"
							className="font-display text-[clamp(2rem,3.5vw,3rem)] leading-[1.03] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
						>
							Arsip Informasi Berkala, Setiap Saat, Serta-Merta &amp; Dikecualikan.
						</h2>
					</div>

					<div className="flex flex-col items-start gap-3 lg:shrink-0 lg:items-end">
						<div
							role="group"
							aria-label="Saring dokumen PPID berdasarkan klasifikasi"
							className="inline-flex flex-wrap items-center gap-1 border border-white/10 bg-[#131316] p-1"
						>
							{PPID_CLASSIFICATIONS.map((classification) => {
								const isActive = activeClassification === classification;
								return (
									<button
										key={classification}
										type="button"
										aria-pressed={isActive}
										onClick={() => setActiveClassification(classification)}
										className={`h-9 shrink-0 cursor-pointer px-3 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] ${
											isActive
												? 'bg-[#F4F4F0] font-semibold text-[#0B0B0C]'
												: 'text-[#8E8E95] hover:text-[#F4F4F0]'
										}`}
									>
										{classification}
									</button>
								);
							})}
						</div>
						<p className="font-mono text-xs text-[#8E8E95] tabular-nums">
							{visibleDocuments.length} dokumen terklasifikasi tersedia dalam ringkasan HTML
						</p>
					</div>
				</div>

				<div className="divide-y divide-white/10">
					{visibleDocuments.map((doc) => (
						<PpidDocumentRow key={doc.id} doc={doc} onSelect={onSelectDocument} />
					))}
				</div>
			</div>
		</section>
	);
}
