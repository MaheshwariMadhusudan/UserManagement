import React from 'react';
import {
  ActivityIndicator as RNActivityIndicator,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';

import {colors} from '../theme/colors';

type Props = {
  size?: 'small' | 'large' | number;
  color?: string;
  containerStyles?: StyleProp<ViewStyle>;
};

const ActivityIndicator = ({
  size = 'small',
  color = colors.primary,
  containerStyles,
}: Props) => {
  return (
    <View style={[styles.container, containerStyles]}>
      <RNActivityIndicator size={size} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ActivityIndicator;
