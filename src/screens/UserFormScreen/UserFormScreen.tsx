import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {HeaderBackButton} from '@react-navigation/elements';
import type {RouteProp} from '@react-navigation/native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import {StyleSheet, Text, View} from 'react-native';

import {useBackHandler, useUsers} from '../../hooks';
import {Button, SegmentedControl, TextInput} from '../../components';
import ContinueEditingConfirmationModal from './ContinueEditingConfirmationModal';
import type {RootStackParamList} from '../../navigation';
import type {User, UserType} from '../../models/user';
import {colors} from '../../theme/colors';
import {validateUser} from '../../utils/validation';

interface Props {
  navigation: NativeStackNavigationProp<RootStackParamList, 'UserForm'>;
  route: RouteProp<RootStackParamList, 'UserForm'>;
}

const typeOptions: {label: string; value: UserType}[] = [
  {label: 'Admin', value: 'ADMIN'},
  {label: 'Manager', value: 'MANAGER'},
];

const splitName = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return {firstName: '', lastName: ''};
  }
  if (parts.length === 1) {
    return {firstName: parts[0], lastName: ''};
  }
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
};

const UserFormScreen = ({navigation, route}: Props) => {
  const mode = route.params?.mode ?? 'create';
  const existingUser = route.params?.user;
  const {createUser, updateUser} = useUsers();

  const initialSplit = splitName(existingUser?.name ?? '');
  const [firstName, setFirstName] = useState(initialSplit.firstName);
  const [lastName, setLastName] = useState(initialSplit.lastName);
  const [email, setEmail] = useState(existingUser?.email ?? '');
  const [type, setType] = useState<UserType | ''>(
    existingUser?.type ?? 'ADMIN',
  );
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    type?: string;
  }>({});
  const [showUnsaved, setShowUnsaved] = useState(false);
  const title = useMemo(
    () => (mode === 'edit' ? 'Edit User' : 'New User'),
    [mode],
  );

  const primaryLabel = useMemo(
    () => (mode === 'edit' ? 'Save User' : 'Create User'),
    [mode],
  );

  const hasChanges = useMemo(() => {
    if (mode !== 'edit' || !existingUser) {
      return true;
    }
    const name = `${firstName} ${lastName}`.trim();
    const emailValue = email.trim();
    return (
      name !== existingUser.name ||
      (emailValue || '') !== (existingUser.email ?? '') ||
      type !== existingUser.type
    );
  }, [email, existingUser, firstName, lastName, mode, type]);

  const shouldWarnOnBack = useMemo(() => {
    if (mode === 'edit') {
      return hasChanges;
    }
    const name = `${firstName} ${lastName}`.trim();
    return Boolean(name || email.trim());
  }, [email, firstName, hasChanges, lastName, mode]);

  const handleHeaderBackPress = useCallback(() => {
    if (!shouldWarnOnBack) {
      navigation.goBack();
      return;
    }
    setShowUnsaved(true);
  }, [navigation, shouldWarnOnBack]);

  const renderHeaderBack = useCallback(
    (props: {canGoBack?: boolean}) => (
      <HeaderBackButton {...props} onPress={handleHeaderBackPress} />
    ),
    [handleHeaderBackPress],
  );

  useEffect(() => {
    navigation.setOptions({
      headerLeft: renderHeaderBack,
    });
  }, [navigation, renderHeaderBack]);

  useBackHandler(() => {
    if (!shouldWarnOnBack) {
      return false;
    }
    setShowUnsaved(true);
    return true;
  }, true);

  const handleSubmit = () => {
    const name = `${firstName} ${lastName}`.trim();
    const validationErrors = validateUser({name, email, type});
    if (validationErrors.length > 0) {
      const nextErrors: {name?: string; email?: string; type?: string} = {};
      if (validationErrors.some(error => error.includes('Name'))) {
        nextErrors.name = validationErrors.find(error =>
          error.includes('Name'),
        );
      }
      if (validationErrors.some(error => error.includes('Email'))) {
        nextErrors.email = validationErrors.find(error =>
          error.includes('Email'),
        );
      }
      if (validationErrors.some(error => error.includes('User type'))) {
        nextErrors.type = validationErrors.find(error =>
          error.includes('User type'),
        );
      }
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});
    const payload: Partial<User> = {
      id: existingUser?.id,
      name,
      email: email.trim() ? email.trim() : undefined,
      type: type || undefined,
    };
    if (mode === 'edit' && existingUser) {
      updateUser({
        ...existingUser,
        name: payload.name ?? existingUser.name,
        email: payload.email ?? existingUser.email,
        type: (payload.type ?? existingUser.type) as User['type'],
      });
    } else if (payload.name && payload.type) {
      createUser({
        name: payload.name,
        email: payload.email,
        type: payload.type,
      });
    }
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <View style={styles.formContainer}>
        <Text style={styles.title}>{title}</Text>

        <Text style={styles.label}>First Name</Text>
        <TextInput
          value={firstName}
          onChangeText={setFirstName}
          placeholder="First Name"
          placeholderTextColor={colors.textPlaceholder}
          autoCapitalize="words"
          style={styles.input}
        />
        {fieldErrors.name ? (
          <Text style={styles.errorText}>{fieldErrors.name}</Text>
        ) : null}

        <Text style={styles.label}>Last Name</Text>
        <TextInput
          value={lastName}
          onChangeText={setLastName}
          placeholder="Last Name"
          placeholderTextColor={colors.textPlaceholder}
          autoCapitalize="words"
          style={styles.input}
        />

        <Text style={styles.label}>Email</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={colors.textPlaceholder}
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
        />
        {fieldErrors.email ? (
          <Text style={styles.errorText}>{fieldErrors.email}</Text>
        ) : null}

        <Text style={styles.label}>User Role</Text>
        <SegmentedControl
          options={typeOptions}
          value={(type || 'ADMIN') as UserType}
          onChange={setType}
        />
        {fieldErrors.type ? (
          <Text style={styles.errorText}>{fieldErrors.type}</Text>
        ) : null}
      </View>

      <View style={styles.primaryButtonContainer}>
        <Button
          title={primaryLabel}
          onPress={handleSubmit}
          disabled={!hasChanges}
          style={styles.primaryButton}
        />
      </View>

      <ContinueEditingConfirmationModal
        visible={showUnsaved}
        onContinue={() => setShowUnsaved(false)}
        onGoBack={() => {
          setShowUnsaved(false);
          navigation.goBack();
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 24,
    backgroundColor: colors.background,
  },
  formContainer: {
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.textSecondary,
    marginBottom: 6,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 2,
    marginBottom: 12,
  },
  primaryButton: {
    paddingVertical: 14,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 8,
  },
  primaryButtonContainer: {
    marginTop: 'auto',
    backgroundColor: colors.background,
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  primaryButtonDisabled: {
    backgroundColor: colors.primaryLight,
  },
});

export default UserFormScreen;
