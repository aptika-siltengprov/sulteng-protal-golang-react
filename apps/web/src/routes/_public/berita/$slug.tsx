import { createFileRoute, getRouteApi, useNavigate } from '@tanstack/react-router';
import { useCallback } from 'react';
import type { PortalNavigateFn } from '@/components/portal';
import { NEWS_ARTICLES, PortalArticleDetailPage } from '@/features/articles';

const publicRouteApi = getRouteApi('/_public');

export const Route = createFileRoute('/_public/berita/$slug')({
	head: ({ params }) => {
		const match = NEWS_ARTICLES.find((item) => item.id.toLowerCase() === params.slug.toLowerCase());
		return {
			meta: [
				{
					title: match
						? `${match.title} — sultengprov.go.id`
						: 'Artikel Tidak Ditemukan — sultengprov.go.id'
				},
				{
					name: 'description',
					content: match
						? match.excerpt
						: 'Publikasi yang Anda cari tidak tersedia di portal resmi Pemerintah Provinsi Sulawesi Tengah.'
				}
			]
		};
	},
	component: ArticleDetailRoute
});

function ArticleDetailRoute() {
	const { siteSettings } = publicRouteApi.useLoaderData();
	const { slug } = Route.useParams();
	const navigate = useNavigate();

	const handleNavigate = useCallback<PortalNavigateFn>(
		(routeOrTarget) => {
			const target = typeof routeOrTarget === 'string' ? { to: routeOrTarget } : routeOrTarget;
			if (target.to === '/ppid') {
				void navigate({
					to: '/ppid',
					search: target.search?.type ? { type: target.search.type } : {},
					hash: target.hash
				});
				return;
			}
			void navigate({ to: target.to, hash: target.hash });
		},
		[navigate]
	);

	const handleOpenArticle = useCallback(
		(articleId: string) => {
			void navigate({ to: '/berita/$slug', params: { slug: articleId } });
		},
		[navigate]
	);

	const handleOpenEvent = useCallback(
		(eventId: string) => {
			void navigate({ to: '/acara/$slug', params: { slug: eventId } });
		},
		[navigate]
	);

	return (
		<PortalArticleDetailPage
			slug={slug}
			onNavigate={handleNavigate}
			onOpenArticle={handleOpenArticle}
			onOpenEvent={handleOpenEvent}
			organizerEmail={siteSettings.officialEmail}
		/>
	);
}
