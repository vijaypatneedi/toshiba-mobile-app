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
  Spacer,
  VStack,
  Image,
  FlatList,
  Input,
  Divider,
  Popover,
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
import {PickerView} from '@ant-design/react-native';
import {SwipeAction} from '@ant-design/react-native';
import {useDispatch, useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import Notification from '../HomeScreen/icon/Notification.svg';
import IconHomeService from '../../static/svg/IconHomeService.svg';
import PaddingCancel from '../../static/svg/PaddingCancel.svg';
import ButtonBing from '../../static/svg/ButtonBing.svg';
import HouseSelector from '../components/HouseSelector';
import IconPng from '../../static/image/Icon.png';
import CheckCircle from '../../static/svg/check-circle.svg';
import HomeIconAdd from '../../static/svg/HomeAddIcon.svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {BlurView} from '@react-native-community/blur';
import ModeActionSheet from './ModeActionSheet';
import Info from '../HomeScreen/Timer/Info.svg';
import {useNavigation} from '@react-navigation/native';
import {
  appSceneAdd,
  appSceneDelete,
  appSceneEdit,
  appSceneEditTian,
  appSceneReset,
} from '../../services/test/appScenes';
import ErrorModal from '../Login/ErrorModal';
import NoticationModal from './NoticationModal';
import {convertTemperature, modeType} from '../../utils/util';
import ChongTuModal from './ChongTuModal';
import {ModeIcon} from '../HomeScreen/Timer/TimerAdd';
import AsyncStorage from '@react-native-async-storage/async-storage';
import IconFloor from './Icon/IconFloor.svg';
import IconXinWind from './Icon/IconXinWind.svg';
import ModeActionSheetFloor from './ModeActionSheetFloor';
import ModeActionSheetSleep from './ModeActionSheetSleep';
import ModeActionSheetHen from './ModeActionSheetHen';
import { Shadow } from 'react-native-shadow-2';
import NightSleepIcon from './Icon/nightSleepIcon.svg';
import {Switch} from '@ant-design/react-native';
import ModeActionSheetOut from './ModeActionSheetOut';
const defaultMode = ['一键启动', '宠物模式', '离家模式', '回家模式','舒适除湿','智能净化','地暖节能','安心睡眠'];

const getBottom = () => {
  return Platform.OS === 'ios' ? 120 : 70;
};
const getPadding = () => {
  return Platform.OS === 'ios' ? 180 : 118;
};

const getNoticeDot = noticeNum => {
  return noticeNum > 0 ? <Box style={style.NotificationDot} /> : null;
};

const ScenesAdd: React.FC = () => {
  const navigation = useNavigation();

  const dispatch = useDispatch();
  const {currentHouseId, userPreferences} = useSelector(state => state.Mine);
  const {homeScreenList} = useSelector(state => state.Control);
  const {ScenesDetails, AddOrEdit, ScenesDIY, ScenesMore, isMiniVWV} = useSelector(
    state => state.Scenes,
  );
  const {noticeNum} = useSelector(state => state.Upgrade);

  const getRoomTemp = iduStatus => {
    let str = '-';
    if (iduStatus?.T_room) {
      str =
        userPreferences?.temperatureUnit === 'f'
          ? convertTemperature(parseInt(iduStatus?.T_room, 10), 'f', '1.0')
          : parseInt(iduStatus?.T_room, 10);
    }
    str += '°';

    str += userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';

    return str;
  };
  const getFanTemp = iduStatus => {
    
    return  iduStatus?.extraInfoStr && JSON.parse(iduStatus?.extraInfoStr)?.C_Tier == 5 ? true : false;  
  };
  const getRoomTempTian = iduStatus => {
    let str = '-';
    if (iduStatus?.T4) {
      str =
        userPreferences?.temperatureUnit === 'f'
          ? convertTemperature(parseInt(iduStatus?.T4, 10), 'f', '1.0')
          : parseInt(iduStatus?.T4, 10);
    }
    str += '°';

    str += userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';

    return str;
  };

  const handleAddScene = () => {
    if (ScenesDetails?.sceneName === '一键启动') {
      setTimeType(1);
      const now = new Date();
      setStartTime([now.getHours().toString(), now.getMinutes().toString()]);
      setShowNowText(true);
    }
  };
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
  function getAbsoluteValue(number) {
    if (number < 0) {
      return -number;
    } else {
      return number;
    }
  }

  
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
          isTianfuDishui,
        };
      }) || []
    );
  };

  const generateResetRoomList = (value) => {
 
    
    return (
      value?.roomInfo?.map(item => {
        
        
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
          time: item?.configInfo?.telemetry?.temperature,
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
    updateHomeTitle();
    setSceneName(ScenesDetails?.sceneName);
    setStartTime(ScenesDetails?.startTime?.split(':'));
    setEndTime(ScenesDetails?.endTime?.split(':'));
    setTimeType(parseInt(ScenesDetails?.timeType, 10));
    setFinallyType(ScenesMore?.endOper)
    setRoomList(generateRoomList());
  };

  useEffect(() => {
    if (AddOrEdit === 'add') {
      handleAddScene();
    } else {
      handleEditScene();
    }
  }, [ScenesDetails]);

  const [modeOpen, setModeOpen] = useState(false);
  const [modeOpenFloor,setModeOpenFloor] = useState(false);
  const [modeOpenSleep,setModeOpenSleep] = useState(false);
  const [modeOpenHen,setModeOpenHen] = useState(false);
  const bottomY = getBottom();
  const bottomPadding = getPadding();
  const [modeOpenOut,setModeOpenOut] = useState(false);

  const [HomeTitle, setHomeTitle] = useState([
    {id: '1', bg: 'primary.300', title: '周一', check: false},
    {id: '2', bg: 'primary.500', title: '周二', check: false},
    {id: '3', bg: 'primary.700', title: '周三', check: false},
    {id: '4', bg: 'primary.300', title: '周四', check: false},
    {id: '5', bg: 'primary.500', title: '周五', check: false},
    {id: '6', bg: 'primary.300', title: '周六', check: false},
    {id: '7', bg: 'primary.500', title: '周日', check: false},
  ]);
  const [isChecked,setIsChecked] = useState(false);

  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [timeVisible, setTimeVisible] = useState(false);
  //选择房间的开关
  const [selectHome, setSelectHome] = useState(false);
  // 时间选择
  const [openTimeType, setOpenTimeType] = useState(false);

  // 时间选择
  const [timeType, setTimeType] = useState(0);
  // 选定的时间
  const [selectTime, setSelectTime] = useState(0);

  //开始时间
  const [startTime, setStartTime] = useState(['19', '00']);

  //现在，小字
  const [showNowText, setShowNowText] = useState(false);

  // 结束时间
  const [endTime, setEndTime] = useState(['8', '10']);

  //判断是否是开始时间和结束时间
  const [startOrEnd, setStartOrEnd] = useState(0);

  //当前选定的时间
  const [currentSelectTime, setCurrentSelectTime] = useState([]);

  //场景名称
  const [sceneName, setSceneName] = useState('自定义场景');

  //房间列表
  const [roomList, setRoomList] = useState([]);

  //添加中选中的房间
  const [selectRoom, setSelectRoom] = useState({});
  //添加中选中的房间
  const [selectRoomValue, setSelectRoomValue] = useState();
  //编辑中选中的房间
  const [editRoomIndex, setEditRoomIndex] = useState(-1);

  //  启动的开关loading
  const [SubmitLoading, setSubmitLoading] = useState(false);

  // 时间隔天的开关
  const [timeNextDay, setTimeNextDay] = useState(false);

  const [isModalVisible, setModalVisible] = useState(false);

  const [ErrorMessagenew, setErrorMessagenew] = useState('');
  const [modelTimeType,setModelTimeType] = useState(false);
  const [tips,setTips] = useState();

  // 结束选择
  const [openFinallyType, setOpenFinallyType] = useState(false);
  // 结束类型选择
  const [FinallyType, setFinallyType] = useState(0);

  // 选定的结束时间
  const [selectFinally, setSelectFinally] = useState(0);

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
      if(AddOrEdit === 'add'){
        return  homeScreenList?.filter(item=>item?.deviceType !== 'HRV')?.map(item => {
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
      
  }
  const HomeColumns = typeHomeList();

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
  const TimeTypeColumns = [
    {label: '开始时间和结束时间', value: 0},
    {label: '开始时间', value: 1},
    {label: '结束时间', value: 2},
  ];

  const FinallyTypeColumns = [
    
    {label: '设备关闭', value: 0},
    {label: '恢复至上一运行状态', value: 1},
  ];


  
  const changeHome = (value: any) => {
    HomeTitle.map(item => {
      if (item.id === value.id) {
        item.check = !item.check;
      }
    });
    setHomeTitle([...HomeTitle]);
  };

  const renderItem = ({item}) => (
    <Pressable onPress={() => changeHome(item)}>
      <View
        style={
          item.check
            ? [style.chipInteractive, style.chipLayout]
            : [style.chipInteractive1, style.chipLayout]
        }>
        <AText
          style={
            item.check
              ? [style.label1, style.labelFlexBox]
              : [style.label2, style.labelFlexBox]
          }>
          {item.title}
        </AText>
        <View
          style={
            item.check
              ? [style.checkCircle, style.checkLayout]
              : {display: 'none'}
          }>
          <View style={[style.checkCircleChild, style.checkLayout]} />
          <CheckCircle style={style.iconcheckCircle} />
        </View>
      </View>
    </Pressable>
  );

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
      if(isMiniVWV){  
        item.extraContent.deviceType = 'minivwv-idcb';
      }
      
      let configInfoStr = JSON.stringify(item.extraContent);
    
      // 使用正则表达式保留 hrv_state 值的双引号，同时去除其他字段的双引号
      configInfoStr = configInfoStr.replace(/"/g, '').replace(/hrv_state:(\d+)/g, 'hrv_state:"$1"').replace(/(deviceType:)([^,}]+)/, '$1"$2"');
    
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
       if(isMiniVWV){  
        item.extraContent.deviceType = 'minivwv-idcb';
      }
      let configInfoStr = JSON.stringify(item.extraContent);
    
      // 使用正则表达式保留 hrv_state 值的双引号，同时去除其他字段的双引号
      configInfoStr = configInfoStr.replace(/"/g, '').replace(/hrv_state:(\d+)/g, 'hrv_state:"$1"').replace(/(deviceType:)([^,}]+)/, '$1"$2"');
    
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
    // 2.1 判断是否是自定义场景
    if (AddOrEdit === 'add' && ScenesDIY) {
      // 新增
    
      // 2.1.1 判断是否添加了名称
      if (!sceneName) {
        setErrorVisible(true);
        setErrorMessage('请填写场景名称');
        setSubmitLoading(false);
      } else if (roomList?.length === 0) {
        setErrorVisible(true);
        setErrorMessage('请添加房间信息');
        setSubmitLoading(false);
      } else if (startTime[0] - endTime[0] > 0 && timeType === 0) {
       
        setTimeNextDay(true);
      }
       else {
        sendRequest();
      }
    } else {
      // 修改
      if(ScenesDetails.sceneName === '一键启动'){
        handleEditAll();
      }else{
        handleEdit(); 
      }
     
    }
  };
  /**
   * 发送请求
   */
  const sendRequest = () => {

    let roomStr = '[';
  

    roomList.forEach(item => {
      // 将 extraContent 转换为 JSON 字符串
      item.extraContent["onOff"] = 1
       if(isMiniVWV){  
        item.extraContent.deviceType = 'minivwv-idcb';
      }
      let configInfoStr = JSON.stringify(item.extraContent);
    
      // 使用正则表达式保留 hrv_state 值的双引号，同时去除其他字段的双引号
      configInfoStr = configInfoStr.replace(/"/g, '').replace(/hrv_state:(\d+)/g, 'hrv_state:"$1"').replace(/(deviceType:)([^,}]+)/, '$1"$2"');
    
      // 拼接 roomStr
      roomStr += `{roomId:${item.id},configInfo:${configInfoStr}},`;
    });
    
    roomStr = roomStr.substring(0, roomStr.length - 1) + ']';

    // let roomStr = '[';

    // roomList.forEach(item => {
    //   roomStr =
    //     roomStr +
    //     `{roomId:${item.id},configInfo:${JSON.stringify(
    //       item.extraContent,
    //     )?.replaceAll('"', '')}},`;
    // });
    // roomStr = roomStr.substring(0, roomStr.length - 1) + ']';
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

  const sendRequestOther = () => {
   let roomStr = '[';
  

    roomList.forEach(item => {
      // 将 extraContent 转换为 JSON 字符串
      item.extraContent["onOff"] = 1
       if(isMiniVWV){  
        item.extraContent.deviceType = 'minivwv-idcb';
      }
      let configInfoStr = JSON.stringify(item.extraContent);
    
      // 使用正则表达式保留 hrv_state 值的双引号，同时去除其他字段的双引号
      configInfoStr = configInfoStr.replace(/"/g, '').replace(/hrv_state:(\d+)/g, 'hrv_state:"$1"').replace(/(deviceType:)([^,}]+)/, '$1"$2"');
    
      // 拼接 roomStr
      roomStr += `{roomId:${item.id},configInfo:${configInfoStr}},`;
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
      item.extraContent["onOff"] = 1
       if(isMiniVWV){  
        item.extraContent.deviceType = 'minivwv-idcb';
      }
      let configInfoStr = JSON.stringify(item.extraContent);
    
      // 使用正则表达式保留 hrv_state 值的双引号，同时去除其他字段的双引号
      configInfoStr = configInfoStr.replace(/"/g, '').replace(/hrv_state:(\d+)/g, 'hrv_state:"$1"').replace(/(deviceType:)([^,}]+)/, '$1"$2"');
    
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

  const DeleteScenesList = value => {
    const list = roomList.filter(item => item.id !== value.id);
    setRoomList(list);
  };

  const getTipTrigger = triggerProps => {
    return (
      <Pressable {...triggerProps}>
        <Info />
      </Pressable>
    );
  };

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

  const getAddHome=()=>{
    if(ScenesDetails.sceneName === '地暖节能'){
      return '添加地暖模块'
    }else if(ScenesDetails.sceneName === '智能净化'){
      return '添加新风设备'
    }
    else{
      return '选择房间'
    }
  }

  const getIconHome=()=>{
    if(ScenesDetails.sceneName === '地暖节能'){
      return <IconFloor />
    }else if(ScenesDetails.sceneName === '智能净化'){
      return <IconXinWind />
    }
    else{
      return <IconHomeService />
    }
  }

  const getText =(item)=>{
    if(item?.isTianfuDishui ){
      return <HStack space={2} alignItems="center">
      <Text
        style={
          item.time &&
          // item?.mode !== 'Dry' &&
          item?.mode !== 'Wind'
            ? style.wenduStyle
            : {display: 'none'}
        }>{`${
        userPreferences?.temperatureUnit === 'f'
          ? convertTemperature(
              item.time,
              'f',
              userPreferences?.temperatureUnitScale,
            )
          : item.time
      }°${
        userPreferences?.temperatureUnit === 'f'
          ? 'F'
          : 'C'
      }`}</Text>
      
     
      <PaddingCancel />
    </HStack>
      
    }
    else if(ScenesDetails.sceneName === '地暖节能'){
  
      return  <HStack space={2} alignItems="center">
      <Text
        style={
        {fontSize:16,color:'#ccc'}
        }>{`温度降低`}</Text>
      <Divider
        style={item.time ? {} : {display: 'none'}}
        bg="#E3E8EF"
        h={4}
        orientation="vertical"
      />
      <Text
        style={style.wenduStyle}> {`${
          userPreferences?.temperatureUnit === 'f'
            ? convertTemperature(
              getAbsoluteValue(item.time?.step),
                'f',
                userPreferences?.temperatureUnitScale,
              )
            : getAbsoluteValue(item.time?.step)
        }°${
          userPreferences?.temperatureUnit === 'f'
            ? 'F'
            : 'C'
        }`}</Text>
    
      {/* <ButtonBing color={'rgba(229, 31, 28, 1)'} /> */}
      <PaddingCancel />
    </HStack>
    }else if(ScenesDetails.sceneName === '智能净化'){
      return  <PaddingCancel />
    }else if(ScenesDetails.sceneName === '安心睡眠'){
      return  <HStack space={2} alignItems="center">
      <Text
        style={
        {fontSize:16,color:'#ccc'}
        }>{`温度调整`}</Text>
      <Divider
        style={item.time ? {} : {display: 'none'}}
        bg="#E3E8EF"
        h={4}
        orientation="vertical"
      />
      <Text
        style={
          item.time &&
          // item?.mode !== 'Dry' &&
          item?.mode !== 'Wind'
            ? style.wenduStyle
            : {display: 'none'}
        }> {`${
          userPreferences?.temperatureUnit === 'f'
            ? convertTemperature(
                item.time?.step,
                'f',
                userPreferences?.temperatureUnitScale,
              )
            : item.time?.step
        }°${
          userPreferences?.temperatureUnit === 'f'
            ? 'F'
            : 'C'
        }`}</Text>
    
      {/* <ButtonBing color={'rgba(229, 31, 28, 1)'} /> */}
      <PaddingCancel />
    </HStack>
    }else if(ScenesDetails.sceneName === '舒适除湿' || item?.mode === 'RH'){
      return  <HStack space={2} alignItems="center">
      <Text style={{fontSize:16,color:'#000'}}>{`${((item?.extraContent?.RH ?? 1) * 5) + 30}%`}</Text>
      <PaddingCancel />
    </HStack>
    }
    else{
      return  <HStack space={2} alignItems="center">
      <Text
        style={
          item.time &&
          // item?.mode !== 'Dry' &&
          item?.mode !== 'Wind'
            ? style.wenduStyle
            : {display: 'none'}
        }>{`${
        userPreferences?.temperatureUnit === 'f'
          ? convertTemperature(
              item.time,
              'f',
              userPreferences?.temperatureUnitScale,
            )
          : item.time
      }°${
        userPreferences?.temperatureUnit === 'f'
          ? 'F'
          : 'C'
      }`}</Text>
      <Divider
        style={item.time ? {} : {display: 'none'}}
        bg="#E3E8EF"
        h={4}
        orientation="vertical"
      />
      { item?.isFloorHeat ? null: ModeIcon[item?.mode || 'Auto']}
      {/* <ButtonBing color={'rgba(229, 31, 28, 1)'} /> */}
      <PaddingCancel />
    </HStack>
    }
  }

  const restScenes = ()=>{
    const temp = {
      "安心睡眠":"peace-sleep",
      "地暖节能":"floor-heat",
      "回家模式":"back-home",
      "宠物模式":"pet",
      "离家模式":"leave-home",
      "智能净化":"smart-purify",
      "舒适除湿":"auto-dehumidify",
      "一键启动":"start-all",
    
    }
   
    if(!ScenesDetails?.sceneId){
      setSceneName('');
      setStartTime(['19', '00']);
      setEndTime(['8', '10']);
      setTimeType(0);
      setFinallyType(0);
   
      setHomeTitle([
        {id: '1', bg: 'primary.300', title: '周一', check: false},
        {id: '2', bg: 'primary.500', title: '周二', check: false},
        {id: '3', bg: 'primary.700', title: '周三', check: false},
        {id: '4', bg: 'primary.300', title: '周四', check: false},
        {id: '5', bg: 'primary.500', title: '周五', check: false},
        {id: '6', bg: 'primary.300', title: '周六', check: false},
        {id: '7', bg: 'primary.500', title: '周日', check: false},
      ]);
      setRoomList([]);
      return;
    }
    appSceneReset(ScenesDetails?.sceneId).then(res=>{
      
      if(res?.extensions?.success){
        const {appSceneReset} = res?.data;
        setSceneName(appSceneReset?.sceneName);
        setStartTime(appSceneReset?.startTime?.split(':'));
        setEndTime(appSceneReset?.endTime?.split(':'));
        setTimeType(parseInt(appSceneReset?.timeType, 10));
        setFinallyType(appSceneReset?.endOper);
        let lsit = 
        [
          {id: '1', bg: 'primary.300', title: '周一', check: false},
          {id: '2', bg: 'primary.500', title: '周二', check: false},
          {id: '3', bg: 'primary.700', title: '周三', check: false},
          {id: '4', bg: 'primary.300', title: '周四', check: false},
          {id: '5', bg: 'primary.500', title: '周五', check: false},
          {id: '6', bg: 'primary.300', title: '周六', check: false},
          {id: '7', bg: 'primary.500', title: '周日', check: false},
        ]
        lsit.forEach(item => {
          appSceneReset?.weekDay?.split(',').forEach(week => {
            if (item.id === week) {
              item.check = true;
            }
          });
        });
        setHomeTitle([...lsit]);
        setRoomList(generateResetRoomList(res?.data?.appSceneReset));
      }else{
        setSceneName('');
        setStartTime(['19', '00']);
        setEndTime(['8', '10']);
        setTimeType(0);
        setFinallyType(0);
     
        setHomeTitle([
          {id: '1', bg: 'primary.300', title: '周一', check: false},
          {id: '2', bg: 'primary.500', title: '周二', check: false},
          {id: '3', bg: 'primary.700', title: '周三', check: false},
          {id: '4', bg: 'primary.300', title: '周四', check: false},
          {id: '5', bg: 'primary.500', title: '周五', check: false},
          {id: '6', bg: 'primary.300', title: '周六', check: false},
          {id: '7', bg: 'primary.500', title: '周日', check: false},
        ]);
        setRoomList([]);
      }
     
    })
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
                dispatch({
                  type: 'Upgrade/updateState',
                  payload: {HomeVisible: 'ScensAdd'},
                });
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
                    {AddOrEdit === 'edit'
                      ? ScenesDetails.sceneName
                      : '自定义场景'}
                  </Text>
                  
                </Center>
                {/* <Box flex={1} /> */}
                {
                    (
                    <Center flex={1} alignItems="flex-end" mr={4}>
                       <Pressable
                    onPress={()=>restScenes()}>
                       <Text style={style.titleStyle}>
                     {"重置"}
                    </Text>
                  </Pressable>
                 
                  </Center>
                   )
                }
               
               
              </HStack>
              <ScrollView w="100%">
                <VStack
                  w="100%"
                  justifyContent="space-between"
                  paddingLeft="20px"
                  paddingRight="20px">
                  {defaultMode?.includes(ScenesDetails?.sceneName) ? null : (
                    <Center h="20" bg={'#FFFFFF'} rounded="16" shadow={1}>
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
                  )}
                  {ScenesDetails.sceneName !== '一键启动' &&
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
                  }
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
                      <Text style={style.titleSolidStyle}>{    ['智能净化','地暖节能'].includes(ScenesDetails.sceneName) ?"执行设备":"执行"}</Text>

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
                              if(item?.isTianfuDishui){
                                setModeOpenOut(true);
                              }
                              else if(['地暖节能'].includes(ScenesDetails.sceneName)){
                                setModeOpenFloor(true)
                              }else if(['安心睡眠'].includes(ScenesDetails.sceneName)){
                                setModeOpenSleep(true)
                              }else if(['舒适除湿'].includes(ScenesDetails.sceneName)){
                                setModeOpenHen(true)
                              }
                              else{
                                setModeOpen(true);
                              }
                           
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
                            <Text style={style.SelectStyle}>{getAddHome()}</Text>
                          </HStack>
                        </Pressable>
                      </Center>
                    </VStack>
                  </Center>
                  {
                    timeType !== 1 && ScenesDetails.sceneName !== '一键启动' && (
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
                    )
                  }
                  { ScenesDetails.sceneName === '安心睡眠' && 
                    <Center mt={5}>
                    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                      <Box style={style.SettingItemContainer}>
                        <HStack flexDirection={'row'} alignItems={'center'}>
                          <NightSleepIcon/>
                          <Text style={style.SettingItemText}>{"室外机降噪模式"}</Text>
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
                  }
                 
                  {ScenesDetails.sceneName !== '一键启动' && (
                    <Center
                      mt={4}
                      h="140px"
                      bg={'#F8FAFC'}
                      rounded="24"
                      shadow={1}>
                      <VStack
                        space={1}
                        alignItems="flex-start"
                        w="100%"
                        ml={10}>
                        <HStack justifyContent={'center'}>
                          <Text style={style.titleSolidStyle}>重复</Text>
                          <Center ml={2}>
                            <Popover
                              placement="top"
                              trigger={triggerProps =>
                                getTipTrigger(triggerProps)
                              }>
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
                                  _text={{color: '#fff',fontSize:12}}>
                                  将以您选中的时间重复运行
                                </Popover.Body>
                              </Popover.Content>
                            </Popover>
                          </Center>
                        </HStack>
                        <FlatList
                          data={HomeTitle}
                          renderItem={renderItem}
                          keyExtractor={item => item.id}
                          numColumns={4}
                          w={'100%'}
                        />
                      </VStack>
                    </Center>
                  )}
                  <Center w="100%" mt={4} mb={4}>
                    {defaultMode.includes(ScenesDetails.sceneName) ? (
                      <Button
                        bg={'rgba(229, 31, 28, 1)'}
                        _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                        style={{width: '100%', height: 50}}
                        rounded={'full'}
                        isLoading={SubmitLoading}
                        onPress={() => submitOk()}>
                        <Center>
                          <Text style={style.ModalSaveText}>开始运行</Text>
                        </Center>
                      </Button>
                    ) : (
                      <HStack space={4} justifyContent="center">
                        <Button
                          style={{width: 166, height: 50}}
                          bg={'rgba(227, 232, 239, 1)'}
                          _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                          rounded={'full'}
                          ml={2}
                          onPress={() => deleteSences()}>
                          <Center>
                            <Text style={style.ModalCancelText}>删除</Text>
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
                            <Text style={style.ModalSaveText}>保存并启用</Text>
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
      {modeOpen && (
        <ModeActionSheet
          modelInfoStr={roomList[editRoomIndex]?.modelInfoStr}
          moreMessage={roomList[editRoomIndex]}
          roomTemp={getRoomTemp(roomList[editRoomIndex]?.iduStatus)}
          open={modeOpen}
          title={roomList[editRoomIndex]?.title}
          config={roomList[editRoomIndex]?.extraContent}
          name={ScenesDetails.sceneName}
          fanTemp={getFanTemp(roomList[editRoomIndex])}
          isMiniVWV={isMiniVWV}
          onComplete={data => {
            
            if (editRoomIndex >= 0) {
              const list = [...roomList];
              const mode = data.originMode;
              delete data?.originMode;
              list[editRoomIndex].mode = mode;
              if (![ 'Wind'].includes(mode)) {
                list[editRoomIndex].time = data.temperature;
              }
              list[editRoomIndex].extraContent = data;

              setRoomList(list);
              setEditRoomIndex(-1);
            }
          }}
          onClose={() => {
            setModeOpen(false);
          }}
        />
      )}
       {modeOpenFloor && (
        <ModeActionSheetFloor
          modelInfoStr={roomList[editRoomIndex]?.modelInfoStr}
          moreMessage={roomList[editRoomIndex]}
          roomTemp={getRoomTemp(roomList[editRoomIndex]?.iduStatus)}
          open={modeOpenFloor}
          title={roomList[editRoomIndex]?.title}
          config={roomList[editRoomIndex]?.configInfo}
          onComplete={data => {
         
            if (editRoomIndex >= 0) {
             
              const list = [...roomList];
              list[editRoomIndex].time = data;
              list[editRoomIndex].time = data.temperature;
              list[editRoomIndex].configInfo = data;
  
              setRoomList(list);
              setEditRoomIndex(-1);
            }
          }}
          onClose={() => {
            setModeOpenFloor(false);
          }}
        />
      )}
        {modeOpenSleep && (
      <ModeActionSheetSleep
        modelInfoStr={roomList[editRoomIndex]?.modelInfoStr}
        moreMessage={roomList[editRoomIndex]}
        roomTemp={getRoomTemp(roomList[editRoomIndex]?.iduStatus)}
        open={modeOpenSleep}
        title={roomList[editRoomIndex]?.title}
        config={roomList[editRoomIndex]?.configInfo}
        onComplete={data => {
          
          if (editRoomIndex >= 0) {
            const list = [...roomList];
            list[editRoomIndex].time = data;
            list[editRoomIndex].time = data.temperature;
            
            list[editRoomIndex].configInfo = data;

            setRoomList(list);
            setEditRoomIndex(-1);
          }
        }}
        onClose={() => {
          setModeOpenSleep(false);
        }}
      />
    )}
     {modeOpenHen && (
      <ModeActionSheetHen
        modelInfoStr={roomList[editRoomIndex]?.modelInfoStr}
        moreMessage={roomList[editRoomIndex]}
        roomTemp={getRoomTemp(roomList[editRoomIndex]?.iduStatus)}
        open={modeOpenHen}
        title={roomList[editRoomIndex]?.title}
        config={roomList[editRoomIndex]?.extraContent}
        onComplete={data => {
      
          if (editRoomIndex >= 0) {
            const list = [...roomList];
         
            list[editRoomIndex].extraContent = data;
            
            list[editRoomIndex].extraContent.RH = data?.RH;

            setRoomList(list);
            setEditRoomIndex(-1);
          }
        }}
        onClose={() => {
          setModeOpenHen(false);
        }}
      />
    )}
        {modeOpenOut && (
        <ModeActionSheetOut
          modelInfoStr={roomList[editRoomIndex]?.modelInfoStr}
          roomTemp={getRoomTempTian(roomList[editRoomIndex]?.iduStatus)}
          open={modeOpenOut}
          title={roomList[editRoomIndex]?.title}
          config={roomList[editRoomIndex]?.extraContent}
          moreMessage={roomList[editRoomIndex]}
          onComplete={data => {
           
            if (editRoomIndex >= 0) {
              const list = [...roomList];
              const mode = data.originMode;
              delete data?.originMode;
              list[editRoomIndex].mode = mode;
              if (![ 'Wind'].includes(mode)) {
                list[editRoomIndex].time = data.O_Ts;
              }
              list[editRoomIndex].extraContent = data;
              setRoomList(list);
              setEditRoomIndex(-1);
            }
          }}
          onClose={() => {
            setModeOpenOut(false);
          }}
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
                      if(selectRoom?.isTianfuDishui){
                        setModeOpenOut(true);
                      }
                      else if(['地暖节能'].includes(ScenesDetails.sceneName)){
                        setModeOpenFloor(true)
                      }else if(['安心睡眠'].includes(ScenesDetails.sceneName)){
                        setModeOpenSleep(true)
                      }else if(['舒适除湿'].includes(ScenesDetails.sceneName)){
                        setModeOpenHen(true)
                      }
                      else{
                        setModeOpen(true);
                      }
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

export default ScenesAdd;
