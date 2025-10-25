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
  Menu,
} from 'native-base';
import React, {useEffect, useState} from 'react';
import {
  Dimensions,
  Platform,
  SafeAreaView,
  Text as AText,
  View,
  StyleSheet,
} from 'react-native';
import Text from '../../../utils/Text';
import {PickerView, Switch} from '@ant-design/react-native';
import {useDispatch, useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import Notification from '../icon/Notification.svg';
import IconHomeService from '../../../static/svg/IconHomeService.svg';
import PaddingCancel from '../../../static/svg/PaddingCancel.svg';
import ButtonBing from '../../../static/svg/ButtonBing.svg';
import HouseSelector from '../../components/HouseSelector';
import IconPng from '../../../static/image/Icon.png';
import CheckCircle from '../../../static/svg/check-circle.svg';
import Close from '../../Scenes/Icon/Close.svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {BlurView} from '@react-native-community/blur';
import Animated, {
  cancelAnimation,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Tippy from '../icon/Tippy.svg';
import Plus from '../icon/Plus.svg';
import Minus from '../icon/Minus.svg';
import Auto from '../icon/ControlPanel/Auto.svg';
import Cold from '../icon/ControlPanel/Cold.svg';
import Dry from '../icon/ControlPanel/Dry.svg';
import Heat from '../icon/ControlPanel/Heat.svg';
import Setting from '../icon/ControlPanel/Setting.svg';
import Warm from '../icon/ControlPanel/Warm.svg';
import WarmHeat from '../icon/ControlPanel/WarmHeat.svg';
import Wind from '../icon/ControlPanel/Wind.svg';
import Info from './Info.svg';
import TimerUpDown from './TimerUpDown.svg';

import {useNavigation} from '@react-navigation/native';
import ErrorModal from '../../Login/ErrorModal';
import NoticationModal from '../../Scenes/NoticationModal';
import {
  modeName,
  settingConvert,
  modeType,
  convertTemperature,
  dataX,
  dataY,
  settingConvertTian,
} from '../../../utils/util';
import {addRoomTimer, editRoomTimer} from '../../../services/Mine/Timer';
import {Slider} from '@miblanchard/react-native-slider';
import ACX from '../icon/ACX.svg';
import ACY from '../icon/ACY.svg';
import ChongTuModal from '../../Scenes/ChongTuModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getNoneBlock = num => {
  const list = [];
  for (let i = 0; i < num; i++) {
    list.push(i);
  }
  return list;
};

export const ModeIcon = {
  Auto: <Auto height={16} width={16} color={'rgba(229, 31, 28, 1)'} />,
  Cold: <Cold height={16} width={16} color={'rgba(0, 100, 209, 1)'} />,
  Dry: <Dry height={16} width={16} color={'rgba(100, 180, 225, 1)'} />,
  RH:  <Dry height={16} width={16} color={'rgba(100, 180, 225, 1)'} />,
  Heat: <Heat height={16} width={16} color={'rgba(235, 114, 11, 1)'} />,
  Setting: <Setting height={16} width={16} color={'rgba(42, 71, 230, 1)'} />,
  Warm: <Warm height={16} width={16} color={'rgba(229, 31, 28, 1)'} />,
  WarmHeat: <WarmHeat height={16} width={16} color={'rgba(249, 58, 58, 1)'} />,
  Wind: <Wind height={16} width={16} color={'rgba(80, 190, 190, 1)'} />,
};

function subName(name, num) {
  if (name?.length > num) {
    return name.substring(0, num) + '...';
  }
  return name;
}

const getTemp = (
  min: number = 16,
  max: number = 32,
  scale: '0.5' | '1.0' = '1.0',
  unit: 'c' | 'f' = 'c',
) => {
  const temp = [];
  const step = scale === '0.5' ? 0.5 : 1;
  if (unit === 'f') {
    for (
      let i = convertTemperature(min, 'f', scale);
      i <= convertTemperature(max, 'f', scale);
      i = i + step
    ) {
      temp.push({label: i, value: i});
    }
  } else {
    for (let i = min; i <= max; i = i + step) {
      temp.push({label: i, value: i});
    }
  }

  return temp;
};
const getPopItem = props => (
  <Pressable {...props}>
    <Info />
  </Pressable>
);

const getTitle = AddOrEdit => {
  return AddOrEdit === 'edit' ? '修改定时器' : '添加定时器';
};
const TimerAdd: React.FC = props => {
  const navigation = useNavigation();
  const {roomInfo, modelInfoStr, AddOrEdit, editingTimer, back,     roomDetail,settingModelV2ListMore,miniVWV} =
    props?.route?.params;

  const extraInfoStr = JSON.parse(roomDetail?.extraInfoStr || '{}');
  const dispatch = useDispatch();
  const {currentHouseId, userPreferences} = useSelector(state => state.Mine);
  const {noticeNum} = useSelector(state => state.Upgrade);

  const tempData = getTemp(
    modelInfoStr?.temperatureModel?.min_value,
    modelInfoStr?.temperatureModel?.max_value,
    userPreferences?.temperatureUnitScale,
    userPreferences?.temperatureUnit,
  );
  const tempDataRH = [{"label": "L1", "value": 1},
    {"label": "L2", "value": 2},
    {"label": "L3", "value": 3},
    {"label": "L4", "value": 4},
    {"label": "L5", "value": 5},];

  const [roomConfig, setRoomConfig] = useState({
    onOff: 1,
    mode: modelInfoStr?.settingModel?.fan || 0,
    temperature: 26,
    fan:  extraInfoStr?.C_Tier == 5 ? 0 : 3,
    swing_lon: 2,
    swing_lat: 0,
    RH:1,
  });
  const [isDryMode, setIsDryMode] = useState(false);
  const [isWindMode, setIsWindMode] = useState(true);
   const getFan =()=>{
   
      return extraInfoStr?.C_Tier == 5 ? 71: !miniVWV ? 3: parseInt(modelInfoStr?.fanSpeedModel?.max_value, 10) || 6
    
  }
  const fanMax = getFan();

 
  
  const getWindTitleX = () => {
    if (selectedACX === null) {
      return '无';
    }
    return selectedACX === -1 ? '自动风' : `风向${selectedACX + 1}`;
  };

  const getWindTitleY = () => {
    if (selectedACY === null) {
      return '无';
    }
    return selectedACY === -1 ? '自动风' : selectedACY === 5  ?'无效风': `风向${selectedACY + 1}`;
  };

  const [pickerValue, setPickerValue] = useState([
    userPreferences?.temperatureUnit === 'f' ? 79 : 26,
  ]);

  const [pickerValueRH, setPickerValueRH] = useState([
   1
  ]);

  const getTimeArray = time => {
    return time?.split(':')?.length > 1 ? time.split(':') : ['00', '00'];
  };

  const initializeRoomConfig = () => {
    console.log("当前状态",editingTimer);
    
    
    const telemetry = editingTimer?.configInfo?.telemetry || {};
    if (settingModelV2ListMore) {
      Object.keys(settingModelV2ListMore).forEach(key => {
        if (
          telemetry.mode?.toString() ===
            settingModelV2ListMore[key]?.toString() &&
          key === 'dehumidify'
        ) {
          setIsDryMode(true);
        }
      });
    }
    setRoomConfig({
      onOff: telemetry.onOff || 0,
      mode: telemetry.mode || 0,
      temperature: telemetry.temperature || 26,
      fan: extraInfoStr?.C_Tier == 5 && telemetry.fan ? telemetry.fan - 29 : telemetry.fan,
      swing_lon: Math.max(-1,telemetry?.swing_lon -2),
      swing_lat: telemetry.swing_lat || 0,
      RH:telemetry?.RH,
    });
    setSelectedACX( Math.max(-1,telemetry?.swing_lat-2));
    if(telemetry?.swing_lat-2 <= -1){
      setOpenSlientHen(true);
      ACXRotate.value = withTiming('-30deg', {
        duration: 500,
      });
       // 启动动画
       setTimeout(()=>{
        ACXRotate.value = withRepeat(
          withTiming('30deg', { duration: 1000 }), // 旋转到 dataY[1]
          -1, // 无限循环
          true // 来回摆动
        ); // 将动画赋值给共享值
      },1500)
    }else{
      ACXRotate.value = dataX[telemetry?.swing_lat-2<0?0:telemetry?.swing_lat-2 || 0];
    }
   
    setSelectedACY(Math.max(-1,telemetry?.swing_lon -2) );
    if(telemetry?.swing_lon -2 <= -1){
      setOpenSlient(true);
      ACYRotate.value = withTiming('0deg', {
        duration: 500,
      });
       // 启动动画
       setTimeout(()=>{
        ACYRotate.value = withRepeat(
          withTiming('-90deg', { duration: 1000 }), // 旋转到 dataY[1]
          -1, // 无限循环
          true // 来回摆动
        ); // 将动画赋值给共享值
      },1000)
    }else{
      ACYRotate.value = dataY[telemetry?.swing_lon -2<0?0:telemetry?.swing_lon-2 || 0];
    }
    
  };

  const initializePickerValue = () => {
    const temperature = editingTimer?.configInfo?.telemetry?.temperature || 26;
    const temperatureUnit = userPreferences?.temperatureUnit;
    const convertedTemperature =
      temperatureUnit === 'f'
        ? convertTemperature(
            temperature,
            'f',
            userPreferences?.temperatureUnitScale,
          )
        : temperature;

    setPickerValue([convertedTemperature]);
    setPickerValueRH([editingTimer?.configInfo?.telemetry?.RH])
  };

  const initializeHomeTitle = () => {
    HomeTitle.map(item => {
      editingTimer?.weekDay?.split(',').forEach(week => {
        if (item.id === week) {
          item.check = true;
        }
      });
    });
    setHomeTitle([...HomeTitle]);
  };

  const initializeTimerDetails = () => {
    setSceneName(editingTimer?.timerName);
    setStartTime(getTimeArray(editingTimer?.startTime));
    setEndTime(getTimeArray(editingTimer?.endTime));
    setTimeType(parseInt(editingTimer?.timeType, 10));
  };

  useEffect(() => {
    if (AddOrEdit === 'edit') {
      initializeHomeTitle();
      initializeTimerDetails();
      initializeRoomConfig();
      initializePickerValue();
    }
  }, [AddOrEdit, editingTimer]);

  const [openModeSheet, setOpenModeSheet] = useState(false);
  const closeModeSheet = () => setOpenModeSheet(false);

  const bottomY = Platform.OS === 'ios' ? 120 : 70;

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
  const [sceneName, setSceneName] = useState('定时器');

  //  启动的开关loading
  const [SubmitLoading, setSubmitLoading] = useState(false);
  const [openSlient,setOpenSlient] = useState(false);
  const [openSlientHen,setOpenSlientHen] = useState(false);
  // 时间隔天的开关
  const [timeNextDay, setTimeNextDay] = useState(false);

  const [showTempPicker, setShowTempPicker] = useState(false);
  const tempPickerHeight = useSharedValue(0);

  const [isModalVisible, setModalVisible] = useState(false);

  const [ErrorMessagenew, setErrorMessagenew] = useState('');

  const [selectedACX, setSelectedACX] = useState<number | null>(null);
  const [ACXLoop, setACXLoop] = useState<boolean>(false);
  const ACXRotate = useSharedValue('0deg');
  const [selectedACY, setSelectedACY] = useState<number | null>(0);
  const [ACYLoop, setACYLoop] = useState<boolean>(false);
  const ACYRotate = useSharedValue('-90deg');
  const [tips,setTips] = useState();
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

  const TimeTypeColumns = [
    {label: '开始时间和结束时间', value: 0},
    {label: '开始时间', value: 1},
    {label: '结束时间', value: 2},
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
  /**
   * 构建全部的新增和修改
   */
  const submitOk = () => {
    if (
      timeType === 0 &&
      startTime[0] === endTime[0] &&
      startTime[1] === endTime[1]
    ) {
      showError('开始时间和结束时间不能相同');
      return;
    }
    setSubmitLoading(true);
    if (AddOrEdit === 'add') {
      handleAdd();
    } else {
      handleEdit();
    }
  };

  const handleAdd = () => {
    if (!sceneName) {
      showError('请填写定时器名称');
    } else if (isStartTimeAfterEndTime() && timeType === 0) {
      setTimeNextDay(true);
    } else {
      sendRequest();
    }
  };

  const handleEdit = () => {
   if(!miniVWV){
      roomConfig.deviceType = 'minivwv-idcb';
    }
     if(extraInfoStr?.C_Tier === 5){
      roomConfig.fan = roomConfig.fan? roomConfig.fan + 29 : 0;
    }

    const roomStr = JSON.stringify(roomConfig)?.replace(/"([^"]+)":/g, '$1:')
        // 去掉所有值的双引号（"value" → value）
        .replace(/:"([^"]*)"/g, ':$1')
        // 把 deviceType 的值再加上引号
        .replace(/(deviceType:)([^,}]+)/, '$1"$2"');
    
    const params = buildEditParams();
    editRoomTimer(params, roomStr)
      .then(handleEditSuccess)
      .catch(handleEditError);
  };

  const showError = message => {
    setErrorVisible(true);
    setErrorMessage(message);
    setSubmitLoading(false);
  };

  const isStartTimeAfterEndTime = () => {
    return startTime[0] - endTime[0] > 0;
  };

  const buildEditParams = () => {
    return {
      status: '1',
      timerId: editingTimer?.timerId,
      roomId: roomInfo?.roomId,
      timerName: sceneName,
      timeType: timeType?.toString(),
      startTime: timeType === 1 || timeType === 0 ? startTime.join(':') : '',
      endTime: timeType === 2 || timeType === 0 ? endTime.join(':') : '',
      weekDay: HomeTitle.filter(item => item.check)
        .map(item => item.id)
        .join(','),
    };
  };

  const handleEditSuccess = res => {
    if (res.extensions.success) {
      dispatch({
        type: 'Control/initRoomTimer',
        payload: {
          houseId: currentHouseId,
          roomId: roomInfo?.roomId,
        },
      });
      navigateAfterEdit();
    } else {
      if (res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED') {
        showModalError(res?.extensions?.errors[0]?.message);
      } else {
        showError(res?.extensions?.errors[0]?.message);
      }
    }
    setSubmitLoading(false);
  };

  const handleEditError = err => {
    setSubmitLoading(false);
    setErrorVisible(true);
    setErrorMessage(err.message);
  };

  const navigateAfterEdit = () => {
    if (back === 'all') {
      navigation.navigate('首页', {screen: 'HomeMenu'});
      navigation.navigate('我的', {
        screen: 'TimerAll',
        params: {refreshId: roomInfo?.roomId},
      });
    } else {
      navigation.goBack(); // 跳转到场景列表
    }
  };

  const showModalError = message => {
    setModalVisible(true);
    setErrorMessagenew(message);
    setSubmitLoading(false);
  };

  /**
   * 发送请求
   */
  const sendRequest = () => {
    if(!miniVWV){
      roomConfig.deviceType = 'minivwv-idcb';
    }
    if(extraInfoStr?.C_Tier === 5){
      roomConfig.fan = roomConfig.fan? roomConfig.fan + 29 : 0;
    }
  

    const roomStr = JSON.stringify(roomConfig)?.replace(/"([^"]+)":/g, '$1:')
        // 去掉所有值的双引号（"value" → value）
        .replace(/:"([^"]*)"/g, ':$1')
        // 把 deviceType 的值再加上引号
        .replace(/(deviceType:)([^,}]+)/, '$1"$2"');

    const params = {
      status: '1',
      roomId: roomInfo?.roomId,
      timerName: sceneName,
      timeType: timeType?.toString(),
      startTime: timeType === 1 || timeType === 0 ? startTime.join(':') : '',
      endTime: timeType === 2 || timeType === 0 ? endTime.join(':') : '',
      weekDay: HomeTitle.filter(item => item.check)
        .map(item => item.id)
        .join(','),
    }; 
    addRoomTimer(params, roomStr)
      .then(res => {
        if (res.extensions.success) {
          dispatch({
            type: 'Control/initRoomTimer',
            payload: {
              houseId: currentHouseId,
              roomId: roomInfo?.roomId,
            },
          });
          if (back === 'all') {
            navigation.navigate('首页', {
              screen: 'HomeMenu',
            });
            navigation.navigate('我的', {
              screen: 'TimerAll',
              params: {refreshId: roomInfo?.roomId},
            });
          } else {
            navigation.goBack(); // 跳转到场景列表
          }
        } else {
          if (res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED') {
            showModalError(res?.extensions?.errors[0]?.message);
          } else {
            showError(res?.extensions?.errors[0]?.message);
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
     if(!miniVWV){
      roomConfig.deviceType = 'minivwv-idcb';
    }
    if(extraInfoStr?.C_Tier === 5){
      roomConfig.fan = roomConfig.fan? roomConfig.fan + 29 : 0;
    }
     const roomStr = JSON.stringify(roomConfig)?.replace(/"([^"]+)":/g, '$1:')
        // 去掉所有值的双引号（"value" → value）
        .replace(/:"([^"]*)"/g, ':$1')
        // 把 deviceType 的值再加上引号
        .replace(/(deviceType:)([^,}]+)/, '$1"$2"');

    const params = {
      status: '1',
      roomId: roomInfo?.roomId,
      timerName: sceneName,
      timeType: timeType?.toString(),
      startTime: timeType === 1 || timeType === 0 ? startTime.join(':') : '',
      endTime: timeType === 2 || timeType === 0 ? endTime.join(':') : '',
      weekDay: HomeTitle.filter(item => item.check)
        .map(item => item.id)
        .join(','),
    };

    addRoomTimer(params, roomStr, true)
      .then(res => {
        if (res.extensions.success) {
          dispatch({
            type: 'Control/initRoomTimer',
            payload: {
              houseId: currentHouseId,
              roomId: roomInfo?.roomId,
            },
          });
          if (back === 'all') {
            navigation.navigate('首页', {
              screen: 'HomeMenu',
            });
            navigation.navigate('我的', {
              screen: 'TimerAll',
              params: {refreshId: roomInfo?.roomId},
            });
          } else {
            navigation.goBack(); // 跳转到场景列表
          }
        } else {
          if (res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED') {
            showModalError(res?.extensions?.errors[0]?.message);
          } else {
            showError(res?.extensions?.errors[0]?.message);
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
    if(!miniVWV){
      roomConfig.deviceType = 'minivwv-idcb';
    }
    if(extraInfoStr?.C_Tier === 5){
      roomConfig.fan = roomConfig.fan? roomConfig.fan + 29 : 0;
    }
     const roomStr = JSON.stringify(roomConfig)?.replace(/"([^"]+)":/g, '$1:')
        // 去掉所有值的双引号（"value" → value）
        .replace(/:"([^"]*)"/g, ':$1')
        // 把 deviceType 的值再加上引号
        .replace(/(deviceType:)([^,}]+)/, '$1"$2"');
    
    const params = {
      status: '1',
      timerId: editingTimer?.timerId,
      roomId: roomInfo?.roomId,
      timerName: sceneName,
      timeType: timeType?.toString(),
      startTime: timeType === 1 || timeType === 0 ? startTime.join(':') : '',
      endTime: timeType === 2 || timeType === 0 ? endTime.join(':') : '',
      weekDay: HomeTitle.filter(item => item.check)
        .map(item => item.id)
        .join(','),
    };
    editRoomTimer(params, roomStr, true)
      .then(res => {
        if (res.extensions.success) {
          dispatch({
            type: 'Control/initRoomTimer',
            payload: {
              houseId: currentHouseId,
              roomId: roomInfo?.roomId,
            },
          });
          if (back === 'all') {
            navigation.navigate('首页', {
              screen: 'HomeMenu',
            });
            navigation.navigate('我的', {
              screen: 'TimerAll',
              params: {refreshId: roomInfo?.roomId},
            });
          } else {
            navigation.goBack(); // 跳转到场景列表
          }
        } else {
          if (res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED') {
            showModalError(res?.extensions?.errors[0]?.message);
          } else {
            showError(res?.extensions?.errors[0]?.message);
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

  const getModeIcon = props => {
    let mode = 'Auto';
    try {
      mode = modeType[Object.keys(settingModelV2ListMore)[0]].mode || 'Auto';
    } catch (error) {
      mode = 'Auto'
    }
    if (settingModelV2ListMore) {
      Object.keys(settingModelV2ListMore).forEach(key => {
        if (
          roomConfig?.mode?.toString() ===
          settingModelV2ListMore[key]?.toString()
        ) {
          mode = modeType[key].mode;
        }
      });
    }
    setIsWindMode(mode === 'Wind')
    return (
      <Pressable {...props}>
        <HStack h={'48px'} alignItems={'center'}>
          {ModeIcon[mode]}
          <Center ml={1}>
            <Text style={style.ModeSheetSubText}>{modeName[mode]}</Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };

  const getModeType = ()=>{
    let mode;
    if (settingModelV2ListMore) {
      Object.keys(settingModelV2ListMore).forEach(key => {
        if (
          roomConfig?.mode?.toString() ===
          settingModelV2ListMore[key]?.toString()
        ) {
          mode = modeType[key].mode;
        }
      });
    }
    return mode;
  }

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
  const mtNextDay = () => {
    return timeType === 0 &&
      startTime &&
      endTime &&
      (startTime[0] - endTime[0] > 0 || (startTime[0]- endTime[0] === 0 && startTime[1]-endTime[1] >0))
      ? 0
      : 3;
  };

  const userUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';

  const getRoomItem = () => {
    let mode = 'Auto';
    try {
      mode = modeType[Object.keys(settingModelV2ListMore)[0]].mode || 'Auto';
    } catch (error) {
      mode = 'Auto'
    }
    if (settingModelV2ListMore) {
      Object.keys(settingModelV2ListMore).forEach(key => {
        if (
          roomConfig?.mode?.toString() ===
          settingModelV2ListMore[key]?.toString()
        ) {
          mode = modeType[key].mode;
        }
      });
    }
    return (
      <HStack space={2} alignItems="center">
        <Text
          style={
            roomConfig?.temperature ? style.wenduStyle : {display: 'none'}
          }>{mode === 'RH'? `L${pickerValueRH[0]}`: `${pickerValue[0]}°${userUnit}`}</Text>
        <Divider
          style={roomConfig?.temperature ? {} : {display: 'none'}}
          bg="#E3E8EF"
          h={4}
          orientation="vertical"
        />
        {ModeIcon[mode]}
        {/* <ButtonBing
          color={
            roomConfig?.onOff?.toString() === modelInfoStr.onOffModel?.on?.toString()
              ? 'rgba(229, 31, 28, 1)'
              : 'rgba(227, 232, 239, 1)'
          }
        /> */}
        <PaddingCancel />
      </HStack>
    );
  };

  const getDryMode = isDryMode => {
    return isDryMode ? 'rgba(189, 188, 193, 1)' : '#141923';
  };

  const getMode = value => {
    return value ? 'rgba(189, 188, 193, 1)' : 'rgba(229, 31, 28, 1)';
  };

  const getStartEnd = startOrEnd => {
    return startOrEnd === 0 ? '开始时间' : '结束时间';
  };

  const getOption = value => {
    return value ? '开' : '关';
  };
  const getShowTempPicker = value => {
    return value ? 216 : 0;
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
      console.log(updatedTabSum);
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(updatedTabSum)); // 保存到 AsyncStorage
    } catch (error) {
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
      console.error('Failed to save tab clicks to AsyncStorage', error);
    }
  };
  const switchButtoon = ()=>{
    if(!openSlient){
      setOpenSlient(true);
      setRoomConfig({
        ...roomConfig,
        swing_lon: 1,
      });
      setSelectedACY(-1);
      ACYRotate.value = withTiming('0deg', {
        duration: 500,
      });
      // 启动动画
      setTimeout(()=>{
        ACYRotate.value = withRepeat(
          withTiming('-90deg', { duration: 1000 }), // 旋转到 dataY[1]
          -1, // 无限循环
          true // 来回摆动
        ); // 将动画赋值给共享值
      },500)
    }else{
      setTimeout(()=>{cancelAnimation(ACYRotate); ACYRotate.value = withTiming('-45deg', {
        duration: 750,
      });},1000) 
      setOpenSlient(false);
      setRoomConfig({
        ...roomConfig,
        swing_lon: 3,
      });

      setSelectedACY(2);
    }
   
  }
const famV2 = ['自动',
    '高',
    '中',
    '低'
  ]
  const switchButtoonHen = ()=>{
    if(!openSlientHen){
      setOpenSlientHen(true);
      setRoomConfig({
        ...roomConfig,
        swing_lat: 1,
      });
      setSelectedACX(-1);
      ACXRotate.value = withTiming('-30deg', {
        duration: 500,
      });
      // 启动动画
      setTimeout(()=>{
        ACXRotate.value = withRepeat(
          withTiming('30deg', { duration: 1000 }), // 旋转到 dataY[1]
          -1, // 无限循环
          true // 来回摆动
        ); // 将动画赋值给共享值
      },1500)
    }else{
      setTimeout(()=>{cancelAnimation(ACXRotate); ACXRotate.value = withTiming('-10deg', {
        duration: 500,
      });},1000) 
      setOpenSlientHen(false);
      setRoomConfig({
        ...roomConfig,
        swing_lat: 3,
      });
 
      setSelectedACX(2);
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
                dispatch({
                  type: 'Upgrade/updateState',
                  payload: {HomeVisible: 'Home'},
                });
                navigation.navigate('MessageCenter');
                handleTabPress("MessageCenter")
              }}>
              <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                <Center>
                  {noticeNum > 0 ? <Box style={style.NotificationDot} /> : null}
                  <Notification height={24} width={24} />
                </Center>
              </Box>
            </Pressable>
          </HStack>
        </View>
        <Animated.View
          style={{
            ...style.BottomContainer,
            top: bottomY,
            paddingBottom: bottomY,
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
                      if (back === 'all') {
                        navigation.navigate('首页', {
                          screen: 'HomeMenu',
                        });
                        navigation.navigate('我的', {
                          screen: 'TimerAll',
                          params: {refreshId: roomInfo?.roomId},
                        });
                      } else {
                        navigation.goBack(); // 跳转到场景列表
                      }
                    }}>
                    <Image resizeMode="cover" source={IconPng} />
                  </Pressable>
                </Box>
                <Center zIndex={-1} flex={1}>
                  <Text style={style.titleStyle}>{getTitle(AddOrEdit)}</Text>
                </Center>
                <Box flex={1} />
              </HStack>
              <ScrollView w="100%">
                <VStack
                  w="100%"
                  justifyContent="space-between"
                  paddingLeft="20px"
                  paddingRight="20px">
                  <Center h="20" bg={'#FFFFFF'} rounded="16" shadow={1}>
                    <VStack
                      space={1}
                      alignItems="flex-start"
                      w="100%"
                      ml={10}
                      >
                      <Text style={style.titleSolidStyle}>定时器名称</Text>
                      <Input
                        // h={10}
                        variant="unstyled"
                        placeholder="定时器"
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
                              {TimeTypeColumns[timeType].label}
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
                                mt={mtNextDay()}>
                                <Pressable
                                  onPress={() => {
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
                        <>
                          <Divider w={'90%'} bg="#E3E8EF" />
                          <Center w="90%">
                            <Text style={style.timeStyle}>
                              {startTime &&
                                endTime &&
                                calculateTimeDifference(startTime, endTime)}
                            </Text>
                          </Center>
                        </>
                      ) : null}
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
                      mt={4}
                      mb={4}>
                      <Text style={style.titleSolidStyle}>运行模式</Text>
                      <Pressable
                        my={2}
                        onPress={() => {
                          setOpenModeSheet(true);
                        }}
                        w={'100%'}>
                        <Center w={'90%'}>
                          <HStack space={0} alignItems="center" w="100%">
                            <HStack space={2} alignItems="center">
                              <IconHomeService />
                              <Text style={style.homeNameStyle}>
                                {subName(roomInfo?.roomName, 5)}
                              </Text>
                            </HStack>
                            <Spacer />
                            {getRoomItem()}
                          </HStack>
                        </Center>
                      </Pressable>
                    </VStack>
                  </Center>
                  <Center
                    mt={4}
                    h="140px"
                    bg={'#F8FAFC'}
                    rounded="24"
                    shadow={1}>
                    <VStack space={1} alignItems="flex-start" w="100%" ml={10}>
                      <HStack justifyContent={'center'}>
                        <Text style={style.titleSolidStyle}>重复</Text>
                        <Center ml={2}>
                          <Popover
                            placement="top"
                            trigger={triggerProps => getPopItem(triggerProps)}>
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
                                将以您设置的开始时间重复运行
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
                  <Center w="100%" mt={4} mb={4}>
                    <HStack space={4} justifyContent="center">
                      <Button
                        style={{width: 166, height: 50}}
                        bg={'rgba(227, 232, 239, 1)'}
                        _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                        rounded={'full'}
                        onPress={() => {
                          setTimeType(0);
                          setStartTime(['19', '00']);
                          setEndTime(['8', '10']);
                          setSceneName('定时器');
                          setRoomConfig({
                            onOff: 1,
                            mode: 0,
                            temperature: 26,
                            fan: 3,
                            swing_lon: 0,
                            swing_lat: 0,
                            RH:1,
                          });
                          setPickerValue([
                            userPreferences?.temperatureUnit === 'f'
                              ? convertTemperature(
                                  26,
                                  'f',
                                  userPreferences?.temperatureUnitScale,
                                )
                              : 26,
                          ]);
                          setHomeTitle(
                            HomeTitle.map(item => {
                              item.check = false;
                              return item;
                            }),
                          );
                        }}>
                        <Center>
                          <Text style={style.ModalCancelText}>重置</Text>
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
                  </Center>
                </VStack>
              </ScrollView>
            </VStack>
            <Box h={100} />
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
      {(timeVisible || openTimeType || errorVisible || timeNextDay) && (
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
              <Text style={style.ModalTitle}>{getStartEnd(startOrEnd)}</Text>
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
        isOpen={openModeSheet}
        _backdrop={{bg: 'transparent'}}
        onClose={closeModeSheet}>
        <Actionsheet.Content
          maxHeight={'780'}
          bg={'#fff'}
          px={0}
          py={0}
          _dragIndicator={{bg: 'rgba(227, 232, 239, 1)'}}>
          <Center>
            <Flex
              direction="row"
              justifyContent={'space-between'}
              px={'24px'}
              pb={'16px'}
              borderBottomColor={'rgba(227, 232, 239, 1)'}
              borderStyle={'solid'}
              borderBottomWidth={1}>
              <Pressable flex={1} onPress={closeModeSheet}>
                <Close />
              </Pressable>
              <Center flex={1}>
                <Text style={style.SheetTitle}>设定运行模式</Text>
              </Center>
              <Box flex={1} />
            </Flex>
            <Box h={'700px'} pt={'18px'}>
              {/* <HStack
                px={'18px'}
                w={Math.round(Dimensions.get('window').width * 0.9)}
                h={'48px'}
                bg={'rgb(243,243,245)'}
                borderRadius={12}
                justifyContent={'space-between'}
                alignItems={'center'}>
                <Text style={style.ModeSheetText}>开关</Text>
                <HStack
                  h={'48px'}
                  alignItems={'center'}
                  justifyContent={'flex-end'}>
                  <Text style={style.ModeSheetSubText}>
                    {getOption(
                      roomConfig?.onOff?.toString() ===
                        modelInfoStr.onOffModel?.on?.toString(),
                    )}
                  </Text>
                  <Switch
                    style={style.switchStyle}
                    color="rgba(229, 31, 28, 1)"
                    checked={
                      roomConfig?.onOff?.toString() ===
                      modelInfoStr.onOffModel?.on?.toString()
                    }
                    onChange={value => {
                      setRoomConfig({
                        ...roomConfig,
                        onOff: value
                          ? modelInfoStr.onOffModel?.on?.toString()
                          : modelInfoStr.onOffModel?.off?.toString(),
                      });
                    }}
                  />
                </HStack>
              </HStack> */}
              <HStack
                mt={2}
                px={'18px'}
                w={Math.round(Dimensions.get('window').width * 0.9)}
                h={'48px'}
                bg={'rgb(243,243,245)'}
                borderRadius={12}
                justifyContent={'space-between'}
                alignItems={'center'}>
                <Text style={style.ModeSheetText}>模式</Text>
                <Menu
                  w="240"
                  borderRadius={16}
                  mt={2}
                  mr={'-18px'}
                  placement="bottom right"
                  bg={'rgb(243,243,245)'}
                  trigger={triggerProps => getModeIcon(triggerProps)}>
                  {settingModelV2ListMore &&
                  Object.keys(settingModelV2ListMore).length > 0 ? (
                    Object.keys(settingModelV2ListMore).map(
                      (item, index) => {
                        const itemInfo = roomDetail?.deviceType === 'TFDS'?settingConvertTian(item): settingConvert(item);

                        return (
                          itemInfo && (
                            <>
                              {index > 0 ? (
                                <Divider w="100%" bg={'rgb(237,237,241)'} />
                              ) : null}
                              <Menu.Item
                                my={1}
                                onPress={() => {
                                  const newConfig = {
                                    ...roomConfig,
                                    mode: settingModelV2ListMore[item],
                                  };
                                  if (itemInfo?.mode === 'Dry') {
                                    newConfig.fan = 1;
                                    setIsDryMode(true);
                                  } else {
                                    setIsDryMode(false);
                                  }
                                 
                                  if(itemInfo?.mode === 'Wind') {
                                    newConfig.fan = 1;
                                    setIsWindMode(true)
                                  }else{
                                    setIsWindMode(false)
                                  }
                                    
                                  if(itemInfo?.mode === 'RH') {
                                    newConfig.RH = 1;
                                 
                                  }
                                  setRoomConfig(newConfig);
                                }}>
                                {ModeIcon[itemInfo?.mode]}
                                {itemInfo?.name}
                              </Menu.Item>
                            </>
                          )
                        );
                      },
                    )
                  ) : (
                    <Menu.Item>{'暂无信息'}</Menu.Item>
                  )}
                </Menu>
              </HStack>
              <Pressable
                onPress={() => {
                  tempPickerHeight.value = withTiming(
                    showTempPicker ? 0 : 216,
                    {duration: 300},
                  );
                  setShowTempPicker(!showTempPicker);
                }}>
                <HStack
                  mt={2}
                  px={'18px'}
                  w={Math.round(Dimensions.get('window').width * 0.9)}
                  h={'48px'}
                  bg={'rgb(243,243,245)'}
                  borderRadius={12}
                  justifyContent={'space-between'}
                  alignItems={'center'}>
                  <Text style={style.ModeSheetText}>{getModeType() === 'RH' ? `湿度`:`温度`}</Text>
                  <HStack h={'48px'} alignItems={'center'}>
                    <Center
                      marginRight={2}
                      borderRadius={12}
                      bg={'rgba(227, 232, 239, 1)'}
                      w={'53px'}
                      h={'32px'}
                      _text={{color: 'rgba(107, 117, 131, 1)', fontSize: 16}}>
                      {getModeType() === 'RH'?`L${pickerValueRH[0]}` :`${pickerValue[0]}°${userUnit}`}
                    </Center>
                    <TimerUpDown />
                  </HStack>
                </HStack>
              </Pressable>
              {getModeType() !== 'RH' ?
              <Animated.View
                style={{
                  marginTop: 8,
                  width: Math.round(Dimensions.get('window').width * 0.9),
                  height: tempPickerHeight,
                  backgroundColor: 'rgb(243,243,245)',
                  borderRadius: 12,
                  overflow: 'hidden',
                }}>
                <PickerView
                  styles={{
                    wrappper: {backgroundColor: 'transparent'},
                    wheelWrapper: {backgroundColor: 'transparent'},
                    maskMiddle: {
                      backgroundColor: 'rgba(151, 163, 180, .2)',
                    },
                  }}
                  renderMaskBottom={() => (
                    <View
                      style={{
                        flex: 1,
                        backgroundColor: 'transparent',
                      }}
                    />
                  )}
                  itemHeight={46}
                  itemStyle={{
                    lineHeight: 23,
                    textAlignVertical: 'center',
                    fontSize: 23,
                  }}
                  renderMaskTop={() => (
                    <View
                      style={{
                        flex: 1,
                        backgroundColor: 'transparent',
                      }}
                    />
                  )}
                  data={tempData}
                  cols={1}
                  value={pickerValue}
                  onChange={value => {
                    setPickerValue(value);
                    setRoomConfig({
                      ...roomConfig,
                      temperature:
                        userPreferences?.temperatureUnit === 'f'
                          ? convertTemperature(
                              value[0],
                              'c',
                              userPreferences?.temperatureUnitScale,
                            )
                          : value[0],
                    });
                  }}
                  style={{
                    height: getShowTempPicker(showTempPicker),
                    width: '100%',
                  }}
                />
              </Animated.View>
              :
              <Animated.View
              style={{
                marginTop: 8,
                width: Math.round(Dimensions.get('window').width * 0.9),
                height: tempPickerHeight,
                backgroundColor: 'rgb(243,243,245)',
                borderRadius: 12,
                overflow: 'hidden',
              }}>
              <PickerView
                styles={{
                  wrappper: {backgroundColor: 'transparent'},
                  wheelWrapper: {backgroundColor: 'transparent'},
                  maskMiddle: {
                    backgroundColor: 'rgba(151, 163, 180, .2)',
                  },
                }}
                renderMaskBottom={() => (
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: 'transparent',
                    }}
                  />
                )}
                itemHeight={46}
                itemStyle={{
                  lineHeight: 23,
                  textAlignVertical: 'center',
                  fontSize: 23,
                }}
                renderMaskTop={() => (
                  <View
                    style={{
                      flex: 1,
                      backgroundColor: 'transparent',
                    }}
                  />
                )}
                data={tempDataRH}
                cols={1}
                value={pickerValueRH}
                onChange={value => {
                  setPickerValueRH(value);
                  setRoomConfig({
                    ...roomConfig,
                    RH:value[0]
                  });
                }}
                style={{
                  height: getShowTempPicker(showTempPicker),
                  width: '100%',
                }}
              />
            </Animated.View>
              }
               {(settingModelV2ListMore && Object.keys(settingModelV2ListMore).find(key => settingModelV2ListMore[key] == roomConfig?.mode)) !== 'floorMode'  && 
              <Text style={style.SectionTitle}>风速</Text>}
              { (settingModelV2ListMore && Object.keys(settingModelV2ListMore).find(key => settingModelV2ListMore[key] == roomConfig?.mode)) !== 'floorMode' &&
              <HStack my={'20px'}>
                <Pressable
                  onPress={() => {
                    if (isDryMode && roomDetail?.outerFactory === 'Nanhai') {
                      return;
                    }
                    setRoomConfig({
                      ...roomConfig,
                      fan: Math.max( (!isWindMode || roomDetail?.outerFactory !== 'Hangzhou')?0:1, roomConfig?.fan - 1),
                    });
                  }}>
                  <Minus
                    style={style.avatarImage}
                    color={getDryMode(isDryMode && roomDetail?.outerFactory === 'Nanhai')}
                  />
                </Pressable>
                <Box flex={1} px={2}>
                  <Slider
                    disabled={isDryMode && roomDetail?.outerFactory === 'Nanhai'}
                    value={roomConfig?.fan}
                    onValueChange={value => {
                      if (isDryMode && roomDetail?.outerFactory === 'Nanhai') {
                        return;
                      }
                      setRoomConfig({
                        ...roomConfig,
                        fan: value[0],
                      });
                    }}
                    minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
                    maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                    thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                    thumbStyle={{
                      borderColor: getMode(isDryMode && roomDetail?.outerFactory === 'Nanhai'),
                      borderStyle: 'solid',
                      borderWidth: 1,
                    }}
                    trackStyle={{height: 8, borderRadius: 360}}
                    step={1}
                    maximumValue={fanMax}
                    minimumValue ={ (!isWindMode || roomDetail?.outerFactory !== 'Hangzhou')?0:1}
                    renderAboveThumbComponent={(index, value) => {
                      return (
                        <Box
                          style={{
                            transform: [
                              {
                                translateX: value === 0 ? -20.8 : -17.8,
                              },
                              {translateY: 8},
                            ],
                          }}>
                          <Box
                            style={{
                              ...style.AboveTextContainer,
                              backgroundColor: getMode(isDryMode && roomDetail?.outerFactory === 'Nanhai'),
                            }}>
                            <Text style={style.AboveText}>
                              {/* {value === 0 ? '自动' : `${value}速`} */}
                              
                                {value === 0 ? '自动' :  extraInfoStr?.C_Tier == 5?value+29:!miniVWV ? `${famV2[value]}` : `${value}速`}
                            </Text>
                          </Box>
                          <Center>
                            <Tippy
                              width={16}
                              height={8}
                              color={getMode(isDryMode && roomDetail?.outerFactory === 'Nanhai')}
                            />
                          </Center>
                        </Box>
                      );
                    }}
                  />
                  <HStack mb={'-4'} mt={'-1'} mx={'-2.5'}>
                    {
                      (!isWindMode || roomDetail?.outerFactory !== 'Hangzhou') && miniVWV &&  <Text style={{flex: 1, color: 'rgba(151, 163, 180, 1)'}}>
                      自动
                    </Text>
                    }
                   
                    {miniVWV && getNoneBlock(fanMax).map((value, index) => (
                      <Text
                        style={{
                          flex: 1,
                          textAlign: 'center',
                          color: 'rgba(151, 163, 180, 1)',
                        }}
                        key={'tfantips' + value}>
                        {value + 1}
                      </Text>
                    ))}
                  </HStack>
                </Box>
                <Pressable
                  onPress={() => {
                    if (isDryMode && roomDetail?.outerFactory === 'Nanhai') {
                      return;
                    }
                    setRoomConfig({
                      ...roomConfig,
                      fan: Math.min(fanMax, roomConfig?.fan + 1),
                    });
                  }}>
                  <Plus
                    style={style.avatarImage}
                    color={getDryMode(isDryMode && roomDetail?.outerFactory === 'Nanhai')}
                  />
                </Pressable>
              </HStack>
              }
              <HStack alignItems={'center'} mt={4}>
              {modelInfoStr?.swingLonModel ? (
                  <VStack space={3} alignItems={'center'} flex={1}>
                    <Center>
                    <HStack  alignItems={"center"}>
                        <Text style={style.WindTextTop}>纵风向</Text>
                        <Spacer />
                        <Switch
                        
                          checked={openSlient}
                          style={{width: 48, height: 24,marginRight:30}}
                          color="rgba(229, 31, 28, 1)"
                          onChange={()=>{switchButtoon()}}
                        />
                      </HStack>
                    </Center>
                    <Box ml={-20}>
                      <ACY
                        width={40}
                        height={40}
                        color={'rgba(217, 217, 219, 1)'}
                      />
                      <Animated.View
                        style={{
                          ...style.ACYArrowContainer,
                          transform: [{rotateZ: selectedACY === 5 ?'0deg':ACYRotate}],
                        }}>
                        <Box style={style.WindArrowH} />
                      </Animated.View>
                      <Box mt={2}>
                        {dataY.map((item, index) => (
                          <Pressable
                            key={item}
                            style={{
                              ...style.ACYItemContainer,
                              transform: [{rotateZ: item}],
                            }}
                            onPress={() => {
                              setOpenSlient(false);
                              if (ACYLoop) {
                                cancelAnimation(ACYRotate);
                                setACYLoop(false);
                              }
                              setTimeout(() => {
                                setSelectedACY(index);
                                setRoomConfig({
                                  ...roomConfig,
                                  swing_lon: index+2,
                                });
                              }, 500);
                              ACYRotate.value = withTiming(item, {
                                duration: 750,
                              });
                            }}>
                            <Box
                              width={'18px'}
                              height={'18px'}
                              bg={
                                index === selectedACY || selectedACY === -1
                                  ? 'rgba(229, 31, 28, 1)'
                                  : 'rgba(217, 217, 219, 1)'
                              }
                              rounded={'full'}
                            />
                          </Pressable>
                        ))}
                      </Box>
                    </Box>
                    <Center mt={6}>
                      <Text style={style.WindText}>{getWindTitleY()}</Text>
                    </Center>
                  </VStack>
                ) : (
                  <Center />
                )}
                {modelInfoStr?.swingLateralModel ? (
                  <VStack space={3} alignItems={'center'} flex={1} mr={10}>
                    <Center>
                    <HStack  alignItems={"center"}>
                      <Text style={style.WindTextTop}>横风向</Text>
                      <Spacer />
                        <Switch
                          checked={openSlientHen}
                          style={{width: 48, height: 24}}
                          color="rgba(229, 31, 28, 1)"
                          onChange={()=>{switchButtoonHen()}}
                        />
                      </HStack>
                    </Center>
                    <Box ml={8} mt={0}>
                      <Center>
                        <ACX
                          width={76}
                          height={30}
                          color={'rgba(217, 217, 219, 1)'}
                        />
                      </Center>
                      <Center>
                        <Animated.View
                          style={{
                            ...style.ACXArrowContainer,
                            // backgroundColor:'red',
                            transform: [{rotateZ: ACXRotate}],
                          }}>
                          <Box style={style.WindArrow} />
                        </Animated.View>
                      </Center>
                      <Center mt={2}>
                        {dataX.map((item, index) => (
                          <Pressable
                            key={item}
                            style={{
                              ...style.ACXItemContainer,
                              // backgroundColor: 'rgba(0,0,0,.1)',
                              transform: [{rotateZ: item}],
                            }}
                            onPress={() => {
                              setOpenSlientHen(false);
                              if (ACXLoop) {
                                cancelAnimation(ACXRotate);
                                setACXLoop(false);
                              }
                              setTimeout(() => {
                                setSelectedACX(index);
                                setRoomConfig({
                                  ...roomConfig,
                                  swing_lat: index+2,
                                });
                              }, 500);
                              ACXRotate.value = withTiming(item, {
                                duration: 750,
                              });
                            }}>
                            <Box
                              width={'18px'}
                              height={'18px'}
                              bg={
                                index === selectedACX || selectedACX === -1
                                  ? 'rgba(229, 31, 28, 1)'
                                  : 'rgba(217, 217, 219, 1)'
                              }
                              rounded={'full'}
                            />
                          </Pressable>
                        ))}
                      </Center>
                    </Box>
                    <Center mt={8}>
                      <Text style={style.WindText}>{getWindTitleX()}</Text>
                    </Center>
                  </VStack>
                ) : (
                  <Center />
                )}
                
              </HStack>
            </Box>
          </Center>
        </Actionsheet.Content>
      </Actionsheet>
      <Actionsheet
        isOpen={openTimeType}
        // _backdrop={{bg: 'transparent'}}
        onClose={() => setOpenTimeType(false)}>
        <Actionsheet.Content
          maxHeight={'720'}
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
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: '#141923',
  },
  titleSmallStyle: {
    marginTop:-5,
    fontSize: 8,
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: 'green',
  },
  timeStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: 'rgba(0, 100, 209, 1)',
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
    // transform: [{scaleX: 0.8}, {scaleY: 0.8}],
    height: 24,
    width: 48,
    paddingRight: 0,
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
  SheetTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: 'bold',
  },
  ModeSheetText: {
    fontSize: 16,
    color: 'rgba(37, 42, 50, 1)',
    lineHeight: 48,
  },
  ModeSheetSubText: {
    marginRight: 8,
    fontSize: 16,
    color: 'rgba(107, 117, 131, 1)',
    lineHeight: 48,
    marginTop: Platform.OS === 'android' ? -2 : 0,
  },
  SectionTitle: {
    fontSize: 16,
    color: 'rgba(37, 42, 50, 1)',
    marginLeft: 18,
    marginTop: 10,
  },
  AboveText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#fff',
    textAlign: 'center',
  },
  AboveContainer: {
    transform: [{translateX: -17.8}, {translateY: 8}],
  },
  AboveTextContainer: {
    borderRadius: 4,
    backgroundColor: 'rgba(229, 31, 28, 1)',
    flex: 1,
    width: '100%',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  avatarImage: {
    width: 18,
    height: 18,
  },
  WindArrow: {
    width: 8,
    height: 40,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 106, 105, 1)',
  },
  WindArrowH: {
    width: 8,
    height: 40,
    borderRadius: 100,
    backgroundColor: 'rgba(255, 106, 105, 1)',
  },
  ACXItemContainer: {
    height: 125,
    justifyContent: 'flex-end',
    marginTop: -110,
    transformOrigin: 'top center',
    position: 'absolute',
    top: 0,
  },
  ACXArrowContainer: {
    height: 110,
    marginTop: -50,
    justifyContent: 'flex-end',
    transformOrigin: 'top center',
  },
  ACYArrowContainer: {
    height: 95,
    width: 8,
    marginTop: -40,
    justifyContent: 'flex-end',
    transformOrigin: 'top center',
  },
  ACYItemContainer: {
    height: 110,
    justifyContent: 'flex-end',
    marginTop: -95,
    transformOrigin: 'top center',
    position: 'absolute',
    top: 0,
  },
  WindText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6b7583',
    textAlign: 'center',
  },
  WindTextTop: {
    width:'90%',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: 'rgba(20, 25, 35, 1)',
    textAlign: 'center',
    alignItems:'center'
  },
});

export default TimerAdd;
