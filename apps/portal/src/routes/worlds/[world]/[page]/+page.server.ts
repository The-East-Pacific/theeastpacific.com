import { error } from '@sveltejs/kit';
import { getWorldDoc, worldDocs } from '../../../../lib/content';

export const prerender = true;

export const entries = () =>
	Object.entries(worldDocs).flatMap(([world, pages]) =>
		Object.keys(pages).map((page) => ({ world, page }))
	);

export const load = ({ params }: { params: { world: string; page: string } }) => {
	const doc = getWorldDoc(params.world, params.page);
	if (!doc) throw error(404, 'Page not found');
	return { doc };
};
