import { posts } from '../lib/content';
import { forumTopics } from '../lib/forum';

export const prerender = true;

export const load = () => ({
	posts,
	featured: posts[0] ?? null,
	rest: posts.slice(1),
	forumTopics
});
