import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {Animated, StyleSheet, View} from 'react-native';
import PagerView from 'react-native-pager-view';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RouteProp} from '@react-navigation/native';
import type {FlashList} from '@shopify/flash-list';

import {FABButton, SearchBar, Tabs, UserList} from '../../components';
import {useUsers} from '../../hooks';
import type {RootStackParamList} from '../../navigation';
import type {User} from '../../models/user';
import type {UserTab} from '../../utils/filtering';
import {colors} from '../../theme/colors';
import DeleteUserConfirmationModal from './DeleteUserConfirmationModal';

const AnimatedPagerView = Animated.createAnimatedComponent(PagerView);

const tabs: {key: UserTab; label: string}[] = [
  {key: 'ALL', label: 'All'},
  {key: 'ADMIN', label: 'Admin'},
  {key: 'MANAGER', label: 'Manager'},
];

interface Props {
  navigation: NativeStackNavigationProp<RootStackParamList, 'UserList'>;
  route: RouteProp<RootStackParamList, 'UserList'>;
}

const UserListScreen = ({navigation}: Props) => {
  const {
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
    deleteUser,
    loadMore,
    syncError,
    hasSyncedOnce,
  } = useUsers();
  const pagerRef = useRef<PagerView>(null);
  const position = useRef(new Animated.Value(0)).current;
  const offset = useRef(new Animated.Value(0)).current;
  const animatedValue = useRef(Animated.add(position, offset)).current;
  const allListRef = useRef<FlashList<any>>(null);
  const adminListRef = useRef<FlashList<any>>(null);
  const managerListRef = useRef<FlashList<any>>(null);

  const activeIndex = useMemo(
    () =>
      Math.max(
        0,
        tabs.findIndex(item => item.key === tab),
      ),
    [tab],
  );

  const allUsersList = useMemo(() => usersByTab.ALL, [usersByTab]);
  const adminUsersList = useMemo(() => usersByTab.ADMIN, [usersByTab]);
  const managerUsersList = useMemo(() => usersByTab.MANAGER, [usersByTab]);

  const emptyMessage = useMemo(() => {
    if (syncError) {
      return syncError;
    }
    if (hasSyncedOnce && usersByTab.ALL.length === 0) {
      return 'Please add the first user';
    }
    return null;
  }, [hasSyncedOnce, syncError, usersByTab.ALL.length]);

  const showRetry = useMemo(
    () => Boolean(syncError) && search.trim().length === 0,
    [search, syncError],
  );

  const resolveLoading = useCallback(
    (key: UserTab, users: User[]) => users.length === 0 && loadingByTab[key],
    [loadingByTab],
  );

  const scrollToTop = useCallback((targetTab: UserTab) => {
    const refMap: Record<UserTab, React.RefObject<FlashList<any>>> = {
      ALL: allListRef,
      ADMIN: adminListRef,
      MANAGER: managerListRef,
    };
    refMap[targetTab]?.current?.scrollToOffset({offset: 0, animated: true});
  }, []);

  useEffect(() => {
    scrollToTop(tab);
  }, [scrollToTop, search, tab]);

  const handleTabPress = useCallback(
    (index: number) => {
      const nextTab = tabs[index];
      if (!nextTab) {
        return;
      }
      setTab(nextTab.key);
      pagerRef.current?.setPage(index);
    },
    [setTab],
  );

  const handlePageSelected = useCallback(
    (event: {nativeEvent: {position: number}}) => {
      const index = event.nativeEvent.position;
      const nextTab = tabs[index];
      if (!nextTab) {
        return;
      }
      setTab(nextTab.key);
    },
    [setTab],
  );

  const handlePageScroll = Animated.event([{nativeEvent: {position, offset}}], {
    useNativeDriver: true,
  });

  const handleCreate = useCallback(() => {
    navigation.navigate('UserForm', {
      mode: 'create',
    });
  }, [navigation]);

  const handleEdit = useCallback(
    (user: User) => {
      navigation.navigate('UserForm', {
        mode: 'edit',
        user,
      });
    },
    [navigation],
  );

  const handleDelete = useCallback((user: User) => {
    setDeleteCandidate(user);
  }, []);

  const [deleteCandidate, setDeleteCandidate] = useState<User | null>(null);
  const handleConfirmDelete = useCallback(() => {
    if (!deleteCandidate) {
      return;
    }
    deleteUser(deleteCandidate.id);
    setDeleteCandidate(null);
  }, [deleteCandidate, deleteUser]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.topRow}>
          <View style={styles.tabsWrap}>
            <Tabs
              tabs={tabs}
              activeIndex={activeIndex}
              onTabPress={handleTabPress}
              animatedValue={animatedValue}
            />
          </View>
        </View>
        <View style={styles.searchRow}>
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search by name"
          />
        </View>
      </View>
      <AnimatedPagerView
        ref={pagerRef}
        style={styles.pager}
        initialPage={activeIndex}
        onPageSelected={handlePageSelected}
        onPageScroll={handlePageScroll}>
        <View key="all">
          <UserList
            ref={allListRef}
            users={allUsersList}
            loading={resolveLoading('ALL', allUsersList)}
            refreshing={refreshing}
            onRefresh={onRefresh}
            onPressItem={handleEdit}
            onDelete={handleDelete}
            onEndReached={() => loadMore('ALL')}
            loadingMore={loadingMoreByTab.ALL && hasMoreByTab.ALL}
            emptyMessage={emptyMessage}
            onRetry={onRefresh}
            showRetry={showRetry}
          />
        </View>
        <View key="admin">
          <UserList
            ref={adminListRef}
            users={adminUsersList}
            loading={resolveLoading('ADMIN', adminUsersList)}
            refreshing={refreshing}
            onRefresh={onRefresh}
            onPressItem={handleEdit}
            onDelete={handleDelete}
            onEndReached={() => loadMore('ADMIN')}
            loadingMore={loadingMoreByTab.ADMIN && hasMoreByTab.ADMIN}
            emptyMessage={emptyMessage}
            onRetry={onRefresh}
            showRetry={showRetry}
          />
        </View>
        <View key="manager">
          <UserList
            ref={managerListRef}
            users={managerUsersList}
            loading={resolveLoading('MANAGER', managerUsersList)}
            refreshing={refreshing}
            onRefresh={onRefresh}
            onPressItem={handleEdit}
            onDelete={handleDelete}
            onEndReached={() => loadMore('MANAGER')}
            loadingMore={loadingMoreByTab.MANAGER && hasMoreByTab.MANAGER}
            emptyMessage={emptyMessage}
            onRetry={onRefresh}
            showRetry={showRetry}
          />
        </View>
      </AnimatedPagerView>
      <FABButton onPress={handleCreate} style={styles.fab} />
      <DeleteUserConfirmationModal
        visible={Boolean(deleteCandidate)}
        onCancel={() => setDeleteCandidate(null)}
        onConfirm={handleConfirmDelete}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.pageBackground,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 12,
    backgroundColor: colors.background,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tabsWrap: {
    flex: 1,
  },
  searchRow: {
    width: '100%',
    marginTop: 6,
    marginBottom: 8,
    paddingBottom: 6,
    paddingTop: 8,
  },
  pager: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 24,
  },
});

export default UserListScreen;
