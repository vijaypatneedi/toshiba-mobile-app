import {Box, Center, Flex, HStack, Pressable, VStack} from 'native-base';
import React from 'react';
import {Dimensions, StyleSheet, Image} from 'react-native';
import Text from '../../../utils/Text';
import ChillerCold from '../chiller/icon/ChillerCold.png';
import ChillerWarm from '../chiller/icon/ChillerWarm.png';
import Cold from '../icon/ControlPanel/Cold.svg';
import Warm from '../icon/ControlPanel/Warm.svg';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';

const {width} = Dimensions.get('window');
const childrenWidth = width - 14;
const childrenHeight = 362;

const ChillerItem = () => {
  const navigation = useNavigation();

  const {chillerStatus} = useSelector(state => state.Control);

  const temperature =
    chillerStatus?.chillerMode === 'cold'
      ? chillerStatus?.chillerTempCold
      : chillerStatus?.chillerTempHeat;

  return (
    <Pressable
      onPress={() => {
        navigation.navigate('CillerControl');
      }}>
      <Box
        w={childrenWidth}
        h={childrenHeight}
        style={style.ContentBlock}
        shadow={'1'}
        p={3}
        mt={4}
        borderRadius={10}>
        <Flex direction="column">
          <Text style={style.ContentTitle}>水系统</Text>
          <Image
            source={
              chillerStatus?.chillerMode === 'cold' ? ChillerCold : ChillerWarm
            }
            style={{
              width: '100%',
              height: 188,
              position: 'absolute',
              top: 28,
              left: 0, // 左边距设为0，确保不偏移
              right: 0, // 也可以同时设右边，避免超出
            }}
            resizeMode="contain"
          />

          <Center style={{marginTop: 100}}>
            <HStack alignItems={'flex-end'}>
              <VStack marginBottom={-2}>
                <Text style={style.ContentBlockTitle}>回水温度</Text>
                <HStack>
                  <Text style={style.ContentBlockTemp}>
                    {chillerStatus?.chillerInWater}
                  </Text>
                  <Text style={style.ContentBlockUnit}>°C</Text>
                </HStack>
              </VStack>
              <Box style={style.BoxDivider} />
              <VStack>
                <Center
                  style={{
                    ...style.modeTag,
                    backgroundColor:
                      chillerStatus?.chillerMode === 'cold'
                        ? 'rgba(28, 136, 227, 1)'
                        : 'rgba(229, 31, 28, 1)',
                  }}>
                  <HStack justifyContent={'center'} alignItems={'center'}>
                    {chillerStatus?.chillerMode === 'cold' ? (
                      <Cold
                        height={16}
                        width={16}
                        color={'rgba(255, 255, 255, 1)'}
                      />
                    ) : (
                      <Warm
                        height={16}
                        width={16}
                        color={'rgba(255, 255, 255, 1)'}
                      />
                    )}
                    <Text style={style.modeText}>
                      {chillerStatus?.chillerMode === 'cold' ? '制冷' : '制热'}
                    </Text>
                  </HStack>
                </Center>
                <Text style={style.settingTempTitle}>设定温度</Text>
                <HStack marginTop={1}>
                  <Text style={style.settingTemp}>
                    {chillerStatus?.chillerMode === 'off' ? '-' : temperature}
                  </Text>
                  <Text style={style.settingTempUnit}>°C</Text>
                </HStack>
              </VStack>
            </HStack>
          </Center>
          <Center style={{marginTop: 32}}>
            <HStack>
              <VStack>
                <Text style={style.textTitle}>机组台数</Text>
                <Text style={style.textContent}>
                  {chillerStatus?.chillerOduCount}
                </Text>
              </VStack>
              <Box style={style.smDivider} />
              <VStack>
                <Text style={style.textTitle}>水泵开启</Text>
                <Text style={style.textContent}>
                  {chillerStatus?.pumpStatus}
                </Text>
              </VStack>
              <Box style={style.smDivider} />
              <VStack>
                <Text style={style.textTitle}>开启台数</Text>
                <Text style={style.textContent}>
                  {chillerStatus?.chillerOduRun}
                </Text>
              </VStack>
            </HStack>
          </Center>
          <Center style={{marginTop: 12}}>
            <HStack>
              <VStack>
                <Text style={style.textTitle}>回水温度</Text>
                <HStack alignItems={'flex-end'}>
                  <Text style={style.textContent}>
                    {chillerStatus?.chillerInWater}
                  </Text>
                  <Text style={style.smtextContent}>°C</Text>
                </HStack>
              </VStack>
              <Box style={style.smDivider} />
              <VStack>
                <Text style={style.textTitle}>出水温度</Text>
                <HStack alignItems={'flex-end'}>
                  <Text style={style.textContent}>
                    {chillerStatus?.chillerOutWater}
                  </Text>
                  <Text style={style.smtextContent}>°C</Text>
                </HStack>
              </VStack>
              <Box style={style.smDivider} />
              <VStack>
                <Text style={style.textTitle}>环境温度</Text>
                <HStack alignItems={'flex-end'}>
                  <Text style={style.textContent}>
                    {chillerStatus?.chillerEnvTemp}
                  </Text>
                  <Text style={style.smtextContent}>°C</Text>
                </HStack>
              </VStack>
            </HStack>
          </Center>
        </Flex>
      </Box>
    </Pressable>
  );
};
const style = StyleSheet.create({
  ContentBlock: {
    backgroundColor: '#f8fafc',
    borderRadius: 15,
    marginBottom: 8,
  },
  ContentTitle: {
    color: 'rgba(37, 42, 50, 1)',
    fontSize: 16,
    fontWeight: '600',
  },
  ContentBlockTitle: {
    color: 'rgba(107, 117, 131, 1)',
    fontSize: 16,
    fontWeight: '600',
  },
  ContentBlockTemp: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 48,
    fontWeight: 'bold',
  },
  ContentBlockUnit: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '700',
    alignSelf: 'flex-end',
    marginBottom: 8,
  },
  BoxDivider: {
    width: 1,
    backgroundColor: 'rgba(227, 232, 239, 1)',
    height: 80,
    color: 'rgba(227, 232, 239, 1)',
    marginLeft: 32,
    marginRight: 24,
  },
  smDivider: {
    width: 1,
    backgroundColor: 'rgba(227, 232, 239, 1)',
    height: 44,
    color: 'rgba(227, 232, 239, 1)',
    marginLeft: 32,
    marginRight: 24,
  },
  textTitle: {
    color: 'rgba(107, 117, 131, 1)',
    fontSize: 14,
    fontWeight: '600',
  },
  textContent: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '600',
  },
  smtextContent: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 14,
    fontWeight: '600',
  },
  modeTag: {
    backgroundColor: 'rgba(28, 136, 227, 1)',
    borderRadius: 16,
    color: 'rgba(255, 255, 255, 1)',
    padding: 2,
  },
  modeText: {
    color: 'rgba(255, 255, 255, 1)',
    fontSize: 12,
    marginLeft: 4,
    marginTop: -3,
  },
  settingTemp: {
    fontSize: 16,
    color: 'rgba(20, 25, 35, 1)',
    fontWeight: '600',
  },
  settingTempUnit: {
    fontSize: 14,
    color: 'rgba(20, 25, 35, 1)',
    alignSelf: 'flex-end',
    fontWeight: '600',
  },
  settingTempTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(107, 117, 131, 1)',
    marginTop: 8,
  },
});
export default ChillerItem;
