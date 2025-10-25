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
  ScrollView,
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
import HomeIcon1 from '../Icon/Icon1.svg';
import HomeIcon8 from '../Icon/Icon8.svg';
import HomeIcon4 from '../Icon/Icon4.svg';
import HomeIcon5 from '../Icon/Icon5.svg';
import HomeIcon6 from '../Icon/Icon9.svg';
import HomeIcon7 from '../Icon/Icon10.svg';
import HomeIcon12 from '../Icon/Icon12.svg';
import HomeIcon11 from '../Icon/Icon11.svg';
import HomeIcon13 from '../Icon/Icon13.svg';
import HomeIcon14 from '../Icon/Icon14.svg';
import Close from '../Icon/Close.svg';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {
  convertTemperature,
  modeName,
  modeType,
  settingConvert,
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

const SelectHomeFunctionPage: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {noticeNum} = useSelector(state => state.Upgrade);
  const {homeScreenList} = useSelector(state => state.Control);
  const [MineTestingSum, setMineTestingSum] = useState({
    MessageCenter: 0,
  });
  const {currentHouseId, userPreferences} = useSelector(state => state.Mine);

  const [modelInfoStr, setModelInfoStr] = useState('');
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
  const tempPickerRef = useSharedValue(0);
  const userUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';

  const bottomY = getBottom();
  const bottomPadding = getPadding();
  const tabBarHeight = useBottomTabBarHeight();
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

  const selectItem = type => {
    // 打开下拉框
    console.log('type', type);
    dispatch({
      type:'Scenes/updateState',
      payload:{
        SelectItemType:type
      }
    })
    navigation.navigate('SelectTypePage')
  };

 
  const getOption = value => {
    return value ? '开' : '关';
  };

  const getModeIcon = props => {
    let mode = 'Auto';
    try {
      mode =
        modeType[Object.keys(modelInfoStr?.settingModel)[0]].mode || 'Auto';
    } catch (error) {
      mode = 'Auto';
    }
    if (modelInfoStr?.settingModel) {
      Object.keys(modelInfoStr?.settingModel).forEach(key => {
        // if (
        //   roomConfig?.mode?.toString() ===
        //   modelInfoStr?.settingModel[key]?.toString()
        // ) {
        //   mode = modeType[key].mode;
        // }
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
          <Text style={style.ModeSheetSubText}>{getOption(1)}</Text>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };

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
                <Text style={style.titleStyle}>{'选择功能'}</Text>
              </Center>
              <Box flex={1} />
            </HStack>
          </VStack>
          <ScrollView>
<Pressable
                onPress={() => {
                  selectItem('Aux_onoff__idcb');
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
                        <Pressable><HomeIcon8/></Pressable>
                      </Center>
                    </HStack>
                    <Center flex={1} pl={4}>
                      <Text style={style.zoneLabel}>开关</Text>
                     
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
              <Pressable
                onPress={() => {
                  selectItem('T_set');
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
                        <Pressable><HomeIcon1/></Pressable>
                      </Center>
                    </HStack>
                    <Center flex={1} pl={4}>
                      <Text style={style.zoneLabel}>温度设置</Text>
                     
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
              {/* <Pressable
                onPress={() => {
                  selectItem('hum');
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
                        <Pressable><HomeIcon4/></Pressable>
                      </Center>
                    </HStack>
                    <Center flex={1} pl={4}>
                      <Text style={style.zoneLabel}>湿度值</Text>
                     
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
            </Pressable> */}
              <Pressable
                onPress={() => {
                  selectItem('I_fan');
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
                        <Pressable><HomeIcon6/></Pressable>
                      </Center>
                    </HStack>
                    <Center flex={1} pl={4}>
                      <Text style={style.zoneLabel}>风速</Text>
                     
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
              {/* <Pressable
                onPress={() => {
                  selectItem('co2');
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
                        <Pressable><HomeIcon7/></Pressable>
                      </Center>
                    </HStack>
                    <Center flex={1} pl={4}>
                      <Text style={style.zoneLabel}>二氧化碳</Text>
                     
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
            </Pressable> */}
             {/* <Pressable
                onPress={() => {
                  selectItem('tvoc');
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
                        <Pressable><HomeIcon11/></Pressable>
                      </Center>
                    </HStack>
                    <Center flex={1} pl={4}>
                      <Text style={style.zoneLabel}>TVOC</Text>
                     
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
            </Pressable> */}
              <Pressable
                onPress={() => {
                  selectItem('I_mode');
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
                        <Pressable><HomeIcon12/></Pressable>
                      </Center>
                    </HStack>
                    <Center flex={1} pl={4}>
                      <Text style={style.zoneLabel}>工作模式</Text>
                     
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
              <Pressable
                onPress={() => {
                  selectItem('error');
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
                        <Pressable><HomeIcon13/></Pressable>
                      </Center>
                    </HStack>
                    <Center flex={1} pl={4}>
                      <Text style={style.zoneLabel}>内机故障</Text>
                     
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
              {/* <Pressable
                onPress={() => {
                  selectItem('hcho');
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
                        <Pressable><HomeIcon14/></Pressable>
                      </Center>
                    </HStack>
                    <Center flex={1} pl={4}>
                      <Text style={style.zoneLabel}>甲醛</Text>
                     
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
            </Pressable> */}
          </ScrollView>
           
        </View>
      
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

export default SelectHomeFunctionPage;
