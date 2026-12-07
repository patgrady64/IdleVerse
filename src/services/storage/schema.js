// Keep every released schema definition immutable. Add a new version for upgrades.
export const DATABASE_NAME = 'idleverse:local';
export const DATABASE_VERSION = 1;

// Each string begins with the primary key, followed by queryable indexes.
// Unindexed fields (including large payloads) can still be stored in each row.
export const SCHEMA_V1 = Object.freeze({
  settings: 'key,updatedAt',
  activities: 'id,worldId,type,updatedAt',
  favorites: 'id,kind,targetId,createdAt,&[kind+targetId]',
  sessions: 'id,activityId,status,updatedAt,[activityId+status]',
  saves: 'id,activityId,updatedAt,[activityId+updatedAt]',
  art: 'id,activityId,updatedAt',
  xpLedger: 'id,activityId,createdAt',
});
