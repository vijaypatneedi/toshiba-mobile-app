
import React, {useCallback,  useEffect, useState} from 'react';

import { Dimensions, Image, Platform, Pressable, StyleSheet, Text, } from 'react-native';


import {  Center, HStack,      VStack, Menu, Divider, Flex, Box, Button,  } from 'native-base';


import FreshAirFanOn from '../HomeScreen/icon/FreshAirFanOn.png';
import FreshAirFanOff from '../HomeScreen/icon/FreshAirFanOff.png';
import Power from '../HomeScreen/icon/Power.svg';

import CoinsSwap from '../HomeScreen/icon/coins-swap-02.svg';
import CryPtoCurrency from '../HomeScreen/icon/cryptocurrency-02.svg';
import Ventilation from '../HomeScreen/icon/ventilation.svg';

import TimerUpDown from '../HomeScreen/Timer/TimerUpDown.svg';

import AutoHQIcon from '../HomeScreen/icon/AutoHQIcon.svg';
import FillHotIcon from '../HomeScreen/icon/FillHotIcon.svg';
import PangIcon from '../HomeScreen/icon/PangIcon.svg';

import IconStrong from '../HomeScreen/icon/IconStrong.svg';
import IconRuo from '../HomeScreen/icon/IconRuo.svg';
import IconMin from '../HomeScreen/icon/IconMin.svg';
import IconAuto from '../HomeScreen/icon/IconAuto.svg';

import Icon24Hour from '../HomeScreen/icon/Icon24Hour.svg';
import IconNight from '../HomeScreen/icon/IconNight.svg';
import IconShi from '../HomeScreen/icon/IconShi.svg';
import IconHQ from '../HomeScreen/icon/IconHQ.svg';
import Close from './Icon/Close.svg';
import ThermostatIcon from '../HomeScreen/icon/ThermostatIcon.svg';

