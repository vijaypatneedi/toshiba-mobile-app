import {
  Actionsheet,
  Box,
  Button,
  Center,
  Divider,
  Flex,
  HStack,
  Heading,
  Input,
  Menu,
  Modal,
  Popover,
  Pressable,
  ScrollView,
  Spacer,
  Toast,
  VStack,
} from 'native-base';
import React, { useEffect, useRef, useState } from 'react';
import {
  StyleSheet,
  View,
  SafeAreaView,
  Image,
  Dimensions,
  Platform,
  TextInput,
} from 'react-native';
import Text from '../../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';

import TimerUpDown from '../../HomeScreen/Timer/TimerUpDown.svg';

import Close from '../../HomeScreen/chiller/icon/Close.svg';
import Temperature from '../../Scenes/Icon/Temperature.svg';
import ModeCold from '../../HomeScreen/atw/icon/ModeCold.png';
import ModeWarm from '../../HomeScreen/atw/icon/ModeWarm.png';
import ModeWater from '../../HomeScreen/atw/icon/ModeWater.png';
import Plus from '../../HomeScreen/icon/Plus.svg';
import Minus from '../../HomeScreen/icon/Minus.svg';
import { Slider } from '@miblanchard/react-native-slider';
import Cold from '../../HomeScreen/icon/ControlPanel/Cold.svg';
import Warm from '../../HomeScreen/icon/ControlPanel/Warm.svg';

import { Shadow } from 'react-native-shadow-2';
import { Switch } from '@ant-design/react-native';
import AtweEco from '../../HomeScreen/atw/icon/ATWEco.svg';
import EHeat from '../../HomeScreen/icon/SettingIcon/EHeat.svg';
import Mute from '../../HomeScreen/icon/SettingIcon/Mute.svg';
import AtwDisinfect from '../../HomeScreen/atw/icon/atwDisinfect.svg';
import AtwTemperature from '../../HomeScreen/atw/icon/atwTemperature.svg';

import Power from '../../HomeScreen/icon/Power.svg';

import WarmAndWater from '../../HomeScreen/atw/icon/mode/atwWaterWarm.svg';
import ColdAndWater from '../../HomeScreen/atw/icon/mode/atwWaterCold.svg';
import Water from '../../HomeScreen/atw/icon/mode/atwWaterMode.svg';
import WarmAndWaterBlue from '../../HomeScreen/atw/icon/mode/atwWaterWarmBlue.svg';
import ColdAndWaterBlue from '../../HomeScreen/atw/icon/mode/atwWaterColdBlue.svg';
import WaterBlue from '../../HomeScreen/atw/icon/mode/atwWaterModeBlue.svg';

import ColdWaterWater from '../../HomeScreen/atw/icon/ColdWaterWater.png';
import WarmWaterWater from '../../HomeScreen/atw/icon/WarmWaterWater.png';

import EditIcon from '../../../static/svg/EditIcon.svg';
import { ATW_MODE_ICONS } from '../../HomeScreen/atw/utils/utils';

