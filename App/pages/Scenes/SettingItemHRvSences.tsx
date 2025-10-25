import {Box, Center, Divider, HStack, Menu, Pressable} from 'native-base';
import React, {useEffect, useState} from 'react';
import {Dimensions, Platform, StyleSheet,} from 'react-native';
import Text from '../../utils/Text';
import Eco from '../HomeScreen/icon/SettingIcon/Eco.svg';
import EHeat from '../HomeScreen/icon/SettingIcon/EHeat.svg';
import Force from '../HomeScreen/icon/SettingIcon/Force.svg';
import Light from '../HomeScreen/icon/SettingIcon/Light.svg';
import Lock from '../HomeScreen/icon/SettingIcon/Lock.svg';
import Mute from '../HomeScreen/icon/SettingIcon/Mute.svg';
import Sleep from '../HomeScreen/icon/SettingIcon/Sleep.svg';

import WindX from '../HomeScreen/icon/SettingIcon/WindX.svg';
import WindY from '../HomeScreen/icon/SettingIcon/WindY.svg';

import Timer from '../HomeScreen/icon/SettingIcon/Timer.svg';

import {Shadow} from 'react-native-shadow-2';
import {Switch} from '@ant-design/react-native';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';

import AutoHQIcon from '../HomeScreen/icon/AutoHQIcon.svg';
import FillHotIcon from '../HomeScreen/icon/FillHotIcon.svg';
import PangIcon from '../HomeScreen/icon/PangIcon.svg';

import IconStrong from '../HomeScreen/icon/IconStrong.svg';
import IconRuo from '../HomeScreen/icon/IconRuo.svg';
import IconMin from '../HomeScreen/icon/IconMin.svg';
import IconAuto from '../HomeScreen/icon/IconAuto.svg';

import Icon24Hour from './icon/Icon24Hour.svg';
import IconNight from './icon/IconNight.svg';
import IconShi from './icon/IconShi.svg';
import IconHQ from './icon/IconHQ.svg';

import CoinsSwap from '../HomeScreen/icon/coins-swap-02.svg';
import CryPtoCurrency from '../HomeScreen/icon/cryptocurrency-02.svg';
import Ventilation from '../HomeScreen/icon/ventilation.svg';
import TimerUpDown from '../HomeScreen/Timer/TimerUpDown.svg';
import EcoModel from '../HomeScreen/icon/ecoModel.svg';
import ThermostatIcon from '../HomeScreen/icon/ThermostatIcon.svg';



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
  eco:<EcoModel height={24} width={24} color={'rgba(229, 31, 28, 1)'} />,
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
  }else{
    return   <IconAuto/>
  }
}

