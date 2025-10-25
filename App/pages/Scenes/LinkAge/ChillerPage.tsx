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
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, SafeAreaView, Image, Dimensions, Platform } from 'react-native';
import Text from '../../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from '@react-native-community/blur';
import {
  appHouseUserDelete,
} from '../../../services/Mine/Mine';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';

import TimerUpDown from '../../HomeScreen/Timer/TimerUpDown.svg';
import RedWarning from '../../HomeScreen/chiller/icon/alert-circle.svg';
import Close from '../../HomeScreen/chiller/icon/Close.svg';
import Temperature from '../../Scenes/Icon/Temperature.svg';
import ModeCold from '../../HomeScreen/chiller/icon/ModeCold.png';
import ModeWarm from '../../HomeScreen/chiller/icon/ModeWarm.png';
import Plus from '../../HomeScreen/icon/Plus.svg';
import Minus from '../../HomeScreen/icon/Minus.svg';
import { Slider } from '@miblanchard/react-native-slider';
import Cold from '../../HomeScreen/icon/ControlPanel/Cold.svg';
import Warm from '../../HomeScreen/icon/ControlPanel/Warm.svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { convertTemperature } from '../../../utils/util';
import { Shadow } from 'react-native-shadow-2';
import { Switch } from '@ant-design/react-native';
import ChillerEco from '../../HomeScreen/icon/SettingIcon/ChillerEco.svg';
import EHeat from '../../HomeScreen/icon/SettingIcon/EHeat.svg';
import Mute from '../../HomeScreen/icon/SettingIcon/Mute.svg';
import ChillerSnow from '../../HomeScreen/chiller/icon/ChillerSnow.svg';
import ChillerWheel from '../../HomeScreen/chiller/icon/ChillerWheel.svg';
import BaseTooltipIcon from '../../../static/svg/BaseTooltipIcon.svg';

