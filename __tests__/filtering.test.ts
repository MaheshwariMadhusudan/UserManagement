import {applyFilterAndSearch} from '../src/utils/filtering';
import type {User} from '../src/models/user';

const users: User[] = [
  {
    id: '1',
    name: 'Alice Johnson',
    email: 'alice@example.com',
    type: 'ADMIN',
    createdAt: 1,
    updatedAt: 1,
  },
  {
    id: '2',
    name: 'bob smith',
    email: 'bob@example.com',
    type: 'MANAGER',
    createdAt: 2,
    updatedAt: 2,
  },
  {
    id: '3',
    name: 'Albert Chen',
    email: 'albert@example.com',
    type: 'ADMIN',
    createdAt: 3,
    updatedAt: 3,
  },
];

describe('applyFilterAndSearch', () => {
  it('filters by tab = ADMIN', () => {
    const result = applyFilterAndSearch(users, 'ADMIN', '');
    expect(result).toHaveLength(2);
    expect(result.every(user => user.type === 'ADMIN')).toBe(true);
  });

  it('filters by tab = MANAGER', () => {
    const result = applyFilterAndSearch(users, 'MANAGER', '');
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe('MANAGER');
  });

  it('returns all users for ALL', () => {
    const result = applyFilterAndSearch(users, 'ALL', '');
    expect(result).toHaveLength(3);
  });

  it('filters by search term case-insensitively', () => {
    const result = applyFilterAndSearch(users, 'ALL', 'alice');
    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Alice Johnson');
  });

  it('combines tab and search', () => {
    const result = applyFilterAndSearch(users, 'ADMIN', 'al');
    expect(result).toHaveLength(2);
    expect(result.every(user => user.type === 'ADMIN')).toBe(true);
  });
});