const SettingItemHRvSences: React.FC<ItemProps> = props => {
  const {name, mode, checked, onPress,disabled,modelInfoStr,config} = props;


 

  const [isChecked, setIsChecked] = useState(false);
  const [hrvExchage,setHrvExchage] = useState('自动换气');  // 换气类型

  const [hrvAir,setHrvAir] = useState(4);  // 换气量
  const [selectedBinary, setSelectedBinary] = useState('0000'); // 保存二进制字符串
  const [hrvState,setHrvState] = useState('24小时运行');  // 运行状态
  const hrvStateList = modelInfoStr && modelInfoStr['hrv_state'] || {};

  const findKeyByValue = (hrvExchage,value) => {
    const entry = Object.entries(hrvExchage).find(([key, val]) => val === value);
    return entry ? entry[0] : null; // 返回对应的 key，找不到返回 null
  };
  useEffect(()=>{
   
    
    setHrvAir(config?.hrv_air)
    setHrvExchage(config?.hrv_exchage)
    setSelectedBinary(config?.hrv_state || '0000')
    setIsChecked(config?.eco===1)
  },[config])
  const getModeTypeIcon = props => {
 
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          
          <Center ml={1}>
          <Text style={style.ModeSheetSubText}>{findKeyByValue(modelInfoStr &&  modelInfoStr['hrv_exchage'] || {},hrvExchage?.toString())}</Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };

  const getModeIcon = props => {
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          <Center ml={1}>
            <Text style={style.ModeSheetSubText}>{findKeyByValue(modelInfoStr &&  modelInfoStr['hrv_air'] || {},hrvAir?.toString())}</Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };
  const toggleSelection = (key) => {
   
    
    const keys = Object.keys(hrvStateList); // 获取所有 key，保证顺序一致
    const index = keys.indexOf(key); // 找到当前 key 的索引
  
    if (index === -1) return; // 如果 key 不存在，直接返回
  
    
    setSelectedBinary((prevBinary) => {
      // 将二进制字符串转为数组，方便操作
      const binaryArray = prevBinary?.toString()?.split('');
      // 切换当前索引对应的二进制位：0 -> 1，1 -> 0
      binaryArray[index] = binaryArray[index] === '0' ? '1' : '0';
      onPress(binaryArray.join(''));
      return binaryArray.join(''); // 返回更新后的二进制字符串
    });
  };
  const getSelectedKeys = () => {
    const keys = Object.keys(hrvStateList); // 获取所有 key
    const selectedKeys = selectedBinary?.toString()
      ?.split('')
      .map((bit, index) => (bit === '1' ? keys[index] : null)) // 如果二进制位是 1，返回对应的 key
      .filter((key) => key !== null); // 过滤掉未选中的 key
  
    // 将选中的 key 列表拼接成字符串，并判断长度是否超过 10 个字符
    const selectedKeysStr = selectedKeys.join(', ');
    return selectedKeysStr.length > 10
      ? `${selectedKeysStr.slice(0, 10)}...` // 超过 10 个字符，截取前 10 个并添加省略号
      : selectedKeysStr;
  };
  const getModeStatusIcon = props => {
    let mode = 'Auto';
  
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          
          <Center ml={1}>
            <Text  style={style.ModeSheetSubText}>{getSelectedKeys()}</Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };

  const getModeTypeIconMode = props =>{
    if(mode === 'hrv_exchage'){
      return getModeTypeIcon(props)
    }else if(mode === 'hrv_air'){
      return getModeIcon(props)
    }else{
      return getModeStatusIcon(props)
    }
  }
  const getMode = (item,index)=>{
    if(mode === 'hrv_exchage'){
      return hrvExchage?.toString() === (modelInfoStr &&  modelInfoStr['hrv_exchage'][item]) ? <ThermostatIcon /> : null
    }else if(mode === 'hrv_air'){
      return hrvAir?.toString() === (modelInfoStr &&  modelInfoStr['hrv_air'][item]) ? <ThermostatIcon /> : null
    }else{
      return selectedBinary[index] === '1' ? <ThermostatIcon /> : null
    }
  }

  const onButton =(item)=>{
    if(mode === 'hrv_exchage'){
      setHrvExchage(modelInfoStr['hrv_exchage'][item])
      onPress(modelInfoStr['hrv_exchage'][item])
    }else if(mode === 'hrv_air'){
      setHrvAir(modelInfoStr &&  modelInfoStr['hrv_air'][item])
      onPress(modelInfoStr &&  modelInfoStr['hrv_air'][item])
    }else{
      toggleSelection(item);
    }
  }
  return (
    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
      <Box style={style.SettingItemContainer}>
        <HStack flexDirection={'row'} alignItems={'center'}>
          {SettingIcon[mode]}
          <Text style={style.SettingItemText}>{name}</Text>
        </HStack>
        <Center pr={4}>
          {
            mode === 'eco' ? 
            
            <Switch
            color="rgba(229, 31, 28, 1)"
            style={{width: 48, height: 24}}
            checked={isChecked}
            onChange={async(c) => {
             
              await setIsChecked(c);
              onPress(c);
              
            }}
            disabled={disabled}
          />
            :

            <Menu
            w="240"
            borderRadius={16}
            mt={2}
            mr={'-18px'}
            placement="bottom right"
            bg={'rgb(243,243,245)'}
            trigger={triggerProps => getModeTypeIconMode(triggerProps)}>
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
                                    <Text style={{color:'#000'}}>{item}</Text>
                                  </HStack>

                                  {/* 右侧内容：选中状态图标 */}
                                
                                  {getMode(item,index)}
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
});
export default SettingItemHRvSences;
