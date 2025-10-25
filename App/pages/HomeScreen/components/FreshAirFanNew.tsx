
import React, {useCallback,  useEffect, useRef, useState} from 'react';

import { Image, Platform, Pressable, StyleSheet, Text, View, } from 'react-native';
import {useDispatch, useSelector} from 'react-redux';

import {  Center, HStack,      VStack, Menu, Divider,  } from 'native-base';

import FreshAirFanOn from '../icon/FreshAirFanOn.png';
import FreshAirFanOff from '../icon/FreshAirFanOff.png';
import Power from '../icon/Power.svg';
import ThermostatIcon from '../icon/ThermostatIcon.svg';
import CoinsSwap from '../icon/coins-swap-02.svg';
import CryPtoCurrency from '../icon/cryptocurrency-02.svg';
import Ventilation from '../icon/ventilation.svg';
import {Switch} from '@ant-design/react-native';

import TimerUpDown from '../../HomeScreen/Timer/TimerUpDown.svg';
import {controlShadow} from '../../../services/Home/Home';
import * as _ from 'lodash';
import {convertTemperature} from '../../../utils/util';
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
import { PanGestureHandler, State } from 'react-native-gesture-handler';
import EcoModel from '../icon/ecoModel.svg';
import EcoModelOn from '../icon/cryptocurrency-03.svg';

