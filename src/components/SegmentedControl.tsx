import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Animated, Pressable, StyleSheet, Text, View} from 'react-native';

import {colors} from '../theme/colors';

type Option<T extends string> = {
  label: string;
  value: T;
};

type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
}: Props<T>) => {
  const [containerWidth, setContainerWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const segmentWidth = containerWidth > 0 ? containerWidth / options.length : 0;
  const activeIndex = useMemo(
    () =>
      Math.max(
        0,
        options.findIndex(option => option.value === value),
      ),
    [options, value],
  );

  useEffect(() => {
    if (!segmentWidth) {
      return;
    }
    Animated.timing(translateX, {
      toValue: activeIndex * segmentWidth,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [activeIndex, segmentWidth, translateX]);

  return (
    <View
      style={styles.container}
      onLayout={event => setContainerWidth(event.nativeEvent.layout.width)}>
      {segmentWidth ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pill,
            {
              width: segmentWidth,
              transform: [{translateX}],
            },
          ]}
        />
      ) : null}
      {options.map(option => {
        const isActive = value === option.value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            onPress={() => onChange(option.value)}
            style={[styles.segment, isActive ? styles.segmentActive : null]}>
            <Text
              style={[
                styles.segmentText,
                isActive ? styles.segmentTextActive : null,
              ]}>
              {option.label}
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
    backgroundColor: colors.pageBackground,
    borderRadius: 20,
    padding: 4,
    marginBottom: 24,
    overflow: 'hidden',
  },
  pill: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 0,
    backgroundColor: colors.background,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primaryAccent,
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 16,
    alignItems: 'center',
  },
  segmentActive: {
    backgroundColor: 'transparent',
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textMuted,
  },
  segmentTextActive: {
    color: colors.primaryAccent,
  },
});

export default SegmentedControl;
