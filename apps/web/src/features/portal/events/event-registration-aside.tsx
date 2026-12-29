import { RiArrowRightUpLine, RiCheckboxCircleLine, RiErrorWarningLine } from '@remixicon/react';
import { type FormEvent, useState } from 'react';
import {
	validateEventRegistration,
	type EventRegistrationFormErrors,
	type EventRegistrationFormValues,
	type EventRegistrationRecord
} from '../model.events';
import type { PortalEvent } from '../model.events-data';

const SULTENG_REGENCIES = [
	'Kota Palu',
	'Kabupaten Donggala',
	'Kabupaten Sigi',
	'Kabupaten Parigi Moutong',
	'Kabupaten Poso',
	'Kabupaten Tojo Una-Una',
	'Kabupaten Banggai',
	'Kabupaten Banggai Kepulauan',
	'Kabupaten Banggai Laut',
	'Kabupaten Morowali',
	'Kabupaten Morowali Utara',
	'Kabupaten Tolitoli',
	'Kabupaten Buol'
] as const;

interface EventRegistrationAsideProps {
	event: PortalEvent;
	latestConfirmation: EventRegistrationRecord | null;
	relatedEvents: PortalEvent[];
	onRegister: (event: PortalEvent, values: EventRegistrationFormValues) => void;
	onOpenArticle: (articleId: string) => void;
	onOpenEvent: (eventId: string) => void;
}

