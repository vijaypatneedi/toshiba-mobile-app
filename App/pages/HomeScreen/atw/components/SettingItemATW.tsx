import {
  Box,
  Button,
  Center,
  Divider,
  HStack,
  Menu,
  Modal,
  Popover,
  Pressable,
  Spacer,
} from 'native-base';
import React, { useEffect, useState } from 'react';
import { Dimensions, Platform, StyleSheet } from 'react-native';

import Text from '../../../../utils/Text';

import EHeat from '../../icon/SettingIcon/EHeat.svg';
import Mute from '../../icon/SettingIcon/Mute.svg';
import ATWEco from '../icon/ATWEco.svg';
import ATWDisinfect from '../icon/atwDisinfect.svg';
import ATWTemp from '../icon/atwTemperature.svg';

import { Shadow } from 'react-native-shadow-2';
import { Switch } from '@ant-design/react-native';

import TimerUpDown from '../../../HomeScreen/Timer/TimerUpDown.svg';

type ItemProps = {
  name: string;
  disabled?: boolean;
  mode: 'Silent' | 'EHeat' | 'ATWEco' | 'disinfect' | 'temp';
  warnCode?: string;
  signal?: number;
  onPress?: (mode?: string, checked?: boolean) => void;
  checked?: boolean;
  temp?: string | number;
};

const SettingItem: React.FC<ItemProps> = props => {
  const { name, mode, checked = false, onPress, disabled, temp, value = '' } = props;

  const handlePress = () => {
    if (disabled) {
      return
    }
    onPress()
  }

  useEffect(() => {
    if (checked !== isChecked) {
      setIsChecked(checked);
    }
  }, [checked]);

  const [isChecked, setIsChecked] = useState(checked);
  const SettingIcon = {
    EHeat: <EHeat height={24} width={24} />,
    Silent: <Mute height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
    ATWEco: <ATWEco height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
    disinfect: (
      <ATWDisinfect height={24} width={24} color={'rgba(229, 31, 28, 1)'} />
    ),
    temp: <ATWTemp height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  };

  const menu = {
    水温优先: '1',
    智能温控: '0',
  };

  const getModeTypeIcon = () => {
    let text = '智能温控';
    Object.keys(menu).forEach(item => {
      if (menu[item] === value) {
        text = item;
      }
    });
    return text
  };

  return (
    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
      <Box style={style.SettingItemContainer}>
        <HStack flexDirection={'row'} alignItems={'center'}>
          {SettingIcon[mode]}
          <Text style={style.SettingItemText}>{name}</Text>
        </HStack>
        {mode === 'EHeat' ? (
          <Pressable
            onPress={handlePress}>
            <HStack h={'48px'} alignItems={'center'}>
              <Center ml={1}>
                <Text allowFontScaling={false} style={style.ModeSheetSubText}>
                  {getModeTypeIcon()}
                </Text>
              </Center>
              <TimerUpDown />
            </HStack>
          </Pressable>
        ) : mode === 'temp' ? (
          <Pressable
            onPress={handlePress}>
            <HStack h={'48px'} alignItems={'center'}>
              <Center ml={1}>
                <Text allowFontScaling={false} style={style.ModeSheetSubText}>
                  {temp}°C
                </Text>
              </Center>
              <TimerUpDown />
            </HStack>
          </Pressable>
        ) : (
          <Switch
            color="rgba(229, 31, 28, 1)"
            style={{ width: 48, height: 24 }}
            checked={isChecked}
            onChange={handlePress}
            disabled={disabled}
          />
        )}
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
  ModeSheetSubText: {
    marginRight: 8,
    fontSize: 16,
    color: 'rgba(107, 117, 131, 1)',
    lineHeight: 48,
    marginTop: Platform.OS === 'android' ? -2 : 0,
  },
});
export default SettingItem;
