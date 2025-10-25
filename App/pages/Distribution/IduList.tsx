import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  StyleSheet,
  View,

  Image,
  Pressable,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import Text from '../../utils/Text';
import {
  Box,
  Button,
  Center,
  HStack,
  Actionsheet,
  VStack,
  Spinner,
  FlatList,
} from 'native-base';
import {useNavigation} from '@react-navigation/native';
import HomeMessage from './HomeMessage';
import {BlurView} from '@react-native-community/blur';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import IconPng from '../../static/image/Icon.png';
import Schedules1 from '../../static/svg/operation2.svg';
import Schedules2 from '../../static/svg/operation1.svg';
import Schedules3 from '../../static/svg/operation3.svg';
import BaseTooltipIcon from '../../static/svg/BaseTooltipIcon.svg';
import AlertCircle from '../../static/svg/alert-circle.svg';
import Open from '../../static/svg/open.svg';
import DeviceIcon from '../../static/svg/DeviceIcon.svg';
import EditIcon from '../../static/svg/EditIcon.svg';
import Annotation from '../../static/svg/annotation-heart.svg';
import IconHomeSuccess from '../../static/svg/IconHomeSuccess.svg';
import {
  appIduList,
  appIduCompleteValidate,
  iduStateQuery,
  controlShadow,
  appHouseIduList_v2,
  appHouseIduBindRoom,
  appIduBindRoom,
  checkForUpdates,
} from '../../services/test/MutaQuery';
import {useDispatch, useSelector} from 'react-redux';
import { ProOrDev } from '../../utils/config';
import DeviceDisabled from '../HomeScreen/icon/Device.svg';
import { ChillerControlShadow } from '../../services/Home/Home';
import { appWebsocketMessageCode } from '../../services/test/appScenes';
import UpgradeModal from '../HomeScreen/components/UpgradeModal';
import UpgradeBegin from '../HomeScreen/components/UpgradeBegin';
import UpgradeLoading from '../HomeScreen/components/UpgradeLoading';
import UpgradeSuccess from '../HomeScreen/components/UpgradeSuccess';
import UpgradeFail from '../HomeScreen/components/UpgradeFail';

