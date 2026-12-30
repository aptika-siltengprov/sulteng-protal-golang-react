import { RiArrowRightUpLine, RiCheckboxCircleLine, RiCloseLine } from '@remixicon/react';
import { PortalModalFrame, ResilientImage } from '@/components/portal';
import {
	computeBudgetUtilization,
	formatBillionRupiah,
	type ApbdSector,
	type JdihRegulation,
	type UmkmProduct
} from './model';

interface RegulationDetailModalProps {
	regulation: JdihRegulation | null;
	onClose: () => void;
	onOpenPpidRequest: () => void;
}

export function RegulationDetailModal({
	regulation,
	onClose,
	onOpenPpidRequest
}: RegulationDetailModalProps) {
	return (
		<PortalModalFrame open={Boolean(regulation)} onClose={onClose} titleId="reg-modal-title">
			{regulation && (
				<div>
					<div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
						<div className="space-y-1.5">
							<p className="text-portal-accent font-mono text-xs">
								JDIH · {regulation.number} · {regulation.status}
							</p>
							<h2
								id="reg-modal-title"
								className="font-display text-portal-fg text-xl leading-snug font-bold tracking-[-0.02em] sm:text-2xl"
							>
								{regulation.title}
							</h2>
						</div>
						<button
							type="button"
							aria-label="Tutup detail regulasi JDIH"
							onClick={onClose}
							className="text-portal-muted hover:text-portal-fg inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 hover:border-white/35"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<div className="space-y-6 p-6">
						<p className="text-portal-fg-secondary text-sm leading-relaxed">{regulation.summary}</p>

						<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-3">
							<div>
								<dt className="text-portal-muted">Jenis &amp; Tahun</dt>
								<dd className="text-portal-fg mt-1 font-mono">
									{regulation.type} · {regulation.year}
								</dd>
							</div>
							<div>
								<dt className="text-portal-muted">Status Berlaku</dt>
								<dd className="text-portal-fg mt-1 font-medium">{regulation.effectiveDate}</dd>
							</div>
							<div>
								<dt className="text-portal-muted">Unit Pemrakarsa</dt>
								<dd className="text-portal-fg-secondary mt-1">{regulation.unit}</dd>
							</div>
						</dl>

						<div className="space-y-3">
							<h3 className="text-portal-accent font-mono text-xs">
								Pokok Ketentuan dalam Bahasa Ringkas (HTML Terbuka)
							</h3>
							<ul className="space-y-2.5">
								{regulation.keyPoints.map((point, idx) => (
									<li
										key={point}
										className="text-portal-fg-secondary flex items-baseline gap-3 text-sm"
									>
										<span className="text-portal-accent font-mono text-xs tabular-nums">
											0{idx + 1}.
										</span>
										<span className="leading-relaxed">{point}</span>
									</li>
								))}
							</ul>
						</div>

						<div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-5">
							<button
								type="button"
								onClick={onClose}
								className="text-portal-fg-secondary inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium hover:border-white/40"
							>
								Tutup
							</button>
							<button
								type="button"
								onClick={onOpenPpidRequest}
								className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 cursor-pointer items-center gap-1.5 px-5 text-xs font-semibold"
							>
								<span>Minta Naskah Lengkap / Beri Masukan</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						</div>
					</div>
				</div>
			)}
		</PortalModalFrame>
	);
}

interface UmkmDetailModalProps {
	product: UmkmProduct | null;
	onClose: () => void;
	onRequestConnection: () => void;
}

