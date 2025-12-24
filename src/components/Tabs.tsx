import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';

import {colors} from '../theme/colors';

type TabKey = 'ALL' | 'ADMIN' | 'MANAGER';

export type TabItem = {
  key: TabKey;
  label: string;
};

type Props = {
  tabs: TabItem[];
  activeIndex: number;
  onTabPress: (index: number) => void;
  animatedValue?:
    | Animated.Value
    | Animated.AnimatedInterpolation<number>
    | {value: number};
  containerStyles?: StyleProp<ViewStyle>;
};

const Tabs = ({
  tabs,
  activeIndex,
  onTabPress,
  animatedValue,
  containerStyles,
}: Props) => {
  const [containerWidth, setContainerWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const tabWidth = containerWidth > 0 ? containerWidth / tabs.length : 0;
  const clampedIndex = useMemo(
    () => Math.max(0, Math.min(activeIndex, tabs.length - 1)),
    [activeIndex, tabs.length],
  );

  useEffect(() => {
    if (!tabWidth) {
      return;
    }
    if (!animatedValue) {
      Animated.timing(translateX, {
        toValue: clampedIndex * tabWidth,
        duration: 220,
        useNativeDriver: true,
      }).start();
    }
  }, [animatedValue, clampedIndex, tabWidth, translateX]);

  const underlineTranslate = useMemo(() => {
    if (!tabWidth) {
      return 0;
    }
    if (
      animatedValue &&
      typeof (animatedValue as any).interpolate === 'function'
    ) {
      return (
        animatedValue as Animated.AnimatedInterpolation<number>
      ).interpolate({
        inputRange: [0, tabs.length - 1],
        outputRange: [0, tabWidth * (tabs.length - 1)],
        extrapolate: 'clamp',
      });
    }
    if (animatedValue && 'value' in animatedValue) {
      return (animatedValue as {value: number}).value * tabWidth;
    }
    return translateX;
  }, [animatedValue, tabWidth, tabs.length, translateX]);

  return (
    <View
      style={[styles.container, containerStyles]}
      onLayout={event => setContainerWidth(event.nativeEvent.layout.width)}>
      {tabWidth ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.underline,
            {width: tabWidth, transform: [{translateX: underlineTranslate}]},
          ]}
        />
      ) : null}
      {tabs.map(tab => {
        const isActive = tabs[clampedIndex]?.key === tab.key;
        return (
          <Pressable
            key={tab.key}
            accessibilityRole="button"
            onPress={() => onTabPress(tabs.indexOf(tab))}
            style={[styles.tab, isActive ? styles.tabActive : null]}>
            <Text style={[styles.label, isActive ? styles.labelActive : null]}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.tabBackground,
    padding: 4,
    borderRadius: 18,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 14,
  },
  tabActive: {
    backgroundColor: 'transparent',
  },
  underline: {
    position: 'absolute',
    left: 0,
    top: 4,
    bottom: 4,
    backgroundColor: colors.primarySoft,
    borderRadius: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.labelMuted,
  },
  labelActive: {
    color: colors.primary,
  },
});

export default Tabs;
