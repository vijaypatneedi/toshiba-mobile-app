import {
  Actionsheet,
  Box,
  Button,
  Center,
  Divider,
  FlatList,
  Flex,
  HStack,
  Menu,
  Pressable,
  VStack,
} from 'native-base';
import React, {useEffect, useState} from 'react';
import {
  Dimensions,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text as AText,
  View,
} from 'react-native';
import Text from '../../../utils/Text';
import {PickerView, Switch} from '@ant-design/react-native';
import {useDispatch, useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import Notification from '../../HomeScreen/icon/Notification.svg';
import HouseSelector from '../../components/HouseSelector';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeIcon1 from '../Icon/bed.svg';
import HomeIcon2 from '../Icon/Icon.svg';
import HomeIcon3 from '../Icon/Icon2.svg';
import HomeIcon4 from '../Icon/Icon3.svg';
import Close from '../Icon/Close.svg';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {
  convertTemperature,
  modeName,
  modeType,
  settingConvert,
  settingConvertTian,
} from '../../../utils/util';
import Auto from '../../HomeScreen/icon/ControlPanel/Auto.svg';
import Cold from '../../HomeScreen/icon/ControlPanel/Cold.svg';
import Dry from '../../HomeScreen/icon/ControlPanel/Dry.svg';
import Heat from '../../HomeScreen/icon/ControlPanel/Heat.svg';
import Setting from '../../HomeScreen/icon/ControlPanel/Setting.svg';
import Warm from '../../HomeScreen/icon/ControlPanel/Warm.svg';
import WarmHeat from '../../HomeScreen/icon/ControlPanel/WarmHeat.svg';
import Wind from '../../HomeScreen/icon/ControlPanel/Wind.svg';
import TimerUpDown from '../Icon/Solid.svg';
import SwitchOn from '../Icon/switch.svg';
import SwitchOff from '../Icon/switchOff.svg';
import Animated, {useSharedValue, withTiming} from 'react-native-reanimated';
import {Slider} from '@miblanchard/react-native-slider';
import Plus from '../../HomeScreen/icon/Plus.svg';
import Minus from '../../HomeScreen/icon/Minus.svg';
import ThermostatIcon from '../../HomeScreen/icon/ThermostatIcon.svg';
import { parseLinkageModels } from '../../../utils/ModeConflict';

const getNoticeDot = noticeNum => {
  return noticeNum > 0 ? <Box style={style.NotificationDot} /> : null;
};
const getBottom = () => {
  return Platform.OS === 'ios' ? 120 : 70;
};
const getPadding = () => {
  return Platform.OS === 'ios' ? 180 : 118;
};
const getTemp = (
  min: number = 16,
  max: number = 32,
  scale: '0.5' | '1.0' = '1.0',
  unit: 'c' | 'f' = 'c',
) => {
  const temp = [];
  const step = scale === '0.5' ? 0.5 : 1;
  if (unit === 'f') {
    for (
      let i = convertTemperature(min, 'f', scale);
      i <= convertTemperature(max, 'f', scale);
      i = i + step
    ) {
      temp.push({label: i, value: i});
    }
  } else {
    for (let i = min; i <= max; i = i + step) {
      temp.push({label: i, value: i});
    }
  }

  return temp;
};
export const ModeIcon = {
  Auto: <Auto height={16} width={16} color={'rgba(229, 31, 28, 1)'} />,
  Cold: <Cold height={16} width={16} color={'rgba(0, 100, 209, 1)'} />,
  Dry: <Dry height={16} width={16} color={'rgba(100, 180, 225, 1)'} />,
  RH: <Dry height={16} width={16} color={'rgba(100, 180, 225, 1)'} />,
  Heat: <Heat height={16} width={16} color={'rgba(235, 114, 11, 1)'} />,
  Setting: <Setting height={16} width={16} color={'rgba(42, 71, 230, 1)'} />,
  Warm: <Warm height={16} width={16} color={'rgba(229, 31, 28, 1)'} />,
  WarmHeat: <WarmHeat height={16} width={16} color={'rgba(249, 58, 58, 1)'} />,
  Wind: <Wind height={16} width={16} color={'rgba(80, 190, 190, 1)'} />,
};

const SelectHomePage: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {noticeNum} = useSelector(state => state.Upgrade);
  const {homeScreenList,gatewayStateInfoListMore} = useSelector(state => state.Control);
  const {DeviceStatusFlag,OneKeyExecFlag,SelectConfigStr,SelectExecDevice} = useSelector(state => state.Scenes);
  const [MineTestingSum, setMineTestingSum] = useState({
    MessageCenter: 0,
  });
  const {currentHouseId, userPreferences} = useSelector(state => state.Mine);
  const [showDropDown, setShowDropDown] = useState(false);
  const [modelInfoStr, setModelInfoStr] = useState({});
  const [pickerValue, setPickerValue] = useState([
    userPreferences?.temperatureUnit === 'f' ? 79 : 26,
  ]);
  const tempData = getTemp(
    modelInfoStr?.temperatureModel?.min_value,
    modelInfoStr?.temperatureModel?.max_value,
    userPreferences?.temperatureUnitScale,
    userPreferences?.temperatureUnit,
  );
  const [showTempPicker, setShowTempPicker] = useState(false);
  const [showTempPickerRef, setShowTempPickerRef] = useState(false);
  const [tempValue, setTempValue] = useState(0);
  const tempPickerHeight = useSharedValue(0);

  const userUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';

  const bottomY = getBottom();
  const bottomPadding = getPadding();
  const tabBarHeight = useBottomTabBarHeight();
  const [config, setConfig] = useState({});

  const [OnOff, setOnOff] = useState(0); // 开关
  const [temperature, setTemperature] = useState(0); // 温度
  const [lock_R, setLock_R] =useState(0) // 童锁
  const [I_sterilize, setI_sterilize] = useState(0); //除菌

  const [selectItemFan, setSelectItemFan] = useState({});
  const [selectItemFanMode, setSelectItemFanMode] = useState({});


  const getShowTempPicker = value => {
    return value ? 216 : 0;
  };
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
  useEffect(() => {
    setConfig(SelectConfigStr);
    if(SelectConfigStr && Object.keys(SelectConfigStr).length > 0){
      
    setOnOff(SelectConfigStr?.['Aux_onoff__idcb'] || OnOff)
    setTempValue((selectItemFan?.extraInfoStr && JSON.parse(selectItemFan?.extraInfoStr)?.C_Tier == 5 && SelectConfigStr?.fan !== 0) ? SelectConfigStr?.fan -29 :SelectConfigStr?.fan)
    setPickerValue([SelectConfigStr?.temperature] )
    setLock_R(SelectConfigStr?.lock_R)
    setI_sterilize(SelectConfigStr?.I_sterilize)
    }
  
    
  }, [SelectConfigStr,selectItemFan]);
  const [settingModelV2ListMore,setSettingModelV2ListMore] = useState({});
  const fetchSettingModel = async (item) => {

    if (JSON.parse(item?.modelInfoStr)?.settingModelV2 && gatewayStateInfoListMore && item?.snCode && currentHouseId!==null) {
      const result = await parseLinkageModels(JSON.parse(item?.modelInfoStr)?.settingModelV2, item?.snCode, currentHouseId, item,gatewayStateInfoListMore);
      console.log('result',item?.roomId,result);
      return result;
    }
  };
 useEffect(() => {
  console.log('SelectExecDevice',SelectExecDevice);
  
  const initSettings = async () => {
    if (!SelectExecDevice || Object.keys(SelectExecDevice).length === 0) {
      return;
    }

    for (const item of homeScreenList) {
      if (item.roomId === SelectExecDevice.roomId) {
        try {
          const settingModelV2ListMore = await fetchSettingModel(item);
          
          // 批量更新状态（可以使用一个 useEffect来统一处理）
          setModelInfoStr(JSON.parse(item.modelInfoStr));
          setConfig({ ...SelectExecDevice });
    
          setSelectItemFan(item)
          setShowDropDown(true);
          
          if (settingModelV2ListMore?.configValue) {
            setSettingModelV2ListMore({ ...settingModelV2ListMore.configValue });
          }
          
          break; // 如果 roomId 唯一，找到后即可退出循环
        } catch (error) {
          console.error('Error fetching setting model:', error);
        }
      }
    }
  };

  initSettings();
}, [SelectExecDevice]);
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

  const selectItem = async type => {
    // 打开下拉框
    console.log('type', type);
    setSelectItemFan(type)
    setConfig({...config,roomId:type?.roomId,roomName:type?.roomName})
    setModelInfoStr(JSON.parse(type?.modelInfoStr));
    setShowDropDown(true);
    const settingModelV2ListMore = await fetchSettingModel(type)
    setSettingModelV2ListMore({...settingModelV2ListMore?.configValue})
    setConfig({...config,roomId:type?.roomId,roomName:type?.roomName,mode:Object.values({...settingModelV2ListMore?.configValue})[0]})
  };
  const getIcon = item => {
    const icons = [HomeIcon2, HomeIcon3, HomeIcon4];
    return icons[item % 3];
  };
  const closeModeSheet = () => {
    setShowDropDown(false);
  };
  const getOption = value => {
    return value ? '开' : '关';
  };
  const getFanOption = value => {
    if(selectItemFan?.extraInfoStr && JSON.parse(selectItemFan?.extraInfoStr)?.C_Tier == 5){
      return value === 0 ? '自动' :  value + 29;
    }else{
      return value === 0 ? '自动' : value === 1 ? '高风' : value === 2 ? '中风' : value === 3 ? '低风' : value;
    }
  };
  const getModeIcon = props => {
    let mode = 'Auto';
    try {
      mode =
        modeType[Object.keys(settingModelV2ListMore)[0]].mode || 'Auto';
    } catch (error) {
      mode = 'Auto';
    }
    if (settingModelV2ListMore) {
      Object.keys(settingModelV2ListMore).forEach(key => {
        if (
          config?.mode?.toString() ===
          settingModelV2ListMore[key]?.toString()
        ) {
          mode = modeType[key].mode;
        }
      });
    }
    
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          {ModeIcon[mode]}
          <Center ml={1}>
            <Text style={style.ModeSheetSubText}>{modeName[mode]}</Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };

  const getModeIconOnOff = props => {
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          <Text style={style.ModeSheetSubText}>{getOption(OnOff)}</Text>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };
   const getModeIconOnOffLock = props => {
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          <Text style={style.ModeSheetSubText}>{getOption(lock_R)}</Text>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };
  //除菌
   const getModeIconOnOffClean = props => {
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          <Text style={style.ModeSheetSubText}>{getOption(I_sterilize)}</Text>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };

  const submit = ()=>{
    // 关闭功能选择
    console.log(config);
    let result = {
      ...config,
      fan: selectItemFan?.extraInfoStr && JSON.parse(selectItemFan?.extraInfoStr)?.C_Tier == 5? (tempValue?tempValue + 29:0) : tempValue,
      temperature:pickerValue[0],
      'Aux_onoff__idcb':OnOff,
      lock_R:lock_R,
      I_sterilize:I_sterilize,
      mode:config?.mode || Object.values(settingModelV2ListMore)[0],
    }
    console.log(result);
    dispatch({
      type:'Scenes/updateState',
      payload:{
        SelectConfigStr:result,
      }
    })
    setSelectItemFan({})
    navigation.goBack(-2)
    
  }
    useEffect(() => {
      
      if (!(SelectConfigStr && Object.keys(SelectConfigStr).length > 0)) {
            
     
        
        // 修正初始值
        let correctedFanValue = 0;
       
      console.log('SelectConfigStr',correctedFanValue);
      setTempValue(correctedFanValue);
    }
  }, [selectItemFan]);
  return (
    <LinearGradient
      colors={['rgba(194, 17, 19, .9)', 'rgba(229, 31, 28, .9)']} // 渐变颜色数组，可以根据需求调整
      start={{x: 0.5, y: 0}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
      end={{x: 0.5, y: 1}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
      style={style.Container} // 样式
    >
      <SafeAreaView style={style.container}>
        <View style={style.BgCircle} />
        <View style={style.BgCircleSmall} />
        <View style={style.TopBar}>
          <HouseSelector />
          <HStack space={'2'}>
            <Pressable
              onPress={() => {
                // dispatch({
                //   type: 'Upgrade/updateState',
                //   payload: {HomeVisible: 'ScensAdd'},
                // });
                navigation.navigate('MessageCenter');
                handleTabPress('MessageCenter');
              }}>
              <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                <Center>
                  {getNoticeDot(noticeNum)}
                  <Notification height={24} width={24} />
                </Center>
              </Box>
            </Pressable>
          </HStack>
        </View>
        <View
          style={{
            ...style.BottomContainer,
            top: bottomY,
            paddingBottom: bottomPadding,
          }}>
          <VStack space={2} alignItems="center">
            <HStack
              w="100%"
              alignItems="center"
              padding="16px"
              paddingBottom="0px">
              <Box flex={1}>
                <Pressable
                  onPress={() => {
                    navigation.goBack();
                  }}>
                  <MaterialCommunityIcons
                    name={'chevron-left'}
                    color={'#000'}
                    size={24}
                  />
                </Pressable>
              </Box>
              <Center zIndex={-1} flex={1}>
                <Text style={style.titleStyle}>{DeviceStatusFlag?'选择房间设备':'控制房间设备'}</Text>
              </Center>
              <Box flex={1} />
            </HStack>
          </VStack>
          <FlatList
            data={homeScreenList}
            keyExtractor={item => String(item.roomId)}
            horizontal={false}
            numColumns={1}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: Math.max(tabBarHeight + 60, 200),
              paddingHorizontal: 4,
            }}
            renderItem={({item, index}) => (
              <Pressable
                onPress={() => {
                  if(!DeviceStatusFlag || OneKeyExecFlag){
                    selectItem(item);
                  }else{
                    dispatch({
                      type:'Scenes/updateState',
                      payload:{
                        DiySelectDeviceId:item,
                      }
                    })
                    navigation.navigate('SelectHomeFunctionPage')
                  }
                }}
                w="auto"
                ml={'16px'}
                mr={'16px'}
                mt={'10px'}
                mb="2px">
                <Center h="16" bg={'#FFFFFF'} rounded="16">
                  <HStack
                    w="100%"
                    alignItems="center"
                    justifyContent="space-between">
                    <HStack space={4} alignItems="center" pl={4}>
                      <Center ml={2}>
                        <Pressable>{getIcon(index)}</Pressable>
                      </Center>
                    </HStack>
                    <Center flex={1} pl={4}>
                      <Text style={style.zoneLabel}>{item.roomName}</Text>
                      <Text
                        style={
                          item.iduState === '0'
                            ? {...style.zoneLabelSmall}
                            : {...style.zoneLabelSmall, color: '#1BAF2D'}
                        }>
                        {item.iduState === '0' ? '离线' : '在线'}
                      </Text>
                    </Center>
                    <Center pr={4}>
                      <MaterialCommunityIcons
                        name={'chevron-right'}
                        color={'#000'}
                        size={24}
                      />
                    </Center>
                  </HStack>
                </Center>
              </Pressable>
            )}
          />
        </View>
        <Actionsheet
          isOpen={showDropDown}
          _backdrop={{bg: 'transparent'}}
          onClose={() => setShowDropDown(false)}>
          <Actionsheet.Content
            maxHeight={'780'}
            bg={'#fff'}
            px={0}
            py={0}
            _dragIndicator={{bg: 'rgba(227, 232, 239, 1)'}}>
            <Center w={'100%'}>
              <Flex
                direction="row"
                justifyContent={'space-between'}
                px={'24px'}
                pb={'16px'}
                borderBottomColor={'rgba(227, 232, 239, 1)'}
                borderStyle={'solid'}
                borderBottomWidth={1}>
                <Pressable flex={1} onPress={closeModeSheet}>
                  <Close />
                </Pressable>
                <Center flex={1}>
                  <Text style={style.SheetTitle}>选择功能</Text>
                </Center>
                <Box flex={1} />
              </Flex>
              <Box h={'700px'} pt={'18px'}>
                {
                  modelInfoStr['Aux_onoff__idcb'] && 
                   <HStack
                  px={'18px'}
                  w={Math.round(Dimensions.get('window').width * 0.9)}
                  h={'48px'}
                  bg={'rgb(243,243,245)'}
                  borderRadius={12}
                  justifyContent={'space-between'}
                  alignItems={'center'}>
                  <Text style={style.ModeSheetText}>开关</Text>
                  <HStack
                    h={'48px'}
                    alignItems={'center'}
                    justifyContent={'flex-end'}>
                    <Menu
                      w="240"
                      borderRadius={16}
                      mt={2}
                      mr={'-18px'}
                      placement="bottom right"
                      bg={'rgb(243,243,245)'}
                      trigger={triggerProps => getModeIconOnOff(triggerProps)}>
                      <Menu.Item my={1} onPress={() => {setOnOff(1)}}>
                         <HStack justifyContent="space-between" w="100%">
                          <HStack space={2} alignItems="center">
                            <SwitchOn />
                            <Text style={{color:'#000'}} allowFontScaling={false}>{'开'}</Text>
                          </HStack>    
                          { OnOff === 1? <ThermostatIcon />:null }
                         </HStack>
                        
                      </Menu.Item>
                      <Divider w="100%" bg={'rgb(237,237,241)'} />
                      <Menu.Item my={1} onPress={() => {setOnOff(0)}}>
                        <HStack justifyContent="space-between" w="100%">
                          <HStack space={2} alignItems="center">
                            <SwitchOff />
                            <Text style={{color:'#000'}} allowFontScaling={false}>{'关'}</Text>
                          </HStack>    
                          { OnOff === 0? <ThermostatIcon />:null }
                         </HStack>
                       
                      </Menu.Item>
                    </Menu>
                  </HStack>
                </HStack>
                }
               
                <Pressable
                  onPress={() => {
                    tempPickerHeight.value = withTiming(
                      showTempPicker ? 0 : 216,
                      {duration: 300},
                    );
                    setShowTempPicker(!showTempPicker);
                  }}>
                  <HStack
                    mt={2}
                    px={'18px'}
                    w={Math.round(Dimensions.get('window').width * 0.9)}
                    h={'48px'}
                    bg={'rgb(243,243,245)'}
                    borderRadius={12}
                    justifyContent={'space-between'}
                    alignItems={'center'}>
                    <Text style={style.ModeSheetText}>{`温度设置`}</Text>
                    <HStack h={'48px'} alignItems={'center'}>
                      <Center
                        marginRight={2}
                        borderRadius={12}
                        bg={'rgba(227, 232, 239, 1)'}
                        w={'53px'}
                        h={'32px'}
                        _text={{color: 'rgba(107, 117, 131, 1)', fontSize: 16}}>
                        {`${pickerValue[0]}°${userUnit}`}
                      </Center>
                      <TimerUpDown />
                    </HStack>
                  </HStack>
                </Pressable>
                <Animated.View
                  style={{
                    marginTop: 8,
                    width: Math.round(Dimensions.get('window').width * 0.9),
                    height: tempPickerHeight,
                    backgroundColor: 'rgb(243,243,245)',
                    borderRadius: 12,
                    overflow: 'hidden',
                  }}>
                  <PickerView
                    styles={{
                      wrappper: {backgroundColor: 'transparent'},
                      wheelWrapper: {backgroundColor: 'transparent'},
                      maskMiddle: {
                        backgroundColor: 'rgba(151, 163, 180, .2)',
                      },
                    }}
                    renderMaskBottom={() => (
                      <View
                        style={{
                          flex: 1,
                          backgroundColor: 'transparent',
                        }}
                      />
                    )}
                    itemHeight={46}
                    itemStyle={{
                      lineHeight: 23,
                      textAlignVertical: 'center',
                      fontSize: 23,
                    }}
                    renderMaskTop={() => (
                      <View
                        style={{
                          flex: 1,
                          backgroundColor: 'transparent',
                        }}
                      />
                    )}
                    data={tempData}
                    cols={1}
                    value={pickerValue}
                    onChange={value => {
                      setPickerValue(value);
                    }}
                    style={{
                      height: getShowTempPicker(showTempPicker),
                      width: '100%',
                    }}
                  />
                </Animated.View>
                <HStack
                  mt={showTempPicker ? 2 : 0}
                  px={'18px'}
                  w={Math.round(Dimensions.get('window').width * 0.9)}
                  h={'48px'}
                  bg={'rgb(243,243,245)'}
                  borderRadius={12}
                  justifyContent={'space-between'}
                  alignItems={'center'}>
                  <Text style={style.ModeSheetText}>工作模式</Text>
                  <Menu
                    w="240"
                    borderRadius={16}
                    mt={2}
                    mr={'-18px'}
                    placement="bottom right"
                    bg={'rgb(243,243,245)'}
                    trigger={triggerProps => getModeIcon(triggerProps)}>
                    {settingModelV2ListMore && Object.keys(settingModelV2ListMore).length > 0 &&
                  Object.keys(settingModelV2ListMore)?.map(
                        (item, index) => {
                         const itemInfo =  settingConvert(item);
                          console.log(settingModelV2ListMore);
                          
                          return (
                            itemInfo && (
                              <>
                                {index > 0 ? (
                                  <Divider w="100%" bg={'rgb(237,237,241)'} />
                                ) : null}
                                <Menu.Item
                                  my={1}
                                  onPress={() => {
                                    const newConfig = {
                                        ...config,
                                        mode: settingModelV2ListMore[item],
                                    };
                                   
                                    setConfig(newConfig);
                                  }}>
                                     <HStack justifyContent="space-between" w="100%">
                                      <HStack space={2} alignItems="center">
                                         {ModeIcon[itemInfo?.mode]}
                                          <Text style={{color:'#000'}} allowFontScaling={false}>{itemInfo?.name}</Text>
                                      </HStack>    
                                     { config.mode === settingModelV2ListMore[item]? <ThermostatIcon />:null }
                                    </HStack>
                                 
                                   
                                </Menu.Item>
                              </>
                            )
                          );
                        },
                      )
                    }
                  </Menu>
                </HStack>
                {
                  config?.mode !== settingModelV2ListMore['floorMode'] &&
                   <Pressable
                  onPress={() => {
                    
                    setShowTempPickerRef(!showTempPickerRef);
                  }}>
                  <HStack
                    mt={2}
                    px={'18px'}
                    w={Math.round(Dimensions.get('window').width * 0.9)}
                    h={'48px'}
                    bg={'rgb(243,243,245)'}
                    borderRadius={12}
                    justifyContent={'space-between'}
                    alignItems={'center'}>
                    <Text style={style.ModeSheetText}>风速</Text>
                    <HStack h={'48px'} alignItems={'center'}>
                      <Text style={style.ModeSheetSubText}>{getFanOption(tempValue)}</Text>
                      <TimerUpDown />
                    </HStack>
                  </HStack>
                </Pressable>
                }
               
                <Box
                  
                  style={{
                    marginTop: 8,
                    width: Math.round(Dimensions.get('window').width * 0.9),
                    height: showTempPickerRef ? 100 : 0,  // 结合显示状态
                
                    borderRadius: 12,
                    overflow: 'hidden',
                  }}>
                      <HStack  style={{
                          opacity: showTempPickerRef ? 1 : 0, // 不隐藏，只透明
                          height: showTempPickerRef ? 'auto' : 0, // 可选
                          marginTop: 20
                        }}>       
                          <Pressable
                          onPress={() => {
                            const result = parseFloat(tempValue) - 1;
                            if(result <  0){
                              setTempValue(0);
                            }else{
                              setTempValue(result);
                            }
                          }}>
                          <Minus style={style.avatarImage} color={'#141923'} />
                        </Pressable>
                        <Box flex={1} px={2}>
                          <Slider
                          
                            value={tempValue}
                            onValueChange={value => {
                         
                              setTempValue(value[0]);
                            }}
                            minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
                            maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                            thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                            thumbStyle={{
                              borderColor: 'rgba(229, 31, 28, 1)',
                              borderStyle: 'solid',
                              borderWidth: 1,
                            }}
                            trackStyle={{height: 8, borderRadius: 360}}
                            step={1}
                            maximumValue={selectItemFan?.extraInfoStr && JSON.parse(selectItemFan?.extraInfoStr)?.C_Tier == 5?71 : 3}
                            minimumValue={ 0}
                            renderAboveThumbComponent={(index, value) => {
                              return (
                                <Box
                                  style={{
                                    transform: [
                                      {translateX: value === 0 ? -20.8 : -17.8},
                                      {translateY: 8},
                                    ],
                                  }}>
                                  <Box
                                    style={{
                                      ...style.AboveTextContainer,
                                      backgroundColor: 'rgba(229, 31, 28, 1)',
                                    }}>
                                    <Text style={style.AboveText}>
                                      {`${getFanOption(tempValue)}`}
                                    </Text>
                                  </Box>
                                  {/* <Center>
                                                          <Tippy
                                                              width={16}
                                                              height={8}
                                                              color={'rgba(229, 31, 28, 1)'}
                                                              />
                                                      </Center> */}
                                </Box>
                              );
                            }}
                          />
                        </Box>
                        <Pressable
                          onPress={() => {
                            const result = parseFloat(tempValue) + 1;
                            if(result > (JSON.parse(selectItemFan?.extraInfoStr)?.C_Tier == 5?71 : 3)){
                              setTempValue(JSON.parse(selectItemFan?.extraInfoStr)?.C_Tier == 5?71 : 3);
                            }else{
                              setTempValue(result);
                            }
                          }}>
                          <Plus style={style.avatarImage} color={'#141923'} />
                        </Pressable>
                      </HStack>
                </Box>
                <HStack
                  px={'18px'}
                  w={Math.round(Dimensions.get('window').width * 0.9)}
                  h={'48px'}
                  bg={'rgb(243,243,245)'}
                  borderRadius={12}
                  justifyContent={'space-between'}
                  alignItems={'center'}>
                  <Text style={style.ModeSheetText}>童锁</Text>
                  <HStack
                    h={'48px'}
                    alignItems={'center'}
                    justifyContent={'flex-end'}>
                    <Menu
                      w="240"
                      borderRadius={16}
                      mt={2}
                      mr={'-18px'}
                      placement="bottom right"
                      bg={'rgb(243,243,245)'}
                      trigger={triggerProps => getModeIconOnOffLock(triggerProps)}>
                      <Menu.Item my={1} onPress={() => {setLock_R(1)}}>
                          <HStack justifyContent="space-between" w="100%">
                          <HStack space={2} alignItems="center">
                            <SwitchOn />
                            <Text style={{color:'#000'}} allowFontScaling={false}>{'开'}</Text>
                          </HStack>    
                          { lock_R === 1? <ThermostatIcon />:null }
                         </HStack>
                      </Menu.Item>
                      <Divider w="100%" bg={'rgb(237,237,241)'} />
                      <Menu.Item my={1} onPress={() => {setLock_R(0)}}>
                       <HStack justifyContent="space-between" w="100%">
                          <HStack space={2} alignItems="center">
                            <SwitchOff />
                            <Text style={{color:'#000'}} allowFontScaling={false}>{'关'}</Text>
                          </HStack>    
                          { lock_R === 0? <ThermostatIcon />:null }
                         </HStack>
                      </Menu.Item>
                    </Menu>
                  </HStack>
                </HStack>
                 {/* <HStack
                  mt={2}
                  px={'18px'}
                  w={Math.round(Dimensions.get('window').width * 0.9)}
                  h={'48px'}
                  bg={'rgb(243,243,245)'}
                  borderRadius={12}
                  justifyContent={'space-between'}
                  alignItems={'center'}>
                  <Text style={style.ModeSheetText}>除菌</Text>
                  <HStack
                    h={'48px'}
                    alignItems={'center'}
                    justifyContent={'flex-end'}>
                    <Menu
                      w="240"
                      borderRadius={16}
                      mt={2}
                      mr={'-18px'}
                      placement="bottom right"
                      bg={'rgb(243,243,245)'}
                      trigger={triggerProps => getModeIconOnOffClean(triggerProps)}>
                      <Menu.Item my={1} onPress={() => {setI_sterilize(1)}}>
                        <HStack justifyContent="space-between" w="100%">
                          <HStack space={2} alignItems="center">
                            <SwitchOn />
                            <Text style={{color:'#000'}} allowFontScaling={false}>{'开'}</Text>
                          </HStack>    
                          { I_sterilize === 1? <ThermostatIcon />:null }
                         </HStack>
                      </Menu.Item>
                      <Divider w="100%" bg={'rgb(237,237,241)'} />
                      <Menu.Item my={1} onPress={() => {setI_sterilize(0)}}>
                       <HStack justifyContent="space-between" w="100%">
                          <HStack space={2} alignItems="center">
                            <SwitchOff />
                            <Text style={{color:'#000'}} allowFontScaling={false}>{'关'}</Text>
                          </HStack>    
                          { I_sterilize === 0? <ThermostatIcon />:null }
                         </HStack>
                      </Menu.Item>
                    </Menu>
                  </HStack>
                </HStack> */}
                 <HStack
                  mt={10}
                  px={'18px'}
                  w={Math.round(Dimensions.get('window').width * 0.9)}
                  h={'52px'}
                  bg={'#E51F1C'}
                  borderRadius={25}
                  justifyContent={'space-between'}
                  alignItems={'center'}>
                   <Button
                      bg={'rgba(229, 31, 28, 1)'}
                      _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                      style={{width: '100%', height: 50}}
                      rounded={'full'}
                      onPress={() => {
                          submit()
                      }}>
                      <Center>
                          <Text style={style.ModalSubmitText}>确定</Text>
                      </Center>
                  </Button>
                </HStack>
              </Box>
            </Center>
          </Actionsheet.Content>
        </Actionsheet>
      </SafeAreaView>
    </LinearGradient>
  );
};

