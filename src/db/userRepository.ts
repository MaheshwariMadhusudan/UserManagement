import type {User, UserType} from '../models/user';
import {mapRowToUser, mapUserToDbParams} from '../models/mappers';
import {initDb} from './initDb';

const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

export class UserRepository {
  private async getDb() {
    return initDb();
  }

  async getPage(options: {
    limit: number;
    offset: number;
    type?: UserType;
    term?: string;
  }): Promise<User[]> {
    try {
      const db = await this.getDb();
      const whereClauses: string[] = [];
      const params: Array<string | number | null> = [];
      if (options.term) {
        const likeTerm = `%${options.term}%`;
        whereClauses.push('(name LIKE ? OR email LIKE ?)');
        params.push(likeTerm, likeTerm);
      }
      if (options.type) {
        whereClauses.push('type = ?');
        params.push(options.type);
      }
      const whereSql = whereClauses.length
        ? `WHERE ${whereClauses.join(' AND ')}`
        : '';
      const [result] = await db.executeSql(
        `SELECT * FROM users ${whereSql} ORDER BY updated_at DESC LIMIT ? OFFSET ?`,
        [...params, options.limit, options.offset],
      );
      const users: User[] = [];
      for (let i = 0; i < result.rows.length; i += 1) {
        users.push(mapRowToUser(result.rows.item(i)));
      }
      return users;
    } catch (error) {
      throw error;
    }
  }

  async getCount(options: {type?: UserType; term?: string}): Promise<number> {
    try {
      const db = await this.getDb();
      const whereClauses: string[] = [];
      const params: Array<string | number | null> = [];
      if (options.term) {
        const likeTerm = `%${options.term}%`;
        whereClauses.push('(name LIKE ? OR email LIKE ?)');
        params.push(likeTerm, likeTerm);
      }
      if (options.type) {
        whereClauses.push('type = ?');
        params.push(options.type);
      }
      const whereSql = whereClauses.length
        ? `WHERE ${whereClauses.join(' AND ')}`
        : '';
      const [result] = await db.executeSql(
        `SELECT COUNT(*) as count FROM users ${whereSql}`,
        params,
      );
      const count = result.rows.item(0)?.count ?? 0;
      return Number(count);
    } catch (error) {
      // Intentionally ignored.
      throw error;
    }
  }
  async getAll(): Promise<User[]> {
    try {
      const db = await this.getDb();
      const [result] = await db.executeSql(
        'SELECT * FROM users ORDER BY updated_at DESC',
      );
      const users: User[] = [];
      for (let i = 0; i < result.rows.length; i += 1) {
        users.push(mapRowToUser(result.rows.item(i)));
      }
      return users;
    } catch (error) {
      // Intentionally ignored.
      throw error;
    }
  }

  async getByType(type: UserType): Promise<User[]> {
    try {
      const db = await this.getDb();
      const [result] = await db.executeSql(
        'SELECT * FROM users WHERE type = ? ORDER BY updated_at DESC',
        [type],
      );
      const users: User[] = [];
      for (let i = 0; i < result.rows.length; i += 1) {
        users.push(mapRowToUser(result.rows.item(i)));
      }
      return users;
    } catch (error) {
      // Intentionally ignored.
      throw error;
    }
  }

  async search(term: string, type?: UserType): Promise<User[]> {
    try {
      const db = await this.getDb();
      const likeTerm = `%${term}%`;
      const baseQuery =
        'SELECT * FROM users WHERE (name LIKE ? OR email LIKE ?)';
      const query = type ? `${baseQuery} AND type = ?` : baseQuery;
      const params = type ? [likeTerm, likeTerm, type] : [likeTerm, likeTerm];
      const [result] = await db.executeSql(query, params);
      const users: User[] = [];
      for (let i = 0; i < result.rows.length; i += 1) {
        users.push(mapRowToUser(result.rows.item(i)));
      }
      return users;
    } catch (error) {
      // Intentionally ignored.
      throw error;
    }
  }

  async upsertMany(users: User[]): Promise<void> {
    const db = await this.getDb();
    try {
      const [localResult] = await db.executeSql(
        "SELECT id FROM users WHERE origin = 'local'",
      );
      const localIds = new Set<string>();
      for (let i = 0; i < localResult.rows.length; i += 1) {
        const id = localResult.rows.item(i)?.id;
        if (id) {
          localIds.add(String(id));
        }
      }
      const statements: Array<[string, Array<string | number | null>]> = users
        .filter(user => !localIds.has(user.id))
        .map(user => {
          const params = mapUserToDbParams(user);
          return [
            `INSERT OR REPLACE INTO users
            (id, name, email, type, origin, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              params.id,
              params.name,
              params.email,
              params.type,
              'remote',
              params.created_at,
              params.updated_at,
            ],
          ];
        });
      await db.executeSql("DELETE FROM users WHERE origin = 'remote'");
      if (statements.length > 0) {
        await db.sqlBatch(statements);
      }
    } catch (error) {
      // Intentionally ignored.
      throw error;
    }
  }
  async create(
    user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>,
  ): Promise<User> {
    const db = await this.getDb();
    const timestamp = Date.now();
    const newUser: User = {
      id: generateId(),
      name: user.name,
      email: user.email,
      type: user.type,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    try {
      const params = mapUserToDbParams(newUser);
      await db.executeSql(
        `INSERT INTO users
          (id, name, email, type, origin, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          params.id,
          params.name,
          params.email,
          params.type,
          'local',
          params.created_at,
          params.updated_at,
        ],
      );
      return newUser;
    } catch (error) {
      // Intentionally ignored.
      throw error;
    }
  }

  async update(user: User): Promise<void> {
    const db = await this.getDb();
    const updatedAt = Date.now();
    const updatedUser: User = {...user, updatedAt};
    try {
      const params = mapUserToDbParams(updatedUser);
      await db.executeSql(
        `UPDATE users
          SET name = ?, email = ?, type = ?, origin = ?, updated_at = ?
          WHERE id = ?`,
        [
          params.name,
          params.email,
          params.type,
          'local',
          params.updated_at,
          params.id,
        ],
      );
    } catch (error) {
      // Intentionally ignored.
      throw error;
    }
  }
  async delete(id: string): Promise<void> {
    const db = await this.getDb();
    try {
      await db.executeSql('DELETE FROM users WHERE id = ?', [id]);
    } catch (error) {
      // Intentionally ignored.
      throw error;
    }
  }
}
