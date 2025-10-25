import {
    Center,
    Actionsheet,
    Flex,
    Pressable,
    Box,
    Button,
    HStack,
    VStack,
    Modal,
    Spacer,
    Menu,
    Divider,
  } from 'native-base';
  import { Switch} from '@ant-design/react-native';
  import React, {useEffect, useState} from 'react';
  import {Dimensions, PanResponder, StyleSheet,Image,  } from 'react-native';
  import Text from '../../utils/Text';
  import Close from './Icon/Close.svg';
  import Temperature from './Icon/Temperature.svg';
  import Animated, {
    cancelAnimation,
    useSharedValue,
    withRepeat,
    withTiming,
  } from 'react-native-reanimated';
 

  import Tippy from '../HomeScreen/icon/Tippy.svg';
  import Plus from '../HomeScreen/icon/Plus.svg';
  import Minus from '../HomeScreen/icon/Minus.svg';
  import {Slider} from '@miblanchard/react-native-slider';
  import SettingItem from '../HomeScreen/components/SettingItemSimple';
  import {useSelector} from 'react-redux';

  import {
    convertTemperature,
    funType,
    settingConvert,
    funTable,
    modeType,
    dataX,
    dataY,
  } from '../../utils/util';
  import ACX from '../HomeScreen/icon/ACX.svg';
  import ACY from '../HomeScreen/icon/ACY.svg';

