import {
	CONLANG_SCHEMA_VERSION,
	CONLANG_STORAGE_KEY,
	importProject,
	type ConlangStore,
	type LanguageProject
} from './model';
import { createPackilvanianStarter } from './starter';

function hydrateProject(raw: unknown): LanguageProject | null {
	if (!raw || typeof raw !== 'object') return null;
	try {
		const project = importProject(raw);
		const candidate = raw as Record<string, unknown>;
		if (typeof candidate.id === 'string' && candidate.id.trim()) project.id = candidate.id;
		if (typeof candidate.createdAt === 'number') project.createdAt = candidate.createdAt;
		if (typeof candidate.updatedAt === 'number') project.updatedAt = candidate.updatedAt;
		return project;
	} catch {
		return null;
	}
}

export function defaultConlangStore(): ConlangStore {
	const starter = createPackilvanianStarter();
	return { version: CONLANG_SCHEMA_VERSION, projects: [starter], activeId: starter.id };
}

export function loadConlangStore(): ConlangStore {
	if (typeof localStorage === 'undefined') return defaultConlangStore();
	try {
		const raw = localStorage.getItem(CONLANG_STORAGE_KEY);
		if (!raw) return defaultConlangStore();
		const parsed = JSON.parse(raw) as Record<string, unknown>;
		const rawProjects = Array.isArray(parsed.projects) ? parsed.projects : [];
		const projects = rawProjects
			.map(hydrateProject)
			.filter((project): project is LanguageProject => project !== null);
		if (!projects.length) return defaultConlangStore();
		const activeId =
			typeof parsed.activeId === 'string' && projects.some((project) => project.id === parsed.activeId)
				? parsed.activeId
				: projects[0].id;
		return { version: CONLANG_SCHEMA_VERSION, projects, activeId };
	} catch {
		return defaultConlangStore();
	}
}

export function saveConlangStore(store: ConlangStore): boolean {
	if (typeof localStorage === 'undefined') return false;
	try {
		localStorage.setItem(CONLANG_STORAGE_KEY, JSON.stringify(store));
		return true;
	} catch {
		return false;
	}
}
