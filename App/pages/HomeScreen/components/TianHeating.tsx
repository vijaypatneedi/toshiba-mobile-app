import React, {useCallback, useDebugValue, useEffect, useRef, useState} from 'react';

import {Dimensions, Image, Pressable, StyleSheet, Text, View} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {BlurView} from '@react-native-community/blur';
import { Box, Center, Flex, HStack,  Modal,  Popover,  VStack,Button, Spacer,Menu  } from 'native-base';
import Temperature from '../../Scenes/Icon/Temperature.svg';
import FloorOpen from '../icon/FloorOpen.png';
import Frame100 from '../icon/Frame1000006625.svg';
import Plus from '../icon/Plus.svg';
import Minus from '../icon/Minus.svg';
import Info from '../Timer/Info.svg';
import Thermometer from '../icon/thermometer-warm.svg';
import FloorDown from '../icon/FloorDown.png';
import HomeLine from '../icon/home-line.svg';
import Microphone from '../icon/microphone-off-02.svg';
import Settings from '../icon/settings-04.svg';
import {Slider} from '@miblanchard/react-native-slider';
import {controlShadow, controlShadow2, getHomeScreenList, oduStateQuery} from '../../../services/Home/Home';
import * as _ from 'lodash';
import {Switch} from '@ant-design/react-native';
import {convertTemperature, settingConvert,getOduMode} from '../../../utils/util';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import AlertCircle from '../../../static/svg/alert-circle.svg';
import HootIcon from '../icon/hoot.svg';
import { PanGestureHandler, State } from 'react-native-gesture-handler';

const {width} = Dimensions.get('window');

const parentWidth = width - 8;
const childrenWidth = width / 2 - 24;
const childrenHeight = 144;

