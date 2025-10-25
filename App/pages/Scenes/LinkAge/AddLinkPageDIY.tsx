import {
    Actionsheet,
  Box,
  Button,
  Center,
  Divider,
  Flex,
  HStack,
  Modal,
  Pressable,
  ScrollView,
  Spacer,
  VStack,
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
import Text from '../../../utils/Text';

import {useDispatch, useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import Notification from '../../HomeScreen/icon/Notification.svg';
import HouseSelector from '../../components/HouseSelector';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import {
  appSceneAdd,
  appSceneDelete,
  appSceneEdit,
  appSceneEditTian,
} from '../../../services/test/appScenes';
import {convertTemperature, modeType} from '../../../utils/util';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from '@react-native-community/blur';
import { PickerView } from '@ant-design/react-native';

const getBottom = () => {
  return Platform.OS === 'ios' ? 120 : 70;
};
const getPadding = () => {
  return Platform.OS === 'ios' ? 180 : 118;
};

const getNoticeDot = noticeNum => {
  return noticeNum > 0 ? <Box style={style.NotificationDot} /> : null;
};

const AddLinkPageDIY: React.FC = () => {
  const navigation = useNavigation();

  const dispatch = useDispatch();
  const {currentHouseId, userPreferences} = useSelector(state => state.Mine);
  const {homeScreenList} = useSelector(state => state.Control);
  const {ScenesDetails, AddOrEdit, ScenesDIY, ScenesMore,DiyRepeatNum,ifRoomMore} = useSelector(
    state => state.Scenes,
  );
  const {noticeNum} = useSelector(state => state.Upgrade);

 const [HomeTitle, setHomeTitle] = useState([
    {id: '1', bg: 'primary.300', title: '周一', check: false},
    {id: '2', bg: 'primary.500', title: '周二', check: false},
    {id: '3', bg: 'primary.700', title: '周三', check: false},
    {id: '4', bg: 'primary.300', title: '周四', check: false},
    {id: '5', bg: 'primary.500', title: '周五', check: false},
    {id: '6', bg: 'primary.300', title: '周六', check: false},
    {id: '7', bg: 'primary.500', title: '周日', check: false},
  ]);


  const handleAddScene = () => {
    if (ScenesDetails?.sceneName === '一键启动') {
      setTimeType(1);
      const now = new Date();
      setStartTime([now.getHours().toString(), now.getMinutes().toString()]);
      setShowNowText(true);
    }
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
        const isTianfuDishui = homeScreenList.find(
          idu => item?.roomId === idu?.roomId,
        )?.isTianfuDishui;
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
          isTianfuDishui,
        };
      }) || []
    );
  };

 

  const handleEditScene = () => {
   
    setSceneName(ScenesDetails?.sceneName);
    setStartTime(ifRoomMore[0]?.startTime?.split(':'));
    setEndTime(ifRoomMore[0]?.endTime?.split(':'));
    setTimeType(parseInt(ifRoomMore[0]?.timeType, 10));
    setFinallyType(ifRoomMore[0]?.endOper)
    setRoomList(generateRoomList());
  };

  useEffect(() => {
    if (AddOrEdit === 'add') {
      handleAddScene();
    } else {
      handleEditScene();
    }
  }, [ScenesDetails,ifRoomMore]);

 
  const bottomY = getBottom();
  const bottomPadding = getPadding();
  const [isChecked,setIsChecked] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  // 时间选择
  const [timeType, setTimeType] = useState(0);
 // 时间选择
  const [openTimeType, setOpenTimeType] = useState(false);


  // 选定的时间
  const [selectTime, setSelectTime] = useState(0);

  //开始时间
  const [startTime, setStartTime] = useState(['19', '00']);

  //现在，小字
  const [showNowText, setShowNowText] = useState(false);

  // 结束时间
  const [endTime, setEndTime] = useState(['8', '10']);
  //场景名称
  const [sceneName, setSceneName] = useState('场景1');

  //房间列表
  const [roomList, setRoomList] = useState([]);
  //  启动的开关loading
  const [SubmitLoading, setSubmitLoading] = useState(false);
  // 时间隔天的开关
  const [timeNextDay, setTimeNextDay] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [ErrorMessagenew, setErrorMessagenew] = useState('');
  const [modelTimeType,setModelTimeType] = useState(false);
  const [timeVisible, setTimeVisible] = useState(false);
  const [tips,setTips] = useState();
  //判断是否是开始时间和结束时间
  const [startOrEnd, setStartOrEnd] = useState(0);

  //当前选定的时间
  const [currentSelectTime, setCurrentSelectTime] = useState([]);
  // 结束选择
  const [openFinallyType, setOpenFinallyType] = useState(false);
   // 选定的结束时间
  const [selectFinally, setSelectFinally] = useState(0);

  // 结束类型选择
  const [FinallyType, setFinallyType] = useState(0);
  useEffect(()=>{
    setTips(timeType === 1?'设备将从该时间点开始持续运行':timeType === 0?'设备将从您设定的时间范围内持续运行':'设备将从该时间点起停止运行')
  },[timeType])
   const basicColumns = [
    Array.from({length: 24}, (_, i) => {
      const value = i.toString().padStart(2, '0');
      return {label: value, value: value};
    }),
    Array.from({length: 60}, (_, i) => {
      const value = i.toString().padStart(2, '0');
      return {label: value, value: value};
    }),
  ];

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
  
    if(timeType === 1 && !startTime){
      setErrorVisible(true);
      setErrorMessage('请填写开始时间');
      setSubmitLoading(false);
      return;
    }else if(timeType === 2 && !endTime){
      setErrorVisible(true);
      setErrorMessage('请填写结束时间');
      setSubmitLoading(false);
      return;
    }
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
      roomStr += `{roomId:${item.id},configInfo:{temperature:{${configInfoStr}}${item.configInfo?.fan === undefined?'': `,fan:${item.configInfo?.fan}`}${item.configInfo?.NightMode_set === undefined?'': `,NightMode_set:${isChecked?1:0}`}}},`;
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
    
    
    appSceneEdit(params, roomList.length > 0 ? roomStr : '', '1')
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
  const handleEditAll = () => {
    // 修改
  
  
    let roomStr = '[';
  

    roomList.forEach(item => {
      // 将 extraContent 转换为 JSON 字符串
      item.extraContent["onOff"] = 1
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
      // executeType:'1'
    };
  
    appSceneEditTian(params, roomList.length > 0 ? roomStr : '', '1')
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
    if (
      timeType === 0 && endTime && startTime &&
      startTime[0] === endTime[0] &&
      startTime[1] === endTime[1]
    ) {
      setErrorVisible(true);
      setErrorMessage('开始时间和结束时间不能相同');
      return;
    }  
    if(timeType === 0 && !(endTime  && startTime)){
      setErrorVisible(true);
      setErrorMessage('开始时间或结束时间不能为空');
      return;
     }
    // 1. 开启loading
    setSubmitLoading(true);
   
      // 新增
      dispatch({
        type: 'Scenes/updateState',
        payload: {
          DiyTimeInfo: {
            DiyRepeatNum:DiyRepeatNum,
            timeType: timeType,
            endOper:FinallyType,
            startTime: timeType === 1 || timeType === 0 ? startTime.join(':') : '',
            endTime: timeType === 2 || timeType === 0 ? endTime.join(':') : '',
          },
          visibleTime:true,
        },
      })
        navigation.navigate('AddLinkPageDIYSences');
        setSubmitLoading(false);
    
  };
  /**
   * 发送请求
   */
  const sendRequest = () => {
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
    

    appSceneAdd(params, roomList.length > 0 ? roomStr : '', '1')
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
 const TimeTypeColumns = [
    {label: '开始时间和结束时间', value: 0},
    {label: '开始时间', value: 1},
    {label: '结束时间', value: 2},
  ];

  const FinallyTypeColumns = [
    
    {label: '设备关闭', value: 0},
    {label: '恢复至上一运行状态', value: 1},
  ];
  const showNextDay = () => {
    if (
      timeType === 0 &&
      startTime &&
      endTime &&
      (startTime[0] - endTime[0] > 0 || (startTime[0]- endTime[0] === 0 && startTime[1]-endTime[1] >0))
    ) {
      return <Text style={style.samllStyle}>第二天</Text>;
    }
    return null;
  };

  function calculateTimeDifference(startTime, endTime) {
    // 将时间字符串转化为小时和分钟
    let [startHours, startMinutes] =
      startTime?.length > 0 && startTime?.map(t => parseInt(t));
    let [endHours, endMinutes] =
      endTime?.length > 0 && endTime?.map(t => parseInt(t));

    // 将时间转化为总的分钟数
    let totalStartMinutes = startHours * 60 + startMinutes;
    let totalEndMinutes = endHours * 60 + endMinutes;

    // 如果结束时间小于开始时间，表示跨越到第二天
    if (totalEndMinutes < totalStartMinutes) {
      totalEndMinutes += 24 * 60; // 加上24小时的分钟数
    }

    // 计算时间差
    let difference = totalEndMinutes - totalStartMinutes;

    // 转换为小时和分钟
    let hoursDiff = Math.floor(difference / 60);
    let minutesDiff = difference % 60;

    // 构建结果字符串
    let result = '';
    if (hoursDiff > 0) {
      result += `${hoursDiff}小时`;
    }
    if (minutesDiff > 0) {
      result += `${minutesDiff}分钟`;
    }
    if (hoursDiff === 0 && minutesDiff === 0) {
      result = '0分钟'; // 如果时间差为0
    }

    return result;
  }
  const getName = (type) => {
  if (!Array.isArray(type) || type.length === 0) return '仅限一次';

  const weekMap = {
    1: '周一',
    2: '周二',
    3: '周三',
    4: '周四',
    5: '周五',
    6: '周六',
    7: '周日',
  };

  if (type.includes(0)) {
    return '仅限一次';
  }

  // 过滤掉非法数字并映射为中文
  const names = type
    .filter(day => weekMap[day]) // 只保留合法的数字
    .map(day => weekMap[day]);

  return names.join(' ');
};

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
                // dispatch({
                //   type: 'Upgrade/updateState',
                //   payload: {HomeVisible: 'ScensAdd'},
                // });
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
                    定时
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
                  
                    <Center h="50px" bg={'#F8FAFC'} rounded="16" shadow={1}>
                      <Pressable onPress={()=>{navigation.navigate('SelectOneOOne')}}>
                            <HStack
                                space={1}
                                justifyContent="space-between"
                                alignItems="center"
                                w="100%"
                                ml={10}>
                                <Text style={style.titleSolidStyle}>重复</Text>
                                <HStack mr={8}>
                                    <Text style={style.titleSolidStylep}>{getName(DiyRepeatNum)}</Text>
                                    <MaterialCommunityIcons
                                        name={'chevron-right'}
                                        color={'#6B7583'}
                                        size={24}
                                        />
                                </HStack>
                                
                            </HStack>
                      </Pressable>
                      
                      
                    </Center>
                    <Center
                    mt={4}
                    h="240px"
                    bg={'#F8FAFC'}
                    rounded="16"
                    shadow={1}>
                    <VStack space={2} alignItems="flex-start" w="100%" ml={10}>
                      <Text style={style.titleSolidStyle}>选择时间</Text>
                      <Pressable onPress={() => setOpenTimeType(true)}>
                        <View style={[style.input, style.inputBorder]}>
                          <View style={[style.wrapText, style.wrapSpaceBlock]}>
                            <Text style={[style.placeholder, style.text5Typo]}>
                              {TimeTypeColumns[timeType]?.label}
                            </Text>
                          </View>
                          <MaterialCommunityIcons
                            name="chevron-down"
                            size={24}
                            style={style.iconTrailing}
                          />
                        </View>
                      </Pressable>
                      <Center w='90%'><Text style={style.titleSmallStyle}>{tips}</Text></Center>
                      <Center w="90%">
                        <HStack space={16} justifyContent="center">
                          {timeType !== 2 ? (
                            <Center h="20">
                              <Text style={style.startStyle}>开始时间</Text>
                              <HStack space={1} justifyContent="center" mt={3}>
                                <Pressable
                                  onPress={() => {
                                    setModelTimeType(true);
                                    setTimeVisible(true);
                                    setStartOrEnd(0);
                                    setCurrentSelectTime(startTime);
                                  }}>
                                  <Center
                                    h="10"
                                    w="10"
                                    bg="#EDF0F3"
                                    rounded="8">
                                    <Text style={style.timeNewStyle}>
                                      {startTime && startTime[0]}
                                    </Text>
                                  </Center>
                                </Pressable>
                                <Center>
                                  <Text style={style.timeNewStyle}>:</Text>
                                </Center>
                                <Pressable
                                  onPress={() => {
                                    setModelTimeType(true);
                                    setTimeVisible(true);
                                    setStartOrEnd(0);
                                    setCurrentSelectTime(startTime);
                                  }}>
                                  <Center
                                    h="10"
                                    w="10"
                                    bg="#EDF0F3"
                                    rounded="8">
                                    <Text style={style.timeNewStyle}>
                                      {startTime && startTime[1]}
                                    </Text>
                                  </Center>
                                </Pressable>
                              </HStack>
                              {showNowText && timeType === 1 && (
                                <Text style={style.nowStyle}>现在</Text>
                              )}
                            </Center>
                          ) : null}
                          {timeType === 0 || timeType === 2 ? (
                            <Center h="20" w="20">
                              <Text style={style.startStyle}>结束时间</Text>
                              {showNextDay()}
                              <HStack
                                space={1}
                                justifyContent="center"
                                mt={
                                  timeType === 0 &&
                                  startTime &&
                                  endTime &&
                                  startTime[0] - endTime[0] > 0
                                    ? 0
                                    : 3
                                }>
                                <Pressable
                                  onPress={() => {
                                    setModelTimeType(false);
                                    setTimeVisible(true);
                                    setStartOrEnd(1);
                                    setCurrentSelectTime(endTime);
                                  }}>
                                  <Center
                                    h="10"
                                    w="10"
                                    bg="#EDF0F3"
                                    rounded="8">
                                    <Text style={style.timeNewStyle}>
                                      {endTime && endTime[0]}
                                    </Text>
                                  </Center>
                                </Pressable>

                                <Center>
                                  <Text style={style.timeNewStyle}>:</Text>
                                </Center>
                                <Pressable
                                  onPress={() => {
                                    setModelTimeType(false);
                                    setTimeVisible(true);
                                    setStartOrEnd(1);
                                    setCurrentSelectTime(endTime);
                                  }}>
                                  <Center
                                    h="10"
                                    w="10"
                                    bg="#EDF0F3"
                                    rounded="8">
                                    <Text style={style.timeNewStyle}>
                                      {endTime && endTime[1]}
                                    </Text>
                                  </Center>
                                </Pressable>
                              </HStack>
                            </Center>
                          ) : null}
                        </HStack>
                      </Center>
                      {timeType === 0 ? (
                        <Divider w={'90%'} bg="#E3E8EF" />
                      ) : null}
                      {timeType === 0 ? (
                        <Center w="90%">
                          <Text style={style.timeStyle}>
                            {startTime &&
                              endTime &&
                              calculateTimeDifference(startTime, endTime)}
                          </Text>
                        </Center>
                      ) : null}
                    </VStack>
                    </Center>
                    {
                      timeType !== 1 &&  <Center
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
                      mt={4}
                      mb={4}>
                      <Text style={style.titleSolidStyle}>运行结束时</Text>
                      <Pressable onPress={() => setOpenFinallyType(true)}>
                        <View style={[style.input, style.inputBorder]}>
                          <View style={[style.wrapText, style.wrapSpaceBlock]}>
                            <Text style={[style.placeholder, style.text5Typo]}>
                              { FinallyTypeColumns[FinallyType]?.label}
                            </Text>
                          </View>
                          <MaterialCommunityIcons
                            name="chevron-down"
                            size={24}
                            style={style.iconTrailing}
                          />
                        </View>
                      </Pressable>

                     
                    </VStack>
                  </Center>
                    }
                   
                  <Center w="100%" mt={4} mb={4}>
                    { (
                      <HStack space={4} justifyContent="center">
                        <Button
                          style={{width: 176, height: 50}}
                          bg={'rgba(227, 232, 239, 1)'}
                          _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                          rounded={'full'}
                          ml={2}
                          onPress={() => deleteSences()}>
                          <Center>
                            <Text style={style.ModalCancelText}>取消</Text>
                          </Center>
                        </Button>
                        <Button
                          bg={'rgba(229, 31, 28, 1)'}
                          _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                          style={{width: 176, height: 50}}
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
       <Modal isOpen={timeVisible} size="full">
        <Modal.Content
          maxWidth="100%"
          borderRadius={20}
          backgroundColor={'#fff'}>
          <Flex direction="row" mt={5} px={5}>
            <Box flex={0.5}>
              <Pressable onPress={() => setTimeVisible(false)}>
                <MaterialCommunityIcons
                  name={'close'}
                  color={'#000'}
                  size={24}
                />
              </Pressable>
            </Box>
            <Center flex={1}>
              <Text style={style.ModalTitle}>{modelTimeType?'开始时间':'结束时间'}</Text>
            </Center>
            <Box flex={0.5} />
          </Flex>
          <Modal.Body>
            <PickerView
              styles={{
                wrappper: {backgroundColor: 'transparent'},
                wheelWrapper: {backgroundColor: 'transparent'},
                maskMiddle: {
                  backgroundColor: 'rgba(151, 163, 180, .2)',
                  borderRadius: 10,
                },
              }}
              data={basicColumns}
              cascade={false}
              itemStyle={{color: 'black', fontSize: 20}}
              indicatorStyle={{height: 20}}
              value={currentSelectTime}
              onChange={value => {
                setCurrentSelectTime(value);
              }}
            />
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
                style={{width: 166, height: 50}}
                bg={'rgba(227, 232, 239, 1)'}
                _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                rounded={'full'}
                onPress={() => {
                  setTimeVisible(false);
                  setCurrentSelectTime([]);
                }}>
                <Center>
                  <Text style={style.ModalCancelText}>取消</Text>
                </Center>
              </Button>
              <Spacer />
              <Button
                bg={'rgba(229, 31, 28, 1)'}
                _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                style={{width: 166, height: 50}}
                rounded={'full'}
                onPress={() => {
                  setTimeVisible(false);
                  if (startOrEnd === 0) {
                    setStartTime(currentSelectTime);
                    setShowNowText(false);
                  } else {
                    setEndTime(currentSelectTime);
                  }
                }}>
                <Center>
                  <Text style={style.ModalSaveText}>确认</Text>
                </Center>
              </Button>
            </HStack>
          </Center>
        </Modal.Content>
      </Modal>
       <Actionsheet
        isOpen={openTimeType}
        _backdrop={{bg: 'transparent'}}
        onClose={() => setOpenTimeType(false)}>
        <Actionsheet.Content
          maxHeight={'780'}
          bg={'#fff'}
          px={0}
          py={0}
          _dragIndicator={{bg: 'rgba(227, 232, 239, 1)'}}>
          <Center w={'100%'}>
            <VStack space={4} alignItems="center" w={'100%'}>
              <Center w={'100%'} alignItems="flex-start" ml={10}>
                <Text style={style.SelectStyleAction}>选择时间类型</Text>
              </Center>

              <Center w={'100%'}>
                <PickerView
                  data={TimeTypeColumns}
                  cascade={false}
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
                  value={[selectTime]}
                  onChange={value => {
                    setSelectTime(value[0]);
                 
                  }}
                  style={{height: 200, width: '100%'}}
                />
              </Center>

              <Center>
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{
                    width: Dimensions.get('window').width - 40,
                    height: 50,
                  }}
                  rounded={'full'}
                  onPress={() => {
                    setTimeType(selectTime);
                    setOpenTimeType(false);
                    setShowNowText(false);
                  }}>
                  <Center>
                    <Text style={style.ModalSaveText}>确认</Text>
                  </Center>
                </Button>
              </Center>
            </VStack>
          </Center>
        </Actionsheet.Content>
      </Actionsheet>
      <Actionsheet
        isOpen={openFinallyType}
        _backdrop={{bg: 'transparent'}}
        onClose={() => setOpenFinallyType(false)}>
        <Actionsheet.Content
          maxHeight={'780'}
          bg={'#fff'}
          px={0}
          py={0}
          _dragIndicator={{bg: 'rgba(227, 232, 239, 1)'}}>
          <Center w={'100%'}>
            <VStack space={4} alignItems="center" w={'100%'}>
              <Center w={'100%'} alignItems="flex-start" ml={10}>
                <Text style={style.SelectStyleAction}>选择运行结束时</Text>
              </Center>

              <Center w={'100%'}>
                <PickerView
                  data={ FinallyTypeColumns}
                  cascade={false}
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
                  value={[selectFinally]} // 绑定状态，确保选中的值被正确显示
                  onChange={value => {
               
                    
                    setSelectFinally(value[0]);
                  }}
                  style={{height: 200, width: '100%'}}
                />
              </Center>

              <Center>
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{
                    width: Dimensions.get('window').width - 40,
                    height: 50,
                  }}
                  rounded={'full'}
                  onPress={() => {
                    setFinallyType(selectFinally);
                    setOpenFinallyType(false);
                
                  }}>
                  <Center>
                    <Text style={style.ModalSaveText}>确认</Text>
                  </Center>
                </Button>
              </Center>
            </VStack>
          </Center>
        </Actionsheet.Content>
      </Actionsheet>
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
    color: '#6B7583',
   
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

  BottomContainer: {
    backgroundColor: 'rgba(237, 240, 243, 1)',
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    borderRadius: 20,
    position: 'absolute',
  },
 

});

export default AddLinkPageDIY;
