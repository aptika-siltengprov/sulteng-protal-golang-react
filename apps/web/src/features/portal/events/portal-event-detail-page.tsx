import {
	RiArrowLeftLine,
	RiArrowRightLine,
	RiArrowRightUpLine,
	RiCalendarLine,
	RiCheckboxCircleLine,
	RiCheckLine,
	RiTimeLine,
	RiDownloadLine,
	RiErrorWarningLine,
	RiGroupLine,
	RiMapPinLine,
	RiPrinterLine,
	RiShareLine
} from '@remixicon/react';
import { type FormEvent, useMemo, useState } from 'react';
import {
	computeEventCapacityStats,
	downloadEventIcs,
	validateEventRegistration,
	type EventRegistrationFormErrors,
	type EventRegistrationFormValues
} from '../model.events';
import { PORTAL_EVENTS } from '../model.events-data';
import { usePortal } from '../portal-context';
import { ResilientImage } from '../resilient-image';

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

export interface PortalEventDetailPageProps {
	slug: string;
}

export function PortalEventDetailPage({ slug }: PortalEventDetailPageProps) {
	const { eventRegistrations, registerEvent, navigate, openEvent, openArticle } = usePortal();

	const [copiedUrl, setCopiedUrl] = useState(false);
	const [icsDownloaded, setIcsDownloaded] = useState(false);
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

	const events = PORTAL_EVENTS;

	const eventIndex = useMemo(
		() => events.findIndex((ev) => ev.id.toLowerCase() === slug.toLowerCase()),
		[events, slug]
	);
	const event = eventIndex >= 0 ? events[eventIndex] : null;

	const thisEventRegistrations = useMemo(
		() => (event ? eventRegistrations.filter((rec) => rec.eventId === event.id) : []),
		[eventRegistrations, event]
	);

	const latestConfirmation = thisEventRegistrations[0] ?? null;

	const relatedEvents = useMemo(() => {
		if (!event) return events.slice(0, 3);
		return events.filter((ev) => ev.id !== event.id).slice(0, 3);
	}, [events, event]);

	const prevEvent = eventIndex > 0 ? events[eventIndex - 1] : null;
	const nextEvent =
		eventIndex >= 0 && eventIndex < events.length - 1 ? events[eventIndex + 1] : null;

	const handleCopyLink = () => {
		if (!event) return;
		const url = `${window.location.origin}/acara/${event.id}`;
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(url).catch(() => {});
		}
		setCopiedUrl(true);
		window.setTimeout(() => setCopiedUrl(false), 2200);
	};

	const handleDownloadIcs = () => {
		if (!event) return;
		downloadEventIcs(event);
		setIcsDownloaded(true);
		window.setTimeout(() => setIcsDownloaded(false), 2400);
	};

	const handleSubmitRegistration = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!event) return;
		const errors = validateEventRegistration(formValues);
		setFormErrors(errors);
		if (Object.keys(errors).length > 0) {
			return;
		}
		registerEvent(event, formValues);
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

	if (!event) {
		return (
			<section
				aria-labelledby="event-not-found-title"
				className="border-b border-white/10 bg-[#0B0B0C]"
			>
				<div className="mx-auto max-w-[1440px] px-6 py-20 lg:px-10 lg:py-28">
					<div className="max-w-2xl space-y-6 border border-white/10 bg-[#0E0E11] p-8 sm:p-10">
						<p className="font-mono text-xs text-[#FF4D24]">404 · Acara Tidak Ditemukan</p>
						<h1
							id="event-not-found-title"
							className="font-display text-3xl leading-tight font-bold tracking-[-0.03em] text-[#F4F4F0] sm:text-4xl"
						>
							Agenda dengan tautan &ldquo;{slug}&rdquo; tidak tersedia.
						</h1>
						<p className="text-sm leading-relaxed text-[#8E8E95]">
							Acara mungkin telah berakhir, dipindahkan, atau tautan yang Anda buka tidak sesuai.
							Kembali ke kalender resmi daerah untuk melihat jadwal aktif terbaru.
						</p>
						<div className="flex flex-wrap items-center gap-3 pt-2">
							<button
								type="button"
								onClick={() => navigate('/acara')}
								className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 bg-[#FF4D24] px-5 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
							>
								<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Kembali ke Kalender Acara</span>
							</button>
							<button
								type="button"
								onClick={() => navigate('/')}
								className="inline-flex h-10 shrink-0 cursor-pointer items-center border border-white/15 px-4 text-xs font-medium whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-white/40"
							>
								Ke Beranda
							</button>
						</div>
					</div>
				</div>
			</section>
		);
	}

	const capacityStats = computeEventCapacityStats(
		event.capacity,
		event.registeredCount + thisEventRegistrations.length
	);

	return (
		<article className="bg-[#0B0B0C]" data-testid="event-detail-page" data-event-id={event.id}>
			<div className="border-b border-white/10 bg-[#0E0E11]">
				<div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3.5 lg:px-10">
					<nav
						aria-label="Breadcrumb acara"
						className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]"
					>
						<button
							type="button"
							onClick={() => navigate('/')}
							className="cursor-pointer transition-colors hover:text-[#F4F4F0]"
						>
							Beranda
						</button>
						<span aria-hidden="true">/</span>
						<button
							type="button"
							onClick={() => navigate('/acara')}
							className="cursor-pointer transition-colors hover:text-[#F4F4F0]"
						>
							Agenda &amp; Acara
						</button>
						<span aria-hidden="true">/</span>
						<span className="text-[#FF4D24]">{event.code}</span>
					</nav>

					<div className="flex flex-wrap items-center gap-2">
						<button
							type="button"
							onClick={() => navigate('/acara')}
							className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
						>
							<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Semua Acara</span>
						</button>

						<button
							type="button"
							onClick={handleDownloadIcs}
							className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							{icsDownloaded ? (
								<>
									<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
									<span>.ICS Disimpan</span>
								</>
							) : (
								<>
									<RiCalendarLine className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Simpan .ICS</span>
									<RiDownloadLine className="h-3 w-3 text-[#71717A]" aria-hidden="true" />
								</>
							)}
						</button>

						<button
							type="button"
							onClick={handleCopyLink}
							className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							{copiedUrl ? (
								<>
									<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
									<span>Tautan Disalin</span>
								</>
							) : (
								<>
									<RiShareLine className="h-3.5 w-3.5" aria-hidden="true" />
									<span>Salin Tautan</span>
								</>
							)}
						</button>

						<button
							type="button"
							onClick={() => window.print()}
							className="hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0] sm:inline-flex"
						>
							<RiPrinterLine className="h-3.5 w-3.5" aria-hidden="true" />
							<span>Cetak</span>
						</button>
					</div>
				</div>
			</div>

			<header className="border-b border-white/10 bg-[#0B0B0C]">
				<div className="mx-auto max-w-[1440px] px-6 py-12 lg:px-10 lg:py-16">
					<div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
						<div className="space-y-5 lg:col-span-8">
							<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
								<span className="text-[#FF4D24]">{event.category}</span>
								<span aria-hidden="true">·</span>
								<span className="text-[#D4D4D8]">{event.format}</span>
								<span aria-hidden="true">·</span>
								<span>{event.status}</span>
								<span aria-hidden="true">·</span>
								<span className="tabular-nums">{event.feeLabel}</span>
							</div>

							<h1 className="font-display text-[clamp(2rem,4vw,3.35rem)] leading-[1.06] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]">
								{event.title}
							</h1>

							<p className="max-w-3xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
								{event.summary}
							</p>
						</div>

						<div className="border border-white/15 bg-[#0E0E11] p-6 lg:col-span-4">
							<div className="flex items-start gap-4 border-b border-white/10 pb-4">
								<div className="flex w-16 shrink-0 flex-col items-center border border-white/15 bg-[#131316] py-2.5 font-mono">
									<span className="text-2xl leading-none font-bold text-[#F4F4F0] tabular-nums">
										{event.dayNumber}
									</span>
									<span className="mt-1 text-[11px] font-semibold text-[#FF4D24]">
										{event.monthShort}
									</span>
									<span className="text-[10px] text-[#8E8E95] tabular-nums">{event.year}</span>
								</div>
								<div className="space-y-1 text-xs">
									<p className="font-mono text-[#F4F4F0] tabular-nums">{event.dateRangeLabel}</p>
									<p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA] tabular-nums">
										<RiTimeLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
										<span>{event.timeRangeLabel}</span>
									</p>
								</div>
							</div>

							<dl className="space-y-3 py-4 text-xs">
								<div className="flex items-start gap-2.5">
									<RiMapPinLine
										className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D24]"
										aria-hidden="true"
									/>
									<div>
										<dt className="sr-only">Lokasi</dt>
										<dd className="font-medium text-[#F4F4F0]">{event.locationName}</dd>
										<dd className="mt-0.5 text-[11px] text-[#8E8E95]">{event.address}</dd>
									</div>
								</div>
								<div className="flex items-start gap-2.5">
									<RiGroupLine
										className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D24]"
										aria-hidden="true"
									/>
									<div className="w-full">
										<dt className="sr-only">Kuota</dt>
										<dd className="font-mono text-[#F4F4F0] tabular-nums">
											Sisa {capacityStats.remaining} dari {event.capacity} kursi (
											{capacityStats.percentFilled}% terisi)
										</dd>
										<div className="mt-2 h-1.5 w-full bg-white/10">
											<div
												className="h-full bg-[#FF4D24] transition-all"
												style={{ width: `${capacityStats.percentFilled}%` }}
											/>
										</div>
									</div>
								</div>
							</dl>

							<a
								href="#form-pendaftaran"
								className="inline-flex h-10 w-full items-center justify-center gap-2 bg-[#FF4D24] px-4 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
							>
								<span>Daftar Sekarang (Gratis)</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</a>
						</div>
					</div>

					<div className="mt-10 aspect-[16/9] max-h-[520px] w-full overflow-hidden border border-white/10 bg-[#131316]">
						<ResilientImage
							src={event.image}
							alt={event.imageAlt}
							title={event.title}
							priority
							className="h-full w-full"
						/>
					</div>
				</div>
			</header>

			<div className="border-b border-white/10">
				<div className="mx-auto max-w-[1440px]">
					<div className="grid grid-cols-1 lg:grid-cols-12">
						<div className="space-y-12 border-b border-white/10 px-6 py-12 lg:col-span-7 lg:border-r lg:border-b-0 lg:px-10 lg:py-16">
							<section aria-labelledby="event-about-heading" className="space-y-4">
								<p className="font-mono text-xs text-[#FF4D24]">01. Gambaran Umum Acara</p>
								<h2
									id="event-about-heading"
									className="font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F4F0]"
								>
									Tentang kegiatan ini
								</h2>
								<div className="space-y-4 text-[15px] leading-relaxed text-[#D4D4D8]">
									{event.description.map((paragraph) => (
										<p key={paragraph.slice(0, 32)}>{paragraph}</p>
									))}
								</div>
								{event.onlineChannel && (
									<div className="border border-white/10 bg-[#0E0E11] p-4 text-xs text-[#D4D4D8]">
										<p className="font-mono text-[11px] text-[#FF4D24]">Akses Kanal Daring</p>
										<p className="mt-1">{event.onlineChannel}</p>
									</div>
								)}
							</section>

							<section aria-labelledby="event-rundown-heading" className="space-y-4">
								<p className="font-mono text-xs text-[#FF4D24]">02. Susunan Acara (Rundown)</p>
								<h2
									id="event-rundown-heading"
									className="font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F4F0]"
								>
									Jadwal sesi &amp; agenda
								</h2>
								<ol className="divide-y divide-white/10 border-y border-white/10">
									{event.rundown.map((session) => (
										<li
											key={`${session.time}-${session.title}`}
											className="grid grid-cols-1 gap-2 py-4 sm:grid-cols-12 sm:gap-4"
										>
											<span className="font-mono text-xs text-[#FF4D24] tabular-nums sm:col-span-4">
												{session.time}
											</span>
											<div className="space-y-1 sm:col-span-8">
												<p className="font-display text-sm font-bold text-[#F4F4F0]">
													{session.title}
												</p>
												{session.speaker && (
													<p className="text-xs text-[#A1A1AA]">{session.speaker}</p>
												)}
												{session.note && (
													<p className="font-mono text-[11px] text-[#8E8E95]">{session.note}</p>
												)}
											</div>
										</li>
									))}
								</ol>
							</section>

							{event.speakers.length > 0 && (
								<section aria-labelledby="event-speakers-heading" className="space-y-4">
									<p className="font-mono text-xs text-[#FF4D24]">
										03. Narasumber &amp; Fasilitator
									</p>
									<h2
										id="event-speakers-heading"
										className="font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F4F0]"
									>
										Pembicara resmi
									</h2>
									<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
										{event.speakers.map((speaker) => (
											<div
												key={speaker.name}
												className="space-y-1 border border-white/10 bg-[#0E0E11] p-5"
											>
												<p className="font-display text-base font-bold text-[#F4F4F0]">
													{speaker.name}
												</p>
												<p className="text-xs text-[#FF4D24]">{speaker.role}</p>
												<p className="text-xs text-[#8E8E95]">{speaker.institution}</p>
											</div>
										))}
									</div>
								</section>
							)}

							<div className="grid grid-cols-1 gap-8 border-t border-white/10 pt-8 sm:grid-cols-2">
								<section className="space-y-3">
									<h3 className="font-mono text-xs text-[#FF4D24]">Persyaratan Peserta</h3>
									<ul className="space-y-2.5 text-xs leading-relaxed text-[#D4D4D8]">
										{event.requirements.map((item) => (
											<li key={item} className="flex items-start gap-2">
												<RiCheckLine
													className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D24]"
													aria-hidden="true"
												/>
												<span>{item}</span>
											</li>
										))}
									</ul>
								</section>
								<section className="space-y-3">
									<h3 className="font-mono text-xs text-[#FF4D24]">Manfaat &amp; Fasilitas</h3>
									<ul className="space-y-2.5 text-xs leading-relaxed text-[#D4D4D8]">
										{event.benefits.map((item) => (
											<li key={item} className="flex items-start gap-2">
												<RiCheckboxCircleLine
													className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4D24]"
													aria-hidden="true"
												/>
												<span>{item}</span>
											</li>
										))}
									</ul>
								</section>
							</div>
						</div>

						<aside
							id="form-pendaftaran"
							aria-label="Formulir pendaftaran peserta"
							className="scroll-mt-20 bg-[#0E0E11] lg:col-span-5"
						>
							<div className="divide-y divide-white/10">
								<div className="space-y-5 p-6 lg:p-10">
									<div className="space-y-1.5">
										<p className="font-mono text-xs text-[#FF4D24]">
											Registrasi Kehadiran · Tanpa Login
										</p>
										<h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F4F0]">
											Daftar peserta acara
										</h2>
										<p className="text-xs leading-relaxed text-[#8E8E95]">
											Isi identitas singkat untuk mendapatkan kode registrasi kehadiran elektronik.
											Seluruh acara resmi tidak memungut biaya (Rp 0).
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
												Atas nama{' '}
												<strong className="text-[#F4F4F0]">{latestConfirmation.fullName}</strong> (
												{latestConfirmation.attendanceMode} · {latestConfirmation.regency}).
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
												onChange={(e) =>
													setFormValues((prev) => ({ ...prev, fullName: e.target.value }))
												}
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
													onChange={(e) =>
														setFormValues((prev) => ({ ...prev, email: e.target.value }))
													}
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
													onChange={(e) =>
														setFormValues((prev) => ({ ...prev, phone: e.target.value }))
													}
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
													onChange={(e) =>
														setFormValues((prev) => ({ ...prev, regency: e.target.value }))
													}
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
													{event.format !== 'Daring' && (
														<option value="Luring">Luring (Hadir)</option>
													)}
													{event.format !== 'Luring' && (
														<option value="Daring">Daring (Online)</option>
													)}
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
											onClick={() => openArticle(event.relatedArticleId!)}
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
												onClick={() => openEvent(item.id)}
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
					</div>
				</div>
			</div>

			<nav
				aria-label="Navigasi acara sebelumnya dan berikutnya"
				className="border-b border-white/10 bg-[#0E0E11]"
			>
				<div className="mx-auto grid max-w-[1440px] grid-cols-1 divide-y divide-white/10 md:grid-cols-2 md:divide-x md:divide-y-0">
					{prevEvent ? (
						<button
							type="button"
							onClick={() => openEvent(prevEvent.id)}
							className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] lg:px-10"
						>
							<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
								<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Acara Sebelumnya</span>
							</span>
							<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
								{prevEvent.title}
							</span>
						</button>
					) : (
						<button
							type="button"
							onClick={() => navigate('/acara')}
							className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] lg:px-10"
						>
							<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
								<RiArrowLeftLine className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Kalender Acara Daerah</span>
							</span>
							<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
								Lihat seluruh jadwal resmi daerah
							</span>
						</button>
					)}

					{nextEvent ? (
						<button
							type="button"
							onClick={() => openEvent(nextEvent.id)}
							className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] md:items-end md:text-right lg:px-10"
						>
							<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
								<span>Acara Berikutnya</span>
								<RiArrowRightLine className="h-3.5 w-3.5" aria-hidden="true" />
							</span>
							<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
								{nextEvent.title}
							</span>
						</button>
					) : (
						<button
							type="button"
							onClick={() => navigate('/acara')}
							className="group flex cursor-pointer flex-col items-start gap-2 px-6 py-7 text-left transition-colors hover:bg-[#121216] md:items-end md:text-right lg:px-10"
						>
							<span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#8E8E95] group-hover:text-[#FF4D24]">
								<span>Kembali ke Kalender</span>
								<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
							</span>
							<span className="font-display text-base leading-snug font-bold text-[#F4F4F0] group-hover:text-[#FF4D24] sm:text-lg">
								Jelajahi semua agenda pelatihan &amp; forum publik
							</span>
						</button>
					)}
				</div>
			</nav>
		</article>
	);
}