const IduList: React.FC = () => {
  const navigation = useNavigation();
  const {gatewayId, personFlag, houseId, gatewayCode, snCode, SwitchListCode,webSocketDevice} =
    useSelector(state => state.Distribution);
  const {userInfo} = useSelector(state => state.Mine);

  const [show, setShow] = useState(personFlag ? true : false);
  const [number, setNumber] = useState(1);
  const [editModal, setEditModal] = useState(false);
  const [resultList, setResultList] = useState([]);
  const [resultVisible, setResultVisible] = useState(false);
  const {
    openUpgradeModal,
    openUpgradeBegin,
    openUpgradeLoading,
    openUpgradeSuccess,
    openUpgradeFail,
  } = useSelector(state => state.Upgrade);
  const dispatch = useDispatch();

  const [visible, setVisible] = useState(false);
  const [spinVisible, setSpinVisible] = useState(false);
  const [boottomVisible,setBoottomVisible] = useState(false);
  const pageSize = 10;
  const [pageNum,setPageNum] = useState(0);
  const [bottomWei,setBottomWei]  = useState(false);

  const [allList,setAllList] = useState([]);
  const [allTotal,setAllTotal] = useState(0);

  const nextFunction = () => {
    if (number === 3) {
      setShow(false);
    } else {
      setNumber(number + 1);
    }
  };
  const resultListRef = useRef(resultList);
  const [isLoading, setIsLoading] = useState(false); // 定义加载状态
  useEffect(() => {
    resultListRef.current = resultList;
  }, [resultList]);
  const [SwitchLock,setSwitchLock] = useState(false);
  const [SwitchResult,setSwitchResult] = useState();
  const [unlockTimeout, setUnlockTimeout] = useState<NodeJS.Timeout | null>(null); // 定时器
  // 锁定函数
  const handleLockSwitch = useCallback(() => {
    setSwitchLock(true);

    // 清除之前的定时器
    if (unlockTimeout) {
      clearTimeout(unlockTimeout);
    }

    // 启动新的5秒定时器
    const timeoutId = setTimeout(() => {
    
      setSwitchLock(false); // 强制解锁
    }, 5000);

    setUnlockTimeout(timeoutId); // 保存定时器ID
  }, [unlockTimeout]);
 
  useEffect(() => {
    // 当 flag 状态发生变化时执行刷新逻辑
    
      console.log('Flag changed, refreshing component...');
      if(!SwitchLock){reshIduState();} // 调用刷新逻辑
    
  }, [webSocketDevice]); // 监听 flag 状态的变化

  

  useEffect(() => {
    setSpinVisible(true);
    setPageNum(0);
    reshData();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setVisible(prev => !prev);
    }, 2000);
    return () => clearTimeout(timeout);
  }, [visible]);

  
  const handlePersonFlag = async (json1) => {
    try {
      const current = pageNum;
      const json = await appHouseIduList_v2(houseId,current+1,pageSize);
      if (json.extensions.success) {
        if(json?.data?.appHouseIduList_v2?.data?.length <10){
          setBottomWei(true);
        }
        const temp = [...resultList,...json.data.appHouseIduList_v2?.data]
        const updatedList = updateIduList(temp, json1.data.iduStateQueryV2);
       
        const result = diNuanMode(updatedList);
        setResultList(result);
        setPageNum(pageNum+1);
        setSpinVisible(false);
        setBoottomVisible(false);
        setResultVisible(result.every(item => item?.roomInfo?.roomName) &&  updatedList.length  === parseInt(json?.data?.appHouseIduList_v2?.total));
      } else {
        logError(json);
      }
    } catch (error) {
      console.error(error);
    }
  };
  
  const handleNonPersonFlag = async (json1) => {
    try {
      const current = pageNum;
      const json = await appIduList(gatewayId,current+1,pageSize);
      if (json.extensions.success) {
        if(json?.data?.appIduList_v2?.data?.length <10){
          setBottomWei(true);
        }

        const temp = [...resultList,...json.data.appIduList_v2?.data]
        const updatedList = updateIduList(temp, json1.data.iduStateQueryV2);
      
        const result = diNuanMode(updatedList);
        setResultList(result);
        setAllList(updatedList);
        setAllTotal(json?.data?.appIduList_v2?.total)
        setPageNum(pageNum+1)
        setSpinVisible(false);
        setBoottomVisible(false);    
        setResultVisible(result.every(item => item?.roomInfo?.roomName) &&  updatedList.length  === parseInt(json?.data?.appIduList_v2?.total));
      } else {
        logError(json);
      }
    } catch (error) {
      console.error(error);
    }
  };
  
  const updateIduList = (iduList, iduStateQuery) => {
    let count = 0;
    const updatedList = iduList.map(item => {
      const foundItem = iduStateQuery.find(a => a.iduName === item.iduName);
      if (foundItem) {
        item.flick = foundItem.flick;
        //JSON.parse(foundItem?.extraInfo)?.Aux_onoff__idc存在就用它不存在就用onOff
      
        if(JSON.parse(foundItem?.extraInfo)?.Aux_onoff__idcb){
          item.I_onoff = JSON.parse(foundItem?.extraInfo)?.Aux_onoff__idcb;
        }else{
          item.I_onoff =  foundItem.I_onoff;
        }
      }
      item.color = '#6B7583';
      if (item?.roomInfo?.roomName) {
        count++;
      }
      return item;
    });
    return updatedList;
  };

  const diNuanMode = (value)=>{
    const filteredList = value?.filter(item=>{
      if(item?.isFloorHeat){
        if(!item?.roomInfo?.roomName){
          appIduBindRoom({
            roomName: "地暖模块",
            iduId: item.iduId,
            gatewayId: gatewayId,
            snCode: item.snCode,
            iType: ''
          })
        }
        return false;
      }else{
        return true;
      }
    })
    return filteredList;
  }
  
  const logError = (json) => {
    console.log(json.extensions.errors[0].message);
  };

  const reshData = async () => {
    try {
      const json1 = await iduStateQuery(gatewayCode);
      if (json1.extensions.success) {
        if (personFlag) {
          handlePersonFlag(json1);
        } else {
          handleNonPersonFlag(json1);
        }
      } else {
        logError(json1);
      }
    } catch (error) {
      console.error(error);
    }
  };


  const reshIduState = async () => {
    try {
      const json1 = await iduStateQuery(gatewayCode);
      if (json1.extensions.success) {
        setSpinVisible(true);
        
        const updatedList = updateIduList(resultListRef.current, json1.data.iduStateQueryV2);
        const result = diNuanMode(updatedList);
        setResultList(result);
 
        setSpinVisible(false);
      } else {
        logError(json1);
      }
    } catch (error) {
      console.error(error);
    }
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
      setResultVisible(result.every(item => item?.roomInfo?.roomName) &&  allList.length  === parseInt(allTotal));
    } catch (error) {
      console.error(error);
    }
  };

   const updateButton =()=>{
   
      checkForUpdates(snCode,'gateway').then(res=>{
        console.log(res);
        if(res?.extensions?.success){
          if(res?.data?.checkForUpdates?.length === 0){
            setIsLoading(false); // 加载结束
            navigation.navigate('LoadingPage');
          }else{
            appWebsocketMessageCode(res?.data?.checkForUpdates?.messageId).then(result=>{
              console.log(result);
                     setIsLoading(false); // 加载结束
              if(result?.extensions?.success){
                dispatch({
                  type: 'Upgrade/updateState',
                  payload: {
                    iduUpdateVisible:true,
                    openUpgradeMessage:res?.data?.checkForUpdates,
                    openUpgradeModal: true,
                    openUpgradeCode:result?.data?.appWebsocketMessageCode,
                  },
                });
                  
              }
            })
           
          }
        }else{
          setIsLoading(false); // 加载结束
          navigation.navigate('LoadingPage');
         
        }
      })
    
   
  }

  const submitFinilly = () => {
    setIsLoading(true); // 开始加载
      // 检测是否全部配置
      appIduCompleteValidate(gatewayId)
        .then(json => {
          if (json.extensions.success) {
            // 检查是否需要OTA升级
            updateButton(); 
            
          } else {
            console.log(json.extensions.errors[0].message);
            setIsLoading(false); // 加载结束
          }
        })
        .catch(error => {
          console.error(error);
          setIsLoading(false); // 加载结束
        });
  
  };

  const changeColor = (value: any) => { 
    if(value?.modelInfoStr && JSON.parse(value?.modelInfoStr)?.Aux_onoff__idcb){
     
      ChillerControlShadow({
                     gatewaySn: snCode,
                    deviceSn: value.iduName,
                 
                },`{\\"Aux_onoff__idcb\\\": ${value?.I_onoff == '1' ? 0 : 1}}`).then(res => {
                      let result = [...resultList]; // 创建一个新的数组副本
                        result?.forEach(item => {
                          if (item.iduName === value.iduName) {
                            item.I_onoff = (value?.I_onoff === '1' || value?.I_onoff === 1 ? '0' : '1');
                          }
                        });
                        setResultList(result);
                        handleLockSwitch()
                })
    }else{
    controlShadow({
          gatewaySn: snCode,
          deviceSn: value.iduName,
          onOff: value?.I_onoff === '1' ? 0 : 1,
          mode: value?.modelInfoStr && JSON.parse(value?.modelInfoStr)?.settingModel?.fan || 3,
          fan:value?.modelInfoStr && JSON.parse(value?.modelInfoStr)?.fanSpeedModel?.max_value || 6,
        }).then(res => {
          if (res.extensions.success) {
            let result = [...resultList]; // 创建一个新的数组副本
            result?.forEach(item => {
              if (item.iduName === value.iduName) {
                item.I_onoff = (value?.I_onoff === '1' || value?.I_onoff === 1 ? '0' : '1');
              }
            });
            setResultList(result);
            handleLockSwitch()
          } else {
            console.log(res.extensions.errors[0].message);
          }
        });
    }
   
  };

  const getIconByPerson = () => {
    if (personFlag) {
      return <Annotation style={styles.icon3Layout} />;
    }

    if (resultVisible) {
      return <IconHomeSuccess style={styles.icon3Layout} />;
    } else {
      return <AlertCircle style={styles.icon3Layout} />;
    }
  };

  const getStrByPerson = () => {
    if (personFlag) {
      return '您可以修改房间的名称';
    }

    if (resultVisible) {
      return '已完成全部室内机绑定';
    } else {
      return '请将室内机与住宅房间绑定';
    }
  };

  const getScheduleByNum = () => {
    switch (number) {
      case 2:
        return (
          <Schedules2
            style={{marginTop: -80}}
            width="100%"
            height="120%"
            preserveAspectRatio="none"
          />
        );
      case 3:
        return (
          <Schedules3
            style={{marginTop: -80}}
            width="100%"
            height="120%"
            preserveAspectRatio="none"
          />
        );
      default:
        return (
          <Schedules1
            style={{marginTop: -80}}
            width="100%"
            height="120%"
            preserveAspectRatio="none"
          />
        );
    }
  };

  const getStrByNum = () => {
    if (number === 1) {
      return '配置室内机步骤';
    } else if (number === 2) {
      return '室内机列表';
    } else {
      return '绑定房间';
    }
  };

  const [isBottom, setIsBottom] = useState(false);


  const handleScroll = event => {
    const {layoutMeasurement, contentOffset, contentSize} = event.nativeEvent;
    const isScrolledToBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 100;
    setIsBottom(isScrolledToBottom);
  };

  useEffect(() => {
    if (isBottom && !bottomWei) {
      setBoottomVisible(true)
      reshData();
    }
  }, [isBottom]);
  const getColor =(value)=>{
    return (value ? '#f7b1ab' : '#f7b1ab');
  }
  const getColorName = (value)=>{
    return (value ? '#f3f5f7' : '#f3f5f7')
  }  

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.view}>
        <View style={styles.navBar}>
          <View style={[styles.scrollBg, styles.scrollBgPosition]} />
          <View style={styles.navBarSmall}>
            <HStack space={2} justifyContent="center">
              <View style={styles.navBarcontrols}>
                <View style={styles.view1}>
                  <Pressable
                    onPress={() => {
                      navigation.goBack();
                    }}>
                     <MaterialCommunityIcons
                     style={[styles.icon, styles.iconLayout1]}
                        name={'chevron-left'}
                        color={'#000'}
                        size={24}
                      />
                  </Pressable>
                </View>
              </View>
              <Center w="100%" zIndex={-1}>
                <HStack space={2} justifyContent="center">
                  <Text style={styles.titleTypo}>当前全部室内机</Text>
                  <Pressable
                    onPress={() => {
                      setShow(true);
                      setNumber(1);
                    }}>
                    <BaseTooltipIcon />
                  </Pressable>
                </HStack>
              </Center>
            </HStack>
          </View>
        </View>
        <View style={styles.toast}>
          <View
            style={
              personFlag || resultVisible
                ? [styles.alertSuccess, styles.alertFlexBox]
                : [styles.alert, styles.alertFlexBox]
            }>
            {getIconByPerson()}
            <View style={styles.wrapper9}>
              <Text
                style={
                  personFlag || resultVisible
                    ? [styles.alertTitleSuccess]
                    : [styles.alertTitle]
                }>
                {getStrByPerson()}
              </Text>
            </View>
            {/* <Pressable onPress={() => {}}>
              <MaterialCommunityIcons name={'close'} color={'#000'} size={24} />
            </Pressable> */}
          </View>
        </View>

        <View
          style={[
            styles.toast2,
            {maxHeight: Dimensions.get('window').height * 0.8 - 40},
          ]}>
            {spinVisible && <Spinner />}
            <FlatList 
              data={resultList}
              onScroll={handleScroll}
              ListFooterComponent={boottomVisible ? <Spinner /> : null}
              renderItem={({item})=>
                <HStack
                  key={'iduresult' + item?.iduName+ (item.flick && visible)}
                  w="100%"
                  mt={1.5}
                  justifyContent="space-between"
                  paddingLeft="16px"
                  paddingRight="16px">
                  <Center
                    style={
                      item?.roomInfo?.roomName
                        ? {borderWidth: 1, borderColor: '#F93A3A'}
                        : {}
                    }
                    h={"58px"}
                    bg={(item.flick && visible) ?  getColor((item?.roomInfo?.roomName)):getColorName((item?.roomInfo?.roomName))}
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
                              color={
                                item.I_onoff === '1' || item.I_onoff === 1 ? '#E51F1C' : '#6B7583'
                              }
                            />
                          </Pressable>
                        </Center>
                        <Center>
                          {/* <DeviceIcon style={styles.deviceIcons} /> */}
                          <DeviceDisabled height={36} width={36}  />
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
                            dispatch({
                              type: 'Distribution/updateState',
                              payload: {
                                selectRoom: item,
                              },
                            });
                            setEditModal(true);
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
              }
            />
          <HStack
            w="100%"
            justifyContent="space-between"
            paddingLeft="16px"
            paddingRight="16px">
            <Button
              style={
                 resultVisible
                  ? [styles.button90]
                  : [styles.button]
              }
              _text={
                 resultVisible ? styles.button99 : styles.button9
              }
              isLoading={isLoading}
              onPress={() => submitFinilly()}>
              下一步
            </Button>
          </HStack>
        </View>
        {editModal && (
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
      </View>
      <Actionsheet
        isOpen={show}
        // borderTopColor={'#000'}
        // borderTopStyle={'solid'}
        // borderTopWidth={1}
        _backdrop={{bg: 'transparent'}}
        onClose={() => {
          setShow(false);
        }}>
        <Actionsheet.Content
          maxHeight={600}
          height="600"
          bg={'rgba(248, 250, 252, 1)'}
          px={0}
          position="relative">
          <Box
            style={{width: '100%'}}
            position="absolute"
            top={0}
            left={0}
            right={0}
            bottom={0}
            zIndex={-1}>
            {getScheduleByNum()}
          </Box>

          <VStack space={2} mt={-2} py={2} w="100%" alignItems={'center'}>
            <Box style={{width: Dimensions.get('window').width * 0.9}}>
              {number === 1 ? null : (
                <Pressable
                  onPress={() => {
                    setNumber(number - 1);
                  }}>
                  <Image resizeMode="cover" source={IconPng} />
                </Pressable>
              )}
            </Box>
            <Center>
              <Text style={styles.titleText}>{getStrByNum()}</Text>
            </Center>
          </VStack>

          <Box
            position="absolute"
            bottom={'10%'}
            width="100%"
            alignItems="center">
            <Button
              style={[styles.button3]}
              _text={styles.button1}
              onPress={() => nextFunction()}>
              {number === 3 ? '完成' : '下一步'}
            </Button>
          </Box>
        </Actionsheet.Content>
      </Actionsheet>
      {openUpgradeModal && <UpgradeModal reshDate={()=>{}} />}
      {openUpgradeBegin && <UpgradeBegin />}
      {openUpgradeLoading && <UpgradeLoading />}
      {openUpgradeSuccess && <UpgradeSuccess />}
      {openUpgradeFail && <UpgradeFail />}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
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
    color: '#E51F1C',
    textAlign: 'left',
  },
  alertTitleSuccess: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#E51F1C',
    textAlign: 'left',
  },
  wrapper9: {
    paddingHorizontal: 12,
    paddingVertical: 0,
    flexDirection: 'row',
    flex: 1,
  },
  alert: {
    backgroundColor: '#FFF0F1',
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
    top: 120,
    maxHeight: 300,
    // flexDirection: "row",
    // alignItems: "center",
    // width: 'auto',
    // left: 0,
    // position: "absolute"
  },
  button3: {
    // top: 620,
    // left: 118,
    backgroundColor: '#F93A3A',
    width: 120,
    padding: 12,
    borderRadius: 360,
    marginTop: 20,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  button1: {
    color: '#fff',
    fontFamily: 'PingFang SC',
    lineHeight: 28,
    fontWeight: '500',
    fontSize: 18,
  },
  titleText: {
    marginTop: 10,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000',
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
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
    paddingBottom: 16,
    width: 393,
    left: 0,
    top: 0,
    position: 'absolute',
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
    backgroundColor: '#F93A3A',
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
    // borderRadius: 48,
    backgroundColor: '#fbfbfb',
    width: '100%',
    height: 852,
    flex: 1,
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
});

export default IduList;
