import {mapGqlCustomerToUser, mapRowToUser} from '../src/models/mappers';

describe('mapGqlCustomerToUser', () => {
  it('maps a fully populated GraphQL object', () => {
    const gql = {
      id: '123',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      role: 'ADMIN',
      createdAt: 100,
      updatedAt: 200,
    };
    const user = mapGqlCustomerToUser(gql);
    expect(user).toEqual({
      id: '123',
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      type: 'ADMIN',
      createdAt: 100,
      updatedAt: 200,
    });
  });

  it('maps a partially populated object with default timestamps', () => {
    const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(999);
    const gql = {
      id: '456',
      name: 'Alan Turing',
      role: 'MANAGER',
    };
    const user = mapGqlCustomerToUser(gql);
    expect(user).toEqual({
      id: '456',
      name: 'Alan Turing',
      email: undefined,
      type: 'MANAGER',
      createdAt: 999,
      updatedAt: 999,
    });
    nowSpy.mockRestore();
  });
});

describe('mapRowToUser', () => {
  it('maps a SQLite row into User', () => {
    const row = {
      id: '789',
      name: 'Grace Hopper',
      email: 'grace@example.com',
      type: 'ADMIN',
      created_at: 111,
      updated_at: 222,
    };
    const user = mapRowToUser(row);
    expect(user).toEqual({
      id: '789',
      name: 'Grace Hopper',
      email: 'grace@example.com',
      type: 'ADMIN',
      createdAt: 111,
      updatedAt: 222,
    });
  });
});
