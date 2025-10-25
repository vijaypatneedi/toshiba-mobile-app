import {Center, Pressable, VStack} from 'native-base';
import React from 'react';
import {Dimensions, StyleSheet, Text} from 'react-native';

import Cold from '../../icon/ControlPanel/Cold.svg';
import Warm from '../../icon/ControlPanel/Warm.svg';
import WarmAndWater from '../icon/mode/atwWaterWarm.svg';
import ColdAndWater from '../icon/mode/atwWaterCold.svg';
import Water from '../icon/mode/atwWaterMode.svg';
import WarmAndWaterBlue from '../icon/mode/atwWaterWarmBlue.svg';
import ColdAndWaterBlue from '../icon/mode/atwWaterColdBlue.svg';
import WaterBlue from '../icon/mode/atwWaterModeBlue.svg';

type ItemProps = {
  name: string;
  disabled?: boolean;
  mode: 'WarmAndWater' | 'Warm' | 'Cold' | 'ColdAndWater' | 'Water';
  currentMode: string;
  onPress?: () => void;
  powerOn?: boolean;
};

const ControlItem: React.FC<ItemProps> = props => {
  const {name, mode, onPress, currentMode, disabled = false} = props;

  const textColor =
    currentMode === mode && !disabled
      ? 'rgba(229, 31, 28, 1)'
      : 'rgba(107, 117, 131, 1)';

  let IconColor = 'rgba(20, 25, 35, 1)';
  if (disabled) {
    IconColor = 'rgba(208, 213, 219, 1)';
  } else if (currentMode === mode) {
    IconColor = 'rgba(229, 31, 28, 1)';
  }

  const ModeIcon = {
    Cold: <Cold height={24} width={24} color={IconColor} />,
    Warm: <Warm height={24} width={24} color={IconColor} />,
    WarmAndWater:
      currentMode === mode ? (
        <WarmAndWaterBlue height={24} width={24} />
      ) : (
        <WarmAndWater height={24} width={24} />
      ),
    ColdAndWater:
      currentMode === mode ? (
        <ColdAndWaterBlue height={24} width={24} />
      ) : (
        <ColdAndWater height={24} width={24} />
      ),
    Water:
      currentMode === mode ? (
        <WaterBlue height={24} width={24} />
      ) : (
        <Water height={24} width={24} />
      ),
  };

  const width = Dimensions.get('screen').width * 0.25;

  return (
    <VStack
      h={90}
      w={`${width}px`}
      alignItems={'center'}
      justifyContent={'center'}>
      <Pressable
        rounded={'full'}
        bg={'rgba(237, 240, 243, 1)'}
        p={3}
        onPress={() => {
          if (typeof onPress === 'function' && !disabled) {
            onPress();
          }
        }}>
        <Center>{ModeIcon[mode]}</Center>
      </Pressable>
      <Center>
        <Text
          allowFontScaling={false}
          style={{
            ...style.ControlPanelTextSelected,
            color: textColor,
          }}>
          {name}
        </Text>
      </Center>
    </VStack>
  );
};

const style = StyleSheet.create({
  ControlPanelTextSelected: {
    marginTop: 8,
    paddingTop: 2,
    fontSize: 12,
    lineHeight: 20,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: 'rgba(107, 117, 131, 1)',
    textAlign: 'center',
  },
});
export default ControlItem;
