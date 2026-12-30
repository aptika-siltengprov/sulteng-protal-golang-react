import {
	RiArrowRightUpLine,
	RiCheckboxCircleLine,
	RiErrorWarningLine,
	RiShieldCheckLine
} from '@remixicon/react';
import { useState, type FormEvent } from 'react';
import {
	resolveNoWrongDoorUnit,
	validatePpidRequestForm,
	type PpidRequestFormErrors,
	type PpidRequestFormValues
} from './model';
import { NO_WRONG_DOOR_CATEGORIES } from './model.mock';
import type { ServiceTicket } from './model';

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

export function PpidRequestForm({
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
	const routedCategory = resolveNoWrongDoorUnit(
		NO_WRONG_DOOR_CATEGORIES,
		formValues.issueCategoryId
	);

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
				className="bg-portal-bg flex h-full flex-col justify-between gap-8 border border-white/15 p-8"
			>
				<div className="space-y-4">
					<div className="text-portal-accent flex items-center gap-2.5">
						<RiCheckboxCircleLine className="h-5 w-5" aria-hidden="true" />
						<span className="font-mono text-xs font-medium">
							Tanda Terima Resmi · {submittedTicket.code}
						</span>
					</div>
					<h3 className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em]">
						{submittedTicket.isAnonymous
							? 'Laporan anonim Anda telah terdaftar.'
							: `Terima kasih, ${submittedTicket.applicantName}.`}
					</h3>
					<p className="text-portal-muted max-w-lg text-sm leading-relaxed">
						Simpan nomor registrasi di bawah sebagai tanda terima sah untuk melacak progres
						penanganan kapan saja.
					</p>
				</div>

				<dl className="space-y-3 border-t border-white/10 pt-6 text-xs">
					<div className="flex justify-between gap-4">
						<dt className="text-portal-muted">Nomor Registrasi</dt>
						<dd
							data-testid="generated-ticket-code"
							className="text-portal-accent font-mono font-semibold"
						>
							{submittedTicket.code}
						</dd>
					</div>
					<div className="flex justify-between gap-4">
						<dt className="text-portal-muted">Jenis Kanal</dt>
						<dd className="text-portal-fg text-right">{submittedTicket.requestType}</dd>
					</div>
					<div className="flex justify-between gap-4">
						<dt className="text-portal-muted">Unit Penanggung Jawab (No Wrong Door)</dt>
						<dd
							data-testid="generated-ticket-unit"
							className="text-portal-fg text-right font-medium"
						>
							{submittedTicket.unit}
						</dd>
					</div>
					{submittedTicket.officerName && (
						<div className="flex justify-between gap-4">
							<dt className="text-portal-muted">Pejabat Pengelola Pengaduan</dt>
							<dd className="text-portal-fg-secondary text-right">{submittedTicket.officerName}</dd>
						</div>
					)}
					<div className="flex justify-between gap-4">
						<dt className="text-portal-muted">Perlindungan Privasi</dt>
						<dd className="text-portal-fg-secondary text-right font-mono">
							{submittedTicket.isAnonymous ? 'Identitas Anonim' : submittedTicket.applicantName}
							{submittedTicket.isConfidential ? ' · Rahasia Petugas' : ''}
						</dd>
					</div>
					<div className="flex justify-between gap-4">
						<dt className="text-portal-muted">Batas Waktu (SLA)</dt>
						<dd className="text-portal-fg text-right">
							{submittedTicket.slaDeadline || 'Maks. 10 Hari Kerja'}
						</dd>
					</div>
				</dl>

				<div className="flex flex-wrap items-center gap-3">
					<button
						type="button"
						onClick={() => onTrackCreatedTicket(submittedTicket)}
						className="bg-portal-fg text-portal-bg hover:bg-portal-accent inline-flex h-10 cursor-pointer items-center px-4 text-xs font-semibold transition-colors"
					>
						Lacak Tiket Ini
					</button>
					<button
						type="button"
						onClick={() => setSubmittedTicket(null)}
						className="text-portal-fg inline-flex h-10 cursor-pointer items-center border border-white/20 px-4 text-xs font-semibold transition-colors hover:border-white/45"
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
				<label
					htmlFor="ppid-request-type"
					className="text-portal-fg-secondary block text-xs font-medium"
				>
					Pilih Jenis Kanal
				</label>
				<select
					id="ppid-request-type"
					name="requestType"
					value={formValues.requestType}
					onChange={(event) => handleFieldChange('requestType', event.target.value)}
					className="bg-portal-bg text-portal-fg focus:border-portal-accent h-11 w-full border border-white/15 px-3.5 text-sm focus:outline-none"
				>
					{REQUEST_TYPES.map((type) => (
						<option key={type} value={type}>
							{type}
						</option>
					))}
				</select>
			</div>

			{isComplaint && (
				<div className="bg-portal-bg space-y-4 border border-white/10 p-5">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div>
							<label
								htmlFor="complaint-issue-category"
								className="text-portal-fg-secondary mb-1.5 block text-xs font-medium"
							>
								Kategori Masalah (Penyaluran Otomatis)
							</label>
							<select
								id="complaint-issue-category"
								value={formValues.issueCategoryId}
								onChange={(event) => handleFieldChange('issueCategoryId', event.target.value)}
								className="bg-portal-elevated text-portal-fg focus:border-portal-accent h-11 w-full border border-white/15 px-3 text-xs focus:outline-none"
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
								className="text-portal-fg-secondary mb-1.5 block text-xs font-medium"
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
								className="bg-portal-elevated text-portal-fg placeholder:text-portal-dim focus:border-portal-accent h-11 w-full border border-white/15 px-3 text-xs focus:outline-none"
							/>
							{errors.location && (
								<p
									role="alert"
									className="text-portal-accent-hover mt-1.5 flex items-center gap-1.5 text-xs"
								>
									<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
									<span>{errors.location}</span>
								</p>
							)}
						</div>
					</div>

					<div className="border-t border-white/10 pt-3 text-xs">
						<p className="text-portal-accent font-mono text-[11px]">
							Tujuan Otomatis: {routedCategory.routedUnit}
						</p>
						<p className="text-portal-muted mt-0.5">
							{routedCategory.jurisdictionNote} ({routedCategory.slaLabel})
						</p>
					</div>

					<div className="space-y-2.5 border-t border-white/10 pt-3 text-xs">
						<label
							htmlFor="complaint-anonymous"
							className="text-portal-fg flex cursor-pointer items-start gap-2.5"
						>
							<input
								id="complaint-anonymous"
								type="checkbox"
								checked={Boolean(formValues.isAnonymous)}
								onChange={(event) => handleFieldChange('isAnonymous', event.target.checked)}
								className="accent-portal-accent mt-0.5 h-4 w-4 shrink-0 cursor-pointer"
							/>
							<span>
								<strong>Sembunyikan identitas pelapor (Mode Anonim)</strong> — Nama, email, dan
								telepon menjadi opsional dan tidak ditampilkan pada pelacak publik.
							</span>
						</label>

						<label
							htmlFor="complaint-confidential"
							className="text-portal-fg-secondary flex cursor-pointer items-start gap-2.5"
						>
							<input
								id="complaint-confidential"
								type="checkbox"
								checked={Boolean(formValues.isConfidential)}
								onChange={(event) => handleFieldChange('isConfidential', event.target.checked)}
								className="accent-portal-accent mt-0.5 h-4 w-4 shrink-0 cursor-pointer"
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
				<div className="bg-portal-bg text-portal-fg-secondary border border-white/10 p-4 text-xs">
					<p className="text-portal-accent font-mono text-[11px]">
						Mekanisme Pengajuan Keberatan (Pasal 35 UU No. 14/2008)
					</p>
					<p className="text-portal-muted mt-1 leading-relaxed">
						Gunakan kanal ini apabila permohonan PPID Anda ditolak tanpa alasan sah, tidak
						ditanggapi melebihi 10 hari kerja, atau dikenakan biaya tidak wajar. Atasan PPID wajib
						memberi keputusan tertulis maksimal 30 hari kerja.
					</p>
				</div>
			)}

			<div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
				<div>
					<label
						htmlFor="ppid-fullname"
						className="text-portal-fg-secondary mb-2 block text-xs font-medium"
					>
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
						className="bg-portal-bg text-portal-fg placeholder:text-portal-dim focus:border-portal-accent h-11 w-full border border-white/15 px-3.5 text-sm focus:outline-none"
					/>
					{errors.fullName && (
						<p
							id="ppid-fullname-error"
							role="alert"
							className="text-portal-accent-hover mt-2 flex items-center gap-1.5 text-xs"
						>
							<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
							<span>{errors.fullName}</span>
						</p>
					)}
				</div>

				<div>
					<label
						htmlFor="ppid-email"
						className="text-portal-fg-secondary mb-2 block text-xs font-medium"
					>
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
						className="bg-portal-bg text-portal-fg placeholder:text-portal-dim focus:border-portal-accent h-11 w-full border border-white/15 px-3.5 text-sm focus:outline-none"
					/>
					{errors.email && (
						<p
							id="ppid-email-error"
							role="alert"
							className="text-portal-accent-hover mt-2 flex items-center gap-1.5 text-xs"
						>
							<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
							<span>{errors.email}</span>
						</p>
					)}
				</div>
			</div>

			<div>
				<label
					htmlFor="ppid-phone"
					className="text-portal-fg-secondary mb-2 block text-xs font-medium"
				>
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
					className="bg-portal-bg text-portal-fg placeholder:text-portal-dim focus:border-portal-accent h-11 w-full border border-white/15 px-3.5 text-sm focus:outline-none"
				/>
				{errors.phone && (
					<p
						id="ppid-phone-error"
						role="alert"
						className="text-portal-accent-hover mt-2 flex items-center gap-1.5 text-xs"
					>
						<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
						<span>{errors.phone}</span>
					</p>
				)}
			</div>

			<div>
				<label
					htmlFor="ppid-details"
					className="text-portal-fg-secondary mb-2 block text-xs font-medium"
				>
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
					className="bg-portal-bg text-portal-fg placeholder:text-portal-dim focus:border-portal-accent w-full resize-y border border-white/15 p-3.5 text-sm leading-relaxed focus:outline-none"
				/>
				{errors.details && (
					<p
						id="ppid-details-error"
						role="alert"
						className="text-portal-accent-hover mt-2 flex items-center gap-1.5 text-xs"
					>
						<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
						<span>{errors.details}</span>
					</p>
				)}
			</div>

			<div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
				<p className="text-portal-muted inline-flex items-center gap-1.5 text-xs">
					<RiShieldCheckLine className="text-portal-accent h-4 w-4" aria-hidden="true" />
					<span>
						Data hanya digunakan untuk pemrosesan tiket ini · Dilindungi UU PDP No. 27/2022
					</span>
				</p>
				<button
					type="submit"
					className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover focus-visible:outline-portal-fg inline-flex h-11 shrink-0 cursor-pointer items-center gap-2 px-6 text-sm font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
				>
					<span>{isComplaint ? 'Kirim Pengaduan SP4N' : 'Kirim Permohonan Resmi'}</span>
					<RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
				</button>
			</div>
		</form>
	);
}
