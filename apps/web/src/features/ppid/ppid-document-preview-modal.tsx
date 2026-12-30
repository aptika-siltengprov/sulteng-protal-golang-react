import { RiArrowRightUpLine, RiCloseLine, RiFileTextLine } from '@remixicon/react';
import { PortalModalFrame } from '@/components/portal';
import type { PpidDocument } from './model';

interface PpidDocumentPreviewModalProps {
	document: PpidDocument | null;
	onClose: () => void;
	onRequestOfficialCopy: () => void;
}

export function PpidDocumentPreviewModal({
	document,
	onClose,
	onRequestOfficialCopy
}: PpidDocumentPreviewModalProps) {
	return (
		<PortalModalFrame open={Boolean(document)} onClose={onClose} titleId="doc-preview-modal-title">
			{document && (
				<div>
					<div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
						<div className="space-y-1.5">
							<p className="text-portal-accent font-mono text-xs">
								{document.code} · {document.classification} · {document.fileSize}
							</p>
							<h2
								id="doc-preview-modal-title"
								className="font-display text-portal-fg text-xl leading-snug font-bold tracking-[-0.02em]"
							>
								{document.title}
							</h2>
						</div>
						<button
							type="button"
							aria-label="Tutup pratinjau dokumen"
							onClick={onClose}
							className="text-portal-muted hover:text-portal-fg inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 hover:border-white/35"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<div className="space-y-6 p-6">
						<div className="bg-portal-surface-hover space-y-3 border border-white/10 p-5">
							<div className="text-portal-muted flex items-center gap-2 font-mono text-xs">
								<RiFileTextLine className="text-portal-accent h-4 w-4" aria-hidden="true" />
								<span>Ringkasan Eksekutif Dokumen</span>
							</div>
							<p className="text-portal-fg-secondary text-sm leading-relaxed">{document.summary}</p>
						</div>

						<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-2">
							<div>
								<dt className="text-portal-muted">Unit Penguasa Informasi</dt>
								<dd className="text-portal-fg mt-1 font-medium">{document.unit}</dd>
							</div>
							<div>
								<dt className="text-portal-muted">Dasar Hukum Publikasi</dt>
								<dd className="text-portal-fg mt-1">{document.legalBasis}</dd>
							</div>
						</dl>

						<div className="flex flex-wrap items-center justify-end gap-3">
							<button
								type="button"
								onClick={onClose}
								className="text-portal-fg-secondary inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium hover:border-white/40"
							>
								Tutup
							</button>
							<button
								type="button"
								onClick={onRequestOfficialCopy}
								className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 cursor-pointer items-center gap-1.5 px-5 text-xs font-semibold"
							>
								<span>Ajukan Salinan Resmi PPID</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						</div>
					</div>
				</div>
			)}
		</PortalModalFrame>
	);
}
