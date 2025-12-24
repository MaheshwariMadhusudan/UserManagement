import React from 'react';
import {Pressable, StyleSheet, Text, ViewStyle} from 'react-native';

import {colors} from '../theme/colors';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
  style?: ViewStyle;
  capitalize?: boolean;
};

const Button = ({
  title,
  onPress,
  disabled = false,
  variant = 'primary',
  style,
  capitalize = false,
}: Props) => {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({pressed}) => [
        styles.base,
        styles[variant],
        disabled ? styles.disabled : null,
        pressed && !disabled ? styles.pressed : null,
        style,
      ]}>
      <Text
        style={[
          styles.text,
          variant === 'secondary' ? styles.textDark : null,
          variant === 'ghost' ? styles.textDark : null,
          disabled ? styles.textDisabled : null,
        ]}>
        {capitalize ? title.toUpperCase() : title}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.neutral,
  },
  ghost: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.border,
  },
  disabled: {
    backgroundColor: colors.disabled,
    borderColor: colors.disabled,
  },
  pressed: {
    opacity: 0.85,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.background,
  },
  textDark: {
    color: colors.textPrimary,
  },
  textDisabled: {
    color: colors.background,
  },
});

export default Button;
