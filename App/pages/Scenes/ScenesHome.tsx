import {
  Box,
  Center,
  Flex,
  HStack,
  Pressable,
  ScrollView,
  VStack,
  Toast,
  Button,
  Modal,
} from 'native-base';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text as NText,
  View,
  FlatList,
} from 'react-native';
import Text from '../../utils/Text';
import Padding from '../../static/svg/Padding.svg';
import { useDispatch, useSelector } from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import Notification from '../HomeScreen/icon/Notification.svg';
import AddNotification from '../../static/svg/AddNotifaction.svg';
import HouseSelector from '../components/HouseSelector';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import FillIcon from '../../static/svg/fill.svg';
import Icon2 from '../../static/svg/icon2.svg';
import Icon3 from '../../static/svg/icon3.svg';
import Icon4 from '../../static/svg/icon4.svg';
import Freshicon from './Icon/Freshicon.svg';
import FloorIcon from './Icon/floorIcon.svg';
import Fill from './Icon/fill.svg';
import Sleep from './Icon/sleep.svg';
import Hicon from './Icon/Hicon.svg';
import Laoicon from './Icon/Laoicon.svg';
import Jie from './Icon/Jie.svg';
import LiJia from './Icon/LiJia.svg';
import ChuShi from './Icon/ChuShi.svg';
import MySenceBlack from '../../static/svg/MySenceBlack.svg';
import { Switch } from '@ant-design/react-native';
import Animated, { useSharedValue, withTiming } from 'react-native-reanimated';
import { appSceneExecute, appSceneId } from '../../services/test/appScenes';
import { BlurView } from '@react-native-community/blur';
import DeviceSkeleton from '../HomeScreen/components/DeviceSkeleton';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import ChongTuModal from './ChongTuModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NoRoom from '../HomeScreen/components/NoRoom';
import IconNotication from '../../static/svg/IconNotication.svg';