const FreshAirFanNew = ({routes,setSorting,roomDetail,index}) => {
  const dispatch = useDispatch();

  const {homeScreenList,tabIndex } = useSelector(
    state => state.Control,
  );
  const {userPreferences, currentHouseId, houseUserList, userInfo,switchTravel} =
    useSelector(state => state.Mine);

  const [isAdmin, setIsAdmin] = useState(false);
  const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';

  useEffect(() => {
    setIsAdmin(false);
    houseUserList.forEach(item => {
      if (item.userId === userInfo.userId && item.isAdmin) {
        setIsAdmin(true);
      }
    });
  }, [houseUserList, userInfo]);


  const [powerOn,setPowerOn] = useState(true);




  const {modelInfoStr} = roomDetail;

  const [hrvExchage,setHrvExchage] = useState('自动换气');  // 换气类型

  const [hrvAir,setHrvAir] = useState('强');  // 换气量
  const [selectedBinary, setSelectedBinary] = useState('0000'); // 保存二进制字符串
  const [hrvState,setHrvState] = useState('24小时运行');  // 运行状态
  const hrvStateList = modelInfoStr && JSON.parse(modelInfoStr)['hrv_state'] || {};
  const [Lock,setLock] = useState(false);
  const [switchAuto,setSwitchAuto] = useState(false);
  const [switchEco,setSwitchEco] = useState(false);
  const WindTimeOut = useRef(null);
   // 锁定函数
   const handleLockWind = useCallback(() => {
    setLock(true);
 
    // 清除之前的定时器
    if (WindTimeOut.current) {
      clearTimeout(WindTimeOut.current);
    }
 
    // 启动新的5秒定时器
    WindTimeOut.current = setTimeout(() => {
  
      setLock(false); // 强制解锁
     
      
    }, 10000);
 
    
  }, []);
  useEffect(()=>{
    if(roomDetail?.iduStatus && !Lock){
      setHrvAir(roomDetail?.iduStatus?.hrv_air);
      setSelectedBinary(roomDetail?.iduStatus?.hrv_state || '0000');
      setHrvExchage(roomDetail?.iduStatus?.hrv_exchage);
      setPowerOn(roomDetail?.iduStatus?.I_onoff === '1')
    }
   
  },[roomDetail,tempUnit,roomDetail?.iduStatus,Lock])

  // 控制地暖设备的开关
  const operationPower = ()=>{
    if(roomDetail?.iduState !== '0'){
      setPowerOn(!powerOn)
      homeScreenList.forEach(item => {
        if (item.roomId === roomDetail?.roomId ) {
          roomDetail.iduStatus = roomDetail.iduStatus || {}
          roomDetail.iduStatus.I_onoff  = roomDetail.iduStatus.I_onoff || '0'
          roomDetail.iduStatus.I_onoff  = (!powerOn? "1":"0")
         
        }
      });
      dispatch({
        type: 'Control/updateState',
        payload: {homeScreenList},
      });
        const params = {
          gatewaySn: roomDetail.snCode.toString(),
          deviceSn: roomDetail.iduNames.join(','),
          onOff: powerOn?0:1
        };
        controlShadow(params).then(res => {
         
          handleLockWind();
        });
    }
    
  } 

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

  const getModeTypeIcon = props => {
    let mode = 'Auto';
  
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          
          <Center ml={1}>
            <Text allowFontScaling={false} style={styles.ModeSheetSubText}>{findKeyByValue(modelInfoStr &&  JSON.parse(modelInfoStr)['hrv_exchage'] || {},hrvExchage)}</Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };
  const findKeyByValue = (hrvExchage,value) => {
    const entry = Object.entries(hrvExchage).find(([key, val]) => val === value);
    return entry ? entry[0] : null; // 返回对应的 key，找不到返回 null
  };
  const getModeIcon = props => {
    let mode = 'Auto';
  
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          <Center ml={1}>
            <Text allowFontScaling={false} style={styles.ModeSheetSubText}>{findKeyByValue(modelInfoStr &&  JSON.parse(modelInfoStr)['hrv_air'] || {},hrvAir)}</Text>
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
            <Text  style={styles.ModeSheetSubText}>{getSelectedKeys()}</Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };

  const changeTemp = useCallback(
    _.debounce(async (value, mode) => {
      try {
        let params = {
          gatewaySn: roomDetail.snCode.toString(),
          deviceSn: roomDetail.iduNames.join(','),
        
        };
        params[mode] = (mode === 'hrv_state'?value: parseFloat(value));
        homeScreenList.forEach(item => {
          if (item.roomId === roomDetail?.roomId ) {
           
            roomDetail.iduStatus = roomDetail.iduStatus || {}
            roomDetail.iduStatus[mode] = value
          }
        });
       
        dispatch({
          type: 'Control/updateState',
          payload: {homeScreenList},
        });
        controlShadow(params).then(res => {
       
          handleLockWind();
        });
     
      } catch (error) {
      
      }
    }, 300), 
    [] 
  );
 const handleSwipe = (event, selectedIndex, routes, dispatch) => {
  const { translationX, state } = event.nativeEvent;
  if (state === State.END) { // 手势结束
    if (translationX < -50 && selectedIndex < routes.length - 1) {
      console.log('向左滑，下一页');
      dispatch({
        type: 'Control/updateState',
        payload: { tabIndex: selectedIndex + 1 },
      });
    } else if (translationX > 50 && selectedIndex > 0) {
      console.log('向右滑，上一页');
      dispatch({
        type: 'Control/updateState',
        payload: { tabIndex: selectedIndex - 1 },
      });
    }
  }
};
  return (

           <VStack space={4} alignItems="center">
      
      <Center w="100%" h="340px"  rounded="md"  mb={2}>
        <VStack space={2} alignItems="center"> 
            <Center >
                <Image  resizeMode="cover" source={(powerOn && roomDetail?.iduState !== '0')?FreshAirFanOn:FreshAirFanOff} />
            </Center>
            <Center >
              <Pressable onPress={()=>{operationPower()}}>
                <Power color={(powerOn && roomDetail?.iduState !== '0') ? 'rgba(229, 31, 28, 1)' : 'rgba(208, 213, 219, 1)'}/>
              </Pressable>
            </Center>
        </VStack>
      </Center>
      <Center h="50px" bg={'#FFFFFF'} rounded="16" flex={1} mb={-1}  ml={2} mr={2}>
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
              {modelInfoStr &&  JSON.parse(modelInfoStr)['hrv_exchage'] && Object.keys(JSON.parse(modelInfoStr)['hrv_exchage'])?.map(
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
                                  setHrvExchage(JSON.parse(modelInfoStr)['hrv_exchage'][item])
                                  changeTemp(JSON.parse(modelInfoStr)['hrv_exchage'][item],'hrv_exchage')
                                  
                                }}>
                                
                                <HStack justifyContent="space-between" w="100%">
                                  {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                  <HStack space={2} alignItems="center">
                                  {getHQ(item)}
                                    <Text style={{color:'#000'}} allowFontScaling={false}>{item}</Text>
                                  </HStack>

                                  {/* 右侧内容：选中状态图标 */}
                                  {hrvExchage === (modelInfoStr &&  JSON.parse(modelInfoStr)['hrv_exchage'][item]) ? <ThermostatIcon /> : null}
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
      <Center h="50px" bg={'#FFFFFF'} rounded="16" flex={1}  mb={-1}  ml={2} mr={2}>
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
              {modelInfoStr &&  JSON.parse(modelInfoStr)['hrv_air'] && Object.keys(JSON.parse(modelInfoStr)['hrv_air']).map(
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
                                  setHrvAir(modelInfoStr &&  JSON.parse(modelInfoStr)['hrv_air'][item])
                                  changeTemp(modelInfoStr &&  JSON.parse(modelInfoStr)['hrv_air'][item],'hrv_air')
                                }}>
                                  
                              
                                  <HStack justifyContent="space-between" w="100%">
                                  {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                  <HStack space={2} alignItems="center">
                                    {getHQL(item)}
                                    <Text style={{color:'#000'}} allowFontScaling={false}>{item}</Text>
                                  </HStack>

                                  {/* 右侧内容：选中状态图标 */}
                                  {hrvAir === (modelInfoStr &&  JSON.parse(modelInfoStr)['hrv_air'][item]) ? <ThermostatIcon /> : null}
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
      <Center h="50px" bg={'#FFFFFF'} rounded="16" flex={1} mb={-1}  ml={2} mr={2} >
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
             {Object.keys(hrvStateList)?.map(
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
                                 
                                }}
                              >
                                <HStack justifyContent="space-between" w="100%">
                                  {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                  <HStack space={2} alignItems="center">
                                    {getHQLS(item)}
                                    <Text style={{color:'#000'}} allowFontScaling={false}>{item}</Text>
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
    <Center h="50px" bg={'#FFFFFF'} rounded="16" flex={1}  mb={-1}  ml={2} mr={2}>
        <HStack
            w="100%"
            alignItems="center"
            justifyContent="space-between">
            <HStack space={2} alignItems="center" pl={4}>
                <Center>
                    <Pressable>
                        <EcoModel />
                    </Pressable>
                    
                </Center>
                <Center >
                    <Text allowFontScaling={false} style={styles.travel}>节能模式</Text>
                </Center>
                
            </HStack>
            <Center pr={4}>
             <Switch
                    style={styles.switchStyle}
                    color="rgba(229, 31, 28, 1)"
                    checked={switchEco}
                    onChange={c => {
                        setSwitchEco(c)
                    }}
                />
            </Center>
        </HStack>
        
      </Center>
      <Center h="50px" bg={'#FFFFFF'} rounded="16" flex={1}  ml={2} mr={2} >
        <HStack
            w="100%"
            alignItems="center"
            justifyContent="space-between">
            <HStack space={2} alignItems="center" pl={4}>
                <Center>
                    <Pressable>
                        <EcoModelOn />
                    </Pressable>
                    
                </Center>
                <Center >
                    <Text allowFontScaling={false} style={styles.travel}>自动加湿</Text>
                </Center>
                
            </HStack>
            <Center pr={4}>
              <Switch
                    style={styles.switchStyle}
                    color="rgba(229, 31, 28, 1)"
                    checked={switchAuto}
                    onChange={c => {
                        setSwitchAuto(c)
                    }}
                />
            </Center>
        </HStack>
        
      </Center>
    </VStack>
//       </View>
//  </PanGestureHandler>
  );
};
const styles = StyleSheet.create({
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
        fontSize: 14,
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
export default FreshAirFanNew;
