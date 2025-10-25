import {
  Actionsheet,
  Box,
  Button,
  Center,
  Divider,
  Flex,
  HStack,
  Menu,
  Modal,
  Pressable,
  ScrollView,
  Spacer,
  Spinner,
  Toast,
  VStack,
  View,
} from 'native-base';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Dimensions, StyleSheet, ScrollView as RNScrollView, Platform,Text as AText, Image} from 'react-native';

import {useDispatch, useSelector} from 'react-redux';

import ControlItem from './components/ControlItem';

import TemperatureItem from './components/TemperatureItem';
import {ChillerControlShadow, controlShadow} from '../../services/Home/Home';

import Animated, {
  withTiming,
  useSharedValue,

  useAnimatedStyle,

} from 'react-native-reanimated';
import {
  Gesture,
  GestureDetector,

  RefreshControl,
} from 'react-native-gesture-handler';
import {useNavigation} from '@react-navigation/native';

import * as _ from 'lodash';

import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTourGuideController} from 'rn-tourguide';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SettingItemHRv from './components/SettingItemHRv';


function getPanelHeight(mode, e, windowHeight) {
  switch (mode) {
    case 0:
      return e.translationY + windowHeight;
    case 1:
      return e.translationY + windowHeight - 90;

    case 2:
      return e.translationY + windowHeight - 450;
    case 3:
      return e.translationY + 50;
    default:
      return 0;
  }
}

