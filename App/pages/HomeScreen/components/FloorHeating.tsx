
import React, {useCallback, useDebugValue, useEffect, useRef, useState} from 'react';

import {Dimensions, Image, Pressable, StyleSheet, Text, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {BlurView} from '@react-native-community/blur';
import { Box, Center, Flex, HStack,  Modal,  Popover,  VStack,Button,  } from 'native-base';
import SolidFloor from '../icon/Solid_floor.svg';
import FloorOpen from '../icon/FloorOpen.png';
import Plus from '../icon/Plus.svg';
import Minus from '../icon/Minus.svg';
import Tippy from '../icon/Tippy.svg';
import Power from '../icon/Power.svg';
import Info from '../Timer/Info.svg';
import FillTravel from '../icon/fillTravel.svg';
import FloorDown from '../icon/FloorDown.png';
import {Switch} from '@ant-design/react-native';
import IconNotication from '../../../static/svg/IconNotication.svg';
import {Slider} from '@miblanchard/react-native-slider';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {controlShadow, controlShadow2, getHomeScreenList} from '../../../services/Home/Home';
import * as _ from 'lodash';
import {convertTemperature} from '../../../utils/util';
import { PanGestureHandler, State } from 'react-native-gesture-handler';

const {width} = Dimensions.get('window');

const parentWidth = width - 8;
const childrenWidth = width / 2 - 24;
const childrenHeight = 144;

const FloorHeating = ({routes,setSorting,roomDetail,index}) => {
  const dispatch = useDispatch();

  const {homeScreenList, homeScreenLoading,tabIndex} = useSelector(
    state => state.Control,
  );
  const {userPreferences, currentHouseId, houseUserList, userInfo,switchTravel,travelMore} =
    useSelector(state => state.Mine);

  const [isAdmin, setIsAdmin] = useState(false);
  const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';
  const tempStep = userPreferences?.temperatureUnitScale === '1.0' ? 1 : 0.5;
  
  useEffect(() => {
    setIsAdmin(false);
    houseUserList.forEach(item => {
      if (item.userId === userInfo.userId && item.isAdmin) {
        setIsAdmin(true);
      }
    });
  }, [houseUserList, userInfo]);

  const [tempValue,setTempValue] = useState(40);
  const [powerOn,setPowerOn] = useState(true);
  const [modelVisible,setModelVisible] = useState(false);
  // const [switchTravel,setSwitchTravel] = useState(false);
  
  const [tempMax,setTempMax] = useState(50);
  const [tempMin,setTempMin] = useState(25);
  const [clickCount, setClickCount] = useState(0);
  const [controlVisible,setControlVisible] = useState(false);

 
  const getTipTrigger = triggerProps => {
    return (
      <Pressable {...triggerProps}>
        <Info />
      </Pressable>
    );
  };

  useEffect(()=>{

    if(tabIndex === index){
      if(tempUnit === 'F')  {
        if(tempValue >= 113){
          setModelVisible(true);
      }
      }else{
        if(tempValue >= 45){
          setModelVisible(true);
      }
      }
    }
    
  
  },[tempValue,tabIndex])
  
  useEffect(()=>{

      
    
      if(roomDetail?.modelInfoStr){    
        if(tempUnit === 'F'){
          setTempMax(convertTemperature(JSON.parse(roomDetail?.modelInfoStr)?.temperatureModel?.max_value,'f',userPreferences?.temperatureUnitScale));
          setTempMin(convertTemperature(JSON.parse(roomDetail?.modelInfoStr)?.temperatureModel?.min_value,'f',userPreferences?.temperatureUnitScale));
        } else{
          setTempMax(JSON.parse(roomDetail?.modelInfoStr)?.temperatureModel?.max_value);
          setTempMin(JSON.parse(roomDetail?.modelInfoStr)?.temperatureModel?.min_value);
        } 
         
      }
      if(roomDetail?.iduStatus){
        if(tempUnit === 'F'){
         
          setTempValue(convertTemperature(parseFloat(roomDetail?.iduStatus?.T_set),'f',userPreferences?.temperatureUnitScale));
        }else{
          setTempValue(parseFloat(roomDetail?.iduStatus?.T_set));
        }
          
          setPowerOn(roomDetail?.iduStatus?.I_onoff === "1")
      }
      if(roomDetail?.extendInfoStr){
       
        dispatch({
          type:'Mine/updateState',
          payload:{
            switchTravel:JSON.parse(roomDetail?.extendInfoStr)?.fhm_travel === 1?true:false
          }
        })
       
      }
   
 
   
  },[roomDetail,tempUnit,roomDetail.iduStatus])



  // 控制地暖设备的开关
  const operationPower = ()=>{
    setPowerOn(!powerOn)
    homeScreenList.forEach(item => {
      if (item.roomId === roomDetail?.roomId ) {
        roomDetail.iduStatus = roomDetail.iduStatus || {}
        roomDetail.iduStatus.I_onoff  = roomDetail.iduStatus.I_onoff || '0'
        roomDetail.iduStatus.I_onoff  = (!powerOn? "1":"0")
        item.powerOn = !item.powerOn;
      }
    });
    dispatch({
      type: 'Control/updateState',
      payload: {homeScreenList},
    });
    if(powerOn){

        const params = {
            gatewaySn: roomDetail.snCode.toString(),
            deviceSn: roomDetail.iduNames.join(','),
            onOff: 0
          };
          controlShadow(params);
    }else{
        
        const params = {
            gatewaySn: roomDetail.snCode.toString(),
            deviceSn: roomDetail.iduNames.join(','),
            onOff: 1,
            temperature:tempUnit === 'F'? convertTemperature(tempValue,'c',userPreferences?.temperatureUnitScale) :tempValue
          };
          controlShadow(params);
    }
  }

  const changeTemp = useCallback(
    _.debounce(async (value, mode) => {
      try {
        const params = {
          gatewaySn: roomDetail.snCode.toString(),
          deviceSn: roomDetail.iduNames.join(','),
          temperature:tempUnit === 'F'? convertTemperature(value,'c',userPreferences?.temperatureUnitScale) :value
        };
        homeScreenList.forEach(item => {
          if (item.roomId === roomDetail?.roomId ) {
           
            roomDetail.iduStatus = roomDetail.iduStatus || {}
            roomDetail.iduStatus.T_set = roomDetail.iduStatus.T_set || 25
            roomDetail.iduStatus.T_set = tempUnit === 'F'? convertTemperature(value,'c',userPreferences?.temperatureUnitScale) :value
           
          }
        });
       
        dispatch({
          type: 'Control/updateState',
          payload: {homeScreenList},
        });
        if(powerOn){
            controlShadow(params);
        }
      
      
        setControlVisible(false);
      
      } catch (error) {
        console.error('接口调用失败:', error);
      }
    }, 300), 
    [] 
  );

  useEffect(()=>{
    if(controlVisible){
      changeTemp(tempValue)
    }
  
  },[tempValue,controlVisible])

  const setNowTemp = (value)=>{
  
    setControlVisible(true);
    if(value>=tempMax){
        setTempValue(tempMax)
    }else if(value<=tempMin){
        setTempValue(tempMin)
    }else{
        setTempValue(value[0] || value)
    }
  }

  // 旅行模式的开关
  const lvXingPower = (value)=>{
    // setControlVisible(true);
  
    
    dispatch({
      type:'Mine/updateState',
      payload:{
        switchTravel:value
      }
    })
    homeScreenList.forEach(item => {
      if (item.roomId === roomDetail?.roomId ) {
       
        item.extendInfoStr = JSON.stringify({fhm_travel:value?1:0})
        if(value){
          roomDetail.iduStatus = roomDetail.iduStatus || {}
          roomDetail.iduStatus.T_set = roomDetail.iduStatus.T_set || 25
          roomDetail.iduStatus.T_set = tempUnit === 'F'? convertTemperature(25,'c',userPreferences?.temperatureUnitScale) :25
        }
        
       
      }
    });
    dispatch({
      type: 'Control/updateState',
      payload: {homeScreenList},
    });
  
    if(value){
        const params = {
            gatewaySn: roomDetail.snCode.toString(),
            deviceSn: roomDetail.iduNames.join(','),
            onOff: 1,
            temperature:25,
            fhm_travel:1,
           
          };
          controlShadow2(params)
    }else{
      
      getHomeScreenList(currentHouseId).then(res=>{
        let List = res.data.appRoomIduList_v4;
     
        let temp = ''
        List?.forEach(item => {
          if (item.roomId === roomDetail?.roomId ) {
           
            temp = item.extendInfoStr
          }
        });
       console.log('lvXingPower',value);
        
        const params = {
          gatewaySn: roomDetail.snCode.toString(),
          deviceSn: roomDetail.iduNames.join(','),
          onOff: JSON.parse(temp)?.memory?.onOff || 0,
          temperature:JSON.parse(temp)?.memory?.temperature || (tempUnit === 'F'? convertTemperature(tempValue,'c',userPreferences?.temperatureUnitScale) :tempValue),
          fhm_travel:0
        };
        controlShadow(params)
     
      })
        
       
    }
  }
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
    // <PanGestureHandler
    //   onHandlerStateChange={(e) => handleSwipe(e, tabIndex, routes, dispatch)}
    //   // 关键：不要阻止子组件（Slider）的手势
    //   activeOffsetX={[-20, 20]} 
    // >
    //   <View style={{ flex: 1 }}>
         <VStack space={4} alignItems="center">
      <Center w="100%" h="8"  rounded="16"  mt={2} >
        <View style={styles.toast}>
            <View style={[powerOn?styles.alertSuccess:styles.alertDown,styles.alertFlexBox]}> 
                <SolidFloor color={powerOn?"#E51F1C":"#97A3B4"}/>
                <View style={styles.wrapper9}>
                    <Text allowFontScaling={false} style={powerOn?styles.alertTitleSuccess:styles.alertTitleDown}>
                        {`建议设定温度范围为${tempUnit === 'C'?35:95}-${tempUnit === 'C'?45:113}°${tempUnit}`}
                    </Text>
                </View>
                {/* <Pressable onPress={() => {}}>
                    <MaterialCommunityIcons name={'close'} color={'#000'} size={24} />
                </Pressable> */}
            </View>
        </View>
      </Center>
      <Center w="100%" h="400px"  rounded="md"  mt={2} mb={4}>
        <VStack space={2} alignItems="center"> 
            <Center >
                <Image  resizeMode="cover" source={powerOn?FloorOpen:FloorDown} />
                
                <Text allowFontScaling={false} style={styles.text}>供水温度</Text>
                <Text allowFontScaling={false} style={tempUnit === 'C'?styles.textTemp:styles.textTempF}>{`${tempValue}°${tempUnit}`}</Text>
              
               
            </Center>
          
            <Center ml={4} mr={4} mt={-12}>
                <HStack my={'20px'}>
                    <Pressable
                      onPress={() => {
                        const result = parseFloat(tempValue) - tempStep;
                        setNowTemp(result)
                        setClickCount(prevCount => prevCount + 1);
                      }}>
                        <Minus style={styles.avatarImage} color={ '#141923'} />
                    </Pressable>
                        <Box flex={1} px={2} >
                            <Slider
                                value={tempValue}
                                onValueChange={value => {setNowTemp(value)}}
                                minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
                                maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                                thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                                thumbStyle={{
                                    borderColor:'rgba(229, 31, 28, 1)',
                                    borderStyle: 'solid',
                                    borderWidth: 1,
                                }}
                                trackStyle={{height: 8, borderRadius: 360}}
                                step={1}
                                maximumValue={tempMax}
                                minimumValue={tempMin}
                                //  onSlidingStart={() => {dispatch({
                                //     type: 'Control/updateState',
                                //     payload: {pagerScrollEnabled: false},
                                //   })}}
                                //   onSlidingComplete={() => {dispatch({
                                //     type: 'Control/updateState',
                                //     payload: {pagerScrollEnabled: true},
                                //   })}}
                                thumbTouchSize={{width: 40, height: 40}} 
                                renderAboveThumbComponent={(index, value) => {
                                return (
                                    <Box
                                    style={{
                                        transform: [
                                        {translateX: value === 0 ? -20.8 : -17.8},
                                        {translateY: 8},
                                        ],
                                    }}>
                                   
                                    </Box>
                                );
                                }}
                            />
                            
                        </Box>
                    <Pressable
                        onPress={() => {
                        const result = parseFloat(tempValue) + tempStep;
                        setNowTemp(result)
                      }}>
                      <Plus style={styles.avatarImage} color={ '#141923'} />
                    </Pressable>
                </HStack>
            </Center>
            <Center mt={4}>
              <Pressable onPress={()=>{operationPower()}}>
                <Power color={(powerOn) ? 'rgba(229, 31, 28, 1)' : 'rgba(208, 213, 219, 1)'}/>
              </Pressable>
            </Center>
        </VStack>
      </Center>
      <Center h="16" bg={'#FFFFFF'} rounded="16" flex={1} mt={12} ml={2} mr={2}>
        <HStack
            w="100%"
            alignItems="center"
            justifyContent="space-between">
            <HStack space={2} alignItems="center" pl={4}>
                <Center>
                    <Pressable>
                        <FillTravel />
                    </Pressable>
                    
                </Center>
                <Center >
                    <Text allowFontScaling={false} style={styles.travel}>旅行模式</Text>
                </Center>
                <Center>
                    <Popover
                        placement="top"
                    
                        trigger={triggerProps =>
                            getTipTrigger(triggerProps)
                        }>
                        <Popover.Content
                            maxW={'380px'}
                            borderRadius={12}
                            marginLeft={5}
                    
                            borderColor={'rgba(86, 85, 90, 1)'}>
                        <Popover.Arrow
                            bg={'rgba(86, 85, 90, 1)'}
                            borderColor={'rgba(86, 85, 90, 1)'}
                        />
                        <Popover.Body
                            py={2}
                            bg={'rgba(86, 85, 90, 1)'}
                            _text={{color: '#fff'}}>
                                <Center>
                                    <Text allowFontScaling={false} style={styles.finallyText}>当您需要外出旅行时，设置旅行模式后，</Text>
                                    <Text allowFontScaling={false} style={styles.finallyText}>地暖模块的供水温度会设置成最低以最经济的模式进行运行。</Text>
                                </Center>
                                
                        </Popover.Body>
                        </Popover.Content>
                    </Popover>
                </Center>
            </HStack>
            <Center pr={4}>
                <Switch
                    style={styles.switchStyle}
                    color="rgba(229, 31, 28, 1)"
                    checked={switchTravel}
                    onChange={c => {
                        lvXingPower(c)
                    }}
                />
            </Center>
        </HStack>
      </Center>
      {modelVisible && (
          <BlurView
            style={styles.absolute}
            blurType="light"
            blurAmount={5}
            reducedTransparencyFallbackColor="white"
          />
        )}
      <Modal isOpen={modelVisible} size="lg" _backdrop={{bg: '#000'}}>
        <Modal.Content maxWidth="300" borderRadius={20}>
            <Modal.Body>
            <Flex direction="column" mt={5} px={2}>
                <Center>
                <IconNotication />
                </Center>
                <Center flex={1} mt={2}>
                <Text allowFontScaling={false} style={styles.ModalTitle}>温馨提示</Text>
                </Center>
                <Center flex={2} mt={1}>
                <Text allowFontScaling={false} style={styles.ModalTitleSmall}>{`温度设定过高时，会显著增加设备的耗电量，建议您将温度设定在${tempUnit === 'C'?45:113}°以下`}</Text>
                </Center>
                <Box flex={0.5} />
                <Button
                    style={{width: '100%', height: 46}}
                    mt={4}
                    bg={'rgba(227, 232, 239, 1)'}
                    _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                    rounded={'full'}
                    onPress={()=>setModelVisible(false)}
                >
                    <Center>
                        <Text allowFontScaling={false} style={styles.ModalTitleSmall}>确定</Text>
                    </Center>
                    </Button>
            </Flex>
            </Modal.Body>
        </Modal.Content>
      </Modal>
    </VStack>
    //   </View>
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
    toast: {
        flexDirection: 'row',
        alignItems: 'center',
        width: 'auto',
        left: 0,
        position: 'absolute',
    },
    alertSuccess: {
        backgroundColor: 'rgba(255, 240, 241, 0.35)',
        flex: 1,
        width: '100%',
        alignItems: 'center',
        padding: 12,
    },
    alertDown: {
        backgroundColor: 'rgba(151, 163, 180, 0.15)',
        flex: 1,
        width: '100%',
        alignItems: 'center',
        padding: 12,
    },
    alertFlexBox: {
        flexDirection: 'row',
        flex: 1,
    },
    alertTitleSuccess: {
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#C21113',
        textAlign: 'left',
    },
    alertTitleDown: {
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#97A3B4',
        textAlign: 'left',
    },
    wrapper9: {
        paddingHorizontal: 12,
        paddingVertical: 0,
        flexDirection: 'row',
        flex: 1,
    },
    avatarImage: {
        width: 18,
        height: 18,
    },
    AboveTextContainer: {
        borderRadius: 4,
        backgroundColor: 'rgba(229, 31, 28, 1)',
        flex: 1,
        width: '100%',
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    AboveText: {
        fontSize: 12,
        lineHeight: 16,
        fontWeight: '500',
        fontFamily: 'PingFang SC',
        color: '#fff',
        textAlign: 'center',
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
    finallyText:{
        fontSize: 12,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#fff',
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
    textTemp: {
        position: 'absolute',
        bottom:140,
        color: '#000', // 根据需要设置文字颜色
        fontSize: 40, // 根据需要设置文字大小
         fontWeight:'bold',
        fontFamily: 'PingFang SC',
    },
    textTempF: {
      position: 'absolute',
      bottom:140,
      color: '#000', // 根据需要设置文字颜色
      fontSize: 36, // 根据需要设置文字大小
       fontWeight:'bold',
      fontFamily: 'PingFang SC',
  },
    ModalTitle:{
        fontSize: 16,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#000',
    },
    ModalTitleSmall:{
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#000',
        alignContent:'center',
        textAlign:'center'
    },   
})
export default FloorHeating;
