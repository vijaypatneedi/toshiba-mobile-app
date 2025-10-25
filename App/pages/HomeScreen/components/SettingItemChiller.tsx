import { Box, Center, Divider, HStack, Menu, Pressable } from 'native-base';
import React, { useEffect, useState } from 'react';
import { Dimensions, Platform, StyleSheet, Text } from 'react-native';

import { Shadow } from 'react-native-shadow-2';
import { useDispatch, useSelector } from 'react-redux';

import TimerUpDown from '../../HomeScreen/Timer/TimerUpDown.svg';
import ThermostatIcon from '../icon/ThermostatIcon.svg';

import Mute from '../icon/SettingIcon/Mute.svg';

type ItemProps = {
  name: string;
  disabled?: boolean;
  warnCode?: string;
  signal?: number;
  onPress?: (mode?: number) => void;
  checked?: boolean;
};

const SettingItemChiller: React.FC<ItemProps> = props => {
  const { name, onPress, value } = props;

  const menu = {
    '无静音模式': 0,
    '强制静音一档': 1,
    '强制静音二档': 2,
  }

  const getModeTypeIcon = props => {

    let text = '无静音模式'
    Object.keys(menu).forEach(item => {
      if (menu[item] === value) {
        text = item
      }
    })


    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          <Center ml={1}>
            <Text allowFontScaling={false} style={style.ModeSheetSubText}>
              {text}
            </Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };

  const onButton = value => {
    onPress(value);
  };

  return (
    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
      <Box style={style.SettingItemContainer}>
        <HStack flexDirection={'row'} alignItems={'center'}>
          <Mute height={24} width={24} color={'rgba(229, 31, 28, 1)'} />
          <Text allowFontScaling={false} style={style.SettingItemText}>
            {name}
          </Text>
        </HStack>
        <Center pr={4}>
          <Menu
            w="240"
            borderRadius={16}
            mt={2}
            mr={'-18px'}
            placement="bottom right"
            bg={'rgb(243,243,245)'}
            trigger={triggerProps => getModeTypeIcon(triggerProps)}>
            {menu && Object.keys(menu)?.map((item, index) => {
              return (
                <>
                  {index > 0 ? (
                    <Divider w="100%" bg={'rgb(237,237,241)'} key={'dvd' + item} />
                  ) : null}
                  <Menu.Item
                    key={item}
                    my={1}
                    onPress={() => {
                      onButton(menu[item]);
                    }}>
                    <HStack justifyContent="space-between" w="100%">
                      {/* 左侧内容：getHQLS 和 item 左右排列 */}
                      <HStack space={2} alignItems="center">
                        <Text style={{ color: '#000' }} allowFontScaling={false}>
                          {item}
                        </Text>
                      </HStack>
                      {/* <ThermostatIcon /> */}
                    </HStack>
                  </Menu.Item>
                </>
              );
            })}
          </Menu>
        </Center>
      </Box>
    </Shadow>
  );
};

const style = StyleSheet.create({
  SettingItemContainer: {
    borderRadius: 16,
    backgroundColor: '#fff',
    height: 60,
    width: Dimensions.get('window').width * 0.9,
    paddingHorizontal: 24,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  SettingItemText: {
    marginLeft: 14,
    marginTop: Platform.OS === 'ios' ? 0 : -5,
    fontSize: 14,
    textTransform: 'capitalize',
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: 'rgba(42, 42, 55, 1)',
    textAlign: 'left',
  },
  TimerText: {
    color: 'rgba(0, 100, 209, 1)',
    textDecorationLine: 'underline',
    textDecorationColor: 'rgba(0, 100, 209, 1)',
  },
  travel: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000',
  },
  ModeSheetSubText: {
    marginRight: 8,
    fontSize: 16,
    color: 'rgba(107, 117, 131, 1)',
    lineHeight: 48,
    marginTop: Platform.OS === 'android' ? -2 : 0,
  },
});
export default SettingItemChiller;
