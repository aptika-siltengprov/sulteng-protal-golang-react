import type { PolicyConsultation } from './model.public';

export const SERVICE_HOURS = [
	{ label: 'Senin – Kamis', value: '08:00 – 16:00 WITA' },
	{ label: 'Jumat', value: '08:00 – 16:30 WITA' },
	{ label: 'Layanan Darurat', value: 'Call Center 112 (24 Jam)' },
	{ label: 'Kantor Gubernur', value: 'Jl. Dr. Sam Ratulangi No. 101, Palu' }
] as const;

export const POLICY_CONSULTATIONS: PolicyConsultation[] = [
	{
		id: 'konsultasi-raperda-umkm',
		code: 'KONSUL-2026-01',
		title: 'Uji Publik Raperda Perlindungan Lahan Pertanian & Irigasi Lembah Palu–Sigi',
		agency: 'Biro Hukum & Dinas Tanaman Pangan Hortikultura Sulteng',
		deadline: '31 Januari 2027',
		status: 'Dibuka',
		summary:
			'Mengundang petani, akademisi, dan masyarakat Sulawesi Tengah memberi masukan atas penetapan zona lahan pangan berkelanjutan dan skema insentif petani.',
		keyQuestions: [
			'Apakah batas zona lindung irigasi Gumbasa–Palu sudah selaras dengan kebutuhan petani lokal?',
			'Dukungan sarana pascapanen apa yang paling mendesak diatur dalam pasal turunan?'
		],
		initialCommentCount: 276
	},
	{
		id: 'konsultasi-tarif-brt',
		code: 'KONSUL-2026-02',
		title: 'Konsultasi Rancangan Pergub Rute Baru Koridor Trans Palu–Sigi–Donggala 2027',
		agency: 'Dinas Perhubungan Prov. Sulawesi Tengah',
		deadline: '20 Januari 2027',
		status: 'Dibuka',
		summary:
			'Penjaringan usulan titik halte prioritas dekat sekolah dan pasar rakyat, jam operasional pagi/malam, serta tarif subsidi Rp 0 bagi pelajar SMA/SMK, lansia, dan penyandang disabilitas.',
		keyQuestions: [
			'Koridor atau kawasan permukiman mana yang paling membutuhkan penambahan jam keberangkatan?',
			'Fasilitas aksesibilitas halte apa yang perlu diprioritaskan pada tahap pertama?'
		],
		initialCommentCount: 418
	}
];