const FreshAirFanSences = ({roomDetail,closeSheet}) => {
  
  const [tempValue,setTempValue] = useState(40);
  const [powerOn,setPowerOn] = useState(true);


  const [controlVisible,setControlVisible] = useState(false);

 
  
  
  const {modelInfoStr} = roomDetail;

  const [hrvExchage,setHrvExchage] = useState('自动换气');  // 换气类型

  const [hrvAir,setHrvAir] = useState(roomDetail?.extraContent?.hrv_air || 4);  // 换气量
  const [selectedBinary, setSelectedBinary] = useState(''); // 保存二进制字符串
  const [hrvState,setHrvState] = useState('24小时运行');  // 运行状态
  const hrvStateList = modelInfoStr && modelInfoStr['hrv_state'] || {};

  // 控制地暖设备的开关
  const operationPower = ()=>{
    setPowerOn(!powerOn)
   
  }

  const changeTemp = ()=>{

  };

  useEffect(()=>{
    if(controlVisible){
      changeTemp(tempValue)
    }
  
  },[tempValue,controlVisible])

  useEffect(()=>{

      setHrvAir(roomDetail?.extraContent?.hrv_air);
      setSelectedBinary(roomDetail?.extraContent?.hrv_state || '0000');
      setHrvExchage(roomDetail?.extraContent?.hrv_exchage);
  },[roomDetail])

 

  // 换气的图标
  const getHQ = (value)=>{
    if(/^自动/.test(value)){
      return   <AutoHQIcon/>
    }else if(/^全热/.test(value)){
      return   <FillHotIcon/>
    }else if(/^旁通/.test(value)){
      return   <PangIcon/>
    }else{
      return   <AutoHQIcon/>
    }
  }

   // 换气量的图标
   const getHQL = (value)=>{
    if(/^强/.test(value)){
      return   <IconStrong/>
    }else if(/^弱/.test(value)){
      return   <IconRuo/>
    }else if(/^极弱/.test(value)){
      return   <IconMin/>
    }else{
      return   <IconAuto/>
    }
  }


   // 运行状态的图标
   const getHQLS = (value)=>{
    if(/^24小时/.test(value)){
      return   <Icon24Hour/>
    }else if(/^夜间除热/.test(value)){
      return   <IconNight/>
    }else if(/^加湿状态/.test(value)){
      return   <IconShi/>
    }else{
      return   <IconHQ/>
    }
  }
  const findKeyByValue = (hrvExchage,value) => {
    const entry = Object.entries(hrvExchage).find(([key, val]) => val === value);
    return entry ? entry[0] : null; // 返回对应的 key，找不到返回 null
  };
  const getModeTypeIcon = props => {
 
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          
          <Center ml={1}>
          <Text allowFontScaling={false} style={styles.ModeSheetSubText}>{findKeyByValue(modelInfoStr &&  modelInfoStr['hrv_exchage'] || {},hrvExchage?.toString())}</Text>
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
            <Text allowFontScaling={false} style={styles.ModeSheetSubText}>{findKeyByValue(modelInfoStr &&  modelInfoStr['hrv_air'] || {},hrvAir?.toString())}</Text>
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
      const binaryArray = prevBinary.split('');
      // 切换当前索引对应的二进制位：0 -> 1，1 -> 0
      binaryArray[index] = binaryArray[index] === '0' ? '1' : '0';
      changeTemp(binaryArray.join(''),'hrv_state')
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
  const getModeStatusIcon = props => {
    let mode = 'Auto';
  
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          
          <Center ml={1}>
            <Text allowFontScaling={false}  style={styles.ModeSheetSubText}>{getSelectedKeys()}</Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };

  return (
    <VStack space={4} alignItems="center">
      <Flex
                  direction="row"
                  justifyContent={'space-between'}
                  px={'24px'}
                  pb={'16px'}
                  borderBottomColor={'rgba(227, 232, 239, 1)'}
                  borderStyle={'solid'}
                  borderBottomWidth={1}>
                  <Pressable flex={1}  onPress={()=>closeSheet(hrvAir,hrvExchage,selectedBinary)}>
                    <Close />
                  </Pressable>
                  <Center flex={1}>
                    <Text allowFontScaling={false} style={styles.SheetTitle}>{"新风设定"}</Text>
                  </Center>
                  <Box flex={1} />
                </Flex>
      <Center w="100%"   rounded="md"  mt={2} mb={2}>
        <VStack space={2} alignItems="center"> 
            <Center >
                <Image  resizeMode="cover" source={powerOn?FreshAirFanOn:FreshAirFanOff} />
         
              
              
               
            </Center>
          
           
            <Center mt={4}>
              {/* <Pressable onPress={()=>{operationPower()}}>
                <Power color={powerOn ? 'rgba(229, 31, 28, 1)' : 'rgba(208, 213, 219, 1)'}/>
              </Pressable> */}
            </Center>
        </VStack>
      </Center>
      
        <Center h="60px" style={styles.centerStyle}  bg={'#FFFFFF'} rounded="16"   mb={-1}  ml={4} mr={4}>
          <HStack
              w="100%"
              alignItems="center"
              justifyContent="space-between">
              <HStack space={2} alignItems="center" pl={4}>
                  <Center>
                      <Pressable>
                          <CoinsSwap />
                      </Pressable>
                      
                  </Center>
                  <Center >
                      <Text allowFontScaling={false} style={styles.travel}>换气类型</Text>
                  </Center>
                  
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
                {modelInfoStr &&  modelInfoStr['hrv_exchage'] && Object.keys(modelInfoStr['hrv_exchage'])?.map(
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
                                    setHrvExchage(modelInfoStr['hrv_exchage'][item])
                                  
                                    
                                  }}>
                                  <HStack justifyContent="space-between" w="100%">
                                  {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                  <HStack space={2} alignItems="center">
                                  {getHQ(item)}
                                    <Text style={{ color: '#000' }}  allowFontScaling={false}>{item}</Text>
                                  </HStack>

                                  {/* 右侧内容：选中状态图标 */}
                                  {hrvExchage?.toString() === (modelInfoStr &&  modelInfoStr['hrv_exchage'][item]) ? <ThermostatIcon /> : null}
                                </HStack>
                                </Menu.Item>
                              </>
                            )
                          );
                        },
                      )
                    }
                      </Menu>
              </Center>
          </HStack>
          
        </Center>
     
      
      <Center h="60px" style={styles.centerStyle}  bg={'#FFFFFF'} rounded="16"  mb={-1}  ml={4} mr={4}>
        <HStack
            w="100%"
            alignItems="center"
            justifyContent="space-between">
            <HStack space={2} alignItems="center" pl={4}>
                <Center>
                    <Pressable>
                        <CryPtoCurrency />
                    </Pressable>
                    
                </Center>
                <Center >
                    <Text allowFontScaling={false} style={styles.travel}>换气量</Text>
                </Center>
                
            </HStack>
            <Center pr={4}>
            <Menu
                w="240"
                borderRadius={16}
                mt={2}
                mr={'-18px'}
                placement="bottom right"
                bg={'rgb(243,243,245)'}
                trigger={triggerProps => getModeIcon(triggerProps)}>
              {modelInfoStr &&  modelInfoStr['hrv_air'] && Object.keys(modelInfoStr['hrv_air']).map(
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
                                  setHrvAir(modelInfoStr &&  modelInfoStr['hrv_air'][item])
                                }}>
                               <HStack justifyContent="space-between" w="100%">
                                  {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                  <HStack space={2} alignItems="center">
                                    {getHQL(item)}
                                    <Text  style={{color:'#000'}}  allowFontScaling={false}>{item}</Text>
                                  </HStack>

                                  {/* 右侧内容：选中状态图标 */}
                                  {hrvAir?.toString() === (modelInfoStr &&  modelInfoStr['hrv_air'][item]) ? <ThermostatIcon /> : null}
                                </HStack>
                              </Menu.Item>
                            </>
                          )
                        );
                      },
                    )
                  }
                    </Menu>
            </Center>
        </HStack>
        
      </Center>
     
      
      <Center h="60px" style={styles.centerStyle}  bg={'#FFFFFF'} rounded="16"  ml={4} mr={4}>
        <HStack
            w="100%"
            alignItems="center"
            justifyContent="space-between">
            <HStack space={2} alignItems="center" pl={4}>
                <Center>
                    <Pressable>
                        <Ventilation />
                    </Pressable>
                    
                </Center>
                <Center >
                    <Text allowFontScaling={false} style={styles.travel}>运行状态</Text>
                </Center>
                
            </HStack>
            <Center pr={4}>
              <Menu
                w="240"
                borderRadius={16}
                mt={2}
                mr={'-18px'}
                placement="bottom right"
                bg={'rgb(243,243,245)'}
                trigger={triggerProps => getModeStatusIcon(triggerProps)}>
             {modelInfoStr &&  modelInfoStr['hrv_state'] && Object.keys(modelInfoStr['hrv_state']).map(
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
                                  toggleSelection(item);
                                }}>
                               <HStack justifyContent="space-between" w="100%">
                                  {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                  <HStack space={2} alignItems="center">
                                    {getHQLS(item)}
                                    <Text style={{color:'#000'}}  allowFontScaling={false}>{item}</Text>
                                  </HStack>

                                  {/* 右侧内容：选中状态图标 */}
                                  {selectedBinary[index] === '1' ? <ThermostatIcon /> : null}
                                </HStack>
                              </Menu.Item>
                            </>
                          )
                        );
                      },
                    )
                  }
                    </Menu>
            </Center>
        </HStack>
        
      </Center>
    
      
      <Center mb={10}>
                  <Button
                    bg={'rgba(229, 31, 28, 1)'}
                    _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                    style={{width: Dimensions.get('window').width - 40, height: 50}}
                    rounded={'full'}
                    onPress={()=>closeSheet(hrvAir,hrvExchage,selectedBinary)}>
                    <Center>
                      <Text allowFontScaling={false} style={styles.ModalSaveText}>确定</Text>
                    </Center>
                  </Button>
                </Center>
    </VStack>
  );
};
const styles = StyleSheet.create({
  centerStyle:{
    shadowColor: '#6B7583',  // 阴影颜色
    shadowOffset: { width: 0, height: 4 },  // 阴影的偏移量
    shadowOpacity: 0.3,  // 阴影透明度
    shadowRadius: 4.65,  // 阴影模糊半径
    elevation: 8,  // Android 的阴影高度
  },
  ModalSaveText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  SheetTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '500',
  },
    absolute: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
      },

    switchStyle: {
        transform: [{scaleX: 0.8}, {scaleY: 0.8}],
        width: 60,
    },
    travel: {
        fontSize: 16,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#000',
    },

    text: {
        position: 'absolute',
        bottom:110,
     
        color: '#000', // 根据需要设置文字颜色
        fontSize: 16, // 根据需要设置文字大小
        textAlign:'center',
        fontFamily: 'PingFang SC',
        fontWeight:'bold'
    }, 
    ModeSheetSubText: {
      marginRight: 8,
      fontSize: 16,
      color: 'rgba(107, 117, 131, 1)',
      lineHeight: 48,
      marginTop: Platform.OS === 'android' ? -2 : 0,
    },
  
    
})
export default FreshAirFanSences;
