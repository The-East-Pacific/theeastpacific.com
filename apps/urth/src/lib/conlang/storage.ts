import { CONLANG_SCHEMA_VERSION, type ConlangStore } from './model';
import { createPackilvanianStarter } from './starter';

export function defaultConlangStore(): ConlangStore {
	const starter = createPackilvanianStarter();
	return { version: CONLANG_SCHEMA_VERSION, projects: [starter], activeId: starter.id };
}
