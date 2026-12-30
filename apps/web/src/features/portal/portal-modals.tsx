import {
	RiArrowRightUpLine,
	RiCheckboxCircleLine,
	RiCloseLine,
	RiFileTextLine,
	RiShieldCheckLine
} from '@remixicon/react';
import { useEffect, useState, type ReactNode } from 'react';
import { computeBudgetUtilization, formatBillionRupiah } from './model';
import { SERVICE_CHARTER_STATEMENT } from './model.civic-data';
import type {
	AgendaItem,
	ApbdSector,
	JdihRegulation,
	PpidDocument,
	PublicServiceItem,
	UmkmProduct
} from './model.types';
import { ResilientImage } from './resilient-image';

interface BaseModalProps {
	open: boolean;
	onClose: () => void;
	titleId: string;
	children: ReactNode;
}

function PortalModalFrame({ open, onClose, titleId, children }: BaseModalProps) {
	useEffect(() => {
		if (!open) return;
		const handleKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose();
			}
		};
		window.addEventListener('keydown', handleKey);
		return () => window.removeEventListener('keydown', handleKey);
	}, [open, onClose]);

	if (!open) return null;

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
			role="dialog"
			aria-modal="true"
			aria-labelledby={titleId}
			onClick={(event) => {
				if (event.target === event.currentTarget) {
					onClose();
				}
			}}
		>
			<div className="bg-portal-bg text-portal-fg max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-white/15 shadow-2xl">
				{children}
			</div>
		</div>
	);
}

interface ServiceDetailModalProps {
	service: PublicServiceItem | null;
	onClose: () => void;
	onProceedToForm: (requestType: string) => void;
}

function ServiceDetailModalBody({
	service,
	onClose,
	onProceedToForm
}: {
	service: PublicServiceItem;
	onClose: () => void;
	onProceedToForm: (requestType: string) => void;
}) {
	const [checkedReqs, setCheckedReqs] = useState<Record<string, boolean>>({});

	const toggleRequirement = (req: string) => {
		setCheckedReqs((prev) => ({ ...prev, [req]: !prev[req] }));
	};

	const readyCount = service.requirements.filter((req) => checkedReqs[req]).length;

	return (
		<div>
			<div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
				<div className="space-y-1.5">
					<p className="text-portal-accent font-mono text-xs">
						{service.index}. {service.lifeEvent} · {service.jurisdiction}
					</p>
					<h2
						id="service-modal-title"
						className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em]"
					>
						{service.title}
					</h2>
					<p className="text-portal-muted text-xs">{service.agency}</p>
				</div>
				<button
					type="button"
					aria-label="Tutup detail layanan"
					onClick={onClose}
					className="text-portal-muted hover:text-portal-fg inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 hover:border-white/35"
				>
					<RiCloseLine className="h-4 w-4" aria-hidden="true" />
				</button>
			</div>

			<div className="space-y-6 p-6">
				<p className="text-portal-fg-secondary text-sm leading-relaxed">{service.summary}</p>

				<div className="bg-portal-elevated border border-white/10 p-4 text-xs">
					<p className="text-portal-accent font-mono text-[11px]">
						Pembagian Kewenangan · {service.jurisdiction}
					</p>
					<p className="text-portal-fg-secondary mt-1 leading-relaxed">
						{service.jurisdictionNote}
					</p>
				</div>

				<div className="space-y-2">
					<p className="text-portal-muted font-mono text-xs">
						Standar Pelayanan Wajib (UU No. 25 Tahun 2009 Pasal 21 · HTML Terbuka)
					</p>
					<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-2">
						<div>
							<dt className="text-portal-accent font-mono text-[11px]">
								03. Jangka Waktu Penyelesaian (SLA)
							</dt>
							<dd className="text-portal-fg mt-1 font-medium tabular-nums">{service.sla}</dd>
						</div>
						<div>
							<dt className="text-portal-accent font-mono text-[11px]">04. Biaya / Tarif Resmi</dt>
							<dd className="text-portal-fg mt-1 font-medium">{service.fee}</dd>
						</div>
						<div>
							<dt className="text-portal-accent font-mono text-[11px]">
								05. Produk Layanan (Hasil Akhir)
							</dt>
							<dd className="text-portal-fg-secondary mt-1">{service.serviceProduct}</dd>
						</div>
						<div>
							<dt className="text-portal-accent font-mono text-[11px]">
								06. Kanal Akses &amp; Pengaduan
							</dt>
							<dd className="text-portal-fg-secondary mt-1">
								{service.channel} · {service.complaintChannel}
							</dd>
						</div>
					</dl>
				</div>

				<div className="space-y-3">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h3 className="text-portal-accent font-mono text-xs">
							01. Persyaratan Dokumen (Daftar Periksa Mandiri)
						</h3>
						<span
							data-testid="service-checklist-counter"
							className="text-portal-muted font-mono text-xs tabular-nums"
						>
							{readyCount} / {service.requirements.length} berkas siap
						</span>
					</div>
					<ul className="divide-y divide-white/10 border-y border-white/10">
						{service.requirements.map((req, idx) => {
							const checked = Boolean(checkedReqs[req]);
							const checkboxId = `req-${service.id}-${idx}`;
							return (
								<li key={req} className="py-2.5">
									<label
										htmlFor={checkboxId}
										className="flex cursor-pointer items-start gap-3 text-sm"
									>
										<input
											id={checkboxId}
											type="checkbox"
											checked={checked}
											onChange={() => toggleRequirement(req)}
											className="accent-portal-accent mt-1 h-4 w-4 shrink-0 cursor-pointer"
										/>
										<span
											className={
												checked ? 'text-portal-muted line-through' : 'text-portal-fg-secondary'
											}
										>
											{req}
										</span>
									</label>
								</li>
							);
						})}
					</ul>
				</div>

				<div className="space-y-3">
					<h3 className="text-portal-accent font-mono text-xs">
						02. Sistem, Mekanisme &amp; Prosedur Langkah-demi-Langkah
					</h3>
					<ol className="space-y-2.5">
						{service.procedures.map((step, idx) => (
							<li key={step} className="text-portal-fg-secondary flex items-baseline gap-3 text-sm">
								<span className="text-portal-accent shrink-0 font-mono text-xs tabular-nums">
									Langkah 0{idx + 1}.
								</span>
								<span className="leading-relaxed">{step}</span>
							</li>
						))}
					</ol>
				</div>

				<div className="bg-portal-surface-hover text-portal-fg-muted flex items-start gap-2.5 border border-white/10 p-4 text-xs">
					<RiShieldCheckLine
						className="text-portal-accent mt-0.5 h-4 w-4 shrink-0"
						aria-hidden="true"
					/>
					<span>
						<strong className="text-portal-fg">Maklumat Pelayanan:</strong>{' '}
						{SERVICE_CHARTER_STATEMENT.pledge}
					</span>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
					<button
						type="button"
						onClick={() => onProceedToForm('Pengaduan Layanan Publik (SP4N)')}
						className="text-portal-fg-secondary hover:border-portal-accent hover:text-portal-accent inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium"
					>
						Laporkan Kendala / Pungli
					</button>
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={onClose}
							className="text-portal-fg-secondary inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium hover:border-white/40"
						>
							Tutup
						</button>
						<button
							type="button"
							onClick={() =>
								onProceedToForm(
									service.category === 'Pengaduan'
										? 'Pengaduan Layanan Publik (SP4N)'
										: 'Konsultasi Perizinan & UMKM'
								)
							}
							className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 cursor-pointer items-center gap-1.5 px-5 text-xs font-semibold"
						>
							<span>Ajukan / Tanya Petugas</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}

