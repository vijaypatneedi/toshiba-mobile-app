import {
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Menu,
  Modal,
  Pressable,
  ScrollView,
  Spacer,
} from 'native-base';
import React, {useEffect, useState, useCallback, useRef} from 'react';
import {Dimensions, SafeAreaView, StyleSheet,  View} from 'react-native';
import Text from '../../utils/Text';
import {useDispatch, useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import {TabView} from 'react-native-tab-view';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Solid from './icon/Solid.svg';
import Wet from './icon/Wet.svg';
import TypeLocationOutline from './icon/TypeLocationOutline.svg';
import Notification from './icon/Notification.svg';
import MenuIcon from './icon/Menu.svg';
import Scan from './icon/Scan.svg';
import Share from './icon/Share.svg';
import PlusSquare from '../../static/svg/plus-square.svg';
import HouseSelector from '../components/HouseSelector';
import QRCodeModal from '../Mine/components/QrcodeModal';
import AlertModal from './components/AlertModal';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import DeviceDragView from './DeviceDragView';
import Animated, {useSharedValue, withTiming} from 'react-native-reanimated';
import ResultModal from '../Distribution/ResultModal';
import {useNavigation} from '@react-navigation/native';
import {
  appMessageHouseAdd,
  appMessageOneReadHome,
} from '../../services/test/MessageQuery';
import {convertTemperature} from '../../utils/util';
import ErrorModal from '../Login/ErrorModal';
import * as _ from 'lodash';
import {getAlarm} from '../../services/Home/Home';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

import Tabs from './Tabs';
import {useTourGuideController} from 'rn-tourguide';
import AsyncStorage from '@react-native-async-storage/async-storage';



const initialLayout = {
  width: Dimensions.get('window').width,
};

const getRightMenu = props => (
  <Pressable {...props}>
    <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
      <Center>
        <MenuIcon height={24} width={24} />
      </Center>
    </Box>
  </Pressable>
);

const TabsLoading = () => {
  const renderScene = ({route}) => {
    return (
      <Box key={route.key} paddingX={'2'} flex={1}>
        <DeviceDragView />
      </Box>
    );
  };

  const renderTabBar = () => {
    return (
      <HStack justifyContent={'space-between'}>
        <ScrollView
          horizontal
          width={Dimensions.get('window').width - 50}
          showsHorizontalScrollIndicator={false}
          scrollEnabled={false}>
          <Box
            flex={1}
            mt={2}
            flexDirection="row"
            style={{gap: 20}}
            px="4"
            pb="2">
            <Box
              pt="2"
              borderBottomWidth={3}
              borderColor={'rgba(229, 31, 28, 1)'}
              alignItems="center"
              justifyContent="center">
              <Pressable onPress={() => {}}>
                <Animated.Text
                  style={{
                    fontSize: 16,
                    fontWeight: 'bold',
                    color: '#000',
                  }}>
                  全部
                </Animated.Text>
              </Pressable>
            </Box>
          </Box>
        </ScrollView>
        <Box
          mt={2}
          flexDirection="row"
          justifyContent={'space-between'}
          // alignItems={'center'}
          pr="4"
          py="2">
          <Box rounded={'2xl'} bg={'rgba(0, 0, 38, 0.08)'} p={1}>
            <Center>
              <MaterialCommunityIcons
                name={'filter-variant'}
                color={'rgba(107, 117, 131, 1)'}
                size={24}
              />
            </Center>
          </Box>
        </Box>
      </HStack>
    );
  };

  return (
    <TabView
      animationEnabled={false}
      navigationState={{
        index: 0,
        routes: [{key: 'all', title: '全部'}],
      }}
      renderScene={renderScene}
      renderTabBar={renderTabBar}
      onIndexChange={() => {}}
      initialLayout={initialLayout}
    />
  );
};

const HomeScreen: React.FC = () => {
  const {
    HomeMenuflag,
    visible,
    houseName,
    shareBy,
    shareHouseId,
    shareUserId,
    DeviceListCode,
    NoticeListCode,
    deviceUpdate
  } = useSelector(state => state.Distribution);
  const [openShareModal, setOpenShareModal] = useState(false);
  const [openAlertModal, setOpenAlertModal] = useState(false);
  const [alertContent, setAlertContent] = useState([]);
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {
    houseWeather,
    currentHouseId,
    userPreferences,
    userInfo,
    userInfoLoading,
    netWorkVisible,
    openAlertModalVisibe,
    openAlertContentMessage,
    resetNetWork
  } = useSelector(state => state.Mine);
  const {noticeNum} = useSelector(state => state.Upgrade);
  const {showIduErrPanel, iduErr, homeScreenLoading,isTourActive} = useSelector(
    state => state.Control,
  );
  useEffect(() => {
    if (currentHouseId !== null) {
      dispatch({type: 'Control/initHomeScreenList'});
      dispatch({type: 'Mine/getHouseUser'});
      dispatch({type: 'Distribution/appWsCode'});
    }
    dispatch({type: 'Mine/getHouseWeather'});
    dispatch({
      type: 'Control/updateState',
      payload: {tabIndex: 0},
    });
    if (isOpen) {
      toggleOpen();
    }
  }, [currentHouseId]);
 

  useEffect(() => {
    if (Object.keys(userInfo).length < 1 && !userInfoLoading) {
      dispatch({type: 'Mine/getAppUserInfo'});
    }
    if(currentHouseId === null){
      dispatch({type: 'Distribution/appNullHouseCode'});
    }
    
  }, []);

  //false 普通，true只有确定
  const [infoModalStatus, setInfoModalStatus] = useState(false);

  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [isOpen, setIsOpen] = useState(false);

  const tabBarHeight = useBottomTabBarHeight();
  const safeArea = useSafeAreaInsets();

  const bottomY = useSharedValue(0);
  const bottomPadding = useSharedValue(0);

  useEffect(() => {
    if (isOpen) {
      bottomY.value = safeArea.top + 70;
      bottomPadding.value = tabBarHeight + safeArea.top + 70;
    } else {
      bottomY.value = safeArea.top + 230;
      bottomPadding.value = tabBarHeight + safeArea.top + 230;
    }
  }, [tabBarHeight, safeArea.top]);

  const toggleOpen = () => {
    if (isOpen) {
      bottomY.value = withTiming(safeArea.top + 230, {
        duration: 200,
      });
      bottomPadding.value = tabBarHeight + safeArea.top + 230;
    } else {
      bottomY.value = withTiming(safeArea.top + 70, {
        duration: 200,
      });
      bottomPadding.value = safeArea.top + 70;
    }
    dispatch({type: 'Control/updateState', payload: {showBottomBar: isOpen}});
    setIsOpen(!isOpen);
  };

  const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';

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
    navigation.navigate('cameraBarCode', {value: {value: 9}});
   
  };
  const {
    canStart, // a boolean indicate if you can start tour guide
    start, // a function to start the tourguide
    stop, // a function  to stopping it
    eventEmitter, // an object for listening some events
  } = useTourGuideController();

  const getTour = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('newTourGuide');
    
      
      return storedTabSum ? false :true;
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
      await AsyncStorage.setItem('newTourGuide', JSON.stringify(true));
      return true;
    }
  };

  const [MineTestingSum, setMineTestingSum] = useState({
    shareHomeSum: 0,
    saoSaoSum:0,
    MessageCenter:0,
    wifiAdd: 0,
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

  useEffect(()=>{
    if(openAlertModalVisibe){
      setOpenAlertModal(true)
      setAlertContent(openAlertContentMessage)
    }
  },[openAlertModalVisibe,openAlertContentMessage])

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
            {/* <Pressable
              onPress={() => {
                navigation.navigate("ServiceMessageHome")
               
              }}>
              <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                <Center key={'notice'+noticeNum}>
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
                  payload: {
                    HomeVisible: 'Home',
                  },
                });
              
                  navigation.navigate('MessageCenter');
                  handleTabPress("MessageCenter")
               
              }}>
              <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                <Center key={'notice'+noticeNum}>
                  {noticeNum > 0 && <Box style={style.NotificationDot} />}
                  <Notification height={24} width={24} />
                </Center>
              </Box>
            </Pressable>
            <Menu
              w="240"
              placement="bottom right"
              borderRadius={16}
              trigger={triggerProps => getRightMenu(triggerProps)}>
              <Menu.Item
                borderRadius={12}
                _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                onPress={() => {
                  setOpenShareModal(true);
                  handleTabPress('shareHomeSum')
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
                _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                onPress={() => {
                  // 先调起相机
                  handleAction();
                  handleTabPress('saoSaoSum')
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
                _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                onPress={() => {
                  dispatch({
                    type: 'Distribution/updateState',
                    payload: {
                      personFlag: true,
                    },
                  });
                  navigation.navigate('DeviceSetupScreen');
                  handleTabPress('wifiAdd')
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
          </HStack>
        </View>
        {isOpen ? (
          <View style={style.CollapseView} />
        ) : (
          <View style={style.CollapseView}>
            <Flex flexDirection={'row'}>
              <Center>
                <Text style={style.ContentMain}>{`${
                  userPreferences?.temperatureUnit === 'f'
                    ? convertTemperature(
                        houseWeather?.temp,
                        'f',
                        userPreferences?.temperatureUnitScale,
                      )
                    : houseWeather?.temp
                }°${tempUnit}`}</Text>
              </Center>
              <Box
                py={4}
                display={'flex'}
                flexDirection={'column'}
                justifyContent={'space-evenly'}>
                   <Flex flexDirection={'row'} ml={4} mb={2}>
                    <Center paddingLeft={'2px'}>
                      <TypeLocationOutline color={'#fff'} />
                    </Center>
                    <Center>
                      <Text
                        style={
                          {
                            color: '#fff',
                            fontSize: 16,
                            fontWeight: 'bold',
                            marginLeft: 1,
                          }
                        }>{`${houseWeather?.address || ''}`}</Text>
                    </Center>
                  </Flex>
                <Text style={style.ContentSide}>{`最高: ${
                  userPreferences?.temperatureUnit === 'f'
                    ? convertTemperature(
                        houseWeather?.temp_high,
                        'f',
                        userPreferences?.temperatureUnitScale,
                      )
                    : houseWeather?.temp_high
                }°${tempUnit}`}</Text>
                <Text style={style.ContentSide}>{`最低: ${
                  userPreferences?.temperatureUnit === 'f'
                    ? convertTemperature(
                        houseWeather?.temp_low,
                        'f',
                        userPreferences?.temperatureUnitScale,
                      )
                    : houseWeather?.temp_low
                }°${tempUnit}`}</Text>
              </Box>
            </Flex>
            <HStack space={2} mt={'2'}>
              <Flex flexDirection={'row'}>
                <Center paddingLeft={'20px'}>
                  <Wet color={'#fff'} />
                </Center>
                <Center>
                  <Text
                    style={
                      style.ContentBottom
                    }>{`${houseWeather?.humidity}%`}</Text>
                </Center>
              </Flex>
              <Text style={style.ContentDivider}>|</Text>
              <Flex flexDirection={'row'}>
                <Center>
                  <Solid color={'#fff'} />
                </Center>
                <Center>
                  <Text
                    style={
                      style.ContentBottom
                    }>{`AQI ${houseWeather?.aqi}`}</Text>
                </Center>
                <Center>
                  <Text
                    style={
                      style.ContentGreat
                    }>{`${houseWeather?.aqi_describe}`}</Text>
                </Center>
               
              </Flex>
            </HStack>
          </View>
        )}
        <Animated.View
          style={{
            ...style.BottomContainer,
            // height: bottomHeight,
            top: bottomY,
            paddingBottom: bottomPadding,
          }}>
          {homeScreenLoading ? (
            <TabsLoading />
          ) : (
            <Tabs toggleOpen={toggleOpen} isOpen={isOpen} />
          )}
        </Animated.View>
        <QRCodeModal
          openShareModal={openShareModal}
          onClose={() => {
            setOpenShareModal(false);
          }}
        />
        {openAlertModal && (
          <AlertModal
            open={openAlertModal}
            alertTitle="设备报警"
            alertContent={alertContent[0]?.messageContent}
            onPressConfirm={() => {
              appMessageOneReadHome(alertContent[0]?.messageId).then(res => {
            
              });
              if (alertContent?.length > 1) {
                setAlertContent(alertContent.slice(1));
              } else {
                setAlertContent([]);
                setOpenAlertModal(false);
                dispatch({
                  type:'Mine/updateState',
                  payload:{
                    openAlertModalVisibe:false,
                    openAlertContentMessage:[]
                  }
                })
              }
            }}
            onClose={() => {
              appMessageOneReadHome(alertContent[0]?.messageId).then(res => {
              
              });
              if (alertContent?.length > 1) {
                setAlertContent(alertContent.slice(1));
              } else {
                setAlertContent([]);
                setOpenAlertModal(false);
                dispatch({
                  type:'Mine/updateState',
                  payload:{
                    openAlertModalVisibe:false,
                    openAlertContentMessage:[]
                  }
                })
              }
            }}
          />
        )}
        {showIduErrPanel && (
          <AlertModal
            open={showIduErrPanel}
            alertTitle="设备报警"
            alertContent={`报警代码:${iduErr?.join(',')}`}
            onPressConfirm={() => {
              dispatch({
                type: 'Control/updateState',
                payload: {showIduErrPanel: false, iduErr: []},
              });
            }}
            onClose={() => {
              dispatch({
                type: 'Control/updateState',
                payload: {showIduErrPanel: false, iduErr: []},
              });
            }}
          />
        )}
        <ErrorModal
          isOpen={errorVisible}
          onCancel={() => setErrorVisible(false)}
          errorMessage={errorMessage}
        />
        {
          visible &&   <ResultModal
          isOpen={visible}
          type={1}
          onCancel={async () => {
            dispatch({
              type: 'Distribution/updateState',
              payload: {
                visible: false,
              },
            });
           
            if(await getTour()){
           
              dispatch({
                type:'Control/updateState',
                payload:{
                  isTourActive:true,
                }
              })
              start();
            }
          }}
        />
        }
     
        <Modal
          isOpen={HomeMenuflag}
          onClose={() => {
            dispatch({
              type: 'Distribution/updateState',
              payload: {
                HomeMenuflag: false,
                houseName: '',
                shareBy: '',
              },
            });
          }}
          _backdrop={{bg: 'transparent'}}>
          <Modal.Content
            maxWidth="400px"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={16}>
            <Modal.Body>
              <Center>
                <Text style={style.InfoModalText}>
                  {infoModalStatus
                    ? `${shareBy}通过您的申请后可以使用该住宅的设备`
                    : `${shareBy}邀请您加入住宅：${houseName}，是否确定加入？`}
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
                {!infoModalStatus && (
                  <Button
                    style={{width: 120, height: 50}}
                    bg={'rgba(227, 232, 239, 1)'}
                    _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                    rounded={'full'}
                    onPress={() => {
                      dispatch({
                        type: 'Distribution/updateState',
                        payload: {
                          HomeMenuflag: false,
                          houseName: '',
                          shareBy: '',
                        },
                      });
                    }}>
                    <Center>
                      <Text style={style.ModalCancelText}>取消</Text>
                    </Center>
                  </Button>
                )}
                {!infoModalStatus && <Spacer />}
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{width: infoModalStatus ? '95%' : 120, height: 50}}
                  rounded={'full'}
                  onPress={() => {
                    if (!infoModalStatus) {
                      appMessageHouseAdd(shareUserId, shareHouseId, 0)
                        .then(json => {
                          if (json.extensions.success) {
                            setInfoModalStatus(true);
                          } else {
                            setErrorVisible(true);
                            setErrorMessage(json.extensions.errors[0].message);
                            dispatch({
                              type: 'Distribution/updateState',
                              payload: {
                                HomeMenuflag: false,
                                houseName: '',
                                shareBy: '',
                              },
                            });
                          }
                        })
                        .catch(error => console.error(error));
                    } else {
                      dispatch({
                        type: 'Distribution/updateState',
                        payload: {
                          HomeMenuflag: false,
                          houseName: '',
                          shareBy: '',
                        },
                      });
                      setInfoModalStatus(false);
                    }
                  }}>
                  <Center>
                    <Text style={style.ModalSaveText}>
                      {infoModalStatus ? '确定' : '同意'}
                    </Text>
                  </Center>
                </Button>
              </HStack>
            </Center>
          </Modal.Content>
        </Modal>
        <Modal
          isOpen={netWorkVisible || false}
        
          _backdrop={{bg: 'transparent'}}>
          <Modal.Content
            maxWidth="400px"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={16}>
            <Modal.Body>
              <Center>
                <Text style={style.InfoModalText}>
                {"连接中断,请检查网络后重新连接。"}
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
                {!infoModalStatus && (
                  <Button
                    style={{width: 120, height: 50}}
                    bg={'rgba(227, 232, 239, 1)'}
                    _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                    rounded={'full'}
                    onPress={() => {
                
                      dispatch({
                        type:'Mine/updateState',
                        payload:{
                          netWorkVisible:false
                        }
                      })
                    }}>
                    <Center>
                      <Text style={style.ModalCancelText}>取消</Text>
                    </Center>
                  </Button>
                )}
                {!infoModalStatus && <Spacer />}
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{width: infoModalStatus ? '95%' : 120, height: 50}}
                  rounded={'full'}
                  onPress={() => {
                    const result = resetNetWork
                    dispatch({
                      type:'Mine/updateState',
                      payload:{
                        netWorkVisible:false,
                        resetNetWork:!result,
                      }
                    })
                  
                    // connectWebSocket();
                  }}>
                  <Center>
                    <Text style={style.ModalSaveText}>
                    确定
                    </Text>
                  </Center>
                </Button>
              </HStack>
            </Center>
          </Modal.Content>
        </Modal>
      </SafeAreaView>
      {isTourActive && (
          <View
            style={[style.absolute, { backgroundColor: 'transparent' }]} // 设置背景透明
            
          />
        )}
    </LinearGradient>
  );
};

const style = StyleSheet.create({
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
  ContentMain: {fontSize: 72, paddingLeft: 20, color: '#fff'},
  ContentSide: {fontSize: 16, marginLeft: 20, color: '#fff'},
  ContentBottom: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 4,
    color: '#fff',
  },
  ContentDivider: {
    fontSize: 20,
    fontWeight: '100',
    marginTop: -1,
    color: '#fff',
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
  CollapseView: {height: 160},
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
    zIndex:999
  },
});

export default HomeScreen;
