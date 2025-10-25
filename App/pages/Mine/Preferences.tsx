import {
  Actionsheet,
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Modal,
  Pressable,
  ScrollView,
  Select,
  Popover,
  Spacer,
  VStack,
  Toast,
  Menu,
} from 'native-base';
import React, {useEffect, useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  StyleSheet,
  
  View,
  SafeAreaView,
  Platform,
  Dimensions,
} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DefaultMenuItem from './components/DefaultMenuItem';
import {useNavigation} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {useDispatch, useSelector} from 'react-redux';
import {BlurView} from '@react-native-community/blur';
import {PickerView, Provider, Switch} from '@ant-design/react-native';
import Clock from '../../static/svg/Clock.svg';
import {editPreferences} from '../../services/Mine/Setting';

function addTimeSlots(list) {
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 60; j += 5) {
      const timeLabel = `${i}:${j < 10 ? '0' + j : j}`;
      list.push({
        label: timeLabel,
        value: timeLabel,
      });
    }
  }
}

function getTimeSelection() {
  const list = [];
  // list.push({
  //   label: '无',
  //   value: 'none',
  // });

  addTimeSlots(list);

  return list;
}

const Preferences: React.FC = () => {
  const navigation = useNavigation();
  const tabBarHeight = useBottomTabBarHeight();
  const [bottomPadding, setBottomPadding] = useState(
    Platform.OS === 'ios' ? 125 : 65 + tabBarHeight,
  );
  const [openUnitModal, setOpenUnitModal] = useState(false);
  const [openStepModal, setOpenStepModal] = useState(false);
  const [openTimeModal, setOpenTimeModal] = useState(false);
  const [action, setAction] = useState(false);

  const [openSlient, setOpenSlient] = useState(false);

  const [pickerLeft, setPickerLeft] = useState(['0:00']);
  const [pickerRight, setPickerRight] = useState(['0:00']);

  const dataA = getTimeSelection();

  const [tempValue, setTempValue] = useState('');
  const [stepValue, setStepValue] = useState('');
  const [timeValue, setTimeValue] = useState('');
  const [CareTemp,setCareTemp] = useState(false);
  const [CareModal,setCareModal] = useState(false);
  const [OperationSwitch,setOperationSwitch] = useState(false);
  const {userPreferences} = useSelector(state => state.Mine);
  const dispatch = useDispatch();

  const refreshPerferences = () => {
    dispatch({type: 'Mine/getPreferences'});
  };
  const getAccord = async () => {
    try {
      const value = await AsyncStorage.getItem('CareF');
    
      
      if(value === 'true'){
        setCareTemp(true);
      }else{
        setCareTemp(false);
      }
      return value;
    } catch (error) {
      // Error retrieving data
    }
  };

  useEffect(() => {
    refreshPerferences();
    getAccord();
  }, []);

  const handleSTime = () => {
    if (userPreferences?.silentStartTime) {
      setPickerLeft([userPreferences?.silentStartTime]);
      setPickerRight([userPreferences?.silentEndTime]);
      setTimeValue(
        userPreferences?.silentStartTime + '-' + userPreferences?.silentEndTime,
      );
    } else {
      setPickerLeft(['none']);
      setPickerRight(['none']);
      setTimeValue('');
    }
  };

  useEffect(() => {
    if (userPreferences?.silentStartTime) {
      setOpenSlient(true);
    } else {
      setOpenSlient(false);
    }
    handleSTime();
  }, [userPreferences]);

  useEffect(() => {
    setBottomPadding(Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight);
  }, [tabBarHeight]);


  const [MineTestingSum, setMineTestingSum] = useState({
    CareSum: 0,
    DiySum:0,
  });
  const loadClicks = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('MineTestingSum');
      if (storedTabSum) {
        setMineTestingSum(JSON.parse(storedTabSum)); // 解析并更新状态
      }
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
    }
  };
  // 从 AsyncStorage 读取点击次数
  useEffect(() => {
    

    loadClicks();
  }, []);

  // 更新点击次数并存储到 AsyncStorage
  const handleTabPress = async (tabKey) => {
    
    try {
      const result = await AsyncStorage.getItem('MineTestingSum');
      const storedTabSum = JSON.parse(result);
      const updatedTabSum = {
        ...storedTabSum,
        [tabKey]: isNaN(storedTabSum[tabKey]) ? 0 + 1 : storedTabSum[tabKey] + 1,
      };
     
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(updatedTabSum)); // 保存到 AsyncStorage
    } catch (error) {
      console.error('Failed to save tab clicks to AsyncStorage', error);
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
    }
  }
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
          borderWidth={1}  // 设置边框宽度
          borderColor="gray.300"  // 设置边框颜色为灰色
          >
            <HStack ml="1.5" justifyContent="space-between" alignItems="center" h="100%">
              <Center h={52}  ml={4}>
                <Text style={{
                   fontSize: 16,
                   fontFamily: 'PingFang SC',
                   paddingLeft: 2,
                   color:'#000'
                }}>
                {`${stepValue}${
                      userPreferences?.temperatureUnit === 'f' ? '°F' : '°C'
                    }`}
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
    <SafeAreaView style={style.container}>
      <View style={style.Container}>
        <View style={style.TopBar}>
          <Pressable
            style={style.TopBarItem}
            onPress={() => {
              navigation.goBack();
            }}>
            <MaterialCommunityIcons
              name={'chevron-left'}
              color={'#000'}
              size={24}
            />
          </Pressable>
          <Center>
            <Text style={style.TopBarText}>偏好设置</Text>
          </Center>
          <View style={style.TopBarItem} />
        </View>
        <View style={{...style.BottomContainer, paddingBottom: bottomPadding}}>
          <ScrollView px={6} py={2} height={'50%'}>
            <Box backgroundColor={'white'} borderRadius={20} py={3} mt={3}>
              {/* <DefaultMenuItem
                title="自动发起报修工单"
                extraContent={`${userPreferences?.autoOpenRepairOrder === 0 ?'关':'开' }`}
                onPress={() => {
                  // navigation.navigate('Preferences');
                  setOperationSwitch(true);
                }}
              /> */}
              <DefaultMenuItem
                title="温度单位"
                extraContent={
                  userPreferences?.temperatureUnit === 'f'
                    ? '华氏度/°F'
                    : '摄氏度/°C'
                }
                onPress={() => {
                  setTempValue(userPreferences?.temperatureUnit);
                  setOpenUnitModal(true);
                }}
              />
              <DefaultMenuItem
                title="温度刻度"
                extraContent={`${userPreferences?.temperatureUnitScale}${
                  userPreferences?.temperatureUnit === 'f' ? '°F' : '°C'
                }`}
                onPress={() => {
                  setStepValue(userPreferences?.temperatureUnitScale);
                  setOpenStepModal(true);
                }}
              />
                <DefaultMenuItem 
                  title="关怀模式" 
                  extraContent={CareTemp?'开':'关'} 
                  onPress={()=>{
                    handleTabPress('CareSum');
                    setCareModal(true);
                    // navigation.navigate('Mine')
                    // navigation.navigate('HomeMenu')
                  }} 
                />
              <DefaultMenuItem
                slice={11}
                title="个性化推荐"
                extraContent={
                  userPreferences?.silentStartTime
                    ? userPreferences?.silentStartTime +
                      '-' +
                      userPreferences?.silentEndTime
                    : '关'
                }
                onPress={() => {
                  handleTabPress('DiySum');
                  setOpenTimeModal(true);
                }}
              />
            </Box>
            <Box h={12} />
          </ScrollView>
        </View>
      </View>
      {(openUnitModal || openStepModal || openTimeModal || CareModal || OperationSwitch) && (
        <BlurView
          style={style.absolute}
          blurType="light"
          blurAmount={5}
          reducedTransparencyFallbackColor="white"
        />
      )}
      <Modal
        isOpen={CareModal}
        w={'400px'}
        onClose={() => setCareModal(false)}
        _backdrop={{bg: 'transparent'}}>
        <Modal.Content
          maxWidth="400px"
          bg={'rgba(248, 250, 252, 1)'}
          borderRadius={20}>
          <Flex direction="row" mt={5} px={5}>
            <Box flex={0.5}>
              <Pressable onPress={() => setCareModal(false)}>
                <MaterialCommunityIcons
                  name={'close'}
                  color={'#000'}
                  size={24}
                />
              </Pressable>
            </Box>
            <Center>
              <Text style={style.ModalTitle}>关怀模式</Text>
            </Center>
            <Box flex={0.5} />
          </Flex>
          <Modal.Body>
            <Center>
              <VStack>
                <HStack alignItems={'center'} w={'full'} mb={2}>
                  <Text style={style.SelectTitle}>开启关怀模式后，界面将切换为简洁易懂的大字体，帮助长辈和视力较弱的用户更轻松地使用应用。</Text>     
                </HStack>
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
                onPress={async() => {
                  await setCareTemp(false);
                  await setCareModal(false);
                  await AsyncStorage.setItem('CareF', 'false');
                  // navigation.navigate('Mine')
                  // navigation.navigate('HomeMenu')
                  await navigation.reset({
                    index: 0,
                    routes: [{name: 'App'}],
                  });
                }}>
                <Center>
                  <Text style={style.ModalCancelText}>关闭</Text>
                </Center>
              </Button>
              <Spacer />
              <Button
                bg={'rgba(229, 31, 28, 1)'}
                _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                style={{width: 120, height: 50}}
                rounded={'full'}
                onPress={async() => {
                  await setCareTemp(true);
                  await setCareModal(false);
                  await AsyncStorage.setItem('CareF', 'true');
                  // navigation.navigate('Mine')
                  // navigation.navigate('HomeMenu')
                  await navigation.reset({
                    index: 0,
                    routes: [{name: 'App'}],
                  });
                }}>
                <Center>
                  <Text style={style.ModalSaveText}>开启</Text>
                </Center>
              </Button>
            </HStack>
          </Center>
        </Modal.Content>
      </Modal>
      <Modal
        isOpen={OperationSwitch}
        w={'400px'}
        onClose={() => setOperationSwitch(false)}
        _backdrop={{bg: 'transparent'}}>
        <Modal.Content
          maxWidth="400px"
          bg={'rgba(248, 250, 252, 1)'}
          borderRadius={20}>
          <Flex direction="row" mt={5} px={5}>
            <Box flex={0.5}>
              <Pressable onPress={() => setOperationSwitch(false)}>
                <MaterialCommunityIcons
                  name={'close'}
                  color={'#000'}
                  size={24}
                />
              </Pressable>
            </Box>
            <Center>
              <Text style={style.ModalTitle}>自动发起报修工单</Text>
            </Center>
            <Box flex={0.5} />
          </Flex>
          <Modal.Body>
            <Center>
              <VStack>
                <HStack alignItems={'center'} w={'full'} mb={2}>
                  <Text style={style.SelectTitle}>是否开启自动发起保修工单？</Text>     
                </HStack>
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
                onPress={async() => {
                  await editPreferences({auto_open_repair_order: 0}).then(res => {
                    refreshPerferences();
                  });
                  await setOperationSwitch(false);
                 
                 
                }}>
                <Center>
                  <Text style={style.ModalCancelText}>关闭</Text>
                </Center>
              </Button>
              <Spacer />
              <Button
               bg={'rgba(229, 31, 28, 1)'}
               _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                style={{width: 120, height: 50}}
                rounded={'full'}
                onPress={async() => {
                  await editPreferences({auto_open_repair_order: 1}).then(res => {
                    refreshPerferences();
                  });
                  await setOperationSwitch(false);
                  
                 
                }}>
                <Center>
                  <Text style={style.ModalSaveText}>开启</Text>
                </Center>
              </Button>
            </HStack>
          </Center>
        </Modal.Content>
      </Modal>
      <Modal
        isOpen={openUnitModal}
        onClose={() => setOpenUnitModal(false)}
        _backdrop={{bg: 'transparent'}}>
        <Modal.Content
          maxWidth="400px"
          bg={'rgba(248, 250, 252, 1)'}
          borderRadius={20}>
          <Flex direction="row" mt={5} px={5}>
            <Box flex={0.5}>
              <Pressable onPress={() => setOpenUnitModal(false)}>
                <MaterialCommunityIcons
                  name={'close'}
                  color={'#000'}
                  size={24}
                />
              </Pressable>
            </Box>
            <Center>
              <Text style={style.ModalTitle}>修改温度单位</Text>
            </Center>
            <Box flex={0.5} />
          </Flex>
          <Modal.Body>
            <Center>
              <VStack>
                <Text style={style.SelectTitle}>温度单位</Text>
                <Select
                  h={52}
                  selectedValue={tempValue}
                  minWidth="260"
                  placeholder="选择温度单位"
                  // _item={{borderRadius: 16}}
                  mt={1}
                  rounded={16}
                  backgroundColor="#fff"
                  // borderRadius={16}
                  fontSize={16}
                  _item={{
                    _text: {
                      fontSize: 16,
                      fontFamily: 'PingFang SC',
                      paddingLeft: 6,
                    },
                  }}
                  color={'rgba(37, 42, 50, 1)'}
                  onValueChange={itemValue => {
                    setTempValue(itemValue);
                  }}>
                  <Select.Item label="摄氏度/°C" value="c" />
                  <Select.Item label="华氏度/°F" value="f" />
                </Select>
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
                  setOpenUnitModal(false);
                  setTempValue('');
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
                  if (tempValue === 'c' || tempValue === 'f') {
                    editPreferences({temperature_unit: tempValue}).then(res => {
                      refreshPerferences();
                    });
                    setOpenUnitModal(false);
                  }
                  setTempValue('');
                }}>
                <Center>
                  <Text style={style.ModalSaveText}>保存</Text>
                </Center>
              </Button>
            </HStack>
          </Center>
        </Modal.Content>
      </Modal>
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
              <Text style={style.ModalTitle}>修改温度刻度</Text>
            </Center>
            <Box flex={0.5} />
          </Flex>
          <Modal.Body>
            <Center>
              <VStack>
                <Text style={style.SelectTitle}>温度刻度</Text>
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
                        
                      setStepValue("0.5");
                      
                    }}>
                    
                    <HStack justifyContent="space-between" w="100%">
                      {/* 左侧内容：getHQLS 和 item 左右排列 */}
                      <HStack space={2} alignItems="center">
                        <Text style={{color:'#000'}} allowFontScaling={false}>{`0.5${
                      userPreferences?.temperatureUnit === 'f' ? '°F' : '°C'
                    }`}</Text>
                      </HStack>
                    </HStack>
                  </Menu.Item>
                  <Menu.Item
                    my={1}
                    onPress={() => {
                      
                      setStepValue("1.0");
                    }}>
                    
                    <HStack justifyContent="space-between" w="100%">
                      {/* 左侧内容：getHQLS 和 item 左右排列 */}
                      <HStack space={2} alignItems="center">
                        <Text style={{color:'#000'}} allowFontScaling={false}>{`1.0${
                      userPreferences?.temperatureUnit === 'f' ? '°F' : '°C'
                    }`}</Text>
                      </HStack>
                    </HStack>
                  </Menu.Item>
                  
                      </Menu>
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
                  setStepValue('');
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
                  if (stepValue === '1.0' || stepValue === '0.5') {
                    editPreferences({temperature_unit_scale: stepValue}).then(
                      res => {
                        refreshPerferences();
                      },
                    );
                    setOpenStepModal(false);
                  }
                  setTempValue('');
                }}>
                <Center>
                  <Text style={style.ModalSaveText}>保存</Text>
                </Center>
              </Button>
            </HStack>
          </Center>
        </Modal.Content>
      </Modal>
      <Modal
        isOpen={openTimeModal}
        w={'400px'}
        onClose={() => setOpenTimeModal(false)}
        _backdrop={{bg: 'transparent'}}>
        <Modal.Content
          maxWidth="400px"
          bg={'rgba(248, 250, 252, 1)'}
          borderRadius={20}>
          <Flex direction="row" mt={5} px={5}>
            <Box flex={0.5}>
              <Pressable onPress={() => setOpenTimeModal(false)}>
                <MaterialCommunityIcons
                  name={'close'}
                  color={'#000'}
                  size={24}
                />
              </Pressable>
            </Box>
            <Center>
              <Text style={style.ModalTitle}>设置个性化推荐</Text>
            </Center>
            <Box flex={0.5} />
          </Flex>
          <Modal.Body>
            <Center>
              <VStack>
                <HStack alignItems={'center'} w={'full'} mb={2}>
                  <Text style={style.SelectTitle}>开启免打扰</Text>
                  <Switch
                    checked={openSlient}
                    style={{width: 48, height: 24, marginLeft: 10}}
                    color="rgba(229, 31, 28, 1)"
                    onChange={() => {
                      setOpenSlient(!openSlient);
                    }}
                  />
                </HStack>
                {openSlient && (
                  <>
                    {/* <Text style={style.SelectTitle}>时间</Text> */}
                    <Pressable onPress={() => setAction(true)}>
                      <View style={[style.input, style.inputBorder]}>
                        <View style={[style.wrapText, style.wrapSpaceBlock]}>
                          <Text style={[style.placeholder, style.text5Typo]}>
                            {timeValue || '请输入时间'}
                          </Text>
                        </View>
                        <Clock style={style.iconTrailing} />
                      </View>
                    </Pressable>
                    <Center mt={2}>
                      <Text style={style.ModalInfo}>
                        在该时间段内，您将不会收到app推送实时消息
                      </Text>
                    </Center>
                  </>
                )}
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
                  setOpenTimeModal(false);
                  handleSTime();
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
                  const clear =
                    (pickerLeft[0] === 'none' && pickerRight[0] === 'none') || !openSlient;
                  editPreferences(
                    {
                      silent_start_time: pickerLeft[0],
                      silent_end_time: pickerRight[0],
                    },
                    clear,
                  ).then(res => {
                    refreshPerferences();
                  });
                  setOpenTimeModal(false);
                  setTimeValue('');
                  setPickerLeft(['none']);
                  setPickerRight(['none']);
                }}>
                <Center>
                  <Text style={style.ModalSaveText}>保存</Text>
                </Center>
              </Button>
            </HStack>
          </Center>
        </Modal.Content>
      </Modal>
      <Actionsheet
        hideDragIndicator
        isOpen={action}
        _backdrop={{bg: 'transparent'}}
        onClose={() => {
          setAction(false);
        }}>
        <Actionsheet.Content bg={'rgba(248, 250, 252, 1)'} px={0}>
          <Center>
            <Text style={{position: 'absolute'}}>to</Text>
            <HStack>
              <Provider>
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
                  itemHeight={40}
                  itemStyle={{
                    lineHeight: 20,
                    textAlignVertical: 'center',
                  }}
                  renderMaskTop={() => (
                    <View
                      style={{
                        flex: 1,
                        backgroundColor: 'transparent',
                      }}
                    />
                  )}
                  data={dataA}
                  cols={1}
                  value={pickerLeft}
                  onChange={value => setPickerLeft(value)}
                  // style={{height: 120}}
                />
              </Provider>
              <Provider>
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
                  itemHeight={40}
                  itemStyle={{
                    lineHeight: 20,
                    textAlignVertical: 'center',
                  }}
                  renderMaskTop={() => (
                    <View
                      style={{
                        flex: 1,
                        backgroundColor: 'transparent',
                      }}
                    />
                  )}
                  data={dataA}
                  cols={1}
                  value={pickerRight}
                  onChange={value => setPickerRight(value)}
                  // style={{height: 120}}
                />
              </Provider>
            </HStack>
          </Center>
          <Center
            style={{
              width: '100%',
              borderTopColor: 'rgba(227, 232, 239, 1)',
              borderTopWidth: 1,
              borderStyle: 'solid',
            }}>
            <VStack>
              <Button
                bg={'rgba(229, 31, 28, 1)'}
                _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                mt={4}
                style={{width: Dimensions.get('window').width - 40, height: 50}}
                rounded={'full'}
                onPress={() => {
             
                  if (pickerLeft[0] === 'none' && pickerRight[0] === 'none') {
                    setTimeValue('');
                  }else if(pickerLeft[0] === 'none' && pickerRight[0] !== 'none'){
                    setPickerLeft(['0:00'])
                    setTimeValue('0:00' + '-' + pickerRight);
                  }else if(pickerLeft[0] !== 'none' && pickerRight[0] === 'none'){
                    setPickerRight(['0:00'])
                    setTimeValue(pickerLeft + '-' + '0:00');
                  }
                   else if (pickerLeft[0] === pickerRight[0]) {
                    setPickerLeft(['none']);
                    setPickerRight(['none']);
                    setTimeValue('');
                    Toast.show({
                      title: '开始时间和结束时间不能相同',
                    });
                  } else {
                    setTimeValue(pickerLeft + '-' + pickerRight);
                  }
                  setAction(false);
                }}>
                <Center>
                  <Text style={style.ModalSaveText}>确定</Text>
                </Center>
              </Button>
              <Button
                mt={4}
                mb={2}
                style={{width: Dimensions.get('window').width - 40, height: 50}}
                bg={'rgba(227, 232, 239, 1)'}
                _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                rounded={'full'}
                onPress={() => {
                  setAction(false);
                }}>
                <Center>
                  <Text style={style.ModalCancelText}>取消</Text>
                </Center>
              </Button>
            </VStack>
          </Center>
        </Actionsheet.Content>
      </Actionsheet>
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
  TopBarItem: {
    flex: 1,
  },
  TopBarText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
  CollapseView: {overflow: 'hidden', borderRadius: 20},
  BottomContainer: {
    backgroundColor: '#EDF0F3',
    height: '100%',
    width: '100%',
    borderRadius: 20,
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
  SelectTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    marginTop:10,
  },
  ModalInfo: {
    fontSize: 12,
    color: 'rgba(107, 117, 131, 1)',
  },
  iconTrailing: {
    width: 24,
    height: 24,
  },
  text5Typo: {
    color: '#a1a09f',
    textAlign: 'left',
    fontFamily: 'PingFang SC',
  },
  placeholder: {
    fontWeight: '500',
    lineHeight: 24,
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
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 16,
    borderStyle: 'solid',
    padding: 12,
    flexDirection: 'row',
    alignSelf: 'stretch',
    backgroundColor: '#fff',
  },
});

export default Preferences;
