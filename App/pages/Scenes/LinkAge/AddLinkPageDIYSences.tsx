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
import Text from '../../../utils/Text';
import {PickerView} from '@ant-design/react-native';
import {SwipeAction} from '@ant-design/react-native';
import {useDispatch, useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import Notification from '../../HomeScreen/icon/Notification.svg';
import IconHomeService from '../../../static/svg/IconHomeService.svg';
import Icon04 from '../Icon/home-04.svg';
import PaddingCancel from '../../../static/svg/PaddingCancel.svg';
import HouseSelector from '../../components/HouseSelector';
import HomeIconAdd from '../../../static/svg/HomeAddIcon.svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {BlurView} from '@react-native-community/blur';
import ModeActionSheet from '.././ModeActionSheet';
import {useNavigation} from '@react-navigation/native';
import {
  appSceneAdd,
  appSceneAddV2,
  appSceneDelete,
  appSceneEdit,
  appSceneEditTian,
  appSceneEditV2,
} from '../../../services/test/appScenes';
import ErrorModal from '../../Login/ErrorModal';
import NoticationModal from '.././NoticationModal';
import {convertTemperature, modeType} from '../../../utils/util';
import ChongTuModal from '.././ChongTuModal';
import {ModeIcon} from '../../HomeScreen/Timer/TimerAdd';
import AsyncStorage from '@react-native-async-storage/async-storage';
import IconFloor from '.././Icon/IconFloor.svg';
import IconXinWind from '.././Icon/IconXinWind.svg';
import ModeActionSheetFloor from '.././ModeActionSheetFloor';
import ModeActionSheetSleep from '.././ModeActionSheetSleep';
import ModeActionSheetHen from '.././ModeActionSheetHen';
import ModeActionSheetOut from '.././ModeActionSheetOut';
import Cursor from '../Icon/cursor-click-02.svg';
import HomeIcon1 from '../Icon/Icon1.svg';
import HomeIcon3 from '../Icon/Icon3.svg';
import HomeIcon4 from '../Icon/Icon4.svg';
import HomeIcon5 from '../Icon/Icon5.svg';
import HomeIcon6 from '../Icon/Icon6.svg';
import HomeIcon7 from '../Icon/Icon7.svg';
import HomeIcon2 from '../Icon/Icon.svg';
const getBottom = () => {
  return Platform.OS === 'ios' ? 120 : 70;
};
const getPadding = () => {
  return Platform.OS === 'ios' ? 180 : 118;
};
export const ModeIconS = {
  temperature: <HomeIcon1  />,
  humidity: <HomeIcon4 />,
  weather: <HomeIcon5  />,
  pm25: <HomeIcon6  />,
  aqi: <HomeIcon7  />,

};
export const TitleName = {
  temperature: '温度',
  weather: '天气',
  humidity: '湿度',
  aqi: '空气质量',
  pm25: 'PM2.5',
  Aux_onoff__idcb:'开关',
  T_set:"温度设置",
  I_mode:"工作模式",
  I_fan:"风速",
  co2:'二氧化碳',
  hcho:'甲醛',
  tvoc:'TVOC',
  hum:'湿度值',
  error:'内机故障'
};
const getNoticeDot = noticeNum => {
  return noticeNum > 0 ? <Box style={style.NotificationDot} /> : null;
};

const AddLinkPageDIYSences: React.FC = () => {
  const navigation = useNavigation();

  const dispatch = useDispatch();
  const {currentHouseId, userPreferences} = useSelector(state => state.Mine);
  const {homeScreenList} = useSelector(state => state.Control);
  const {ScenesDetails, AddOrEdit, ScenesDIY, ScenesMore, DiyTimeInfo,WeatherInfo,  SelectConfigStr,ifRoomMore,sceneNameMore,visibleTime} = useSelector(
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
        delete extraContent?.deviceSn;
        delete extraContent?.gatewaySn;
        const roomName = homeScreenList.find(
          idu => item?.roomId === idu?.roomId,
        )?.roomName;
        return {
          roomId: item?.roomId,
          key:item?.state_key,
          ...extraContent,
        
          roomName:item?.roomName,
        };
      }) || []
    );
  };

  const generateRoomListIf =()=>{
     return (
      ScenesMore?.conditionList?.map(item => {
  
        const extraContent = {...item};
        const room_name = homeScreenList.find(
          idu => item?.room_id === idu?.roomId,
        )?.roomName;
        if(extraContent?.state_key === 'error' || !Object.keys(TitleName).includes(extraContent?.state_key)  ){
          extraContent.state_value = extraContent.state_key;
          extraContent.select_value = JSON.parse(extraContent?.extra_info);
          extraContent.num_key = extraContent.state_key;
          extraContent.key = 'error';
          extraContent.state_key = 'error';
         
        }
      
        
        return {
          room_id: item?.room_id ?? '',
           key:extraContent?.state_key ?? '',
          
         
          select_value:item?.state_value,
          ...extraContent,
          room_name:room_name ?? '',
        };
      }) || []
    );
  }

 

  const handleEditScene = () => {
    console.log('ScenesDetails',ScenesDetails);
    
    updateHomeTitle();
    setSceneName(ScenesDetails?.sceneName);
    setStartTime(ScenesDetails?.startTime?.split(':'));
    setEndTime(ScenesDetails?.endTime?.split(':'));
    setTimeType(parseInt(ScenesDetails?.timeType, 10));
    setFinallyType(ScenesMore?.endOper)
    setRoomList(generateRoomList());
    setIfRoomList(prev => {
      // 先生成原始列表
      const list = generateRoomListIf();
 
      if (list.length >= 0) {
      // 把 DiyTimeInfo 插到第一个位置
      return [DiyTimeInfo, ...list];
      }

      return list;
    });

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

  // 时间选择
  const [openTimeType, setOpenTimeType] = useState(false);

  // 时间选择
  const [timeType, setTimeType] = useState(0);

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
  const [sceneName, setSceneName] = useState(sceneNameMore?sceneNameMore:'场景1');

  //房间列表
  const [roomList, setRoomList] = useState([]);

  //条件列表
  const [ifRoomList, setIfRoomList] = useState([]);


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


  // 结束类型选择
  const [FinallyType, setFinallyType] = useState(0);

  useEffect(()=>{
    if(AddOrEdit === 'add') {
      console.log('ifRoomMore',ifRoomMore);
      
      let result = ifRoomMore?.length>0?ifRoomMore:ifRoomList
      result[0] = DiyTimeInfo;
      setIfRoomList(result);
    }else if(AddOrEdit === 'edit' && visibleTime){
      console.log('DiyTimeInfo',DiyTimeInfo);
      
      let result = ifRoomMore?.length>0?ifRoomMore:ifRoomList
      result[0] = DiyTimeInfo;
      setIfRoomList(result);
    }
   
  },[DiyTimeInfo,visibleTime])  


useEffect(() => {
  if (WeatherInfo && Object.keys(WeatherInfo).length === 0) return;
  console.log('WeatherInfo',WeatherInfo);
  
  setIfRoomList(prevList => {
    const firstItem = prevList[0];
    const restList = prevList.slice(1);

    const index = restList.findIndex(item => item?.key === WeatherInfo?.key);

    if (index !== -1) {
      const newRestList = [...restList];
      newRestList[index] = WeatherInfo;
      return [firstItem, ...newRestList];
    } else {
      return [firstItem, ...restList, WeatherInfo];
    }
  });
}, [WeatherInfo]);


useEffect(() => {

  if (!SelectConfigStr || Object.keys(SelectConfigStr).length === 0) {
    return;
  }

  setRoomList(prevList => {
    const index = prevList.findIndex(item => item?.roomId === SelectConfigStr?.roomId);
    if (index !== -1) {
      const newList = [...prevList];
      newList[index] = SelectConfigStr;
      return newList;
    } else {
      return [...prevList, SelectConfigStr];
    }
  });
}, [SelectConfigStr]);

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
          isTianfuDishui:item?.isTianfuDishui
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
            isTianfuDishui:item?.isTianfuDishui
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



  
  const changeHome = (value: any) => {
    HomeTitle.map(item => {
      if (item.id === value.id) {
        item.check = !item.check;
      }
    });
    setHomeTitle([...HomeTitle]);
  };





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
      } else if (roomList?.length === 0) {
        setErrorVisible(true);
        setErrorMessage('请添加房间信息');
        setSubmitLoading(false);
        return;
      } 
       
   
    let roomStr = '[';

    
    roomList.forEach(item => {
      const tempItem = { ...item };
      delete tempItem.roomName;
     
      tempItem.deviceType = 'minivwv-idcb';
      delete tempItem.extra_info; // 移除 extra_info 属性  
      let configInfoStr = JSON.stringify(tempItem);

      // 去掉所有字段名的引号，同时保留 deviceType 的值引号
      configInfoStr = configInfoStr
        // 去掉所有 key 前后的双引号（"key": → key:）
        .replace(/"([^"]+)":/g, '$1:')
        // 去掉所有值的双引号（"value" → value）
        .replace(/:"([^"]*)"/g, ':$1')
        // 把 deviceType 的值再加上引号
        .replace(/(deviceType:)([^,}]+)/, '$1"$2"');

      roomStr += `{roomId:${tempItem.roomId},configInfo:${configInfoStr}},`;
    });


    roomStr = roomStr.substring(0, roomStr.length - 1) + ']';

    let deviceStr = '[';
    delete ifRoomList[0];

 ifRoomList.forEach(item => {
    // 解构时排除掉不需要的字段
    const { num_key, key, select_value, room_name, danWei, ...rest } = item;
     delete rest.extra_info; // 移除 extra_info 属性
    // 特殊处理 key === 'error'
    if (item.state_key === 'error') {
        rest.state_key = item.num_key;
        rest.extra_info = item.select_value;
        rest.state_value = item.num_key === 'error' ? 0 : 1;
        
      }
   
    // 过滤掉值为 null 的属性
    Object.keys(rest).forEach(k => {
        if (rest[k] === null) {
            delete rest[k];
        }
    });
    
    const props = Object.entries(rest)
        .map(([k, v]) => {
            if (k === 'room_id') {
                return `${k}:${v}`;
            }
            return `${k}:"${v}"`;
        })
        .join(',');
        
    deviceStr += `{${props}},`;
});



    deviceStr = deviceStr.slice(0, -1) + ']';

    
    const params = {
      scene_id: ScenesDetails.sceneId,
      houseId: currentHouseId,
      sceneName: sceneName,
      timeType: DiyTimeInfo?.timeType,
      endOper:DiyTimeInfo?.endOper,
      startTime: DiyTimeInfo?.timeType == 1 || DiyTimeInfo?.timeType == 0 ? DiyTimeInfo?.startTime : '',
      endTime: DiyTimeInfo?.timeType == 2 || DiyTimeInfo?.timeType == 0 ? DiyTimeInfo?.endTime: '',
      weekDay: DiyTimeInfo?.DiyRepeatNum == 0? '': DiyTimeInfo?.DiyRepeatNum?.join(','),
    };
    
    
    appSceneEditV2(params, roomList.length > 0 ? roomStr : '', true,ifRoomList.length >0 ? deviceStr : '')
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
    let roomStr = '[';

   roomList.forEach(item => {
      const tempItem = { ...item };
      delete tempItem.roomName;
     
      tempItem.deviceType = 'minivwv-idcb';

      let configInfoStr = JSON.stringify(tempItem);

      // 去掉所有字段名的引号，同时保留 deviceType 的值引号
      configInfoStr = configInfoStr
        // 去掉所有 key 前后的双引号（"key": → key:）
        .replace(/"([^"]+)":/g, '$1:')
        // 去掉所有值的双引号（"value" → value）
        .replace(/:"([^"]*)"/g, ':$1')
        // 把 deviceType 的值再加上引号
        .replace(/(deviceType:)([^,}]+)/, '$1"$2"');

      roomStr += `{roomId:${tempItem.roomId},configInfo:${configInfoStr}},`;
    });


    roomStr = roomStr.substring(0, roomStr.length - 1) + ']';

    let deviceStr = '[';
    delete ifRoomList[0];

   ifRoomList.forEach(item => {
      // 解构时排除掉不需要的字段
      const { num_key, key, select_value, room_name, danWei, ...rest } = item;

      // 特殊处理 key === 'error'
      if (item.state_key === 'error') {
        rest.state_key = item.num_key;
        rest.extra_info = item.select_value;
        rest.state_value = item.num_key === 'error' ? 0 : 1;
        
      }

      const props = Object.entries(rest)
        .map(([k, v]) => {
          if (k === 'room_id') {
            return `${k}:${v}`;
          }
          return `${k}:"${v}"`;
        })
        .join(',');

      deviceStr += `{${props}},`;
    });


    deviceStr = deviceStr.slice(0, -1) + ']';

    const params = {
      houseId: currentHouseId,
      sceneName: sceneName,
      timeType: DiyTimeInfo?.timeType,
      endOper:DiyTimeInfo?.endOper,
      startTime: DiyTimeInfo?.timeType === 1 || DiyTimeInfo?.timeType === 0 ? DiyTimeInfo?.startTime : '',
      endTime: DiyTimeInfo?.timeType === 2 || DiyTimeInfo?.timeType === 0 ? DiyTimeInfo?.endTime: '',
      weekDay: DiyTimeInfo?.DiyRepeatNum === 0? '': DiyTimeInfo?.DiyRepeatNum?.join(','),
    };
    // console.log(roomStr);
    // console.log(deviceStr);
    // console.log(params);
    

    appSceneAddV2(params, roomList.length > 0 ? roomStr : '', true,ifRoomList.length >0 ? deviceStr : '')
      .then(res => {
        
        if (res.extensions.success) {
       
          dispatch({type: 'Scenes/appSceneListAll', payload: {currentHouseId}});
          navigation.navigate('Account'); // 跳转到场景列表
          dispatch({
            type:'Scenes/updateState',
            payload:{

                OneKeyExecFlag:false,
                SelectConfigStr:{},
                SelectExecDevice:{},
                DiyRepeatNum:0,
                DiyTimeInfo:{},
                WeatherInfo:{},
                MetOrDevFlag:'',
               
                DiySelectDeviceId:{},
                AddOrEdit:'', 
                DiySelectConfigStr:{},
                ifRoomMore:[],
                sceneNameMore:'',
            }
          })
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

  const DeleteScenesList = value => {
    const list = roomList.filter(item => item.roomId !== value.roomId);
    setRoomList(list);
  };

 const DeleteIfRoomList = value => {
    const list = ifRoomList.filter(item => item.key !== value.key);
    setIfRoomList(list);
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

  const getAddHome=(type)=>{
      return type === 1?'添加联动条件': '添加任务'
    
  }



   const getMore =(item)=>{
    let str = ''
    str = str + `开关:${item?.['Aux_onoff__idcb']?'打开':'关闭'}` 
    return str
  }
 const getTime = (item) => {
  if (!Array.isArray(item?.DiyRepeatNum) || item.DiyRepeatNum.length === 0) {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const date = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${date}`;
  } else {
   const weekMap = {
    1: '周一',
    2: '周二',
    3: '周三',
    4: '周四',
    5: '周五',
    6: '周六',
    7: '周日',
  };

  if (item.DiyRepeatNum.includes(0)) {
    return '仅限一次';
  }

  // 过滤掉非法数字并映射为中文
  const names = item.DiyRepeatNum
    ?.filter(day => weekMap[day]) // 只保留合法的数字
    ?.map(day => weekMap[day]);

  return names.join(' ');
  }
};



  const getIfRoom =(index,item)=>{
 
    if(index === 0){
      return(
            <HStack space={2} alignItems="center">
                                  
                <Icon04 />
                <VStack>
                  <Text style={style.homeNameStyle}>
                    {DiyTimeInfo?.timeType == 0 ? `定时：${DiyTimeInfo?.startTime} - ${DiyTimeInfo?.endTime}` : DiyTimeInfo?.timeType == 1 ? `定时：${DiyTimeInfo?.startTime}` : `定时:${DiyTimeInfo?.endTime}`}
                  </Text>
                  <Text style={style.homeNameStyleSmall}>
                  {getTime(item)}
                </Text>
                </VStack>
                
              </HStack>
      ) 
    }else{
      return (
          <HStack space={2} alignItems="center">
                  
                   
                    {
                      ModeIconS[item?.key] || <HomeIcon2/>
                    }
                    <VStack >
                      <Text style={style.homeNameStyle}>
                        {getTitle(item)}
                      </Text>
                      <Text style={style.homeNameStyleSmall}>
                      
                      {getContent(item)}
                    </Text>
                    </VStack>
                    
                  </HStack>
      )
    }
  }
  const getEQ =(item)=>{
    return item === 'eq' ? '等于' : item === 'gt' ? '大于' : item === 'lt' ? '小于' : ''
  }
  const getTitle = (item)=>{
    if(item?.condition_type === 'weather'){
      if(item.key === 'temperature'){
        return `${TitleName[item.key]}：${getEQ(item.compare_type)}${item.state_value}°C`
      }else{
        return `${TitleName[item.key]}：${item.state_value}`
      }
    }else{
     
      return `${item?.room_name}`
    
    }
    
  }
  const getContentMore = (item)=>{
    if(item?.state_key === 'Aux_onoff__idcb'){
      return item?.state_value == 1 ? '开' : '关'
    }else if(item?.state_key === 'I_mode'){
     
      let str = ['制冷','制热','送风','除湿','地暖','制热+地暖']
      return str[item?.state_value]
    }else if(item?.state_key === 'I_fan'){
      let str = ['自动','高','中','低']
      
      return item?.state_value >= 30 ? item?.state_value : str[item?.state_value]
    }else if(item?.state_key === 'error'){
      return item?.state_value == 0 ? '正常':item?.select_value
    }
    else{
      return item?.select_value
    }
  }
  const getContent = (item)=>{
    if(item?.condition_type === 'weather'){
      return item.province + ',' + item.city
    }else{
      return `${TitleName[item?.state_key] }：${['T_set','hum','co2','tvoc','hcho'].includes(item.state_key)? getEQ(item.compare_type):''}${getContentMore(item)}${item?.danWei ?? ''}`
    }
  }

  const openIfRoom = (item,index)=>{
    console.log(item,index)
    if(index === 0){
      dispatch({
        type: 'Scenes/updateState',
        payload: {
          ifRoomMore:ifRoomList,
          sceneNameMore:sceneName,
          visibleTime:false
        },
      })
      navigation.navigate('AddLinkPageDIY')
    }else{
     
      let DiySelectDeviceId;
      homeScreenList.forEach((item2)=>{
        if(item2?.roomId === item?.room_id){
          DiySelectDeviceId=item2
        }
      })
      if(item?.condition_type === 'state'){
        item.key = item.state_key + item.room_id
      }
      dispatch({
          type:'Scenes/updateState',
          payload:{
            DiySelectConfigStr:item,
            MetOrDevFlag:item?.condition_type,
            SelectItemType:item?.state_key,
            DiySelectDeviceId
          }
        })
        navigation.navigate('SelectTypePage')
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
                     {AddOrEdit === 'add'?'创建场景':'编辑场景'}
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
                  
                    <Center h="24" bg={'#F8FAFC'} rounded="16" shadow={1}>
                      <VStack
                        space={1}
                        alignItems="flex-start"
                        w="100%"
                        ml={10}>
                        <Text style={style.titleSolidStyle}>场景名称</Text>
                        <Input
                            mt={1}
                            mb={2}
                            placeholder="自定义场景"
                            h={'44px'}
                            w={'90%'}
                            type={'text'}
                            variant="rounded"
                            rounded={14}
                            backgroundColor="#fff"
                            value={sceneName}
                            
                            onChangeText={value => ChangeScenesName(value)}
                            _focus={{
                                borderColor: '#002EFF', // 输入时边框颜色
                            }}
                            _input={{
                                fontSize: 16,
                                fontFamily: 'PingFang SC',
                                color: '#000',
                                paddingLeft: 4,
                            }}
                            />
                      
                      </VStack>
                    </Center>
                    <Center h="auto" bg={'#F8FAFC'} rounded="16" shadow={1} mt={4}>
                      <VStack
                        space={1}
                        alignItems="flex-start"
                        w="100%"
                        ml={10}
                        mt={4}>
                        <Text style={style.titleSolidStyle}>如果</Text>
                        <HStack >
                            <Text style={style.titleSolidStylep}>当满足所有条件时</Text>
                        </HStack>
                         {ifRoomList.map((item, index) => (
                          <SwipeAction
                            key={'swipeAction' + item?.key}
                            right={index === 0?[]:[
                              {
                                text: '删除',
                                onPress: () => DeleteIfRoomList(item),
                                backgroundColor: 'red',
                                color: 'white',
                                style: {
                                  fontSize: 16, // 修改字体大小
                                  fontFamily: 'PingFang SC',
                                  color: '#313131',
                                  fontWeight: '500',
                                  lineHeight:30,
                                  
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
                                openIfRoom(item,index)
                              }}
                              w={'100%'}>
                              <Center
                                w={'90%'}
                                borderBottomColor={'rgba(227, 232, 239, 1)'}
                                borderStyle={'solid'}
                                borderBottomWidth={1}>
                                <HStack space={0} alignItems="center" w="100%">
                                  {
                                    getIfRoom(index,item)
                                  }
                                 
                                  <Spacer />
                              
                                <PaddingCancel />
                                </HStack>
                                <Divider mt={2} w={'100%'} bg="#E3E8EF" />
                              </Center>
                            </Pressable>
                          </SwipeAction>
                        ))}
                       <Center w="90%" mt={4} mb={4}>
                        <Pressable
                          onPress={() => {
                            dispatch({
                              type:'Scenes/updateState',
                              payload:{
                                DiySelectConfigStr:{},
                                DeviceStatusFlag:false,
                                SelectExecDevice:{},
                                SelectConfigStr:{},
                              }
                            })
                           navigation.navigate('SelectDIYType')
                          }}>
                          <HStack space={2} alignItems="center">
                            <HomeIconAdd />
                            <Text style={style.SelectStyle}>{getAddHome(1)}</Text>
                          </HStack>
                        </Pressable>
                      </Center>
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
                                lineHeight:30,
                                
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
                              dispatch({
                                type:'Scenes/updateState',
                                payload:{
                                  SelectExecDevice:item,
                                  SelectConfigStr:item,
                                    DeviceStatusFlag:false,
                                }
                              })
                              navigation.navigate('SelectHomePage')
                            
                           
                            }}
                            w={'100%'}>
                            <Center
                              w={'90%'}
                              borderBottomColor={'rgba(227, 232, 239, 1)'}
                              borderStyle={'solid'}
                              borderBottomWidth={1}>
                              <HStack space={0} alignItems="center" w="100%">
                                <HStack space={2} alignItems="center">
                                
                                  <IconHomeService />
                                  <VStack>
                                    <Text style={style.homeNameStyle}>
                                      {`${item?.roomName?.slice(0, 10)}${
                                        item?.roomName?.length > 10 ? '...' : ''
                                      }`}
                                    </Text>
                                    <Text style={style.homeNameStyleSmall}>
                                    {getMore(item)}
                                  </Text>
                                  </VStack>
                                  
                                </HStack>
                                <Spacer />
                             
                               <PaddingCancel />
                              </HStack>
                              <Divider mt={2} w={'100%'} bg="#E3E8EF" />
                            </Center>
                          </Pressable>
                        </SwipeAction>
                      ))}

                      <Center w="90%" mt={2} mb={4}>
                        <Pressable
                          onPress={() => {
                           dispatch({
                              type:'Scenes/updateState',
                              payload:{
                                SelectExecDevice:{},
                                DeviceStatusFlag:false,
                                SelectConfigStr:{},
                              }
                            })
                           navigation.navigate('SelectHomePage')
                          }}>
                          <HStack space={2} alignItems="center">
                            <HomeIconAdd />
                            <Text style={style.SelectStyle}>{getAddHome(2)}</Text>
                          </HStack>
                        </Pressable>
                      </Center>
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
                            <Text style={style.ModalCancelText}>{AddOrEdit === 'add'?'取消':'删除'}</Text>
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
    homeNameStyleSmall: {
    fontSize: 14,

    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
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

export default AddLinkPageDIYSences;
