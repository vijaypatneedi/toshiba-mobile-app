import {
  Box,
  Button,
  Center,
  Flex,
  FormControl,
  HStack,
  Heading,
  Icon,
  Input,
  Menu,
  Modal,
  Pressable,
  ScrollView,
  Spacer,
  Toast,
} from 'native-base';
import React, {useEffect, useState} from 'react';
import {StyleSheet,  View, SafeAreaView} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DefaultMenuItem from './components/DefaultMenuItem';
import {useNavigation} from '@react-navigation/native';
import {BlurView} from '@react-native-community/blur';
import SelectModal from '../Login/SelectModal';
import {appHouseEdit, appRoomNicknameEdit} from '../../services/Mine/Mine';
import HouseUserAvatar from './components/HouseUserAvatar';
import QRCodeModal from './components/QrcodeModal';
import {useDispatch, useSelector} from 'react-redux';
import Animated, {useSharedValue, withTiming} from 'react-native-reanimated';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getTopSelector = (props: any) => {
  return (
    <Pressable {...props}>
      <Flex flexDirection={'row'}>
        <Center>
          <Text style={style.TopBarText}>
            {props.title?.slice(0, 10) || ''}
          </Text>
        </Center>
        <Center>
          <MaterialCommunityIcons
            name={'chevron-down'}
            color={'#000'}
            size={24}
          />
        </Center>
      </Flex>
    </Pressable>
  );
};

const getRightSelector = (props: any) => {
  return (
    <Pressable {...props}>
      <Center>
        <MaterialCommunityIcons
          name={'dots-vertical'}
          color={'#000'}
          size={24}
        />
      </Center>
    </Pressable>
  );
};

