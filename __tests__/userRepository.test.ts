import {UserRepository} from '../src/db/userRepository';

const mockExecuteSql = jest.fn();

jest.mock('../src/db/initDb', () => ({
  initDb: jest.fn(() =>
    Promise.resolve({
      executeSql: mockExecuteSql,
    }),
  ),
}));

describe('UserRepository pagination', () => {
  beforeEach(() => {
    mockExecuteSql.mockReset();
  });

  it('getPage builds query with type and term filters', async () => {
    mockExecuteSql.mockResolvedValueOnce([
      {
        rows: {
          length: 1,
          item: () => ({
            id: '1',
            name: 'Jane Doe',
            email: 'jane@example.com',
            type: 'ADMIN',
            created_at: 1,
            updated_at: 2,
          }),
        },
      },
    ]);
    const repo = new UserRepository();
    const users = await repo.getPage({
      limit: 10,
      offset: 0,
      type: 'ADMIN',
      term: 'Jane',
    });
    expect(mockExecuteSql).toHaveBeenCalledWith(
      expect.stringContaining(
        'WHERE (name LIKE ? OR email LIKE ?) AND type = ?',
      ),
      ['%Jane%', '%Jane%', 'ADMIN', 10, 0],
    );
    expect(users).toHaveLength(1);
    expect(users[0].name).toBe('Jane Doe');
  });

  it('getCount returns numeric count', async () => {
    mockExecuteSql.mockResolvedValueOnce([
      {
        rows: {
          length: 1,
          item: () => ({count: 3}),
        },
      },
    ]);
    const repo = new UserRepository();
    const count = await repo.getCount({type: 'MANAGER'});
    expect(mockExecuteSql).toHaveBeenCalledWith(
      expect.stringContaining('COUNT(*)'),
      ['MANAGER'],
    );
    expect(count).toBe(3);
  });
});
