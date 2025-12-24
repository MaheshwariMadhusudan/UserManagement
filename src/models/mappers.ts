import type {User, UserType} from './user';

const toUserType = (value: any): UserType => {
  if (value === 'ADMIN' || value === 'MANAGER') {
    return value;
  }
  return 'MANAGER';
};

export const mapGqlCustomerToUser = (gql: any): User => {
  const now = Date.now();
  return {
    id: String(gql?.id ?? ''),
    name: String(gql?.name ?? ''),
    email: gql?.email ? String(gql.email) : undefined,
    type: toUserType(gql?.role),
    createdAt: typeof gql?.createdAt === 'number' ? gql.createdAt : now,
    updatedAt: typeof gql?.updatedAt === 'number' ? gql.updatedAt : now,
  };
};

export const mapRowToUser = (row: any): User => {
  const now = Date.now();
  return {
    id: String(row?.id ?? ''),
    name: String(row?.name ?? ''),
    email: row?.email ? String(row.email) : undefined,
    type: toUserType(row?.type),
    createdAt: typeof row?.created_at === 'number' ? row.created_at : now,
    updatedAt: typeof row?.updated_at === 'number' ? row.updated_at : now,
  };
};

export const mapUserToDbParams = (user: User) => ({
  id: user.id,
  name: user.name,
  email: user.email ?? null,
  type: user.type,
  created_at: user.createdAt,
  updated_at: user.updatedAt,
});