export function UmkmDetailModal({ product, onClose, onRequestConnection }: UmkmDetailModalProps) {
	return (
		<PortalModalFrame open={Boolean(product)} onClose={onClose} titleId="umkm-modal-title">
			{product && (
				<div>
					<div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
						<div className="space-y-1.5">
							<p className="text-portal-accent font-mono text-xs">
								{product.code} · {product.category} · {product.region}
							</p>
							<h2
								id="umkm-modal-title"
								className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em]"
							>
								{product.name}
							</h2>
						</div>
						<button
							type="button"
							aria-label="Tutup detail produk UMKM"
							onClick={onClose}
							className="text-portal-muted hover:text-portal-fg inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 hover:border-white/35"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<div className="space-y-6 p-6">
						{product.image && (
							<div className="aspect-[16/9] w-full overflow-hidden border border-white/10">
								<ResilientImage
									src={product.image}
									alt={product.imageAlt ?? product.name}
									title={product.name}
									className="h-full w-full"
								/>
							</div>
						)}

						<p className="text-portal-fg-secondary text-sm leading-relaxed">
							{product.description}
						</p>

						<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-3">
							<div>
								<dt className="text-portal-muted">Produsen / Koperasi</dt>
								<dd className="text-portal-fg mt-1 font-medium">{product.producer}</dd>
							</div>
							<div>
								<dt className="text-portal-muted">Legalitas &amp; Kurasi</dt>
								<dd className="text-portal-fg mt-1">{product.nibStatus}</dd>
							</div>
							<div>
								<dt className="text-portal-muted">Kisaran Harga</dt>
								<dd className="text-portal-fg mt-1 font-mono tabular-nums">{product.priceRange}</dd>
							</div>
						</dl>

						<div className="flex flex-wrap items-center justify-between gap-4">
							<span className="text-portal-muted font-mono text-xs">
								Direktori Resmi: {product.contactHandle}
							</span>
							<div className="flex items-center gap-3">
								<button
									type="button"
									onClick={onClose}
									className="text-portal-fg-secondary inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium hover:border-white/40"
								>
									Tutup
								</button>
								<button
									type="button"
									onClick={onRequestConnection}
									className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 cursor-pointer items-center gap-1.5 px-5 text-xs font-semibold"
								>
									<span>Hubungi Pembina UMKM</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						</div>
					</div>
				</div>
			)}
		</PortalModalFrame>
	);
}

interface ApbdSectorDocModalProps {
	sectorDoc: ApbdSector | null;
	onClose: () => void;
	onRequestOfficialCopy: () => void;
}

export function ApbdSectorDocModal({
	sectorDoc,
	onClose,
	onRequestOfficialCopy
}: ApbdSectorDocModalProps) {
	return (
		<PortalModalFrame open={Boolean(sectorDoc)} onClose={onClose} titleId="doc-preview-modal-title">
			{sectorDoc && (
				<div>
					<div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
						<div className="space-y-1.5">
							<p className="text-portal-accent font-mono text-xs">
								{sectorDoc.documentRef} · Realisasi APBD 2026
							</p>
							<h2
								id="doc-preview-modal-title"
								className="font-display text-portal-fg text-xl leading-snug font-bold tracking-[-0.02em]"
							>
								{sectorDoc.title}
							</h2>
						</div>
						<button
							type="button"
							aria-label="Tutup ringkasan DPA"
							onClick={onClose}
							className="text-portal-muted hover:text-portal-fg inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 hover:border-white/35"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<div className="space-y-6 p-6">
						<div className="bg-portal-surface-hover text-portal-fg-secondary flex items-center gap-2.5 border border-white/10 px-4 py-3 text-xs">
							<RiCheckboxCircleLine
								className="text-portal-accent h-4 w-4 shrink-0"
								aria-hidden="true"
							/>
							<span>{sectorDoc.auditNote}</span>
						</div>

						<dl className="grid grid-cols-3 gap-4 border-y border-white/10 py-4 text-xs">
							<div>
								<dt className="text-portal-muted">Pagu 2026</dt>
								<dd className="text-portal-fg mt-1 font-mono text-base font-semibold tabular-nums">
									{formatBillionRupiah(sectorDoc.allocatedBillion)}
								</dd>
							</div>
							<div>
								<dt className="text-portal-muted">Realisasi</dt>
								<dd className="text-portal-fg mt-1 font-mono text-base font-semibold tabular-nums">
									{formatBillionRupiah(sectorDoc.realizedBillion)}
								</dd>
							</div>
							<div>
								<dt className="text-portal-muted">Serapan</dt>
								<dd className="text-portal-accent mt-1 font-mono text-base font-semibold tabular-nums">
									{computeBudgetUtilization(sectorDoc.realizedBillion, sectorDoc.allocatedBillion)
										.toFixed(1)
										.replace('.', ',')}
									%
								</dd>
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
								<span>Minta Rincian RKA/DPA Lengkap</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						</div>
					</div>
				</div>
			)}
		</PortalModalFrame>
	);
}
