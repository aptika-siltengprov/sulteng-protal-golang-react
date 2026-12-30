import { RiChatNewLine, RiCheckboxCircleLine, RiErrorWarningLine } from '@remixicon/react';
import { type FormEvent, useState } from 'react';
import { POLICY_CONSULTATIONS } from '../model.civic-data';
import type { ConsultationComment } from '../model.types';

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

function ConsultationCommentRow({ item }: { item: ConsultationComment }) {
	return (
		<div className="space-y-1.5 py-4 text-xs">
			<div className="text-portal-muted flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
				<span className="text-portal-fg">
					{item.authorName} · {item.organization}
				</span>
				<span>{item.submittedAt}</span>
			</div>
			<p className="text-portal-fg-secondary leading-relaxed">{item.comment}</p>
		</div>
	);
}

export function NewsPolicyConsultationSection() {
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
			className="bg-portal-surface border-b border-white/10"
		>
			<div className="mx-auto max-w-[1440px]">
				<div className="flex flex-col justify-between gap-6 border-b border-white/10 px-6 py-12 lg:flex-row lg:items-end lg:px-10">
					<div className="max-w-2xl space-y-3">
						<p className="text-portal-accent font-mono text-xs">
							02. Partisipasi Kebijakan Hulu · Konsultasi Publik Terbuka
						</p>
						<h2
							id="konsultasi-heading"
							className="font-display text-portal-fg text-2xl font-bold tracking-[-0.025em] sm:text-3xl"
						>
							Beri masukan sebelum peraturan daerah disahkan.
						</h2>
					</div>

					<div
						role="group"
						aria-label="Pilih topik konsultasi publik"
						className="bg-portal-elevated inline-flex flex-wrap gap-1 border border-white/10 p-1"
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
											? 'bg-portal-fg text-portal-bg font-semibold'
											: 'text-portal-muted hover:text-portal-fg'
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
							<p className="text-portal-muted font-mono text-xs">
								<span className="text-portal-accent">{activeConsultation.status}</span> · Batas
								Masukan: {activeConsultation.deadline} · {activeConsultation.agency}
							</p>
							<h3 className="font-display text-portal-fg text-xl leading-snug font-bold sm:text-2xl">
								{activeConsultation.title}
							</h3>
							<p className="text-portal-muted text-sm leading-relaxed">
								{activeConsultation.summary}
							</p>
						</div>

						<div className="space-y-2 border-y border-white/10 py-4">
							<p className="text-portal-accent font-mono text-xs">Pertanyaan Kunci Uji Publik</p>
							<ul className="text-portal-fg-secondary space-y-2 text-xs">
								{activeConsultation.keyQuestions.map((q, idx) => (
									<li key={q} className="flex items-baseline gap-2.5">
										<span className="text-portal-accent font-mono tabular-nums">0{idx + 1}.</span>
										<span>{q}</span>
									</li>
								))}
							</ul>
						</div>

						<div className="space-y-3">
							<p
								data-testid="consultation-comment-count"
								className="text-portal-muted font-mono text-xs tabular-nums"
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

					<div className="bg-portal-surface-hover p-6 lg:col-span-5 lg:p-10">
						<form onSubmit={handleSubmit} noValidate className="space-y-4">
							<div className="space-y-1">
								<p className="text-portal-accent font-mono text-xs">Kirim Tanggapan Tertulis</p>
								<p className="text-portal-muted text-xs">
									Setiap tanggapan direkap oleh Biro Hukum &amp; perangkat daerah terkait sebelum
									penetapan regulasi.
								</p>
							</div>

							{submittedNotice && (
								<div
									role="status"
									className="bg-portal-bg text-portal-fg flex items-start gap-2 border border-white/15 p-3.5 text-xs"
								>
									<RiCheckboxCircleLine
										className="text-portal-accent mt-0.5 h-4 w-4 shrink-0"
										aria-hidden="true"
									/>
									<span>Masukan Anda telah ditambahkan ke daftar uji publik.</span>
								</div>
							)}

							<div>
								<label
									htmlFor="consul-name"
									className="text-portal-fg-secondary mb-1.5 block text-xs"
								>
									Nama / Inisial Warga
								</label>
								<input
									id="consul-name"
									type="text"
									value={authorName}
									onChange={(e) => setAuthorName(e.target.value)}
									placeholder="Contoh: Rahmat Hidayat"
									className="bg-portal-bg text-portal-fg placeholder:text-portal-dim focus:border-portal-accent h-10 w-full border border-white/15 px-3 text-sm focus:outline-none"
								/>
							</div>

							<div>
								<label
									htmlFor="consul-org"
									className="text-portal-fg-secondary mb-1.5 block text-xs"
								>
									Unsur / Komunitas (Opsional)
								</label>
								<input
									id="consul-org"
									type="text"
									value={organization}
									onChange={(e) => setOrganization(e.target.value)}
									placeholder="Contoh: Pelaku UMKM / Orang Tua Siswa / Warga"
									className="bg-portal-bg text-portal-fg placeholder:text-portal-dim focus:border-portal-accent h-10 w-full border border-white/15 px-3 text-sm focus:outline-none"
								/>
							</div>

							<div>
								<label
									htmlFor="consul-comment"
									className="text-portal-fg-secondary mb-1.5 block text-xs"
								>
									Masukan atau Usulan Pasal
								</label>
								<textarea
									id="consul-comment"
									rows={4}
									value={commentText}
									onChange={(e) => setCommentText(e.target.value)}
									placeholder="Tuliskan usulan konkret Anda terkait rancangan kebijakan ini..."
									className="bg-portal-bg text-portal-fg placeholder:text-portal-dim focus:border-portal-accent w-full resize-y border border-white/15 p-3 text-sm focus:outline-none"
								/>
							</div>

							{errorMsg && (
								<p
									role="alert"
									className="text-portal-accent-hover flex items-center gap-1.5 text-xs"
								>
									<RiErrorWarningLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
									<span>{errorMsg}</span>
								</p>
							)}

							<button
								type="submit"
								className="bg-portal-accent text-portal-bg hover:bg-portal-accent-hover inline-flex h-10 cursor-pointer items-center gap-2 px-5 text-xs font-semibold transition-colors"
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
