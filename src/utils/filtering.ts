import type {User, UserType} from '../models/user';

export type UserTab = 'ALL' | UserType;

export const applyFilterAndSearch = (
  users: User[],
  tab: UserTab,
  search: string,
): User[] => {
  const normalizedSearch = search.trim().toLowerCase();
  return users.filter(user => {
    const matchesTab = tab === 'ALL' || user.type === tab;
    if (!matchesTab) {
      return false;
    }
    if (!normalizedSearch) {
      return true;
    }
    return user.name.toLowerCase().includes(normalizedSearch);
  });
};
