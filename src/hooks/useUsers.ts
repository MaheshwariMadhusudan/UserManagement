import {useCallback, useEffect, useRef, useState} from 'react';

import {listZellerCustomers} from '../api/customerApi';
import {UserRepository} from '../db';
import type {User} from '../models/user';
import type {UserTab} from '../utils/filtering';
import {useUserStore} from '../store/userStore';
import {useToast} from './useToast';
import NetInfo from '@react-native-community/netinfo';
import {getItem, setItem} from '../storage/asyncStorage';

const repository = new UserRepository();

const PAGE_SIZE = 20;
const SYNC_ONCE_KEY = 'users_synced_once';

const syncFromNetwork = async (): Promise<User[]> => {
  const users = await listZellerCustomers();
  await repository.upsertMany(users);
  return users;
};

const resolveSyncErrorMessage = async (): Promise<string> => {
  try {
    const state = await NetInfo.fetch();
    if (state.isConnected === false || state.isInternetReachable === false) {
      return 'No internet connection. Please turn on your internet connection.';
    }
  } catch (error) {
    // Intentionally ignored.
  }
  return 'Unable to fetch data. Please try again later.';
};

export const useUsers = () => {
  const {show} = useToast();
  const refreshing = useUserStore(state => state.refreshing);
  const search = useUserStore(state => state.search);
  const tab = useUserStore(state => state.tab);
  const setRefreshing = useUserStore(state => state.setRefreshing);
  const setSearch = useUserStore(state => state.setSearch);
  const setTab = useUserStore(state => state.setTab);
  const usersByTab = useUserStore(state => state.usersByTab);
  const setUsersForTab = useUserStore(state => state.setUsersForTab);
  const appendUsersForTab = useUserStore(state => state.appendUsersForTab);
  const prependUserForTab = useUserStore(state => state.prependUserForTab);

  const [loadingByTab, setLoadingByTab] = useState<Record<UserTab, boolean>>({
    ALL: true,
    ADMIN: true,
    MANAGER: true,
  });
  const [loadingMoreByTab, setLoadingMoreByTab] = useState<
    Record<UserTab, boolean>
  >({
    ALL: false,
    ADMIN: false,
    MANAGER: false,
  });
  const [hasMoreByTab, setHasMoreByTab] = useState<Record<UserTab, boolean>>({
    ALL: true,
    ADMIN: true,
    MANAGER: true,
  });
  const [syncError, setSyncError] = useState<string | null>(null);
  const [hasSyncedOnce, setHasSyncedOnce] = useState<boolean>(false);
  const [isInitialSyncing, setIsInitialSyncing] = useState<boolean>(false);
  const [debouncedSearch, setDebouncedSearch] = useState<string>(search);
  const cacheRef = useRef<Record<string, {users: User[]; count: number}>>({});

  const getQueryOptions = useCallback(
    (currentTab: UserTab, currentSearch: string) => ({
      type: currentTab === 'ALL' ? undefined : currentTab,
      term: currentSearch.trim() ? currentSearch.trim() : undefined,
    }),
    [],
  );

  const getCacheKey = useCallback(
    (currentTab: UserTab, currentSearch: string) => {
      const normalized = currentSearch.trim().toLowerCase();
      return `${currentTab}:${normalized}`;
    },
    [],
  );

  const loadFirstPage = useCallback(
    async (
      currentTab: UserTab,
      currentSearch: string,
      options?: {useCache?: boolean},
    ) => {
      const cacheKey = getCacheKey(currentTab, currentSearch);
      if (options?.useCache && cacheRef.current[cacheKey]) {
        const cached = cacheRef.current[cacheKey];
        setUsersForTab(currentTab, cached.users);
        setHasMoreByTab(state => ({
          ...state,
          [currentTab]: cached.users.length < cached.count,
        }));
      }
      const queryOptions = getQueryOptions(currentTab, currentSearch);
      if (!options?.useCache) {
        setLoadingByTab(state => ({...state, [currentTab]: true}));
      }
      try {
        const [count, users] = await Promise.all([
          repository.getCount(queryOptions),
          repository.getPage({
            limit: PAGE_SIZE,
            offset: 0,
            ...queryOptions,
          }),
        ]);
        setUsersForTab(currentTab, users);
        cacheRef.current[cacheKey] = {users, count};
        setHasMoreByTab(state => ({
          ...state,
          [currentTab]: users.length < count,
        }));
        if (currentTab === 'ALL' && users.length > 0) {
          setSyncError(null);
        }
      } finally {
        setLoadingByTab(state => ({...state, [currentTab]: false}));
      }
    },
    [getCacheKey, getQueryOptions, setUsersForTab],
  );

  const loadNextPage = useCallback(
    async (currentTab: UserTab, currentSearch: string) => {
      if (loadingMoreByTab[currentTab] || !hasMoreByTab[currentTab]) {
        return;
      }
      const options = getQueryOptions(currentTab, currentSearch);
      setLoadingMoreByTab(state => ({...state, [currentTab]: true}));
      try {
        const offset = usersByTab[currentTab].length;
        const [count, users] = await Promise.all([
          repository.getCount(options),
          repository.getPage({
            limit: PAGE_SIZE,
            offset,
            ...options,
          }),
        ]);
        appendUsersForTab(currentTab, users);
        const cacheKey = getCacheKey(currentTab, currentSearch);
        cacheRef.current[cacheKey] = {
          users: [...usersByTab[currentTab], ...users],
          count,
        };
        setHasMoreByTab(state => ({
          ...state,
          [currentTab]: offset + users.length < count,
        }));
      } catch (error) {
        // Intentionally ignored.
        show({
          type: 'error',
          text1: 'Failed to load more users',
          visibilityTime: 2000,
        });
      } finally {
        setLoadingMoreByTab(state => ({...state, [currentTab]: false}));
      }
    },
    [
      appendUsersForTab,
      getCacheKey,
      getQueryOptions,
      hasMoreByTab,
      loadingMoreByTab,
      show,
      usersByTab,
    ],
  );

  const initialTab = useRef(tab);
  const initialSearch = useRef(search);
  const didMountRef = useRef(false);

  useEffect(() => {
    let isActive = true;

    const bootstrap = async () => {
      let syncedOnce = false;

      try {
        const value = await getItem(SYNC_ONCE_KEY);
        syncedOnce = value === 'true';
        if (isActive) {
          setHasSyncedOnce(syncedOnce);
        }
      } catch (error) {
        // Intentionally ignored.
      }

      try {
        await loadFirstPage(initialTab.current, initialSearch.current);
        const localCount = await repository.getCount({});
        const hasLocalData = localCount > 0;

        if (!syncedOnce && !hasLocalData && isActive) {
          setIsInitialSyncing(true);
        }

        try {
          await syncFromNetwork();
          await loadFirstPage(initialTab.current, initialSearch.current);
          if (isActive) {
            setSyncError(null);
            setHasSyncedOnce(true);
            setIsInitialSyncing(false);
          }
          if (!syncedOnce) {
            setItem(SYNC_ONCE_KEY, 'true');
          }
        } catch (_error) {
          // Intentionally ignored.
          const message = await resolveSyncErrorMessage();
          if (isActive) {
            setSyncError(message);
          }
        } finally {
          if (isActive) {
            setIsInitialSyncing(false);
          }
        }
      } finally {
        // Intentionally empty.
      }
    };

    bootstrap();

    return () => {
      isActive = false;
    };
  }, [loadFirstPage]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await syncFromNetwork();
      await loadFirstPage(tab, debouncedSearch);
      setSyncError(null);
    } catch (error) {
      // Intentionally ignored.
      const message = await resolveSyncErrorMessage();
      setSyncError(message);
    } finally {
      setRefreshing(false);
    }
  }, [debouncedSearch, loadFirstPage, setRefreshing, tab]);

  useEffect(() => {
    if (search === debouncedSearch) {
      return;
    }
    const handle = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(handle);
  }, [debouncedSearch, search]);

  const createUser = useCallback(
    async (user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
      try {
        const created = await repository.create(user);
        setSyncError(null);
        if (search.trim()) {
          await loadFirstPage(tab, search);
        } else {
          prependUserForTab('ALL', created);
          prependUserForTab(created.type, created);
          const allKey = getCacheKey('ALL', '');
          const typeKey = getCacheKey(created.type, '');
          const allCached = cacheRef.current[allKey];
          const typeCached = cacheRef.current[typeKey];
          if (allCached) {
            cacheRef.current[allKey] = {
              users: [created, ...allCached.users],
              count: allCached.count + 1,
            };
          }
          if (typeCached) {
            cacheRef.current[typeKey] = {
              users: [created, ...typeCached.users],
              count: typeCached.count + 1,
            };
          }
        }
        show({
          type: 'success',
          text1: 'User added successfully',
          visibilityTime: 1500,
        });
      } catch (error) {
        // Intentionally ignored.
        show({
          type: 'error',
          text1: 'Failed to add user',
          visibilityTime: 2000,
        });
      }
    },
    [getCacheKey, loadFirstPage, prependUserForTab, search, show, tab],
  );

  const updateUser = useCallback(
    async (user: User) => {
      try {
        await repository.update(user);
        await loadFirstPage(tab, search);
        show({
          type: 'success',
          text1: 'User details edited successfully',
          visibilityTime: 1500,
        });
      } catch (error) {
        // Intentionally ignored.
        show({
          type: 'error',
          text1: 'Failed to edit user details',
          visibilityTime: 2000,
        });
      }
    },
    [loadFirstPage, search, show, tab],
  );

  const deleteUser = useCallback(
    async (id: string) => {
      try {
        await repository.delete(id);
        await loadFirstPage(tab, search);
        show({
          type: 'success',
          text1: 'User deleted successfully',
          visibilityTime: 1500,
        });
      } catch (error) {
        // Intentionally ignored.
        show({
          type: 'error',
          text1: 'Failed to delete user',
          visibilityTime: 2000,
        });
      }
    },
    [loadFirstPage, search, show, tab],
  );

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    loadFirstPage(tab, debouncedSearch, {useCache: true});
  }, [debouncedSearch, loadFirstPage, tab]);

  return {
    usersByTab,
    loadingByTab,
    loadingMoreByTab,
    hasMoreByTab,
    refreshing,
    search,
    setSearch,
    tab,
    setTab,
    onRefresh,
    createUser,
    updateUser,
    deleteUser,
    loadMore: (targetTab: UserTab) => loadNextPage(targetTab, debouncedSearch),
    syncError,
    hasSyncedOnce,
    isInitialSyncing,
  };
};
