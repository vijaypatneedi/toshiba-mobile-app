import {Center, Pressable, VStack} from 'native-base';
import React from 'react';
import {Dimensions, StyleSheet, Text} from 'react-native';

import Auto from '../icon/ControlPanel/Auto.svg';
import Cold from '../icon/ControlPanel/Cold.svg';
import Dry from '../icon/ControlPanel/Dry.svg';
import Heat from '../icon/ControlPanel/Heat.svg';
import Setting from '../icon/ControlPanel/Setting.svg';
import Warm from '../icon/ControlPanel/Warm.svg';
import WarmHeat from '../icon/ControlPanel/WarmHeat.svg';
import Wind from '../icon/ControlPanel/Wind.svg';
import NewWind from '../icon/newWind.svg';
type ItemProps = {
  name: string;
  mode:
    | 'Auto'
    | 'Cold'
    | 'Dry'
    | 'Heat'
    | 'Setting'
    | 'Warm'
    | 'WarmHeat'
    | 'Wind';
  currentMode?:
    | 'Auto'
    | 'Cold'
    | 'Dry'
    | 'Heat'
    | 'Setting'
    | 'Warm'
    | 'WarmHeat'
    | 'Wind';
  sheetMode?: boolean;
  onPress?: () => void;
};

const ControlItemSimple: React.FC<ItemProps> = props => {
  const {name, mode, onPress, sheetMode, currentMode} = props;

  const textColor =
    currentMode === mode ? 'rgba(194, 17, 19, 1)' : 'rgba(20, 25, 35, 1)';

  const IconColor =
    currentMode === mode ? 'rgba(229, 31, 28, 1)' : 'rgba(20, 25, 35, 1)';

  const ModeIcon = {
    Auto: <Auto height={24} width={24} color={IconColor} />,
    Cold: <Cold height={24} width={24} color={IconColor} />,
    Dry: <Dry height={24} width={24} color={IconColor} />,
    RH: <Dry height={24} width={24} color={IconColor} />,
    Heat: <Heat height={24} width={24} color={IconColor} />,
    Setting: <Setting height={24} width={24} color={IconColor} />,
    Warm: <Warm height={24} width={24} color={IconColor} />,
    WarmHeat: <WarmHeat height={24} width={24} color={IconColor} />,
    Wind: <Wind height={24} width={24} color={IconColor} />,
    XinWind: <NewWind height={24} width={24} color={IconColor} />,
  };
  const itemWidth = Math.round((Dimensions.get('screen').width - 60) * 0.25);

  const getBGColor = () => {
    if (sheetMode) {
      return 'rgba(237, 240, 243, 1)';
    } else {
      return currentMode === mode ? 'rgba(227, 232, 239, 1)' : 'transparent';
    }
  };
  return (
    <VStack
      h={90}
      w={itemWidth}
      alignItems={'center'}
      justifyContent={'center'}>
      <Pressable
        rounded={'full'}
        bg={getBGColor()}
        p={3}
        onPress={() => {
          if (typeof onPress === 'function') {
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
    lineHeight: 12,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: 'rgba(107, 117, 131, 1)',
    textAlign: 'center',
  },
});
export default ControlItemSimple;
