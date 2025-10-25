import {Box, Center, Divider, HStack, Menu, Pressable} from 'native-base';
import React, {useCallback, useEffect, useState} from 'react';
import {Dimensions, Platform, StyleSheet,Text} from 'react-native';

import Eco from '../icon/SettingIcon/Eco.svg';
import EHeat from '../icon/SettingIcon/EHeat.svg';
import Force from '../icon/SettingIcon/Force.svg';
import Light from '../icon/SettingIcon/Light.svg';
import Lock from '../icon/SettingIcon/Lock.svg';
import Mute from '../icon/SettingIcon/Mute.svg';
import Sleep from '../icon/SettingIcon/Sleep.svg';

import WindX from '../icon/SettingIcon/WindX.svg';
import WindY from '../icon/SettingIcon/WindY.svg';

import Timer from '../icon/SettingIcon/Timer.svg';

import {Shadow} from 'react-native-shadow-2';
import {Switch} from '@ant-design/react-native';
import { useDispatch, useSelector } from 'react-redux';

import AutoHQIcon from '../icon/AutoHQIcon.svg';
import FillHotIcon from '../icon/FillHotIcon.svg';
import PangIcon from '../icon/PangIcon.svg';

import IconStrong from '../icon/IconStrong.svg';
import IconRuo from '../icon/IconRuo.svg';
import IconMin from '../icon/IconMin.svg';
import IconAuto from '../icon/IconAuto.svg';

import Icon24Hour from '../icon/Icon24Hour.svg';
import IconNight from '../icon/IconNight.svg';
import IconShi from '../icon/IconShi.svg';
import IconHQ from '../icon/IconHQ.svg';
import * as _ from 'lodash';
import CoinsSwap from '../icon/coins-swap-02.svg';
import CryPtoCurrency from '../icon/cryptocurrency-02.svg';
import Ventilation from '../icon/ventilation.svg';
import TimerUpDown from '../../HomeScreen/Timer/TimerUpDown.svg';
import EcoModel from '../icon/ecoModel.svg';
import ThermostatIcon from '../icon/ThermostatIcon.svg';
import Speedometer01 from '../icon/speedometer-01.svg';
import DHotWaterRate from '../icon/droplets-01.svg';
import LifeBuoy from '../icon/life-buoy-01.svg';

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
    | 'WindY';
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
  hrv_exchage: <CoinsSwap height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  hrv_air: <CryPtoCurrency height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  hrv_state: <Ventilation height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  ecoModel:<EcoModel height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  EDHWater:<ThermostatIcon height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  GuoLu:<ThermostatIcon height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  operationMode:<Ventilation height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  flameState:<Speedometer01 height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  DHotWaterRate:<DHotWaterRate height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
  lifeBuoy:<LifeBuoy height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
};
// 换气的图标
export  const getHQ = (value)=>{
  if(/^自动/.test(value)){
    return   <AutoHQIcon/>
  }else if(/^全热/.test(value)){
    return   <FillHotIcon/>
  }else if(/^旁通/.test(value)){
    return   <PangIcon/>
  }else if(/^强/.test(value)){
    return   <IconStrong/>
  }else if(/^弱/.test(value)){
    return   <IconRuo/>
  }else if(/^极弱/.test(value)){
    return   <IconMin/>
  }
  else if(/^24小时/.test(value)){
    return   <Icon24Hour/>
  }else if(/^夜间除热/.test(value)){
    return   <IconNight/>
  }else if(/^加湿状态/.test(value)){
    return   <IconShi/>
  }else{
    return   <IconHQ/>
  }

}

