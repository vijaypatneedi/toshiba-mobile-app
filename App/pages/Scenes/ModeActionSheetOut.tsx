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
    Menu,
    Spacer,
  } from 'native-base';
  import React, {useEffect, useState} from 'react';
  import {Dimensions, Image, PanResponder, StyleSheet, Text} from 'react-native';
  import Close from './Icon/Close.svg';
  import Temperature from './Icon/Temperature.svg';
  import Animated, {useSharedValue, withTiming} from 'react-native-reanimated';
  import TemperatureSimple from '../HomeScreen/components/TemperatureSimple';
  import ControlItemSimple from '../HomeScreen/components/ControlItemSimple';
  import Tippy from '../HomeScreen/icon/Tippy.svg';
  import Plus from '../HomeScreen/icon/Plus.svg';
  import Minus from '../HomeScreen/icon/Minus.svg';
  import {Slider} from '@miblanchard/react-native-slider';
  import SettingItem from '../HomeScreen/components/SettingItemSimple';
  import {Switch} from '@ant-design/react-native';
  import {useDispatch,useSelector} from 'react-redux';
  import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
  import {
    convertTemperature,
    funType,
    settingConvert,
    funTable,
    modeType,
  } from '../../utils/util';
  import FloorOpen from '../HomeScreen/icon/FloorOpen.png';
  import Thermometer from '../HomeScreen/icon/thermometer-warm.svg';
  import HomeLine from '../HomeScreen/icon/home-line.svg';
  import Microphone from '../HomeScreen/icon/microphone-off-02.svg';
  import Settings from '../HomeScreen/icon/settings-04.svg';
  import Credit from '../HomeScreen/icon/hoot.svg';
  import { BlurView } from '@react-native-community/blur';