const AtwPage: React.FC<any> = props => {
  const { open, onClose, onComplete, config, title, roomTemp, moreMessage } =
    props;

  const { currentHouseId, userPreferences } = useSelector(state => state.Mine);

  const { homeScreenList, chillerStatus, atwStatus } = useSelector(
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

  const [atwConfig, setAtwConfig] = useState(config);

  useEffect(() => {
    setAtwConfig(config);
  }, [config]);

  useEffect(() => {
    console.log('configChange===================>', atwConfig);
  }, [atwConfig]);

  const windowWidth = Dimensions.get('window').width;

  const [tempValue, setTempValue] = useState(23);

  const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';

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

  //同步温度
  useEffect(() => {
    switch (atwConfig?.atwMode) {
      case 'Cold':
        setTempValue(atwConfig?.atwTempCold || 12);
        break;
      case 'Warm':
        setTempValue(atwConfig?.atwTempHeat || 45);
        break;
      case 'Water':
        setTempValue(atwConfig?.atwTempWater || 45);
        break;
    }
  }, [
    atwConfig?.atwMode,
    atwConfig?.atwTempCold,
    atwConfig?.atwTempHeat,
    atwConfig?.atwTempWater,
  ]);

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

  const closeSheet = () => {
    onComplete(atwConfig);
    onClose();
  };

  let IconColor = 'rgba(20, 25, 35, 1)';
  const atwDeviceInfo = homeScreenList[0];
  const atwModel = JSON.parse(atwDeviceInfo?.modelInfoStr || '{}');

  const defaultTempMax =
    atwConfig?.atwMode === 'Cold'
      ? atwStatus?.atwColdMax
      : atwConfig?.atwMode === 'Water'
        ? atwStatus?.atwWaterMax
        : atwStatus?.atwHeatMax;
  const defaultTempMin =
    atwConfig?.atwMode === 'Cold'
      ? atwStatus?.atwColdMin
      : atwConfig?.atwMode === 'Water'
        ? atwStatus?.atwWaterMin
        : atwStatus?.atwHeatMin;

  const handleBlur = () => {
    setEditTemp(inputTemperatureValue);
  };

  const handleEdit = () => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100); // 等待渲染完成再聚焦
  };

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

    if (atwConfig?.atwMode === 'Cold') {
      updateAtwStatus({
        atwTempCold: temp,
      });
    } else if (atwConfig?.atwMode === 'Warm') {
      updateAtwStatus({
        atwTempHeat: temp,
      });
    } else if (atwConfig?.atwMode === 'Water') {
      updateAtwStatus({
        atwTempWater: temp,
      });
    }
  };

  const updateAtwStatus = payload => {
    setAtwConfig({ ...atwConfig, ...payload });
  };

  const handleModalTempConfirm = () => {
    setSelectVisible(false);
    if (inputModalMode === '杀菌温度') {
      updateAtwStatus({ atwDistinctTemp: inputTemperatureValue });
      return;
    }

    if (inputModalMode === '制热水温度') {
      updateAtwStatus({ atwTempWater: inputTemperatureValue });
      return;
    }

    if (inputModalMode === '制冷温度') {
      updateAtwStatus({ atwTempCold: inputTemperatureValue });
      return;
    }

    if (inputModalMode === '制热温度') {
      updateAtwStatus({ atwTempHeat: inputTemperatureValue });
      return;
    }
  };

  const showChangeTempModal = type => {
    setInputModalMode(type);

    if (type === '杀菌温度') {
      setInputTemperatureValue(parseInt(atwConfig?.atwDistinctTemp, 10));
      setTempModalMax(70);
      setTempModalMin(60);
    }

    if (type === '制热水温度') {
      setInputTemperatureValue(atwConfig?.atwTempWater);
      setTempModalMax(atwStatus?.atwWaterMax);
      setTempModalMin(atwStatus?.atwWaterMin);
    }

    if (type === '制热温度') {
      setInputTemperatureValue(atwConfig?.atwTempHeat);
      setTempModalMax(atwStatus?.atwHeatMax);
      setTempModalMin(atwStatus?.atwHeatMin);
    }

    if (type === '制冷温度') {
      setInputTemperatureValue(atwConfig?.atwTempCold);
      setTempModalMax(atwStatus?.atwColdMax);
      setTempModalMin(atwStatus?.atwColdMin);
    }

    setSelectVisible(true);
  };

  const getAtwModePanel = () => {
    if (
      atwConfig?.atwMode === 'Cold' ||
      atwConfig?.atwMode === 'Warm' ||
      atwConfig?.atwMode === 'Water'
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
            source={image[atwConfig.atwMode]}
            style={{ width: '100%', height: 280 }}
          />
          <Text allowFontScaling={false} style={style.text}>
            设定温度
          </Text>
          <Text
            allowFontScaling={false}
            style={tempUnit === 'C' ? style.textTemp : style.textTempF}>
            {`${tempValue}°${tempUnit}`}
          </Text>
        </Center>
      );
    }

    const modeBg =
      atwStatus?.atwMode === 'ColdAndWater' ? ColdWaterWater : WarmWaterWater;

    return (
      <Center mb={8}>
        <Image
          resizeMode="contain"
          source={modeBg}
          style={{ width: '100%', height: 300 }}
        />
        <HStack style={{ position: 'absolute', top: 120 }}>
          <VStack>
            <HStack justifyContent={'center'} alignItems={'center'}>
              {ATW_MODE_ICONS({
                mode: atwConfig?.atwMode === 'ColdAndWater' ? 'Cold' : 'Warm',
                restProps: { color: 'rgb(208,213,219)', width: 20, height: 20 },
              })}
              <Center>
                <Text
                  allowFontScaling={false}
                  style={{ lineHeight: 20, marginLeft: 4 }}>
                  {atwConfig?.atwMode === 'ColdAndWater' ? '制冷' : '制热'}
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
                showChangeTempModal(
                  atwConfig?.atwMode === 'ColdAndWater'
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
                    {`${atwConfig?.atwMode === 'ColdAndWater'
                      ? atwConfig?.atwTempCold || '-'
                      : atwConfig?.atwTempHeat || '-'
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
                mode: 'Water',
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
                    {`${atwConfig?.atwTempWater || '-'}`}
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

  return (
    <Actionsheet
      isOpen={open}
      _backdrop={{ bg: 'transparent' }}
      onClose={closeSheet}>
      <Actionsheet.Content
        maxHeight={'780'}
        bg={'#fff'}
        w="100%"
        px={0}
        py={0}
        _dragIndicator={{ bg: 'rgba(227, 232, 239, 1)' }}>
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
              <Text style={style.SheetTitle}>{'系统设定'}</Text>
            </Center>
            <Box flex={1} />
          </Flex>
          <ScrollView
            mt={10}
            w="100%"
            height={'100%'}
            showsVerticalScrollIndicator={false} // 隐藏纵向滚动条
          >
            <Box w={'100%'} flex={1}>
              <Center flex={1}>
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
              {getAtwModePanel()}
              {atwConfig?.atwMode !== 'ColdAndWater' &&
                atwConfig?.atwMode !== 'WarmAndWater' && (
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
                          maximumValue={Math.max(
                            defaultTempMin,
                            defaultTempMax,
                          )}
                          minimumValue={Math.min(
                            defaultTempMin,
                            defaultTempMax,
                          )}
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
                )}
              <Center style={{ marginBottom: 32 }}>
                <Pressable
                  onPress={() => {
                    updateAtwStatus({ atwPower: !atwConfig?.atwPower });
                  }}>
                  <Power
                    color={
                      atwConfig?.atwPower
                        ? 'rgba(229, 31, 28, 1)'
                        : 'rgba(208, 213, 219, 1)'
                    }
                  />
                </Pressable>
              </Center>
              <Flex
                direction="row"
                justifyContent="flex-start"
                alignItems="center"
                px={4}>
                {atwStatus?.atwModeList?.includes('Cold') && (
                  <VStack
                    h={90}
                    w={70}
                    alignItems="center"
                    justifyContent="center"
                    mr={3}>
                    <Pressable
                      rounded="full"
                      bg="rgba(237, 240, 243, 1)"
                      p={3}
                      onPress={() => {
                        updateAtwStatus({
                          atwMode: 'Cold',
                        });
                      }}>
                      <Center>
                        <Cold
                          height={24}
                          width={24}
                          color={
                            atwConfig?.atwMode === 'Cold'
                              ? 'rgba(229, 31, 28, 1)'
                              : IconColor
                          }
                        />
                      </Center>
                    </Pressable>
                    <Center>
                      <Text
                        allowFontScaling={false}
                        style={{
                          ...style.ControlPanelTextSelected,
                          color:
                            atwConfig?.atwMode === 'Cold'
                              ? 'rgba(229, 31, 28, 1)'
                              : IconColor,
                        }}>
                        {'制冷'}
                      </Text>
                    </Center>
                  </VStack>
                )}
                {atwStatus?.atwModeList?.includes('Warm') && (
                  <VStack
                    h={90}
                    w={70}
                    alignItems="center"
                    justifyContent="center"
                    mr={3}>
                    <Pressable
                      rounded="full"
                      bg="rgba(237, 240, 243, 1)"
                      p={3}
                      onPress={() => {
                        updateAtwStatus({
                          atwMode: 'Warm',
                        });
                      }}>
                      <Center>
                        <Warm
                          height={24}
                          width={24}
                          color={
                            atwConfig?.atwMode === 'Warm'
                              ? 'rgba(229, 31, 28, 1)'
                              : IconColor
                          }
                        />
                      </Center>
                    </Pressable>
                    <Center>
                      <Text
                        allowFontScaling={false}
                        style={{
                          ...style.ControlPanelTextSelected,
                          color:
                            atwConfig?.atwMode === 'Warm'
                              ? 'rgba(229, 31, 28, 1)'
                              : IconColor,
                        }}>
                        {'制热'}
                      </Text>
                    </Center>
                  </VStack>
                )}
                {atwStatus?.atwModeList?.includes('Water') && (
                  <VStack
                    h={90}
                    w={70}
                    alignItems="center"
                    justifyContent="center"
                    mr={3}>
                    <Pressable
                      rounded="full"
                      bg="rgba(237, 240, 243, 1)"
                      p={3}
                      onPress={() => {
                        updateAtwStatus({
                          atwMode: 'Water',
                        });
                      }}>
                      <Center>
                        {atwConfig?.atwMode === 'Water' ? (
                          <WaterBlue height={24} width={24} />
                        ) : (
                          <Water height={24} width={24} />
                        )}
                      </Center>
                    </Pressable>
                    <Center>
                      <Text
                        allowFontScaling={false}
                        style={{
                          ...style.ControlPanelTextSelected,
                          color:
                            atwConfig?.atwMode === 'Water'
                              ? 'rgba(229, 31, 28, 1)'
                              : IconColor,
                        }}>
                        {'制热水'}
                      </Text>
                    </Center>
                  </VStack>
                )}
                {atwStatus?.atwModeList?.includes('ColdAndWater') && (
                  <VStack
                    h={90}
                    w={70}
                    alignItems="center"
                    justifyContent="center"
                    mr={3}>
                    <Pressable
                      rounded="full"
                      bg="rgba(237, 240, 243, 1)"
                      p={3}
                      onPress={() => {
                        updateAtwStatus({
                          atwMode: 'ColdAndWater',
                        });
                      }}>
                      <Center>
                        {atwConfig?.atwMode === 'ColdAndWater' ? (
                          <ColdAndWaterBlue height={24} width={24} />
                        ) : (
                          <ColdAndWater height={24} width={24} />
                        )}
                      </Center>
                    </Pressable>
                    <Center>
                      <Text
                        allowFontScaling={false}
                        style={{
                          ...style.ControlPanelTextSelected,
                          color:
                            atwConfig?.atwMode === 'ColdAndWater'
                              ? 'rgba(229, 31, 28, 1)'
                              : IconColor,
                        }}>
                        {'制冷+制热水'}
                      </Text>
                    </Center>
                  </VStack>
                )}

                {atwStatus?.atwModeList?.includes('WarmAndWater') && (
                  <VStack
                    h={90}
                    w={70}
                    alignItems="center"
                    justifyContent="center">
                    <Pressable
                      rounded="full"
                      bg="rgba(237, 240, 243, 1)"
                      p={3}
                      onPress={() => {
                        updateAtwStatus({
                          atwMode: 'WarmAndWater',
                        });
                      }}>
                      <Center>
                        {atwConfig?.atwMode === 'WarmAndWater' ? (
                          <WarmAndWaterBlue height={24} width={24} />
                        ) : (
                          <WarmAndWater height={24} width={24} />
                        )}
                      </Center>
                    </Pressable>
                    <Center>
                      <Text
                        allowFontScaling={false}
                        style={{
                          ...style.ControlPanelTextSelected,
                          color:
                            atwConfig?.atwMode === 'WarmAndWater'
                              ? 'rgba(229, 31, 28, 1)'
                              : IconColor,
                        }}>
                        {'制热+制热水'}
                      </Text>
                    </Center>
                  </VStack>
                )}
              </Flex>
              <Flex
                direction="row"
                justifyContent={'space-between'}
                // px={'24px'}
                pb={'16px'}
                borderBottomColor={'rgba(227, 232, 239, 1)'}
                borderStyle={'solid'}
                borderBottomWidth={1}
              />
              {atwStatus?.atwHasElec && (
                <Center mt={5}>
                  <Shadow
                    distance={5}
                    startColor={'rgba(0, 0, 0, 0.05)'}
                    offset={[0, 3]}>
                    <Box style={style.SettingItemContainer}>
                      <HStack flexDirection={'row'} alignItems={'center'}>
                        <EHeat height={24} width={24} />
                        <Text style={style.SettingItemText}>{'电加热'}</Text>
                      </HStack>
                      <Center pr={4}>
                        <Pressable
                          onPress={() => {
                            if (atwStatus?.atwMul) {
                              setdisableModal(true);
                              return;
                            }
                            setShowModal(true);
                          }}>
                          <HStack h={'48px'} alignItems={'center'}>
                            <Center ml={1}>
                              <Text
                                allowFontScaling={false}
                                style={style.ModeSheetSubText}>
                                {atwConfig?.atwEHeat === '0'
                                  ? '智能温控'
                                  : '水温优先'}
                              </Text>
                            </Center>
                            <TimerUpDown />
                          </HStack>
                        </Pressable>
                      </Center>
                    </Box>
                  </Shadow>
                </Center>
              )}
              <Center mt={2}>
                <Shadow
                  distance={5}
                  startColor={'rgba(0, 0, 0, 0.05)'}
                  offset={[0, 3]}>
                  <Box style={style.SettingItemContainer}>
                    <HStack flexDirection={'row'} alignItems={'center'}>
                      <AtweEco height={24} width={24} />
                      <Text style={style.SettingItemText}>{'节能模式'}</Text>
                    </HStack>
                    <Center pr={4}>
                      <Switch
                        color='rgba(229, 31, 28, 1)'
                        style={{ width: 48, height: 24 }}
                        checked={atwConfig?.atwEco}
                        disabled={atwStatus?.atwMul}
                        onChange={() => {
                          if (atwStatus?.atwMul) {
                            setdisableModal(true);
                            return;
                          }
                          updateAtwStatus({
                            atwEco: !atwConfig?.atwEco,
                          });
                        }}
                      />
                    </Center>
                  </Box>
                </Shadow>
              </Center>
              <Center mt={2}>
                <Shadow
                  distance={5}
                  startColor={'rgba(0, 0, 0, 0.05)'}
                  offset={[0, 3]}>
                  <Box style={style.SettingItemContainer}>
                    <HStack flexDirection={'row'} alignItems={'center'}>
                      <Mute height={24} width={24} color='rgba(229, 31, 28, 1)' />
                      <Text style={style.SettingItemText}>{'静音模式'}</Text>
                    </HStack>
                    <Center pr={4}>
                      <Switch
                        color='rgba(229, 31, 28, 1)'
                        style={{ width: 48, height: 24 }}
                        checked={atwConfig?.atwSilent}
                        disabled={atwStatus?.atwMul}
                        onChange={() => {
                          if (atwStatus?.atwMul) {
                            setdisableModal(true);
                            return;
                          }
                          updateAtwStatus({
                            atwSilent: !atwConfig?.atwSilent,
                          });
                        }}
                      />
                    </Center>
                  </Box>
                </Shadow>
              </Center>
              <Center mt={2}>
                <Shadow
                  distance={5}
                  startColor={'rgba(0, 0, 0, 0.05)'}
                  offset={[0, 3]}>
                  <Box style={style.SettingItemContainer}>
                    <HStack flexDirection={'row'} alignItems={'center'}>
                      <AtwDisinfect height={24} width={24} />
                      <Text style={style.SettingItemText}>{'杀菌'}</Text>
                    </HStack>
                    <Center pr={4}>
                      <Switch
                        color='rgba(229, 31, 28, 1)'
                        style={{ width: 48, height: 24 }}
                        checked={atwConfig?.atwDistinct}
                        disabled={atwStatus?.atwMul}
                        onChange={() => {
                          if (atwStatus?.atwMul) {
                            setdisableModal(true);
                            return;
                          }
                          updateAtwStatus({
                            atwDistinct: !atwConfig?.atwDistinct,
                          });
                        }}
                      />
                    </Center>
                  </Box>
                </Shadow>
              </Center>
              <Center mt={2}>
                <Shadow
                  distance={5}
                  startColor={'rgba(0, 0, 0, 0.05)'}
                  offset={[0, 3]}>
                  <Box style={style.SettingItemContainer}>
                    <HStack flexDirection={'row'} alignItems={'center'}>
                      <AtwTemperature height={24} width={24} />
                      <Text style={style.SettingItemText}>{'杀菌温度'}</Text>
                    </HStack>
                    <Center pr={4}>
                      <Pressable
                        onPress={() => {
                          if (atwStatus?.atwMul) {
                            setdisableModal(true);
                            return;
                          }
                          showChangeTempModal('杀菌温度');
                        }}>
                        <HStack h={'48px'} alignItems={'center'}>
                          <Center ml={1}>
                            <Text
                              allowFontScaling={false}
                              style={style.ModeSheetSubText}>
                              {atwConfig?.atwDistinctTemp}°C
                            </Text>
                          </Center>
                          <TimerUpDown />
                        </HStack>
                      </Pressable>
                    </Center>
                  </Box>
                </Shadow>
              </Center>
              <Center mt={10}>
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{ bg: 'rgba(229, 31, 28, .8)' }}
                  style={{
                    width: Dimensions.get('window').width - 40,
                    height: 50,
                  }}
                  rounded={'full'}
                  onPress={closeSheet}>
                  <Center>
                    <Text style={style.ModalSaveText}>确定</Text>
                  </Center>
                </Button>
              </Center>
              <Box h={100} />
            </Box>
          </ScrollView>
        </Center>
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
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{ bg: 'rgba(229, 31, 28, .8)' }}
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
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{ bg: 'rgba(229, 31, 28, .8)' }}
                  style={{ width: 130, height: 50 }}
                  rounded={'full'}
                  onPress={() => {
                    setShowModal(false);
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
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{ bg: 'rgba(229, 31, 28, .8)' }}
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
      </Actionsheet.Content>
    </Actionsheet>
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
  ControlPanelTextSelected: {
    marginTop: 8,
    paddingTop: 2,
    fontSize: 12,
    lineHeight: 20,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: 'rgba(107, 117, 131, 1)',
    textAlign: 'center',
  },
  SettingItemContainer: {
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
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
  ModeSheetSubText: {
    marginRight: 8,
    fontSize: 16,
    color: 'rgba(107, 117, 131, 1)',
    lineHeight: 48,
    marginTop: Platform.OS === 'android' ? -2 : 0,
  },
  warningBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 12,
    justifyContent: 'space-between',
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
  midDivider: {
    width: 1,
    backgroundColor: 'rgba(151, 163, 180, 1)',
    height: 120,
    marginLeft: 16,
    marginRight: 16,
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
  SheetTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '500',
  },
  SelectTitleBig: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 36,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 10,
  },
  deviceIcons: {
    flex: 1,
    width: '100%',
    height: 32,
    overflow: 'hidden',
    marginTop: 10,
    marginLeft: 4,
  },
});

export default AtwPage;
