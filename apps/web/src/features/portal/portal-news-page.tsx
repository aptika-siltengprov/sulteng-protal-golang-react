import {
	RiArrowRightUpLine,
	RiChatNewLine,
	RiCheckboxCircleLine,
	RiCheckLine,
	RiErrorWarningLine,
	RiShareLine
} from '@remixicon/react';
import { type FormEvent, useMemo, useState } from 'react';
import { filterByCategory } from './model';
import { POLICY_CONSULTATIONS } from './model.civic-data';
import { NEWS_ARTICLES, NEWS_CATEGORIES, REGIONAL_AGENDA, SERVICE_HOURS } from './model.data';
import { PORTAL_EVENTS } from './model.events-data';
import type { AgendaItem, ConsultationComment, NewsArticle, NewsCategory } from './model.types';
import { usePortal } from './portal-context';
import { PortalPageHero } from './portal-page-hero';
import { ResilientImage } from './resilient-image';
import { Reveal } from './reveal';

const INITIAL_COMMENTS: ConsultationComment[] = [
	{
		id: 'c-01',
		consultationId: 'konsultasi-raperda-umkm',
		authorName: 'Hendra Wijaya',
		organization: 'Koperasi Tani Parigi',
		comment:
			'Kami mengusulkan agar kurasi e-Katalog Lokal cukup memakai NIB dan sertifikat PIRT/Halal tanpa syarat kantor berbadan PT agar kelompok tani desa bisa ikut pengadaan.',
		submittedAt: '22 Des 2026'
	},
	{
		id: 'c-02',
		consultationId: 'konsultasi-tarif-brt',
		authorName: 'Nurul Aini',
		organization: 'Komunitas Pelajar & Disabilitas',
		comment:
			'Mohon seluruh halte baru koridor pelajar dilengkapi jalur landai kursi roda dan jadwal keberangkatan pertama dimulai pukul 05:45 WITA.',
		submittedAt: '21 Des 2026'
	}
];

function SecondaryNewsRow({
	article,
	onSelect
}: {
	article: NewsArticle;
	onSelect: (article: NewsArticle) => void;
}) {
	return (
		<article className="group flex flex-col justify-between gap-5 px-6 py-7 transition-colors hover:bg-[#111114] sm:flex-row sm:items-center lg:px-10">
			<div className="max-w-xl space-y-2.5">
				<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
					<span className="text-[#FF4D24]">{article.category}</span>
					<span aria-hidden="true">·</span>
					<span className="tabular-nums">{article.date}</span>
					<span aria-hidden="true">·</span>
					<span>{article.readTime}</span>
					<span aria-hidden="true">·</span>
					<span>{article.author}</span>
				</div>

				<h3 className="font-display text-lg leading-snug font-bold tracking-[-0.02em] text-[#F4F4F0] sm:text-xl">
					{article.title}
				</h3>

				<p className="text-sm leading-relaxed text-[#8E8E95]">{article.excerpt}</p>
			</div>

			<div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
				<button
					type="button"
					onClick={() => onSelect(article)}
					className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
				>
					<span>Baca Artikel</span>
					<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
				</button>
			</div>
		</article>
	);
}

function AgendaRow({
	agenda,
	onSelect
}: {
	agenda: AgendaItem;
	onSelect: (agenda: AgendaItem) => void;
}) {
	return (
		<button
			type="button"
			onClick={() => onSelect(agenda)}
			className="group flex w-full cursor-pointer items-start gap-4 py-4 text-left transition-colors hover:text-[#FF4D24] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4D24]"
		>
			<div className="flex w-12 shrink-0 flex-col items-center border border-white/15 bg-[#0B0B0C] py-2 font-mono">
				<span className="text-base leading-none font-semibold text-[#F4F4F0] tabular-nums">
					{agenda.date}
				</span>
				<span className="mt-1 text-[10px] text-[#FF4D24]">{agenda.month}</span>
			</div>

			<div className="min-w-0 flex-1 space-y-1">
				<p className="font-display text-sm leading-snug font-semibold text-[#F4F4F0] transition-colors group-hover:text-[#FF4D24]">
					{agenda.title}
				</p>
				<p className="text-xs text-[#8E8E95]">
					{agenda.location} · {agenda.quota}
				</p>
			</div>

			<RiArrowRightUpLine
				className="mt-1 h-4 w-4 shrink-0 text-[#71717A] transition-colors group-hover:text-[#FF4D24]"
				aria-hidden="true"
			/>
		</button>
	);
}