export function ServiceDetailModal({ service, onClose, onProceedToForm }: ServiceDetailModalProps) {
	return (
		<PortalModalFrame open={Boolean(service)} onClose={onClose} titleId="service-modal-title">
			{service && (
				<ServiceDetailModalBody
					key={service.id}
					service={service}
					onClose={onClose}
					onProceedToForm={onProceedToForm}
				/>
			)}
		</PortalModalFrame>
	);
}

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

interface AgendaDetailModalProps {
	agenda: AgendaItem | null;
	onClose: () => void;
	onRegisterInterest: () => void;
}

export function AgendaDetailModal({ agenda, onClose, onRegisterInterest }: AgendaDetailModalProps) {
	return (
		<PortalModalFrame open={Boolean(agenda)} onClose={onClose} titleId="agenda-modal-title">
			{agenda && (
				<div>
					<div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
						<div className="space-y-1.5">
							<p className="text-portal-accent font-mono text-xs">
								Agenda Daerah · {agenda.date} {agenda.month} 2026
							</p>
							<h2
								id="agenda-modal-title"
								className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em]"
							>
								{agenda.title}
							</h2>
						</div>
						<button
							type="button"
							aria-label="Tutup detail agenda"
							onClick={onClose}
							className="text-portal-muted hover:text-portal-fg inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 hover:border-white/35"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<div className="space-y-6 p-6">
						<p className="text-portal-fg-secondary text-sm leading-relaxed">{agenda.description}</p>
						<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-3">
							<div>
								<dt className="text-portal-muted">Lokasi</dt>
								<dd className="text-portal-fg mt-1 font-medium">{agenda.location}</dd>
							</div>
							<div>
								<dt className="text-portal-muted">Penyelenggara</dt>
								<dd className="text-portal-fg mt-1">{agenda.organizer}</dd>
							</div>
							<div>
								<dt className="text-portal-muted">Kuota</dt>
								<dd className="text-portal-fg mt-1 font-mono">{agenda.quota}</dd>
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
								onClick={onRegisterInterest}
								className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 cursor-pointer items-center gap-1.5 px-5 text-xs font-semibold"
							>
								<span>Daftar Partisipasi</span>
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

interface DocumentPreviewModalProps {
	document: PpidDocument | null;
	sectorDoc: ApbdSector | null;
	onClose: () => void;
	onRequestOfficialCopy: () => void;
}

export function DocumentPreviewModal({
	document,
	sectorDoc,
	onClose,
	onRequestOfficialCopy
}: DocumentPreviewModalProps) {
	const isOpen = Boolean(document || sectorDoc);

	return (
		<PortalModalFrame open={isOpen} onClose={onClose} titleId="doc-preview-modal-title">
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

			{!document && sectorDoc && (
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