const ChillerPage: React.FC<any> = props=> {
  const {open, onClose, onComplete, config, title, roomTemp,moreMessage} = props;

  const [deleteUserId, setDeleteUserId] = useState(-1);

  const { currentHouseId,  userPreferences } =
    useSelector(state => state.Mine);

  const { homeScreenList, gatewayStateInfoListMore, chillerStatus } = useSelector(
    state => state.Control,
  );
  const width = Dimensions.get('screen').width * 0.25;  
  const dispatch = useDispatch();
  const [isChecked,setIsChecked] = useState(false);  //节能模式
  const [isCheckedEco,setIsCheckedEco] = useState(false);  //电辅热
  const [isCheckedSnow,setIsCheckedSnow] = useState(false);  //自动除雪
  const [isCheckedWheel,setIsCheckedWheel] = useState(false);  //水泵轮换
  const [isCheckedMute,setIsCheckedMute] = useState('');  //静音模式



  const [currentMode,setCurrentMode] = useState('');


const menu = {
    '无静音模式': 0,
    '强制静音一档': 1,
    '强制静音二档': 2,
  }
  const [tempValue, setTempValue] = useState(23);

  const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';
  const getModeTypeIcon = props => {
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          <Center ml={1}>
            <Text allowFontScaling={false} style={style.ModeSheetSubText}>
              {isCheckedMute || '无静音模式'}
            </Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };
 
 useEffect(() => {
    console.log("当前的config",config);
    
    if (!open) {
      return;
    }
    if (config !== null && config !== undefined) {      
      setTempValue((config?.chillerMode === 'warm' ? Math.round(config?.chillerTempHeat) : Math.round(config?.chillerTempCold)) || 23)
      setCurrentMode(config?.chillerMode)
      setIsChecked(config?.chillerEco)
      setIsCheckedEco(config?.chillerEHeat)
      setIsCheckedSnow(config?.chillerSnow)
      setIsCheckedWheel(config?.chillerWheel)
      setIsCheckedMute(config?.chillerSilent === 1 ? '强制静音一档' : config?.chillerSilent === 2 ? '强制静音二档' : '无静音模式')
    }
  }, [open]);

  const closeSheet = () => {
  
    let data = {
      ...config,
      chillerMode: currentMode,
      chillerTempCold: currentMode == 'cold' ? tempValue : config?.chillerTempCold,
      chillerTempHeat: currentMode == 'warm' ? tempValue : config?.chillerTempHeat,
      chillerEco: isChecked,
      chillerEHeat: isCheckedEco,
      chillerSnow: isCheckedSnow,
      chillerWheel: isCheckedWheel,
      chillerSilent: menu[isCheckedMute],
    };
  
    onComplete(data);
    onClose();
    
   
  };
 
  let IconColor = 'rgba(20, 25, 35, 1)';
  const chillerDeviceInfo = homeScreenList[0];
  const chillerModel = JSON.parse(chillerDeviceInfo?.modelInfoStr || '{}');

  const defaultTempMax = chillerModel?.setTemperature?.max_value?.value || 26;
  const defaultTempMin = chillerModel?.setTemperature?.min_value?.value || 16;

  const setNowTemp = value => {
    let temp = value[0] || value;
    if (value >= defaultTempMax) {
      temp = defaultTempMax;
    } else if (value <= defaultTempMin) {
      temp = defaultTempMin;
    }
    setTempValue(temp);
    
  };

  
const getTipTrigger = triggerProps => {
    return (
      <Pressable {...triggerProps}>
        <BaseTooltipIcon style={{ marginTop: 0, marginLeft: 2 }} />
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
        w="100%"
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
                  <Text style={style.SheetTitle}>{"系统设定"}</Text>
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
            <Center flex={1} w={'100%'}>
              <Image
                resizeMode="cover"
                source={currentMode === 'cold' ? ModeCold : ModeWarm}
                style={{ width: '100%', height: 280 }}
              />
              <Text allowFontScaling={false} style={style.text}>
                设定温度
              </Text>
              <Text
                allowFontScaling={false}
                style={
                  tempUnit === 'C' ? style.textTemp : style.textTempF
                }>{`${(currentMode !== 'off' && currentMode) ? tempValue : '-'}°${tempUnit}`}</Text>
            </Center>
            <Center  mt={-12} w={'100%'}>
              <HStack my={'20px'}>
                <Pressable
                  onPress={() => {
                    if (currentMode === 'off') {
                      return
                    }
                    const result = parseFloat(tempValue) - 1;
                    setNowTemp(result);
                  }}>
                  <Minus style={style.avatarImage} color={'#141923'} />
                </Pressable>
                <Box flex={1} px={2}>
                  <Slider
                    disabled={currentMode === 'off'}
                    value={tempValue}
                    onValueChange={value => {
                      setNowTemp(value);
                    }}
                    minimumTrackTintColor={currentMode === 'off' ? 'rgba(208, 213, 219, 1)' : 'rgba(254, 160, 160, 1)'}
                    maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                    thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                    thumbStyle={{
                      borderColor: currentMode === 'off' ? 'rgba(189, 188, 193, 1)' : 'rgba(229, 31, 28, 1)',
                      borderStyle: 'solid',
                      borderWidth: 1,
                    }}
                    trackStyle={{ height: 8, borderRadius: 360 }}
                    step={1}
                    maximumValue={defaultTempMax}
                    minimumValue={defaultTempMin}
                    renderAboveThumbComponent={(index, value) => {
                      return (
                        <Box
                          style={{
                            transform: [
                              { translateX: value === 0 ? -20.8 : -17.8 },
                              { translateY: 8 },
                            ],
                          }}>
                        </Box>
                      );
                    }}
                  />
                </Box>
                <Pressable
                  onPress={() => {
                    if (currentMode === 'off') {
                      return
                    }
                    const result = parseFloat(tempValue) + 1;
                    setNowTemp(result);
                  }}>
                  <Plus style={style.avatarImage} color={'#141923'} />
                </Pressable>
              </HStack>
            </Center>
          
         <Flex direction="row" justifyContent="flex-start" alignItems="center" px={4} ml={-4}>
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
              onPress={() => {setCurrentMode('off')}}>
              <Center>
                <MaterialCommunityIcons name="power" color={currentMode === 'off'? 'rgba(194, 17, 19, 1)':IconColor} size={24} />
              </Center>
            </Pressable>
            <Center>
              <Text
                allowFontScaling={false}
                style={{
                  ...style.ControlPanelTextSelected,
                  color: currentMode === 'off'? 'rgba(194, 17, 19, 1)':IconColor,
                }}>
                {'关机'}
              </Text>
            </Center>
          </VStack>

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
              onPress={() => {setCurrentMode('cold')}}>
              <Center>
                <Cold height={24} width={24} color={currentMode === 'cold'? 'rgba(194, 17, 19, 1)':IconColor} />
              </Center>
            </Pressable>
            <Center>
              <Text
                allowFontScaling={false}
                style={{
                  ...style.ControlPanelTextSelected,
                  color: currentMode === 'cold'? 'rgba(194, 17, 19, 1)':IconColor,
                }}>
                {'制冷'}
              </Text>
            </Center>
          </VStack>

          <VStack
            h={90}
            w={70}
            alignItems="center"
            justifyContent="center">
            <Pressable
              rounded="full"
              bg="rgba(237, 240, 243, 1)"
              p={3}
              onPress={() => {setCurrentMode('warm')}}>
              <Center>
                <Warm height={24} width={24} color={currentMode === 'warm'? 'rgba(194, 17, 19, 1)':IconColor} />
              </Center>
            </Pressable>
            <Center>
              <Text
                allowFontScaling={false}
                style={{
                  ...style.ControlPanelTextSelected,
                  color: currentMode === 'warm'? 'rgba(194, 17, 19, 1)':IconColor,
                }}>
                {'制热'}
              </Text>
            </Center>
          </VStack>
        </Flex>
         <Flex
                direction="row"
                justifyContent={'space-between'}
                // px={'24px'}
                pb={'16px'}
                borderBottomColor={'rgba(227, 232, 239, 1)'}
                borderStyle={'solid'}
                borderBottomWidth={1}/>
                 <Center mt={5}>
                    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                      <Box style={style.SettingItemContainer}>
                        <HStack flexDirection={'row'} alignItems={'center'}>
                           <ChillerEco height={24} width={24} color={'rgba(229, 31, 28, 1)'} />
                          <Text style={style.SettingItemText}>{"节能模式"}</Text>
                        </HStack>
                        <Center pr={4}>
                            <Switch
                              color="rgba(229, 31, 28, 1)"
                              style={{width: 48, height: 24}}
                              checked={isChecked}
                              onChange={async(c) => {
                                setIsChecked(c)
                              }}
                          
                          />
                            </Center>
                      </Box>
                    </Shadow>
                    </Center>
                  <Center mt={2}>
                    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                      <Box style={style.SettingItemContainer}>
                        <HStack flexDirection={'row'} alignItems={'center'}>
                           <EHeat height={24} width={24} color={'rgba(229, 31, 28, 1)'} />
                          <Text style={style.SettingItemText}>{"电辅热"}</Text>
                        </HStack>
                        <Center pr={4}>
                            <Switch
                              color="rgba(229, 31, 28, 1)"
                              style={{width: 48, height: 24}}
                              checked={isCheckedEco}
                              onChange={async(c) => {
                                setIsCheckedEco(c)
                              }}
                          
                          />
                            </Center>
                      </Box>
                    </Shadow>
                    </Center>
                <Center mt={2}>
                    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                      <Box style={style.SettingItemContainer}>
                        <HStack flexDirection={'row'} alignItems={'center'}>
                           <Mute height={24} width={24} color={'rgba(229, 31, 28, 1)'} />
                          <Text style={style.SettingItemText}>{"静音模式"}</Text>
                        </HStack>
                        <Center pr={4}>
                          <Menu
                            w="240"
                            borderRadius={16}
                            mt={2}
                            mr={'-18px'}
                            placement="bottom right"
                            bg={'rgb(243,243,245)'}
                            trigger={triggerProps => getModeTypeIcon(triggerProps)}>
                            {menu && Object.keys(menu)?.map((item, index) => {
                              return (
                                <>
                                  {index > 0 ? (
                                    <Divider w="100%" bg={'rgb(237,237,241)'} key={'dvd' + item} />
                                  ) : null}
                                  <Menu.Item
                                    key={item}
                                    my={1}
                                    onPress={() => {
                                      // onButton(menu[item]);
                                      setIsCheckedMute(item)
                                    }}>
                                    <HStack justifyContent="space-between" w="100%">
                                      {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                      <HStack space={2} alignItems="center">
                                        <Text style={{ color: '#000' }} allowFontScaling={false}>
                                          {item}
                                        </Text>
                                      </HStack>
                                      {/* <ThermostatIcon /> */}
                                    </HStack>
                                  </Menu.Item>
                                </>
                              );
                            })}
                          </Menu>
                        </Center>
                      </Box>
                    </Shadow>
                    </Center>
            <Center mt={2}>
                    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                      <Box style={style.SettingItemContainer}>
                        <HStack flexDirection={'row'} alignItems={'center'}>
                           <ChillerSnow height={24} width={24} color={'rgba(229, 31, 28, 1)'} />
                          <Text style={style.SettingItemText}>{"自动除积雪"}</Text>
                          <Popover
                            placement="top"
                            trigger={triggerProps => getTipTrigger(triggerProps)}>
                            <Popover.Content
                              maxW={'300px'}
                              borderRadius={12}
                              borderColor={'rgba(86, 85, 90, 1)'}>
                              <Popover.Arrow
                                bg={'rgba(86, 85, 90, 1)'}
                                borderColor={'rgba(86, 85, 90, 1)'}
                              />
                              <Popover.Body
                                py={2}
                                bg={'rgba(86, 85, 90, 1)'}
                                _text={{ color: '#fff' }}>
                                {
                                   '开启该功能后，机器在待机状态时根据外环温周期性运转风机，清理积雪。'
                                  }
                              </Popover.Body>
                            </Popover.Content>
                          </Popover>
                        </HStack>
                        <Center pr={4}>
                            <Switch
                              color="rgba(229, 31, 28, 1)"
                              style={{width: 48, height: 24}}
                              checked={isCheckedSnow}
                              onChange={async(c) => {
                                setIsCheckedSnow(c)
                              }}
                          
                          />
                            </Center>
                      </Box>
                    </Shadow>
                    </Center>
                <Center mt={2}>
                    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                      <Box style={style.SettingItemContainer}>
                        <HStack flexDirection={'row'} alignItems={'center'}>
                           <ChillerWheel height={24} width={24} color={'rgba(229, 31, 28, 1)'} />
                          <Text style={style.SettingItemText}>{"水泵轮换"}</Text>
                           <Popover
                            placement="top"
                            trigger={triggerProps => getTipTrigger(triggerProps)}>
                            <Popover.Content
                              maxW={'300px'}
                              borderRadius={12}
                              borderColor={'rgba(86, 85, 90, 1)'}>
                              <Popover.Arrow
                                bg={'rgba(86, 85, 90, 1)'}
                                borderColor={'rgba(86, 85, 90, 1)'}
                              />
                              <Popover.Body
                                py={2}
                                bg={'rgba(86, 85, 90, 1)'}
                                _text={{ color: '#fff' }}>
                                {
                                   '建议系统内水泵一用一备时开启该功能，开启后机器开机时智能判断水泵累计运行时长，择优选择开启水泵'
                                  }
                              </Popover.Body>
                            </Popover.Content>
                          </Popover>
                        </HStack>
                        <Center pr={4}>
                            <Switch
                              color="rgba(229, 31, 28, 1)"
                              style={{width: 48, height: 24}}
                              checked={isCheckedWheel}
                              onChange={async(c) => {
                                setIsCheckedWheel(c)
                              }}
                          
                          />
                            </Center>
                      </Box>
                    </Shadow>
                    </Center>
                     <Center mt={ 10}>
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
            <Box h={100} />
         
              </Box>
           
          </ScrollView>
              </Center>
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
   SheetTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '500',
  },
});

export default ChillerPage;