function ConsultationCommentRow({ item }: { item: ConsultationComment }) {
	return (
		<div className="space-y-1.5 py-4 text-xs">
			<div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#8E8E95]">
				<span className="text-[#F4F4F0]">
					{item.authorName} · {item.organization}
				</span>
				<span>{item.submittedAt}</span>
			</div>
			<p className="leading-relaxed text-[#D4D4D8]">{item.comment}</p>
		</div>
	);
}

function PortalNewsAgendaSection({
	onSelectArticle,
	onSelectAgenda,
	onNavigateEvents
}: {
	onSelectArticle: (article: NewsArticle) => void;
	onSelectAgenda: (agenda: AgendaItem) => void;
	onNavigateEvents?: () => void;
}) {
	const [activeCategory, setActiveCategory] = useState<NewsCategory>('Semua');
	const [sharedId, setSharedId] = useState<string | null>(null);

	const visibleArticles = useMemo(
		() => filterByCategory(NEWS_ARTICLES, activeCategory, 'Semua'),
		[activeCategory]
	);

	const leadArticle = visibleArticles[0];
	const secondaryArticles = visibleArticles.slice(1);

	const handleShare = (article: NewsArticle) => {
		const shareUrl = `${window.location.origin}/berita/${article.id}`;
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(shareUrl).catch(() => {});
		}
		setSharedId(article.id);
		window.setTimeout(() => {
			setSharedId((current) => (current === article.id ? null : current));
		}, 2200);
	};

	return (
		<section
			id="berita"
			aria-labelledby="berita-heading"
			className="scroll-mt-16 border-b border-white/10 bg-[#0B0B0C]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-8 border-b border-white/10 px-6 py-14 lg:flex-row lg:items-end lg:px-10 lg:py-20">
					<div className="max-w-xl space-y-4">
						<p className="font-mono text-xs text-[#8E8E95]">
							01. Berita, Siaran Pers &amp; Papan Informasi
						</p>
						<h2
							id="berita-heading"
							className="font-display text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.02] font-bold tracking-[-0.03em] [text-wrap:balance] text-[#F4F4F0]"
						>
							Kabar resmi kebijakan, pelatihan, dan jadwal daerah.
						</h2>
					</div>

					<div className="flex flex-col items-start gap-3 lg:shrink-0 lg:items-end">
						<div
							role="group"
							aria-label="Saring berita dan informasi"
							className="inline-flex flex-wrap items-center gap-1 border border-white/10 bg-[#131316] p-1"
						>
							{NEWS_CATEGORIES.map((category) => {
								const isActive = activeCategory === category;
								return (
									<button
										key={category}
										type="button"
										aria-pressed={isActive}
										onClick={() => setActiveCategory(category)}
										className={`h-9 shrink-0 cursor-pointer px-3.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24] ${
											isActive
												? 'bg-[#F4F4F0] text-[#0B0B0C]'
												: 'text-[#8E8E95] hover:text-[#F4F4F0]'
										}`}
									>
										{category}
									</button>
								);
							})}
						</div>
						<p className="font-mono text-xs text-[#8E8E95] tabular-nums" data-testid="news-count">
							Menampilkan {visibleArticles.length} publikasi resmi PPID
						</p>
					</div>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="divide-y divide-white/10 border-b border-white/10 lg:col-span-8 lg:border-r lg:border-b-0">
						{leadArticle && (
							<article className="p-6 lg:p-10">
								<Reveal className="space-y-6">
									{leadArticle.image && (
										<div className="aspect-[16/9] w-full overflow-hidden border border-white/10 bg-[#131316]">
											<ResilientImage
												src={leadArticle.image}
												alt={leadArticle.imageAlt ?? leadArticle.title}
												title={leadArticle.title}
												className="h-full w-full"
												imgClassName="reveal-media"
											/>
										</div>
									)}

									<div className="space-y-4">
										<div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#8E8E95]">
											<span className="text-[#FF4D24]">{leadArticle.category}</span>
											<span aria-hidden="true">·</span>
											<span className="tabular-nums">{leadArticle.date}</span>
											<span aria-hidden="true">·</span>
											<span>{leadArticle.readTime}</span>
											<span aria-hidden="true">·</span>
											<span>Oleh {leadArticle.author}</span>
										</div>

										<h3 className="font-display text-[clamp(1.5rem,2.5vw,2.2rem)] leading-[1.1] font-bold tracking-[-0.025em] [text-wrap:balance] text-[#F4F4F0]">
											{leadArticle.title}
										</h3>

										<p className="max-w-2xl text-[15px] leading-relaxed text-[#8E8E95]">
											{leadArticle.excerpt}
										</p>
									</div>

									<div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
										<button
											type="button"
											onClick={() => onSelectArticle(leadArticle)}
											className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 bg-[#F4F4F0] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D24]"
										>
											<span>Baca Siaran Pers</span>
											<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
										</button>

										<button
											type="button"
											onClick={() => handleShare(leadArticle)}
											className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-3.5 text-xs font-medium whitespace-nowrap text-[#D4D4D8] transition-colors hover:border-white/40 hover:text-[#F4F4F0]"
										>
											{sharedId === leadArticle.id ? (
												<>
													<RiCheckLine className="h-3.5 w-3.5 text-[#FF4D24]" aria-hidden="true" />
													<span>Tautan Disalin</span>
												</>
											) : (
												<>
													<RiShareLine className="h-3.5 w-3.5" aria-hidden="true" />
													<span>Bagikan</span>
												</>
											)}
										</button>
									</div>
								</Reveal>
							</article>
						)}

						<div className="divide-y divide-white/10">
							{secondaryArticles.map((article) => (
								<SecondaryNewsRow key={article.id} article={article} onSelect={onSelectArticle} />
							))}
						</div>
					</div>

					<aside
						aria-label="Papan informasi dan agenda daerah"
						className="flex flex-col divide-y divide-white/10 bg-[#0E0E11] lg:col-span-4"
					>
						<div className="space-y-5 p-6 lg:p-8">
							<div className="space-y-1">
								<p className="font-mono text-xs text-[#FF4D24]">Papan Informasi</p>
								<h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F4F4F0]">
									Jam Pelayanan Resmi
								</h3>
							</div>

							<dl className="divide-y divide-white/10 border-y border-white/10">
								{SERVICE_HOURS.map((item) => (
									<div
										key={item.label}
										className="flex items-baseline justify-between gap-4 py-3 text-xs"
									>
										<dt className="text-[#8E8E95]">{item.label}</dt>
										<dd className="text-right font-mono text-[#F4F4F0] tabular-nums">
											{item.value}
										</dd>
									</div>
								))}
							</dl>
						</div>

						<div className="flex-1 space-y-5 p-6 lg:p-8">
							<div className="space-y-1">
								<p className="font-mono text-xs text-[#8E8E95]">Agenda Terdekat · Januari 2027</p>
								<h3 className="font-display text-xl font-bold tracking-[-0.02em] text-[#F4F4F0]">
									Jadwal Pelatihan &amp; Forum Publik
								</h3>
							</div>

							<div className="divide-y divide-white/10 border-t border-white/10">
								{REGIONAL_AGENDA.map((agenda) => (
									<AgendaRow key={agenda.id} agenda={agenda} onSelect={onSelectAgenda} />
								))}
							</div>

							{onNavigateEvents && (
								<button
									type="button"
									onClick={onNavigateEvents}
									className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-1.5 border border-white/15 bg-[#0B0B0C] px-4 text-xs font-semibold text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
								>
									<span>Buka Semua Kalender &amp; Acara</span>
									<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							)}
						</div>
					</aside>
				</div>
			</div>
		</section>
	);
}

function PortalPolicyConsultationSection() {
	const [activeId, setActiveId] = useState(POLICY_CONSULTATIONS[0]!.id);
	const [comments, setComments] = useState<ConsultationComment[]>(INITIAL_COMMENTS);
	const [authorName, setAuthorName] = useState('');
	const [organization, setOrganization] = useState('');
	const [commentText, setCommentText] = useState('');
	const [errorMsg, setErrorMsg] = useState<string | null>(null);
	const [submittedNotice, setSubmittedNotice] = useState(false);

	const activeConsultation =
		POLICY_CONSULTATIONS.find((item) => item.id === activeId) ?? POLICY_CONSULTATIONS[0]!;

	const activeComments = comments.filter((c) => c.consultationId === activeConsultation.id);
	const totalCount = activeConsultation.initialCommentCount + activeComments.length;

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (authorName.trim().length < 2) {
			setErrorMsg('Masukkan nama Anda atau inisial (minimal 2 karakter).');
			return;
		}
		if (commentText.trim().length < 15) {
			setErrorMsg('Tuliskan masukan kebijakan minimal 15 karakter agar dapat dikaji tim perumus.');
			return;
		}

		const nextComment: ConsultationComment = {
			id: `c-${String(comments.length + 1).padStart(2, '0')}`,
			consultationId: activeConsultation.id,
			authorName: authorName.trim(),
			organization: organization.trim() || 'Warga Provinsi Sulawesi Tengah',
			comment: commentText.trim(),
			submittedAt: '25 Des 2026 · Baru saja'
		};
		setComments((prev) => [nextComment, ...prev]);
		setAuthorName('');
		setOrganization('');
		setCommentText('');
		setErrorMsg(null);
		setSubmittedNotice(true);
	};

	return (
		<section
			id="konsultasi-publik"
			aria-labelledby="konsultasi-heading"
			className="border-b border-white/10 bg-[#0E0E11]"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-6 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10">
					<div className="max-w-2xl space-y-3">
						<p className="font-mono text-xs text-[#FF4D24]">
							02. Partisipasi Kebijakan Hulu · Konsultasi Publik Terbuka
						</p>
						<h2
							id="konsultasi-heading"
							className="font-display text-2xl font-bold tracking-[-0.025em] text-[#F4F4F0] sm:text-3xl"
						>
							Beri masukan sebelum peraturan daerah disahkan.
						</h2>
					</div>

					<div
						role="group"
						aria-label="Pilih topik konsultasi publik"
						className="inline-flex flex-wrap gap-1 border border-white/10 bg-[#131316] p-1"
					>
						{POLICY_CONSULTATIONS.map((item) => {
							const isActive = item.id === activeConsultation.id;
							return (
								<button
									key={item.id}
									type="button"
									aria-pressed={isActive}
									onClick={() => {
										setActiveId(item.id);
										setSubmittedNotice(false);
										setErrorMsg(null);
									}}
									className={`h-9 shrink-0 cursor-pointer px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
										isActive
											? 'bg-[#F4F4F0] font-semibold text-[#0B0B0C]'
											: 'text-[#8E8E95] hover:text-[#F4F4F0]'
									}`}
								>
									{item.code}
								</button>
							);
						})}
					</div>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12">
					<div className="space-y-6 border-b border-white/10 p-6 lg:col-span-7 lg:border-r lg:border-b-0 lg:p-10">
						<div className="space-y-3">
							<p className="font-mono text-xs text-[#8E8E95]">
								<span className="text-[#FF4D24]">{activeConsultation.status}</span> · Batas Masukan:{' '}
								{activeConsultation.deadline} · {activeConsultation.agency}
							</p>
							<h3 className="font-display text-xl leading-snug font-bold text-[#F4F4F0] sm:text-2xl">
								{activeConsultation.title}
							</h3>
							<p className="text-sm leading-relaxed text-[#8E8E95]">{activeConsultation.summary}</p>
						</div>

						<div className="space-y-2 border-y border-white/10 py-4">
							<p className="font-mono text-xs text-[#FF4D24]">Pertanyaan Kunci Uji Publik</p>
							<ul className="space-y-2 text-xs text-[#D4D4D8]">
								{activeConsultation.keyQuestions.map((q, idx) => (
									<li key={q} className="flex items-baseline gap-2.5">
										<span className="font-mono text-[#FF4D24] tabular-nums">0{idx + 1}.</span>
										<span>{q}</span>
									</li>
								))}
							</ul>
						</div>

						<div className="space-y-3">
							<p
								data-testid="consultation-comment-count"
								className="font-mono text-xs text-[#8E8E95] tabular-nums"
							>
								{totalCount} masukan warga tercatat (menampilkan terbaru)
							</p>
							<div className="divide-y divide-white/10 border-t border-white/10">
								{activeComments.map((item) => (
									<ConsultationCommentRow key={item.id} item={item} />
								))}
							</div>
						</div>
					</div>

					<div className="bg-[#111114] p-6 lg:col-span-5 lg:p-10">
						<form onSubmit={handleSubmit} noValidate className="space-y-4">
							<div className="space-y-1">
								<p className="font-mono text-xs text-[#FF4D24]">Kirim Tanggapan Tertulis</p>
								<p className="text-xs text-[#8E8E95]">
									Setiap tanggapan direkap oleh Biro Hukum &amp; perangkat daerah terkait sebelum
									penetapan regulasi.
								</p>
							</div>

							{submittedNotice && (
								<div
									role="status"
									className="flex items-start gap-2 border border-white/15 bg-[#0B0B0C] p-3.5 text-xs text-[#F4F4F0]"
								>
									<RiCheckboxCircleLine
										className="mt-0.5 h-4 w-4 shrink-0 text-[#FF4D24]"
										aria-hidden="true"
									/>
									<span>Masukan Anda telah ditambahkan ke daftar uji publik.</span>
								</div>
							)}

							<div>
								<label htmlFor="consul-name" className="mb-1.5 block text-xs text-[#D4D4D8]">
									Nama / Inisial Warga
								</label>
								<input
									id="consul-name"
									type="text"
									value={authorName}
									onChange={(e) => setAuthorName(e.target.value)}
									placeholder="Contoh: Rahmat Hidayat"
									className="h-10 w-full border border-white/15 bg-[#0B0B0C] px-3 text-sm text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
								/>
							</div>

							<div>
								<label htmlFor="consul-org" className="mb-1.5 block text-xs text-[#D4D4D8]">
									Unsur / Komunitas (Opsional)
								</label>
								<input
									id="consul-org"
									type="text"
									value={organization}
									onChange={(e) => setOrganization(e.target.value)}
									placeholder="Contoh: Pelaku UMKM / Orang Tua Siswa / Warga"
									className="h-10 w-full border border-white/15 bg-[#0B0B0C] px-3 text-sm text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
								/>
							</div>

							<div>
								<label htmlFor="consul-comment" className="mb-1.5 block text-xs text-[#D4D4D8]">
									Masukan atau Usulan Pasal
								</label>
								<textarea
									id="consul-comment"
									rows={4}
									value={commentText}
									onChange={(e) => setCommentText(e.target.value)}
									placeholder="Tuliskan usulan konkret Anda terkait rancangan kebijakan ini..."
									className="w-full resize-y border border-white/15 bg-[#0B0B0C] p-3 text-sm text-[#F4F4F0] placeholder:text-[#52525B] focus:border-[#FF4D24] focus:outline-none"
								/>
							</div>

							{errorMsg && (
								<p role="alert" className="flex items-center gap-1.5 text-xs text-[#FF6B4A]">
									<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
									<span>{errorMsg}</span>
								</p>
							)}

							<button
								type="submit"
								className="inline-flex h-10 cursor-pointer items-center gap-2 bg-[#FF4D24] px-5 text-xs font-semibold text-[#0B0B0C] transition-colors hover:bg-[#FF623D]"
							>
								<RiChatNewLine className="h-4 w-4" aria-hidden="true" />
								<span>Kirim Masukan Kebijakan</span>
							</button>
						</form>
					</div>
				</div>
			</div>
		</section>
	);
}

