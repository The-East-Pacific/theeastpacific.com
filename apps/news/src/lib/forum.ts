import data from '../data/latest-topics.json';

export interface ForumTopic {
	title: string;
	url: string;
	author: string;
	date: string;
}

export const forumTopics: ForumTopic[] = (data.items ?? []).slice(0, 6);
