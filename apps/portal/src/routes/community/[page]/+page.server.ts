import { error } from '@sveltejs/kit';
import { communityDocs, getCommunityDoc } from '../../../lib/content';

export const prerender = true;

export const entries = () => Object.keys(communityDocs).map((page) => ({ page }));

export const load = ({ params }: { params: { page: string } }) => {
	const doc = getCommunityDoc(params.page);
	if (!doc) throw error(404, 'Page not found');
	return { doc };
};
