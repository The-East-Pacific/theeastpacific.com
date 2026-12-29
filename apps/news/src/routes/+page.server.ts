import { posts } from '../lib/content';

export const prerender = true;

export const load = () => ({
	posts,
	featured: posts[0] ?? null,
	rest: posts.slice(1)
});
