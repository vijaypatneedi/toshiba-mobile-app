import {Box, HStack} from 'native-base';
import React from 'react';
import {Dimensions, Platform, StyleSheet, } from 'react-native';
import Text from '../../../utils/Text';
import {Shadow} from 'react-native-shadow-2';
import {Switch} from '@ant-design/react-native';

import {SettingIcon} from './SettingItem';

type ItemProps = {
  name: string;
  disabled?: boolean;
  mode:
    | 'Eco'
    | 'EHeat'
    | 'Force'
    | 'Light'
    | 'Lock'
    | 'Mute'
    | 'Sleep'
    | 'WindX'
    | 'Fresh'
    | 'WindY';
  warnCode?: string;
  signal?: number;
  onPress?: (mode: string, checked: boolean) => void;
  checked?: boolean;
};

const SettingItemSimple: React.FC<ItemProps> = props => {
  const {name, mode, checked = false, onPress,disabled} = props;

  return (
    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
      <Box style={style.SettingItemContainer}>
        <HStack flexDirection={'row'} alignItems={'center'}>
          {SettingIcon[mode]}
          <Text style={style.SettingItemText}>{name}</Text>
        </HStack>
        <Switch
          color="rgba(229, 31, 28, 1)"
          style={{width: 48, height: 24}}
          checked={checked}
          disabled={disabled}
          onChange={c => {
            if (typeof onPress === 'function') {
              onPress(mode, c);
            }
          }}
        />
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
});
export default SettingItemSimple;
