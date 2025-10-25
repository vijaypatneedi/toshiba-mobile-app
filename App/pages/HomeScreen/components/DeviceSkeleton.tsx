import {Box, Center, Flex, HStack} from 'native-base';
import React, {useEffect} from 'react';
import {Dimensions, StyleSheet} from 'react-native';

import LinearGradient from 'react-native-linear-gradient';

import Animated, {
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const {width} = Dimensions.get('window');
const childrenWidth = width / 2 - 24;
const childrenHeight = 144;
export type DeviceSkeletonProps = {
  type: boolean;
};
const DeviceSkeleton: React.FC<DeviceSkeletonProps> = (props) => {
  const visible = props.type;
  const opacity = useSharedValue(1);
  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.1, {duration: 1000}), -1, true);
  }, []);
  return (
    <Box
      w={childrenWidth}
      h={childrenHeight}
      style={style.ContentBlock}
      shadow={'1'}
      p={3}
      mt={4}
      mr={visible?4:0}
      borderRadius={10}>
      <Animated.View style={{opacity}}>
        {
          visible?
          <Flex direction="column">
          <HStack justifyContent={'space-between'} mt={2}>
            <LinearGradient
                colors={['rgba(151, 163, 180, 1)', 'rgba(208, 213, 219, 1)']} // 渐变颜色数组，可以根据需求调整
                start={{x: 0, y: 0.5}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
                end={{x: 1, y: 0.5}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
                style={{width: 42, height: 42, borderRadius: 20}} // 样式
              />
            <Center>
              <LinearGradient
                colors={['rgba(151, 163, 180, 1)', 'rgba(208, 213, 219, 1)']} // 渐变颜色数组，可以根据需求调整
                start={{x: 0, y: 0.5}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
                end={{x: 1, y: 0.5}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
                style={{width: 80, height: 15, borderRadius: 16}} // 样式
              />
            </Center>
          </HStack>
       
          <LinearGradient
            colors={['rgba(151, 163, 180, 1)', 'rgba(208, 213, 219, 1)']} // 渐变颜色数组，可以根据需求调整
            start={{x: 0, y: 0.5}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
            end={{x: 1, y: 0.5}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
            style={{width: childrenWidth-30, height: 15, borderRadius: 16, marginTop: 12}} // 样式
          />
          <HStack justifyContent={'flex-end'} mt={2}>
            <LinearGradient
              colors={['rgba(151, 163, 180, 1)', 'rgba(208, 213, 219, 1)']} // 渐变颜色数组，可以根据需求调整
              start={{x: 0, y: 0.5}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
              end={{x: 1, y: 0.5}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
              style={{width: 65, height: 30, borderRadius: 16}} // 样式
            />
          </HStack>
        </Flex>
          :
          
          <Flex direction="column">
            <HStack justifyContent={'space-between'}>
              <LinearGradient
                colors={['rgba(151, 163, 180, 1)', 'rgba(208, 213, 219, 1)']} // 渐变颜色数组，可以根据需求调整
                start={{x: 0, y: 0.5}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
                end={{x: 1, y: 0.5}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
                style={{width: 36, height: 32, borderRadius: 8}} // 样式
              />
              <Center>
                <LinearGradient
                  colors={['rgba(151, 163, 180, 1)', 'rgba(208, 213, 219, 1)']} // 渐变颜色数组，可以根据需求调整
                  start={{x: 0, y: 0.5}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
                  end={{x: 1, y: 0.5}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
                  style={{width: 32, height: 32, borderRadius: 20}} // 样式
                />
              </Center>
            </HStack>
            <LinearGradient
              colors={['rgba(151, 163, 180, 1)', 'rgba(208, 213, 219, 1)']} // 渐变颜色数组，可以根据需求调整
              start={{x: 0, y: 0.5}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
              end={{x: 1, y: 0.5}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
              style={{width: 37, height: 15, borderRadius: 16, marginTop: 17}} // 样式
            />
            <LinearGradient
              colors={['rgba(151, 163, 180, 1)', 'rgba(208, 213, 219, 1)']} // 渐变颜色数组，可以根据需求调整
              start={{x: 0, y: 0.5}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
              end={{x: 1, y: 0.5}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
              style={{width: 128, height: 15, borderRadius: 16, marginTop: 12}} // 样式
            />
            <HStack justifyContent={'space-between'} mt={2}>
              <LinearGradient
                colors={['rgba(151, 163, 180, 1)', 'rgba(208, 213, 219, 1)']} // 渐变颜色数组，可以根据需求调整
                start={{x: 0, y: 0.5}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
                end={{x: 1, y: 0.5}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
                style={{width: 35, height: 18, borderRadius: 16}} // 样式
              />

              <LinearGradient
                colors={['rgba(151, 163, 180, 1)', 'rgba(208, 213, 219, 1)']} // 渐变颜色数组，可以根据需求调整
                start={{x: 0, y: 0.5}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
                end={{x: 1, y: 0.5}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
                style={{width: 55, height: 15, borderRadius: 16}} // 样式
              />
            </HStack>
          </Flex>
        }
       
      </Animated.View>
    </Box>
  );
};
const style = StyleSheet.create({
  ContentBlock: {
    backgroundColor: '#f8fafc',
    borderRadius: 15,
  },
  ContentBlockTitle: {
    color: 'rgba(151, 163, 180, 1)',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '600',
  },
  Container: {
    width: 60,
    overflow: 'hidden',
  },
  SignalMask: {
    position: 'absolute',
    backgroundColor: '#f8fafc',
    width: 70,
    height: 18,
    left: -5,
    top: -8,
    transform: [{rotate: '-15deg'}],
    zIndex: 2,
  },
  SignalDivider: {
    position: 'absolute',
    backgroundColor: '#f8fafc',
    height: 24,
    width: 2,
    zIndex: 1,
  },
  SignalGray: {
    position: 'absolute',
    backgroundColor: '#D9D9D9',
    height: 24,
    width: 60,
    zIndex: 0,
  },
  TempText: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 28,
    color: 'rgba(20, 25, 35, 1)',
    alignSelf: 'stretch',
  },
  TempDivider: {
    fontSize: 18,
    margin: 1,
    color: 'rgba(227, 232, 239, 1)',
  },
  TempWarnText: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 28,
    color: 'rgba(234, 0, 41, 1)',
  },
  RoomName: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(37, 42, 50, 1)',
  },
  RoomNameDisabled: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(151, 163, 180, 1)',
  },
});
export default DeviceSkeleton;
