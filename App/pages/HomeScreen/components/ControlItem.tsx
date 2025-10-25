import { Center, Pressable, VStack } from 'native-base';
import React from 'react';
import { Dimensions, StyleSheet, Text } from 'react-native';

import Auto from '../icon/ControlPanel/Auto.svg';
import Cold from '../icon/ControlPanel/Cold.svg';
import Dry from '../icon/ControlPanel/Dry.svg';
import Heat from '../icon/ControlPanel/Heat.svg';
import Setting from '../icon/ControlPanel/Setting.svg';
import Warm from '../icon/ControlPanel/Warm.svg';
import WarmHeat from '../icon/ControlPanel/WarmHeat.svg';
import Wind from '../icon/ControlPanel/Wind.svg';
import NewWind from '../icon/newWind.svg';
import ChillerStatus from '../icon/Device.svg';
import CCTVHeat from '../icon/IconCCTVHeat.svg';  
import CCTV from '../icon/IconCCTV.svg';
import { useDispatch, useSelector } from 'react-redux';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type ItemProps = {
  name: string;
  disabled?: boolean;
  mode:
  | 'Auto'
  | 'Cold'
  | 'Dry'
  | 'Heat'
  | 'Setting'
  | 'Warm'
  | 'WarmHeat'
  | 'Wind'
  | 'CCTV'
  | 'CCTVHeat';
  changeMode?: (mode: string) => void;
  sheetMode?: boolean;
  onPress?: () => void;
  powerOn?: boolean;
  roomDetail?: {}
};

const ControlItem: React.FC<ItemProps> = props => {
  const {
    name,
    mode,
    onPress,
    changeMode,
    currentMode,
    roomId,
    simpleMode = false,
    disabled = false,
    roomDetail
  } = props;

  const { homeScreenList } = useSelector(state => state.Control);
  const dispatch = useDispatch();

  const textColor =
    currentMode === mode && !disabled
      ? 'rgba(194, 17, 19, 1)'
      : 'rgba(107, 117, 131, 1)';

  let IconColor = 'rgba(20, 25, 35, 1)';
  if (disabled) {
    IconColor = 'rgba(208, 213, 219, 1)';
  } else if (currentMode === mode || (mode === roomDetail?.currentMode)) {
    IconColor = 'rgba(229, 31, 28, 1)';
  }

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
    ChillerStatus: <ChillerStatus height={24} width={24} color={IconColor} />,
    ChillerOff: (
      <MaterialCommunityIcons name={'power'} color={IconColor} size={24} />
    ),
    ChillerWarm: <Warm height={24} width={24} color={IconColor} />,
    ChillerCold: <Cold height={24} width={24} color={IconColor} />,
    CCTV: <CCTV height={24} width={24} color={IconColor} />,
    CCTVHeat: <CCTVHeat height={24} width={24} color={IconColor} />,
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
          if (mode?.includes('Chiller')) {
            return;
          }
          if (
            !disabled &&
            mode !== 'Setting' &&
            !simpleMode &&
            mode !== 'XinWind'
          ) {
            changeMode(mode);
            homeScreenList.forEach(idu => {
              if (idu.roomId === roomId) {
                idu.currentMode = mode;
              }
            });
            dispatch({
              type: 'Control/updateState',
              payload: { homeScreenList },
            });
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
