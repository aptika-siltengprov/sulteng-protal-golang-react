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
} from '../model';
import { NO_WRONG_DOOR_CATEGORIES } from '../model.civic-data';
import type { ServiceTicket } from '../model.types';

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
