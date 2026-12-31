/**
 * Urth local vault — IndexedDB first, localStorage fallback.
 *
 * Browser storage is a working shelf, not an archive. IndexedDB gives us more
 * room and fewer surprises than localStorage, and the workbench asks the
 * browser for persistent storage, but the only durable backup is an exported
 * Urth Folio. Legacy localStorage records are migrated on first load.
 */

export type VaultMode = 'indexeddb' | 'localstorage' | 'unavailable';

export interface VaultLoadResult<T> {
	value: T | null;
	mode: VaultMode;
	migrated: boolean;
}

export interface StorageHealth {
	mode: VaultMode;
	persistent: boolean;
	usage: number | null;
	quota: number | null;
	supported: boolean;
}

const DB_NAME = 'urth-vault';
const DB_VERSION = 1;
const STORE = 'records';
const FALLBACK_PREFIX = 'urth.vault.';

let dbPromise: Promise<IDBDatabase> | null = null;
let writeQueue: Promise<VaultMode> = Promise.resolve('unavailable');

function openDatabase(): Promise<IDBDatabase> {
	if (typeof indexedDB === 'undefined') return Promise.reject(new Error('IndexedDB is not available.'));
	if (!dbPromise) {
		dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
			const request = indexedDB.open(DB_NAME, DB_VERSION);
			request.onupgradeneeded = () => {
				const db = request.result;
				if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
			};
			request.onsuccess = () => resolve(request.result);
			request.onerror = () => {
				dbPromise = null;
				reject(request.error ?? new Error('Could not open the local vault.'));
			};
			request.onblocked = () => {
				dbPromise = null;
				reject(new Error('The local vault is blocked by another tab.'));
			};
		});
	}
	return dbPromise;
}

function readFromDatabase(db: IDBDatabase, key: string): Promise<unknown> {
	return new Promise((resolve, reject) => {
		const transaction = db.transaction(STORE, 'readonly');
		const request = transaction.objectStore(STORE).get(key);
		request.onsuccess = () => resolve(request.result ?? null);
		request.onerror = () => reject(request.error ?? new Error('Could not read the local vault.'));
	});
}

function writeToDatabase(db: IDBDatabase, key: string, value: unknown): Promise<void> {
	return new Promise((resolve, reject) => {
		const transaction = db.transaction(STORE, 'readwrite');
		transaction.objectStore(STORE).put(value, key);
		transaction.oncomplete = () => resolve();
		transaction.onerror = () => reject(transaction.error ?? new Error('Could not write the local vault.'));
		transaction.onabort = () => reject(transaction.error ?? new Error('The local vault write was aborted.'));
	});
}

async function writeValueNow(key: string, value: unknown): Promise<VaultMode> {
	try {
		const db = await openDatabase();
		await writeToDatabase(db, key, value);
		return 'indexeddb';
	} catch {
		try {
			localStorage.setItem(FALLBACK_PREFIX + key, JSON.stringify(value));
			return 'localstorage';
		} catch {
			return 'unavailable';
		}
	}
}

/** Serialized so rapid autosaves cannot land out of order. */
export function writeVaultValue(key: string, value: unknown): Promise<VaultMode> {
	const next = writeQueue.catch(() => 'unavailable' as VaultMode).then(() => writeValueNow(key, value));
	writeQueue = next;
	return next;
}

/**
 * Read a record from IndexedDB. If it is not there yet, check the old
 * localStorage key and migrate it when IndexedDB accepts the write.
 */
export async function loadVaultValue<T>(key: string, legacyLocalStorageKey?: string): Promise<VaultLoadResult<T>> {
	if (typeof window === 'undefined') return { value: null, mode: 'unavailable', migrated: false };
	let mode: VaultMode = 'unavailable';
	try {
		const db = await openDatabase();
		mode = 'indexeddb';
		const value = await readFromDatabase(db, key);
		if (value !== null && value !== undefined) {
			return { value: value as T, mode, migrated: false };
		}
	} catch {
		mode = 'unavailable';
	}

	if (legacyLocalStorageKey) {
		try {
			const raw = localStorage.getItem(legacyLocalStorageKey);
			if (raw) {
				const value = JSON.parse(raw) as T;
				const written = await writeValueNow(key, value);
				if (written === 'indexeddb') {
					try {
						localStorage.removeItem(legacyLocalStorageKey);
					} catch {
						// Leaving the legacy copy in place is harmless.
					}
				}
				return { value, mode: written, migrated: written === 'indexeddb' };
			}
		} catch {
			// A corrupt legacy record should not block the workbench.
		}
	}

	try {
		const raw = localStorage.getItem(FALLBACK_PREFIX + key);
		if (raw) {
			return { value: JSON.parse(raw) as T, mode: 'localstorage', migrated: false };
		}
	} catch {
		// fall through to an empty result
	}

	return { value: null, mode: mode === 'indexeddb' ? 'indexeddb' : 'localstorage', migrated: false };
}

export async function getStorageHealth(): Promise<StorageHealth> {
	const result: StorageHealth = {
		mode: 'unavailable',
		persistent: false,
		usage: null,
		quota: null,
		supported: typeof navigator !== 'undefined' && Boolean(navigator.storage)
	};
	if (typeof window === 'undefined') return result;
	try {
		const db = await openDatabase();
		const transaction = db.transaction(STORE, 'readonly');
		result.mode = transaction ? 'indexeddb' : 'unavailable';
	} catch {
		try {
			localStorage.setItem(FALLBACK_PREFIX + '__probe', '1');
			localStorage.removeItem(FALLBACK_PREFIX + '__probe');
			result.mode = 'localstorage';
		} catch {
			result.mode = 'unavailable';
		}
	}
	if (typeof navigator !== 'undefined' && navigator.storage) {
		try {
			result.persistent = await navigator.storage.persisted();
		} catch {
			result.persistent = false;
		}
		if (navigator.storage.estimate) {
			try {
				const estimate = await navigator.storage.estimate();
				result.usage = typeof estimate.usage === 'number' ? estimate.usage : null;
				result.quota = typeof estimate.quota === 'number' ? estimate.quota : null;
			} catch {
				// estimates are optional
			}
		}
	}
	return result;
}

export async function requestPersistentStorage(): Promise<boolean> {
	if (typeof navigator === 'undefined' || !navigator.storage?.persist) return false;
	try {
		return await navigator.storage.persist();
	} catch {
		return false;
	}
}
