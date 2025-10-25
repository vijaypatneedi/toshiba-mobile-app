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
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  SafeAreaView,
  Image,
  Dimensions,
  TextInput,
} from 'react-native';
import Text from '../../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from '@react-native-community/blur';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MenuIcon from '../icon/MoreBlack.svg';
import RedWarning from './icon/alert-circle.svg';
import Close from './icon/atwClose.svg';
import Temperature from '../../Scenes/Icon/Temperature.svg';
import ModeCold from './icon/ModeCold.png';
import ModeWarm from './icon/ModeWarm.png';
import ModeWater from './icon/ModeWater.png';
import Plus from '../icon/Plus.svg';
import Minus from '../icon/Minus.svg';
import { Slider } from '@miblanchard/react-native-slider';
import Animated, {
  withTiming,
  useSharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ControlItemATW from './components/ControlItemATW';
import SettingItemATW from './components/SettingItemATW';
import { ChillerControlShadow } from '../../../services/Home/Chiller';
import BaseTooltipIcon from '../../../static/svg/BaseTooltipIcon.svg';
import * as _ from 'lodash';

import Power from '../icon/Power.svg';
import ColdWaterWater from './icon/ColdWaterWater.png';
import ColdWaterCold from './icon/ColdWaterCold.png';
import WarmWaterWarm from './icon/WarmWaterWarm.png';
import WarmWaterWater from './icon/WarmWaterWater.png';
import { ATW_MODE_ICONS } from './utils/utils';
import EditIcon from '../../../static/svg/EditIcon.svg';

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

const AtwControl: React.FC = () => {
  const navigation = useNavigation();

  const { homeScreenList, atwStatus, atwAlert } = useSelector(
    state => state.Control,
  );

  //并联弹窗
  const [disableModal, setdisableModal] = useState(false);
  //普通弹窗
  const [showModal, setShowModal] = useState(false);
  const [eheatMode, setEheatMode] = useState('0');

  //温度弹窗
  const [selectVisible, setSelectVisible] = useState(false);
  const inputRef = useRef(null);

  const [inputModalMode, setInputModalMode] = useState('杀菌温度');
  const [inputTemperatureValue, setInputTemperatureValue] = useState(60);
  const [tempModalMin, setTempModalMin] = useState(60);
  const [tempModalMax, setTempModalMax] = useState(70);

  const { currentHouseId, userInfo, userPreferences } = useSelector(
    state => state.Mine,
  );

  const dispatch = useDispatch();

  const [showErrorTip, setShowErrorTip] = useState(false);
  const [errTip, setErrTip] = useState('');

  const [tempValue, setTempValue] = useState(45);

  const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';

  //同步温度
  useEffect(() => {
    switch (atwStatus?.atwMode) {
      case 'Cold':
        setTempValue(atwStatus?.atwTempCold || 12);
        break;
      case 'Warm':
        setTempValue(atwStatus?.atwTempHeat || 45);
        break;
      case 'Water':
        setTempValue(atwStatus?.atwTempWater || 45);
        break;
    }
  }, [
    atwStatus?.atwMode,
    atwStatus?.atwTempCold,
    atwStatus?.atwTempHeat,
    atwStatus?.atwTempWater,
  ]);

  useEffect(() => {
    if (atwAlert?.length > 0) {
      let str = '';
      atwAlert.forEach((item, index) => {
        str = str + item?.deviceName + ':' + item?.simpleName;
        if (index < atwAlert?.length - 1) {
          str = str + ',';
        }
      });
      setErrTip(str);
      setShowErrorTip(true);
    }
  }, [atwAlert]);

  useEffect(() => {
    console.log('atwStatusChange====>', atwStatus);
  }, [atwStatus]);

  const atwDeviceInfo = homeScreenList[0];
  const atwModel = JSON.parse(atwDeviceInfo?.modelInfoStr || '{}');

  const defaultTempMax =
    atwStatus?.atwMode === 'Cold'
      ? atwStatus?.atwColdMax
      : atwStatus?.atwMode === 'Water'
        ? atwStatus?.atwWaterMax
        : atwStatus?.atwHeatMax;
  const defaultTempMin =
    atwStatus?.atwMode === 'Cold'
      ? atwStatus?.atwColdMin
      : atwStatus?.atwMode === 'Water'
        ? atwStatus?.atwWaterMin
        : atwStatus?.atwHeatMin;

  const setNowTemp = value => {
    let temp = value;
    const max = Math.max(defaultTempMin, defaultTempMax);
    const min = Math.min(defaultTempMin, defaultTempMax);
    if (value >= max) {
      temp = max;
    } else if (value <= min) {
      temp = min;
    }
    setTempValue(temp);

    if (atwStatus?.atwMode === 'Cold') {
      controlAtw(`{\\"S_Tcool\\\": ${temp}}`);
      updateAtwStatus({
        atwTempCold: temp,
      });
    } else if (atwStatus?.atwMode === 'Warm') {
      controlAtw(`{\\"S_Theat\\": ${temp}}`);
      updateAtwStatus({
        atwTempHeat: temp,
      });
    } else if (atwStatus?.atwMode === 'Water') {
      controlAtw(`{\\"S_Twater\\": ${temp}}`);
      updateAtwStatus({
        atwTempWater: temp,
      });
    }
  };

  const setEditTemp = value => {
    let temp = value;
    const max = Math.max(tempModalMin, tempModalMax);
    const min = Math.min(tempModalMin, tempModalMax);
    if (value >= max) {
      temp = max;
    } else if (value <= min) {
      temp = min;
    }
    setInputTemperatureValue(temp);
  };

  const safeArea = useSafeAreaInsets();
  const windowHeight = Dimensions.get('window').height - safeArea.top - 175;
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

  const controlAtw = useCallback(
    _.debounce(modeStr => {
      ChillerControlShadow(
        {
          gatewaySn: atwDeviceInfo?.snCode,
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
    const modeList = {
      '制热+制热水': '-9999',
      '制冷水+制热水': '-9999',
      ...atwModel?.S_mode,
    };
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
          {atwStatus?.atwModeList?.includes('Cold') && (
            <ControlItemATW
              name="制冷"
              mode="Cold"
              currentMode={atwStatus?.atwMode}
              disabled={false}
              powerOn={false}
              onPress={() => {
                controlAtw(`{\\"S_mode\\": ${atwModel?.S_mode?.制冷}}`);
                updateAtwStatus({
                  atwMode: 'Cold',
                });
              }}
            />
          )}
          {atwStatus?.atwModeList?.includes('Warm') && (
            <ControlItemATW
              name="制热"
              mode="Warm"
              currentMode={atwStatus?.atwMode}
              disabled={false}
              powerOn={false}
              onPress={() => {
                controlAtw(`{\\"S_mode\\": ${atwModel?.S_mode?.制热}}`);
                updateAtwStatus({
                  atwMode: 'Warm',
                });
              }}
            />
          )}
          {atwStatus?.atwModeList?.includes('Water') && (
            <ControlItemATW
              name="制热水"
              mode="Water"
              currentMode={atwStatus?.atwMode}
              disabled={false}
              powerOn={false}
              onPress={() => {
                controlAtw(`{\\"S_mode\\": ${atwModel?.S_mode?.制热水}}`);
                updateAtwStatus({
                  atwMode: 'Water',
                });
              }}
            />
          )}
          {atwStatus?.atwModeList?.includes('ColdAndWater') && (
            <ControlItemATW
              name="制冷+制热水"
              mode="ColdAndWater"
              currentMode={atwStatus?.atwMode}
              disabled={false}
              powerOn={false}
              onPress={() => {
                if (modeList['制冷水+制热水'] !== '-9999') {
                  controlAtw(`{\\"S_mode\\": ${modeList['制冷水+制热水']}}`);
                }
                updateAtwStatus({
                  atwMode: 'ColdAndWater',
                });
              }}
            />
          )}
          {atwStatus?.atwModeList?.includes('WarmAndWater') && (
            <ControlItemATW
              name="制热+制热水"
              mode="WarmAndWater"
              currentMode={atwStatus?.atwMode}
              disabled={false}
              powerOn={false}
              onPress={() => {
                if (modeList['制热+制热水'] !== '-9999') {
                  controlAtw(`{\\"S_mode\\": ${modeList['制热+制热水']}}`);
                }
                updateAtwStatus({
                  atwMode: 'WarmAndWater',
                });
              }}
            />
          )}
        </Flex>
      </View>
    );
  };

  const updateAtwStatus = status => {
    dispatch({
      type: 'Control/updateState',
      payload: {
        atwStatus: {
          ...atwStatus,
          ...status,
        },
      },
    });
  };

  const getAtwModePanel = () => {
    if (
      atwStatus?.atwMode === 'Cold' ||
      atwStatus?.atwMode === 'Warm' ||
      atwStatus?.atwMode === 'Water'
    ) {
      const image = {
        Cold: ModeCold,
        Warm: ModeWarm,
        Water: ModeWater,
      };
      return (
        <Center>
          <Image
            resizeMode="cover"
            source={image[atwStatus.atwMode]}
            style={{ width: '100%', height: 280 }}
          />
          <Text allowFontScaling={false} style={style.text}>
            设定温度
          </Text>
          <Text
            allowFontScaling={false}
            style={tempUnit === 'C' ? style.textTemp : style.textTempF}>
            {`${atwStatus?.atwMode ? tempValue : '-'}°${tempUnit}`}
          </Text>
        </Center>
      );
    }

    const isRight = atwStatus?.atwRealMode === 'Water';

    const modeBg =
      atwStatus?.atwMode === 'ColdAndWater'
        ? isRight
          ? ColdWaterWater
          : ColdWaterCold
        : isRight
          ? WarmWaterWater
          : WarmWaterWarm;

    return (
      <Center>
        <Image
          resizeMode="contain"
          source={modeBg}
          style={{ width: '100%', height: 300 }}
        />
        <HStack style={{ position: 'absolute', top: 120 }}>
          <VStack>
            <HStack justifyContent={'center'} alignItems={'center'}>
              {ATW_MODE_ICONS({
                mode: atwStatus?.atwMode === 'ColdAndWater' ? 'Cold' : 'Warm',
                restProps: {
                  color: isRight
                    ? 'rgb(208,213,219)'
                    : atwStatus?.atwMode === 'ColdAndWater'
                      ? 'rgb(0,26,255)'
                      : 'rgb(239,68,68)',
                  width: 20,
                  height: 20,
                },
              })}
              <Center>
                <Text
                  allowFontScaling={false}
                  style={{ lineHeight: 20, marginLeft: 4 }}>
                  {atwStatus?.atwMode === 'ColdAndWater' ? '制冷' : '制热'}
                </Text>
              </Center>
            </HStack>
            <Text
              allowFontScaling={false}
              style={{ ...style.textBoth, marginTop: 12 }}>
              设定温度
            </Text>
            <Pressable
              onPress={() => {
                if (
                  (atwStatus?.coldDisable &&
                    atwStatus?.atwMode === 'ColdAndWater') ||
                  (atwStatus?.heatDisable &&
                    atwStatus?.atwMode === 'WarmAndWater')
                ) {
                  return;
                }
                showChangeTempModal(
                  atwStatus?.atwMode === 'ColdAndWater'
                    ? '制冷温度'
                    : '制热温度',
                );
              }}>
              <Center
                shadow={1}
                style={{
                  borderRadius: 360,
                  backgroundColor: 'rgb(248,250,252)',
                  paddingVertical: 4,
                  paddingHorizontal: 12,
                  marginTop: 16,
                }}>
                <HStack alignItems={'center'}>
                  <Text
                    allowFontScaling={false}
                    style={
                      tempUnit === 'C' ? style.textTempBoth : style.textTempF
                    }>
                    {`${atwStatus?.atwMode === 'ColdAndWater'
                        ? atwStatus?.atwTempCold || '-'
                        : atwStatus?.atwTempHeat || '-'
                      }`}
                  </Text>
                  <Text
                    allowFontScaling={false}
                    style={style.textTempUnit}>{`°${tempUnit}`}</Text>
                </HStack>
              </Center>
            </Pressable>
          </VStack>
          <Box style={style.midDivider} />
          <VStack>
            <HStack justifyContent={'center'} alignItems={'center'}>
              {ATW_MODE_ICONS({
                mode: isRight ? 'Water' : 'WaterDisable',
                restProps: { width: 20, height: 20 },
              })}
              <Center>
                <Text
                  allowFontScaling={false}
                  style={{ lineHeight: 20, marginLeft: 4 }}>
                  制热水
                </Text>
              </Center>
            </HStack>
            <Text
              allowFontScaling={false}
              style={{ ...style.textBoth, marginTop: 12 }}>
              设定温度
            </Text>
            <Pressable
              onPress={() => {
                showChangeTempModal('制热水温度');
              }}>
              <Center
                shadow={1}
                style={{
                  borderRadius: 360,
                  backgroundColor: 'rgb(248,250,252)',
                  paddingVertical: 4,
                  paddingHorizontal: 12,
                  marginTop: 16,
                }}>
                <HStack alignItems={'center'}>
                  <Text
                    allowFontScaling={false}
                    style={
                      tempUnit === 'C' ? style.textTempBoth : style.textTempF
                    }>
                    {`${atwStatus?.atwTempWater || '-'}`}
                  </Text>
                  <Text
                    allowFontScaling={false}
                    style={style.textTempUnit}>{`°${tempUnit}`}</Text>
                </HStack>
              </Center>
            </Pressable>
          </VStack>
        </HStack>
      </Center>
    );
  };

  const getAtwTempSlider = () => {
    if (
      (atwStatus?.coldDisable &&
        (atwStatus?.atwMode === 'Cold' ||
          atwStatus?.atwMode === 'ColdAndWater')) ||
      (atwStatus?.heatDisable &&
        (atwStatus?.atwMode === 'Warm' ||
          atwStatus?.atwMode === 'WarmAndWater'))
    ) {
      return (
        <Center>
          <HStack alignItems={'center'} mt={-4}>
            <BaseTooltipIcon style={{ marginTop: 2 }} />
            <Text style={style.infoText}>
              自适应水温模式生效中，不支持调节水温
            </Text>
          </HStack>
        </Center>
      );
    }

    if (
      atwStatus?.atwMode === 'WarmAndWater' ||
      atwStatus?.atwMode === 'ColdAndWater'
    ) {
      return <></>;
    }

    return (
      <Center ml={4} mr={4} mt={-8}>
        <HStack my={'20px'}>
          <Pressable
            onPress={() => {
              const result = parseFloat(tempValue) - 1;
              setNowTemp(result);
            }}>
            <Minus style={style.avatarImage} color={'#141923'} />
          </Pressable>
          <Box flex={1} px={2}>
            <Slider
              value={tempValue}
              onValueChange={value => {
                if (value?.length > 0) {
                  setNowTemp(value[0]);
                } else {
                  setNowTemp(value);
                }
              }}
              minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
              maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
              thumbTintColor={'rgba(255, 255, 255, 0.9)'}
              thumbStyle={{
                borderColor: 'rgba(229, 31, 28, 1)',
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
              const result = parseFloat(tempValue) + 1;
              setNowTemp(result);
            }}>
            <Plus style={style.avatarImage} color={'#141923'} />
          </Pressable>
        </HStack>
      </Center>
    );
  };

  const showChangeTempModal = type => {
    setInputModalMode(type);

    if (type === '杀菌温度') {
      setInputTemperatureValue(parseInt(atwStatus?.atwDistinctTemp, 10));
      setTempModalMax(70);
      setTempModalMin(60);
    }

    if (type === '制热水温度') {
      setInputTemperatureValue(atwStatus?.atwTempWater);
      setTempModalMax(atwStatus?.atwWaterMax);
      setTempModalMin(atwStatus?.atwWaterMin);
    }

    if (type === '制热温度') {
      setInputTemperatureValue(atwStatus?.atwTempHeat);
      setTempModalMax(atwStatus?.atwHeatMax);
      setTempModalMin(atwStatus?.atwHeatMin);
    }

    if (type === '制冷温度') {
      setInputTemperatureValue(atwStatus?.atwTempCold);
      setTempModalMax(atwStatus?.atwColdMax);
      setTempModalMin(atwStatus?.atwColdMin);
    }

    setSelectVisible(true);
  };

  const handleEdit = () => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100); // 等待渲染完成再聚焦
  };

  const handleBlur = () => {
    setEditTemp(inputTemperatureValue);
  };

  const getModeTypeIcon = props => {
    return (
      <Pressable {...props}>
        <Box
          width={windowWidth * 0.8 - 48}
          h={52}
          mt={1}
          rounded={16}
          backgroundColor="#fff"
          fontSize={16}
          color={'rgba(37, 42, 50, 1)'}
          borderWidth={1} // 设置边框宽度
          borderColor="gray.300" // 设置边框颜色为灰色
        >
          <HStack
            ml="1.5"
            justifyContent="space-between"
            alignItems="center"
            h="100%">
            <Center h={52} ml={4}>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: 'PingFang SC',
                  paddingLeft: 2,
                  color: '#000',
                }}>
                {eheatMode === '0' ? '智能温控' : '水温优先'}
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

  const handleModalTempConfirm = () => {
    setSelectVisible(false);
    if (inputModalMode === '杀菌温度') {
      updateAtwStatus({ atwDistinctTemp: inputTemperatureValue });
      controlAtw(`{\\"S_Tster\\": ${inputTemperatureValue}}`);
      return;
    }

    if (inputModalMode === '制热水温度') {
      updateAtwStatus({ atwTempWater: inputTemperatureValue });
      controlAtw(`{\\"S_Twater\\": ${inputTemperatureValue}}`);
      return;
    }

    if (inputModalMode === '制冷温度') {
      updateAtwStatus({ atwTempCold: inputTemperatureValue });
      controlAtw(`{\\"S_Tcool\\": ${inputTemperatureValue}}`);
      return;
    }

    if (inputModalMode === '制热温度') {
      updateAtwStatus({ atwTempHeat: inputTemperatureValue });
      controlAtw(`{\\"S_Theat\\": ${inputTemperatureValue}}`);
      return;
    }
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
          </HStack>
          <Center style={{ flex: 1 }}>
            <Text style={style.TopBarText}>系统控制</Text>
          </Center>
          <View style={{ flex: 1 }} />
        </View>
        <View style={style.BottomContainer}>
          {showErrorTip && (
            <View style={style.warningBar}>
              <HStack alignItems={'center'}>
                <RedWarning width={24} height={24} />
                <Text
                  style={{ ...style.warningText, maxWidth: windowWidth - 84 }}>
                  {errTip}
                </Text>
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
                    {atwStatus?.atwEnvTemp}°{tempUnit}
                  </Text>
                </Center>
              </HStack>
            </Center>
            {getAtwModePanel()}
            {getAtwTempSlider()}
            {atwStatus?.atwDistinct && (
              <Center>
                <HStack alignItems={'center'} mt={4}>
                  <BaseTooltipIcon style={{ marginTop: 2 }} />
                  <Text style={style.infoText}>生活热水杀菌模式运行中</Text>
                </HStack>
              </Center>
            )}
            <Center style={{ marginTop: 32 }}>
              <Pressable
                onPress={() => {
                  if (atwStatus?.atwPower) {
                    controlAtw(`{\\"S_onoff\\": ${atwModel?.S_onoff?.关机}}`);
                  } else {
                    controlAtw(`{\\"S_onoff\\": ${atwModel?.S_onoff?.开机}}`);
                  }
                  updateAtwStatus({ atwPower: !atwStatus.atwPower });
                }}>
                <Power
                  color={
                    atwStatus.atwPower
                      ? 'rgba(229, 31, 28, 1)'
                      : 'rgba(208, 213, 219, 1)'
                  }
                />
              </Pressable>
            </Center>
            <Box h={150} />
          </ScrollView>
          <Animated.View style={[style.ControlPanel, animatedStyle]}>
            <GestureDetector gesture={pan}>{temp()}</GestureDetector>
            {panelMode === 2 && (
              <Box
                width={'100%'}
                // px={'20px'}
                mt={'10px'}
                pt={'10px'}
                borderTopColor={'rgba(227, 232, 239, 1)'}
                borderStyle={'solid'}
                borderTopWidth={1}>
                <ScrollView
                  maxH={
                    atwStatus?.atwModeList?.length > 4
                      ? windowHeight - 300
                      : windowHeight - 210
                  }>
                  {atwStatus?.atwHasElec && (
                    <Box mt={'8px'} ml={'20px'}>
                      <SettingItemATW
                        name="电加热"
                        mode="EHeat"
                        checked={atwStatus?.atwEHeat}
                        value={atwStatus?.atwEHeat}
                        onPress={e => {
                          if (atwStatus?.atwMul) {
                            setdisableModal(true);
                            return;
                          }
                          setEheatMode(atwStatus?.atwEHeat);
                          setShowModal(true);
                        }}
                        disabled={atwStatus?.atwMul}
                      />
                    </Box>
                  )}
                  <Box mt={'8px'} ml={'20px'}>
                    <SettingItemATW
                      name="节能模式"
                      mode="ATWEco"
                      checked={atwStatus?.atwEco}
                      onPress={() => {
                        if (atwStatus?.atwMul) {
                          setdisableModal(true);
                          return;
                        }
                        if (atwStatus?.atwEco) {
                          controlAtw(`{\\"S_Eco\\": ${atwModel?.S_Eco?.关闭}}`);
                        } else {
                          controlAtw(`{\\"S_Eco\\": ${atwModel?.S_Eco?.开启}}`);
                        }
                        updateAtwStatus({
                          atwEco: !atwStatus?.atwEco,
                        });
                      }}
                      disabled={atwStatus?.atwMul}
                    />
                  </Box>
                  <Box mt={'8px'} ml={'20px'}>
                    <SettingItemATW
                      name="静音模式"
                      mode="Silent"
                      checked={atwStatus?.atwSilent}
                      onPress={() => {
                        if (atwStatus?.atwMul) {
                          setdisableModal(true);
                          return;
                        }
                        if (atwStatus?.atwSilent) {
                          controlAtw(
                            `{\\"S_Silent\\": ${atwModel?.S_Silent?.关闭}}`,
                          );
                        } else {
                          controlAtw(
                            `{\\"S_Silent\\": ${atwModel?.S_Silent?.开启}}`,
                          );
                        }
                        updateAtwStatus({
                          atwSilent: !atwStatus?.atwSilent,
                        });
                      }}
                      disabled={atwStatus?.atwMul}
                    />
                  </Box>
                  {atwStatus?.atwCanHeatWater && (
                    <Box mt={'8px'} ml={'20px'}>
                      <SettingItemATW
                        name="杀菌"
                        mode="disinfect"
                        checked={atwStatus?.atwDistinct}
                        onPress={() => {
                          if (atwStatus?.atwMul) {
                            setdisableModal(true);
                            return;
                          }
                          if (atwStatus?.atwDistinct) {
                            controlAtw(
                              `{\\"S_Ster\\": ${atwModel?.S_Ster?.关}}`,
                            );
                          } else {
                            controlAtw(
                              `{\\"S_Ster\\": ${atwModel?.S_Ster?.开}}`,
                            );
                          }
                          updateAtwStatus({
                            atwDistinct: !atwStatus?.atwDistinct,
                          });
                        }}
                        disabled={atwStatus?.atwMul}
                      />
                    </Box>
                  )}
                  {atwStatus?.atwCanHeatWater && (
                    <Box mt={'8px'} ml={'20px'}>
                      <SettingItemATW
                        name="杀菌温度"
                        mode="temp"
                        temp={atwStatus?.atwDistinctTemp}
                        onPress={() => {
                          if (atwStatus?.atwMul) {
                            setdisableModal(true);
                            return;
                          }
                          showChangeTempModal('杀菌温度');
                        }}
                        disabled={atwStatus?.atwMul}
                      />
                    </Box>
                  )}
                  <Box h={50} />
                </ScrollView>
              </Box>
            )}
          </Animated.View>
        </View>
        {(selectVisible || showModal || disableModal) && (
          <BlurView
            style={style.absolute}
            blurType="light"
            blurAmount={5}
            reducedTransparencyFallbackColor="white"
          />
        )}
        <Modal
          useRNModal
          isOpen={disableModal}
          onClose={() => setdisableModal(false)}
          _backdrop={{ bg: 'transparent' }}>
          <Modal.Content
            maxWidth="400px"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={20}>
            <Modal.Body>
              <Center my={6}>
                <Text style={{ color: 'rgba(42, 42, 55, 1)' }}>
                  并联系统不支持以下功能。
                </Text>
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
                    setdisableModal(false);
                  }}>
                  <Center>
                    <Text style={style.ModalCancelText}>取消</Text>
                  </Center>
                </Button>
                <Spacer />
                <Button
                  bg={'rgb(229,31,28)'}
                  _pressed={{ bg: 'rgba(229,31,28,.8)' }}
                  style={{ width: 120, height: 50 }}
                  rounded={'full'}
                  onPress={() => {
                    setdisableModal(false);
                  }}>
                  <Center>
                    <Text style={style.ModalSaveText}>确定</Text>
                  </Center>
                </Button>
              </HStack>
            </Center>
          </Modal.Content>
        </Modal>
        <Modal
          useRNModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          _backdrop={{ bg: 'transparent' }}>
          <Modal.Content
            maxWidth="100%"
            minWidth="80%"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={20}>
            <Flex direction="row" mt={5} px={5} alignItems="center">
              <Box flex={1}>
                <Pressable onPress={() => setShowModal(false)}>
                  <MaterialCommunityIcons
                    name={'close'}
                    color={'#000'}
                    size={24}
                  />
                </Pressable>
              </Box>
              <Box flex={1}>
                <Text
                  style={[
                    style.ModalTitle,
                    {
                      textAlign: 'center', // 文字靠左对齐
                      flexWrap: 'wrap', // 自动换行
                    },
                  ]}>
                  电加热
                </Text>
              </Box>
              <Box flex={1} />
            </Flex>

            <Modal.Body>
              <VStack px={2}>
                <Text
                  style={{
                    marginBottom: 8,
                    fontSize: 16,
                    fontWeight: 500,
                    color: 'rgb(20,25,35)',
                  }}>
                  请选择电加热模式
                </Text>
                <Menu
                  width={windowWidth * 0.8 - 48}
                  borderRadius={16}
                  mt={2}
                  placement="bottom right"
                  bg={'rgb(248,250,252)'}
                  trigger={triggerProps => getModeTypeIcon(triggerProps)}>
                  <Menu.Item
                    my={1}
                    onPress={() => {
                      setEheatMode('0');
                    }}>
                    <HStack justifyContent="space-between" w="100%">
                      <HStack space={2} alignItems="center">
                        <Text style={{ color: '#000' }} allowFontScaling={false}>
                          智能温控
                        </Text>
                      </HStack>
                    </HStack>
                  </Menu.Item>
                  <Menu.Item
                    my={1}
                    onPress={() => {
                      setEheatMode('1');
                    }}>
                    <HStack justifyContent="space-between" w="100%">
                      <HStack space={2} alignItems="center">
                        <Text style={{ color: '#000' }} allowFontScaling={false}>
                          水温优先
                        </Text>
                      </HStack>
                    </HStack>
                  </Menu.Item>
                </Menu>
                <Text
                  style={{
                    marginTop: 8,
                    fontSize: 14,
                    fontWeight: 500,
                    color: 'rgb(107,117,131)',
                  }}>
                  {eheatMode === '0'
                    ? '电加热根据室外温度及水温需求自动启停。'
                    : '电加热仅根据水温需求自动启停，优先保证水温稳定性。'}
                </Text>
              </VStack>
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
                  style={{ width: 130, height: 50 }}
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
                  bg={'rgb(229,31,28)'}
                  _pressed={{ bg: 'rgba(229,31,28,.8)' }}
                  style={{ width: 130, height: 50 }}
                  rounded={'full'}
                  onPress={() => {
                    setShowModal(false);
                    controlAtw(`{\\"S_Elec\\": ${eheatMode}}`);
                    updateAtwStatus({
                      atwEHeat: eheatMode,
                    });
                  }}>
                  <Center>
                    <Text style={style.ModalSubmitText}>确定</Text>
                  </Center>
                </Button>
              </HStack>
            </Center>
          </Modal.Content>
        </Modal>
        <Modal
          isOpen={selectVisible}
          onClose={() => {
            setSelectVisible(false);
          }}
          _backdrop={{ bg: 'transparent' }}>
          <Modal.Content
            maxWidth="100%"
            minWidth="80%"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={20}>
            <Flex direction="row" mt={5} px={5} alignItems="center">
              <Box flex={1}>
                <Pressable onPress={() => setSelectVisible(false)}>
                  <MaterialCommunityIcons
                    name={'close'}
                    color={'#000'}
                    size={24}
                  />
                </Pressable>
              </Box>
              <Box flex={1}>
                <Text
                  style={[
                    style.ModalTitle,
                    {
                      textAlign: 'center', // 文字靠左对齐
                      flexWrap: 'wrap', // 自动换行
                    },
                  ]}>
                  {inputModalMode}
                </Text>
              </Box>
              <Box flex={1} />
            </Flex>

            <Modal.Body>
              <Center>
                <HStack justifyContent={'center'} alignItems={'center'}>
                  <TextInput
                    ref={inputRef}
                    style={[style.SelectTitleBig]}
                    value={inputTemperatureValue?.toString()}
                    onChangeText={text => {
                      if (text === '') {
                        setInputTemperatureValue(tempModalMin);
                        return;
                      }
                      const numericText = text.replace(/[^0-9]/g, '');
                      setInputTemperatureValue(parseFloat(numericText));
                    }}
                    editable={true}
                    onBlur={handleBlur}
                    onSubmitEditing={handleBlur}
                  />
                  <Pressable
                    onPress={() => {
                      handleEdit();
                    }}>
                    <Text style={[style.SelectTitleBig]}>°C</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      handleEdit();
                    }}>
                    <EditIcon style={style.deviceIcons} color={'#6B7583'} />
                  </Pressable>
                </HStack>
                <Center mt={-2}>
                  <HStack my={'8px'}>
                    <Pressable
                      onPress={() => {
                        setEditTemp(inputTemperatureValue - 1);
                      }}>
                      <Minus style={style.avatarImage} color={'#141923'} />
                    </Pressable>
                    <Box flex={1} px={2}>
                      <Slider
                        value={inputTemperatureValue}
                        onValueChange={value => {
                          if (value?.length > 0) {
                            setEditTemp(value[0]);
                          } else {
                            setEditTemp(value);
                          }
                        }}
                        minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
                        maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                        thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                        thumbStyle={{
                          borderColor: 'rgba(229, 31, 28, 1)',
                          borderStyle: 'solid',
                          borderWidth: 1,
                        }}
                        trackStyle={{ height: 8, borderRadius: 360 }}
                        step={1}
                        maximumValue={tempModalMax}
                        minimumValue={tempModalMin}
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
                        setEditTemp(inputTemperatureValue + 1);
                      }}>
                      <Plus style={style.avatarImage} color={'#141923'} />
                    </Pressable>
                  </HStack>
                </Center>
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
                  style={{ width: 130, height: 50 }}
                  bg={'rgba(227, 232, 239, 1)'}
                  _pressed={{ bg: 'rgba(207, 212, 219, 1)' }}
                  rounded={'full'}
                  onPress={() => {
                    setSelectVisible(false);
                  }}>
                  <Center>
                    <Text style={style.ModalCancelText}>取消</Text>
                  </Center>
                </Button>
                <Spacer />
                <Button
                  bg={'rgb(229,31,28)'}
                  _pressed={{ bg: 'rgba(229,31,28,.8)' }}
                  style={{ width: 130, height: 50 }}
                  rounded={'full'}
                  onPress={handleModalTempConfirm}>
                  <Center>
                    <Text style={style.ModalSubmitText}>确定</Text>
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
    marginLeft: 8,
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
  ModalSubmitText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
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
    fontWeight: 'bold',
  },
  text: {
    color: '#000', // 根据需要设置文字颜色
    fontSize: 16, // 根据需要设置文字大小
    textAlign: 'center',
    fontFamily: 'PingFang SC',
    fontWeight: 'bold',
    position: 'absolute',
    bottom: 110,
  },
  textBoth: {
    color: '#000', // 根据需要设置文字颜色
    fontSize: 16, // 根据需要设置文字大小
    textAlign: 'center',
    fontFamily: 'PingFang SC',
    fontWeight: 'bold',
  },
  textTempBoth: {
    color: '#000', // 根据需要设置文字颜色
    fontSize: 28, // 根据需要设置文字大小
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
  },
  textTempUnit: {
    color: '#000', // 根据需要设置文字颜色
    fontSize: 16, // 根据需要设置文字大小
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    marginTop: 8,
  },
  textTemp: {
    color: '#000', // 根据需要设置文字颜色
    fontSize: 40, // 根据需要设置文字大小
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    position: 'absolute',
    bottom: 140,
  },
  textTempF: {
    color: '#000', // 根据需要设置文字颜色
    fontSize: 36, // 根据需要设置文字大小
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
  },
  avatarImage: {
    width: 18,
    height: 18,
  },
  deviceIcons: {
    flex: 1,
    width: '100%',
    height: 32,
    overflow: 'hidden',
    marginTop: 10,
    marginLeft: 4,
  },
  SelectTitleBig: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 36,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 10,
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
  midDivider: {
    width: 1,
    backgroundColor: 'rgba(151, 163, 180, 1)',
    height: 120,
    marginLeft: 16,
    marginRight: 16,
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

export default AtwControl;
