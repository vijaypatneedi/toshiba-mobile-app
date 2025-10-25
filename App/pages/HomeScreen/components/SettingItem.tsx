import { Box, HStack, Popover, Pressable } from 'native-base';
import React, { useCallback, useEffect, useState } from 'react';
import { Dimensions, Platform, StyleSheet } from 'react-native';
import Text from '../../../utils/Text';
import Eco from '../icon/SettingIcon/Eco.svg';
import EHeat from '../icon/SettingIcon/EHeat.svg';
import Force from '../icon/SettingIcon/Force.svg';
import Light from '../icon/SettingIcon/Light.svg';
import Lock from '../icon/SettingIcon/Lock.svg';
import Mute from '../icon/SettingIcon/Mute.svg';
import Sleep from '../icon/SettingIcon/Sleep.svg';
import More from '../icon/settings-04.svg';
import ChillerEco from '../icon/SettingIcon/ChillerEco.svg';
import WindX from '../icon/SettingIcon/WindX.svg';
import WindY from '../icon/SettingIcon/WindY.svg';
import * as _ from 'lodash';
import Timer from '../icon/SettingIcon/Timer.svg';
import FreshData from '../icon/FreshData.svg';
import LockR from '../icon/lock-04.svg';
import { Shadow } from 'react-native-shadow-2';
import { Switch } from '@ant-design/react-native';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Settings from '../icon/sliders-02.svg';
import ChillerSnow from '../chiller/icon/ChillerSnow.svg';
import ChillerWheel from '../chiller/icon/ChillerWheel.svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import BaseTooltipIcon from '../../../static/svg/BaseTooltipIcon.svg';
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
  | 'Timer'
  | 'WindY'
  | 'LockR'
  | 'LockM'
  | 'MoreFuction';
  warnCode?: string;
  signal?: number;
  onPress?: (mode?: string, checked?: boolean) => void;
  checked?: boolean;
};

export const SettingIcon = {
  Eco: <Eco height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  EHeat: <EHeat height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  Force: <Force height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  Light: <Light height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  Lock: <Lock height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  Mute: <Mute height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  Sleep: <Sleep height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  WindX: <WindX height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  WindY: <WindY height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  Timer: <Timer height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  Fresh: <FreshData height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  LockR: <LockR height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  LockM: <Lock height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  ChillerMore: <More height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  ChillerSilent: <Mute height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  ChillerEco: (
    <ChillerEco height={24} width={24} color={'rgba(229, 31, 28, 1)'} />
  ),
  ChillerWheel: (
    <ChillerWheel height={24} width={24} color={'rgba(229, 31, 28, 1)'} />
  ),
  ChillerSnow: (
    <ChillerSnow height={24} width={24} color={'rgba(229, 31, 28, 1)'} />
  ),
  MoreFuction: (
    <Settings height={24} width={24} color={'rgba(229, 31, 28, 1)'} />
  ),
  ChillerEHeat: <EHeat height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
};