const TianHeating = ({routes,setSorting,roomDetail,index}) => {
  const dispatch = useDispatch();

  const {homeScreenList, homeScreenLoading,tabIndex} = useSelector(
    state => state.Control,
  );
  const {userPreferences, currentHouseId, houseUserList, userInfo,switchTravel} =
    useSelector(state => state.Mine);
  const navigation = useNavigation();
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

  const [tempValue,setTempValue] = useState(30);
  const [powerOn,setPowerOn] = useState(true);

  const [tempMax,setTempMax] = useState(50);
  const [tempMin,setTempMin] = useState(25);
  const [clickCount, setClickCount] = useState(0);
  const [controlVisible,setControlVisible] = useState(false);
 
 

 
  const [offHome,setOffHome] = useState(false);   //离家模式
  const [offHomeModal,setOffHomeModal] = useState(false);
  const [offModalType,setOffModalType] = useState(0);

  const [ambientTemp,setAmbientTemp] = useState(15);
  const [TwOutTemp,setTwOutTemp] = useState(25);
  const [currentMode, setCurrentMode] = useState<"关机" | "制冷" | "制热" | "制热水" | "制冷+制热水" | "制热+制热水" >("关机");
  const [muteMode,setMuteMode] = useState(false);
  const [currentTem,setCurrentTem] = useState();
  const [prevTemp,setPrevTemp] = useState(tempValue);
  const [initialTemp, setInitialTemp] = useState(30);
  const [isTempChange,setIsTempChange] = useState(false);
  const [elecIcon,setElecIcon] = useState(false);   // 控制电加热图标的展示
  const [showError,setShowError] = useState(false);
  const [openStepModal,setOpenStepModal] = useState(false);
  const [heatingMode, setHeatingMode] = useState(); // 新增状态来保存电加热模式的选择

  useEffect(()=>{
        if( !isTempChange){
      // console.log("地暖更新了",roomDetail);
    
      if(roomDetail?.modelInfoStr){    
        if(tempUnit === 'F'){
          setTempMax(parseInt(convertTemperature(JSON.parse(roomDetail?.modelInfoStr)?.O_Ts?.max_value,'f',userPreferences?.temperatureUnitScale)));
          setTempMin(parseInt(convertTemperature(JSON.parse(roomDetail?.modelInfoStr)?.O_Ts?.min_value,'f',userPreferences?.temperatureUnitScale)));
        } else{
          setTempMax(parseInt(JSON.parse(roomDetail?.modelInfoStr)?.O_Ts?.max_value));
          setTempMin(parseInt(JSON.parse(roomDetail?.modelInfoStr)?.O_Ts?.min_value));
        } 
         
      }
      if(roomDetail?.iduStatus){
        if(tempUnit === 'F'){
          setAmbientTemp(convertTemperature(parseFloat(roomDetail?.iduStatus?.T4),'f',userPreferences?.temperatureUnitScale))
          setTempValue(convertTemperature(parseFloat(roomDetail?.iduStatus?.O_Ts ?? tempMin),'f',userPreferences?.temperatureUnitScale));
          setInitialTemp(convertTemperature(parseFloat(roomDetail?.iduStatus?.O_Ts ?? tempMin),'f',userPreferences?.temperatureUnitScale));
          setTwOutTemp(convertTemperature(parseFloat(roomDetail?.iduStatus?.T_wOut),'f',userPreferences?.temperatureUnitScale))
        }else{
          setTempValue(parseFloat(roomDetail?.iduStatus?.O_Ts ?? tempMin));
          setInitialTemp(parseFloat(roomDetail?.iduStatus?.O_Ts ?? tempMin));
          setAmbientTemp(parseFloat(roomDetail?.iduStatus?.T4))
          setTwOutTemp(parseFloat(roomDetail?.iduStatus?.T_wOut))
        }
          setCurrentMode(getOduMode(roomDetail?.iduStatus?.O_mode) || 'Auto');
          
          setPowerOn(roomDetail?.iduStatus?.I_onoff === "1")
          setMuteMode(roomDetail?.iduStatus?.O_mute === '1')
        
          setElecIcon(JSON.parse(roomDetail?.iduStatus?.extraInfo)?.O_Out1__O_ElecRun === 1)
          setShowError(roomDetail?.iduStatus?.pro_code || roomDetail?.iduStatus?.error_code)
      }
    
    }
    // 检测报警
   
  },[roomDetail,tempUnit,roomDetail.iduStatus,])

  useEffect(()=>{
   
      setOffHome(roomDetail?.iduStatus?.O_Away === '1')
   
      
  },[roomDetail.iduStatus,roomDetail])

  const changeTemp = useCallback(
    _.debounce(async (value, mode) => {
      try {
        const params = {
          gatewaySn: roomDetail.snCode.toString(),
          deviceSn: roomDetail.iduNames.join(','),
          O_Ts:tempUnit === 'F'? convertTemperature(value,'c',userPreferences?.temperatureUnitScale) :value
        };
        homeScreenList.forEach(item => {
          if (item.roomId === roomDetail?.roomId ) {
           
            roomDetail.iduStatus = roomDetail.iduStatus || {}
            roomDetail.iduStatus.O_Ts = roomDetail.iduStatus.O_Ts || 25
            roomDetail.iduStatus.O_Ts = tempUnit === 'F'? convertTemperature(value,'c',userPreferences?.temperatureUnitScale) :value
           
          }
        });
       
        dispatch({
          type: 'Control/updateState',
          payload: {homeScreenList},
        });
        if(powerOn){
            controlShadow(params).then(res => {
                console.log(res, 'control');
                setIsTempChange(false);
               
              });
        }
        setInitialTemp(tempUnit === 'F'? convertTemperature(value,'c',userPreferences?.temperatureUnitScale) :value);
      
        setControlVisible(false);
        console.log('温度更新成功', params);
      } catch (error) {
        console.error('接口调用失败:', error);
      }
    }, 1500), 
    [] 
  );

  useEffect(()=>{
    if(controlVisible){
      // setOffHomeModal(true);
      // setOffModalType(1);
      changeTemp(tempValue)
    }
  
  },[tempValue,controlVisible])
  const getModeTypeIcon = props => {
    return (
        <Pressable {...props}>
            <Box
                h={52}
                minWidth="260"
                mt={1}
                rounded={16}
                backgroundColor="#fff"
                fontSize={16}
                color={'rgba(37, 42, 50, 1)'}
                borderWidth={1} // 设置边框宽度
                borderColor="gray.300" // 设置边框颜色为灰色
            >
                <HStack ml="1.5" justifyContent="space-between" alignItems="center" h="100%">
                    <Center h={52} ml={4}>
                        <Text style={{
                            fontSize: 16,
                            fontFamily: 'PingFang SC',
                            paddingLeft: 2,
                            color:'#000'
                        }}>
                            {heatingMode} {/* 显示电加热模式 */}
                        </Text>
                    </Center>
                    <Center h={52} mr={6}>
                        <MaterialCommunityIcons
                            name={'chevron-down'}
                            color={'#000'}
                            size={24}
                        />
                    </Center>
                </HStack>
            </Box>
        </Pressable>
    );
};
const submitLockR = ()=>{
       
  try {
    const params = {
      gatewaySn: roomDetail.snCode.toString(),
      deviceSn: roomDetail.iduNames.join(','),
    };
    const value = heatingMode === '水温优先' ?1:0

    params["O_elec"] = parseInt(value);

    homeScreenList.forEach(item => {
      if (item.roomId === roomDetail?.roomId && item.iduStatus) {
        item.iduStatus["O_elec"] = value;
        roomDetail.iduStatus["O_elec"] = value;
      }
    });
    dispatch({
      type: 'Control/updateState',
      payload: {homeScreenList},
    });
    console.log(params);
    setOpenStepModal(false);
    controlShadow(params).then(res=>{
      
    });

  } catch (e) {
    console.log(e);
  }

}
  const setNowTemp = useCallback(
    _.debounce((value) => {
      console.log('最终温度值:', value,currentMode);
      if((currentMode === '制热水' || currentMode === '制热+制热水')){
        setControlVisible(true);
        if(value >= tempMax){
          setTempValue(tempMax)
        } else if(value <= tempMin){
          setTempValue(tempMin)
        } else {
          setTempValue(value[0] || value)
        }
      } else {
        setOffHomeModal(true);
        setOffModalType(1);
        setCurrentTem(value)
      }
    }, 1500),
    [currentMode]
  );

  const handleTempChange = (value) => {

    setIsTempChange(true);
    if(value >= tempMax){
     
      setTempValue(tempMax)
      setNowTemp(tempMax); // 防抖处理实际的模式判断和控制逻辑
    } else if(value <= tempMin){
    
      setTempValue(tempMin)
      setNowTemp(tempMin); // 防抖处理实际的模式判断和控制逻辑
    } else {
    
      setTempValue(value[0] || value)
      setNowTemp(value[0] || value); // 防抖处理实际的模式判断和控制逻辑
    }
  
  };

  // 离家模式
  const changeMode = (value)=>{
    console.log(value);
    if(value){
      setOffModalType(0)
      setOffHomeModal(true)
    }else{
      setOffHome(value)
      MuteModeConLive(value)
    }
  }
  const submit = ()=>{
    if(offModalType === 0){
      setOffHome(true)
      setOffHomeModal(false)
      MuteModeConLive(true)
    }else {
      setOffHomeModal(false);
      setOffModalType(0);
      setControlVisible(true);
      // if(currentTem>=tempMax){
      //     setTempValue(tempMax)
      // }else if(currentTem<=tempMin){
      //     setTempValue(tempMin)
      // }else{
      //     setTempValue(currentTem[0] || currentTem)
      // }
    }
  }

  const MuteModeCon = (c)=>{
    setMuteMode(c)
    const params = {
      gatewaySn: roomDetail.snCode.toString(),
      deviceSn: roomDetail.iduNames.join(','),
      O_mute:c?1:0
    };
   
    homeScreenList.forEach(item => {
      if (item.roomId === roomDetail?.roomId && item.iduStatus) {
        item.iduStatus["O_mute"] = c?1:0;
       
      }
    });
    dispatch({
      type: 'Control/updateState',
      payload: {homeScreenList},
    });
    console.log(params);
   
    controlShadow(params).then(res=>{
     
    });
  }
  const MuteModeConLive = (c)=>{
    setOffHome(c)
    const params = {
      gatewaySn: roomDetail.snCode.toString(),
      deviceSn: roomDetail.iduNames.join(','),
      O_Away:c?1:0
    };
   
    homeScreenList.forEach(item => {
      if (item.roomId === roomDetail?.roomId && item.iduStatus) {
        item.iduStatus["O_Away"] = c?1:0;
       
      }
    });
    dispatch({
      type: 'Control/updateState',
      payload: {homeScreenList},
    });
    console.log(params);
   
    controlShadow(params)
  }

  const jumpToMore = ()=>{
    setOffHomeModal(false);
    dispatch({
      type: 'Control/updateState',
      payload:{
        roomMoreDetails:roomDetail
      }
    })
    navigation.navigate('MoreFunction');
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
    //     <View style={{ flex: 1 }}>
              <VStack space={4} alignItems="center">
      {
        showError &&
        <View style={styles.toast}>
        <View
          style={
              [styles.alert, styles.alertFlexBox]
          }>
        <AlertCircle style={styles.icon3Layout} />
          <View style={styles.wrapper9}>
            <Text
              style={
            
                [styles.alertTitle]
              }>
              {roomDetail?.iduStatus?.pro_code || roomDetail?.iduStatus?.error_code}
            </Text>
          </View>
          <Pressable onPress={() => {setShowError(false)}}>
            <MaterialCommunityIcons name={'close'} color={'#000'} size={24} />
          </Pressable>
        </View>
      </View>
      }
      
        <Center mt={showError?'20px':'4px'}>
            <Text style={styles.RoomTitle}>室外温度</Text>
          </Center>
        <Center >
          <HStack justifyContent={'center'} alignContent={'center'}>
            <Temperature height={18} width={18} />
            <Center mt={'-2px'}>
              <Text style={styles.RoomTitle}>
                {ambientTemp}°
                {userPreferences?.temperatureUnit === 'f' ? 'F' : 'C'}
              </Text>
            </Center>
          </HStack>
        </Center>
  
      <Center w="100%" h="300px" mt={6}  rounded="md">
        <VStack space={2} alignItems="center"> 
            <Center >
                <Image  resizeMode="cover" source={ (!(currentMode === '制热水' || currentMode === '制热+制热水') || roomDetail.iduState === '0')  ? FloorDown: FloorOpen} />
                
                <Text allowFontScaling={false} style={styles.text}>设定出水温度</Text>
                <View style={styles.tempWrapper}>
                  <Text allowFontScaling={false} style={tempUnit === 'C' ? styles.textTemp : styles.textTempF}>
                    {/* {`${floorTemLock ? lockTemp : tempValue}°${tempUnit}`} */}
                    {`${ tempValue}°${tempUnit}`}
                  </Text>
                  {
                        elecIcon && 
                  <Frame100 style={styles.frame100Icon} />}
                </View>
            </Center>
            <Center  mt={-8}>
                <HStack style={styles.flexBox}>
                <Thermometer color={'#6B7583'}/>
                {
                  (!(currentMode === '制热水' || currentMode === '制热+制热水') || roomDetail.iduState === '0') ? 
                   <Text style={[styles.state,{fontSize:12}]}>内机首次切换地暖模式时，设备启动约需30秒</Text>:
                  <>
                  <Text style={styles.state}>实际出水温度</Text>
                <Text style={styles.state}>{TwOutTemp}°
                {userPreferences?.temperatureUnit === 'f' ? 'F' : 'C'}</Text>
                  </>
                 
                
                }
                
                </HStack>
               
               
            </Center>
            <Center ml={4} mr={4} mt={-2} >
                <HStack my={'20px'}>
                    <Pressable
                      onPress={() => {
                        if(roomDetail.iduState !== '0' && !offHome){
                          const result = parseFloat(tempValue) - tempStep;
                          console.log(result);
                          if(result>=tempMin){
                            handleTempChange(result);
                            setClickCount(prevCount => prevCount + 1);
                          }
                         
                        }
                      }}>
                        <Minus style={styles.avatarImage} color={ '#141923'} />
                    </Pressable>
                        <Box flex={1} px={2} >
                            <Slider
                                value={tempValue}
                                onValueChange={value => {
                                  handleTempChange(value)
                                }}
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
                                disabled={roomDetail.iduState === '0' || offHome}
                                maximumValue={tempMax}
                                minimumValue={tempMin}
                                onSlidingStart={() => {
                                  if(roomDetail.iduState !== '0' && !offHome){
                                    dispatch({
                                  type: 'Control/updateState',
                                  payload: {pagerScrollEnabled: false},
                                })
                                  }
                                }}
                                onSlidingComplete={() => {dispatch({
                                  type: 'Control/updateState',
                                  payload: {pagerScrollEnabled: true},
                                })}}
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
                          if(roomDetail.iduState !== '0' && !offHome){
                            const result = parseFloat(tempValue) + tempStep;
                            if(result<=tempMax){
                              handleTempChange(result);
                            }
                            
                      
                          }
                        }}>
                      <Plus style={styles.avatarImage} color={ '#141923'} />
                    </Pressable>
                </HStack>
            </Center>
        </VStack>
      </Center>
      <Center h="50px" bg={'#FFFFFF'} rounded="12" flex={1} mt={6} ml={4} mr={4}>
        <HStack
            w="100%"
            alignItems="center"
            justifyContent="space-between">
            <HStack space={2} alignItems="center" pl={4}>
                <Center ml={2}>
                      <HomeLine color={'rgba(229, 31, 28, 1)'}/>
                </Center>
                <Center ml={1}>
                    <Text allowFontScaling={false} style={styles.travel}>离家模式</Text>
                </Center>
               
            </HStack>
            <Center pr={4}>
                <Switch
                    style={styles.switchStyle}
                    color="rgba(229, 31, 28, 1)"
                    checked={offHome}
                    disabled={!(currentMode === '制热水' || currentMode === '制热+制热水') || roomDetail.iduState === '0'}
                    onChange={c => {
                        changeMode(c)
                    }}
                />
            </Center>
        </HStack>
        
      </Center>
      <Center h="50px" bg={'#FFFFFF'} rounded="12" flex={1} mt={-2}  ml={4} mr={4}>
        <HStack
            w="100%"
            alignItems="center"
            justifyContent="space-between">
            <HStack space={2} alignItems="center" pl={4}>
                <Center ml={2}>
                      <Microphone color={'rgba(229, 31, 28, 1)'}/>
                </Center>
                <Center ml={1}>
                    <Text allowFontScaling={false} style={styles.travel}>静音模式</Text>
                </Center>
               
            </HStack>
            <Center pr={4}>
                <Switch
                    style={styles.switchStyle}
                    color="rgba(229, 31, 28, 1)"
                    checked={muteMode}
                    disabled={roomDetail.iduState === '0'}
                    onChange={c => {
                      MuteModeCon(c)
                      
                    }}
                />
            </Center>
        </HStack>
        
      </Center>
      {/* <Center h="50px" bg={'#FFFFFF'} rounded="12" flex={1}   mt={-2}  ml={4} mr={4}>
        <Pressable onPress={()=>{
          if(roomDetail.iduState !== '0' && !isTempChange){
            jumpToMore()
          }
          }}>
          <HStack
              w="100%"
              alignItems="center"
              justifyContent="space-between"
              
              >
              <HStack space={2} alignItems="center" pl={4}>
                  <Center ml={2}>
                        <Settings color={'rgba(229, 31, 28, 1)'}/>
                  </Center>
                  <Center ml={1}>
                      <Text allowFontScaling={false} style={styles.travel}>更多功能</Text>
                  </Center>
                
              </HStack>
              <Center pr={4}>
                <MaterialCommunityIcons
                    name={'chevron-right'}
                    color={'#6B7583'}
                    size={20}
                  />
              </Center>
          </HStack>
        </Pressable>
       
        
        
      </Center> */}
       {
                        JSON.parse(roomDetail?.modelInfoStr)?.O_elec && 
                    <Center h="50px" bg={'#FFFFFF'} rounded="12" mt={-2}   ml={4} mr={4}>
                        <HStack
                            w="100%"
                            alignItems="center"
                            justifyContent="space-between">
                            <HStack space={2} alignItems="center" pl={4}>
                                <Center ml={2}>
                                    
                                    <HootIcon color={'rgba(229, 31, 28, 1)'}/>
                                </Center>
                                <Center ml={1}>
                                    <Text allowFontScaling={false} style={styles.travel}>电加热</Text>
                                </Center>
                            </HStack>
                            <Center pr={4}>
                                <Pressable onPress={()=>{ 
                                  if( roomDetail.iduState !== '0'){
                                    setOpenStepModal(true); setHeatingMode(roomDetail?.iduStatus?.O_elec == '0'?'智能温控':'水温优先'); 
                                  }
                                   }}>
                                <HStack space={2} alignItems="center" pl={4}>
                                    <Text style={roomDetail.iduState !== '0'?{ color: '#6B7583',fontSize: 16 }:{ color: '#6b7583',fontSize: 16 }}>{roomDetail?.iduStatus?.O_elec == '0'?'智能温控':'水温优先'}</Text>
                                    <MaterialCommunityIcons
                                        name={'chevron-right'}
                                        color={'#6B7583'}
                                        size={20}
                                    />
                                </HStack>
                                </Pressable>
                            </Center>
                        </HStack>
                    </Center>
                    }
      {offHomeModal || openStepModal && (
          <BlurView
            style={styles.absolute}
            blurType="light"
            blurAmount={5}
            reducedTransparencyFallbackColor="white"
          />
        )}
        {
          offHomeModal &&   <Modal
          closeOnOverlayClick={false} // {{ 修改代码这里 }}
              isOpen={offHomeModal}
              onClose={() => {
                setOffHomeModal(false)
                // setIsTempChange(false);
              }}
              _backdrop={{bg: 'transparent'}}>
              <Modal.Content
                maxWidth="400px"
                bg={'rgba(248, 250, 252, 1)'}
                borderRadius={16}>
                <Modal.Body>
                  <Box>
                    <Text style={styles.InfoModalText}>
                    {offModalType === 0?"开启离家模式后机器将固定保持低水温运行，确认开启吗?":"内机尚未开启地暖，确认调节水温吗?"}
                    </Text>
                  </Box>
                </Modal.Body>
                <Center
                  px={4}
                  pt={2}
                  pb={3}
                  borderTopColor={'rgba(227, 232, 239, 1)'}
                  borderTopStyle={'solid'}
                  borderTopWidth={1}>
                  <HStack>
                    { (
                      <Button
                        style={{width: 120, height: 50}}
                        bg={'rgba(227, 232, 239, 1)'}
                        _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                        rounded={'full'}
                        onPress={() => {
                          setOffHomeModal(false)
                          setIsTempChange(false);
                          if(offModalType !== 0){
                            console.log("zoudaolezheli");
                            
                            setTempValue(0)
                            setTimeout(()=>{setTempValue(initialTemp)},100) 
                          }
                          
                        }}>
                        <Center>
                          <Text style={styles.ModalCancelText}>取消</Text>
                        </Center>
                      </Button>
                    )}
                    <Spacer />
                    <Button
                      bg={'rgba(229, 31, 28, 1)'}
                      _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                      style={{width:  120, height: 50}}
                      rounded={'full'}
                      onPress={() => {
                        submit()
                      }}>
                      <Center>
                        <Text style={styles.ModalSaveText}>
                           确定
                        </Text>
                      </Center>
                    </Button>
                  </HStack>
                </Center>
              </Modal.Content>
            </Modal>
        }
      {
        openStepModal && 
        <Modal
        isOpen={openStepModal}
        onClose={() => setOpenStepModal(false)}
        _backdrop={{bg: 'transparent'}}>
        <Modal.Content
            maxWidth="400px"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={20}>
            <Flex direction="row" mt={5} px={5}>
                <Box flex={0.5}>
                    <Pressable onPress={() => setOpenStepModal(false)}>
                        <MaterialCommunityIcons
                            name={'close'}
                            color={'#000'}
                            size={24}
                        />
                    </Pressable>
                </Box>
                <Center>
                    <Text style={styles.ModalTitle}>电加热</Text>
                </Center>
                <Box flex={0.5} />
            </Flex>
            <Modal.Body>
                <Center>
                    <VStack>
                        <Text style={styles.SelectTitle}>请选择电加热模式</Text>
                        <Menu
                            w="250"
                            borderRadius={16}
                            mt={2}
                            mr={'8px'}
                            placement="bottom right"
                            bg={'rgb(243,243,245)'}
                            trigger={triggerProps => getModeTypeIcon(triggerProps)}>
                               <Menu.Item
                                my={1}
                                onPress={() => {
                                    setHeatingMode('智能温控'); // 保存选择
                                    
                                }}>
                                <HStack justifyContent="space-between" w="100%">
                                    {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                    <HStack space={2} alignItems="center">
                                        <Text style={{color:'#000'}} allowFontScaling={false}>智能温控</Text>
                                    </HStack>
                                </HStack>
                            </Menu.Item>
                            <Menu.Item
                                my={1}
                                onPress={() => {
                                    setHeatingMode('水温优先'); // 保存选择
                                   
                                }}>
                                <HStack justifyContent="space-between" w="100%">
                                    {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                    <HStack space={2} alignItems="center">
                                        <Text style={{color:'#000'}} allowFontScaling={false}>水温优先</Text>
                                    </HStack>
                                </HStack>
                            </Menu.Item>
                           
                        </Menu>
                        <Text style={styles.SelectTitleSmall}>{heatingMode === '智能温控' ? '电加热根据室外温度及水温需求自动启停': '电加热仅根据水温需求自动启停，优先保证水温稳定性，会增加耗电量'}</Text>
                    </VStack>
                </Center>
            </Modal.Body>
            <Center
                px={4}
                pt={2}
                pb={3}
                borderTopColor={'rgba(227, 232, 239, 1)'}
                borderTopStyle={'solid'}
                borderTopWidth={1}>
                <HStack>
                    <Button
                        style={{width: 120, height: 50}}
                        bg={'rgba(227, 232, 239, 1)'}
                        _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                        rounded={'full'}
                        onPress={() => {
                            // setHootState(false)
                            setOpenStepModal(false);
                        }}>
                        <Center>
                            <Text style={styles.ModalCancelText}>取消</Text>
                        </Center>
                    </Button>
                    <Spacer />
                    <Button
                        bg={'rgba(229, 31, 28, 1)'}
                        _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                        style={{width: 120, height: 50}}
                        rounded={'full'}
                        onPress={() => {
                            submitLockR()
                        }}>
                        <Center>
                            <Text style={styles.ModalSubmitText}>确定</Text>
                        </Center>
                    </Button>
                </HStack>
            </Center>
        </Modal.Content>
    </Modal>
      }
    </VStack>
    //     </View>
    // </PanGestureHandler>
  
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
      alert: {
        backgroundColor: '#FFF0F1',
        flex: 1,
        width: '100%',
        alignItems: 'center',
        padding: 4,
      },
      alertSuccess: {
        backgroundColor: '#EBF2FF',
        flex: 1,
        width: '100%',
        alignItems: 'center',
        padding: 6,
      },
      alertFlexBox: {
        flexDirection: 'row',
        flex: 1,
      },
      icon3Layout: {
        height: 20,
        width: 20,
      },
      alertTitle: {
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#E51F1C',
        textAlign: 'left',
      },
      toast: {
        
        flexDirection: 'row',
        alignItems: 'center',
        width: 'auto',
        left: 0,
        position: 'absolute',
      },
      RoomTitle: {
        color: 'rgba(20, 25, 35, 1)',
        fontSize: 18,
        fontWeight: '500',
      },
      flexBox: {
        backgroundColor: "#e3e8ef",
        borderRadius: 36,
        paddingHorizontal: 12,
        paddingVertical: 8,
        gap: 4
      },
      state: {
        letterSpacing: 1,
        textTransform: "uppercase",
        fontWeight: "600",
        fontFamily: "PingFang SC",
        textAlign: "center",
        color: "#6b7583",
        lineHeight: 20,
        fontSize: 16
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
        fontSize: 14,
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
    textRight: {
      position: 'absolute',
      bottom:185,
      left: '50%', // 将左边缘定位到父容器中心
      transform: [{ translateX: 50 }], // 向右平移10像素
      color: '#000', // 根据需要设置文字颜色
      fontSize: 16, // 根据需要设置文字大小
      textAlign:'center',
      fontFamily: 'PingFang SC',
      fontWeight:'bold'
  }, 
    InfoModalText: {
      marginTop: 10,
      marginBottom: 10,
      fontSize: 16,
      lineHeight: 24,
      fontWeight: '500',
      fontFamily: 'PingFang SC',
      color: '#252a32',
      textAlign: 'left',
    },
    ModalCancelText: {
      fontSize: 16,
      lineHeight: 24,
      fontWeight: '600',
      fontFamily: 'PingFang SC',
      color: '#141923',
      textAlign: 'left',
    },
    ModalSaveText: {
      fontSize: 16,
      lineHeight: 24,
      fontWeight: '600',
      fontFamily: 'PingFang SC',
      color: '#fff',
      textAlign: 'left',
    },
    tempWrapper: {
      position: 'relative',
      alignItems: 'center',
      justifyContent: 'center',
    },
    
    frame100Icon: {
      position: 'absolute',
      bottom:190,
      left:40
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
    ModalSubmitText:{
      fontSize: 16,
      fontWeight: '600',
      fontFamily: 'PingFang SC',
      color: '#fff',
  }, 
  SelectTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    marginTop:10,
},
SelectTitleSmall:{
    color: '#6B7583',
    fontSize: 14,
    fontWeight: '600',
    marginTop:10,
    lineHeight:20,
},
})
export default TianHeating;
