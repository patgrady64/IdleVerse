import Dexie from 'dexie';
import { accountDatabaseName } from './accountScope.js';
import { DATABASE_NAME, SCHEMA_V1 } from './schema.js';

/** Configure a database without opening it or touching existing localStorage. */
export function createIdleVerseDatabase({ name = DATABASE_NAME, ...options } = {}) {
  const database = new Dexie(name, options);
  database.version(1).stores(SCHEMA_V1);
  return database;
}

const databases = new Map();

/** Create the shared browser instance only when a repository actually needs it. */
export function getIdleVerseDatabase(accountId = null) {
  const name = accountDatabaseName(DATABASE_NAME, accountId);
  if (!databases.has(name)) databases.set(name, createIdleVerseDatabase({ name }));
  return databases.get(name);
}
