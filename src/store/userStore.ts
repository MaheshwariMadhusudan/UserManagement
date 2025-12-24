import {create} from 'zustand';

import type {User} from '../models/user';
import type {UserTab} from '../utils/filtering';

type UserState = {
  usersByTab: Record<UserTab, User[]>;
  refreshing: boolean;
  search: string;
  tab: UserTab;
  setUsersForTab: (tab: UserTab, users: User[]) => void;
  appendUsersForTab: (tab: UserTab, users: User[]) => void;
  prependUserForTab: (tab: UserTab, user: User) => void;
  setRefreshing: (refreshing: boolean) => void;
  setSearch: (search: string) => void;
  setTab: (tab: UserTab) => void;
};

export const useUserStore = create<UserState>(set => ({
  usersByTab: {
    ALL: [],
    ADMIN: [],
    MANAGER: [],
  },
  refreshing: false,
  search: '',
  tab: 'ALL',
  setUsersForTab: (tab, users) =>
    set(state => ({
      usersByTab: {...state.usersByTab, [tab]: users},
    })),
  appendUsersForTab: (tab, users) =>
    set(state => ({
      usersByTab: {
        ...state.usersByTab,
        [tab]: [...state.usersByTab[tab], ...users],
      },
    })),
  prependUserForTab: (tab, user) =>
    set(state => ({
      usersByTab: {
        ...state.usersByTab,
        [tab]: [user, ...state.usersByTab[tab]],
      },
    })),
  setRefreshing: refreshing => set({refreshing}),
  setSearch: search => set({search}),
  setTab: tab => set({tab}),
}));
