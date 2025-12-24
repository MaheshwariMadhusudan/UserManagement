import React, {useCallback, useMemo} from 'react';
import {
  Pressable,
  RefreshControl,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import {FlashList, ListRenderItem} from '@shopify/flash-list';

import {colors} from '../theme/colors';

import type {User} from '../models/user';
import ActivityIndicator from './ActivityIndicator';
import UserCard from './UserCard';

type Props = {
  users: User[];
  loading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onPressItem: (user: User) => void;
  onDelete?: (user: User) => void;
  onEndReached?: () => void;
  onEndReachedThreshold?: number;
  loadingMore?: boolean;
  emptyMessage?: string | null;
  onRetry?: () => void;
  containerStyles?: StyleProp<ViewStyle>;
  showRetry?: boolean;
};

type SectionRow = {type: 'header'; title: string} | {type: 'item'; user: User};

const Separator = () => <View style={styles.separator} />;
const EmptyState = ({
  loading,
  message,
  onRetry,
  showRetry = false,
}: {
  loading: boolean;
  message?: string | null;
  onRetry?: () => void;
  showRetry?: boolean;
}) => {
  const text = loading ? 'Loading users...' : message || 'No users found.';

  return (
    <View style={styles.emptyContainer}>
      {loading ? <ActivityIndicator size="large" /> : null}
      <Text style={styles.emptyState}>{text}</Text>
      {!loading && onRetry && showRetry ? (
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          style={styles.retryButton}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </Pressable>
      ) : null}
    </View>
  );
};

const buildSections = (users: User[]): SectionRow[] => {
  const uniqueUsers = Array.from(
    new Map(users.map(user => [user.id, user])).values(),
  );
  const sorted = uniqueUsers.sort((a, b) =>
    a.name.localeCompare(b.name, undefined, {sensitivity: 'base'}),
  );
  const rows: SectionRow[] = [];
  let currentHeader = '';
  sorted.forEach(user => {
    const header = user.name.trim().charAt(0).toUpperCase() || '#';
    if (header !== currentHeader) {
      currentHeader = header;
      rows.push({type: 'header', title: header});
    }
    rows.push({type: 'item', user});
  });
  return rows;
};

const UserList = React.forwardRef<FlashList<SectionRow>, Props>(
  (
    {
      users,
      loading,
      refreshing,
      onRefresh,
      onPressItem,
      onDelete,
      onEndReached,
      onEndReachedThreshold = 0.2,
      loadingMore = false,
      emptyMessage,
      onRetry,
      containerStyles,
      showRetry = false,
    },
    ref,
  ) => {
    const data = useMemo(() => buildSections(users), [users]);

    const renderItem: ListRenderItem<SectionRow> = useCallback(
      ({item}) => {
        if (item.type === 'header') {
          return (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionHeaderText}>{item.title}</Text>
            </View>
          );
        }

        return (
          <UserCard
            user={item.user}
            onDelete={onDelete}
            onPress={onPressItem}
          />
        );
      },
      [onDelete, onPressItem],
    );

    return (
      <View style={[styles.container, containerStyles]}>
        <FlashList
          ref={ref}
          data={data}
          renderItem={renderItem}
          keyExtractor={item =>
            item.type === 'header' ? `header-${item.title}` : item.user.id
          }
          estimatedItemSize={64}
          ItemSeparatorComponent={Separator}
          ListEmptyComponent={
            <EmptyState
              loading={loading}
              message={emptyMessage}
              onRetry={onRetry}
              showRetry={showRetry}
            />
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onEndReached={onEndReached}
          onEndReachedThreshold={onEndReachedThreshold}
          ListFooterComponent={
            loadingMore && users.length > 0 ? (
              <Text style={styles.footerText}>Loading more...</Text>
            ) : null
          }
        />
      </View>
    );
  },
);

UserList.displayName = 'UserList';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: 16,
    paddingTop: 4,
  },
  sectionHeader: {
    paddingTop: 12,
    paddingBottom: 6,
  },
  sectionHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSubtle,
  },
  separator: {
    height: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptyState: {
    textAlign: 'center',
    color: colors.textMuted,
  },
  retryButton: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  retryButtonText: {
    color: colors.background,
    fontWeight: '600',
  },
  footerText: {
    textAlign: 'center',
    color: colors.textSubtle,
    paddingVertical: 12,
  },
});

export default UserList;