const GLControl = ({isTab,routes,selectedIndex,roomDetail,miniVWV,settingModelV2List}) => {

  const modelInfoStr = JSON.parse(roomDetail?.modelInfoStr || '{}');
  //idu状态
  const {iduStatus} = roomDetail;
  const conflictMode = roomDetail?.conflictMode || {};

  const extraInfoStr = JSON.parse(roomDetail?.extraInfoStr || '{}');
  
  const navigation = useNavigation();


  const {homeScreenList, pagerScrollEnabled ,tabIndex} = useSelector<{Control: {}}, any>(
    state => state.Control,
  );


  const { houseUserList, userInfo} =
    useSelector(state => state.Mine);

  const [isAdmin, setIsAdmin] = useState(false);


 
  const [loading,setLoading] = useState(true);
  useEffect(()=>{
  
  
    setLoading(true)
    setLoading(false)
    dispatch({
        type: 'Control/updateState',
        payload: {pagerScrollEnabled: true},
      });
   
  },[selectedIndex,isTab,tabIndex])



 
  useEffect(() => {
    setIsAdmin(false);
    houseUserList.forEach(item => {
      if (item.userId === userInfo.userId && item.isAdmin) {
        setIsAdmin(true);
      }
    });
  }, [houseUserList, userInfo]);

  
  const [powerOn,setPowerOn] = useState();
  const dispatch = useDispatch();
  useEffect(()=>{
      setPowerOn(roomDetail.powerOn)
  },[roomDetail.powerOn])

  const [fan, setFan] = useState(null);
 






  //0最小,1两排,2打开,3设置
  const [panelMode, setPanelMode] = useState(0);

  const safeArea = useSafeAreaInsets();
  const windowHeight = Dimensions.get('window').height - safeArea.top - 240;
 
  const [immediate, setImmediate] = useState(false);
  const y = useSharedValue(windowHeight);

 
  

  //遥控锁
  const [LockRLocks,setLockRLocks] = useState(false);
  const [LockRLocksLock,setLockRLocksLock] = useState(false);


  useEffect(()=>{
    if(modelInfoStr?.lock_M && !LockRLocksLock){
        setLockRLocks(roomDetail?.iduStatus?.AuxFun__lock_M?.toString() !== modelInfoStr?.lock_M['无锁定']?.toString())
      }
  },[roomDetail?.iduStatus,LockRLocksLock])
 

  

 
  const handlePanEndA = e => {
    if (e.translationY < -100) {
      y.value = immediate ? windowHeight - 450 : withTiming(windowHeight - 450, {
        duration: 200,
      });
      setPanelMode(2);
    } else if (e.translationY < -40) {
      y.value = immediate ? windowHeight - 90 : withTiming(windowHeight - 90, {
        duration: 200,
      });
      setPanelMode(1);
    } else {
      y.value = immediate ? windowHeight : withTiming(windowHeight, {
        duration: 200,
      });
      setPanelMode(0);
    }

    if (immediate) {
      setImmediate(false);
    }
  };


 const handlePanEndB = e => {
  if (e.translationY < -40) {
    y.value = immediate ? windowHeight - 450 : withTiming(windowHeight - 450, {
      duration: 200,
    });
    setPanelMode(2);
  } else if (e.translationY > 40) {
    y.value = immediate ? windowHeight : withTiming(windowHeight, {
      duration: 200,
    });
    setPanelMode(0);
  } else {
    y.value = immediate ? windowHeight - 90 : withTiming(windowHeight - 90, {
      duration: 200,
    });
    setPanelMode(1);
  }

  if (immediate) {
    setImmediate(false);
  }
};


  const handlePanEndC = e => {
    if (e.translationY > 350) {
      y.value = immediate ? windowHeight : withTiming(windowHeight, {
        duration: 200,
      });
      setPanelMode(0);
    } else if (e.translationY > 40) {
      y.value = immediate ? windowHeight - 90 : withTiming(windowHeight - 90, {
        duration: 200,
      });
      setPanelMode(1);
    } else {
      y.value = immediate ? windowHeight - 450 : withTiming(windowHeight - 450, {
        duration: 200,
      });
      setPanelMode(2);
    }
  };

  const handlePanEndD = e => {
    if (e.translationY > 500) {
      y.value = immediate ? windowHeight : withTiming(windowHeight, {
        duration: 200,
      });
      setPanelMode(0);
    } else if (e.translationY > 40) {
      y.value = immediate ? windowHeight - 90 : withTiming(windowHeight - 90, {
        duration: 200,
      });
      setPanelMode(1);
    } else {
      y.value = immediate ? 50 : withTiming(50, {duration: 200});
      setPanelMode(3);
    }
  };

  useEffect(() => {
    if( panelMode !== 0 && panelMode !== 1 ){
      dispatch({
          type: 'Control/updateState',
          payload: {pagerScrollEnabled: false},
        });
    }else{
      dispatch({
        type: 'Control/updateState',
        payload: {pagerScrollEnabled: true},
      });
    }
  }, [panelMode]);
  const pan = Gesture.Pan()
    .activeOffsetY([-10, 10])
    .shouldCancelWhenOutside(false)
    .onChange(e => {
      const height = getPanelHeight(panelMode, e, windowHeight);
      switch (panelMode) {
        case 0:
          if (e.translationY < 50 && e.translationY > -500) {
            y.value = height;
          }
          break;
        case 1:
          if (e.translationY < 140 && e.translationY > -450) {
            y.value = height;
          }
          break;
        case 2:
          if (e.translationY < 460 && e.translationY > -90) {
            y.value = height;
          }
          break;
        case 3:
          if (e.translationY > 0) {
            y.value = height;
          }
          break;
        case 4:
          if (e.translationY > 0) {
            y.value = height;
          }
         
          break;
        default:
          return;
      }
    })
    .onEnd(e => {
      switch (panelMode) {
        case 0:
       
          
          handlePanEndA(e);
          break;
        case 1:
          handlePanEndB(e);
          break;
        case 2:
          handlePanEndC(e);
          break;
        case 3:
          handlePanEndD(e);
          break;
        case 4:
       
          handlePanEndD(e);
        default:
          return;
      }
    })
    .runOnJS(true);
 
 

  const changeTemp = useCallback(
    _.debounce(async (value, mode) => {
      try {
        let params = {
          gatewaySn: roomDetail.snCode.toString(),
          deviceSn: roomDetail.iduNames.join(','),
        
        };
        params[mode] = (mode === 'hrv_state' ?value: mode === 'aux_eco'?(value?0:1) : parseFloat(value));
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
        controlShadow(params);
    
      } catch (error) {
        console.error('接口调用失败:', error);
      }
    }, 300), 
    [] 
  );





  const [refresh, setRefresh] = useState(false);
  const {
    eventEmitter, // an object for listening some events
  } = useTourGuideController();
  const handleOnStepChange = step => {

    if (step?.order === 5) {
      y.value = withTiming(windowHeight - 450, {
        duration: 200,
      });
      setPanelMode(2);
    }
  };
  React.useEffect(() => {
    if (eventEmitter) {
      eventEmitter.on('stepChange', handleOnStepChange);
    }
    return () => {
      if (eventEmitter) {
        eventEmitter.off('stepChange', handleOnStepChange);
      }
    };
  }, []);



  const temp = ()=>{
    return (
        <View>
              <Center pt={2} pb={2}>
                <Box
                  height={'4px'}
                  bg={'rgba(227, 232, 239, 1)'}
                  width={'40px'}
                  rounded={'full'}
                />
              </Center>
              
                   <HStack space={24} justifyContent="center">
                          <ControlItem
                      name="双热源节能模式"
                      mode="CCTV"
                      currentMode={
                        panelMode === 4 ? 'CCTV' : roomDetail.currentMode
                      }
                      disabled={roomDetail.iduState === '0' || false}
                      powerOn={powerOn}
                      roomDetail={roomDetail}
                      onPress={() => {
                    
                        if (panelMode === 4) {
                          y.value = withTiming(windowHeight - 90, {
                            duration: 200,
                          });
                          setPanelMode(1);
                        } else {
                          setPanelMode(4);
                          y.value = withTiming(windowHeight - 450, {duration: 200});
                        }
                      }}
                    />
                    <ControlItem
                      name="快速制热模式"
                      mode="CCTVHeat"
                      currentMode={
                        panelMode === 4 ? 'CCTVHeat' : roomDetail.currentMode
                      }
                      disabled={roomDetail.iduState === '0' || false}
                      powerOn={powerOn}
                      roomDetail={roomDetail}
                      onPress={() => {
                    
                        if (panelMode === 4) {
                          y.value = withTiming(windowHeight - 90, {
                            duration: 200,
                          });
                          setPanelMode(1);
                        } else {
                          setPanelMode(4);
                          y.value = withTiming(windowHeight - 450, {duration: 200});
                        }
                      }}
                    />
                   </HStack>
                   
                

           
            </View>
    );
  }

  useEffect(() => {
    if (immediate) {
      y.value = windowHeight;
 
      setImmediate(false);
      
   
    }
  }, []);

  useEffect(() => {
    // 设置初始位置
    // initialPosition.value = windowHeight;
    y.value = windowHeight;
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{
        translateY: immediate ? windowHeight : y.value
      }]
    };
  });

 
  return (
    <Box mt={-1} h={'full'} overflowY={'visible'}>
      {
        loading &&  <Center  h={'full'}>
          <Spinner color="rgba(229, 31, 28, 1)" />
        </Center>
      }
      {
         <VStack w={'full'}>
              
        <RNScrollView
          scrollEnabled={pagerScrollEnabled}
          refreshControl={
            <RefreshControl
              refreshing={refresh}
              onRefresh={() => {
                dispatch({type: 'Control/refreshRoomStatus'});
                setRefresh(true);
                setTimeout(() => {
                  setRefresh(false);
                }, 1000);
              }}
            />
          }>
          
          <Center style={{ marginTop:-100, transform: [{scale: 0.7}]}}>
            
              <TemperatureItem
                powerOn={powerOn}
                modelInfoStr={modelInfoStr}
                roomDetail={
                  {...roomDetail}
                }
                fanValue={ fan}
                current={ 'NHotWater'}
                updateState={()=>handleTabPress('Wind')}
              />
             <TemperatureItem
                powerOn={powerOn}
                modelInfoStr={modelInfoStr}
                roomDetail={
                  {...roomDetail}
                }
                fanValue={ fan}
                current={ 'DHotWaterRate'}
                updateState={()=>handleTabPress('Wind')}
              />
            
            
          </Center>
        
        </RNScrollView>
        {
          <Animated.View
          style={[
            style.ControlPanel,
            animatedStyle
          ]}>
            {roomDetail.iduState === '0'?
              temp():
              <GestureDetector gesture={pan}>
            {temp()}
          </GestureDetector>
            }
          
          {panelMode !== 3 && panelMode !== 0 && (
            <Box
              width={'100%'}
              px={'20px'}
              mt={'10px'}
              pt={'10px'}
              borderTopColor={'rgba(227, 232, 239, 1)'}
              borderStyle={'solid'}
              borderTopWidth={1}>
              {
                
                    <Box mt={'8px'}>
                      <SettingItemHRv
                        name="外接生活热水水箱"
                        mode="EDHWater"
                        checked={
                          roomDetail?.iduStatus?.AuxFun__eco?.toString() ===
                          modelInfoStr?.ecoModel?.on.toString()
                        }
                        onPress={(value,mode)=>changeTemp(value,'aux_eco')}
                        modelInfoStr={modelInfoStr}
                        iduStatus={roomDetail?.iduStatus}
                      />
                    </Box>
            
              }
              {
                
                    <Box mt={'8px'}>
                      <SettingItemHRv
                        name="锅炉类型"
                        mode="GuoLu"
                        checked={
                          roomDetail?.iduStatus?.AuxFun__eco?.toString() ===
                          modelInfoStr?.ecoModel?.on.toString()
                        }
                        onPress={(value,mode)=>changeTemp(value,'aux_eco')}
                        modelInfoStr={modelInfoStr}
                        iduStatus={roomDetail?.iduStatus}
                      />
                    </Box>
            
              }
               {
                
                    <Box mt={'8px'}>
                      <SettingItemHRv
                        name="运行模式"
                        mode="operationMode"
                        checked={
                          roomDetail?.iduStatus?.AuxFun__eco?.toString() ===
                          modelInfoStr?.ecoModel?.on.toString()
                        }
                        onPress={(value,mode)=>changeTemp(value,'aux_eco')}
                        modelInfoStr={modelInfoStr}
                        iduStatus={roomDetail?.iduStatus}
                      />
                    </Box>
            
              }
              {
                
                    <Box mt={'8px'}>
                      <SettingItemHRv
                        name="火焰状态"
                        mode="flameState"
                        checked={
                          roomDetail?.iduStatus?.AuxFun__eco?.toString() ===
                          modelInfoStr?.ecoModel?.on.toString()
                        }
                        onPress={(value,mode)=>changeTemp(value,'aux_eco')}
                        modelInfoStr={modelInfoStr}
                        iduStatus={roomDetail?.iduStatus}
                      />
                    </Box>
            
              }
               {
                
                    <Box mt={'8px'}>
                      <SettingItemHRv
                        name="生活热水水流量"
                        mode="DHotWaterRate"
                        checked={
                          roomDetail?.iduStatus?.AuxFun__eco?.toString() ===
                          modelInfoStr?.ecoModel?.on.toString()
                        }
                        onPress={(value,mode)=>changeTemp(value,'aux_eco')}
                        modelInfoStr={modelInfoStr}
                        iduStatus={roomDetail?.iduStatus}
                      />
                    </Box>
            
              }
              {
                
                    <Box mt={'8px'}>
                      <SettingItemHRv
                        name="系统水压"
                        mode="lifeBuoy"
                        checked={
                          roomDetail?.iduStatus?.AuxFun__eco?.toString() ===
                          modelInfoStr?.ecoModel?.on.toString()
                        }
                        onPress={(value,mode)=>changeTemp(value,'aux_eco')}
                        modelInfoStr={modelInfoStr}
                        iduStatus={roomDetail?.iduStatus}
                      />
                    </Box>
            
              }
              
            </Box>
          )}
         
        </Animated.View>
        }
        
      </VStack>
      }
    </Box>
  );
};
export default GLControl;

