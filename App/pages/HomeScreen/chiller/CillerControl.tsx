import {
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Heading,
  Input,
  Menu,
  Modal,
  Pressable,
  ScrollView,
  Spacer,
  Toast,
  VStack,
} from 'native-base';
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View, SafeAreaView, Image, Dimensions } from 'react-native';
import Text from '../../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from '@react-native-community/blur';
import {
  appHouseUserDelete,
  appHouseUserNicknameEdit,
} from '../../../services/Mine/Mine';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Notification from '../icon/NoticeBlack.svg';
import Scan from '../icon/Scan.svg';
import Share from '../icon/Share.svg';
import PlusSquare from '../../../static/svg/plus-square.svg';
import MenuIcon from '../icon/MoreBlack.svg';
import RedWarning from './icon/alert-circle.svg';
import Close from './icon/Close.svg';
import Temperature from '../../Scenes/Icon/Temperature.svg';
import ModeCold from './icon/ModeCold.png';
import ModeWarm from './icon/ModeWarm.png';
import Plus from '../icon/Plus.svg';
import Minus from '../icon/Minus.svg';
import { Slider } from '@miblanchard/react-native-slider';
import Animated, {
  withTiming,
  useSharedValue,
  cancelAnimation,
  withRepeat,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ControlItem from '../components/ControlItem';
import SettingItem from '../components/SettingItem';
import SettingItemChiller from '../components/SettingItemChiller';
import { ChillerControlShadow } from '../../../services/Home/Home';
import BaseTooltipIcon from '../../../static/svg/BaseTooltipIcon.svg';
import * as _ from 'lodash';

const getTopSelector = (props: any) => {
  return (
    <Pressable {...props}>
      <Flex flexDirection={'row'} ml={2}>
        <Text style={style.TopBarText}>{props.title?.slice(0, 10) || ''}</Text>
        <MaterialCommunityIcons
          name={'chevron-down'}
          color={'#000'}
          size={24}
        />
      </Flex>
    </Pressable>
  );
};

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

function getChillerMode(chillerModel, chillerStatus) {
  let mode = 'off';
  if (
    chillerStatus?.S_mode?.toString() === chillerModel?.S_mode?.制冷?.toString()
  ) {
    mode = 'cold';
  } else if (
    chillerStatus?.S_mode?.toString() === chillerModel?.S_mode?.制热?.toString()
  ) {
    mode = 'warm';
  }

  return mode;
}

function getChillerPump(chillerModel, chillerStatus) {
  let state = '停止';
  if (
    chillerStatus?.S_Pump?.toString() === chillerModel?.S_Pump?.启动?.toString()
  ) {
    state = '启动';
  }

  return state;
}

const CillerControl: React.FC = () => {
  const navigation = useNavigation();
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState(-1);

  const [modalInput, setModalInput] = useState('');
  const [modifyUser, serModifyUser] = useState(-1);
  const [openShareModal, setOpenShareModal] = useState(false);

  const { houseUserList, currentHouseId, userInfo, userPreferences } =
    useSelector(state => state.Mine);

  const { homeScreenList, gatewayStateInfoListMore, chillerStatus, chillerAlert } = useSelector(
    state => state.Control,
  );

  const dispatch = useDispatch();

  const { noticeNum } = useSelector(state => state.Upgrade);

  const [showErrorTip, setShowErrorTip] = useState(false);
  const [errTip, setErrTip] = useState('')

  const [tempValue, setTempValue] = useState(23);

  const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';

  useEffect(() => {
    const temperature =
      chillerStatus?.chillerMode === 'cold'
        ? chillerStatus?.chillerTempCold
        : chillerStatus?.chillerTempHeat;
    setTempValue(temperature || 23);
  }, [
    chillerStatus?.chillerMode,
    chillerStatus?.chillerTempCold,
    chillerStatus?.chillerTempHeat,
  ]);

  useEffect(() => {
    if (chillerAlert?.length > 0) {
      let str = ''
      chillerAlert.forEach((item, index) => {
        str = str + item?.deviceName + ':' + item?.simpleName
        if (index < chillerAlert?.length - 1) {
          str = str + ',';
        }
      });
      setErrTip(str)
      setShowErrorTip(true)
    }
  }, [chillerAlert])

  useEffect(() => {
    console.log('chillerStatusChange====>', chillerStatus);
  }, [chillerStatus]);

  // const chillerStatus = JSON.parse(
  //   gatewayStateInfoListMore?.extra_info || '{}',
  // );

  const chillerDeviceInfo = homeScreenList[0];
  const chillerModel = JSON.parse(chillerDeviceInfo?.modelInfoStr || '{}');

  const defaultTempMax =
    chillerStatus?.chillerMode === 'cold'
      ? chillerStatus?.chillerColdMax
      : chillerStatus?.chillerHeatMax;
  const defaultTempMin =
    chillerStatus?.chillerMode === 'cold'
      ? chillerStatus?.chillerColdMin
      : chillerStatus?.chillerHeatMin;

  const setNowTemp = value => {
    let temp = value[0] || value;
    if (value >= Math.max(defaultTempMin, defaultTempMax)) {
      temp = Math.max(defaultTempMin, defaultTempMax);
    } else if (value <= Math.min(defaultTempMin, defaultTempMax)) {
      temp = Math.min(defaultTempMin, defaultTempMax);
    }
    setTempValue(temp);
    if (chillerStatus?.chillerMode === 'cold') {
      controlChiller(`{\\"S_Tcool\\\": ${temp}}`);
      updateChillerStatus({
        chillerTempCold: temp,
      });
    } else if (chillerStatus?.chillerMode === 'warm') {
      controlChiller(`{\\"S_Theat\\": ${temp}}`);
      updateChillerStatus({
        chillerTempHeat: temp,
      });
    }
  };

  const selectHouse = (id: number) => {
    dispatch({ type: 'Mine/changeSelectHouse', payload: { id } });
  };

  const [MineTestingSum, setMineTestingSum] = useState({
    ShareHome: 0,
    UserAdd: 0,
  });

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
      console.log(updatedTabSum);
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

  const handleAction = async () => {
    // 更新状态
    await dispatch({
      type: 'Distribution/updateState',
      payload: {
        personFlag: false,
        cameraType: 9,
      },
    });

    // 更新状态后再进行导航
    navigation.navigate('cameraBarCode', { value: { value: 9 } });
  };

  const getRightMenu = props => (
    <Pressable {...props}>
      <Center style={{ marginTop: 4 }}>
        <MenuIcon height={24} width={24} />
      </Center>
    </Pressable>
  );

  const safeArea = useSafeAreaInsets();
  const windowHeight = Dimensions.get('window').height - safeArea.top - 190;
  const windowWidth = Dimensions.get('window').width;

  //0最小,1两排,2打开,3设置
  const [panelMode, setPanelMode] = useState(0);
  const [immediate, setImmediate] = useState(false);
  const y = useSharedValue(windowHeight);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: immediate ? windowHeight : y.value,
        },
      ],
    };
  });

  const handlePanEndA = e => {
    const targetValue =
      e.translationY < -50 ? windowHeight - 450 : windowHeight;

    y.value = targetValue;

    if (immediate) {
      setImmediate(false);
    }

    setPanelMode(e.translationY < -50 ? 2 : 0);
  };

  const handlePanEndC = e => {
    if (e.translationY > 50) {
      y.value = immediate
        ? windowHeight
        : withTiming(windowHeight, {
          duration: 200,
        });
      setPanelMode(0);
    } else {
      y.value = immediate
        ? windowHeight - 450
        : withTiming(windowHeight - 450, {
          duration: 200,
        });
      setPanelMode(2);
    }
  };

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
        case 2:
          if (e.translationY > 0) {
            y.value = height;
          }
          break;
      }
    })
    .onEnd(e => {
      switch (panelMode) {
        case 0:
          handlePanEndA(e);
          break;
        case 2:
          handlePanEndC(e);
          break;
      }
    })
    .runOnJS(true);
  const controlChiller = useCallback(
    _.debounce((modeStr) => {
      ChillerControlShadow(
        {
          gatewaySn: chillerDeviceInfo?.snCode,
          deviceSn: 'system',
        },
        modeStr,
      )
        .then(res => {
          console.log(JSON.stringify(res), res, '666');
        })
        .catch(e => {
          console.log(e, JSON.stringify(e));
        });
    }, 300),
    [],
  );


  const temp = () => {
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
        <Flex
          mt={-2}
          flexDirection={'row'}
          flexWrap={'wrap'}
          justifyContent={'flex-start'}>
          <ControlItem
            name="关机"
            mode="ChillerOff"
            currentMode={
              chillerStatus?.chillerMode === 'off' ? 'ChillerOff' : ''
            }
            disabled={false}
            powerOn={false}
            onPress={() => {
              controlChiller(`{\\"S_mode\\": ${chillerModel?.S_mode?.关机}}`);
              updateChillerStatus({
                chillerMode: 'off',
              });
            }}
          />
          <ControlItem
            name="制冷"
            mode="ChillerCold"
            currentMode={
              chillerStatus?.chillerMode === 'cold' ? 'ChillerCold' : ''
            }
            disabled={false}
            powerOn={false}
            onPress={() => {
              controlChiller(`{\\"S_mode\\": ${chillerModel?.S_mode?.制冷}}`);
              updateChillerStatus({
                chillerMode: 'cold',
              });
            }}
          />
          <ControlItem
            name="制热"
            mode="ChillerWarm"
            currentMode={
              chillerStatus?.chillerMode === 'warm' ? 'ChillerWarm' : ''
            }
            disabled={false}
            powerOn={false}
            onPress={() => {
              controlChiller(`{\\"S_mode\\": ${chillerModel?.S_mode?.制热}}`);
              updateChillerStatus({
                chillerMode: 'warm',
              });
            }}
          />
          <ControlItem
            name="机组状态"
            mode="ChillerStatus"
            currentMode={''}
            disabled={false}
            powerOn={false}
            onPress={() => {
              navigation.navigate('ChillerDevice');
            }}
          />
        </Flex>
      </View>
    );
  };

  const updateChillerStatus = status => {
    dispatch({
      type: 'Control/updateState',
      payload: {
        chillerStatus: {
          ...chillerStatus,
          ...status,
        },
      },
    });
  };

  return (
    <SafeAreaView style={style.container}>
      <View style={style.Container}>
        <View style={style.TopBar}>
          <HStack style={{ flex: 1 }}>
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
            {/* <View>
              <Menu
                w="150"
                borderRadius={16}
                ml={2}
                placement="bottom"
                trigger={triggerProps =>
                  getTopSelector({
                    ...triggerProps,
                    title: userInfo?.houseInfo?.filter(
                      item => item.houseId === currentHouseId,
                    )[0]?.houseName,
                  })
                }>
                {userInfo?.houseInfo?.map(item => (
                  <Menu.Item
                    borderRadius={12}
                    _pressed={{ bg: 'rgba(17, 112, 211, 0.08)' }}
                    key={item.houseId}
                    onPress={() => {
                      selectHouse(item.houseId);
                    }}>
                    <Box py={1}>
                      <Text style={style.MenuText}>{item.houseName}</Text>
                    </Box>
                  </Menu.Item>
                ))}
              </Menu>
            </View> */}
          </HStack>
          <Center style={{ flex: 1 }}>
            <Text style={style.TopBarText}>系统控制</Text>
          </Center>
          <View style={{ flex: 1 }}>
            {/* <HStack space={'2'}>
              <Pressable
                onPress={() => {
                  dispatch({
                    type: 'Upgrade/updateState',
                    payload: {
                      HomeVisible: 'Home',
                    },
                  });
                  navigation.navigate('MessageCenter');
                  handleTabPress('MessageCenter');
                }}>
                <Center style={{ marginTop: 4, marginRight: 16 }}>
                  {noticeNum > 0 && <Box style={style.NotificationDot} />}
                  <Notification height={24} width={24} />
                </Center>
              </Pressable>
              <Menu
                w="240"
                placement="bottom right"
                borderRadius={16}
                trigger={triggerProps => getRightMenu(triggerProps)}>
                <Menu.Item
                  borderRadius={12}
                  _pressed={{ bg: 'rgba(17, 112, 211, 0.08)' }}
                  onPress={() => {
                    setOpenShareModal(true);
                    handleTabPress('shareHomeSum');
                  }}>
                  <Flex
                    // py={1}
                    direction="row"
                    justifyContent={'center'}
                    alignItems={'center'}>
                    <Share height={20} width={20} />
                    <Text style={style.RightMenuText}>分享住宅</Text>
                  </Flex>
                </Menu.Item>
                <Menu.Item
                  borderRadius={12}
                  _pressed={{ bg: 'rgba(17, 112, 211, 0.08)' }}
                  onPress={() => {
                    // 先调起相机
                    handleAction();
                    handleTabPress('saoSaoSum');
                  }}>
                  <Flex
                    // py={1}
                    direction="row"
                    justifyContent={'center'}
                    alignItems={'center'}>
                    <Scan height={20} width={20} />
                    <Text style={style.RightMenuText}>扫一扫</Text>
                  </Flex>
                </Menu.Item>
                <Menu.Item
                  borderRadius={12}
                  _pressed={{ bg: 'rgba(17, 112, 211, 0.08)' }}
                  onPress={() => {
                    dispatch({
                      type: 'Distribution/updateState',
                      payload: {
                        personFlag: true,
                      },
                    });
                    navigation.navigate('DeviceSetupScreen');
                    handleTabPress('wifiAdd');
                  }}>
                  <Flex
                    // py={1}
                    direction="row"
                    justifyContent={'center'}
                    alignItems={'center'}>
                    <PlusSquare height={20} width={20} />
                    <Text style={style.RightMenuText}>开始添加</Text>
                  </Flex>
                </Menu.Item>
              </Menu>
            </HStack> */}
          </View>
        </View>
        <View style={style.BottomContainer}>
          {showErrorTip && (
            <View style={style.warningBar}>
              <HStack alignItems={'center'}>
                <RedWarning width={24} height={24} />
                <Text style={style.warningText}>{errTip}</Text>
              </HStack>
              <Pressable
                onPress={() => {
                  setShowErrorTip(false);
                }}>
                <Close width={24} height={24} />
              </Pressable>
            </View>
          )}
          <ScrollView
            px={4}
            py={0.5}
            pt={showErrorTip ? 0 : 12}
            height={'10%'}
            overflowX={'visible'}>
            <Center>
              <Text style={style.RoomTitle}>环境温度</Text>
            </Center>
            <Center mt={'8px'}>
              <HStack justifyContent={'center'} alignContent={'center'}>
                <Temperature height={18} width={18} />
                <Center mt={'-4px'}>
                  <Text style={style.RoomTitle}>
                    {chillerStatus?.chillerEnvTemp}°{tempUnit}
                  </Text>
                </Center>
              </HStack>
            </Center>
            <Center>
              <Image
                resizeMode="cover"
                source={
                  chillerStatus?.chillerMode === 'cold' ? ModeCold : ModeWarm
                }
                style={{ width: '100%', height: 280 }}
              />
              <Text allowFontScaling={false} style={style.text}>
                设定温度
              </Text>
              <Text
                allowFontScaling={false}
                style={tempUnit === 'C' ? style.textTemp : style.textTempF}>{`${chillerStatus?.chillerMode !== 'off' &&
                  chillerStatus?.chillerMode
                  ? tempValue
                  : '-'
                  }°${tempUnit}`}</Text>
            </Center>
            <Center ml={4} mr={4} mt={-12}>
              <HStack my={'20px'}>
                <Pressable
                  onPress={() => {
                    if (
                      chillerStatus?.chillerMode === 'off' ||
                      (chillerStatus?.chillerMode === 'cold' &&
                        chillerStatus?.coldDisable) ||
                      (chillerStatus?.chillerMode === 'warm' &&
                        chillerStatus?.heatDisable)
                    ) {
                      return;
                    }
                    const result = parseFloat(tempValue) - 1;
                    setNowTemp(result);
                  }}>
                  <Minus style={style.avatarImage} color={'#141923'} />
                </Pressable>
                <Box flex={1} px={2}>
                  <Slider
                    disabled={
                      chillerStatus?.chillerMode === 'off' ||
                      (chillerStatus?.chillerMode === 'cold' &&
                        chillerStatus?.coldDisable) ||
                      (chillerStatus?.chillerMode === 'warm' &&
                        chillerStatus?.heatDisable)
                    }
                    value={tempValue}
                    onValueChange={value => {
                      setNowTemp(value);
                    }}
                    minimumTrackTintColor={
                      chillerStatus?.chillerMode === 'off' ||
                        (chillerStatus?.chillerMode === 'cold' &&
                          chillerStatus?.coldDisable) ||
                        (chillerStatus?.chillerMode === 'warm' &&
                          chillerStatus?.heatDisable)
                        ? 'rgba(208, 213, 219, 1)'
                        : 'rgba(254, 160, 160, 1)'
                    }
                    maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                    thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                    thumbStyle={{
                      borderColor:
                        chillerStatus?.chillerMode === 'off' ||
                          (chillerStatus?.chillerMode === 'cold' &&
                            chillerStatus?.coldDisable) ||
                          (chillerStatus?.chillerMode === 'warm' &&
                            chillerStatus?.heatDisable)
                          ? 'rgba(189, 188, 193, 1)'
                          : 'rgba(229, 31, 28, 1)',
                      borderStyle: 'solid',
                      borderWidth: 1,
                    }}
                    trackStyle={{ height: 8, borderRadius: 360 }}
                    step={1}
                    maximumValue={Math.max(defaultTempMin, defaultTempMax)}
                    minimumValue={Math.min(defaultTempMin, defaultTempMax)}
                    renderAboveThumbComponent={(index, value) => {
                      return (
                        <Box
                          style={{
                            transform: [
                              { translateX: value === 0 ? -20.8 : -17.8 },
                              { translateY: 8 },
                            ],
                          }}
                        />
                      );
                    }}
                  />
                </Box>
                <Pressable
                  onPress={() => {
                    if (
                      chillerStatus?.chillerMode === 'off' ||
                      (chillerStatus?.chillerMode === 'cold' &&
                        chillerStatus?.coldDisable) ||
                      (chillerStatus?.chillerMode === 'warm' &&
                        chillerStatus?.heatDisable)
                    ) {
                      return;
                    }
                    const result = parseFloat(tempValue) + 1;
                    setNowTemp(result);
                  }}>
                  <Plus style={style.avatarImage} color={'#141923'} />
                </Pressable>
              </HStack>
            </Center>
            {((chillerStatus?.chillerMode === 'cold' &&
              chillerStatus?.coldDisable) ||
              (chillerStatus?.chillerMode === 'warm' &&
                chillerStatus?.heatDisable)) && (
                <HStack alignItems={'center'} ml={4} mt={-2}>
                  <BaseTooltipIcon style={{ marginTop: 2 }} />
                  <Text style={style.infoText}>
                    自适应水温模式生效中，不支持调节水温
                  </Text>
                </HStack>
              )}
            <Center style={{ marginTop: 24 }}>
              <HStack>
                <VStack>
                  <Text style={style.textTitle}>总回水温度</Text>
                  <HStack alignItems={'flex-end'} mt={1}>
                    <Text style={style.textContent}>
                      {chillerStatus?.chillerInWater}
                    </Text>
                    <Text style={style.smtextContent}>°{tempUnit}</Text>
                  </HStack>
                </VStack>
                <Box style={style.smDivider} />
                <VStack>
                  <Text style={style.textTitle}>总出水温度</Text>
                  <HStack alignItems={'flex-end'} mt={1}>
                    <Text style={style.textContent}>
                      {chillerStatus?.chillerOutWater}
                    </Text>
                    <Text style={style.smtextContent}>°{tempUnit}</Text>
                  </HStack>
                </VStack>
              </HStack>
            </Center>
            <Center style={{ marginTop: 12 }}>
              <HStack>
                <VStack>
                  <Text style={style.textTitle}>
                    外机台数<Text style={{ color: 'transparent' }}>数</Text>
                  </Text>
                  <HStack alignItems={'flex-end'} mt={1}>
                    <Text style={style.textContent}>
                      {chillerStatus?.chillerOduCount}
                    </Text>
                  </HStack>
                </VStack>
                <Box style={style.smDivider} />
                <VStack>
                  <Text style={style.textTitle}>开机单元数</Text>
                  <HStack alignItems={'flex-end'} mt={1}>
                    <Text style={style.textContent}>
                      {chillerStatus?.chillerOduRun}
                    </Text>
                  </HStack>
                </VStack>
              </HStack>
            </Center>
            <Box h={150} />
          </ScrollView>
          <Animated.View style={[style.ControlPanel, animatedStyle]}>
            <GestureDetector gesture={pan}>{temp()}</GestureDetector>
            {panelMode === 2 && (
              <Box
                width={'100%'}
                px={'20px'}
                mt={'10px'}
                pt={'10px'}
                borderTopColor={'rgba(227, 232, 239, 1)'}
                borderStyle={'solid'}
                borderTopWidth={1}>
                <Box mt={'8px'}>
                  <SettingItem
                    name="节能模式"
                    mode="ChillerEco"
                    checked={chillerStatus?.chillerEco}
                    onPress={() => {
                      if (chillerStatus?.chillerEco) {
                        controlChiller(
                          `{\\"S_ECO\\": ${chillerModel?.S_ECO?.关闭}}`,
                        );
                      } else {
                        controlChiller(
                          `{\\"S_ECO\\": ${chillerModel?.S_ECO?.打开}}`,
                        );
                      }
                      updateChillerStatus({
                        chillerEco: !chillerStatus?.chillerEco,
                      });
                    }}
                    disabled={false}
                  />
                </Box>
                <Box mt={'8px'}>
                  <SettingItem
                    name="电辅热"
                    mode="ChillerEHeat"
                    checked={chillerStatus?.chillerEHeat}
                    onPress={() => {
                      if (chillerStatus?.chillerEHeat) {
                        controlChiller(
                          `{\\"S_Elec\\": ${chillerModel?.S_Elec?.强制关闭}}`,
                        );
                        updateChillerStatus({
                          chillerEHeat: !chillerStatus?.chillerEHeat,
                        });
                      } else {
                        setShowModal(true);

                      }

                    }}
                    disabled={false}
                  />
                </Box>
                <Box mt={'8px'}>
                  <SettingItemChiller
                    name="静音模式"
                    // menu={chillerModel?.S_Silent}
                    value={chillerStatus?.chillerSilent}
                    onPress={value => {
                      if (value === 0) {
                        controlChiller(
                          '{\\"S_Silent\\": 0,\\"S_SilentN\\": 0}',
                        );
                      } else if (value === 1) {
                        controlChiller(
                          '{\\"S_Silent\\": 1,\\"S_SilentN\\": 0}',
                        );
                      } else {
                        controlChiller(
                          '{\\"S_Silent\\": 1,\\"S_SilentN\\": 1}',
                        );
                      }
                      updateChillerStatus({ chillerSilent: value });
                    }}
                    disabled={false}
                  />
                </Box>
                <Box mt={'8px'}>
                  <SettingItem
                    name="更多"
                    mode="ChillerMore"
                    onPress={() => {
                      navigation.navigate('ChillerMore');
                    }}
                    disabled={false}
                  />
                </Box>
              </Box>
            )}
          </Animated.View>
        </View>
        {(openShareModal || showModal) && (
          <BlurView
            style={style.absolute}
            blurType="light"
            blurAmount={5}
            reducedTransparencyFallbackColor="white"
          />
        )}
        <Modal
          useRNModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          _backdrop={{ bg: 'transparent' }}>
          <Modal.Content
            maxWidth="400px"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={20}>
            {/* <Flex direction="row" mt={5} px={5}>
              <Box flex={0.5}>
                <Pressable onPress={() => setShowModal(false)}>
                  <MaterialCommunityIcons
                    name={'close'}
                    color={'#000'}
                    size={24}
                  />
                </Pressable>
              </Box>
              <Center flex={1}>
                <Text style={style.ModalTitle}>修改用户备注</Text>
              </Center>
              <Box flex={0.5} />
            </Flex> */}
            <Modal.Body>
              <Center>
                <Text style={{ color: 'rgba(42, 42, 55, 1)', }}>该功能仅在系统内正确安装电辅热时生效。</Text>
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
                  style={{ width: 120, height: 50 }}
                  bg={'rgba(227, 232, 239, 1)'}
                  _pressed={{ bg: 'rgba(207, 212, 219, 1)' }}
                  rounded={'full'}
                  onPress={() => {
                    setShowModal(false);
                  }}>
                  <Center>
                    <Text style={style.ModalCancelText}>取消</Text>
                  </Center>
                </Button>
                <Spacer />
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{ bg: 'rgba(229, 31, 28, .8)' }}
                  style={{ width: 120, height: 50 }}
                  rounded={'full'}
                  onPress={() => {
                    controlChiller(
                      `{\\"S_Elec\\": ${chillerModel?.S_Elec?.自动打开}}`,
                    );
                    setShowModal(false);
                    updateChillerStatus({
                      chillerEHeat: !chillerStatus?.chillerEHeat,
                    });
                  }}>
                  <Center>
                    <Text style={style.ModalSaveText}>确定</Text>
                  </Center>
                </Button>
              </HStack>
            </Center>
          </Modal.Content>
        </Modal>

      </View>
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  Container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: '#fff',
    height: '100%',
  },
  TopBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 20,
    justifyContent: 'space-between',
  },
  warningBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 12,
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 240, 241, 0.35)',
  },
  warningText: {
    fontWeight: '600',
    color: 'rgba(194, 17, 19, 1)',
    fontSize: 14,
    marginLeft: 16,
  },
  TopBarText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
  RightMenuText: {
    marginLeft: 10,
    // marginBottom: 4,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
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
  SectionTitle: {
    color: '#000',
    fontSize: 20,
    fontWeight: 'bold',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  AvatarName: { textAlign: 'center' },
  CollapseView: { overflow: 'hidden', borderRadius: 20 },
  ModalTitle: {
    fontSize: 18,
    color: '#000',
    textAlign: 'center',
    marginTop: -5,
    fontWeight: 'bold',
  },
  ModalCancelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  ModalSaveText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  BottomContainer: {
    minHeight: '100%',
    width: '100%',
    paddingBottom: 100,
    borderRadius: 16,
    backgroundColor: 'rgba(237, 240, 243, 1)',
  },
  MenuText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  RoomTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 18,
    fontWeight: '500',
  },
  text: {
    position: 'absolute',
    bottom: 110,
    color: '#000', // 根据需要设置文字颜色
    fontSize: 16, // 根据需要设置文字大小
    textAlign: 'center',
    fontFamily: 'PingFang SC',
    fontWeight: 'bold',
  },
  textTemp: {
    position: 'absolute',
    bottom: 140,
    color: '#000', // 根据需要设置文字颜色
    fontSize: 40, // 根据需要设置文字大小
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
  },
  textTempF: {
    position: 'absolute',
    bottom: 140,
    color: '#000', // 根据需要设置文字颜色
    fontSize: 36, // 根据需要设置文字大小
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
  },
  avatarImage: {
    width: 18,
    height: 18,
  },
  textTitle: {
    color: 'rgba(107, 117, 131, 1)',
    fontSize: 14,
    fontWeight: '600',
  },
  infoText: {
    color: 'rgba(107, 117, 131, 1)',
    fontSize: 14,
    fontWeight: '600',
  },
  textContent: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 24,
    fontWeight: '600',
  },
  smtextContent: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 14,
    fontWeight: '600',
  },
  smDivider: {
    width: 1,
    backgroundColor: 'rgba(227, 232, 239, 1)',
    height: 60,
    color: 'rgba(227, 232, 239, 1)',
    marginLeft: 48,
    marginRight: 48,
  },
  ControlPanel: {
    width: '100%',
    backgroundColor: 'rgba(248, 250, 252, 1)',
    height: 750,
    position: 'absolute',
    top: 0,
    borderRadius: 16,
  },
});

export default CillerControl;
