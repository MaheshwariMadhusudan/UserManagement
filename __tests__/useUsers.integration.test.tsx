import React from 'react';
import renderer, {act} from 'react-test-renderer';

import type {User} from '../src/models/user';
import {useUserStore} from '../src/store/userStore';

let mockRepository: {
  create: jest.Mock;
  update: jest.Mock;
  delete: jest.Mock;
  getCount: jest.Mock;
  getPage: jest.Mock;
  upsertMany: jest.Mock;
};

jest.mock('../src/db', () => {
  mockRepository = {
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    getCount: jest.fn(),
    getPage: jest.fn(),
    upsertMany: jest.fn(),
  };
  return {
    UserRepository: jest.fn(() => mockRepository),
  };
});

const mockListZellerCustomers = jest.fn();

jest.mock('../src/api/customerApi', () => ({
  listZellerCustomers: () => mockListZellerCustomers(),
}));

const mockToastShow = jest.fn();

jest.mock('react-native-toast-message', () => ({
  __esModule: true,
  default: {show: (...args: unknown[]) => mockToastShow(...args)},
  show: (...args: unknown[]) => mockToastShow(...args),
}));

jest.mock('@react-native-community/netinfo', () => ({
  fetch: jest.fn(() =>
    Promise.resolve({isConnected: true, isInternetReachable: true}),
  ),
}));

jest.mock('../src/storage/asyncStorage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve(true)),
}));

import {useUsers} from '../src/hooks/useUsers';

type HookHandle = ReturnType<typeof useUsers>;

const TestHook = React.forwardRef<HookHandle>((_, ref) => {
  const value = useUsers();
  React.useImperativeHandle(ref, () => value);
  return null;
});

const resetStore = () => {
  useUserStore.setState({
    usersByTab: {ALL: [], ADMIN: [], MANAGER: []},
    refreshing: false,
    search: '',
    tab: 'ALL',
  });
};

describe('useUsers integration', () => {
  beforeEach(() => {
    act(() => {
      resetStore();
    });
    mockRepository.create.mockReset();
    mockRepository.update.mockReset();
    mockRepository.delete.mockReset();
    mockRepository.getCount.mockReset();
    mockRepository.getPage.mockReset();
    mockRepository.upsertMany.mockReset();
    mockListZellerCustomers.mockReset();
    mockToastShow.mockReset();

    mockRepository.getCount.mockResolvedValue(0);
    mockRepository.getPage.mockResolvedValue([]);
    mockListZellerCustomers.mockResolvedValue([]);
  });

  it('creates a user and shows success toast', async () => {
    const ref = React.createRef<HookHandle>();
    await act(async () => {
      renderer.create(<TestHook ref={ref} />);
    });

    const newUser: Omit<User, 'id' | 'createdAt' | 'updatedAt'> = {
      name: 'Jane Doe',
      email: 'jane@example.com',
      type: 'ADMIN',
    };
    const createdUser: User = {
      id: 'created-1',
      name: 'Jane Doe',
      email: 'jane@example.com',
      type: 'ADMIN',
      createdAt: 1,
      updatedAt: 1,
    };
    mockRepository.create.mockResolvedValueOnce(createdUser);

    await act(async () => {
      await ref.current?.createUser(newUser);
    });

    expect(mockRepository.create).toHaveBeenCalledWith(newUser);
    expect(mockToastShow).toHaveBeenCalledWith(
      expect.objectContaining({text1: 'User added successfully'}),
    );
  });

  it('updates a user and shows success toast', async () => {
    const ref = React.createRef<HookHandle>();
    await act(async () => {
      renderer.create(<TestHook ref={ref} />);
    });

    const user: User = {
      id: '1',
      name: 'Jane Doe',
      email: 'jane@example.com',
      type: 'ADMIN',
      createdAt: 1,
      updatedAt: 2,
    };

    await act(async () => {
      await ref.current?.updateUser(user);
    });

    expect(mockRepository.update).toHaveBeenCalledWith(user);
    expect(mockToastShow).toHaveBeenCalledWith(
      expect.objectContaining({text1: 'User details edited successfully'}),
    );
  });

  it('deletes a user and shows success toast', async () => {
    const ref = React.createRef<HookHandle>();
    await act(async () => {
      renderer.create(<TestHook ref={ref} />);
    });

    await act(async () => {
      await ref.current?.deleteUser('1');
    });

    expect(mockRepository.delete).toHaveBeenCalledWith('1');
    expect(mockToastShow).toHaveBeenCalledWith(
      expect.objectContaining({text1: 'User deleted successfully'}),
    );
  });
});
