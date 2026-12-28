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
	NewsArticle,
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
			<div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto border border-white/15 bg-[#0B0B0C] text-[#F4F4F0] shadow-2xl">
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
					<p className="font-mono text-xs text-[#FF4D24]">
						{service.index}. {service.lifeEvent} · {service.jurisdiction}
					</p>
					<h2
						id="service-modal-title"
						className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]"
					>
						{service.title}
					</h2>
					<p className="text-xs text-[#8E8E95]">{service.agency}</p>
				</div>
				<button
					type="button"
					aria-label="Tutup detail layanan"
					onClick={onClose}
					className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#8E8E95] hover:border-white/35 hover:text-[#F4F4F0]"
				>
					<RiCloseLine className="h-4 w-4" aria-hidden="true" />
				</button>
			</div>

			<div className="space-y-6 p-6">
				<p className="text-sm leading-relaxed text-[#D4D4D8]">{service.summary}</p>

				<div className="border border-white/10 bg-[#131316] p-4 text-xs">
					<p className="font-mono text-[11px] text-[#FF4D24]">
						Pembagian Kewenangan · {service.jurisdiction}
					</p>
					<p className="mt-1 leading-relaxed text-[#D4D4D8]">{service.jurisdictionNote}</p>
				</div>

				<div className="space-y-2">
					<p className="font-mono text-xs text-[#8E8E95]">
						Standar Pelayanan Wajib (UU No. 25 Tahun 2009 Pasal 21 · HTML Terbuka)
					</p>
					<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-2">
						<div>
							<dt className="font-mono text-[11px] text-[#FF4D24]">
								03. Jangka Waktu Penyelesaian (SLA)
							</dt>
							<dd className="mt-1 font-medium text-[#F4F4F0] tabular-nums">{service.sla}</dd>
						</div>
						<div>
							<dt className="font-mono text-[11px] text-[#FF4D24]">04. Biaya / Tarif Resmi</dt>
							<dd className="mt-1 font-medium text-[#F4F4F0]">{service.fee}</dd>
						</div>
						<div>
							<dt className="font-mono text-[11px] text-[#FF4D24]">
								05. Produk Layanan (Hasil Akhir)
							</dt>
							<dd className="mt-1 text-[#D4D4D8]">{service.serviceProduct}</dd>
						</div>
						<div>
							<dt className="font-mono text-[11px] text-[#FF4D24]">
								06. Kanal Akses &amp; Pengaduan
							</dt>
							<dd className="mt-1 text-[#D4D4D8]">
								{service.channel} · {service.complaintChannel}
							</dd>
						</div>
					</dl>
				</div>

				<div className="space-y-3">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h3 className="font-mono text-xs text-[#FF4D24]">
							01. Persyaratan Dokumen (Daftar Periksa Mandiri)
						</h3>
						<span
							data-testid="service-checklist-counter"
							className="font-mono text-xs text-[#8E8E95] tabular-nums"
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
											className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#FF4D24]"
										/>
										<span className={checked ? 'text-[#8E8E95] line-through' : 'text-[#D4D4D8]'}>
											{req}
										</span>
									</label>
								</li>
							);
						})}
					</ul>
				</div>

				<div className="space-y-3">
					<h3 className="font-mono text-xs text-[#FF4D24]">
						02. Sistem, Mekanisme &amp; Prosedur Langkah-demi-Langkah
					</h3>
					<ol className="space-y-2.5">
						{service.procedures.map((step, idx) => (
							<li key={step} className="flex items-baseline gap-3 text-sm text-[#D4D4D8]">
								<span className="shrink-0 font-mono text-xs text-[#FF4D24] tabular-nums">
									Langkah 0{idx + 1}.
								</span>
								<span className="leading-relaxed">{step}</span>
							</li>
						))}
					</ol>
				</div>

				<div className="flex items-start gap-2.5 border border-white/10 bg-[#111114] p-4 text-xs text-[#A1A1AA]">
					<RiShieldCheckLine
						className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D24]"
						aria-hidden="true"
					/>
					<span>
						<strong className="text-[#F4F4F0]">Maklumat Pelayanan:</strong>{' '}
						{SERVICE_CHARTER_STATEMENT.pledge}
					</span>
				</div>

				<div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5">
					<button
						type="button"
						onClick={() => onProceedToForm('Pengaduan Layanan Publik (SP4N)')}
						className="inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium text-[#D4D4D8] hover:border-[#FF4D24] hover:text-[#FF4D24]"
					>
						Laporkan Kendala / Pungli
					</button>
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={onClose}
							className="inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium text-[#D4D4D8] hover:border-white/40"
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
							className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-5 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FF623D]"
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
							<p className="font-mono text-xs text-[#FF4D24]">
								JDIH · {regulation.number} · {regulation.status}
							</p>
							<h2
								id="reg-modal-title"
								className="font-display text-xl leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-2xl"
							>
								{regulation.title}
							</h2>
						</div>
						<button
							type="button"
							aria-label="Tutup detail regulasi JDIH"
							onClick={onClose}
							className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#8E8E95] hover:border-white/35 hover:text-[#F4F4F0]"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<div className="space-y-6 p-6">
						<p className="text-sm leading-relaxed text-[#D4D4D8]">{regulation.summary}</p>

						<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-3">
							<div>
								<dt className="text-[#8E8E95]">Jenis &amp; Tahun</dt>
								<dd className="mt-1 font-mono text-[#F4F4F0]">
									{regulation.type} · {regulation.year}
								</dd>
							</div>
							<div>
								<dt className="text-[#8E8E95]">Status Berlaku</dt>
								<dd className="mt-1 font-medium text-[#F4F4F0]">{regulation.effectiveDate}</dd>
							</div>
							<div>
								<dt className="text-[#8E8E95]">Unit Pemrakarsa</dt>
								<dd className="mt-1 text-[#D4D4D8]">{regulation.unit}</dd>
							</div>
						</dl>

						<div className="space-y-3">
							<h3 className="font-mono text-xs text-[#FF4D24]">
								Pokok Ketentuan dalam Bahasa Ringkas (HTML Terbuka)
							</h3>
							<ul className="space-y-2.5">
								{regulation.keyPoints.map((point, idx) => (
									<li key={point} className="flex items-baseline gap-3 text-sm text-[#D4D4D8]">
										<span className="font-mono text-xs text-[#FF4D24] tabular-nums">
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
								className="inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium text-[#D4D4D8] hover:border-white/40"
							>
								Tutup
							</button>
							<button
								type="button"
								onClick={onOpenPpidRequest}
								className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-5 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FF623D]"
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

interface ArticleReaderModalProps {
	article: NewsArticle | null;
	onClose: () => void;
}

export function ArticleReaderModal({ article, onClose }: ArticleReaderModalProps) {
	return (
		<PortalModalFrame open={Boolean(article)} onClose={onClose} titleId="article-modal-title">
			{article && (
				<div>
					<div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
						<div className="space-y-2">
							<p className="font-mono text-xs text-[#8E8E95]">
								<span className="text-[#FF4D24]">{article.category}</span> · {article.date} ·{' '}
								{article.readTime} · {article.author}
							</p>
							<h2
								id="article-modal-title"
								className="font-display text-2xl leading-snug font-bold tracking-[-0.025em] text-[#F4F4F0]"
							>
								{article.title}
							</h2>
						</div>
						<button
							type="button"
							aria-label="Tutup pembaca berita"
							onClick={onClose}
							className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#8E8E95] hover:border-white/35 hover:text-[#F4F4F0]"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<div className="space-y-6 p-6">
						{article.image && (
							<div className="aspect-[16/9] w-full overflow-hidden border border-white/10">
								<ResilientImage
									src={article.image}
									alt={article.imageAlt ?? article.title}
									title={article.title}
									className="h-full w-full"
								/>
							</div>
						)}

						<div className="space-y-4 text-[15px] leading-relaxed text-[#D4D4D8]">
							{article.body.map((paragraph, idx) => (
								<p key={idx}>{paragraph}</p>
							))}
						</div>

						<div className="flex justify-end border-t border-white/10 pt-5">
							<button
								type="button"
								onClick={onClose}
								className="inline-flex h-10 cursor-pointer items-center bg-[#F4F4F0] px-5 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FF4D24]"
							>
								Selesai Membaca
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
							<p className="font-mono text-xs text-[#FF4D24]">
								Agenda Daerah · {agenda.date} {agenda.month} 2026
							</p>
							<h2
								id="agenda-modal-title"
								className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]"
							>
								{agenda.title}
							</h2>
						</div>
						<button
							type="button"
							aria-label="Tutup detail agenda"
							onClick={onClose}
							className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#8E8E95] hover:border-white/35 hover:text-[#F4F4F0]"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<div className="space-y-6 p-6">
						<p className="text-sm leading-relaxed text-[#D4D4D8]">{agenda.description}</p>
						<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-3">
							<div>
								<dt className="text-[#8E8E95]">Lokasi</dt>
								<dd className="mt-1 font-medium text-[#F4F4F0]">{agenda.location}</dd>
							</div>
							<div>
								<dt className="text-[#8E8E95]">Penyelenggara</dt>
								<dd className="mt-1 text-[#F4F4F0]">{agenda.organizer}</dd>
							</div>
							<div>
								<dt className="text-[#8E8E95]">Kuota</dt>
								<dd className="mt-1 font-mono text-[#F4F4F0]">{agenda.quota}</dd>
							</div>
						</dl>

						<div className="flex flex-wrap items-center justify-end gap-3">
							<button
								type="button"
								onClick={onClose}
								className="inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium text-[#D4D4D8] hover:border-white/40"
							>
								Tutup
							</button>
							<button
								type="button"
								onClick={onRegisterInterest}
								className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-5 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FF623D]"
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
							<p className="font-mono text-xs text-[#FF4D24]">
								{product.code} · {product.category} · {product.region}
							</p>
							<h2
								id="umkm-modal-title"
								className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]"
							>
								{product.name}
							</h2>
						</div>
						<button
							type="button"
							aria-label="Tutup detail produk UMKM"
							onClick={onClose}
							className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#8E8E95] hover:border-white/35 hover:text-[#F4F4F0]"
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

						<p className="text-sm leading-relaxed text-[#D4D4D8]">{product.description}</p>

						<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-3">
							<div>
								<dt className="text-[#8E8E95]">Produsen / Koperasi</dt>
								<dd className="mt-1 font-medium text-[#F4F4F0]">{product.producer}</dd>
							</div>
							<div>
								<dt className="text-[#8E8E95]">Legalitas &amp; Kurasi</dt>
								<dd className="mt-1 text-[#F4F4F0]">{product.nibStatus}</dd>
							</div>
							<div>
								<dt className="text-[#8E8E95]">Kisaran Harga</dt>
								<dd className="mt-1 font-mono text-[#F4F4F0] tabular-nums">{product.priceRange}</dd>
							</div>
						</dl>

						<div className="flex flex-wrap items-center justify-between gap-4">
							<span className="font-mono text-xs text-[#8E8E95]">
								Direktori Resmi: {product.contactHandle}
							</span>
							<div className="flex items-center gap-3">
								<button
									type="button"
									onClick={onClose}
									className="inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium text-[#D4D4D8] hover:border-white/40"
								>
									Tutup
								</button>
								<button
									type="button"
									onClick={onRequestConnection}
									className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-5 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FF623D]"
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
							<p className="font-mono text-xs text-[#FF4D24]">
								{document.code} · {document.classification} · {document.fileSize}
							</p>
							<h2
								id="doc-preview-modal-title"
								className="font-display text-xl leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0]"
							>
								{document.title}
							</h2>
						</div>
						<button
							type="button"
							aria-label="Tutup pratinjau dokumen"
							onClick={onClose}
							className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#8E8E95] hover:border-white/35 hover:text-[#F4F4F0]"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<div className="space-y-6 p-6">
						<div className="space-y-3 border border-white/10 bg-[#111114] p-5">
							<div className="flex items-center gap-2 font-mono text-xs text-[#8E8E95]">
								<RiFileTextLine className="h-4 w-4 text-[#FF4D24]" aria-hidden="true" />
								<span>Ringkasan Eksekutif Dokumen</span>
							</div>
							<p className="text-sm leading-relaxed text-[#D4D4D8]">{document.summary}</p>
						</div>

						<dl className="grid grid-cols-1 gap-4 border-y border-white/10 py-4 text-xs sm:grid-cols-2">
							<div>
								<dt className="text-[#8E8E95]">Unit Penguasa Informasi</dt>
								<dd className="mt-1 font-medium text-[#F4F4F0]">{document.unit}</dd>
							</div>
							<div>
								<dt className="text-[#8E8E95]">Dasar Hukum Publikasi</dt>
								<dd className="mt-1 text-[#F4F4F0]">{document.legalBasis}</dd>
							</div>
						</dl>

						<div className="flex flex-wrap items-center justify-end gap-3">
							<button
								type="button"
								onClick={onClose}
								className="inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium text-[#D4D4D8] hover:border-white/40"
							>
								Tutup
							</button>
							<button
								type="button"
								onClick={onRequestOfficialCopy}
								className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-5 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FF623D]"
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
							<p className="font-mono text-xs text-[#FF4D24]">
								{sectorDoc.documentRef} · Realisasi APBD 2026
							</p>
							<h2
								id="doc-preview-modal-title"
								className="font-display text-xl leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0]"
							>
								{sectorDoc.title}
							</h2>
						</div>
						<button
							type="button"
							aria-label="Tutup ringkasan DPA"
							onClick={onClose}
							className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center border border-white/15 text-[#8E8E95] hover:border-white/35 hover:text-[#F4F4F0]"
						>
							<RiCloseLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</div>

					<div className="space-y-6 p-6">
						<div className="flex items-center gap-2.5 border border-white/10 bg-[#111114] px-4 py-3 text-xs text-[#D4D4D8]">
							<RiCheckboxCircleLine
								className="h-4 w-4 shrink-0 text-[#FF4D24]"
								aria-hidden="true"
							/>
							<span>{sectorDoc.auditNote}</span>
						</div>

						<dl className="grid grid-cols-3 gap-4 border-y border-white/10 py-4 text-xs">
							<div>
								<dt className="text-[#8E8E95]">Pagu 2026</dt>
								<dd className="mt-1 font-mono text-base font-semibold text-[#F4F4F0] tabular-nums">
									{formatBillionRupiah(sectorDoc.allocatedBillion)}
								</dd>
							</div>
							<div>
								<dt className="text-[#8E8E95]">Realisasi</dt>
								<dd className="mt-1 font-mono text-base font-semibold text-[#F4F4F0] tabular-nums">
									{formatBillionRupiah(sectorDoc.realizedBillion)}
								</dd>
							</div>
							<div>
								<dt className="text-[#8E8E95]">Serapan</dt>
								<dd className="mt-1 font-mono text-base font-semibold text-[#FF4D24] tabular-nums">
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
								className="inline-flex h-10 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium text-[#D4D4D8] hover:border-white/40"
							>
								Tutup
							</button>
							<button
								type="button"
								onClick={onRequestOfficialCopy}
								className="inline-flex h-10 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-5 text-xs font-semibold text-[#0B0B0C] hover:bg-[#FF623D]"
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
