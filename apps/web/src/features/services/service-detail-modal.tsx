import { RiArrowRightUpLine, RiCloseLine, RiShieldCheckLine } from '@remixicon/react';
import { useState } from 'react';
import { PortalModalFrame } from '@/components/portal';
import type { PublicServiceItem } from './model';
import { SERVICE_CHARTER_STATEMENT } from './model.mock';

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
