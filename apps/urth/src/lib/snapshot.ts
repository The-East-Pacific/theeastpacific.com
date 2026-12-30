export type Severity = 'high' | 'medium' | 'low' | 'info';

export interface Issue {
	id: string;
	entity_id: string;
	entity_name: string;
	severity: Severity;
	code: string;
	message: string;
	fields: string[];
	raw?: Record<string, unknown>;
	computed?: Record<string, unknown>;
	suggestion?: string | null;
	review_status?: string;
}

export interface KeyFact {
	label: string;
	value: string;
}

export interface Row {
	field: string;
	value: string;
	raw: string;
	source_field: string;
	status: string;
	note: string;
	issues: string;
}

export interface SnapshotEntity {
	id: string;
	name: string;
	kind: string;
	kind_basis: string;
	subtype?: string | null;
	status: string;
	review_context?: string | null;
	aliases?: string[];
	sources: {
		wiki_title?: string;
		wiki_url?: string;
		revision_url?: string | null;
		revision_id?: number | string;
		revision_timestamp?: string;
		raw_file?: string;
		page_id?: number | string;
	};
	key_facts: KeyFact[];
	rows: Row[];
	issue_ids: string[];
}

export interface SnapshotData {
	meta: {
		name: string;
		pilot: string;
		generated_at: string;
		extraction: string;
		review_status: string;
		sources: string;
	};
	summary: {
		entity_count: number;
		issue_count: number;
		issues_by_severity: Record<Severity, number>;
		issues_by_code: Record<string, number>;
	};
	issues: Issue[];
	entities: SnapshotEntity[];
}

export const SEVERITY_LABEL: Record<Severity, string> = {
	high: 'High',
	medium: 'Medium',
	low: 'Low',
	info: 'Info'
};

export const SEVERITIES: Severity[] = ['high', 'medium', 'low', 'info'];

export const KIND_LABEL: Record<string, string> = {
	sovereign_state: 'Sovereign state',
	territory: 'Territory',
	contested_territory: 'Contested territory',
	unknown: 'Unresolved'
};

export function kindLabel(kind: string): string {
	return KIND_LABEL[kind] ?? kind.replaceAll('_', ' ');
}
