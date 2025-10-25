import {Box, Center, Flex, HStack, Pressable, VStack} from 'native-base';
import React from 'react';
import {Dimensions, StyleSheet, Image} from 'react-native';
import Text from '../../../utils/Text';
import atwCold from './icon/atwCold.png';
import atwWarm from './icon/atwWarm.png';
import atwOff from './icon/atwOff.png';
import Cold from '../icon/ControlPanel/Cold.svg';
import Warm from '../icon/ControlPanel/Warm.svg';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const {width} = Dimensions.get('window');
const childrenWidth = width - 14;
const childrenHeight = 306;

const ChillerItem = () => {
  const navigation = useNavigation();

  const {atwOduStatus, atwStatus} = useSelector(state => state.Control);

  return (
    <Pressable
      onPress={() => {
        navigation.navigate('ATWControl');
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
          <HStack justifyContent={'space-between'}>
            <Text style={style.ContentTitle}>水系统</Text>
            {atwStatus?.atwMul ||true&& (
              <Pressable
                onPress={e => {
                  e.preventDefault();
                  e.stopPropagation();
                  navigation.navigate('ATWDevice');
                }}>
                <HStack
                  style={{
                    borderColor: 'rgb(229,31,28)',
                    borderWidth: 1,
                    borderStyle: 'solid',
                    paddingLeft: 12,
                    paddingRight: 6,
                    paddingTop: 4,
                    paddingBottom: 4,
                    borderRadius: 360,
                  }}>
                  <Text style={{color: 'rgb(229,31,28)'}}>
                    {atwOduStatus?.onLineNum || '-'}/
                    {atwOduStatus?.oduTotal || '-'}
                  </Text>
                  <Center style={{marginLeft: 2, marginTop: 1}}>
                    <MaterialCommunityIcons
                      name={'chevron-right'}
                      color={'rgb(229,31,28)'}
                      size={18}
                    />
                  </Center>
                </HStack>
              </Pressable>
            )}
          </HStack>
          <Image
            source={
              !atwStatus?.atwPower
                ? atwOff
                : atwStatus?.atwMode === 'Cold' ||
                  atwStatus?.atwMode === 'ColdAndWater'
                ? atwCold
                : atwWarm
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

          <Center style={{marginTop: 60}}>
            <HStack alignItems={'flex-end'}>
              <VStack justifyContent={'center'} alignItems={'center'}>
                <Center
                  style={{
                    ...style.modeTag,
                    backgroundColor: !atwStatus?.atwPower
                      ? '#D0D5DB'
                      : atwStatus?.atwMode === 'Cold' ||
                        atwStatus?.atwMode === 'ColdAndWater'
                      ? '#001AFF'
                      : '#EF4444',
                  }}>
                  <HStack justifyContent={'center'} alignItems={'center'}>
                    {!atwStatus?.atwPower ? (
                      <MaterialCommunityIcons
                        name={'power'}
                        color={'rgba(255, 255, 255, 1)'}
                        size={16}
                      />
                    ) : atwStatus?.atwMode === 'Cold' ||
                      atwStatus?.atwMode === 'ColdAndWater' ? (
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
                      {!atwStatus?.atwPower
                        ? '关机'
                        : atwStatus?.atwMode === 'Cold' ||
                          atwStatus?.atwMode === 'ColdAndWater'
                        ? '制冷'
                        : '制热'}
                    </Text>
                  </HStack>
                </Center>
                <Text style={style.settingTempTitle}>设定温度</Text>
                <HStack mt={2}>
                  <Text style={style.settingTemp}>{atwStatus?.atwTs}</Text>
                  <Text style={style.settingTempUnit}>°C</Text>
                </HStack>
              </VStack>
            </HStack>
          </Center>
          <Center style={{marginTop: 32}}>
            <HStack>
              <VStack>
                <Text style={style.textTitle}>回水温度</Text>
                <HStack alignItems={'flex-end'}>
                  <Text style={style.textContent}>{atwStatus?.atwInWater}</Text>
                  <Text style={style.smtextContent}>°C</Text>
                </HStack>
              </VStack>
              {atwStatus?.atwCanHeatWater ? (
                <Box style={style.smDivider} />
              ) : (
                <Box style={style.midDivider} />
              )}
              <VStack>
                <Text style={style.textTitle}>出水温度</Text>
                <HStack alignItems={'flex-end'}>
                  <Text style={style.textContent}>
                    {atwStatus?.atwMul
                      ? atwStatus?.atwTwo
                      : atwStatus?.atwTwOut}
                  </Text>
                  <Text style={style.smtextContent}>°C</Text>
                </HStack>
              </VStack>
              {atwStatus?.atwCanHeatWater && (
                <>
                  <Box style={style.smDivider} />
                  <VStack>
                    <Text style={style.textTitle}>热水温度</Text>
                    <HStack alignItems={'flex-end'}>
                      <Text style={style.textContent}>
                        {atwStatus?.atwTtank}
                      </Text>
                      <Text style={style.smtextContent}>°C</Text>
                    </HStack>
                  </VStack>
                </>
              )}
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
  midDivider: {
    width: 1,
    backgroundColor: 'rgba(227, 232, 239, 1)',
    height: 44,
    color: 'rgba(227, 232, 239, 1)',
    marginLeft: 64,
    marginRight: 64,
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
    width: 56,
  },
  modeText: {
    color: 'rgba(255, 255, 255, 1)',
    fontSize: 12,
    marginLeft: 4,
    marginTop: -3,
  },
  settingTemp: {
    fontSize: 48,
    lineHeight: 52,
    color: 'rgba(20, 25, 35, 1)',
    fontWeight: '600',
  },
  settingTempUnit: {
    fontSize: 14,
    lineHeight: 36,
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
