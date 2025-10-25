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
  Divider,
  Actionsheet,
  Flex,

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
import {PickerView, SwipeAction} from '@ant-design/react-native';
import {useDispatch, useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import Notification from '../HomeScreen/icon/Notification.svg';
import IconHomeService from '../../static/svg/IconHomeService.svg';
import PaddingCancel from '../../static/svg/PaddingCancel.svg';
import HouseSelector from '../components/HouseSelector';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {BlurView} from '@react-native-community/blur';
import {useNavigation} from '@react-navigation/native';
import {convertTemperature, modeType} from '../../utils/util';
import IconFloor from './Icon/IconFloor.svg';
import {
  appSceneEdit,
  appSceneReset,
} from '../../services/test/appScenes';
import HomeIconAdd from '../../static/svg/HomeAddIcon.svg';
import ErrorModal from '../Login/ErrorModal';
import IconXinWind from './Icon/IconXinWind.svg';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

const ScenesAddLR: React.FC = () => {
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

    return (
      ScenesMore?.roomInfo?.map(item => {
     
        
        const extraContent = {...item.configInfo?.telemetry};
        const configInfo = { ...item.configInfo?.telemetry};
        const configInfoStr = {...item.configInfo};
        delete extraContent?.deviceSn;
        delete extraContent?.gatewaySn;
        const modelInfoStr = JSON.parse(
          homeScreenList.find(idu => item?.roomId === idu?.roomId)
            ?.modelInfoStr || '{}',
        );
        const conflictMode = homeScreenList.find(idu => item?.roomId === idu?.roomId)
            ?.conflictMode || '{}';
        const iduStatus = homeScreenList.find(
          idu => item?.roomId === idu?.roomId,
        )?.iduStatus;
        const isFloorHeat = homeScreenList.find(
          idu => item?.roomId === idu?.roomId,
        )?.isFloorHeat;  
        const  deviceType =homeScreenList.find(
          idu => item?.roomId === idu?.roomId,
        )?.deviceType;   
        const outerFactory = homeScreenList.find(
          idu => item?.roomId === idu?.roomId,
        )?.outerFactory;
       
        let mode = 'Auto';
        if (modelInfoStr?.settingModel) {
          Object.keys(modelInfoStr?.settingModel).forEach(key => {
            if (
              item?.configInfo?.telemetry?.mode?.toString() ===
              modelInfoStr?.settingModel[key]?.toString()
            ) {
              mode = modeType[key].mode;
            }
          });
        }else{
          console.log('conflictMode',conflictMode);
           Object.keys(conflictMode).forEach(key => {
            if (
              item?.configInfo?.telemetry?.mode?.toString() ===
              conflictMode[key]?.toString()
            ) {
              mode = modeType[key].mode;
            }
          });
        }
        return {
          title: item?.roomName,
          id: item?.roomId,
          time: item?.configInfo?.telemetry?.temperature || item?.configInfo?.telemetry?.O_Ts,
          mode,
          extraContent,
          modelInfoStr,
          iduStatus,
          isFloorHeat,
          configInfo,
          configInfoStr,
          deviceType,
          outerFactory,
       
        };
      }) || []
    );
  };


  
  
  

 

  const handleEditScene = () => {
    updateHomeTitle();
    setSceneName(ScenesDetails?.sceneName);
    setRoomList(generateRoomList());
   
  };

  useEffect(() => {
   
    handleEditScene();
    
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

  const [selectHome, setSelectHome] = useState(false);
  const [selectRoom, setSelectRoom] = useState({});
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
 
  //添加中选中的房间
  const [selectRoomValue, setSelectRoomValue] = useState();
  //编辑中选中的房间
  const [editRoomIndex, setEditRoomIndex] = useState(-1);
  //  启动的开关loading
  const [SubmitLoading, setSubmitLoading] = useState(false);

  // 时间隔天的开关
  const [timeNextDay, setTimeNextDay] = useState(false);

  const [isModalVisible, setModalVisible] = useState(false);


  // 结束类型选择
  const [FinallyType, setFinallyType] = useState(0);

  const [openChillerSheet, setOpenChillerSheet] = useState(false);
  const [showLR,setShowLR] = useState(false);
   const getHomeColumns = () => {
    const list = HomeColumns.filter(item => {
      let flag = true;
      roomList.forEach(room => {
        if (room.title === item.label) {
          flag = false;
          room.extraInfoStr = item?.extraInfoStr;
        }
      });
      return flag;
    });
    if (list.length > 0) {
      return list;
    } else {
      return [{label: '暂无房间', value: '暂无房间'}];
    }
  };
 const typeHomeList = ()=>{
    if(ScenesMore?.filterRoomIdList?.length>0 ){
      return  homeScreenList?.filter(item=>ScenesMore?.filterRoomIdList?.includes(item.roomId))?.map(item => {
       
        
        return {
          label: item.roomName,
          value: item.roomId,
          modelInfoStr: JSON.parse(item?.modelInfoStr || '{}'),
          iduStatus: item?.iduStatus,
          isFloorHeat:item?.isFloorHeat,
          extraInfoStr:item?.extraInfoStr,
          deviceType:item?.deviceType,
          outerFactory:item?.outerFactory,
          isTianfuDishui:item?.isTianfuDishui,
          configInfo:{
            gatewaySn:item?.iduNames,
          }
        };  
      });
    }else{
        return  []
      }
      
  }
  const HomeColumns = typeHomeList();



  const deleteSences = () => {
    
      dispatch({type: 'Scenes/appSceneListAll', payload: {currentHouseId}});
      navigation.navigate('Account');
  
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
        
          } else {
            setErrorVisible(true);
      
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
    if(ScenesDetails.sceneName === '离家守护'){
      setShowLR(true);
      return;
    }
    // 1. 开启loading
    setSubmitLoading(true);

    handleEdit(); 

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

   const restScenes = ()=>{
    appSceneReset(ScenesDetails?.sceneId).then(res=>{
      
      if(res?.extensions?.success){
        const {appSceneReset} = res?.data;
        setSceneName(appSceneReset?.sceneName);
        setStartTime(appSceneReset?.startTime?.split(':'));
        setEndTime(appSceneReset?.endTime?.split(':'));
        setTimeType(parseInt(appSceneReset?.timeType, 10));
        setFinallyType(appSceneReset?.endOper);

      }else{
        setSceneName('');
        setStartTime(['19', '00']);
        setEndTime(['8', '10']);
        setTimeType(0);
        setFinallyType(0);
      }
    })
  }
  const getIconHome=()=>{
    if(ScenesDetails.sceneName === '离家守护'){
      return <IconFloor />
    }
    else{
      return <IconHomeService />
    }
  }
   const getText =(item)=>{
    if(ScenesDetails.sceneName === '离家守护' ){
      return <HStack space={2} alignItems="center">
      <Text style={style.wenduStyle}>{'关闭'}</Text>
      <PaddingCancel />
    </HStack>
      
    }
   
    
  }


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
                    {ScenesDetails.sceneName}
                  </Text>
                  
                </Center>
                 {
                    (
                    <Center flex={1} alignItems="flex-end" mr={4}>
                       <Pressable
                    onPress={()=>restScenes()}>
                       <Text style={style.titleReset}>
                     {"重置"}
                    </Text>
                  </Pressable>
                 
                  </Center>
                   )
                }
               
                {/* <Box flex={1} /> */}
               
               
              </HStack>
              <ScrollView w="100%">
                <VStack
                  w="100%"
                  justifyContent="space-between"
                  paddingLeft="20px"
                  paddingRight="20px">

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

                         {roomList.map((item, index) => (
                        <SwipeAction
                          key={'swipeAction' + item.id}
                          right={[
                            {
                              text: '删除',
                              onPress: () => DeleteScenesList(item),
                              backgroundColor: 'red',
                              color: 'white',
                              style: {
                                fontSize: 16, // 修改字体大小
                                fontFamily: 'PingFang SC',
                                color: '#313131',
                                fontWeight: '500',
                                lineHeight: 16,
                                
                                // 添加 flex 布局属性来实现居中
                                justifyContent: 'center', // 垂直居中
                                alignItems: 'center',     // 水平居中
                                textAlign: 'center',      // 文本水平居中
                                flex: 1,                  // 使内容占据整个空间
                              },
                            },
                          ]}
                          containerStyle={{
                            justifyContent: 'center',
                            alignItems: 'center',
                         
                            borderRadius: 10, // 添加边框圆角
                          }}>
                          <Pressable
                            onPress={() => {
                              setEditRoomIndex(index);
                              
                           
                            }}
                            w={'100%'}>
                            <Center
                              w={'90%'}
                              borderBottomColor={'rgba(227, 232, 239, 1)'}
                              borderStyle={'solid'}
                              borderBottomWidth={1}>
                              <HStack space={0} alignItems="center" w="100%">
                                <HStack space={2} alignItems="center">
                                
                                  {
                                        getIconHome()
                                  }
                                  <Text style={style.homeNameStyle}>
                                    {`${item.title?.slice(0, 5)}${
                                      item.title?.length > 5 ? '...' : ''
                                    }`}
                                  </Text>
                                </HStack>
                                <Spacer />
                                {
                                  getText(item)
                                }
                               
                              </HStack>
                              <Divider mt={2} w={'100%'} bg="#E3E8EF" />
                            </Center>
                          </Pressable>
                        </SwipeAction>
                      ))}
                      {
                        (
                          <Center w="90%" mt={2} mb={4}>
                            <Pressable
                              onPress={() => {
                                setSelectHome(true);
                                const list = HomeColumns.filter(item => {
                                  let flag = true;
                                  roomList.forEach(room => {
                                    if (room.title === item.label) {
                                      flag = false;
                                    }
                                  });
                                  return flag;
                                });
                                if (list.length > 0) {
                                  setSelectRoom(list[0]);
                                } else {
                                  setSelectRoom({
                                    label: '暂无房间',
                                    value: '暂无房间',
                                  });
                                }
                              }}>
                              <HStack space={2} alignItems="center">
                                <HomeIconAdd />
                                <Text style={style.SelectStyle}>{'选择房间'}</Text>
                              </HStack>
                            </Pressable>
                          </Center>
                      )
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
                            <Text style={style.ModalCancelText}>{'取消'}</Text>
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
                            <Text style={style.ModalSaveText}>保存并运行</Text>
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
        selectHome ||
        openTimeType ||
        errorVisible ||
        showLR ||
        timeNextDay) && (
        <BlurView
          style={style.absolute}
          blurType="light"
          blurAmount={5}
          reducedTransparencyFallbackColor="white"
        />
      )}
        <Actionsheet
        isOpen={selectHome}
        _backdrop={{bg: 'transparent'}}
        onClose={() => setSelectHome(false)}>
        <Actionsheet.Content
          maxHeight={'780'}
          bg={'#fff'}
          px={0}
          py={0}
          _dragIndicator={{bg: 'rgba(227, 232, 239, 1)'}}>
          <Center w={'100%'}>
            <VStack space={4} alignItems="center" w={'100%'}>
              <Center w={'100%'} alignItems="flex-start" ml={10}>
                <Text style={style.SelectStyleAction}>{"选择房间"}</Text>
              </Center>

              <Center w={'100%'}>
                <PickerView
                  data={getHomeColumns()}
                  cascade={false}
                  onChange={(value, extend) => {
                    setSelectRoomValue(value);
                    setSelectRoom(extend.items[0]);
                  }}
                  value={selectRoomValue}
                  // style={{ height: 450 }}
                  itemHeight={55}
                  itemStyle={{
                    padding: 0,
                  }}
                  styles={{
                    wrappper: {backgroundColor: 'transparent'},
                    wheelWrapper: {backgroundColor: 'transparent'},
                    maskMiddle: {
                      backgroundColor: 'rgba(151, 163, 180, .2)',
                      borderRadius: 10,
                    },
                  }}
                  style={{height: 200, width: '100%'}}
                />
              </Center>

              <Center mb={2}>
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{
                    width: Dimensions.get('window').width - 40,
                    height: 50,
                  }}
                  rounded={'full'}
                  onPress={() => {
                    if (selectRoom?.label === '暂无房间') {
                      setSelectRoom({});
                      setSelectRoomValue('');
                      setSelectHome(false);
                    } else if (selectRoom?.label) {
                      setEditRoomIndex(roomList.length);
                      
                      setModeOpen(true);
                      
                      setSelectRoom({});
                      setSelectRoomValue('');
                      setSelectHome(false);
                      setRoomList([
                        ...roomList,
                        {
                          title: selectRoom.label,
                          id: selectRoom.value,
                          modelInfoStr: selectRoom?.modelInfoStr,
                          iduStatus: selectRoom?.iduStatus,
                          isFloorHeat:selectRoom?.isFloorHeat,
                          extraInfoStr:selectRoom?.extraInfoStr,
                          extraContent:selectRoom?.extraContent,
                          deviceType:selectRoom?.deviceType,
                          outerFactory:selectRoom?.outerFactory,
                          isTianfuDishui:selectRoom?.isTianfuDishui,
                          configInfo:selectRoom?.configInfo,
                        },
                      ]);
                    }
                  }}>
                  <Center>
                    <Text style={style.ModalSaveText}>下一步</Text>
                  </Center>
                </Button>
              </Center>
            </VStack>
          </Center>
        </Actionsheet.Content>
      </Actionsheet>
      <ErrorModal
        isOpen={errorVisible}
        onCancel={() => setErrorVisible(false)}
        errorMessage={errorMessage}
      />
      <Modal isOpen={showLR} size="lg" _backdrop={{bg: '#000'}}>
      <Modal.Content maxWidth="300" borderRadius={20}>
        <Modal.Body>
          <Flex direction="column" mt={2} px={2}>
            
            <Center flex={1} mt={1}>
            <Text style={style.ModalTitle}>{`您将长时间离家，我们会关闭设备运行
帮助节能。但请您保持设备的通电，设
备的防冻功能会帮助您保护水管不被冻
结损坏。
              `}</Text>
            </Center>
            <Box flex={0.5} />
          </Flex>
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
              
              onPress={() => setShowLR(false)}>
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
             
              onPress={() => {}}>
              <Center>
                <Text style={style.ModalSaveText}>确定</Text>
              </Center>
            </Button>
          </HStack>
        </Center>
      </Modal.Content>
    </Modal>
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
    width: 280,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "500",
    fontFamily: "PingFang SC",
    color: "#252a32",
    textAlign: "left"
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
    fontSize: 18,
    lineHeight: 28,
    fontFamily: "PingFang SC",
    color: "#141923",
    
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
  titleReset: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: 'rgba(107, 117, 131, 1)',
    // textAlign: 'left',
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

export default ScenesAddLR;
