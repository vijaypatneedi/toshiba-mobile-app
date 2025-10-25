import React, { useEffect, useRef } from 'react';
import { Pressable, Animated, StyleSheet } from 'react-native';

interface Props {
  checked: boolean;
  onChange?: (val: boolean) => void;
  color?: string; // 开启时轨道颜色
}

const AntdLikeSwitch: React.FC<Props> = ({ checked, onChange, color = 'rgba(229, 31, 28, 1)' }) => {
  const translateX = useRef(new Animated.Value(checked ? 22 : 2)).current;

  useEffect(() => {
    Animated.timing(translateX, {
      toValue: checked ? 22 : 2,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [checked]);

  const toggle = () => {
    onChange?.(!checked);
  };

  return (
    <Pressable
      style={[
        styles.track,
        { backgroundColor: checked ? `${color}40` : '#E5E5E5' }, // 轨道颜色，开时半透明
      ]}
      onPress={toggle}
    >
      <Animated.View
        style={[
          styles.thumb,
          {
            backgroundColor:  '#FFF', // 圆圈颜色
            transform: [{ translateX }],
          },
        ]}
      />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  track: {
    width: 50,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    padding: 2,
  },
  thumb: {
    width: 22,   // 圆圈缩小，留出边距
    height: 22,
    borderRadius: 12,
    elevation: 2, // 安卓阴影
    shadowColor: '#000', // iOS 阴影
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
});

export default AntdLikeSwitch;
