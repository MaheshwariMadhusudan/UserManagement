declare module 'react-native-sqlite-storage' {
  export type SQLiteDatabase = {
    executeSql: (
      sqlStatement: string,
      args?: Array<string | number | null>,
    ) => Promise<any>;
    sqlBatch: (statements: Array<[string, Array<any>]>) => Promise<any>;
  };

  const SQLite: {
    openDatabase: (config: {
      name: string;
      location: string;
    }) => Promise<SQLiteDatabase>;
    enablePromise: (enabled: boolean) => void;
  };

  export default SQLite;
}
