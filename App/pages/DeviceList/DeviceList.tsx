import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,
  
  Image,
  Pressable,
  SafeAreaView,
} from 'react-native';
import Text from '../../utils/Text';
import {
  Box,
  Button,
  Center,
  HStack,
  Modal,
  Spacer,
  Toast,
  ScrollView,
  VStack,
  Link,
  Spinner,
} from 'native-base';
import {useNavigation} from '@react-navigation/native';
import HomeMessage from './HomeMessage';
import {BlurView} from '@react-native-community/blur';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import IconPng from '../../static/image/Icon.png';
import Open from '../../static/svg/open.svg';
import DeviceIcon from '../../static/svg/DeviceIcon.svg';
import EditIcon from '../../static/svg/EditIcon.svg';
import {appHouseIduList_v2} from '../../services/test/MutaQuery';
import {controlShadow} from '../../services/Home/Home';
import {useDispatch, useSelector} from 'react-redux';
import {appHouseGatewayUnbind} from '../../services/test/MessageQuery';
import ErrorModal from '../Login/ErrorModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ProOrDev } from '../../utils/config';

const DeviceList: React.FC = () => {
  const navigation = useNavigation();
  const {DeviceListCode,webSocketDevice} = useSelector(state => state.Distribution);
  const {currentHouseId, houseUserList, userInfo} = useSelector(
    state => state.Mine,
  );

  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [editModal, setEditModal] = useState(false);
  const [resultList, setResultList] = useState([]);

  const [cancelSubmitVisible, setCancelSubmitVisible] = useState(false);

  const dispatch = useDispatch();

  const [spinVisible, setSpinVisible] = useState(false);

  const [isAdmin, setIsAdmin] = useState(false);
  const [loginLoading,setLoginLoading] = useState(false);

  useEffect(() => {
    setIsAdmin(false);
    houseUserList.forEach(item => {
      if (item.userId === userInfo.userId && item.isAdmin) {
        setIsAdmin(true);
      }
    });
  }, [houseUserList, userInfo]);
  const diNuanMode = (value)=>{

    
    const filteredList = value?.filter(item=>{
   
      
      if(item?.isFloorHeat){
        
        return false;
      }else{
        return true;
      }
    })
    return filteredList;
  }

  useEffect(() => {
    setSpinVisible(true);

    appHouseIduList_v2(currentHouseId,1,0)
      .then(json => {
        setSpinVisible(false);
        if (json.extensions.success) {
        
          
          json.data.appHouseIduList_v2?.data.map(item => {
            item.color = '#6B7583';
          });
          const result = diNuanMode(json.data.appHouseIduList_v2?.data);
          setResultList(result);
        } else {
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => console.error(error));
  }, []);

  const reshData = () => {
    setSpinVisible(true);
    setResultList([]);
    appHouseIduList_v2(currentHouseId,1,0)
      .then(json => {
        if (json.extensions.success) {
          json.data.appHouseIduList_v2?.data.map(item => {
            item.color = '#6B7583';
          });
          const result = diNuanMode(json.data.appHouseIduList_v2?.data);
          setResultList(result);
          setSpinVisible(false);
        } else {
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => console.error(error));
  };

  useEffect(() => {
    // 当 flag 状态发生变化时执行刷新逻辑
    
     
      reshData(); // 调用刷新逻辑
    
  }, [webSocketDevice]); // 监听 flag 状态的变化



  const isSubmit = () => {
    setLoginLoading(true);
   
    // 调用设备解绑的接口
    appHouseGatewayUnbind(currentHouseId)
      .then(json => {
        if (json.extensions.success) {
          setLoginLoading(false)
          setCancelSubmitVisible(false);
          navigation.navigate('Mine');
          dispatch({type: 'Mine/changeSelectHouse', payload: {id: null}});
          dispatch({type: 'Mine/refreshApp'});
          handleTabPress('OutSuccessSum')
        } else {
          setLoginLoading(false)
          setCancelSubmitVisible(false);
          setErrorVisible(true);
          setErrorMessage(json.extensions.errors[0].message);
        }
      })
      .catch(error => console.error(error));
  };
  const [MineTestingSum, setMineTestingSum] = useState({
    DeviceOutSum: 0,
    OutSuccessSum:0,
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
  };

  const submitFinilly = () => {
    // 先弹出提示框
    handleTabPress('DeviceOutSum')
    setCancelSubmitVisible(true);
  };

  const changeColor = (value: any) => {
    controlShadow({
      gatewaySn: value?.gatewayInfo?.snCode,
      deviceSn: value.iduName,
      onOff: value?.I_onoff ? 0 : 1,
    }).then(res => {
     
      if (res.extensions.success) {
        
        
        let result = [...resultList]; // 创建一个新的数组副本
        result?.forEach(item => {
          if (item.iduName === value.iduName) {
            item.I_onoff = (value?.I_onoff === "1" || value?.I_onoff === 1 ? "0" : "1");
          }
        });
        setResultList(result);
      } else {
        setErrorVisible(true);
        setErrorMessage(res.extensions.errors[0].message);
      }
    });
  };

  const reshEditData = async (value) => {
    try {
      let result = [...resultList]; // 创建一个新的数组副本
      result?.forEach(item => {
        if (item.iduId === value.iduId) {
          item.roomName = value?.roomName;
          // 检查并创建 roomInfo 对象
          if (!item.roomInfo) {
            item.roomInfo = { roomName: value?.roomName };
          } else {
              item.roomInfo.roomName = value?.roomName;
          }
          item.snCode = value?.snCode;
          item.iType = value?.iType;
        }
        
      });
      setResultList(result);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.view}>
        <View style={styles.navBar}>
       
               
                  <Pressable
                    style={{flex:1}}
                    onPress={() => {
                      dispatch({type: 'Mine/getAppUserInfo'});
                      dispatch({type: 'Control/initHomeScreenList'});
                      dispatch({type: 'Mine/getHouseInfo'});
                      dispatch({type: 'Mine/getHouseUser'});
                      navigation.goBack();
                    }}>
                  <MaterialCommunityIcons
                     style={[styles.icon, styles.iconLayout1]}
                        name={'chevron-left'}
                        color={'#000'}
                        size={24}
                      />
                  </Pressable>
              
              
              <Center w="100%" zIndex={-1}>
                <Text style={styles.titleTypo}>全部设备</Text>
              </Center>
              <Box flex={1} />
              </View>
     
 <Box flex="1" w={'100%'}>
  <View style={[styles.toast2, { flex: 1, position: 'relative',paddingBottom: 36  }]}>
          <ScrollView w="100%">
            {spinVisible && <Spinner />}
            <VStack space={2} alignItems="center">
              {resultList?.map((item, index) => (
                <HStack
                key={index+'device' + item?.roomInfo?.roomName }
                  w="100%"
                  justifyContent="space-between"
                  paddingLeft="16px"
                  paddingRight="16px">
                  <Center
                    style={
                      item?.roomInfo?.roomName
                        ? {borderWidth: 1, borderColor: '#F93A3A'}
                        : {}
                    }
                    h="12"
                    bg={'#fff'}
                    rounded="12"
                    flex={1}>
                    <HStack
                      w="100%"
                      alignItems="center"
                      justifyContent="space-between">
                      <HStack space={4} alignItems="center" pl={4}>
                        <Center>
                          <Pressable onPress={() => changeColor(item)}>
                            <Open
                              style={styles.openIcons}
                              color={item.I_onoff === 1 || item.I_onoff === '1' ? '#E51F1C' : '#6B7583'}
                            />
                          </Pressable>
                        </Center>
                        <Center>
                          <DeviceIcon style={styles.deviceIcons} />
                        </Center>
                      </HStack>
                      <Center flex={1} pl={4}>
                        <Text style={styles.zoneLabel}>{item.iduName}</Text>
                        {item?.roomInfo?.roomName ? (
                          <Text style={styles.zoneLabelRoom}>
                            {item?.roomInfo?.roomName.length > 10
                              ? item?.roomInfo?.roomName.substring(0, 10) +
                                '...'
                              : item?.roomInfo?.roomName}
                          </Text>
                        ) : null}
                      </Center>
                      <Center pr={4}>
                        <Pressable
                          onPress={() => {
                            if (isAdmin) {
                              dispatch({
                                type: 'Distribution/updateState',
                                payload: {
                                  selectRoom: item,
                                },
                              });
                              setEditModal(true);
                            } else {
                              if (!Toast.isActive('deviceList-toast')) {
                                Toast.show({
                                  id: 'deviceList-toast',
                                  title: '非管理员不能修改',
                                });
                              }                            }
                          }}>
                          <EditIcon
                            style={{...styles.deviceIcons}}
                            color={
                              item?.roomInfo?.roomName ? '#E51F1C' : '#6B7583'
                            }
                          />
                        </Pressable>
                      </Center>
                    </HStack>
                  </Center>
                </HStack>
              ))}
            </VStack>
          </ScrollView>


          <Center style={{ position: 'absolute', bottom: 10, left: 0, right: 0 }}>
            <Link _text={styles.linkStyle} onPress={() => submitFinilly()}>
              设备解绑
            </Link>
          </Center>
        </View>
 </Box>
      
        {(editModal || cancelSubmitVisible || errorVisible) && (
          <BlurView
            style={styles.absolute}
            blurType="light"
            blurAmount={5}
            reducedTransparencyFallbackColor="white"
          />
        )}
        <HomeMessage
          isOpen={editModal}
          onCancel={() => setEditModal(false)}
          onOk={(value) => reshEditData(value)}
        />
        <ErrorModal
          isOpen={errorVisible}
          onCancel={() => setErrorVisible(false)}
          errorMessage={errorMessage}
        />
        <Modal isOpen={cancelSubmitVisible}>
          <Modal.Content maxWidth="300" borderRadius={20}>
            <Modal.Body>
              <Box ml="2" mt="2">
                <Text style={styles.textFoot}>
                  您将无法配置和使用当前住宅的所有设备，住宅其他用户也无法使用设备，是否确认解绑？
                </Text>
              </Box>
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
                  isLoading={loginLoading}
                  onPress={() => {setCancelSubmitVisible(false);setLoginLoading(false)}}>
                  <Center>
                    <Text style={styles.ModalCancelText}>取消</Text>
                  </Center>
                </Button>
                <Spacer />
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{width: 120, height: 50}}
                  rounded={'full'}
                  isLoading={loginLoading}
                  onPress={() => isSubmit()}>
                  <Center>
                    <Text style={styles.ModalSaveText}>确认解绑</Text>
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

const styles = StyleSheet.create({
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
  textFoot: {
    fontSize: 14,
    padding: 2,
    margin: 2,
    color: '#000000',
  },
  linkStyle: {
    color: '#6B7583',
    fontSize: 16,

    lineHeight: 24,
    fontFamily: 'PingFang SC',
    textAlign: 'left',
  },
  test: {
    border: '2px solid #000',
  },
  button9: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'left',
  },

  button99: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#fff',
    textAlign: 'left',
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
  zoneLabelRoom: {
    alignSelf: 'stretch',
    fontSize: 14,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
    textAlign: 'left',
  },
  openIcons: {
    flex: 1,
    width: '100%',
    height: 24,
  },
  deviceIcons: {
    flex: 1,
    width: '100%',
    height: 32,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: '#f3f5f7',
    paddingLeft: 16,
    paddingTop: 8,
    paddingRight: 8,
    paddingBottom: 8,
    overflow: 'hidden',
    borderRadius: 12,
    flexDirection: 'row',
    flex: 1,
  },
  baseTooltipIcon: {
    top: 82,
    left: 254,
    position: 'absolute',
  },
  alertTitle: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6b7583',
    textAlign: 'left',
  },
  alertTitleSuccess: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#002EFF',
    textAlign: 'left',
  },
  wrapper9: {
    paddingHorizontal: 12,
    paddingVertical: 0,
    flexDirection: 'row',
    flex: 1,
  },
  alert: {
    backgroundColor: '#edf0f3',
    flex: 1,
    width: '100%',
    alignItems: 'center',
    padding: 12,
  },
  alertSuccess: {
    backgroundColor: '#EBF2FF',
    flex: 1,
    width: '100%',
    alignItems: 'center',
    padding: 12,
  },
  alertFlexBox: {
    flexDirection: 'row',
    flex: 1,
  },
  icon3Layout: {
    height: 20,
    width: 20,
  },
  toast: {
    top: 63,
    flexDirection: 'row',
    alignItems: 'center',
    width: 'auto',
    left: 0,
    position: 'absolute',
  },
  toast2: {
    top: 4,
    maxHeight:  'auto',
  },
  button3: {
    backgroundColor: '#062dd7',
    width: 120,
    padding: 12,
    borderRadius: 360,
    marginTop: 20,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  titleText: {
    marginTop: 20,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#062dd7',
    textAlign: 'center',
    width: 353,
  },
  zhuText: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'PingFang SC',
    color: '#a1a09f',
    textAlign: 'center',
    width: 353,
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },

  navPosition: {
    top: 0,
    left: 0,
    position: 'absolute',
  },
  sideFlexBox: {
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  cameraPosition: {
    left: '42%',
    position: 'absolute',
  },
  titleTypo: {
    color: '#141923',
    fontFamily: 'PingFang SC',
    lineHeight: 24,
    fontWeight: '600',
    fontSize: 16,
  },
  homeIndicatorPosition: {
    bottom: 0,
    width: 393,
    position: 'absolute',
  },
  imageFlexBox: {
    padding: 12,
    alignItems: 'center',
    flexDirection: 'row',
  },
  odu1Typo: {
    fontWeight: '500',
    textAlign: 'left',
    fontFamily: 'PingFang SC',
  },
  childBg: {
    backgroundColor: '#e3e8ef',
    position: 'absolute',
  },
  notificationItemLayout: {
    minHeight: 98,
    backgroundColor: '#f3f5f7',
    width: 'auto',
    left: 20,
    right: 20,
    padding: 8,
    borderRadius: 24,
    alignItems: 'center',
    flexDirection: 'row',
    position: 'absolute',
  },
  time1Typo: {
    lineHeight: 20,
    fontSize: 14,
    color: '#6b7583',
    fontFamily: 'PingFang SC',
    fontWeight: '600',
  },
  moreLayout: {
    height: 40,
    width: 40,
    right: 29,
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    position: 'absolute',
  },
  navBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 20,
    justifyContent: 'space-between',
  },
  scrollBg: {
    opacity: 0.05,
    zIndex: 0,
    backgroundColor: '#fff',
    right: 0,
    bottom: 0,
    left: 0,
    top: 0,
  },
  scrollBgPosition: {
    bottom: 0,
    position: 'absolute',
  },
  time: {
    top: 1,
    letterSpacing: 0,
    lineHeight: 21,
    fontFamily: 'SF Pro Text',
    color: '#000005',
    height: 20,
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
    width: 54,
    left: 0,
    position: 'absolute',
  },
  statusbarTime: {
    height: 21,
    width: 54,
    borderRadius: 24,
  },
  leftSide: {
    paddingLeft: 10,
    paddingBottom: 3,
    alignItems: 'center',
    flex: 1,
  },
  truedepthCamera: {
    marginLeft: -62.5,
    width: 80,
    overflow: 'hidden',
    top: '50%',
    marginTop: -18.5,
    left: '50%',
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
  },
  facetimeCamera: {
    marginLeft: 25.5,
    width: 37,
    overflow: 'hidden',
    top: '50%',
    marginTop: -18.5,
    left: '50%',
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
  },
  statusbarDynamicisland: {
    width: 125,
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
  },
  dynamicIsland: {
    alignItems: 'center',
  },
  iconMobileSignal: {
    width: 18,
    height: 12,
  },
  wifiIcon: {
    width: 17,
    marginLeft: 8,
    height: 12,
  },
  statusbarBatteryIcon: {
    width: 27,
    height: 13,
    marginLeft: 8,
  },
  signalWifiBattery: {
    flexDirection: 'row',
  },
  rightSide: {
    paddingRight: 11,
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  statusbar: {
    height: 60,
    alignItems: 'flex-end',
    flexDirection: 'row',
  },
  stepperPadding: {
    height: 12,
    width: 393,
  },
  icon: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  iconLayout1: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  pressable: {
    padding: 8,
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  leftControl: {
    zIndex: 0,
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  title: {
    textAlign: 'center',
  },
  text: {
    // marginLeft: -56,
    top: 10,
    zIndex: 1,
    alignItems: 'center',
  },
  view1: {
    padding: 8,
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  navBarcontrols: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  navBarSmall: {
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    zIndex: 3,
    top: 10,
    paddingVertical: 2,
    alignItems: 'center',
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  navBar1: {
    paddingBottom: 8,
    width: 393,
    left: 0,
  },
  bottomFadeIcon: {
    right: 0,
    height: 50,
  },
  homeIndicator1: {
    marginLeft: 69.5,
    bottom: 8,
    width: 139,
    height: 5,
    transform: [
      {
        rotate: '180deg',
      },
    ],
    backgroundColor: '#000',
    borderRadius: 100,
    left: '50%',
  },
  homeIndicator: {
    backgroundColor: '#f8fafc',
    height: 21,
    left: 0,
  },
  wrap: {
    paddingHorizontal: 8,
    paddingVertical: 0,
    flexDirection: 'row',
  },
  button: {
    borderRadius: 360,
    backgroundColor: '#d0d5db',
    flex: 1,
    width: '100%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    flexDirection: 'row',
    marginTop: 10,
  },
  button90: {
    borderRadius: 360,
    backgroundColor: '#002EFF',
    flex: 1,
    width: '100%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    flexDirection: 'row',
    marginTop: 10,
  },
  child: {
    top: 20,
    left: 3,
    borderRadius: 4,
    width: 112,
    height: 8,
  },
  odu1: {
    fontSize: 20,
    lineHeight: 32,
    color: '#4d4d4d',
    textAlign: 'left',
    left: 0,
    top: 0,
    position: 'absolute',
  },
  view: {
     display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: '#fff',
    height: '100%',
  },
  avatarIcon: {
    width: 32,
    height: 32,
    borderRadius: 360,
  },
  category: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Roobert TRIAL',
    color: '#6b7583',
    fontWeight: '500',
    textAlign: 'center',
    flex: 1,
  },
  wrap1: {
    alignItems: 'baseline',
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  text1: {
    marginTop: 2,
    textAlign: 'left',
    alignSelf: 'stretch',
  },
  time1: {
    textAlign: 'left',
    marginTop: 2,
  },
  wrapper: {
    paddingRight: 12,
    marginLeft: 8,
    flex: 1,
  },
  notificationItem: {
    top: 72,
  },
  image2: {
    height: '100%',
    top: '0%',
    right: '0%',
    bottom: '0%',
    left: '0%',
    backgroundColor: 'transparent',
    borderRadius: 360,
    position: 'absolute',
    width: '100%',
  },
  category1: {
    textAlign: 'left',
    flex: 1,
  },
  notificationItem1: {
    top: 182,
  },
  icon1: {
    width: 40,
    overflow: 'hidden',
    height: 40,
  },
  moreAction: {
    top: 236,
  },
  notificationItem2: {
    top: 292,
  },
  notificationItem3: {
    top: 462,
  },
  moreAction1: {
    top: 344,
  },
  button2: {
    top: 560,
    height: 48,
    width: 353,
    left: 20,
    borderRadius: 360,
    justifyContent: 'center',
    overflow: 'hidden',
    alignItems: 'center',
    display: 'none',
  },
  odu: {
    borderRadius: 48,
    backgroundColor: '#fbfbfb',
    height: 852,
    width: '100%',
    flex: 1,
  },
  container: {
    backgroundColor: '#fff',
    width: '100%',

    flex: 1,
  },
});

export default DeviceList;
