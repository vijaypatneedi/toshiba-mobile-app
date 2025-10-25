import {

  Box,
  Button,
  Center,

  HStack,
  Modal,
  Pressable,
  ScrollView,
  Spacer,
  VStack,

  Input,
  Divider,

} from 'native-base';
import React, {useEffect, useState} from 'react';
import {
  Dimensions,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text as AText,
  View,
} from 'react-native';
import Text from '../../utils/Text';
import {SwipeAction} from '@ant-design/react-native';
import {useDispatch, useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import Notification from '../HomeScreen/icon/Notification.svg';
import IconHomeService from '../../static/svg/IconHomeService.svg';
import PaddingCancel from '../../static/svg/PaddingCancel.svg';
import HouseSelector from '../components/HouseSelector';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {BlurView} from '@react-native-community/blur';
import {useNavigation} from '@react-navigation/native';
import {
  appSceneAdd,
  appSceneAddOne,
  appSceneDelete,
  appSceneEdit,
  
} from '../../services/test/appScenes';
import ErrorModal from '../Login/ErrorModal';
import NoticationModal from './NoticationModal';
import ChongTuModal from './ChongTuModal';
import ButtonBing from '../../static/svg/ButtonBing.svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ModeIcon} from '../HomeScreen/Timer/TimerAdd';
import ChillerPage from './LinkAge/ChillerPage';
const getBottom = () => {
  return Platform.OS === 'ios' ? 120 : 70;
};
const getPadding = () => {
  return Platform.OS === 'ios' ? 180 : 118;
};

const getNoticeDot = noticeNum => {
  return noticeNum > 0 ? <Box style={style.NotificationDot} /> : null;
};

const ScenesAddChiller: React.FC = () => {
  const navigation = useNavigation();

  const dispatch = useDispatch();
  const {currentHouseId,} = useSelector(state => state.Mine);
  const {homeScreenList,chillerStatus} = useSelector(state => state.Control);

  const {ScenesDetails, AddOrEdit, ScenesDIY, ScenesMore} = useSelector(
    state => state.Scenes,
  );
  const {noticeNum} = useSelector(state => state.Upgrade);
  useEffect(() => { 

    if (chillerStatus && AddOrEdit === 'add') {
      setConfig({
        ...config,
        ...chillerStatus,
      });
    }
   }, [AddOrEdit])

   

 
  const updateHomeTitle = () => {
    HomeTitle.forEach(item => {
      ScenesDetails?.weekDay?.split(',').forEach(week => {
        if (item.id === week) {
          item.check = true;
        }
      });
    });
    setHomeTitle([...HomeTitle]);
  };
 

  
const generateRoomList = () => {
  console.log('ScenesMore', ScenesMore);

  const item = ScenesMore?.roomInfo?.[0];
  if (!item) return {};

  const extraContent = { ...item.configInfo?.telemetry };
  delete extraContent?.deviceSn;
  delete extraContent?.gatewaySn;

  console.log("extraContent", extraContent);

  return {
    chillerMode: extraContent?.S_mode === 0 ? 'off' : extraContent?.S_mode === 2 ? 'warm' : 'cold',
    chillerTempHeat: extraContent?.S_Theat,
    chillerTempCold: extraContent?.S_Tcool,
    chillerEco: extraContent?.S_Eco,
    chillerSnow: extraContent?.S_Snow,
    chillerWheel: extraContent?.S_Wheel,
    chillerSilent: extraContent?.S_Silent,
    chillerEHeat: extraContent?.S_Elec,
  };
};


  
  
  

 

  const handleEditScene = () => {
    updateHomeTitle();
    setSceneName(ScenesDetails?.sceneName);
   
    // setRoomList(generateRoomList());
    setConfig(generateRoomList())
  };

  useEffect(() => {
    if (AddOrEdit === 'add') {
        console.log("AddOrEdit",homeScreenList);
        
    } else {
      handleEditScene();
    }
  }, [ScenesDetails,AddOrEdit]);



  const bottomY = getBottom();
  const bottomPadding = getPadding();
  const [HomeTitle, setHomeTitle] = useState([
    {id: '1', bg: 'primary.300', title: '周一', check: false},
    {id: '2', bg: 'primary.500', title: '周二', check: false},
    {id: '3', bg: 'primary.700', title: '周三', check: false},
    {id: '4', bg: 'primary.300', title: '周四', check: false},
    {id: '5', bg: 'primary.500', title: '周五', check: false},
    {id: '6', bg: 'primary.300', title: '周六', check: false},
    {id: '7', bg: 'primary.500', title: '周日', check: false},
  ]);

  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [timeVisible, setTimeVisible] = useState(false);
  //选择房间的开关

  // 时间选择
  const [openTimeType, setOpenTimeType] = useState(false);

  // 时间选择
  const [timeType, setTimeType] = useState(0);

  //开始时间
  const [startTime, setStartTime] = useState(['19', '00']);


  // 结束时间
  const [endTime, setEndTime] = useState(['8', '10']);

  //场景名称
  const [sceneName, setSceneName] = useState('一键启动');

  //房间列表
  const [roomList, setRoomList] = useState([]);

  // 配置
  const [config, setConfig] = useState({});




  //  启动的开关loading
  const [SubmitLoading, setSubmitLoading] = useState(false);

  // 时间隔天的开关
  const [timeNextDay, setTimeNextDay] = useState(false);

  const [isModalVisible, setModalVisible] = useState(false);

  const [ErrorMessagenew, setErrorMessagenew] = useState('');

  const [tips,setTips] = useState();


  // 结束类型选择
  const [FinallyType, setFinallyType] = useState(0);

  const [openChillerSheet, setOpenChillerSheet] = useState(false);
  useEffect(()=>{
    setTips(timeType === 1?'设备将从该时间点开始持续运行':timeType === 0?'设备将从您设定的时间范围内持续运行':'设备将从该时间点起停止运行')
  },[timeType])


  const deleteSences = () => {
    if (
      ScenesDetails?.sceneId === null ||
      ScenesDetails?.sceneId === undefined ||
      ScenesDetails?.sceneId === ''
    ) {
      dispatch({type: 'Scenes/appSceneListAll', payload: {currentHouseId}});
      navigation.navigate('Account');
    } else {
      appSceneDelete(ScenesDetails.sceneId).then(res => {
        if (res.extensions.success) {
      
          dispatch({type: 'Scenes/appSceneListAll', payload: {currentHouseId}});
          navigation.navigate('Account');
        } else {
          setErrorVisible(true);
          setErrorMessage(res?.extensions?.errors[0]?.message);
        }
      });
    }
  };
  /**
   * 构建全部的新增和修改
   */

  const handleEdit = () => {
    // 修改
  
    if (!sceneName) {
        setErrorVisible(true);
        setErrorMessage('请填写场景名称');
        setSubmitLoading(false);
        return;
      }
    let result = {
      S_mode:config?.chillerMode === 'off'? 0:config?.chillerMode === 'warm'? 2:1,
      S_Theat:config?.chillerTempHeat,
      S_Tcool:config?.chillerTempCold,
      S_Eco:config?.chillerEco,
      S_Snow:config?.chillerSnow,
      S_Wheel:config?.chillerWheel,
      S_Silent:config?.chillerSilent,
      S_Elec:config?.chillerEHeat,
    }
    console.log(result);
    
   
     let roomStr = '[';

    
      roomStr =
        roomStr +
        `{roomId:-1,configInfo:${JSON.stringify(
          result,
        )?.replaceAll('"', '')}},`;

    roomStr = roomStr.substring(0, roomStr.length - 1) + ']';

    const params = {
      sceneId: ScenesDetails.sceneId,
      houseId: currentHouseId,
      sceneName: sceneName,
      timeType: timeType,
      endOper:FinallyType,
      startTime: timeType === 1 || timeType === 0 ? startTime.join(':') : '',
      endTime: timeType === 2 || timeType === 0 ? endTime.join(':') : '',
      weekDay: HomeTitle?.filter(item => item.check)
        .map(item => item.id)
        .join(','),
    };
    
    
    appSceneEdit(params, roomStr, true)
      .then(res => {
     
        if (res?.extensions?.success) {
        
          dispatch({
            type: 'Scenes/appSceneListAll',
            payload: {currentHouseId},
          });
          navigation.navigate('Account'); // 跳转到场景列表
        } else {
          if (res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED') {
            setModalVisible(true);
            setErrorMessagenew(res?.extensions?.errors[0]?.message);
          } else {
            setErrorVisible(true);
            setErrorMessage(res?.extensions?.errors[0]?.message);
          }
        }
        setSubmitLoading(false);
      })
      .catch(err => {
        setSubmitLoading(false);
        setErrorVisible(true);
        setErrorMessage(err.message);
      });
  };

  const submitOk = () => {
   
    // 1. 开启loading
    setSubmitLoading(true);
    // 2.1 判断是否是自定义场景
    if (AddOrEdit === 'add' && ScenesDIY) {
      // 新增
    
      // 2.1.1 判断是否添加了名称
      if (!sceneName) {
        setErrorVisible(true);
        setErrorMessage('请填写场景名称');
        setSubmitLoading(false);
      } 
       else {
        sendRequest();
      }
    } else {
      // 修改
    
        handleEdit(); 
      
     
    }
  };
  /**
   * 发送请求
   */
  const sendRequest = () => {
    let result = {
      S_mode:config?.chillerMode === 'off'? '0':config?.chillerMode === 'warm'? '2':'1',
      S_Theat:config?.chillerTempHeat,
      S_Tcool:config?.chillerTempCold,
      S_Eco:config?.chillerEco,
      S_Snow:config?.chillerSnow,
      S_Wheel:config?.chillerWheel,
      S_Silent:config?.chillerSilent,
      S_Elec:config?.chillerEHeat,
    }
    console.log(result);
    
   
     let roomStr = '[';

    
      roomStr =
        roomStr +
        `{roomId:-1,configInfo:${JSON.stringify(
          result,
        )?.replaceAll('"', '')}},`;

    roomStr = roomStr.substring(0, roomStr.length - 1) + ']';
    const params = {
      houseId: currentHouseId,
      sceneName: sceneName,
      timeType: timeType,
      endOper:FinallyType,
      executeType:'1',
      startTime: timeType === 1 || timeType === 0 ? startTime.join(':') : '',
      endTime: timeType === 2 || timeType === 0 ? endTime.join(':') : '',
      weekDay: HomeTitle.filter(item => item.check)
        .map(item => item.id)
        .join(','),
    };
    
    console.log(params,roomStr);
    
    appSceneAddOne(params,  roomStr , true)
      .then(res => {
        
        if (res.extensions.success) {
       
          dispatch({type: 'Scenes/appSceneListAll', payload: {currentHouseId}});
          navigation.navigate('Account'); // 跳转到场景列表
        } else {
          if (res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED') {
            setModalVisible(true);
            setErrorMessagenew(res?.extensions?.errors[0]?.message);
          } else {
            setErrorVisible(true);
            setErrorMessage(res?.extensions?.errors[0]?.message);
          }
        }
        setSubmitLoading(false);
      })
      .catch(err => {
        setSubmitLoading(false);
        setErrorVisible(true);
        setErrorMessage(err.message);
      });
  };

  const sendRequestOther = () => {
    let roomStr = '[';
  
    roomList.forEach(item => {
      roomStr =
        roomStr +
        `{roomId:${item.id},configInfo:${JSON.stringify(
          item.extraContent,
        )?.replaceAll('"', '')}},`;
    });
    roomStr = roomStr.substring(0, roomStr.length - 1) + ']';
    const params = {
      houseId: currentHouseId,
      sceneName: sceneName,
      timeType: timeType,
      endOper:FinallyType,
      startTime: timeType === 1 || timeType === 0 ? startTime.join(':') : '',
      endTime: timeType === 2 || timeType === 0 ? endTime.join(':') : '',
      weekDay: HomeTitle.filter(item => item.check)
        .map(item => item.id)
        .join(','),
    };


    appSceneAdd(params, roomList.length > 0 ? roomStr : '', '1', true)
      .then(res => {
     
        if (res.extensions.success) {
          
          dispatch({type: 'Scenes/appSceneListAll', payload: {currentHouseId}});
          navigation.navigate('Account'); // 跳转到场景列表
        } else {
          if (res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED') {
            setModalVisible(true);
            setErrorMessagenew(res?.extensions?.errors[0]?.message);
          } else {
            setErrorVisible(true);
            setErrorMessage(res?.extensions?.errors[0]?.message);
          }
        }
        setSubmitLoading(false);
      })
      .catch(err => {
        setSubmitLoading(false);
        setErrorVisible(true);
        setErrorMessage(err.message);
      });
  };

  const editSecens = () => {
    
    let roomStr = '[';
    
    ['地暖节能','安心睡眠'].includes(ScenesDetails.sceneName)?
    roomList.forEach(item => {
      let configInfoStr = ''; // 用来构造 configInfo 的字符串
    
      // 遍历 item.configInfo 的键值对，拼接成不带引号的字符串
      for (const key in item.configInfo?.temperature) {
        if (item.configInfo?.temperature.hasOwnProperty(key)) {
          configInfoStr += `${key}:${JSON.stringify(item.configInfo?.temperature[key])},`;
        }
      }
    
      // 去掉最后一个多余的逗号
      configInfoStr = configInfoStr.slice(0, -1);
    
      // 拼接整个 roomStr
      roomStr += `{roomId:${item.id},configInfo:{temperature:{${configInfoStr}}${item.configInfo?.fan === undefined?'': `,fan:${item.configInfo?.fan}`}${item.configInfo?.NightMode_set === undefined?'': `,NightMode_set:${item.configInfo?.NightMode_set}`}}},`;
    }):
   
    roomList.forEach(item => {
      // 将 extraContent 转换为 JSON 字符串
      let configInfoStr = JSON.stringify(item.extraContent);
    
      // 使用正则表达式保留 hrv_state 值的双引号，同时去除其他字段的双引号
      configInfoStr = configInfoStr.replace(/"/g, '').replace(/hrv_state:(\d+)/g, 'hrv_state:"$1"');
    
      // 拼接 roomStr
      roomStr += `{roomId:${item.id},configInfo:${configInfoStr}},`;
    });

    roomStr = roomStr.substring(0, roomStr.length - 1) + ']';
    const params = {
      sceneId: ScenesDetails.sceneId,
      houseId: currentHouseId,
      sceneName: sceneName,
      timeType: timeType,
      endOper:FinallyType,
      startTime: timeType === 1 || timeType === 0 ? startTime.join(':') : '',
      endTime: timeType === 2 || timeType === 0 ? endTime.join(':') : '',
      weekDay: HomeTitle?.filter(item => item.check)
        .map(item => item.id)
        .join(','),
    };
   
    
    appSceneEdit(params, roomList.length > 0 ? roomStr : '', '1', true)
      .then(res => {
      
        if (res.extensions.success) {

          dispatch({
            type: 'Scenes/appSceneListAll',
            payload: {currentHouseId},
          });
          navigation.navigate('Account'); // 跳转到场景列表
        } else {
          if (res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED') {
            setModalVisible(true);
            setErrorMessagenew(res?.extensions?.errors[0]?.message);
          } else {
            setErrorVisible(true);
            setErrorMessage(res?.extensions?.errors[0]?.message);
          }
        }
        setSubmitLoading(false);
      })
      .catch(err => {
        setSubmitLoading(false);
        setErrorVisible(true);
        setErrorMessage(err.message);
      });
  };

  /**
   * 修改场景名称(限制10字内，多了也不让填)
   */
  const ChangeScenesName = (value: any) => {
    if (value.length > 20) {
      value = value.slice(0, 20);
      setSceneName(value);
    } else {
      setSceneName(value);
    }
  };





  const [MineTestingSum, setMineTestingSum] = useState({
 
    MessageCenter:0,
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


  console.log("config ",config);
  

  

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
            <Pressable
              onPress={() => {
            
                navigation.navigate('MessageCenter');
                handleTabPress("MessageCenter")
              }}>
              <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                <Center>
                  {getNoticeDot(noticeNum)}
                  <Notification height={24} width={24} />
                </Center>
              </Box>
            </Pressable>
          </HStack>
        </View>
        <View
          style={{
            ...style.BottomContainer,
            top: bottomY,
            paddingBottom: bottomPadding,
          }}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <VStack space={2} alignItems="center">
              <HStack
                w="100%"
                alignItems="center"
                padding="16px"
                paddingBottom="0px">
                <Box flex={1}>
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
                </Box>
                <Center zIndex={-1} flex={1}>
                  <Text style={style.titleStyle}>
                    {AddOrEdit === 'add'?'自定义场景':'编辑场景'}
                  </Text>
                  
                </Center>
                <Box flex={1} />
               
               
              </HStack>
              <ScrollView w="100%">
                <VStack
                  w="100%"
                  justifyContent="space-between"
                  paddingLeft="20px"
                  paddingRight="20px">
                  
                    <Center h="24" bg={'#FFF'} rounded="16" shadow={1}>
                      <VStack
                        space={1}
                        alignItems="flex-start"
                        w="100%"
                        ml={10}>
                        <Text style={style.titleSolidStyle}>场景名称</Text>
                        <Input
                          // h={10}
                          variant="unstyled"
                          placeholder="自定义场景"
                          _input={{
                            fontSize: 14,
                            fontFamily: 'PingFang SC',
                            color: '#313131',
                            paddingLeft: -6,
                          }}
                          value={sceneName}
                          onChangeText={value => ChangeScenesName(value)}
                        />
                      
                      </VStack>
                    </Center>
                  
                  <Center
                    mt={4}
                    h="auto"
                    bg={'#F8FAFC'}
                    rounded="16"
                    shadow={1}>
                    <VStack
                      space={2}
                      alignItems="flex-start"
                      w="100%"
                      ml={10}
                      mt={4}>
                      <Text style={style.titleSolidStyle}>执行</Text>

                      {
                        <SwipeAction
                          key={'swipeAction'}
                          right={[
                            
                          ]}
                          containerStyle={{
                            justifyContent: 'center',
                            alignItems: 'center',
                         
                            borderRadius: 10, // 添加边框圆角
                          }}>
                          <Pressable
                            onPress={() => {
                            setOpenChillerSheet(true)
                            }}
                            w={'100%'}>
                            <Center
                              w={'90%'}
                              borderBottomColor={'rgba(227, 232, 239, 1)'}
                              borderStyle={'solid'}
                              borderBottomWidth={1}
                              mb={4}>
                              <HStack space={0} alignItems="center" w="100%">
                                <HStack space={2} alignItems="center">
                                
                                  <IconHomeService />
                                  <VStack>
                                    <Text style={style.homeNameStyle}>
                                      系统
                                    </Text>
                                  </VStack>
                                  
                                </HStack>
                                <Spacer />
                             <HStack space={2} alignItems="center">
                                <Text style={style.wenduStyle}>
                                  {`${config?.chillerMode === 'warm' 
                                      ? Math.round(config?.chillerTempHeat) 
                                      : Math.round(config?.chillerTempCold)}°C`}
                                </Text>

                                <Divider
                                  
                                    bg="#E3E8EF"
                                    h={4}
                                    orientation="vertical"
                                />
                                { config?.chillerMode !== 'off' && ModeIcon[config?.chillerMode === 'warm'? 'Warm' : 'Cold']}
                                {config?.chillerMode === 'off' && <ButtonBing color={'rgba(229, 31, 28, 1)'} />}
                                <PaddingCancel />
                                </HStack>
                              
                              </HStack>
                              <Divider mt={2} w={'100%'} bg="#E3E8EF" />
                            </Center>
                          </Pressable>
                        </SwipeAction>
                      }

                      
                    </VStack>
                  </Center>
              
                  <Center w="100%" mt={4} mb={4}>
                    { (
                      <HStack space={4} justifyContent="center">
                        <Button
                          style={{width: 166, height: 50}}
                          bg={'rgba(227, 232, 239, 1)'}
                          _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                          rounded={'full'}
                          ml={2}
                          onPress={() => deleteSences()}>
                          <Center>
                            <Text style={style.ModalCancelText}>{AddOrEdit === 'add'?'重置':'删除'}</Text>
                          </Center>
                        </Button>
                        <Button
                          bg={'rgba(229, 31, 28, 1)'}
                          _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                          style={{width: 166, height: 50}}
                          rounded={'full'}
                          isLoading={SubmitLoading}
                          onPress={() => submitOk()}>
                          <Center>
                            <Text style={style.ModalSaveText}>保存</Text>
                          </Center>
                        </Button>
                      </HStack>
                    )}
                  </Center>
                  <Box h={100} />
                </VStack>
              </ScrollView>
            </VStack>
          </ScrollView>
        </View>
      </SafeAreaView>
      {(timeVisible ||
       
        openTimeType ||
        errorVisible ||
        timeNextDay) && (
        <BlurView
          style={style.absolute}
          blurType="light"
          blurAmount={5}
          reducedTransparencyFallbackColor="white"
        />
      )}
      <ErrorModal
        isOpen={errorVisible}
        onCancel={() => setErrorVisible(false)}
        errorMessage={errorMessage}
      />
      <NoticationModal
        isOpen={timeNextDay}
        onCancel={() => {
          setTimeNextDay(false);
          sendRequest();
        }}
        onOk={() => {
          setTimeNextDay(false);
          setSubmitLoading(false);
        }}
        start={startTime || []}
        end={endTime || []}
      />
      <ChongTuModal
        isOpen={isModalVisible}
        message={ErrorMessagenew}
        onCancel={() => {
          setModalVisible(false);
        }}
        onOk={() => {
          if (AddOrEdit === 'add') {
            sendRequestOther();
            setModalVisible(false);
          } else {
            editSecens();
            setModalVisible(false);
          }
        }}
      />
      <ChillerPage 
        open={openChillerSheet}
        onClose={()=>setOpenChillerSheet(false)}
          onComplete={data => {
           console.log(data);
           setConfig({...config, ...data});
           
          }}
          config={config}
      />
    </LinearGradient>
  );
};

const style = StyleSheet.create({
  titleSmallStyle: {
    marginTop:-5,
    fontSize: 8,
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: 'green',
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
  homeNameStyle: {
    fontSize: 16,

    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
   homeNameStyleSmall: {
    fontSize: 14,

    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
  },
  wenduStyle: {
    fontSize: 20,

    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
  iconTrailing: {
    width: 28,
    height: 24,
  },
  text5Typo: {
    color: '#000000',
    textAlign: 'left',
    fontFamily: 'PingFang SC',
  },
  placeholder: {
    fontWeight: '500',
    lineHeight: 28,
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
    // marginTop: 8,
    width: '90%',
    // left: 12,
    // right: 12,
    borderWidth: 1,
    borderRadius: 16,
    borderStyle: 'solid',
    padding: 8,
    flexDirection: 'row',
    alignSelf: 'stretch',
    backgroundColor: '#fff',
  },
  label1: {
    fontWeight: '600',
    fontFamily: 'Roobert TRIAL',
    color: 'rgba(194, 17, 19, 1)',
    zIndex: 0,
  },
  checkCircleChild: {
    height: '90%',
    width: '90%',
    top: '5%',
    right: '5%',
    bottom: '5%',
    left: '5%',
    backgroundColor: '#fbfbfb',
  },
  iconcheckCircle: {
    height: '100%',
    top: '0%',
    right: '0%',
    bottom: '0%',
    left: '0%',
    maxWidth: '100%',
    overflow: 'hidden',
    maxHeight: '100%',
    position: 'absolute',
    width: '100%',
  },
  chipLayout: {
    minWidth: 64,
    paddingVertical: 4,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  labelFlexBox: {
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 16,
    flex: 1,
  },
  checkLayout: {
    borderRadius: 100,
    position: 'absolute',
  },
  checkCircle: {
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    zIndex: 1,
  },
  chipInteractive: {
    backgroundColor: '#FFE1DF',
    marginLeft: 4,
    marginTop: 4,
  },
  label2: {
    color: '#252a32',
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  chipInteractive1: {
    backgroundColor: '#edf0f3',
    marginLeft: 4,
    marginTop: 4,
  },
  titleSolidStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    // marginTop:-10,
  },
  titleSolidStylep: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    marginLeft:10,
  },
  timeStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: 'rgba(0, 100, 209, 1)',
    // marginTop:-10,
  },
  SelectStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
    // marginTop:-10,
  },

  SelectStyleAction: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
    // marginTop:-10,
  },
  timeNewStyle: {
    fontSize: 22,
    lineHeight: 28,
    marginTop:4,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
  startStyle: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
  samllStyle: {
    fontSize: 8,
    fontFamily: 'PingFang SC',
    color: 'rgba(0, 100, 209, 1)',
  },
  nowStyle: {
    fontSize: 12,
    fontFamily: 'PingFang SC',
    color: 'rgba(0, 100, 209, 1)',
    position: 'absolute',
    right: -50,
  },
  switchStyle: {
    transform: [{scaleX: 0.8}, {scaleY: 0.8}],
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
  ContentMain: {color: '#fff', fontSize: 72, paddingLeft: 20},
  ContentSide: {color: '#fff', fontSize: 16, marginLeft: 20},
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
  CollapseView: {overflow: 'hidden', height: 160},
  SettingItemContainer: {
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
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
});

export default ScenesAddChiller;