const style = StyleSheet.create({
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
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
  ModalSubmitText:{
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
},
  ModalTitleSmallButton:{
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
    alignContent:'center',
    textAlign:'center'
},
SelectTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    marginTop:10,
},
ModalTitle:{
  fontSize: 16,
  lineHeight: 20,
  fontWeight: '600',
  fontFamily: 'PingFang SC',
  color: '#000',
},
  ControlModeTitle: {
    marginLeft: 16,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000005',
    textAlign: 'left',
    opacity: 0.6,
  },
  MoreText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  SheetTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: 'bold',
  },
  RoomTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 18,
    fontWeight: '500',
  },
  ControlPanel: {
    width: '100%',
    backgroundColor: 'rgba(248, 250, 252, 1)',
    height: 750,
    position: 'absolute',
    top: 0,
    borderRadius: 16,
  },
  ModalSaveText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  SectionTitle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  AboveText: {
    fontSize: 10,
    lineHeight: 16,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#fff',
    textAlign: 'center',
  },
  AboveContainer: {
    transform: [{translateX: -17.8}, {translateY: 8}],
  },
  AboveTextContainer: {
    borderRadius: 4,
    backgroundColor: 'rgba(229, 31, 28, 1)',
    flex: 1,
    width: '100%',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  avatarImage: {
    width: 18,
    height: 18,
  },
  TimerTime: {
    fontSize: 14,
    color: '#141923',
    fontWeight: 'bold',
  },
  TimerName: {
    fontSize: 12,
    color: 'rgba(107, 117, 131, 1)',
  },
  ModeSheetSubText:{
    color:'#000'


  },
  TimerStatus: {
    fontSize: 12,
    color: 'rgba(151, 163, 180, 1)',
  },
  TimerListName: {
    color: 'rgba(107, 117, 131, 1)',
    fontSize: 12,
  },
  TimerListTemp: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 12,
    fontWeight: '600',
  },
  TimerListDivider: {
    color: 'rgba(227, 232, 239, 1)',
    fontSize: 14,
    marginLeft: 4,
    marginRight: 4,
  },
  TimerListTime: {
    color: '#141923',
    fontSize: 22,
    fontWeight: 'bold',
  },
  WindArrow: {
    width: 8,
    height: 40,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 106, 105, 1)',
  },
  WindArrowH: {
    width: 8,
    height: 40,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 106, 105, 1)',
  },
  ACXItemContainer: {
    height: 135,
    justifyContent: 'flex-end',
    marginTop: -110,
    transformOrigin: 'top center',
    position: 'absolute',
    top: 0,
  },
  ACXArrowContainer: {
    height: 95,
    marginTop: -40,
    justifyContent: 'flex-end',
    transformOrigin: 'top center',
  },
  ACYArrowContainer: {
    height: 95,
    width: 8,
    marginTop: -40,
    justifyContent: 'flex-end',
    transformOrigin: 'top center',
  },
  ACYItemContainer: {
    height: 110,
    justifyContent: 'flex-end',
    marginTop: -95,
    transformOrigin: 'top center',
    position: 'absolute',
    top: 0,
  },
  WindText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6b7583',
    textAlign: 'center',
  },
  WindTextTop: {
    width:'90%',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: 'rgba(20, 25, 35, 1)',
    textAlign: 'center',
    alignItems:'center'
  },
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
   RoomTitleNew: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    fontFamily: 'PingFang SC',
  },
  RoomValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000',
  },
  subLabel: {
    fontSize: 12,
    color: '#6B7583',
  },
  subValue: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7583',
    marginTop: 8,
  },
  MoreHenText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'PingFang SC',
  },  
});