const style = StyleSheet.create({
  titleSmallStyle: {
    marginTop: -5,
    fontSize: 8,
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: 'green',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  ModalTitle: {
    fontSize: 18,
    color: '#000',
    textAlign: 'center',
    marginTop: -5,
    fontWeight: 'bold',
  },
  homeNameStyle: {
    fontSize: 16,

    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
  wenduStyle: {
    fontSize: 20,

    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
  iconTrailing: {
    width: 28,
    height: 24,
  },
  text5Typo: {
    color: '#000000',
    textAlign: 'left',
    fontFamily: 'PingFang SC',
  },
  placeholder: {
    fontWeight: '500',
    lineHeight: 28,
    fontSize: 16,
    flex: 1,
  },
  wrapSpaceBlock: {
    paddingVertical: 0,
    paddingHorizontal: 8,
    flexDirection: 'row',
  },
  wrapText: {
    flex: 1,
  },
  input: {
    borderColor: '#d0d5db',
  },
  inputBorder: {
    // marginTop: 8,
    width: '90%',
    // left: 12,
    // right: 12,
    borderWidth: 1,
    borderRadius: 16,
    borderStyle: 'solid',
    padding: 8,
    flexDirection: 'row',
    alignSelf: 'stretch',
    backgroundColor: '#fff',
  },
  label1: {
    fontWeight: '600',
    fontFamily: 'Roobert TRIAL',
    color: 'rgba(194, 17, 19, 1)',
    zIndex: 0,
  },
  checkCircleChild: {
    height: '90%',
    width: '90%',
    top: '5%',
    right: '5%',
    bottom: '5%',
    left: '5%',
    backgroundColor: '#fbfbfb',
  },
  avatarImage: {
    width: 18,
    height: 18,
  },
  ModalSubmitText:{
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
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
  iconcheckCircle: {
    height: '100%',
    top: '0%',
    right: '0%',
    bottom: '0%',
    left: '0%',
    maxWidth: '100%',
    overflow: 'hidden',
    maxHeight: '100%',
    position: 'absolute',
    width: '100%',
  },
  chipLayout: {
    minWidth: 64,
    paddingVertical: 4,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  labelFlexBox: {
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 16,
    flex: 1,
  },
  checkLayout: {
    borderRadius: 100,
    position: 'absolute',
  },
  checkCircle: {
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    zIndex: 1,
  },
  chipInteractive: {
    backgroundColor: '#FFE1DF',
    marginLeft: 4,
    marginTop: 4,
  },
  label2: {
    color: '#252a32',
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  chipInteractive1: {
    backgroundColor: '#edf0f3',
    marginLeft: 4,
    marginTop: 4,
  },
  titleSolidStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    // marginTop:-10,
  },
  timeStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: 'rgba(0, 100, 209, 1)',
    // marginTop:-10,
  },
  SelectStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
    // marginTop:-10,
  },

  SelectStyleAction: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
    // marginTop:-10,
  },
  timeNewStyle: {
    fontSize: 22,
    lineHeight: 28,
    marginTop: 4,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
  startStyle: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
  samllStyle: {
    fontSize: 8,
    fontFamily: 'PingFang SC',
    color: 'rgba(0, 100, 209, 1)',
  },
  nowStyle: {
    fontSize: 12,
    fontFamily: 'PingFang SC',
    color: 'rgba(0, 100, 209, 1)',
    position: 'absolute',
    right: -50,
  },
  switchStyle: {
    transform: [{scaleX: 0.8}, {scaleY: 0.8}],
    width: 60,
  },
  zoneLabel: {
    alignSelf: 'stretch',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  zoneLabelSmall: {
    alignSelf: 'stretch',
    fontSize: 14,
    // lineHeight: 24,
    // fontWeight: "600",
    fontFamily: 'PingFang SC',
    color: '#97A3B4',
    textAlign: 'left',
  },
  titleStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    //   textAlign: 'left',
  },
  container: {
    flex: 1,
  },
  Container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    // justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  BgCircle: {
    position: 'absolute',
    top: -1290,
    left: -2250,
    width: 3000,
    height: 1500,
    backgroundColor: 'transparent',
    borderRadius: 1000,
    borderWidth: 40,
    borderColor: 'rgba(215, 53, 54, 1)',
    borderStyle: 'solid',
  },
  BgCircleSmall: {
    position: 'absolute',
    top: -400,
    left: -800,
    width: 1000,
    height: 500,
    backgroundColor: 'transparent',
    borderRadius: 1000,
    borderWidth: 40,
    borderColor: 'rgba(215, 53, 54, 1)',
    borderStyle: 'solid',
  },
  TopBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 20,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
  NotificationDot: {
    position: 'absolute',
    height: 8,
    width: 8,
    backgroundColor: 'rgba(239, 68, 68, 1)',
    borderRadius: 360,
    right: -4,
    top: 0,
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

  BottomContainer: {
    backgroundColor: 'rgba(237, 240, 243, 1)',
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    borderRadius: 20,
    position: 'absolute',
  },
  SheetTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: 'bold',
  },
  ModeSheetText: {
    fontSize: 16,
    color: 'rgba(37, 42, 50, 1)',
    lineHeight: 48,
  },
  ModeSheetSubText: {
    marginRight: 8,
    fontSize: 16,
    color: 'rgba(107, 117, 131, 1)',
    lineHeight: 48,
    marginTop: Platform.OS === 'android' ? -2 : 0,
  },
});

export default SelectHomePage;
