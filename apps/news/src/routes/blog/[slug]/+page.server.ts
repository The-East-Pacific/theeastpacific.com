import { error } from '@sveltejs/kit';
import { getPost, posts } from '../../../lib/content';

export const prerender = true;

export const entries = () => posts.map((post) => ({ slug: post.slug }));

export const load = ({ params }: { params: { slug: string } }) => {
	const post = getPost(params.slug);
	if (!post) throw error(404, 'Post not found');
	return { post };
};