import { useNavigation } from '@react-navigation/native';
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
  
  const getNoneFun = modelInfoStr => {
    let num = 0;
    if (modelInfoStr?.ecoModel) {
      num++;
    }
    if (modelInfoStr?.elecModel) {
      num++;
    }
    if (modelInfoStr?.silentModel) {
      num++;
    }
    if (modelInfoStr?.sleepModel) {
      num++;
    }
    if (modelInfoStr?.forceModel) {
      num++;
    }
    if (modelInfoStr?.lightModel) {
      num++;
    }
    return num;
  };
  
  const ModeActionSheetOut: React.FC<any> = props => {
    const {open, onClose, onComplete, config, title, roomTemp,moreMessage} = props;
    const modelInfoStr = props?.modelInfoStr || {};
    const modeLength = modelInfoStr?.settingModel
      ? Object.keys(modelInfoStr?.settingModel).length
      : 0;
    const noneBlock = getNoneBlock(7 - modeLength);
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const y = useSharedValue(0);
    const itemWidth = Math.round((Dimensions.get('screen').width - 60) * 0.25);
  
    const {userPreferences} = useSelector(state => state.Mine);
    const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';
    const tempStep = userPreferences?.temperatureUnitScale === '1.0' ? 1 : 0.5;
  
    const [currentMode, setCurrentMode] = useState<
      'Auto' | 'Cold' | 'Dry' | 'Heat' | 'Setting' | 'Warm' | 'WarmHeat' | 'Wind'
    >('Auto');
    const [openStepModal,setOpenStepModal] = useState(false);
  
    const [isDryMode, setIsDryMode] = useState(false);
    const [muteMode,setMuteMode] = useState(false);
    const [panelMode, setPanelMode] = useState(0);
  
    const [fan, setFan] = useState(null);
    const fanMax = getFanMax(modelInfoStr);
    const [offHome,setOffHome] = useState(false);   //离家模式
  
    const [fill, setFill] = useState(null);
    const [tempValue,setTempValue] = useState(25);
    const [tempMax,setTempMax] = useState(50);
    const [tempMin,setTempMin] = useState(25);
    const [heatingMode, setHeatingMode] = useState(); // 新增状态来保存电加热模式的选择
    const [TwOut,setTwOut] = useState(26);
    const [Oelec,setOelec] = useState('');
   
    const getRoomTempTian = value => {
      let str = '-';
      if (value) {
        str =
          userPreferences?.temperatureUnit === 'f'
            ? convertTemperature(parseInt(value, 10), 'f', '1.0')
            : parseInt(value, 10);
      }
      str += '°';
  
      str += userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';
  
      return str;
    };

    const setNowTemp = (value)=>{

      if(value>=tempMax){
          setTempValue(tempMax)
      }else if(value<=tempMin){
          setTempValue(tempMin)
      }else{
          setTempValue(value[0] || value)
      }
     
     
    }
  
    const closeSheet = () => {
      const data = {
        O_Ts:userPreferences?.temperatureUnit === 'f'
        ? convertTemperature(parseInt(tempValue, 10), 'f', '1.0')
        : parseInt(tempValue, 10),
        O_mute:muteMode?1:0,
        O_Away:offHome?1:0,
        O_elec:Oelec?1:0
       };
      onComplete(data);
      onClose();
    };
  
    const handleGetMode = () => {
      let mode = 'Auto';
      if (modelInfoStr?.settingModel) {
        Object.keys(modelInfoStr?.settingModel).forEach(key => {
          if (
            config?.mode?.toString() ===
            modelInfoStr?.settingModel[key]?.toString()
          ) {
            mode = modeType[key].mode;
          }
        });
      }
      return mode;
    };
  
    useEffect(() => {
      console.log("当前的配置",config);
  

      if (!open) {
        return;
      }
      y.value = withTiming(400, {duration: 100});
      if (config !== null && config !== undefined) {
        const mode = handleGetMode();
        if (mode === 'Dry') {
          setIsDryMode(true);
        } else {
          setIsDryMode(false);
        }
        setCurrentMode(mode);
        setTempValue(config?.O_Ts || 25)
        setTwOut(moreMessage?.iduStatus?.T_wOut || 26)
        setMuteMode(config?.O_mute == '1')
        setOffHome(config?.O_Away == '1')
        setOelec(config?.O_elec)
        setTempMax(parseInt(moreMessage?.modelInfoStr?.O_Ts?.max_value))
        setTempMin(parseInt(moreMessage?.modelInfoStr?.O_Ts?.min_value))
      } else {
        console.log("moreMessage",moreMessage);
        setTempValue(moreMessage?.iduStatus?.O_Ts || 25)
        setTwOut(moreMessage?.iduStatus?.T_wOut || 26)
        setMuteMode(moreMessage?.iduStatus?.O_mute === '1')
        setOffHome(moreMessage?.iduStatus?.O_Away === '1')
        setOelec(moreMessage?.iduStatus?.O_elec)
        try {
          let mode = modeType[Object.keys(modelInfoStr?.settingModel)[0]].mode || 'Auto';
          setCurrentMode(mode);
        } catch (error) {
          setCurrentMode('Auto')
        }
        setTempMax(parseInt(moreMessage?.modelInfoStr?.O_Ts?.max_value))
        setTempMin(parseInt(moreMessage?.modelInfoStr?.O_Ts?.min_value))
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
            y.value = gestureState.dy + 400;
          }
        } else if (panelMode === 1) {
          if (gestureState.dy > -50 && gestureState.dy < 300) {
            y.value = gestureState.dy + 150;
          }
        } else {
          if (gestureState.dy > -20 && gestureState.dy < 400) {
            y.value = gestureState.dy;
          }
        }
      },
      onPanResponderRelease: (_e, gestureState) => {
        if (panelMode === 0) {
          if (gestureState.dy < -50) {
            y.value = withTiming(150, {duration: 200});
            setPanelMode(1);
          } else {
            y.value = withTiming(400, {duration: 200});
            setPanelMode(0);
          }
        } else if (panelMode === 1) {
          if (gestureState.dy > 50) {
            y.value = withTiming(400, {duration: 200});
            setPanelMode(0);
          } else {
            y.value = withTiming(150, {duration: 200});
            setPanelMode(1);
          }
        } else {
          if (gestureState.dy > 200) {
            y.value = withTiming(400, {duration: 200});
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
                <Text style={style.SheetTitle}>{title || ''}</Text>
              </Center>
              <Box flex={1} />
            </Flex>
            <Center mt={'18px'}>
              <Text style={style.RoomTitle}>室外温度</Text>
            </Center>
            <Center mt={'8px'}>
              <HStack justifyContent={'center'} alignContent={'center'}>
                <Temperature height={18} width={18} />
                <Center mt={'-4px'}>
                  <Text style={style.RoomTitle}>{roomTemp}</Text>
                </Center>
              </HStack>
            </Center>
            <Center w="100%" h="300px"   rounded="md">
                <VStack space={2} alignItems="center"> 
                    <Center >
                    
                        <Image  resizeMode="cover" source={FloorOpen} />
                        
                        <Text allowFontScaling={false} style={style.text}>设定出水温度</Text>
                        <Text allowFontScaling={false} style={tempUnit === 'C'?style.textTemp:style.textTempF}>{`${getRoomTempTian(tempValue)}`}</Text>
                    
                    
                    </Center>
                    <Center  mt={-8}>
                        <HStack style={style.flexBox}>
                        <Thermometer color={'#6B7583'}/>
                        <Text style={style.state}>实际出水温度</Text>
                        <Text style={style.state}>{getRoomTempTian(TwOut)}</Text>
                     
                        </HStack>
                    
                    
                    </Center>
                    <Center ml={4} mr={4} mt={-2} >
                        <HStack >
                            <Pressable
                            onPress={() => {
                              if(!offHome){
                                const result = parseFloat(tempValue) - tempStep;
                                setNowTemp(result)
                              }
                            }}>
                                <Minus style={style.avatarImage} color={ '#141923'} />
                            </Pressable>
                                <Box flex={1} px={2} >
                                    <Slider
                                        value={tempValue}
                                        onValueChange={value => {
                                          setNowTemp(value)}}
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
                                        disabled={offHome}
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
                                  if(!offHome){
                                    const result = parseFloat(tempValue) + tempStep;
                                    setNowTemp(result)
                                  }
                            }}>
                            <Plus style={style.avatarImage} color={ '#141923'} />
                            </Pressable>
                        </HStack>
                    </Center>
                </VStack>
            </Center>
            <Box h={350} />
            <Animated.View
              style={{
                ...style.ControlPanel,
                transform: [{translateY: y}],
              }}>
              <Box {...panResponder.panHandlers}>
                <Center pt={2}>
                  <Box
                    height={'4px'}
                    bg={'rgba(227, 232, 239, 1)'}
                    width={'40px'}
                    rounded={'full'}
                  />
                </Center>
              </Box>
              <Center h="50px" bg={'#FFFFFF'} rounded="12"  mt={2} ml={4} mr={4}>
                        <HStack
                            w="100%"
                            alignItems="center"
                            justifyContent="space-between">
                            <HStack space={2} alignItems="center" pl={4}>
                                <Center ml={2}>
                                    <HomeLine color={'rgba(229, 31, 28, 1)'}/>
                                </Center>
                                <Center ml={1}>
                                    <Text allowFontScaling={false} style={style.travel}>离家模式</Text>
                                </Center>
                            
                            </HStack>
                            <Center pr={4}>
                                <Switch
                                    style={style.switchStyle}
                                    color="rgba(229, 31, 28, 1)"
                                    checked={offHome}
                                    // disabled={!(currentMode === 'Heat' || currentMode === 'WarmHeat')}
                                    onChange={c => {
                                      if(c){
                                        setNowTemp(25)
                                      }
                                      setOffHome(c)
                                        // MuteModeConLive(c)
                                    }}
                                />
                            </Center>
                        </HStack>
                        
                </Center>
                <Center h="50px" bg={'#FFFFFF'} rounded="12"  mt={2}  ml={4} mr={4}>
                    <HStack
                        w="100%"
                        alignItems="center"
                        justifyContent="space-between">
                        <HStack space={2} alignItems="center" pl={4}>
                            <Center ml={2}>
                                <Microphone color={'rgba(229, 31, 28, 1)'}/>
                            </Center>
                            <Center ml={1}>
                                <Text allowFontScaling={false} style={style.travel}>静音模式</Text>
                            </Center>
                        
                        </HStack>
                        <Center pr={4}>
                            <Switch
                                style={style.switchStyle}
                                color="rgba(229, 31, 28, 1)"
                                checked={muteMode}
                                onChange={c => {
                                  setMuteMode(c)
                                
                                }}
                            />
                        </Center>
                    </HStack>
                    
                </Center>
                {
                        moreMessage?.modelInfoStr?.O_elec && 
                        <Center h="50px" bg={'#FFFFFF'} rounded="12" mt={2} ml={4} mr={4}>
                        <HStack
                            w="100%"
                            alignItems="center"
                            justifyContent="space-between">
                            <HStack space={2} alignItems="center" pl={4}>
                                <Center ml={2}>
                                    <Credit color={'rgba(229, 31, 28, 1)'}/>
                                </Center>
                                <Center ml={1}>
                                    <Text allowFontScaling={false} style={style.travel}>电加热</Text>
                                </Center>
                            </HStack>
                          
                            <Center pr={4}>
                                <Pressable onPress={()=>{ setHeatingMode(Oelec == '0'?'智能温控':'水温优先'); setOpenStepModal(true); }}>
                                <HStack space={2} alignItems="center" pl={4}>
                                    <Text style={{ color: '#6B7583',fontSize: 16 }}>{Oelec == '0'?'智能温控':'水温优先'}</Text>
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
              <Center mt={panelMode > 0 ? 1 : 10}>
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
              { openStepModal && (
                    <BlurView
                        style={style.absolute}
                        blurType="light"
                        blurAmount={5}
                        reducedTransparencyFallbackColor="white"
                    />
                )}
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
                                <Text style={style.ModalTitle}>电加热</Text>
                            </Center>
                            <Box flex={0.5} />
                        </Flex>
                        <Modal.Body>
                            <Center>
                                <VStack>
                                    <Text style={style.SelectTitle}>请选择电加热模式</Text>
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
                                    <Text style={style.SelectTitleSmall}>{heatingMode === '智能温控' ? '电加热根据室外温度及水温需求自动启停': '电加热仅根据水温需求自动启停，优先保证水温稳定性，会增加耗电量'}</Text>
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
                                      
                                        setOpenStepModal(false);
                                    }}>
                                    <Center>
                                        <Text style={style.ModalCancelText}>取消</Text>
                                    </Center>
                                </Button>
                                <Spacer />
                                <Button
                                    bg={'rgba(229, 31, 28, 1)'}
                                    _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                                    style={{width: 120, height: 50}}
                                    rounded={'full'}
                                    onPress={() => {
                                      setOelec(heatingMode === '智能温控'?0:1)
                                      setOpenStepModal(false);
                                    }}>
                                    <Center>
                                        <Text style={style.ModalSubmitText}>确定</Text>
                                    </Center>
                                </Button>
                            </HStack>
                        </Center>
                    </Modal.Content>
                </Modal>
            </Animated.View>
          </Center>
        </Actionsheet.Content>
      </Actionsheet>
    );
  };
  
  const style = StyleSheet.create({
    ModalSubmitText:{
      fontSize: 16,
      fontWeight: '600',
      fontFamily: 'PingFang SC',
      color: '#fff',
  },
    ModalTitle:{
      fontSize: 16,
      lineHeight: 20,
      fontWeight: '600',
      fontFamily: 'PingFang SC',
      color: '#000',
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
    lineHeight:20,
    marginTop:20,
},
ModalCancelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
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
    SheetTitle: {
      color: 'rgba(20, 25, 35, 1)',
      fontSize: 16,
      fontWeight: '500',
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
    RoomTitle: {
      color: 'rgba(20, 25, 35, 1)',
      fontSize: 18,
      fontWeight: '500',
    },
    ControlPanel: {
      width: '100%',
      backgroundColor: 'rgba(248,250,252, 1)',
      height: 700,
      position: 'absolute',
      bottom: 0,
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
    travel: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#000',
    },
    AboveText: {
      fontSize: 12,
      lineHeight: 16,
      fontWeight: '500',
      fontFamily: 'PingFang SC',
      color: '#fff',
      textAlign: 'center',
    },
    AboveTextContainer: {
      borderRadius: 4,
      backgroundColor: '#5279ff',
      flex: 1,
      width: '100%',
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    avatarImage: {
      width: 18,
      height: 18,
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
  });
  
  export default ModeActionSheetOut;
  