const SettingItemHRv: React.FC<ItemProps> = props => {
  const {name, mode, checked = false, onPress,disabled,modelInfoStr,iduStatus} = props;
 
  const dispatch = useDispatch();
  const {buttonList} = useSelector(state=>state.Mine);
  useEffect(() => {
    if (checked !== isChecked) {
      setIsChecked(checked);
    }
  }, [checked]);
  const [hrvExchage,setHrvExchage] = useState('自动换气');  // 换气类型

  const [hrvAir,setHrvAir] = useState('强');  // 换气量
  const [selectedBinary, setSelectedBinary] = useState('0000'); // 保存二进制字符串
  const [hrvState,setHrvState] = useState('24小时运行');  // 运行状态
  const [isChecked, setIsChecked] = useState(checked);
  const hrvStateList = modelInfoStr && modelInfoStr['hrv_state'] || {};

  useEffect(()=>{
   
    if(iduStatus){
      setHrvAir(iduStatus?.hrv_air);
      setSelectedBinary(iduStatus?.hrv_state || '0000');
      setHrvExchage(iduStatus?.hrv_exchage);
 
    }
   
  },[iduStatus])

  const toggleSelection = (key) => {
    const keys = Object.keys(hrvStateList); // 获取所有 key，保证顺序一致
    const index = keys.indexOf(key); // 找到当前 key 的索引
  
    if (index === -1) return; // 如果 key 不存在，直接返回
  
    setSelectedBinary((prevBinary) => {
      // 将二进制字符串转为数组，方便操作
      const binaryArray = prevBinary.split('');
      // 切换当前索引对应的二进制位：0 -> 1，1 -> 0
      binaryArray[index] = binaryArray[index] === '0' ? '1' : '0';
      onPress(binaryArray.join(''), 'hrv_state');
      return binaryArray.join(''); // 返回更新后的二进制字符串
    });
  };
  const getSelectedKeys = () => {
    const keys = Object.keys(hrvStateList); // 获取所有 key
    const selectedKeys = selectedBinary
      .split('')
      .map((bit, index) => (bit === '1' ? keys[index] : null)) // 如果二进制位是 1，返回对应的 key
      .filter((key) => key !== null); // 过滤掉未选中的 key
  
    // 将选中的 key 列表拼接成字符串，并判断长度是否超过 10 个字符
    const selectedKeysStr = selectedKeys.join(', ');
    return selectedKeysStr.length > 10
      ? `${selectedKeysStr.slice(0, 10)}...` // 超过 10 个字符，截取前 10 个并添加省略号
      : selectedKeysStr;
  };

  const getMode = (value)=>{
    if(value === 'hrv_exchage'){
      return hrvExchage
    }else if(value === 'hrv_air'){
      return hrvAir
    }
  }
  const findKeyByValue = (value) => {
    const entry = Object.entries(modelInfoStr &&  modelInfoStr[mode] || {}).find(([key, val]) => val === value);
    return entry ? entry[0] : null; // 返回对应的 key，找不到返回 null
  };
  const getModeTypeIcon = props => {
 
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          
          <Center ml={1}>
            <Text allowFontScaling={false} style={style.ModeSheetSubText}>{ mode === 'hrv_state'?getSelectedKeys() :findKeyByValue(getMode(mode))}</Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };
  const onButton =(value)=>{
    if(mode === 'hrv_state'){
      toggleSelection(value);
     
    }else if(mode === 'hrv_exchage'){
      setHrvExchage(modelInfoStr['hrv_exchage'][value])
      onPress(modelInfoStr['hrv_exchage'][value], 'hrv_exchage');
    }else {
      setHrvAir(modelInfoStr &&  modelInfoStr['hrv_air'][value])
      onPress(modelInfoStr &&  modelInfoStr['hrv_air'][value], 'hrv_air');
    }
  }
  return (
    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
      <Box style={style.SettingItemContainer}>
        <HStack flexDirection={'row'} alignItems={'center'}>
          {SettingIcon[mode]}
          <Text allowFontScaling={false} style={style.SettingItemText}>{name}</Text>
        </HStack>
        <Center pr={4}>
          {
            mode === 'ecoModel' || mode === 'EDHWater' ? 
            
            <Switch
              color="rgba(229, 31, 28, 1)"
              style={{width: 48, height: 24}}
              checked={isChecked}
              onChange={async(c) => {
                
                await setIsChecked(c);
            
                setTimeout(() => {
                  if (typeof onPress === 'function') {
                    onPress(isChecked,mode);
                  
                  }
                }, 1000);  // 使用 setTimeout 将 onPress 推迟到下一事件循环中执行
              }}
              disabled={disabled}
          />:
          ['GuoLu','flameState','DHotWaterRate','lifeBuoy'].includes(mode) ? <Text allowFontScaling={false} style={style.SettingItemTextValue}>{name}</Text> :

            <Menu
            w="240"
            borderRadius={16}
            mt={2}
            mr={'-18px'}
            placement="bottom right"
            bg={'rgb(243,243,245)'}
            trigger={triggerProps => getModeTypeIcon(triggerProps)}>
          {modelInfoStr &&  modelInfoStr[mode] && Object.keys(modelInfoStr[mode])?.map(
                  (item, index) => {
                  
                   

                    return (
                      (
                        <>
                          {index > 0 ? (
                            <Divider w="100%" bg={'rgb(237,237,241)'} />
                          ) : null}
                          <Menu.Item
                            my={1}
                            onPress={() => {
                              onButton(item)
                            }}>
                           
                            <HStack justifyContent="space-between" w="100%">
                                  {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                  <HStack space={2} alignItems="center">
                                  {getHQ(item)}
                                    <Text style={{color:'#000'}} allowFontScaling={false}>{item}</Text>
                                  </HStack>

                                  {/* 右侧内容：选中状态图标 */}
                                  { mode === 'hrv_state'?(selectedBinary[index] === '1'? <ThermostatIcon />:null ):getMode(mode) === modelInfoStr[mode][item]? <ThermostatIcon />:null }
                                </HStack>
                          </Menu.Item>
                        </>
                      )
                    );
                  },
                )
              }
                </Menu>
          }
          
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
 SettingItemTextValue: {
    marginLeft: 14,
    marginTop: Platform.OS === 'ios' ? 0 : -5,
    fontSize: 14,
    textTransform: 'capitalize',
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
    textAlign: 'left',
  },
});
export default SettingItemHRv;