export function PortalNewsPage() {
	const { navigate, openArticle, openEvent, openModal } = usePortal();

	return (
		<>
			<PortalPageHero
				indexLabel="Halaman 03 · Berita & Partisipasi"
				breadcrumbLabel="Berita & Partisipasi"
				eyebrow="PPID Pelaksana · Konsultasi Kebijakan & Agenda Daerah"
				mutedHeadline="Siaran pers, jadwal, dan uji publik kebijakan."
				primaryHeadline="Ikuti perkembangan resmi sekaligus beri masukan atas Raperda."
				description="Informasi resmi perangkat daerah, jam loket pelayanan, agenda pelatihan gratis, serta ruang konsultasi publik terbuka sebelum peraturan daerah ditetapkan."
				aside={
					<div className="flex flex-wrap items-center gap-3">
						<button
							type="button"
							onClick={() => navigate('/acara')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 bg-[#F4F4F0] px-4 text-xs font-semibold whitespace-nowrap text-[#0B0B0C] transition-colors hover:bg-[#FF4D24]"
						>
							<span>Kalender &amp; Acara Daerah</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
						<button
							type="button"
							onClick={() => navigate('/media')}
							className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 border border-white/15 px-4 text-xs font-semibold whitespace-nowrap text-[#F4F4F0] transition-colors hover:border-[#FF4D24] hover:text-[#FF4D24]"
						>
							<span>Video &amp; Foto Kegiatan</span>
							<RiArrowRightUpLine className="h-3.5 w-3.5" aria-hidden="true" />
						</button>
					</div>
				}
			/>
			<PortalNewsAgendaSection
				onSelectArticle={(article) => openArticle(article.id)}
				onSelectAgenda={(agenda) => {
					const matchingEvent = PORTAL_EVENTS.find((ev) => ev.id === agenda.id);
					if (matchingEvent) {
						openEvent(matchingEvent.id);
					} else {
						openModal({ kind: 'agenda', data: agenda });
					}
				}}
				onNavigateEvents={() => navigate('/acara')}
			/>
			<PortalPolicyConsultationSection />
		</>
	);
}
