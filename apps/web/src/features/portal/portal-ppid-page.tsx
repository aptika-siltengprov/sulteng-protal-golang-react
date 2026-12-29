import {
	RiArrowRightUpLine,
	RiCheckboxCircleLine,
	RiErrorWarningLine,
	RiFileTextLine,
	RiLockLine,
	RiSearchLine,
	RiShieldCheckLine
} from '@remixicon/react';
import { useMemo, useState, type FormEvent } from 'react';
import {
	filterByCategory,
	lookupTicket,
	resolveNoWrongDoorUnit,
	validatePpidRequestForm,
	type PpidRequestFormErrors,
	type PpidRequestFormValues
} from './model';
import { NO_WRONG_DOOR_CATEGORIES } from './model.civic-data';
import { PPID_CLASSIFICATIONS, PPID_DOCUMENTS } from './model.data';
import type { PpidClassification, PpidDocument, ServiceTicket } from './model.types';
import { usePortal } from './portal-context';
import { PortalPageHero } from './portal-page-hero';
import { Reveal } from './reveal';

const REQUEST_TYPES = [
	'Permohonan Informasi PPID',
	'Pengaduan Layanan Publik (SP4N)',
	'Keberatan Informasi Publik',
	'Konsultasi Perizinan & UMKM'
] as const;

interface PpidRequestFormProps {
	initialRequestType: string;
	onCreateTicket: (values: PpidRequestFormValues) => ServiceTicket;
	onTicketSubmitted: (ticket: ServiceTicket) => void;
	onTrackCreatedTicket: (ticket: ServiceTicket) => void;
	onCategoryOfficerChange: (categoryId: string) => void;
}

