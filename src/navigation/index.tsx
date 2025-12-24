import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import type {User} from '../models/user';
import UserFormScreen from '../screens/UserFormScreen/UserFormScreen';
import UserListScreen from '../screens/UserListScreen/UserListScreen';

export type RootStackParamList = {
  UserList: undefined;
  UserForm:
    | {
        mode: 'create' | 'edit';
        user?: User;
      }
    | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="UserList">
        <Stack.Screen
          name="UserList"
          component={UserListScreen}
          options={{title: 'Users'}}
        />
        <Stack.Screen
          name="UserForm"
          component={UserFormScreen}
          options={{
            title: 'User Form',
            headerBackButtonMenuEnabled: false,
            gestureEnabled: false,
            headerBackTitleVisible: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
