import SQLite, {type SQLiteDatabase} from 'react-native-sqlite-storage';

import {CREATE_USERS_TABLE} from './schema';

SQLite.enablePromise(true);

let dbInstance: SQLiteDatabase | null = null;

export const getDb = async (): Promise<SQLiteDatabase> => {
  if (dbInstance) {
    return dbInstance;
  }
  dbInstance = await SQLite.openDatabase({
    name: 'user-management.db',
    location: 'default',
  });
  return dbInstance;
};

export const initDb = async (): Promise<SQLiteDatabase> => {
  try {
    const db = await getDb();
    await db.executeSql(CREATE_USERS_TABLE);
    try {
      await db.executeSql(
        "ALTER TABLE users ADD COLUMN origin TEXT NOT NULL DEFAULT 'remote'",
      );
    } catch (error) {
      // Column already exists or migration not needed.
    }
    return db;
  } catch (error) {
    throw error;
  }
};