export function EventRegistrationAside({
	event,
	latestConfirmation,
	relatedEvents,
	onRegister,
	onOpenArticle,
	onOpenEvent
}: EventRegistrationAsideProps) {
	const [formValues, setFormValues] = useState<EventRegistrationFormValues>({
		fullName: '',
		email: '',
		phone: '',
		regency: 'Kota Palu',
		organization: '',
		attendanceMode: 'Luring',
		notes: ''
	});
	const [formErrors, setFormErrors] = useState<EventRegistrationFormErrors>({});

	const handleSubmitRegistration = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const errors = validateEventRegistration(formValues);
		setFormErrors(errors);
		if (Object.keys(errors).length > 0) {
			return;
		}
		onRegister(event, formValues);
		setFormValues({
			fullName: '',
			email: '',
			phone: '',
			regency: 'Kota Palu',
			organization: '',
			attendanceMode: event.format === 'Daring' ? 'Daring' : 'Luring',
			notes: ''
		});
	};

	return (
		<aside
			id="form-pendaftaran"
			aria-label="Formulir pendaftaran peserta"
			className="scroll-mt-20 bg-[#0E0E11] lg:col-span-5"
		>
			<div className="divide-y divide-white/10">
				<div className="space-y-5 p-6 lg:p-10">
					<div className="space-y-1.5">
						<p className="font-mono text-xs text-[#FF4D24]">Registrasi Kehadiran · Tanpa Login</p>
						<h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F4F0]">
							Daftar peserta acara
						</h2>
						<p className="text-xs leading-relaxed text-[#8E8E95]">
							Isi identitas singkat untuk mendapatkan kode registrasi kehadiran elektronik. Seluruh
							acara resmi tidak memungut biaya (Rp 0).
						</p>
					</div>

					{latestConfirmation && (
						<div
							role="status"
							data-testid="event-registration-confirmation"
							className="space-y-2 border border-[#FF4D24]/40 bg-[#0B0B0C] p-4 text-xs text-[#F4F4F0]"
						>
							<div className="flex items-center gap-2 font-mono text-[#FF4D24]">
								<RiCheckboxCircleLine className="h-4 w-4 shrink-0" aria-hidden="true" />
								<span>Pendaftaran Terkonfirmasi</span>
							</div>
							<p className="font-mono text-base font-bold tabular-nums">
								{latestConfirmation.code}
							</p>
							<p className="text-[#A1A1AA]">
								Atas nama <strong className="text-[#F4F4F0]">{latestConfirmation.fullName}</strong>{' '}
								({latestConfirmation.attendanceMode} · {latestConfirmation.regency}).
							</p>
						</div>
					)}

					<form onSubmit={handleSubmitRegistration} noValidate className="space-y-4">
						<div>
							<label htmlFor="ev-full-name" className="mb-1.5 block text-xs text-[#D4D4D8]">
								Nama Lengkap Peserta
							</label>
							<input
								id="ev-full-name"
								type="text"
								value={formValues.fullName}
								onChange={(e) => setFormValues((prev) => ({ ...prev, fullName: e.target.value }))}
								placeholder="Contoh: Siti Aminah"
								className="h-10 w-full border border-white/15 bg-[#0B0B0C] px-3 text-sm text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
							/>
							{formErrors.fullName && (
								<p className="mt-1 flex items-center gap-1 text-xs text-[#FF6B4A]">
									<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
									<span>{formErrors.fullName}</span>
								</p>
							)}
						</div>

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div>
								<label htmlFor="ev-email" className="mb-1.5 block text-xs text-[#D4D4D8]">
									Email Aktif
								</label>
								<input
									id="ev-email"
									type="email"
									value={formValues.email}
									onChange={(e) => setFormValues((prev) => ({ ...prev, email: e.target.value }))}
									placeholder="nama@email.com"
									className="h-10 w-full border border-white/15 bg-[#0B0B0C] px-3 text-sm text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
								/>
								{formErrors.email && (
									<p className="mt-1 text-xs text-[#FF6B4A]">{formErrors.email}</p>
								)}
							</div>

							<div>
								<label htmlFor="ev-phone" className="mb-1.5 block text-xs text-[#D4D4D8]">
									No. Telepon / WhatsApp
								</label>
								<input
									id="ev-phone"
									type="tel"
									value={formValues.phone}
									onChange={(e) => setFormValues((prev) => ({ ...prev, phone: e.target.value }))}
									placeholder="0812xxxxxxxx"
									className="h-10 w-full border border-white/15 bg-[#0B0B0C] px-3 text-sm text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
								/>
								{formErrors.phone && (
									<p className="mt-1 text-xs text-[#FF6B4A]">{formErrors.phone}</p>
								)}
							</div>
						</div>

						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div>
								<label htmlFor="ev-regency" className="mb-1.5 block text-xs text-[#D4D4D8]">
									Asal Kabupaten / Kota
								</label>
								<select
									id="ev-regency"
									value={formValues.regency}
									onChange={(e) => setFormValues((prev) => ({ ...prev, regency: e.target.value }))}
									className="h-10 w-full border border-white/15 bg-[#0B0B0C] px-3 text-sm text-[#F4F4F0] focus:border-[#FF4D24] focus:outline-none"
								>
									{SULTENG_REGENCIES.map((reg) => (
										<option key={reg} value={reg}>
											{reg}
										</option>
									))}
								</select>
								{formErrors.regency && (
									<p className="mt-1 text-xs text-[#FF6B4A]">{formErrors.regency}</p>
								)}
							</div>

							<div>
								<label htmlFor="ev-mode" className="mb-1.5 block text-xs text-[#D4D4D8]">
									Mode Kehadiran
								</label>
								<select
									id="ev-mode"
									value={event.format === 'Daring' ? 'Daring' : formValues.attendanceMode}
									onChange={(e) =>
										setFormValues((prev) => ({
											...prev,
											attendanceMode: e.target.value as 'Luring' | 'Daring'
										}))
									}
									className="h-10 w-full border border-white/15 bg-[#0B0B0C] px-3 text-sm text-[#F4F4F0] focus:border-[#FF4D24] focus:outline-none"
								>
									{event.format !== 'Daring' && <option value="Luring">Luring (Hadir)</option>}
									{event.format !== 'Luring' && <option value="Daring">Daring (Online)</option>}
								</select>
							</div>
						</div>

						<div>
							<label htmlFor="ev-org" className="mb-1.5 block text-xs text-[#D4D4D8]">
								Instansi / UMKM / Komunitas (Opsional)
							</label>
							<input
								id="ev-org"
								type="text"
								value={formValues.organization}
								onChange={(e) =>
									setFormValues((prev) => ({ ...prev, organization: e.target.value }))
								}
								placeholder="Contoh: Koperasi Tani Parigi / Peserta Umum"
								className="h-10 w-full border border-white/15 bg-[#0B0B0C] px-3 text-sm text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
							/>
						</div>

						<button
							type="submit"
							className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 bg-[#FF4D24] px-5 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
						>
							<span>Konfirmasi Pendaftaran Acara</span>
							<RiArrowRightUpLine className="h-4 w-4" aria-hidden="true" />
						</button>
					</form>
				</div>

				<div className="space-y-3 p-6 text-xs lg:p-8">
					<p className="font-mono text-[#8E8E95]">Penyelenggara &amp; Narahubung</p>
					<p className="font-display text-sm font-bold text-[#F4F4F0]">{event.organizer}</p>
					<p className="text-[#A1A1AA]">
						{event.contactUnit} ·{' '}
						<span className="font-mono tabular-nums">{event.contactPhone}</span>
					</p>
					{event.relatedArticleId && (
						<button
							type="button"
							onClick={() => onOpenArticle(event.relatedArticleId!)}
							className="mt-2 inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							<span>Baca Artikel Terkait</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					)}
				</div>

				<div className="space-y-3 p-6 lg:p-8">
					<p className="font-mono text-xs text-[#FF4D24]">Agenda Lainnya</p>
					<div className="divide-y divide-white/10 border-t border-white/10">
						{relatedEvents.map((item) => (
							<button
								key={item.id}
								type="button"
								onClick={() => onOpenEvent(item.id)}
								className="group flex w-full cursor-pointer items-start justify-between gap-3 py-3.5 text-left transition-colors hover:text-[#FF4D24]"
							>
								<div className="space-y-1">
									<p className="font-mono text-[11px] text-[#8E8E95]">
										<span className="text-[#FF4D24]">
											{item.dayNumber} {item.monthShort}
										</span>{' '}
										· {item.format}
									</p>
									<p className="font-display text-sm leading-snug font-semibold text-[#F4F4F0] group-hover:text-[#FF4D24]">
										{item.title}
									</p>
								</div>
								<RiArrowRightUpLine
									className="mt-1 h-4 w-4 shrink-0 text-[#71717A] group-hover:text-[#FF4D24]"
									aria-hidden="true"
								/>
							</button>
						))}
					</div>
				</div>
			</div>
		</aside>
	);
}