const ScenesHome: React.FC = () => {
  const navigation = useNavigation();

  const dispatch = useDispatch();
  const { noticeNum } = useSelector(state => state.Upgrade);
  const { currentHouseId, userInfo, houseUserList } = useSelector(
    state => state.Mine,
  );
  const { homeScreenList } = useSelector(
    state => state.Control,
  );
  const { SceneList, MySceneList, dataLoading } = useSelector(
    state => state.Scenes,
  );
  const [execLoading, setExecLoading] = useState(false);
  const [execLoadingOne, setExecLoadingOne] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [ErrorMessage, setErrorMessage] = useState('');
  const [mySceneHeight, setMySceneHeight] = useState(0);
  const [isMiniVWV, setIsMiniVWV] = useState(false);
  const [chillerList, setChillerList] = useState(false);
  const [atwList, setAtwList] = useState(false);
  const [modelVisible, setModelVisible] = useState(false);
  useEffect(() => {
    setIsAdmin(false);
    houseUserList.forEach(item => {
      if (item.userId === userInfo.userId && item.isAdmin) {
        setIsAdmin(true);
      }
    });
  }, [houseUserList, userInfo]);
  const sortSceneList = (list) => {
    const others = list.filter(item => item.sceneName !== '一键启动' && item.sceneName !== '快速制热');
    const oneKey = list.find(item => item.sceneName === '一键启动');
    const quickHeat = list.find(item => item.sceneName === '快速制热');

    const sortedList = [];
    if (oneKey) sortedList.push(oneKey);
    if (quickHeat) sortedList.push(quickHeat);
    sortedList.push(...others);
    // sortedList.push({
    //   sceneName: '护肤模式',
    //   sceneId: 0,
    //   snCode: 0,
    //   deviceSn: '',
    //   extraInfoStr: '',
    //   sceneType: 0,
    //   sceneIcon: Hicon,
    // },
    // {
    //   sceneName: '老人守护',
    //   sceneId: 0,
    //   snCode: 0,
    //   deviceSn: '',
    //   extraInfoStr: '',
    //   sceneType: 0,
    //   sceneIcon: Laoicon,
    // },
    // {
    //   sceneName: '节能模式',
    //   sceneId: 0,
    //   snCode: 0,
    //   deviceSn: '',
    //   extraInfoStr: '',
    //   sceneType: 0,
    //   sceneIcon: Jie,
    // },
    // {
    //   sceneName: '离家守护',
    //   sceneId: 0,
    //   snCode: 0,
    //   deviceSn: '',
    //   extraInfoStr: '',
    //   sceneType: 0,
    //   sceneIcon: LiJia,
    // })
    return sortedList;
  };

  const sortedSceneList = sortSceneList(SceneList);

  useEffect(() => {
    //遍历homeScreenList，如果存在extraInfoStr?.sModel === 196609的，就setExecLoadingOne(true)
    setIsMiniVWV(false)
    setChillerList(false)
    setAtwList(false)
    homeScreenList.forEach(item => {
      let extraInfoStr = JSON.parse(item.extraInfoStr);
      if (extraInfoStr?.sModel === 196609 || extraInfoStr?.sModel === 196610 || extraInfoStr?.sModel === 196611) {
        setIsMiniVWV(true);
        return
      }
      if (extraInfoStr?.S_model?.toString() === '65544') {
        setAtwList(true);
        return
      }
      if (extraInfoStr?.S_model?.toString() === '65664') {
        setChillerList(true);
        return
      }
    })

  }, [homeScreenList])

  useEffect(() => {
    if (currentHouseId !== null) {
      dispatch({ type: 'Mine/getHouseInfo' });
      dispatch({ type: 'Control/initHomeScreenList' });
      dispatch({ type: 'Scenes/appSceneListAll', payload: { currentHouseId } });
    }
  }, [currentHouseId]);
  useEffect(() => {
    dispatch({ type: 'Scenes/appSceneListAll', payload: { currentHouseId } });
    dispatch({ type: 'Mine/getHouseInfo' });
    dispatch({ type: 'Mine/getAppUserInfo' });
  }, []);

  const tabBarHeight = useBottomTabBarHeight();

  const [isModalVisible, setModalVisible] = useState(false);
  const [selectSences, setSelectSences] = useState({});

  const bottomY = Platform.OS === 'ios' ? 120 : 70;
  const bottomPadding = useSharedValue(
    Platform.OS === 'ios' ? tabBarHeight + 130 : tabBarHeight + 70,
  );

  const [diyVisible, setDiyVisible] = useState(false);

  useEffect(() => {
    bottomPadding.value = withTiming(
      Platform.OS === 'ios' ? tabBarHeight + 130 : tabBarHeight + 70,
      {
        duration: 0,
      },
    );
  }, [tabBarHeight]);

  const jumpDetails = value => {
    // if(value.sceneName === "护肤模式" ) {
    //       navigation.navigate('ScenesAddHF');
    //     }
    appSceneId(value.sceneId)
      .then(res => {
        dispatch({
          type: 'Scenes/updateState',
          payload: {
            ScenesDetails: value,
            AddOrEdit: 'edit',
            ScenesDIY: false,
            ScenesMore: res?.data?.appSceneId,
            isMiniVWV: isMiniVWV,

          },
        });
        if (atwList) {
          navigation.navigate('ScenesAddAtw');
          return;
        }
        if (value.sceneName === "快速制热") {
          navigation.navigate('ScenesTianAdd');
        } else {
          navigation.navigate('ScenesAdd');
        }
      })
      .catch(err => {
        console.log(err);
      });
  };

  const jumpDiyDetails = value => {
    console.log(value);

    appSceneId(value.sceneId)
      .then(res => {
        dispatch({
          type: 'Scenes/updateState',
          payload: {
            ScenesDetails: value,
            AddOrEdit: 'edit',
            ScenesDIY: true,
            ScenesMore: res.data.appSceneId,
            DiyTimeInfo: {
              DiyRepeatNum: res.data.appSceneId?.weekDay === '' ? 0 : res.data.appSceneId?.weekDay,
              timeType: res.data.appSceneId?.timeType,
              endOper: res.data.appSceneId?.endOper,
              startTime: res.data.appSceneId?.startTime,
              endTime: res.data.appSceneId?.endTime,
            },
            SelectConfigStr: {},
            WeatherInfo: {},
            ifRoomMore: [],
            visibleTime: false
          },
        });
        if (atwList) {
          navigation.navigate('ScenesAddAtw');
          return;
        }
        if (chillerList) {
          navigation.navigate('ScenesAddChiller');
          return;
        }
        if (value?.executeType === '1') {
          dispatch({
            type: 'Scenes/updateState',
            payload: {
              OneKeyExecFlag: true,
              SelectConfigStr: {},
              SelectExecDevice: {},
            },
          })
          navigation.navigate('AddLinkPage')
        } else {
          if (isMiniVWV) {
            navigation.navigate('AddLinkPageDIYSences');
          } else {
            navigation.navigate('ScenesAdd');
          }

        }
      })
      .catch(err => {
        console.log(err);
      });


  };

  const sceneExecute = (value, status) => {
    appSceneExecute(value.sceneId, status).then(res => {
      console.log(res);
      if (res.extensions.success) {
        dispatch({ type: 'Scenes/appSceneListAllResh', payload: { currentHouseId } });
        setExecLoading(false)
        setExecLoadingOne(false)
        // if (!Toast.isActive('deviceList-toast')) {
        //   Toast.show({
        //     id: 'deviceList-toast',
        //     title: '执行成功',
        //   });
        // }
      } else {
        if (res.extensions?.errors[0].code === 'OPERATION_NOT_ALLOWED') {
          setErrorMessage(res.extensions?.errors[0].message);
          setModalVisible(true);
          setSelectSences({
            sceneDetails: value,
            status: status,
          });
          setExecLoading(false)
          setExecLoadingOne(false)
        } else {
          if (!Toast.isActive('deviceList-toast')) {
            Toast.show({
              id: 'deviceList-toast',
              title: res.extensions?.errors[0].message,
            });
          }
          dispatch({ type: 'Scenes/appSceneListAllResh', payload: { currentHouseId } });
        }
      }
    });
  };

  const submitExecute = () => {
    appSceneExecute(
      selectSences.sceneDetails.sceneId,
      selectSences.status,
      true,
    ).then(res => {
      console.log(res);
      if (res.extensions.success) {
        dispatch({ type: 'Scenes/appSceneListAllResh', payload: { currentHouseId } });
      }
    });
  };

  const getIconByMode = name => {
    switch (name) {
      case '一键启动':
        return <FillIcon />;
      case '离家模式':
        return <Icon3 />;
      case '宠物模式':
        return <Icon2 />;
      case '舒适除湿':
        return <ChuShi />;
      case '智能净化':
        return <Freshicon />;
      case '地暖节能':
        return <FloorIcon />;
      case '安心睡眠':
        return <Sleep />;
      case '快速制热':
        return <Fill />;
      case '护肤模式':
        return <Hicon />;
      case '老人守护':
        return <Laoicon />;
      case '节能模式':
        return <Jie />;
      case '离家守护':
        return <LiJia />;
      default:
        return <Icon4 />;
    }
  };

  const getAsyByMode = name => {
    switch (name) {
      case '一键启动':
        return 'allStartSum';
      case '离家模式':
        return 'goHomeSum';
      case '宠物模式':
        return 'catDogSum';
      case '舒适除湿':
        return 'ComfortableOpen';
      case '智能净化':
        return 'IntelligentOpen';
      case '地暖节能':
        return 'FloorOpen';
      case '安心睡眠':
        return 'SleepOpen';
      case '快速制热':
        return 'SleepOpen';
      default:
        return 'hengwenSum';
    }
  };
  const [MineTestingSum, setMineTestingSum] = useState({
    ScenesAddSum: 0,
    allStartSum: 0,
    goHomeSum: 0,
    catDogSum: 0,
    hengwenSum: 0,
    MessageCenter: 0,
    IntelligentOpen: 0,
    FloorOpen: 0,
    SleepOpen: 0,
    ComfortableOpen: 0,
  });
  const loadClicks = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('ScenesTestingSum');
      if (storedTabSum) {
        setMineTestingSum(JSON.parse(storedTabSum)); // 解析并更新状态
      }
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
      await AsyncStorage.setItem('ScenesTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
    }
  };
  // 从 AsyncStorage 读取点击次数
  useEffect(() => {


    loadClicks();
  }, []);

  // 更新点击次数并存储到 AsyncStorage
  const handleTabPress = async (tabKey) => {


    try {

      const result = await AsyncStorage.getItem('ScenesTestingSum');
      const storedTabSum = JSON.parse(result);
      const updatedTabSum = {
        ...storedTabSum,
        [tabKey]: isNaN(storedTabSum[tabKey]) ? 0 + 1 : storedTabSum[tabKey] + 1,
      };

      await AsyncStorage.setItem('ScenesTestingSum', JSON.stringify(updatedTabSum)); // 保存到 AsyncStorage
    } catch (error) {
      await AsyncStorage.setItem('ScenesTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
      console.error('Failed to save tab clicks to AsyncStorage', error);
    }
  };


  return (
    <LinearGradient
      colors={['rgba(194, 17, 19, .9)', 'rgba(229, 31, 28, .9)']} // 渐变颜色数组，可以根据需求调整
      start={{ x: 0.5, y: 0 }} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
      end={{ x: 0.5, y: 1 }} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
      style={style.Container} // 样式
    >
      <SafeAreaView style={style.container}>
        <View style={style.BgCircle} />
        <View style={style.BgCircleSmall} />
        <View style={style.TopBar}>
          <HouseSelector />
          <HStack space={'2'}>
            {/* <Pressable
              onPress={() => {
                navigation.navigate("ServiceMessageScences")
               
              }}>
              <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                <Center >
                  <MaterialCommunityIcons
                    name={'headset'}
                    color={'#fff'}
                    size={24}
                  />
                </Center>
              </Box>
            </Pressable> */}
            <Pressable
              onPress={() => {
                dispatch({
                  type: 'Upgrade/updateState',
                  payload: { HomeVisible: 'Scens' },
                });
                handleTabPress('MessageCenter');
                navigation.navigate('MessageCenter');

              }}>
              <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                <Center>
                  {noticeNum > 0 ? <Box style={style.NotificationDot} /> : null}
                  <Notification height={24} width={24} />
                </Center>
              </Box>
            </Pressable>
            <Pressable
              onPress={() => {


                if (isAdmin) {
                  dispatch({
                    type: 'Scenes/updateState',
                    payload: {
                      ScenesDetails: '',
                      AddOrEdit: 'add',
                      ScenesDIY: true,
                      SelectConfigStr: {},
                      WeatherInfo: {},
                      ifRoomMore: [],
                      sceneNameMore: '',
                    },
                  });
                  if (isMiniVWV) {
                    navigation.navigate('ScenesAddLinkAge');
                  } else if (atwList) {
                    navigation.navigate('ScenesAddAtw');
                  } else if (chillerList) {
                    navigation.navigate('ScenesAddChiller');
                  } else {
                    navigation.navigate('ScenesAdd');
                  }

                  handleTabPress('ScenesAddSum')
                } else {
                  if (!Toast.isActive('sence-add-toast')) {
                    Toast.show({
                      id: 'sence-add-toast',
                      title: '非管理员不能添加',
                    });
                  }
                }
              }}>
              <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                <Center>
                  <AddNotification height={24} width={24} />
                </Center>
              </Box>
            </Pressable>
          </HStack>
        </View>
        <Animated.View
          style={{
            ...style.BottomContainer,
            top: bottomY,
            paddingBottom: Platform.OS === 'ios' ? 20 : 10,
            flex: 1,
          }}>
          <Box flex={1} px="16px" pt="16px">
            {/* 我的场景标题栏 - 始终显示 */}
            <HStack
              w="100%"
              justifyContent="space-between"
              mb="8px">
              <Text style={style.titleStyle}>我的场景</Text>
              <Pressable onPress={() => setDiyVisible(!diyVisible)}>
                <Padding
                  style={diyVisible ? { transform: [{ rotate: '180deg' }] } : {}}
                />
              </Pressable>
            </HStack>

            {/* 我的场景列表 - 始终显示 */}
            {!diyVisible && (
              <Box maxHeight="140px" mb="16px">
                <ScrollView showsVerticalScrollIndicator={false}>
                  {!dataLoading && MySceneList?.map((item, index) => (
                    <Pressable
                      key={'MySceneList' + item?.sceneId}
                      onPress={() => {
                        jumpDiyDetails(item);
                      }}
                      w="100%"
                      mb="6px">
                      <Center h="16" bg={'#FFFFFF'} rounded="16">
                        <HStack
                          w="100%"
                          alignItems="center"
                          justifyContent="space-between">
                          <HStack space={4} alignItems="center" pl={4}>
                            <Center>
                              <Pressable>
                                <FillIcon />
                              </Pressable>
                            </Center>
                          </HStack>
                          <Center flex={1} pl={4}>
                            <Text style={style.zoneLabel}>
                              {item.sceneName}
                            </Text>
                          </Center>
                          <Center pr={4}>
                            {
                              chillerList || item?.executeType === '1' ? <Button
                                bg={'rgba(229, 31, 28, 1)'}
                                _pressed={{ bg: 'rgba(229, 31, 28, .8)' }}
                                style={{ width: 55 }}
                                rounded={'full'}
                                isLoading={execLoadingOne}
                                onPress={() => {
                                  setExecLoadingOne(true)
                                  sceneExecute(item, true);
                                  handleTabPress(getAsyByMode(item.sceneName))
                                }}>
                                <Center mt={-1} mb={-1}>
                                  <NText style={style.ModalSubmitText}>
                                    执行
                                  </NText>
                                </Center>
                              </Button> : <Switch
                                style={style.switchStyle}
                                color="rgba(229, 31, 28, 1)"
                                checked={item.status === '1' ? true : false}
                                onChange={c => {
                                  sceneExecute(item, c);
                                }}
                              />
                            }

                          </Center>
                        </HStack>
                      </Center>
                    </Pressable>
                  ))}

                </ScrollView>
                {dataLoading ? (
                  <Pressable
                    w="100%"
                    justifyContent="space-between"
                    paddingLeft="16px"
                    paddingRight="16px"
                    paddingTop="6px">
                    <Center h="16" bg={'#FFFFFF'} rounded="16">
                      <HStack>
                        <Center mt={2}>
                          <MySenceBlack />
                        </Center>
                        <Center>
                          <Text style={style.zoneLabelSmall}>
                            快来添加你的设备吧！
                          </Text>
                        </Center>
                      </HStack>
                    </Center>
                  </Pressable>
                ) : null}
              </Box>
            )}

            {/* 推荐场景标题 - 始终显示 */}
            <HStack
              w="100%"
              justifyContent="space-between"
              mb="8px">
              <Text style={style.titleStyle}>推荐场景</Text>
            </HStack>

            {/* 推荐场景内容区域 - 根据loading状态显示不同内容 */}
            <Box flex={1}>
              {dataLoading ? (
                /* 推荐场景加载状态 */
                <Box flex={1} justifyContent="center">
                  <VStack space="16px">

                    <Box px="4px">
                      <Flex direction="row" wrap="wrap" justifyContent="space-between">
                        {[1, 2, 3, 4, 5, 6]?.map((item, index) => (
                          <Box
                            key={'sk' + item}
                            width="48%"
                            mb="12px">
                            <DeviceSkeleton type={true} />
                          </Box>
                        ))}
                      </Flex>
                    </Box>
                  </VStack>
                </Box>
              ) : sortedSceneList?.length > 0 ? (
                /* 推荐场景正常列表 */
                <FlatList
                  data={sortedSceneList}
                  keyExtractor={item => String(item.sceneId)}
                  numColumns={2}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingBottom: Math.max(tabBarHeight + 60, 200),
                    paddingHorizontal: 4
                  }}
                  columnWrapperStyle={{ justifyContent: 'space-between' }}
                  renderItem={({ item }) => (
                    <Pressable
                      key={'tuijian' + item?.sceneId}
                      onPress={() => jumpDetails(item)}
                      style={{
                        width: '48%',
                        height: 140,
                        backgroundColor: '#FFFFFF',
                        borderRadius: 16,
                        marginBottom: 12,
                      }}>
                      <Center w={'100%'} h="140" bg={'#FFFFFF'} rounded="16">
                        <VStack space={2} alignItems="center">
                          <HStack
                            w="100%"
                            alignItems="center"
                            justifyContent="space-between">
                            <HStack space={4} alignItems="center" pl={4}>
                              {getIconByMode(item.sceneName)}
                            </HStack>
                            <Center flex={1} pl={4}>
                              <Text style={style.zoneLabel}>{item.sceneName}</Text>
                            </Center>
                          </HStack>
                          <HStack
                            w="100%"
                            alignItems="center"
                            justifyContent="space-between">
                            <Center mr="auto" pl={4}>
                              <NText style={style.zoneLabelSmall}>{item.remark}</NText>
                            </Center>
                          </HStack>
                          <HStack
                            w="100%"
                            alignItems="center"
                            justifyContent="space-between">
                            <Center ml="auto" pr={4}>
                              {item.sceneName === '一键启动' ? (
                                <Button
                                  bg={'rgba(229, 31, 28, 1)'}
                                  _pressed={{ bg: 'rgba(229, 31, 28, .8)' }}
                                  style={{ width: 55 }}
                                  rounded={'full'}
                                  isLoading={execLoading}
                                  onPress={() => {
                                    setExecLoading(true)
                                    sceneExecute(item, true);
                                    handleTabPress(getAsyByMode(item.sceneName))
                                  }}>
                                  <Center mt={-1} mb={-1}>
                                    <NText style={style.ModalSubmitText}>
                                      执行
                                    </NText>
                                  </Center>
                                </Button>
                              ) : item.sceneName === "快速制热" ?
                                <Button
                                  bg={'rgba(229, 31, 28, 1)'}
                                  _pressed={{ bg: 'rgba(229, 31, 28, .8)' }}
                                  style={{ width: 55 }}
                                  rounded={'full'}
                                  isLoading={execLoadingOne}
                                  onPress={() => {
                                    setExecLoadingOne(true)
                                    sceneExecute(item, true);
                                    handleTabPress(getAsyByMode(item.sceneName))
                                  }}>
                                  <Center mt={-1} mb={-1}>
                                    <NText style={style.ModalSubmitText}>
                                      执行
                                    </NText>
                                  </Center>
                                </Button> : (
                                  <Switch
                                    style={style.switchStyle}
                                    color="rgba(229, 31, 28, 1)"
                                    checked={item.status === '1'}
                                    onChange={c => {
                                      sceneExecute(item, c);
                                      handleTabPress(getAsyByMode(item.sceneName));
                                    }}
                                  />
                                )}
                            </Center>
                          </HStack>
                        </VStack>
                      </Center>
                    </Pressable>
                  )}
                />
              ) : (
                <NoRoom />
              )}
            </Box>
          </Box>
        </Animated.View>
      </SafeAreaView>
      {isModalVisible || modelVisible && (
        <BlurView
          style={style.absolute}
          blurType="light"
          blurAmount={5}
          reducedTransparencyFallbackColor="white"
        />
      )}
      <ChongTuModal
        isOpen={isModalVisible}
        message={ErrorMessage}
        onCancel={() => {
          setModalVisible(false);
          jumpDiyDetails(selectSences.sceneDetails);
        }}
        onOk={() => {
          submitExecute();
          setModalVisible(false);
        }}
      />
      <Modal isOpen={modelVisible} size="lg" _backdrop={{ bg: '#000' }}>
        <Modal.Content maxWidth="300" borderRadius={20}>
          <Modal.Body>
            <Flex direction="column" mt={5} px={2}>
              <Center>
                <IconNotication />
              </Center>
              <Center flex={1} mt={2}>
                <Text allowFontScaling={false} style={style.ModalTitle}>注意</Text>
              </Center>
              <Center flex={2} mt={1}>
                <Text allowFontScaling={false} style={style.ModalTitleSmall}>{`你的系统未安装新风设备，
当前场景无法使用。`}</Text>
              </Center>
              <Box flex={0.5} mb={4} />

            </Flex>
          </Modal.Body>
        </Modal.Content>
      </Modal>
    </LinearGradient>
  );
};

const style = StyleSheet.create({
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  switchStyle: {
    transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }],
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
    fontSize: 12,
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
  ModalSubmitText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
    textAlign: 'left',
  },
  ContentMain: { color: '#fff', fontSize: 72, paddingLeft: 20 },
  ContentSide: { color: '#fff', fontSize: 16, marginLeft: 20 },
  ContentBottom: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  ContentDivider: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '100',
    marginTop: -1,
  },
  ContentGreat: {
    color: '#73D13D',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  BottomContainer: {
    backgroundColor: 'rgba(237, 240, 243, 1)',
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    borderRadius: 20,
    position: 'absolute',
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
  InfoModalText: {
    marginTop: 10,
    marginBottom: 10,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'left',
  },
  CollapseView: { overflow: 'hidden', height: 160 },
  ModalTitle: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000',
  },
  ModalTitleSmall: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000',
    alignContent: 'center',
    textAlign: 'center'
  },
});

export default ScenesHome;