function PpidRequestForm({
	initialRequestType,
	onCreateTicket,
	onTicketSubmitted,
	onTrackCreatedTicket,
	onCategoryOfficerChange
}: PpidRequestFormProps) {
	const [formValues, setFormValues] = useState<PpidRequestFormValues>({
		fullName: '',
		email: '',
		phone: '',
		requestType: initialRequestType || REQUEST_TYPES[0],
		issueCategoryId: NO_WRONG_DOOR_CATEGORIES[0]!.id,
		location: '',
		isAnonymous: false,
		isConfidential: true,
		details: ''
	});
	const [errors, setErrors] = useState<PpidRequestFormErrors>({});
	const [submittedTicket, setSubmittedTicket] = useState<ServiceTicket | null>(null);

	const isComplaint = formValues.requestType === 'Pengaduan Layanan Publik (SP4N)';
	const isObjection = formValues.requestType === 'Keberatan Informasi Publik';
	const routedCategory = resolveNoWrongDoorUnit(formValues.issueCategoryId);

	const handleFieldChange = (field: keyof PpidRequestFormValues, value: string | boolean) => {
		setFormValues((prev) => ({ ...prev, [field]: value }));
		if (field === 'issueCategoryId' && typeof value === 'string') {
			onCategoryOfficerChange(value);
		}
		if (errors[field as keyof PpidRequestFormErrors]) {
			setErrors((prev) => ({ ...prev, [field]: undefined }));
		}
	};

	const handleSubmitForm = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const validationErrors = validatePpidRequestForm(formValues);
		if (Object.keys(validationErrors).length > 0) {
			setErrors(validationErrors);
			return;
		}

		const created = onCreateTicket(formValues);
		setErrors({});
		setSubmittedTicket(created);
		onTicketSubmitted(created);
		setFormValues({
			fullName: '',
			email: '',
			phone: '',
			requestType: formValues.requestType,
			issueCategoryId: NO_WRONG_DOOR_CATEGORIES[0]!.id,
			location: '',
			isAnonymous: false,
			isConfidential: true,
			details: ''
		});
		onCategoryOfficerChange(NO_WRONG_DOOR_CATEGORIES[0]!.id);
	};

	if (submittedTicket) {
		return (
			<div
				role="status"
				data-testid="ppid-submission-confirmation"
				className="flex h-full flex-col justify-between gap-8 border border-white/15 bg-[#0B0B0C] p-8"
			>
				<div className="space-y-4">
					<div className="flex items-center gap-2.5 text-[#FF4D24]">
						<RiCheckboxCircleLine className="h-5 w-5" aria-hidden="true" />
						<span className="font-mono text-xs font-medium">
							Tanda Terima Resmi · {submittedTicket.code}
						</span>
					</div>
					<h3 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0]">
						{submittedTicket.isAnonymous
							? 'Laporan anonim Anda telah terdaftar.'
							: `Terima kasih, ${submittedTicket.applicantName}.`}
					</h3>
					<p className="max-w-lg text-sm leading-relaxed text-[#8E8E95]">
						Simpan nomor registrasi di bawah sebagai tanda terima sah untuk melacak progres
						penanganan kapan saja.
					</p>
				</div>

				<dl className="space-y-3 border-t border-white/10 pt-6 text-xs">
					<div className="flex justify-between gap-4">
						<dt className="text-[#8E8E95]">Nomor Registrasi</dt>
						<dd
							data-testid="generated-ticket-code"
							className="font-mono font-semibold text-[#FF4D24]"
						>
							{submittedTicket.code}
						</dd>
					</div>
					<div className="flex justify-between gap-4">
						<dt className="text-[#8E8E95]">Jenis Kanal</dt>
						<dd className="text-right text-[#F4F4F0]">{submittedTicket.requestType}</dd>
					</div>
					<div className="flex justify-between gap-4">
						<dt className="text-[#8E8E95]">Unit Penanggung Jawab (No Wrong Door)</dt>
						<dd
							data-testid="generated-ticket-unit"
							className="text-right font-medium text-[#F4F4F0]"
						>
							{submittedTicket.unit}
						</dd>
					</div>
					{submittedTicket.officerName && (
						<div className="flex justify-between gap-4">
							<dt className="text-[#8E8E95]">Pejabat Pengelola Pengaduan</dt>
							<dd className="text-right text-[#D4D4D8]">{submittedTicket.officerName}</dd>
						</div>
					)}
					<div className="flex justify-between gap-4">
						<dt className="text-[#8E8E95]">Perlindungan Privasi</dt>
						<dd className="text-right font-mono text-[#D4D4D8]">
							{submittedTicket.isAnonymous ? 'Identitas Anonim' : submittedTicket.applicantName}
							{submittedTicket.isConfidential ? ' · Rahasia Petugas' : ''}
						</dd>
					</div>
					<div className="flex justify-between gap-4">
						<dt className="text-[#8E8E95]">Batas Waktu (SLA)</dt>
						<dd className="text-right text-[#F4F4F0]">
							{submittedTicket.slaDeadline || 'Maks. 10 Hari Kerja'}
						</dd>
					</div>
				</dl>

				<div className="flex flex-wrap items-center gap-3">
					<button
						type="button"
						onClick={() => onTrackCreatedTicket(submittedTicket)}
						className="inline-flex h-10 cursor-pointer items-center bg-[#F4F4F0] px-4 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
					>
						Lacak Tiket Ini
					</button>
					<button
						type="button"
						onClick={() => setSubmittedTicket(null)}
						className="inline-flex h-10 cursor-pointer items-center border border-white/20 px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-white/45"
					>
						Buat Laporan / Permohonan Baru
					</button>
				</div>
			</div>
		);
	}

	return (
		<form onSubmit={handleSubmitForm} noValidate className="space-y-6">
			<div className="space-y-2">
				<label htmlFor="ppid-request-type" className="block text-xs font-medium text-[#D4D4D8]">
					Pilih Jenis Kanal
				</label>
				<select
					id="ppid-request-type"
					name="requestType"
					value={formValues.requestType}
					onChange={(event) => handleFieldChange('requestType', event.target.value)}
					className="h-11 w-full border border-white/15 bg-[#0B0B0C] px-3.5 text-sm text-[#F4F4F0] focus:border-[#FF4D24] focus:outline-none"
				>
					{REQUEST_TYPES.map((type) => (
						<option key={type} value={type}>
							{type}
						</option>
					))}
				</select>
			</div>

			{isComplaint && (
				<div className="space-y-4 border border-white/10 bg-[#0B0B0C] p-5">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div>
							<label
								htmlFor="complaint-issue-category"
								className="mb-1.5 block text-xs font-medium text-[#D4D4D8]"
							>
								Kategori Masalah (Penyaluran Otomatis)
							</label>
							<select
								id="complaint-issue-category"
								value={formValues.issueCategoryId}
								onChange={(event) => handleFieldChange('issueCategoryId', event.target.value)}
								className="h-11 w-full border border-white/15 bg-[#131316] px-3 text-xs text-[#F4F4F0] focus:border-[#FF4D24] focus:outline-none"
							>
								{NO_WRONG_DOOR_CATEGORIES.map((cat) => (
									<option key={cat.id} value={cat.id}>
										{cat.label}
									</option>
								))}
							</select>
						</div>

						<div>
							<label
								htmlFor="complaint-location"
								className="mb-1.5 block text-xs font-medium text-[#D4D4D8]"
							>
								Lokasi Kejadian (Kab/Kota &amp; Kecamatan)
							</label>
							<input
								id="complaint-location"
								type="text"
								value={formValues.location ?? ''}
								onChange={(event) => handleFieldChange('location', event.target.value)}
								aria-invalid={Boolean(errors.location)}
								placeholder="Contoh: Kab. Donggala, Kec. Banawa KM 14"
								className="h-11 w-full border border-white/15 bg-[#131316] px-3 text-xs text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
							/>
							{errors.location && (
								<p role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-[#FF6B4A]">
									<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
									<span>{errors.location}</span>
								</p>
							)}
						</div>
					</div>

					<div className="border-t border-white/10 pt-3 text-xs">
						<p className="font-mono text-[11px] text-[#FF4D24]">
							Tujuan Otomatis: {routedCategory.routedUnit}
						</p>
						<p className="mt-0.5 text-[#8E8E95]">
							{routedCategory.jurisdictionNote} ({routedCategory.slaLabel})
						</p>
					</div>

					<div className="space-y-2.5 border-t border-white/10 pt-3 text-xs">
						<label
							htmlFor="complaint-anonymous"
							className="flex cursor-pointer items-start gap-2.5 text-[#F4F4F0]"
						>
							<input
								id="complaint-anonymous"
								type="checkbox"
								checked={Boolean(formValues.isAnonymous)}
								onChange={(event) => handleFieldChange('isAnonymous', event.target.checked)}
								className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#FF4D24]"
							/>
							<span>
								<strong>Sembunyikan identitas pelapor (Mode Anonim)</strong> — Nama, email, dan
								telepon menjadi opsional dan tidak ditampilkan pada pelacak publik.
							</span>
						</label>

						<label
							htmlFor="complaint-confidential"
							className="flex cursor-pointer items-start gap-2.5 text-[#D4D4D8]"
						>
							<input
								id="complaint-confidential"
								type="checkbox"
								checked={Boolean(formValues.isConfidential)}
								onChange={(event) => handleFieldChange('isConfidential', event.target.checked)}
								className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#FF4D24]"
							/>
							<span>
								<strong>Tandai laporan sebagai rahasia</strong> — Rincian laporan hanya dapat dibaca
								oleh petugas berwenang Inspektorat/OPD terkait.
							</span>
						</label>
					</div>
				</div>
			)}

			{isObjection && (
				<div className="border border-white/10 bg-[#0B0B0C] p-4 text-xs text-[#D4D4D8]">
					<p className="font-mono text-[11px] text-[#FF4D24]">
						Mekanisme Pengajuan Keberatan (Pasal 35 UU No. 14/2008)
					</p>
					<p className="mt-1 leading-relaxed text-[#8E8E95]">
						Gunakan kanal ini apabila permohonan PPID Anda ditolak tanpa alasan sah, tidak
						ditanggapi melebihi 10 hari kerja, atau dikenakan biaya tidak wajar. Atasan PPID wajib
						memberi keputusan tertulis maksimal 30 hari kerja.
					</p>
				</div>
			)}

			<div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
				<div>
					<label htmlFor="ppid-fullname" className="mb-2 block text-xs font-medium text-[#D4D4D8]">
						Nama lengkap pemohon{' '}
						{isComplaint && formValues.isAnonymous ? '(Opsional — Mode Anonim)' : ''}
					</label>
					<input
						id="ppid-fullname"
						name="fullName"
						type="text"
						autoComplete="name"
						value={formValues.fullName}
						onChange={(event) => handleFieldChange('fullName', event.target.value)}
						aria-invalid={Boolean(errors.fullName)}
						aria-describedby={errors.fullName ? 'ppid-fullname-error' : undefined}
						placeholder={
							isComplaint && formValues.isAnonymous
								? 'Kosongkan untuk tetap anonim'
								: 'Siti Nurhaliza'
						}
						className="h-11 w-full border border-white/15 bg-[#0B0B0C] px-3.5 text-sm text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
					/>
					{errors.fullName && (
						<p
							id="ppid-fullname-error"
							role="alert"
							className="mt-2 flex items-center gap-1.5 text-xs text-[#FF6B4A]"
						>
							<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
							<span>{errors.fullName}</span>
						</p>
					)}
				</div>

				<div>
					<label htmlFor="ppid-email" className="mb-2 block text-xs font-medium text-[#D4D4D8]">
						Alamat email aktif {isComplaint && formValues.isAnonymous ? '(Opsional)' : ''}
					</label>
					<input
						id="ppid-email"
						name="email"
						type="email"
						autoComplete="email"
						value={formValues.email}
						onChange={(event) => handleFieldChange('email', event.target.value)}
						aria-invalid={Boolean(errors.email)}
						aria-describedby={errors.email ? 'ppid-email-error' : undefined}
						placeholder="warga@sultengprov.go.id"
						className="h-11 w-full border border-white/15 bg-[#0B0B0C] px-3.5 text-sm text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
					/>
					{errors.email && (
						<p
							id="ppid-email-error"
							role="alert"
							className="mt-2 flex items-center gap-1.5 text-xs text-[#FF6B4A]"
						>
							<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
							<span>{errors.email}</span>
						</p>
					)}
				</div>
			</div>

			<div>
				<label htmlFor="ppid-phone" className="mb-2 block text-xs font-medium text-[#D4D4D8]">
					Nomor telepon / WhatsApp {isComplaint && formValues.isAnonymous ? '(Opsional)' : ''}
				</label>
				<input
					id="ppid-phone"
					name="phone"
					type="tel"
					autoComplete="tel"
					value={formValues.phone}
					onChange={(event) => handleFieldChange('phone', event.target.value)}
					aria-invalid={Boolean(errors.phone)}
					aria-describedby={errors.phone ? 'ppid-phone-error' : undefined}
					placeholder="081234567890"
					className="h-11 w-full border border-white/15 bg-[#0B0B0C] px-3.5 text-sm text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
				/>
				{errors.phone && (
					<p
						id="ppid-phone-error"
						role="alert"
						className="mt-2 flex items-center gap-1.5 text-xs text-[#FF6B4A]"
					>
						<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
						<span>{errors.phone}</span>
					</p>
				)}
			</div>

			<div>
				<label htmlFor="ppid-details" className="mb-2 block text-xs font-medium text-[#D4D4D8]">
					{isComplaint
						? 'Uraian kronologi laporan atau kendala lapangan'
						: 'Rincian informasi publik yang dimohonkan'}
				</label>
				<textarea
					id="ppid-details"
					name="details"
					rows={4}
					value={formValues.details}
					onChange={(event) => handleFieldChange('details', event.target.value)}
					aria-invalid={Boolean(errors.details)}
					aria-describedby={errors.details ? 'ppid-details-error' : undefined}
					placeholder={
						isComplaint
							? 'Jelaskan kondisi di lapangan, patokan jalan/fasilitas, dan waktu kejadian...'
							: 'Tuliskan judul dokumen publik, tahun anggaran, atau alasan pengajuan keberatan...'
					}
					className="w-full resize-y border border-white/15 bg-[#0B0B0C] p-3.5 text-sm leading-relaxed text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
				/>
				{errors.details && (
					<p
						id="ppid-details-error"
						role="alert"
						className="mt-2 flex items-center gap-1.5 text-xs text-[#FF6B4A]"
					>
						<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
						<span>{errors.details}</span>
					</p>
				)}
			</div>

			<div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
				<p className="inline-flex items-center gap-1.5 text-xs text-[#8E8E95]">
					<RiShieldCheckLine className="h-4 w-4 text-[#FF4D24]" aria-hidden="true" />
					<span>
						Data hanya digunakan untuk pemrosesan tiket ini · Dilindungi UU PDP No. 27/2022
					</span>
				</p>
				<button
					type="submit"
					className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 bg-[#FF4D24] px-6 text-sm font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors duration-150 hover:bg-[#FF623D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4F4F0]"
				>
					<span>{isComplaint ? 'Kirim Pengaduan SP4N' : 'Kirim Permohonan Resmi'}</span>
					<RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
				</button>
			</div>
		</form>
	);
}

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

interface PortalPpidPageProps {
	defaultRequestType?: string;
}

export function PortalPpidPage({ defaultRequestType }: PortalPpidPageProps) {
	const { tickets, createTicket, openModal, goToRequestForm } = usePortal();
	const requestType = defaultRequestType || REQUEST_TYPES[0];

	const [activeClassification, setActiveClassification] =
		useState<PpidClassification>('Semua Dokumen');
	const [activeOfficerCategoryId, setActiveOfficerCategoryId] = useState<string>(
		NO_WRONG_DOOR_CATEGORIES[0]!.id
	);

	const [ticketQuery, setTicketQuery] = useState('');
	const [trackedTicket, setTrackedTicket] = useState<ServiceTicket | null>(null);
	const [trackerSearched, setTrackerSearched] = useState(false);

	const routedOfficer = resolveNoWrongDoorUnit(activeOfficerCategoryId);

	const visibleDocuments = useMemo(
		() => filterByCategory(PPID_DOCUMENTS, activeClassification, 'Semua Dokumen'),
		[activeClassification]
	);

	const handleTrackTicket = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setTrackerSearched(true);
		setTrackedTicket(lookupTicket(tickets, ticketQuery));
	};

	return (
		<>
			<PortalPageHero
				indexLabel="Halaman 06 · PPID & Pengaduan SP4N"
				breadcrumbLabel="PPID & Pengaduan"
				eyebrow="SP4N-LAPOR! No Wrong Door · PerKI No. 1/2021 · UU PDP"
				mutedHeadline="Pengaduan tanpa salah pintu dan keterbukaan informasi."
				primaryHeadline="Laporkan masalah secara anonim, ajukan PPID, dan pantau tiket Anda."
				description="Pengaduan disalurkan otomatis ke unit berwenang dengan batas 60 hari kerja atau eskalasi Ombudsman RI. Permohonan informasi PPID dijawab maksimal 10 hari kerja tanpa biaya."
				aside={
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={() => goToRequestForm('Pengaduan Layanan Publik (SP4N)')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 bg-[#FF4D24] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] hover:bg-[#FF623D]"
						>
							<span>Buat Pengaduan SP4N</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => goToRequestForm('Keberatan Informasi Publik')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#F4F4F0] hover:border-white/40"
						>
							<span>Ajukan Keberatan PPID</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5 text-[#8E8E95]" aria-hidden="true" />
						</button>
					</div>
				}
			/>

			<section
				id="permohonan"
				aria-labelledby="permohonan-heading"
				className="scroll-mt-16 border-b border-white/10 bg-[#0B0B0C]"
			>
				<div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
					<Reveal className="flex flex-col justify-between gap-10 border-b border-white/10 px-6 py-14 lg:col-span-5 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
						<div className="space-y-5">
							<p className="font-mono text-xs text-[#FF4D24]">
								01. SP4N-LAPOR! (No Wrong Door) &amp; Permohonan PPID
							</p>
							<h2
								id="permohonan-heading"
								className="font-display text-[clamp(2rem,3.4vw,3rem)] leading-[1.03] font-bold tracking-[-0.035em] [text-wrap:balance] text-[#F4F4F0]"
							>
								Laporkan masalah, ajukan informasi, atau lacak tiket Anda.
							</h2>

							<dl className="divide-y divide-white/10 border-y border-white/10 text-xs">
								<div className="py-3">
									<dt className="font-mono text-[11px] text-[#FF4D24]">
										Jaminan Tanpa Salah Pintu (SP4N-LAPOR!)
									</dt>
									<dd className="mt-1 leading-relaxed text-[#D4D4D8]">
										Anda tidak perlu menebak dinas. Disposisi maks. 3 hari kerja, penyelesaian maks.
										60 hari kerja, atau eskalasi otomatis ke Ombudsman RI.
									</dd>
								</div>
								<div className="py-3">
									<dt className="font-mono text-[11px] text-[#FF4D24]">
										Batas Waktu PPID &amp; Hak Keberatan (UU No. 14/2008)
									</dt>
									<dd className="mt-1 leading-relaxed text-[#D4D4D8]">
										Permohonan informasi dijawab maks. 10 hari kerja (Gratis Rp 0). Jika diabaikan,
										ditolak, atau dipungut biaya tak sah, ajukan Keberatan Informasi Publik.
									</dd>
								</div>
								<div className="py-3">
									<dt className="font-mono text-[11px] text-[#FF4D24]">
										Pejabat Pengelola Pengaduan (UU No. 25/2009)
									</dt>
									<dd className="mt-1 leading-relaxed text-[#A1A1AA]">
										{routedOfficer.officerName} · {routedOfficer.officerAddress}
									</dd>
								</div>
							</dl>
						</div>

						<div className="space-y-4 border-t border-white/10 pt-8">
							<div className="space-y-1">
								<p className="font-mono text-xs text-[#FF4D24]">
									Lacak Status Tiket &amp; Disposisi
								</p>
								<p className="text-xs text-[#8E8E95]">
									Coba contoh tiket:{' '}
									<button
										type="button"
										onClick={() => setTicketQuery('REG-2026-0841')}
										className="cursor-pointer font-mono text-[#F4F4F0] underline decoration-white/30 underline-offset-4 hover:text-[#FF4D24]"
									>
										REG-2026-0841
									</button>{' '}
									atau{' '}
									<button
										type="button"
										onClick={() => setTicketQuery('REG-2026-0819')}
										className="cursor-pointer font-mono text-[#F4F4F0] underline decoration-white/30 underline-offset-4 hover:text-[#FF4D24]"
									>
										REG-2026-0819
									</button>
								</p>
							</div>

							<form onSubmit={handleTrackTicket} className="flex items-center gap-2">
								<label htmlFor="ticket-lookup-input" className="sr-only">
									Nomor tiket pengaduan atau permohonan PPID
								</label>
								<input
									id="ticket-lookup-input"
									type="text"
									value={ticketQuery}
									onChange={(event) => {
										setTicketQuery(event.target.value);
										setTrackerSearched(false);
									}}
									placeholder="REG-2026-0841"
									className="h-11 flex-1 border border-white/15 bg-[#131316] px-3.5 font-mono text-xs text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
								/>
								<button
									type="submit"
									className="inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 border border-white/20 bg-[#131316] px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:bg-[#FF4D24] hover:text-[#0B0B0C]"
								>
									<RiSearchLine className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Cek Tiket</span>
								</button>
							</form>

							{trackerSearched && trackedTicket && (
								<div
									role="status"
									data-testid="ticket-tracker-result"
									className="space-y-2 border border-white/15 bg-[#131316] p-4 text-xs"
								>
									<div className="flex flex-wrap items-center justify-between gap-2 font-mono">
										<span className="text-[#FF4D24]">{trackedTicket.code}</span>
										<span className="text-[#8E8E95]">{trackedTicket.submittedAt}</span>
									</div>
									<p className="font-display text-sm font-semibold text-[#F4F4F0]">
										{trackedTicket.status}
									</p>
									<p className="text-[#D4D4D8]">
										{trackedTicket.applicantName} · {trackedTicket.requestType}
									</p>
									<p className="font-mono text-[11px] text-[#A1A1AA]">
										Unit Tujuan: {trackedTicket.unit}
										{trackedTicket.location ? ` · Lokasi: ${trackedTicket.location}` : ''}
									</p>
									{trackedTicket.isConfidential && (
										<p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#FF4D24]">
											<RiLockLine className="h-3 w-3" aria-hidden="true" />
											<span>Laporan Rahasia · Rincian hanya dapat dibaca petugas berwenang</span>
										</p>
									)}
									<p className="leading-relaxed text-[#8E8E95]">
										{trackedTicket.isConfidential
											? 'Uraian terlindungi mode kerahasiaan (UU PDP & SP4N-LAPOR!).'
											: trackedTicket.note}
									</p>
								</div>
							)}

							{trackerSearched && !trackedTicket && (
								<div
									role="alert"
									className="flex items-start gap-2 border border-white/15 bg-[#131316] p-4 text-xs text-[#FF6B4A]"
								>
									<RiErrorWarningLine className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
									<span>
										Nomor registrasi &ldquo;{ticketQuery || '-'}&rdquo; tidak ditemukan. Periksa
										kembali format tiket Anda.
									</span>
								</div>
							)}
						</div>
					</Reveal>

					<div className="bg-[#111114] px-6 py-14 lg:col-span-7 lg:px-14 lg:py-16">
						<PpidRequestForm
							key={requestType}
							initialRequestType={requestType}
							onCreateTicket={createTicket}
							onTicketSubmitted={(created) => setTicketQuery(created.code)}
							onTrackCreatedTicket={(created) => {
								setTicketQuery(created.code);
								setTrackedTicket(created);
								setTrackerSearched(true);
							}}
							onCategoryOfficerChange={setActiveOfficerCategoryId}
						/>
					</div>
				</div>
			</section>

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
							<PpidDocumentRow
								key={doc.id}
								doc={doc}
								onSelect={(document) => openModal({ kind: 'document', data: document })}
							/>
						))}
					</div>
				</div>
			</section>
		</>
	);
}