const HouseManagement: React.FC = () => {
  const navigation = useNavigation();
  // const animatedHeight = useSharedValue(85);
  // const [animatedHeight, setAnimatedHeight] = useState(85);
  const animatedHeight = useSharedValue(85);
  const [isOpen, setIsOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showRoomModal, setShowRoomModal] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [modalInput, setModalInput] = useState('');
  const [openShareModal, setOpenShareModal] = useState(false);

  const {houseInfo, houseUserList, currentHouseId, userInfo} = useSelector(
    state => state.Mine,
  );
  const dispatch = useDispatch();

  const [modifyField, setModifyField] = useState<string | null>(null);
  const [modifyTitle, setModifyTitle] = useState('');
  const [modifyLoading, setModifyLoading] = useState(false);

  const [roomInput, setRoomInput] = useState('');
  const [roomOrderNum, setRoomOrderNum] = useState('0');
  const [roomId, setRoomId] = useState(-1);
  const [roomLoading, setRoomLoading] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    getHouseInfo();
  }, [currentHouseId]);

  useEffect(() => {
    setIsAdmin(false);
    houseUserList.forEach(item => {
      if (item.userId === userInfo.userId && item.isAdmin) {
        setIsAdmin(true);
      }
    });
  }, [houseUserList, userInfo]);

  useEffect(() => {
    if (isOpen) {
      let newHeight = 85;
      if (houseInfo?.roomInfo?.length) {
        newHeight = 85 + houseInfo?.roomInfo?.length * 40 + 15;
      }
      animatedHeight.value = withTiming(newHeight, {duration: 200});
    }
  }, [houseInfo]);

  const getHouseInfo = () => {
    dispatch({type: 'Mine/getHouseInfo'});
    dispatch({type: 'Mine/getHouseUser'});
  };

  const refreshHouseList = () => {
    dispatch({type: 'Mine/getAppUserInfo'});
    dispatch({type: 'Control/initHomeScreenList'});
    getHouseInfo();
  };

  const toggleOpen = () => {
    let newHeight = 85;
    if (houseInfo?.roomInfo?.length && !isOpen) {
      newHeight = 85 + houseInfo?.roomInfo?.length * 40 + 15;
    }
    animatedHeight.value = withTiming(newHeight, {duration: 200});

    setIsOpen(!isOpen);
  };

  const selectHouse = (id: number) => {
    dispatch({type: 'Mine/changeSelectHouse', payload: {id}});
  };

  const [orderErrorVisible, setOrderErrorVisible] = useState(true);

  const orderResult = () => {
    if (orderErrorVisible) {
      return (
        <>
          <Flex direction="row" ml="2">
            <Icon
              as={<MaterialCommunityIcons name="alert-circle-outline" />}
              size={3}
              mr="1"
              // mt="0.5"
              color="error.600"
            />
            <Text style={style.textStyles}>请输入数字</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };

  const [nameErrorVisible, setNameErrorVisible] = useState(true);

  const nameResult = () => {
    if (nameErrorVisible) {
      return (
        <>
          <Flex direction="row" ml="2">
            <Icon
              as={<MaterialCommunityIcons name="alert-circle-outline" />}
              size={3}
              mr="1"
              // mt="0.5"
              color="error.600"
            />
            <Text style={style.textStyles}>不能超过20个字符</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };

  const [houseErrorVisible, setHouseErrorVisible] = useState(false);

  const houseResult = () => {
    if (houseErrorVisible) {
      return (
        <>
          <Flex direction="row" ml="2">
            <Icon
              as={<MaterialCommunityIcons name="alert-circle-outline" />}
              size={3}
              mr="1"
              // mt="0.5"
              color="error.600"
            />
            <Text style={style.textStyles}>不能超过20个字符</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };

  useEffect(() => {
    if (modifyTitle === '修改住宅名称') {
      if (modalInput?.length > 20) {
        setHouseErrorVisible(true);
      } else {
        setHouseErrorVisible(false);
      }
    } else {
      setHouseErrorVisible(false);
    }
  }, [modalInput]);
// 计算字符数，汉字算 2 个字符，其他字符算 1 个字符
const calculateLength = (input) => {
  let length = 0;
  // 匹配汉字，计算汉字字符数
  const chineseCharCount = (input.match(/[\u4e00-\u9fa5]/g) || []).length;
  length += chineseCharCount * 2; // 每个汉字占 2 个字符

  // 计算非汉字字符数
  const nonChineseCharCount = input.replace(/[\u4e00-\u9fa5]/g, '').length;
  length += nonChineseCharCount; // 每个非汉字字符占 1 个字符

  return length;
};
  useEffect(() => {
    const totalLength = calculateLength(roomInput);

    // 判断总字符长度是否超过限制
    if (totalLength > 20) {
      setNameErrorVisible(true);  // 显示错误提示
    } else {
      setNameErrorVisible(false); // 隐藏错误提示
    }
  }, [roomInput]);

  useEffect(() => {
    if (/^\d+$/.test(roomOrderNum)) {
      setOrderErrorVisible(false);
    } else {
      setOrderErrorVisible(true);
    }
  }, [roomOrderNum]);
  const [MineTestingSum, setMineTestingSum] = useState({
    ShareHome: 0,
 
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
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
      console.error('Failed to save tab clicks to AsyncStorage', error);
    }
  };


  return (
    <SafeAreaView style={style.container}>
      <View style={style.Container}>
        <View style={style.TopBar}>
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
          <View>
            {userInfo?.houseInfo?.length < 1 ? null : (
              <Menu
                w="150"
                borderRadius={16}
                mt={2}
                placement="bottom"
                trigger={triggerProps =>
                  getTopSelector({
                    ...triggerProps,
                    title: userInfo?.houseInfo?.filter(
                      item => item.houseId === currentHouseId,
                    )[0]?.houseName,
                  })
                }>
                {userInfo?.houseInfo?.length ? (
                  userInfo?.houseInfo?.map(item => (
                    <Menu.Item
                      borderRadius={12}
                      _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                      key={item.houseId}
                      onPress={() => {
                        selectHouse(item.houseId);
                      }}>
                      <Box py={1}>
                        <Text style={style.MenuText}>{item.houseName}</Text>
                      </Box>
                    </Menu.Item>
                  ))
                ) : (
                  <Menu.Item>暂无数据</Menu.Item>
                )}
              </Menu>
            )}
          </View>
          <View>
            {userInfo?.houseInfo?.length < 1 ? null : (
              <Menu
                w="240"
                mt={2}
                placement="bottom right"
                borderRadius={20}
                trigger={triggerProps => getRightSelector(triggerProps)}>
                <Menu.Item
                  borderRadius={10}
                  onPress={() => {
                    setOpenShareModal(true);
                       handleTabPress("ShareHome")
                  }}>
                  <Flex
                    // p={2}
                    direction="row"
                    justifyContent={'center'}
                    alignItems={'center'}>
                    <MaterialCommunityIcons
                      name={'share-variant-outline'}
                      color={'#000'}
                      size={20}
                    />
                    <Text style={style.RightMenuText}>分享住宅</Text>
                  </Flex>
                </Menu.Item>
              </Menu>
            )}
          </View>
        </View>
        {userInfo?.houseInfo?.length < 1 ? (
          <Center h={200}>
            <Text>暂无房间信息</Text>
          </Center>
        ) : (
          <View style={style.BottomContainer}>
            <ScrollView px={6} py={4} height={'50%'}>
              <Box backgroundColor={'white'} borderRadius={20} py={4}>
                <Pressable
                  onPress={() => {
                    navigation.navigate('HouseUser');
                  }}>
                  <Flex
                    px={4}
                    pb={2}
                    direction="row"
                    justifyContent={'space-between'}
                    alignItems={'center'}>
                    <Text style={style.SectionTitle}>住宅用户</Text>
                    <MaterialCommunityIcons
                      name={'chevron-right'}
                      color={'#000'}
                      size={24}
                    />
                  </Flex>
                </Pressable>
                <Center px={10}>
                  <Flex
                    direction="row"
                    justifyContent={'space-around'}
                    alignItems={'center'}>
                    {houseUserList?.slice(0, 2).map(item => (
                      <HouseUserAvatar
                        key={item.userId}
                        name={item.nickName || item.userName}
                        showTag={item.isAdmin}
                        uri={item.avatar}
                      />
                    ))}
                    {houseUserList?.length > 0 && isAdmin && (
                      <HouseUserAvatar
                        add
                        onPress={() => {
                          setOpenShareModal(true);
                        }}
                      />
                    )}
                  </Flex>
                </Center>
              </Box>
              <Box backgroundColor={'white'} borderRadius={20} py={1} mt={3}>
                <Heading
                  style={{fontSize: 18}}
                  textAlign={'left'}
                  px={4}
                  py={1}>
                  {'住宅信息'}
                </Heading>
                <DefaultMenuItem
                  title="住宅名称"
                  extraContent={houseInfo?.houseName || ''}
                  onPress={() => {
                    if (isAdmin) {
                      setModalInput(houseInfo?.houseName || '');
                      setModifyField('houseName');
                      setModifyTitle('修改住宅名称');
                      setShowModal(true);
                    } else {
                      if (!Toast.isActive('house-toast')) {
                        Toast.show({
                          id: 'house-toast',
                          title: '非管理员不能修改',
                        });
                      }
                    }
                  }}
                />
                <DefaultMenuItem
                  title="住宅地区"
                  vertical
                  extraContent={
                    houseInfo?.province +
                      houseInfo?.city +
                      houseInfo?.district || ''
                  }
                  onPress={() => {
                    if (isAdmin) {
                      setShowPicker(true);
                    } else {
                      if (!Toast.isActive('house-toast')) {
                        Toast.show({
                          id: 'house-toast',
                          title: '非管理员不能修改',
                        });
                      }
                    }
                  }}
                />
                <DefaultMenuItem
                  title="详细地址"
                  vertical
                  extraContent={houseInfo?.fullAddress || ''}
                  onPress={() => {
                    if (isAdmin) {
                      setModalInput(houseInfo?.fullAddress || '');
                      setModifyField('fullAddress');
                      setModifyTitle('修改详细地址');
                      setShowModal(true);
                    } else {
                      if (!Toast.isActive('house-toast')) {
                        Toast.show({
                          id: 'house-toast',
                          title: '非管理员不能修改',
                        });
                      }
                    }
                  }}
                />
              </Box>
              <Animated.View
                style={{
                  ...style.CollapseView,
                  height: animatedHeight,
                }}>
                <Box backgroundColor={'white'} borderRadius={20} py={3} mt={3}>
                  <Pressable onPress={toggleOpen}>
                    <Flex
                      px={4}
                      // pb={2}
                      direction="row"
                      justifyContent={'space-between'}
                      alignItems={'center'}>
                      <Text style={style.SectionTitle}>房间信息</Text>
                      <MaterialCommunityIcons
                        name={isOpen ? 'chevron-down' : 'chevron-up'}
                        color={'#000'}
                        size={24}
                      />
                    </Flex>
                    {isOpen && houseInfo?.roomInfo?.length > 0 && (
                      <>
                        {houseInfo?.roomInfo?.map(item => (
                          <DefaultMenuItem
                            key={'roomlist' + item.roomId}
                            icon="cube-outline"
                            title={item.roomName}
                            onPress={() => {
                              if (isAdmin) {
                            
                                setRoomId(item.roomId);
                                setRoomInput(item.roomName);
                                setRoomOrderNum(item.orderNum.toString());
                                setShowRoomModal(true);
                              } else {
                                if (!Toast.isActive('house-toast')) {
                                  Toast.show({
                                    id: 'house-toast',
                                    title: '非管理员不能修改',
                                  });
                                }
                              }
                            }}
                          />
                        ))}
                      </>
                    )}
                  </Pressable>
                </Box>
              </Animated.View>
              <Box h={12} />
            </ScrollView>
          </View>
        )}
        {(openShareModal || showModal || showPicker || showRoomModal) && (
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
          _backdrop={{bg: 'transparent'}}>
          <Modal.Content
            maxWidth="400px"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={20}>
            <Flex direction="row" mt={5} px={5}>
              <Box flex={0.5}>
                <Pressable onPress={() => setShowModal(false)}>
                  <MaterialCommunityIcons
                    name={'close'}
                    color={'#000'}
                    size={24}
                  />
                </Pressable>
              </Box>
              <Center>
                <Text style={style.ModalTitle}>{modifyTitle}</Text>
              </Center>
              <Box flex={0.5} />
            </Flex>
            <Modal.Body>
              <FormControl isInvalid={houseErrorVisible}>
                <Input
                  h={52}
                  rounded={16}
                  backgroundColor={'#fff'}
                  mt={5}
                  mb={2}
                  _focus={{
                    borderColor: '#002EFF', // 输入时边框颜色
                  }}
                  _input={{
                    fontSize: 16,
                    fontFamily: 'PingFang SC',
                    color: '#252a32',
                    paddingLeft: 6,
                  }}
                  value={modalInput}
                  onChangeText={value => {
                    setModalInput(value);
                  }}
                />
                <FormControl.ErrorMessage>
                  {houseResult()}
                </FormControl.ErrorMessage>
              </FormControl>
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
                    setShowModal(false);
                  }}>
                  <Center>
                    <Text style={style.ModalCancelText}>取消</Text>
                  </Center>
                </Button>
                <Spacer />
                <Button
                  disabled={modalInput?.length <= 0 || houseErrorVisible}
                  bg={
                    modalInput?.length <= 0 || houseErrorVisible
                      ? 'rgba(227, 232, 239, 1)'
                      : 'rgba(229, 31, 28,  .8)'
                  }
                  _pressed={{bg: modalInput?.length <= 0 || houseErrorVisible
                      ? 'rgba(207, 212, 219, 1)'
                      : 'rgba(229, 31, 28,  .8)'}}
                  style={{width: 120, height: 50}}
                  rounded={'full'}
                  isLoading={modifyLoading}
                  onPress={() => {
                    setModifyLoading(true);
                    const param: {houseId: number; [a: string]: string} = {
                      houseId: currentHouseId,
                    };
                    if (modifyField) {
                      param[modifyField] = modalInput;
                  
                      appHouseEdit(param)
                        .then(res => {
                         
                          if (res.data?.appHouseConfigEdit) {
                            Toast.show({title: '修改成功'});
                          } else {
                            Toast.show({title: res.errors[0].message});
                          }
                          refreshHouseList();
                          setModifyLoading(false);
                          setShowModal(false);
                        })
                        .catch(e => {
                    
                          setModifyLoading(false);
                          setShowModal(false);
                        });
                    }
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
          useRNModal
          isOpen={showRoomModal}
          onClose={() => setShowRoomModal(false)}
          _backdrop={{bg: 'transparent'}}>
          <Modal.Content
            maxWidth="400px"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={20}>
            <Flex direction="row" mt={5} px={5}>
              <Box flex={0.5}>
                <Pressable onPress={() => setShowRoomModal(false)}>
                  <MaterialCommunityIcons
                    name={'close'}
                    color={'#000'}
                    size={24}
                  />
                </Pressable>
              </Box>
              <Center>
                <Text style={style.ModalTitle}>修改房间信息</Text>
              </Center>
              <Box flex={0.5} />
            </Flex>
            <Modal.Body>
              <View style={style.inputLabel}>
                <Text style={[style.label, style.textTypo1]}>
                  <Text style={style.text7}>房间名称</Text>
                  <Text style={style.text8}>*</Text>
                </Text>
              </View>
              <FormControl isInvalid={nameErrorVisible}>
                <Input
                  mt={2}
                  mb={2}
                  h={52}
                  rounded={16}
                  backgroundColor="#fff"
                  value={roomInput}
                  onChangeText={value => {
                    setRoomInput(value);
                  }}
                  _focus={{
                    borderColor: '#002EFF', // 输入时边框颜色
                    // borderWidth: 2, // 可选：设置边框宽度
                  }}
                  _input={{
                    fontSize: 16,
                    fontFamily: 'PingFang SC',
                    color: '#252a32',
                    paddingLeft: 6,
                  }}
                />
                <FormControl.ErrorMessage>
                  {nameResult()}
                </FormControl.ErrorMessage>
              </FormControl>
              <View style={style.inputLabel}>
                <Text style={[style.label, style.textTypo1]}>
                  <Text style={style.text7}>顺序权重</Text>
                  <Text style={style.text8}>*</Text>
                </Text>
              </View>
              <FormControl isInvalid={orderErrorVisible}>
                <Input
                  h={52}
                  mt={2}
                  rounded={16}
                  backgroundColor="#fff"
                  value={roomOrderNum}
                  onChangeText={value => {
                    setRoomOrderNum(value);
                  }}
                  _focus={{
                    borderColor: '#002EFF', // 输入时边框颜色
                  }}
                  _input={{
                    fontSize: 16,
                    fontFamily: 'PingFang SC',
                    color: '#252a32',
                    paddingLeft: 6,
                  }}
                />
                <FormControl.ErrorMessage>
                  {orderResult()}
                </FormControl.ErrorMessage>
              </FormControl>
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
                    setShowRoomModal(false);
                  }}>
                  <Center>
                    <Text style={style.ModalCancelText}>取消</Text>
                  </Center>
                </Button>
                <Spacer />
                <Button
                  disabled={
                    roomInput?.length <= 0 ||
                    orderErrorVisible ||
                    nameErrorVisible
                  }
                  bg={
                    roomInput?.length <= 0 ||
                    orderErrorVisible ||
                    nameErrorVisible
                      ? 'rgba(163, 195, 255, 1)'
                      : 'rgba(229, 31, 28, 1)'
                  }
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{width: 120, height: 50}}
                  rounded={'full'}
                  isLoading={roomLoading}
                  onPress={() => {
                    setRoomLoading(true);
                    appRoomNicknameEdit(
                      roomId,
                      currentHouseId,
                      roomInput,
                      parseInt(roomOrderNum, 10),
                    )
                      .then(res => {
                     
                        if (res.data?.appRoomNicknameEdit) {
                          Toast.show({title: '修改成功'});
                        } else {
                          Toast.show({title: res?.extensions?.errors[0].message});
                        }
                        refreshHouseList();
                        setRoomLoading(false);
                        setShowRoomModal(false);
                      })
                      .catch(e => {
                     
                        setRoomLoading(false);
                        setShowRoomModal(false);
                      });
                  }}>
                  <Center>
                    <Text style={style.ModalSaveText}>保存</Text>
                  </Center>
                </Button>
              </HStack>
            </Center>
          </Modal.Content>
        </Modal>
        <QRCodeModal
          openShareModal={openShareModal}
          onClose={() => {
            setOpenShareModal(false);
          }}
        />
        <SelectModal
          title="选择住宅地区"
          isOpen={showPicker}
          onCancel={() => {
            setShowPicker(false);
          }}
          isLoading={modifyLoading}
          onSubmit={value => {
            setModifyLoading(true);
            const param = {
              houseId: currentHouseId,
              province: value.items[0].label,
              city: value.items[1].label,
              district: value.items[2].label,
            };
            appHouseEdit(param)
              .then(res => {
              
                if (res.data.appHouseConfigEdit) {
                  Toast.show({title: '修改成功'});
                } else {
                  Toast.show({title: res.errors[0].message});
                }
                refreshHouseList();
                setModifyLoading(false);
                setShowPicker(false);
              })
              .catch(e => {
             
                setModifyLoading(false);
                setShowPicker(false);
              });
          }}
        />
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
  TopBarText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
  RightMenuText: {
    marginLeft: 10,
    // marginTop: -4,
    fontWeight: 'bold',
    color: '#000',
  },
  SectionTitle: {
    fontSize: 18,
    // lineHeight: 28,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  AvatarName: {textAlign: 'center', color: 'rgba(107, 117, 131, 1)'},
  CollapseView: {overflow: 'hidden', borderRadius: 20},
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
  QrcodeText: {
    color: '#000',
    fontSize: 16,
  },
  BottomContainer: {
    backgroundColor: '#EDF0F3',
    minHeight: '100%',
    width: '100%',
    paddingBottom: 100,
    borderRadius: 20,
  },
  MenuText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  inputLabel: {
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  label: {
    color: '#141923',
    textAlign: 'left',
    lineHeight: 24,
    fontSize: 16,
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  textTypo1: {
    textAlign: 'left',
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  text7: {
    color: '#141923',
    textAlign: 'left',
    lineHeight: 24,
    fontSize: 16,
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  text8: {
    color: '#ea0029',
  },
  textStyles: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'black',
  },
});

export default HouseManagement;