const SettingItem: React.FC<ItemProps> = props => {
  const { name, mode, checked = false, onPress, disabled } = props;
  const dispatch = useDispatch();
  const { buttonList } = useSelector(state => state.Mine);
  useEffect(() => {
    if (checked !== isChecked) {
      setIsChecked(checked);
    }
  }, [checked]);

  const [isChecked, setIsChecked] = useState(checked);

  const changeButtonList = (c, mode) => {
    // 如果 c 为 false，则将所有按钮设为 true
    if (!c) {
      const updatedButtonList = Object.keys(buttonList).reduce((acc, key) => {
        acc[key] = false;
        return acc;
      }, {});

      dispatch({
        type: 'Mine/updateState',
        payload: {
          buttonList: updatedButtonList,
        },
      });
    }
    // 如果 c 为 true，则只将 mode 对应的按钮设为 false，其他设为 true
    else {
      const updatedButtonList = Object.keys(buttonList).reduce((acc, key) => {
        acc[key] = key === mode ? false : true;
        return acc;
      }, {});

      dispatch({
        type: 'Mine/updateState',
        payload: {
          buttonList: updatedButtonList,
        },
      });
    }
  };
  const [MineTestingSum, setMineTestingSum] = useState({
    TimerAdd: 0,
    TimerAddList: 0,
  });

  const loadClicks = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('MineTestingSum');
      if (storedTabSum) {
        setMineTestingSum(JSON.parse(storedTabSum)); // 解析并更新状态
      }
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
      await AsyncStorage.setItem(
        'MineTestingSum',
        JSON.stringify(MineTestingSum),
      ); // 保存到 AsyncStorage
    }
  };

  // 从 AsyncStorage 读取点击次数
  useEffect(() => {
    loadClicks();
  }, []);
  const setNowTemp = useCallback(
    _.debounce((mode, isChecked) => {
      if (typeof onPress === 'function') {
        onPress(mode, isChecked);
      }
    }, 300),
    [],
  );
  // 更新点击次数并存储到 AsyncStorage
  const handleTabPress = async tabKey => {
    try {
      const result = await AsyncStorage.getItem('MineTestingSum');
      const storedTabSum = JSON.parse(result);
      const updatedTabSum = {
        ...storedTabSum,
        [tabKey]: isNaN(storedTabSum[tabKey])
          ? 0 + 1
          : storedTabSum[tabKey] + 1,
      };
      console.log(updatedTabSum);
      await AsyncStorage.setItem(
        'MineTestingSum',
        JSON.stringify(updatedTabSum),
      ); // 保存到 AsyncStorage
    } catch (error) {
      await AsyncStorage.setItem(
        'MineTestingSum',
        JSON.stringify(MineTestingSum),
      ); // 保存到 AsyncStorage
      console.error('Failed to save tab clicks to AsyncStorage', error);
    }
  };
  const getTipTrigger = triggerProps => {
    return (
      <Pressable {...triggerProps}>
        <BaseTooltipIcon style={{ marginTop: -4, marginLeft: 2 }} />
      </Pressable>
    );
  };
  return (
    <Pressable
      onPress={() => {
        if (mode === 'ChillerMore' || mode === 'MoreFuction') {
          onPress();
        }
      }}>
      <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
        <Box style={style.SettingItemContainer}>
          <HStack flexDirection={'row'} alignItems={'center'}>
            {SettingIcon[mode]}
            <Text style={style.SettingItemText}>{name}</Text>
            {(mode === 'ChillerSnow' || mode === 'ChillerWheel') && (
              <Popover
                placement="top"
                trigger={triggerProps => getTipTrigger(triggerProps)}>
                <Popover.Content
                  maxW={'300px'}
                  borderRadius={12}
                  borderColor={'rgba(86, 85, 90, 1)'}>
                  <Popover.Arrow
                    bg={'rgba(86, 85, 90, 1)'}
                    borderColor={'rgba(86, 85, 90, 1)'}
                  />
                  <Popover.Body
                    py={2}
                    bg={'rgba(86, 85, 90, 1)'}
                    _text={{ color: '#fff' }}>
                    {mode === 'ChillerSnow'
                      ? '开启该功能后，机器在待机状态时根据外环温周期性运转风机，清理积雪。'
                      : '建议系统内水泵一用一备时开启该功能，开启后机器开机时智能判断水泵累计运行时长，择优选择开启水泵'}
                  </Popover.Body>
                </Popover.Content>
              </Popover>
            )}
          </HStack>
          {mode === 'Timer' ? (
            <Pressable
              onPress={() => {
                if (typeof onPress === 'function') {
                  // handleTabPress('TimerAdd')
                  // handleTabPress('TimerAddList')
                  onPress();
                }
              }}>
              <Text style={style.TimerText}>添加</Text>
            </Pressable>
          ) : mode === 'Lock' ? (
            <Pressable
              onPress={() => {
                if (typeof onPress === 'function') {
                  // handleTabPress('TimerAdd')
                  // handleTabPress('TimerAddList')
                  onPress();
                }
              }}>
              <HStack flexDirection={'row'} alignItems={'center'}>
                <Text style={style.SettingItemSmall}>{'取消锁定全部'}</Text>
                <MaterialCommunityIcons
                  name={'chevron-right'}
                  color={'#6B7583'}
                  size={20}
                />
              </HStack>
            </Pressable>
          ) : mode === 'MoreFuction' || mode === 'ChillerMore' ? (
            <Pressable
              onPress={() => {
                if (typeof onPress === 'function') {
                  // handleTabPress('TimerAdd')
                  // handleTabPress('TimerAddList')
                  onPress();
                }
              }}>
              <MaterialCommunityIcons
                name={'chevron-right'}
                color={'#6B7583'}
                size={20}
              />
            </Pressable>
          ) : (
            <Switch
              color="rgba(229, 31, 28, 1)"
              style={{ width: 48, height: 24 }}
              checked={isChecked}
              onChange={async c => {
                if (mode === 'LockR' || mode === 'LockM' || mode?.includes('Chiller')) {
                  onPress();
                } else {
                  await changeButtonList(c, mode);

                  await setIsChecked(c);
                  setNowTemp(mode, isChecked);

                  // setTimeout(() => {
                  //   if (typeof onPress === 'function') {
                  //     onPress(mode, isChecked);

                  //   }
                  // }, 1000);  // 使用 setTimeout 将 onPress 推迟到下一事件循环中执行
                }
              }}
              disabled={disabled}
            />
          )}
        </Box>
      </Shadow>
    </Pressable>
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
  SettingItemSmall: {
    marginLeft: 14,
    marginTop: Platform.OS === 'ios' ? 0 : -5,
    fontSize: 14,
    textTransform: 'capitalize',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
    textAlign: 'left',
  },
  TimerText: {
    color: 'rgba(0, 100, 209, 1)',
    textDecorationLine: 'underline',
    textDecorationColor: 'rgba(0, 100, 209, 1)',
  },
});
export default SettingItem;
