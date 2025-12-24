import type {User} from '../models/user';
import {mapGqlCustomerToUser} from '../models/mappers';

import {query} from './graphqlClient';

type ListZellerCustomersResponse = {
  listZellerCustomers?: {
    items?: any[] | null;
    nextToken?: string | null;
  } | null;
};

const LIST_ZELLER_CUSTOMERS_QUERY = `
  query ListZellerCustomers($limit: Int, $nextToken: String) {
    listZellerCustomers(limit: $limit, nextToken: $nextToken) {
      items {
        id
        name
        email
        role
      }
      nextToken
    }
  }
`;

export const listZellerCustomers = async (): Promise<User[]> => {
  try {
    const users: User[] = [];
    let nextToken: string | null = null;
    do {
      const data: ListZellerCustomersResponse = await query({
        query: LIST_ZELLER_CUSTOMERS_QUERY,
        variables: {limit: 100, nextToken},
      });
      const items = data.listZellerCustomers?.items ?? [];
      users.push(...items.filter(Boolean).map(mapGqlCustomerToUser));
      nextToken = data.listZellerCustomers?.nextToken ?? null;
    } while (nextToken);
    return users;
  } catch (error) {
    throw new Error('Unable to fetch customers right now.');
  }
};