import TemperatureSecnes from '../HomeScreen/components/TemperatureSecnes';
import TimerUpDown from '../HomeScreen/Timer/TimerUpDown.svg';
  
  const getNoneBlock = num => {
    const list = [];
    for (let i = 0; i < num; i++) {
      list.push(i);
    }
    return list;
  };
  
  const getFanMax = modelInfoStr => {
    if (!modelInfoStr?.fanSpeedModel?.max_value) {
      return 6;
    }
    return parseInt(modelInfoStr?.fanSpeedModel?.max_value, 10);
  };
  

  
  const ModeActionSheetHen: React.FC<any> = props => {
    const {open, onClose, onComplete, config, title, roomTemp,moreMessage} = props;
    const modelInfoStr = props?.modelInfoStr || '{}';
    const y = useSharedValue(0);
    const {userPreferences} = useSelector(state => state.Mine);
   
    const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';
    const tempStep = userPreferences?.temperatureUnitScale === '1.0' ? 1 : 0.5;
    const [isDryMode, setIsDryMode] = useState(false);
  
    const [panelMode, setPanelMode] = useState(0);
  
    const [fan, setFan] = useState(null);
    const fanMax = getFanMax(modelInfoStr);
  
    const [powerOn,setPowerOn] = useState(true);
    const [tempValue,setTempValue] = useState(userPreferences?.temperatureUnit === 'f'?104:40);
  
    const [tempMax,setTempMax] = useState(50);
    const [tempMin,setTempMin] = useState(25);
   
    const [openSlient,setOpenSlient] = useState(false);
    const [openSlientHen,setOpenSlientHen] = useState(false);
  
    const getWindTitleX = () => {
      if (selectedACX === null) {
        return '无';
      }
      return selectedACX === -1 ? '自动风' :  selectedACX === 7? '无效风': `风向${selectedACX + 1}`;
    };
  
    const getWindTitleY = () => {
      if (selectedACY === null) {
        return '无';
      }
      return selectedACY === -1 ? '自动风' : selectedACY === 5  ?'无效风': `风向${selectedACY + 1}`;
    };
  
    const [fill, setFill] = useState(config?.RH?(config?.RH*5)+30 : 50);
  
    const [selectedACX, setSelectedACX] = useState<number | null>(0);
    const [ACXLoop, setACXLoop] = useState<boolean>(false);
    const ACXRotate = useSharedValue(dataX[0]);
  
    const [selectedACY, setSelectedACY] = useState<number | null>(0);
    const [ACYLoop, setACYLoop] = useState<boolean>(false);
    const ACYRotate = useSharedValue(dataY[0]);
  
  
    const closeSheet = () => {
 
      let data = {
        onOff: modelInfoStr?.onOffModel?.on,
        fan: fan,
        mode:config?.mode || 4,
        RH: (fill-30)/5  || 4,
        swing_lon:selectedACY !== null && selectedACY+2,
        swing_lat:selectedACX !== null && selectedACX +2,
      };
      console.log(data);
      
      onComplete(data);
      onClose();
    };

  
  
    const [ChuLevel,setChuLevel] = useState('L3');
    useEffect(() => {
      console.log("当前配置",config);
      if (!open) {
        return;
      }
      y.value = withTiming(500, {duration: 100});
      if (config !== null && config !== undefined) {
      
      
        setFan(config?.fan ?? 3);
        setFill(config?.RH?(config?.RH*5)+30 : 26);
        setSelectedACY(config?.swing_lon && config?.swing_lon-2 || 0);
        if(config?.swing_lon && config?.swing_lon-2 === -1){
          setOpenSlient(true)
          ACYRotate.value = withTiming('0deg', {
            duration: 500,
          });
           // 启动动画
           setTimeout(()=>{
            ACYRotate.value = withRepeat(
              withTiming('-90deg', { duration: 1000 }), // 旋转到 dataY[1]
              -1, // 无限循环
              true // 来回摆动
            ); // 将动画赋值给共享值
          },1000)
        }else{
          ACYRotate.value = dataY[config?.swing_lon && config?.swing_lon-2 || 0];
        }
        setSelectedACX(config?.swing_lat && config?.swing_lat-2 || 0);
       
        if(config?.swing_lat && config?.swing_lat-2 === -1){
          setOpenSlientHen(true)
          ACXRotate.value = withTiming('-30deg', {
            duration: 500,
          });
          // 启动动画
          setTimeout(()=>{
            ACXRotate.value = withRepeat(
              withTiming('30deg', { duration: 1000 }), // 旋转到 dataY[1]
              -1, // 无限循环
              true // 来回摆动
            ); // 将动画赋值给共享值
          },1500)
        }else{
          ACXRotate.value = dataX[config?.swing_lat && config?.swing_lat-2 || 0];
        }
      } else {
        setFan(3);
        setFill(50);
      }
    }, [open]);
  
    const panResponder = PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_evt, gestureState) => {
        return gestureState.dy > 15 || gestureState.dy < -15;
      },
      onPanResponderMove: (e, gestureState) => {
        if (panelMode === 0) {
            
          if (gestureState.dy < 50 && gestureState.dy > -300) {
            y.value = gestureState.dy + 500;
          }
        } else if (panelMode === 1) {
          if (gestureState.dy > -50 && gestureState.dy < 300) {
            y.value = gestureState.dy + 150;
          }
        } else {
          if (gestureState.dy > -20 && gestureState.dy < 500) {
            y.value = gestureState.dy;
          }
        }
      },
      onPanResponderRelease: (_e, gestureState) => {
        if (panelMode === 0) {
          if (gestureState.dy < -50) {
            console.log('y1',y);
            
            y.value = withTiming(100, {duration: 200});
            setPanelMode(1);
          } else {
            console.log('y2',y);
            y.value = withTiming(500, {duration: 200});
            setPanelMode(0);
          }
        } else if (panelMode === 1) {
          if (gestureState.dy > 50) {
            y.value = withTiming(500, {duration: 200});
            setPanelMode(0);
          } else {
            y.value = withTiming(150, {duration: 200});
            setPanelMode(1);
          }
        } else {
          if (gestureState.dy > 200) {
            y.value = withTiming(500, {duration: 200});
            setPanelMode(0);
          } else if (gestureState.dy > 50) {
            y.value = withTiming(150, {duration: 200});
            setPanelMode(1);
          } else {
            y.value = withTiming(0, {duration: 200});
            setPanelMode(2);
          }
        }
      },
    });
  
   
  
    useEffect(()=>{
      if(moreMessage?.modelInfoStr){    
        if(tempUnit === 'F'){
          setTempMax(convertTemperature(moreMessage?.modelInfoStr?.temperatureModel?.max_value,'f',userPreferences?.temperatureUnitScale));
          setTempMin(convertTemperature(moreMessage?.modelInfoStr?.temperatureModel?.min_value,'f',userPreferences?.temperatureUnitScale));
        }else{
          setTempMax(moreMessage?.modelInfoStr?.temperatureModel?.max_value);
          setTempMin(moreMessage?.modelInfoStr?.temperatureModel?.min_value);
        }  
          
      }
    },[moreMessage,tempUnit])
  
    const setNowTemp = (value)=>{
     
      if(value>=tempMax){
          setTempValue(tempMax)
      }else if(value<=tempMin){
          setTempValue(tempMin)
      }else{
          setTempValue(value[0] || value)
      }
    }
  
    
  
     
  
      const switchButtoon = ()=>{
        if(!openSlient){
          setOpenSlient(true);
        
          setSelectedACY(-1);
          ACYRotate.value = withTiming('0deg', {
            duration: 500,
          });
          // 启动动画
          setTimeout(()=>{
            ACYRotate.value = withRepeat(
              withTiming('-90deg', { duration: 1000 }), // 旋转到 dataY[1]
              -1, // 无限循环
              true // 来回摆动
            ); // 将动画赋值给共享值
          },500)
        }else{
          setOpenSlient(false);
          setTimeout(()=>{cancelAnimation(ACYRotate); ACYRotate.value = withTiming('-45deg', {
            duration: 750,
          });},1000) 
          setSelectedACY(2);
        }
       
      }
      const switchButtoonHen = ()=>{
        if(!openSlientHen){
          setOpenSlientHen(true);
        
          setSelectedACX(-1);
          ACXRotate.value = withTiming('-30deg', {
            duration: 500,
          });
          // 启动动画
          setTimeout(()=>{
            ACXRotate.value = withRepeat(
              withTiming('30deg', { duration: 1000 }), // 旋转到 dataY[1]
              -1, // 无限循环
              true // 来回摆动
            ); // 将动画赋值给共享值
          },1500)
        }else{
          setOpenSlientHen(false);
      
          setSelectedACX(2);
          setTimeout(()=>{cancelAnimation(ACXRotate); ACXRotate.value = withTiming('-10deg', {
            duration: 500,
          });},1000) 
        }
       
      }
      const getModeStatusIcon = props => {
        return (
          <Pressable {...props}>
            <HStack h={'18px'} alignItems={'center'}>
              
              <Center ml={1}>
                <Text style={style.ModeSheetSubText}>{`${ChuLevel}等级`}</Text>
              </Center>
              <TimerUpDown />
            </HStack>
          </Pressable>
        );
      };
    useEffect(()=>{
      const temp = {
        35:'L1',
        40:'L2',
        45:'L3',
        50:'L4',
        55:'L5',
      }
     
      setChuLevel(temp[fill])
      
    },[fill])
  
    return (
      <Actionsheet
        isOpen={open}
        _backdrop={{bg: 'transparent'}}
        onClose={closeSheet}>
        <Actionsheet.Content
          maxHeight={'780'}
          bg={'#fff'}
          px={0}
          py={0}
          _dragIndicator={{bg: 'rgba(227, 232, 239, 1)'}}>
            <Center>
                <Flex
                direction="row"
                justifyContent={'space-between'}
                px={'24px'}
                pb={'16px'}
                borderBottomColor={'rgba(227, 232, 239, 1)'}
                borderStyle={'solid'}
                borderBottomWidth={1}>
                <Pressable flex={1} onPress={closeSheet}>
                    <Close />
                </Pressable>
                <Center flex={1}>
                    <Text style={style.SheetTitle}>{'舒适除湿设定'}</Text>
                </Center>
                <Box flex={1} />
                </Flex>
            
                <Center mt={'18px'}>
                <Text style={style.RoomTitle}>室内温度</Text>
                </Center>
                <Center mt={'8px'} mb={'20px'}>
                <HStack justifyContent={'center'} alignContent={'center'}>
                    <Temperature height={18} width={18} />
                    <Center mt={'-4px'}>
                    <Text style={style.RoomTitle}>{roomTemp}</Text>
                    </Center>
                </HStack>
                </Center>
                <TemperatureSecnes
                    modelInfoStr={modelInfoStr}
                    currentMode={'Hen'}
                    userPreferences={userPreferences}
                    fan={fan}
                    onChange={value => {
                        setFill(value)
                    }}
                    fillValue={fill}
                    config={config}
                />
            
                <Box h={350} />
                <Animated.View
                    style={{
                        ...style.ControlPanel,
                        transform: [{translateY: y}],
                    }}>
                <Box {...panResponder.panHandlers}>
                    <Center pt={2} mb={2}>
                    <Box
                        height={'4px'}
                        bg={'rgba(227, 232, 239, 1)'}
                        width={'40px'}
                        rounded={'full'}
                    />
                    </Center>
                  
                </Box>
               
                <Box
                    width={'100%'}
                    px={'20px'}
                    pt={'10px'}
                    // borderTopColor={'rgba(227, 232, 239, 1)'}
                    // borderStyle={'solid'}
                    // borderTopWidth={1}
                    >
                    <Center mb={4}>
                        <HStack
                            w="100%"
                            alignItems="center"
                            justifyContent="space-between">
                            <HStack space={2} alignItems="center" >
                                
                                <Center >
                                    <Text style={style.SectionTitle}>除湿等级</Text>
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
                            {[1,2,3,4,5]?.map(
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
                                                  console.log(item);
                                                  const temp = {
                                                    1:35,
                                                    2:40,
                                                    3:45,
                                                    4:50,
                                                    5:55,
                                                  }
                                                 
                                                  setFill(temp[item])
                                                  
                                                }}>
                                            {`L${item}等级`}
                                            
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
                    <Text style={style.SectionTitle}>风速</Text>
                    <HStack my={'20px'}>
                        <Pressable
                        onPress={() => {
                            if (isDryMode) {
                            return;
                            }
                            setFan(fan - 1);
                        }}>
                        <Minus
                            style={style.avatarImage}
                            color={isDryMode ? 'rgba(189, 188, 193, 1)' : '#141923'}
                        />
                        </Pressable>
                        <Box flex={1} px={2}>
                        <Slider
                            value={fan}
                            disabled={isDryMode}
                            onValueChange={value => {
                            if (isDryMode) {
                                return;
                            }
                            setFan(value[0]);
                            }}
                            minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
                            maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                            thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                            thumbStyle={{
                            borderColor: isDryMode
                                ? 'rgba(189, 188, 193, 1)'
                                : 'rgba(229, 31, 28, 1)',
                            borderStyle: 'solid',
                            borderWidth: 1,
                            }}
                            trackStyle={{height: 8, borderRadius: 360}}
                            step={1}
                            maximumValue={fanMax}
                            minimumValue={0}
                            renderAboveThumbComponent={(index, value) => {
                            return (
                                <Box style={style.AboveContainer}>
                                <Box
                                    style={{
                                    ...style.AboveTextContainer,
                                    backgroundColor: isDryMode
                                        ? 'rgba(189, 188, 193, 1)'
                                        : 'rgba(229, 31, 28, 1)',
                                    }}>
                                    <Text style={style.AboveText}>
                                    {value === 0 ? '自动' : `${value}速`}
                                    </Text>
                                </Box>
                                <Center>
                                    <Tippy
                                    width={16}
                                    height={8}
                                    color={
                                        isDryMode
                                        ? 'rgba(189, 188, 193, 1)'
                                        : 'rgba(229, 31, 28, 1)'
                                    }
                                    />
                                </Center>
                                </Box>
                            );
                            }}
                        />
                        <HStack mb={'-4'} mt={'-1'} mx={'-2.5'}>
                            {
                            
                            <Text style={{flex: 1, color: 'rgba(151, 163, 180, 1)'}}>
                            自动
                            </Text>
                            }
                        
                            {getNoneBlock(fanMax).map((value, index) => (
                            <Text
                                style={{
                                flex: 1,
                                textAlign: 'center',
                                color: 'rgba(151, 163, 180, 1)',
                                }}
                                key={'tfantips' + value}>
                                {value + 1}
                            </Text>
                            ))}
                        </HStack>
                        </Box>
                        <Pressable
                        onPress={() => {
                            if (isDryMode) {
                            return;
                            }
                            setFan(Math.min(fanMax, fan + 1));
                        }}>
                        <Plus
                            style={style.avatarImage}
                            color={isDryMode ? 'rgba(189, 188, 193, 1)' : '#141923'}
                        />
                        </Pressable>
                    </HStack>
                    <HStack alignItems={'center'}>
                    {modelInfoStr?.swingLateralModel ? (
                        <VStack space={3} alignItems={'center'} flex={1}>
                             <HStack  alignItems={"center"}>
                                <Text style={style.WindTextTop}>横风向</Text>
                                <Spacer />
                                <Switch
                                checked={openSlientHen}
                                style={{width: 48, height: 24}}
                                color="rgba(229, 31, 28, 1)"
                                onChange={()=>{switchButtoonHen()}}
                                />
                            </HStack>
                            <Box >
                            <Center>
                                <ACX
                                width={76}
                                height={30}
                                color={'rgba(217, 217, 219, 1)'}
                                />
                            </Center>
                            <Center>
                                <Animated.View
                                style={{
                                    ...style.ACXArrowContainer,
                                    // backgroundColor:'red',
                                    transform: [{rotateZ: ACXRotate}],
                                }}>
                                <Box style={style.WindArrow} />
                                </Animated.View>
                            </Center>
                            <Center mt={2}>
                                {dataX.map((item, index) => (
                                <Pressable
                                    key={item}
                                    style={{
                                    ...style.ACXItemContainer,
                                    // backgroundColor: 'rgba(0,0,0,.1)',
                                    transform: [{rotateZ: item}],
                                    }}
                                    onPress={() => {
                                      setOpenSlientHen(false)
                                    if (ACXLoop) {
                                        cancelAnimation(ACXRotate);
                                        setACXLoop(false);
                                    }
                                    setTimeout(() => {
                                        setSelectedACX(index);
                                    }, 500);
                                    ACXRotate.value = withTiming(item, {
                                        duration: 750,
                                    });
                                    }}>
                                    <Box
                                    width={'18px'}
                                    height={'18px'}
                                    bg={
                                        index === selectedACX || selectedACX === -1
                                        ? 'rgba(229, 31, 28, 1)'
                                        : 'rgba(217, 217, 219, 1)'
                                    }
                                    rounded={'full'}
                                    />
                                </Pressable>
                                ))}
                            </Center>
                            </Box>
                            <Center mt={8}>
                            <Text style={style.WindText}>{getWindTitleX()}</Text>
                            </Center>
                        </VStack>
                        ) : (
                        <Center />
                        )}
                    {modelInfoStr?.swingLonModel ? (
                        <VStack space={3} alignItems={'center'} flex={1}>
                            <Center>
                            <HStack  alignItems={"center"}>
                                <Text style={style.WindTextTop}>纵风向</Text>
                                <Spacer />
                                <Switch
                                checked={openSlient}
                                style={{width: 48, height: 24}}
                                color="rgba(229, 31, 28, 1)"
                                onChange={()=>{switchButtoon()}}
                                />
                            </HStack>
                            </Center>
                            <Box ml={-12}>
                            <ACY
                                width={40}
                                height={40}
                                color={'rgba(217, 217, 219, 1)'}
                            />
                            <Animated.View
                                style={{
                                ...style.ACYArrowContainer,
                                    transform: [{rotateZ: selectedACY === 5 ?'0deg':ACYRotate}],
                                }}>
                                <Box style={style.WindArrowH} />
                            </Animated.View>
                            <Box mt={2}>
                                {dataY.map((item, index) => (
                                <Pressable
                                    key={item}
                                    style={{
                                    ...style.ACYItemContainer,
                                    transform: [{rotateZ: item}],
                                    }}
                                    onPress={() => {
                                    setOpenSlient(false);
                                    if (ACYLoop) {
                                        cancelAnimation(ACYRotate);
                                        setACYLoop(false);
                                    }
                                    setTimeout(() => {
                                        setSelectedACY(index);
                                    }, 500);
                                    ACYRotate.value = withTiming(item, {
                                        duration: 750,
                                    });
                                    }}>
                                    <Box
                                    width={'18px'}
                                    height={'18px'}
                                    bg={
                                        index === selectedACY || selectedACY === -1
                                        ? 'rgba(229, 31, 28, 1)'
                                        : 'rgba(217, 217, 219, 1)'
                                    }
                                    rounded={'full'}
                                    />
                                </Pressable>
                                ))}
                            </Box>
                            </Box>
                            <Center mt={6}>
                            <Text style={style.WindText}>{getWindTitleY()}</Text>
                            </Center>
                        </VStack>
                        ) : (
                        <Center />
                        )}
                
                        
                    </HStack>
                </Box>
               
             
                <Center mt={10}>
                    <Button
                    bg={'rgba(229, 31, 28, 1)'}
                    _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                    style={{width: Dimensions.get('window').width - 40, height: 50}}
                    rounded={'full'}
                    onPress={closeSheet}>
                    <Center>
                        <Text style={style.ModalSaveText}>确定</Text>
                    </Center>
                    </Button>
                </Center>
                </Animated.View>
            </Center>
        </Actionsheet.Content>
      </Actionsheet>
    );
  };
  
  const style = StyleSheet.create({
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
    absolute: {
      position: 'absolute',
      top: 0,
      left: 0,
      bottom: 0,
      right: 0,
    },
    SheetTitle: {
      color: 'rgba(20, 25, 35, 1)',
      fontSize: 16,
      fontWeight: '500',
    },
    RoomTitle: {
      color: 'rgba(20, 25, 35, 1)',
      fontSize: 18,
      fontWeight: '500',
    },
    ControlPanel: {
      width: '100%',
      backgroundColor: '#fff',
      height: 750,
      position: 'absolute',
      bottom: 0,
      borderRadius: 16,
    },
    ModalSaveText: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#fff',
    },
    text: {
      position: 'absolute',
      top: '70%',
      left: '56%',
      transform: [{ translateX: -50 }, { translateY: -50 }],
      color: '#000', // 根据需要设置文字颜色
      fontSize: 16, // 根据需要设置文字大小
      textAlign:'center',
      fontFamily: 'PingFang SC',
      fontWeight:'bold'
  }, 
  textTemp: {
      position: 'absolute',
      top: '48%',
      left: '50%',
      transform: [{ translateX: -50 }, { translateY: -50 }],
      color: '#000', // 根据需要设置文字颜色
      fontSize: 40, // 根据需要设置文字大小
       fontWeight:'bold',
      fontFamily: 'PingFang SC',
  },
  textTempF: {
    position: 'absolute',
    top: '48%',
    left: '50%',
    transform: [{ translateX: -50 }, { translateY: -50 }],
    color: '#000', // 根据需要设置文字颜色
    fontSize: 36, // 根据需要设置文字大小
     fontWeight:'bold',
    fontFamily: 'PingFang SC',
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
      fontSize: 12,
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
      paddingVertical: 4,
    },
    avatarImage: {
      width: 18,
      height: 18,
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
      height: 125,
      justifyContent: 'flex-end',
      marginTop: -110,
      transformOrigin: 'top center',
      position: 'absolute',
      top: 0,
    },
    ACXArrowContainer: {
      height: 110,
      marginTop: -50,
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
    ModeSheetSubText:{
      color:'#000'
  
  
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
  });
  
  export default ModeActionSheetHen;
  