import {
  Actionsheet,
  Box,
  Button,
  Center,
  Divider,
  Flex,
  HStack,
  Menu,
  Modal,
  Pressable,
  ScrollView,
  Spacer,
  Spinner,
  Toast,
  VStack,
  View,
} from 'native-base';
import {BlurView} from '@react-native-community/blur';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Dimensions, StyleSheet, ScrollView as RNScrollView, Platform,Text as AText, Image} from 'react-native';
import Text from '../../utils/Text';
import {useDispatch, useSelector} from 'react-redux';
import Power from './icon/Power.svg';
import ControlItem from './components/ControlItem';
import SettingItem from './components/SettingItem';
import TemperatureItem from './components/TemperatureItem';
import {ChillerControlShadow, controlShadow, ieqxDataFetch} from '../../services/Home/Home';
import Temperature from '../Scenes/Icon/Temperature.svg';
import Animated, {
  withTiming,
  useSharedValue,
  cancelAnimation,
  withRepeat,
  useAnimatedStyle,
  runOnJS,
  withSequence,
} from 'react-native-reanimated';
import Tippy from './icon/Tippy.svg';
import Plus from './icon/Plus.svg';
import Minus from './icon/Minus.svg';
import TimerButton from './icon/TimerButton.svg';
import TimerIcon from './Timer/TimerIcon.svg';
import TimerPlus from './Timer/TimerPlus.svg';
import TimerClose from './Timer/TimerClose.svg';
import {Slider} from '@miblanchard/react-native-slider';
import {
  convertTemperature,
  weekDay,
  settingConvert,
  settingConvertTian,
  modeType,
  modeTypeTian,
  funType,
  dataXNew,
  dataYNew,
} from '../../utils/util';
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
  PanGestureHandler,
  RefreshControl,
} from 'react-native-gesture-handler';
import {useNavigation} from '@react-navigation/native';
import {SwipeAction, Switch} from '@ant-design/react-native';
import {deleteRoomTimer, switchRoomTimer} from '../../services/Mine/Timer';
import * as _ from 'lodash';
import ErrorModal from '../Login/ErrorModal';
import {ModeIcon} from './Timer/TimerAdd';
import ChongTuModal from '../Scenes/ChongTuModal';
import ACX from './icon/ACX.svg';
import ACY from './icon/ACY.svg';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useTourGuideController} from 'rn-tourguide';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SettingItemHRv from './components/SettingItemHRv';
import TimerUpDown from '../HomeScreen/Timer/TimerUpDown.svg';
import FreshAirFanOn from './icon/FreshAirFanOn.png';
import FreshAirFanOff from './icon/FreshAirFanOff.png';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { parseLinkageModels } from '../../utils/ModeConflict';
import { Shadow } from 'react-native-shadow-2';
import LockR from './icon/lock-04.svg';
import Eco from './icon/SettingIcon/Eco.svg';
import EHeat from './icon/SettingIcon/EHeat.svg';
import Force from './icon/SettingIcon/Force.svg';
import Light from './icon/SettingIcon/Light.svg';
import Lock from './icon/SettingIcon/Lock.svg';
import Mute from './icon/SettingIcon/Mute.svg';
import Sleep from './icon/SettingIcon/Sleep.svg';
import FreshData from './icon/FreshData.svg';
import Star from '../../static/svg/star-06.svg';
import StarFilled from '../../static/svg/loading-03.svg';
import Atom from '../../static/svg/atom-02.svg';
import AtomFilled from '../../static/svg/line-chart-up-01.svg';
import { CurveContrl } from '../../utils/config';
const getNoneBlock = num => {
  const list = [];
  for (let i = 0; i < num; i++) {
    list.push(i);
  }
  return list;
};

function getPanelHeight(mode, e, windowHeight) {
  switch (mode) {
    case 0:
      return e.translationY + windowHeight;
    case 1:
      return e.translationY + windowHeight - 90;

    case 2:
      return e.translationY + windowHeight - 450;
    case 3:
      return e.translationY + 50;
    default:
      return 0;
  }
}

const ControlPanel = ({isTab,routes,selectedIndex,roomDetail,miniVWV,settingModelV2List}) => {

  const modelInfoStr = JSON.parse(roomDetail?.modelInfoStr || '{}');
  //idu状态
  const {iduStatus} = roomDetail;
  const conflictMode = roomDetail?.conflictMode || {};

  const extraInfoStr = JSON.parse(roomDetail?.extraInfoStr || '{}');
  
  const navigation = useNavigation();

  const getModeLength =()=>{
    if(miniVWV){
      return modelInfoStr?.settingModel
      ? Object.keys(modelInfoStr?.settingModel).length
      : 0
    }else{
      return modelInfoStr?.settingModelV2
      ? Object.keys(modelInfoStr?.settingModelV2).length
      : 0
    }
  }

  const modeLength = getModeLength();
  const noneBlock = getNoneBlock(7 - modeLength);
  const blockWidth = Dimensions.get('window').width * 0.25;

  const {homeScreenList, homeTimerList,pagerScrollEnabled ,tabIndex} = useSelector<{Control: {}}, any>(
    state => state.Control,
  );


  const {userPreferences, currentHouseId, houseUserList, userInfo,buttonList} =
    useSelector(state => state.Mine);

  const [isAdmin, setIsAdmin] = useState(false);

  const settingModelV2ListMore = miniVWV ? modelInfoStr?.settingModel : {
    ...settingModelV2List?.configValue,
    ...settingModelV2List?.hiddenValue
  };

  const isDisabledMode = (item) => {
    if (!settingModelV2List?.hiddenValue) return false;
    return Object.keys(settingModelV2List.hiddenValue).includes(item);
  };


  
  const [updatedButtonListNew,setUpdatedButtonListNew] =  useState({
    Light: true,
    Eco: true,
    EHeat: true,
    Mute: true,
    Sleep: true,
    Force: true,
    Fresh:true,
  });
 
  const [loading,setLoading] = useState(true);
  useEffect(()=>{
  
  
    setLoading(true)
    setLoading(false)
    dispatch({
        type: 'Control/updateState',
        payload: {pagerScrollEnabled: true},
      });
   
  },[selectedIndex,isTab,tabIndex])
  // 防抖动的锁定函数
    // useEffect(() => {
      
    //    setLoading(true);
       
      
    // }, []); // 只在首次挂载时运行



 
  useEffect(() => {
    setIsAdmin(false);
    houseUserList.forEach(item => {
      if (item.userId === userInfo.userId && item.isAdmin) {
        setIsAdmin(true);
      }
    });
  }, [houseUserList, userInfo]);

  const getTimerList = () => {
    if (Object.keys(homeTimerList).includes(roomDetail?.roomId?.toString())) {
      return homeTimerList[roomDetail?.roomId];
    } else {
      return [];
    }
  };
  //获取定时器
  // const [timerList, setTimerList] = useState([]); 
  let timerList = getTimerList();
  const [powerOn,setPowerOn] = useState();
  const dispatch = useDispatch();
  useEffect(()=>{
      setPowerOn(roomDetail.powerOn)
  },[roomDetail.powerOn])


  useEffect(() => {
    initRoomTimer(currentHouseId, roomDetail?.roomId);
    // setTimerList();
  }, []);

  const initRoomTimer = useCallback(
    _.debounce((houseId, roomId) => {
      dispatch({
        type: 'Control/initRoomTimer',
        payload: {
          houseId,
          roomId,
        },
      });
    }, 1000),
    [],
  );


  const switchTimer = (item, running) => {
    return switchRoomTimer(item?.timerId, !running)
      .then(res => {
        if (!res?.extensions?.success) {
          if (res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED') {
            setModalVisible(true);
            setselectItem(item);
            setRunningDe(running);
            setErrorMessagenew(res?.extensions?.errors[0].message);
          } else {
            setErrorVisible(true);
            setErrorMessage(res?.extensions?.errors[0]?.message);
          }
        }
        dispatch({
          type: 'Control/initRoomTimer',
          payload: {
            houseId: currentHouseId,
            roomId: roomDetail?.roomId,
          },
        });
        setTimeout(() => {
          setSwitchLoading(false);
        }, 1000);
      })
      .catch(e => {
        setTimeout(() => {
          setSwitchLoading(false);
        }, 1000);
  
      });
  };

  const [openTimerSheet, setOpenTimerSheet] = useState(false);

  const closeTimerSheet = () => {
    setOpenTimerSheet(false);
  };
  const [fan, setFan] = useState(null);
  const getFan =()=>{
    if(miniVWV){
      return parseInt(modelInfoStr?.fanSpeedModel?.max_value, 10) || 6
    }else{
      return extraInfoStr?.C_Tier == 5 ? 71: 3
    }
  }
  const fanMax = getFan();

  useEffect(() => { 
    console.log('roomDetail.fan',roomDetail.fan);
    
 
    setFan((roomDetail?.currentMode !== 'Wind' || roomDetail?.outerFactory !== 'Hangzhou')? roomDetail.fan: Math.max(1,roomDetail.fan));
  
   
    
  }, [roomDetail.fan]);

  const [hrvLock,setHrvLock] = useState(false);
  
  const HrvTimeOut = useRef(null);
   // 锁定函数
   const handleLockHrv = useCallback(() => {
    setHrvLock(true);
 
    // 清除之前的定时器
    if (HrvTimeOut.current) {
      clearTimeout(HrvTimeOut.current);
    }
 
    // 启动新的5秒定时器
    HrvTimeOut.current = setTimeout(() => {
    
      setHrvLock(false); // 强制解锁
     
      
    }, 10000);
 
    
  }, []);



  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  //0最小,1两排,2打开,3设置
  const [panelMode, setPanelMode] = useState(0);

  const safeArea = useSafeAreaInsets();
  const windowHeight = Dimensions.get('window').height - safeArea.top - 240;
  const windowWidth = Dimensions.get('window').width;

  const [immediate, setImmediate] = useState(false);
  const y = useSharedValue(windowHeight);


  const [isModalVisible, setModalVisible] = useState(false);

  const [ErrorMessagenew, setErrorMessagenew] = useState('');

  const [selectItem, setselectItem] = useState();
  const [runningDe, setRunningDe] = useState();
  const [openSlient,setOpenSlient] = useState(false);
  const [openSlientHen,setOpenSlientHen] = useState(false);
  const [selectedACX, setSelectedACX] = useState<number | null>(
    parseInt( iduStatus?.hor)-1,
  );
  const [ACXLoop, setACXLoop] = useState<boolean>(false);

  const ACXRotate = useSharedValue(dataXNew[roomDetail.fanX] || 0);

  const [selectedACY, setSelectedACY] = useState<number | null>(
    parseInt( iduStatus?.ver) -1,
  );
  const [RHVisible,setRHVisible] = useState(false);
 
  const [ChuLevel,setChuLevel] = useState(roomDetail?.iduStatus?.RH ? `L${Math.max(1,roomDetail?.iduStatus?.RH)}`:'L1');

  const [offHomeModal,setOffHomeModal] = useState(false);
  const [openStepModal,setOpenStepModal] = useState(false);
  const [openStepLockModal,setOpenStepLockModal] = useState(false);
  const [heatingLockMode, setHeatingLockMode] = useState(); // 新增状态来保存电加热模式的选择
  const [heatingMode, setHeatingMode] = useState(); // 新增状态来保存电加热模式的选择
  const [offModalType,setOffModalType] = useState(0);
  
  const [ACYLoop, setACYLoop] = useState<boolean>(true);
  const [ACYNumber, setACYNumber] = useState<boolean>(false);
  const [ACYNumberHen, setACYNumberHen] = useState<boolean>(false);
  const [switchLoading, setSwitchLoading] = useState<boolean>(false);

  //遥控锁
  const [LockMLocks,setLockMLocks] = useState(false);
  const [LockMLocksLock,setLockMLocksLock] = useState(false);

  //遥控锁
  const [LockRLocks,setLockRLocks] = useState(false);
  const [LockRLocksLock,setLockRLocksLock] = useState(false);

  const [airValve,setAirValve] = useState(false);   //风阀
  const [NegativeIonSterilization,setNegativeIonSterilization] = useState(false); // 负离子除菌
  const [IntelligentMultiConstant,setIntelligentMultiConstant] = useState(false); // 智能多恒

  const [ecoAUX,setEcoAUX] = useState(false);   //经济运行
  const [elecAUX,setElecAUX] = useState(false); // 电辅助加热
  const [silentAUX,setSilentAUX] = useState(false); // 静音
  const [forceAUX,setForceAUX] = useState(false);  //强劲
  const [sleepAUX,setSleepAUX] = useState(false); // 睡眠
  const [lightAUX,setLightAUX] = useState(); // 灯光
  const HrvTimeOutLock = useRef(null);
  const HrvTimeOutLockR = useRef(null);

  const [MoreLoadingHen,setMoreLoadingHen] = useState(false); // 智能多恒的loading
  const [extraInfoStrItem,setExtraInfoStrItem] = useState({});

  const [modeLockType,setModeLockType] = useState({'自动':false,
    '送风':false,
    '空调制冷':false,
    '空调制热':false,
    '除湿':false,
    '地暖':false,
    '制热+地暖':false,});

  const ACYRotate = useSharedValue(dataYNew[roomDetail.fanY] || 0);
  const getWindTitleX = () => {
    if (selectedACX === null) {
      return '无';
    }
    return selectedACX === -1 ? '自动风' :  selectedACX === 7? '无效风': `风向${selectedACX + 1}`;
  };

  const getWindTitleY = () => {
    if (selectedACY === null) {
      return '无';
    }
    return selectedACY === -1 ? '自动风' : selectedACY === 5  ?'无效风': `风向${selectedACY + 1}`;
  };
// 锁定函数
   const handleLockLockM = useCallback(() => {
    setLockMLocksLock(true);
 
    // 清除之前的定时器
    if (HrvTimeOutLock.current) {
      clearTimeout(HrvTimeOutLock.current);
    }
 
    // 启动新的5秒定时器
    HrvTimeOutLock.current = setTimeout(() => {
    
      setLockMLocksLock(false); // 强制解锁
      console.log('解除遥控锁');
      
    }, 10000);
 
    
  }, []);
  const handleLockLockR = useCallback(() => {
    setLockRLocksLock(true);
 
    // 清除之前的定时器
    if (HrvTimeOutLockR.current) {
      clearTimeout(HrvTimeOutLockR.current);
    }
 
    // 启动新的5秒定时器
    HrvTimeOutLockR.current = setTimeout(() => {
    
      setLockRLocksLock(false); // 强制解锁
      console.log('解除模式锁');
      
    }, 10000);
 
    
  }, []);
 
  useEffect(()=>{
    if(modelInfoStr?.lock_M && !LockRLocksLock){
        setLockRLocks(roomDetail?.iduStatus?.AuxFun__lock_M?.toString() !== modelInfoStr?.lock_M['无锁定']?.toString())
      }
  },[roomDetail?.iduStatus,LockRLocksLock])
  useEffect(() => {
    if(ACYNumber){
      if(selectedACY>=0){
        controlShadow({
          gatewaySn: roomDetail.snCode.toString(),
          deviceSn: roomDetail.iduNames.join(','),
          swing_lon: selectedACY+2,
        });
      
       
        setACYNumber(false)
      }
    }
    if(selectedACY === -1){
      setOpenSlient(true);
      ACYRotate.value = withTiming(0, {
        duration: 500,
      });
      // 启动动画
      setTimeout(()=>{
        ACYRotate.value = withRepeat(
          withTiming(-90, { duration: 1000 }), // 旋转到 dataYNew[1]
          -1, // 无限循环
          true // 来回摆动
        ); // 将动画赋值给共享值
      },1000)
    }else{
      setOpenSlient(false);
    }
   
  }, [selectedACY]);

  useEffect(()=>{
    if(ACYNumberHen){
    if(selectedACX>=0){
      controlShadow({
        gatewaySn: roomDetail.snCode.toString(),
        deviceSn: roomDetail.iduNames.join(','),
        swing_lat: selectedACX+2,
      });
   
      setACYNumberHen(false)
    }
  }
  if(selectedACX === -1){
    setOpenSlientHen(true);
    ACXRotate.value = withTiming(30, {
      duration: 500,
    });
      // 启动动画
      setTimeout(()=>{
        ACXRotate.value = withRepeat(
          withTiming(-30, { duration: 800 }), // 旋转到 dataYNew[1]
          -1, // 无限循环
          true // 来回摆动
        ); // 将动画赋值给共享值
      },1000)
  }else{
    setOpenSlientHen(false);
  }
  },[selectedACX])

   useEffect(() => {
  
   
      setSelectedACY(parseInt( iduStatus?.ver)?parseInt(iduStatus?.ver)-2:0);

   
      
      if(parseInt(iduStatus?.ver)-2 !== -1){
        ACYRotate.value = dataYNew[iduStatus?.ver-2] || 0
      }
    
   
  }, [iduStatus?.ver]);

  useEffect(() => {
   
      setSelectedACX(parseInt( iduStatus?.hor)?parseInt(iduStatus?.hor)-2:0);
      const temp = iduStatus?.hor;
      if(parseInt(iduStatus?.hor)-2 !== -1){
        ACXRotate.value = dataXNew[iduStatus?.hor -2] || 0;
      }
  }, [iduStatus?.hor]);

  

 
  const handlePanEndA = e => {
    if (e.translationY < -100) {
      y.value = immediate ? windowHeight - 450 : withTiming(windowHeight - 450, {
        duration: 200,
      });
      setPanelMode(2);
    } else if (e.translationY < -40) {
      y.value = immediate ? windowHeight - 90 : withTiming(windowHeight - 90, {
        duration: 200,
      });
      setPanelMode(1);
    } else {
      y.value = immediate ? windowHeight : withTiming(windowHeight, {
        duration: 200,
      });
      setPanelMode(0);
    }

    if (immediate) {
      setImmediate(false);
    }
  };


 const handlePanEndB = e => {
  if (e.translationY < -40) {
    y.value = immediate ? windowHeight - 450 : withTiming(windowHeight - 450, {
      duration: 200,
    });
    setPanelMode(2);
  } else if (e.translationY > 40) {
    y.value = immediate ? windowHeight : withTiming(windowHeight, {
      duration: 200,
    });
    setPanelMode(0);
  } else {
    y.value = immediate ? windowHeight - 90 : withTiming(windowHeight - 90, {
      duration: 200,
    });
    setPanelMode(1);
  }

  if (immediate) {
    setImmediate(false);
  }
};


  const handlePanEndC = e => {
    if (e.translationY > 350) {
      y.value = immediate ? windowHeight : withTiming(windowHeight, {
        duration: 200,
      });
      setPanelMode(0);
    } else if (e.translationY > 40) {
      y.value = immediate ? windowHeight - 90 : withTiming(windowHeight - 90, {
        duration: 200,
      });
      setPanelMode(1);
    } else {
      y.value = immediate ? windowHeight - 450 : withTiming(windowHeight - 450, {
        duration: 200,
      });
      setPanelMode(2);
    }
  };

  const handlePanEndD = e => {
    if (e.translationY > 500) {
      y.value = immediate ? windowHeight : withTiming(windowHeight, {
        duration: 200,
      });
      setPanelMode(0);
    } else if (e.translationY > 40) {
      y.value = immediate ? windowHeight - 90 : withTiming(windowHeight - 90, {
        duration: 200,
      });
      setPanelMode(1);
    } else {
      y.value = immediate ? 50 : withTiming(50, {duration: 200});
      setPanelMode(3);
    }
  };

  const handlePanEndE = e => {
    if (e.translationY > 500) {
      y.value = immediate ? windowHeight : withTiming(windowHeight, {
        duration: 200,
      });
      setPanelMode(0);
    } else if (e.translationY > 40) {
      y.value = immediate ? windowHeight - 90 : withTiming(windowHeight - 90, {
        duration: 200,
      });
      setPanelMode(1);
    } else {
      y.value = immediate ? 50 : withTiming(50, {duration: 200});
      setPanelMode(4);
    }
  };
  useEffect(() => {
    if( panelMode !== 0 && panelMode !== 1 ){
      dispatch({
          type: 'Control/updateState',
          payload: {pagerScrollEnabled: false},
        });
    }else{
      dispatch({
        type: 'Control/updateState',
        payload: {pagerScrollEnabled: true},
      });
    }
  }, [panelMode]);
  const pan = Gesture.Pan()
    .activeOffsetY([-10, 10])
    .shouldCancelWhenOutside(false)
    .onChange(e => {
      const height = getPanelHeight(panelMode, e, windowHeight);
      switch (panelMode) {
        case 0:
          if (e.translationY < 50 && e.translationY > -500) {
            y.value = height;
          }
          break;
        case 1:
          if (e.translationY < 140 && e.translationY > -450) {
            y.value = height;
          }
          break;
        case 2:
          if (e.translationY < 460 && e.translationY > -90) {
            y.value = height;
          }
          break;
        case 3:
          if (e.translationY > 0) {
            y.value = height;
          }
          break;
        case 4:
          if (e.translationY > 0) {
            y.value = height;
          }
         
          break;
        default:
          return;
      }
    })
    .onEnd(e => {
      switch (panelMode) {
        case 0:
       
          
          handlePanEndA(e);
          break;
        case 1:
          handlePanEndB(e);
          break;
        case 2:
          handlePanEndC(e);
          break;
        case 3:
          handlePanEndD(e);
          break;
        case 4:
       
          handlePanEndD(e);
        default:
          return;
      }
    })
    .runOnJS(true);
    const changeButtonList = (c, mode) => {
      // 如果 c 为 false，则将所有按钮设为 true
      if (!c) {
        let updatedButtonList = { ...updatedButtonListNew };
        const hasOtherTrue = Object.keys(updatedButtonListNew).some(
          key => key !== mode && updatedButtonListNew[key] === false
        );
    
        if (hasOtherTrue) {
          // 只把当前 mode 设为 false
          updatedButtonList = {
            ...buttonList,
            [mode]: true,
          };
        } else {
          // 全部设为 false
          updatedButtonList = Object.keys(updatedButtonListNew).reduce((acc, key) => {
            acc[key] = false;
            return acc;
          }, {});
        }
        // const updatedButtonList = Object.keys(buttonList).reduce((acc, key) => {
        //   acc[key] = false;
        //   return acc;
        // }, {});
        setUpdatedButtonListNew(updatedButtonList)
        dispatch({
          type: 'Mine/updateState',
          payload: {
            buttonList: updatedButtonList
          }
        });
      } 
      // 如果 c 为 true，则只将 mode 对应的按钮设为 false，其他设为 true
      else {
        const updatedButtonList = Object.keys(buttonList).reduce((acc, key) => {
          acc[key] = key === mode ? false : true;
          return acc;
        }, {});
        setUpdatedButtonListNew(updatedButtonList)
        dispatch({
          type: 'Mine/updateState',
          payload: {
            buttonList: updatedButtonList
          }
        });
      }
    };
  const changeSetting = (mode: string, checked: boolean) => {
    
    const modeTable = {
      Eco: 'aux_eco',
      EHeat: 'aux_elec',
      Force: 'aux_force',
      Light: 'aux_light',
      Mute: 'aux_silent',
      Sleep: 'aux_sleep',
      WindX: 'aux_swingi',
      WindY: 'aux_swingo',
      Fresh:'fresh',
    };
    const fun = {
      ecoModel: 'AuxFun__eco',
      elecModel: 'AuxFun__elec',
      forceModel: 'AuxFun__force',
      lightModel: 'AuxFun__light',
      muteModel: 'AuxFun__silent',
      sleepModel: 'AuxFun__sleep',
      swingInModel: 'AuxFun__swingi',
      swingOutModel: 'AuxFun__swingo',
      fresh:'fresh',
    };
    if(mode === 'WindX'){
      handleTabPress("HWind")
    }else if(mode === 'WindY'){
      handleTabPress("ZWind")
    }
    try {
      const params = {
        gatewaySn: roomDetail.snCode.toString(),
        deviceSn: roomDetail.iduNames.join(','),
      };
      const value = checked
        ? modelInfoStr[funType[mode]]?.off
        : modelInfoStr[funType[mode]]?.on;

      params[modeTable[mode]] = parseInt(value, 10);

      homeScreenList.forEach(item => {
        if (item.roomId === roomDetail?.roomId && item.iduStatus) {
          item.iduStatus[fun[funType[mode]]] = value;
        }
      });
      dispatch({
        type: 'Control/updateState',
        payload: {homeScreenList},
      });
      controlShadow(params);
    
    } catch (e) {
  
    }
  };

  const changeTemp = useCallback(
    _.debounce(async (value, mode) => {
      try {
        let params = {
          gatewaySn: roomDetail.snCode.toString(),
          deviceSn: roomDetail.iduNames.join(','),
        
        };
        params[mode] = (mode === 'hrv_state' ?value: mode === 'aux_eco'?(value?0:1) : parseFloat(value));
        homeScreenList.forEach(item => {
          if (item.roomId === roomDetail?.roomId ) {
           
            roomDetail.iduStatus = roomDetail.iduStatus || {}
            roomDetail.iduStatus[mode] = value
          }
        });
       
        dispatch({
          type: 'Control/updateState',
          payload: {homeScreenList},
        });
        controlShadow(params).then(res => {
        
          handleLockHrv();
        });
    
      } catch (error) {
        console.error('接口调用失败:', error);
      }
    }, 300), 
    [] 
  );

  const changeMode = (mode: string) => {
   
    if(mode === 'RH'){
   
      setRHVisible(true);
      y.value = withTiming(50, {
        duration: 200,
      });
    }else if(roomDetail?.deviceType === 'HRV'){
      setRHVisible(false)
      y.value = withTiming(windowHeight - 90, {
        duration: 200,
      });
      setPanelMode(1);
    }else{
      setRHVisible(false)
      //最开始的方式
      // y.value = withTiming(windowHeight-450, {
      //   duration: 200,
      // });
      //小缩动
      // y.value = withTiming(windowHeight - 90, {
      //   duration: 200,
      // });
      // setPanelMode(1);
    }
    if (panelMode === 3 || panelMode === 4) {
      y.value = withTiming(windowHeight - 90, {
        duration: 200,
      });
      setPanelMode(1);
    }
    try {
      let modeValue = -1;
      Object.keys(modeType).forEach(key => {
        if (modeType[key].mode === mode) {
          modeValue = settingModelV2ListMore[key];
        }
      });
      const params = {
        gatewaySn: roomDetail.snCode.toString(),
        deviceSn: roomDetail.iduNames.join(','),
        mode: parseInt(modeValue, 10),
      };
      if (modeValue !== -1) {
        controlShadow(params);
        if (mode === 'Dry') {
          handleTabPress('clickCS')
          setFan(1);
        }
      
      }
    } catch (e) {
     
    }
  };

  const getRoomTemp = () => {
    if (!iduStatus?.T_room) {
      return ' -';
    }
    if (userPreferences?.temperatureUnit === 'f') {
      return convertTemperature(parseInt(iduStatus?.T_room, 10), 'f', '1.0');
    } else {
      return parseInt(iduStatus?.T_room, 10);
    }
  };

  const renderTimerInfo = item => {
    let temp = null;
    if (item?.configInfo?.telemetry?.temperature) {
      temp =
        userPreferences?.temperatureUnit === 'f'
          ? convertTemperature(
              item.configInfo.telemetry.temperature,
              'f',
              userPreferences?.temperatureUnitScale,
            )
          : item.configInfo.telemetry.temperature;
    }

    let mode = null;
    if (
      item?.configInfo?.telemetry?.mode !== null &&
      item?.configInfo?.telemetry?.mode !== undefined &&
      modelInfoStr?.settingModel
    ) {
      Object.keys(modelInfoStr?.settingModel).forEach(key => {
        if (
          item?.configInfo?.telemetry?.mode?.toString() ===
          modelInfoStr?.settingModel[key]?.toString()
        ) {
          mode = modeType[key].mode;
        }
      });
    }else{
      Object.keys(conflictMode).forEach(key => {
        if (
          item?.configInfo?.telemetry?.mode?.toString() ===
          conflictMode[key]?.toString()
        ) {
          mode = modeType[key].mode;
        }
      });
    }

    let timerStr = `${item?.startTime}-${item?.endTime}`;
    if (item?.timeType === '1') {
      timerStr = `${item?.startTime}`;
    } else if (item?.timeType === '2') {
      timerStr = `${item?.endTime}`;
    }

    return {temp, mode, timerStr};
  };

  const handleDelete = item => {
    deleteRoomTimer(item?.timerId).then(res => {
      if (res?.extensions?.success) {
        dispatch({
          type: 'Control/initRoomTimer',
          payload: {
            houseId: currentHouseId,
            roomId: roomDetail?.roomId,
          },
        });
      } else {
        setErrorVisible(true);
        setErrorMessage(res?.extensions?.errors[0]?.message);
      }
    });
  };

  const [refresh, setRefresh] = useState(false);
  const {
    eventEmitter, // an object for listening some events
  } = useTourGuideController();
  const handleOnStepChange = step => {

    if (step?.order === 5) {
      y.value = withTiming(windowHeight - 450, {
        duration: 200,
      });
      setPanelMode(2);
    }
  };
  React.useEffect(() => {
    if (eventEmitter) {
      eventEmitter.on('stepChange', handleOnStepChange);
    }
    return () => {
      if (eventEmitter) {
        eventEmitter.off('stepChange', handleOnStepChange);
      }
    };
  }, []);
  useEffect(() => {
    const newVal = roomDetail?.iduStatus?.AuxFun__eco == 1;
    if (ecoAUX !== newVal) {
      setEcoAUX(newVal);
      // changeButtonList(newVal,'Eco')
      updateFunction()
    }
  }, [roomDetail?.iduStatus?.AuxFun__eco]);

  useEffect(() => {
    const newVal = roomDetail?.iduStatus?.AuxFun__silent == 1;
  
    
    if (silentAUX !== newVal ) {
      setSilentAUX(newVal);
      // changeButtonList(newVal,'Mute')
      updateFunction()
    }
  }, [roomDetail?.iduStatus?.AuxFun__silent]);
  useEffect(() => {
    const newVal = roomDetail?.iduStatus?.AuxFun__sleep == 1;
    console.log("当前的旧址",sleepAUX,newVal);
    if (sleepAUX !== newVal ) {
      setSleepAUX(newVal);
      // changeButtonList(newVal,'Sleep')
      updateFunction()
    }
  }, [roomDetail?.iduStatus?.AuxFun__sleep]);

  useEffect(() => {
    const newVal = roomDetail?.iduStatus?.AuxFun__force == 1;
  
    if (forceAUX !== newVal ) {
      setForceAUX(newVal);
      // changeButtonList(newVal,'Mute')
      updateFunction()
    }
  }, [roomDetail?.iduStatus?.AuxFun__force]);
  useEffect(() => {
    const newVal = roomDetail?.iduStatus?.fresh == 1;
  
    if (elecAUX !== newVal ) {
      setElecAUX(newVal);
      // changeButtonList(newVal,'Sleep')
      updateFunction()
    }
  }, [roomDetail?.iduStatus?.fresh]);

  useEffect(() => {
    const newVal = roomDetail?.iduStatus?.AuxFun__light == 1;
  
    if (lightAUX !== newVal ) {
      setLightAUX(newVal);
      // changeButtonList(newVal,'Mute')
      updateFunction()
    }
  }, [roomDetail?.iduStatus?.AuxFun__light]);
  const updateFunction = async()=>{
    let updatedButtonList = {
      Light: true,
      Eco: true,
      EHeat: true,
      Mute: true,
      Sleep: true,
      Force: true
    };
    // 根据各字段判断并更新按钮的状态
    const conditionMap = {
      "AuxFun__elec": "EHeat",
      "AuxFun__sleep": "Sleep",
      "AuxFun__eco": "Eco",
      "AuxFun__force": "Force",
      "AuxFun__light": "Light",
      "AuxFun__silent": "Mute",
    };
    // 标志变量，用于判断是否有任何按钮被设置为 false
    let anyButtonSetToFalse = false;
    // 遍历判断字段值，如果某个字段为 "1"，则对应按钮设置为 false
    await Object.keys(conditionMap).forEach(key => {
      if (roomDetail?.iduStatus && roomDetail?.iduStatus[key] == 1) {
        updatedButtonList[conditionMap[key]] = false;
        anyButtonSetToFalse = true; // 标志变量更新为 true
      }
    });
    // 如果没有任何按钮被设置为 false，则将所有按钮设为 false
    if (!anyButtonSetToFalse) {
      await Object.keys(updatedButtonList).forEach(button => {
        updatedButtonList[button] = false;
      });
    }
    await setUpdatedButtonListNew(updatedButtonList)
    // 默认 dispatch 调用
    await dispatch({
      type: 'Mine/updateState',
      payload: {
        buttonList: updatedButtonList
      }
    });
  }
  useEffect(()=>{
   
    

   
    if(roomDetail?.iduStatus){
      setChuLevel(roomDetail?.iduStatus?.RH ? `L${Math.max(1,roomDetail?.iduStatus?.RH)}`:'L1')
    }
   
   
    if(modelInfoStr?.lock_M && !LockRLocksLock){
      if(roomDetail?.iduStatus?.AuxFun__lock_M?.toString() ===
      modelInfoStr?.lock_M?.['锁定制冷']?.toString()){ // 锁定制热、地暖、地暖+炙热
        const modeName = {
          '自动':false,
          '送风':false,
          '空调制冷':false,
          '空调制热':true,
          '除湿':false,
          '地暖':true,
          '制热+地暖':true,
        };
        setModeLockType(modeName)
      }else if(roomDetail?.iduStatus?.AuxFun__lock_M?.toString() ===
      modelInfoStr?.lock_M?.['锁定制热']?.toString()){ // 自动、制冷、送风、除湿
        const modeName = {
          '自动':true,
          '送风':true,
          '空调制冷':true,
          '空调制热':false,
          '除湿':true,
          '地暖':false,
          '制热+地暖':false,
        };
        setModeLockType(modeName)
      }else {
        const modeName = {
          '自动':false,
          '送风':false,
          '空调制冷':false,
          '空调制热':false,
          '除湿':false,
          '地暖':false,
          '制热+地暖':false,
        };
        setModeLockType(modeName)
      }
    }
   
  },[roomDetail?.iduStatus,LockRLocksLock])

  useEffect(()=>{
    if(modelInfoStr?.lock_R && !LockMLocksLock){
        setLockMLocks(roomDetail?.iduStatus?.AuxFun__lock_R?.toString() === modelInfoStr?.lock_R?.on?.toString())
      }
  },[roomDetail?.iduStatus,LockMLocksLock])

  useEffect(()=>{
  
    if(roomDetail?.iduStatus?.extraInfo){
      setExtraInfoStrItem(JSON.parse(roomDetail?.iduStatus?.extraInfo))
    }
  },[roomDetail?.iduStatus])

  const [MineTestingSum, setMineTestingSum] = useState({
    TimerList: 0,
    TimerListAdd:0,
    TimerAddList:0,
    clickCS:0,
    HWind:0,
    ZWind:0,
    TimerListSwitch:0,
    More:0,
    Wind:0,

    TimerAdd: 0,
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
 

const startYAnimation = () => {
  ACYRotate.value = withRepeat(
    withSequence(
      withTiming(0, { duration: 500 }),     // 先到 0 度
      withTiming(-90, { duration: 1000 })   // 再到 -90 度
    ),
    -1, // 无限循环
    true // 来回往复
  );
};

const switchButtoon = () => {
  if (!openSlient) {
    setOpenSlient(true);

    // UI 优先
    setSelectedACY(-1);

    // 一步到位：直接循环动画（不再 setTimeout）
    startYAnimation();

    // 异步执行接口调用
    setTimeout(() => {
      controlShadow({
        gatewaySn: roomDetail.snCode.toString(),
        deviceSn: roomDetail.iduNames.join(','),
        swing_lon: 1,
      });
    }, 0);

  } else {
    // 停止动画
    setOpenSlient(false);
    cancelAnimation(ACYRotate);
    ACYRotate.value = withTiming(-45, { duration: 750 });

    // 异步调用接口
    setTimeout(() => {
      controlShadow({
        gatewaySn: roomDetail.snCode.toString(),
        deviceSn: roomDetail.iduNames.join(','),
        swing_lon: 4,
      });
    }, 0);

    setSelectedACY(2);
  }
};


const startHenAnimation = () => {
  ACXRotate.value = withRepeat(
    withSequence(
      withTiming(30, { duration: 500 }),   // 先到 30deg
      withTiming(-30, { duration: 800 })   // 再到 -30deg
    ),
    -1, // 无限循环
    true // 来回
  );
};


 const switchButtoonHen = () => {
  if (!openSlientHen) {
    setOpenSlientHen(true);
    setSelectedACX(-1);

    // 一步到位，直接循环动画
    startHenAnimation();

    // 异步发请求
    setTimeout(() => {
      controlShadow({
        gatewaySn: roomDetail.snCode.toString(),
        deviceSn: roomDetail.iduNames.join(','),
        swing_lat: 1,
      });
    }, 0);

  } else {
    // 停止动画
    setOpenSlientHen(false);
    cancelAnimation(ACXRotate);
    ACXRotate.value = withTiming(-10, { duration: 500 });

    setTimeout(() => {
      controlShadow({
        gatewaySn: roomDetail.snCode.toString(),
        deviceSn: roomDetail.iduNames.join(','),
        swing_lat: 4,
      });
    }, 0);

    setSelectedACX(2);
  }
};


 
  useEffect(()=>{
    if(roomDetail.currentMode === 'RH'){
      setRHVisible(true);
  
    }else{
      setRHVisible(false);
    }
  },[roomDetail.currentMode])

  useEffect(()=>{
    setChuLevel(roomDetail?.iduStatus?.RH ? `L${Math.max(1,roomDetail?.iduStatus?.RH)}`:'L1')
  },[roomDetail?.iduStatus?.RH])

  const getModeTypeIcon = props => {
    return (
        <Pressable {...props}>
            <Box
                h={52}
                minWidth="260"
                mt={1}
                rounded={16}
                backgroundColor="#fff"
                fontSize={16}
                color={'rgba(37, 42, 50, 1)'}
                borderWidth={1} // 设置边框宽度
                borderColor="gray.300" // 设置边框颜色为灰色
            >
                <HStack ml="1.5" justifyContent="space-between" alignItems="center" h="100%">
                    <Center h={52} ml={4}>
                        <Text style={{
                            fontSize: 16,
                            fontFamily: 'PingFang SC',
                            paddingLeft: 2,
                            color:'#000'
                        }}>
                            {heatingMode} {/* 显示电加热模式 */}
                        </Text>
                    </Center>
                    <Center h={52} mr={6}>
                        <MaterialCommunityIcons
                            name={'chevron-down'}
                            color={'#000'}
                            size={24}
                        />
                    </Center>
                </HStack>
            </Box>
        </Pressable>
    );
};
const getModeTypeLockIcon = props => {
  return (
      <Pressable {...props}>
          <Box
              h={52}
              minWidth="260"
              mt={1}
              rounded={16}
              backgroundColor="#fff"
              fontSize={16}
              color={'rgba(37, 42, 50, 1)'}
              borderWidth={1} // 设置边框宽度
              borderColor="gray.300" // 设置边框颜色为灰色
          >
              <HStack ml="1.5" justifyContent="space-between" alignItems="center" h="100%">
                  <Center h={52} ml={4}>
                      <Text style={{
                          fontSize: 16,
                          fontFamily: 'PingFang SC',
                          paddingLeft: 2,
                          color:'#000'
                      }}>
                          {heatingLockMode} {/* 显示电加热模式 */}
                      </Text>
                  </Center>
                  <Center h={52} mr={6}>
                      <MaterialCommunityIcons
                          name={'chevron-down'}
                          color={'#000'}
                          size={24}
                      />
                  </Center>
              </HStack>
          </Box>
      </Pressable>
  );
};
  const temp = ()=>{
    return (
        <View>
              <Center pt={2} pb={2}>
                <Box
                  height={'4px'}
                  bg={'rgba(227, 232, 239, 1)'}
                  width={'40px'}
                  rounded={'full'}
                />
              </Center>
              <Flex
                mt={-2}
                flexDirection={'row'}
                flexWrap={'wrap'}
                justifyContent={'flex-start'}>
                   {
                    roomDetail?.deviceType === 'HRV' &&
                    <ControlItem
                      name="新风"
                      mode="XinWind"
                      currentMode={
                        panelMode === 4 ? 'XinWind' : roomDetail.currentMode
                      }
                      disabled={roomDetail.iduState === '0' || false}
                      powerOn={powerOn}
                      roomDetail={roomDetail}
                      onPress={() => {
                    
                        if (panelMode === 4) {
                          y.value = withTiming(windowHeight - 90, {
                            duration: 200,
                          });
                          setPanelMode(1);
                        } else {
                          setPanelMode(4);
                          y.value = withTiming(windowHeight - 450, {duration: 200});
                        }
                      }}
                    />
                  }
                {settingModelV2ListMore && Object.keys(settingModelV2ListMore).length > 0 &&
                  Object.keys(settingModelV2ListMore).map(item => {
                    // const itemInfo = settingConvert(item);
                    const itemInfo = roomDetail?.deviceType === 'TFDS'? settingConvertTian(item): settingConvert(item);
                    const isDisabled = isDisabledMode(item);
  
                    return (
                      itemInfo && (
                        <ControlItem
                          key={roomDetail.iduName + itemInfo.name}
                          roomId={roomDetail.roomId}
                          roomDetail={roomDetail}
                          currentMode={
                            panelMode === 4?'XinWind': panelMode === 3 ? 'Setting' :  roomDetail.currentMode
                          }
                          changeMode={changeMode}
                          name={itemInfo.name}
                          mode={itemInfo.mode}
                          powerOn={powerOn}
                          disabled={roomDetail.iduState === '0' || isDisabled || modeLockType[itemInfo?.name]}
                        />
                      )
                    );
                  })}
                  {
                    roomDetail?.deviceType !== 'HRV' &&
                    <ControlItem
                      name="更多"
                      mode="Setting"
                      roomDetail={roomDetail}
                      currentMode={
                        panelMode === 3 ? 'Setting' : roomDetail.currentMode
                      }
                      disabled={roomDetail.iduState === '0' || false  }
                      powerOn={powerOn}
                      onPress={() => {
                        handleTabPress("More")
                        if (panelMode === 3) {
                          y.value = withTiming(windowHeight - 90, {
                            duration: 200,
                          });
                          setPanelMode(1);
                        } else {
                          setPanelMode(3);
                          y.value = withTiming(50, {duration: 200});
                        }
                      }}
                    />
                  }
                
                {noneBlock.map((value, index) => (
                  <Box h={90} width={blockWidth} key={value + 'noneBlock'} />
                ))}
              </Flex>
            </View>
    );
  }
  const getModeStatusIcon = props => {
    return (
      <Pressable {...props}>
        <HStack h={'18px'} alignItems={'center'}>
          
          <Center ml={1}>
            <Text style={style.ModeSheetSubText}>{`${ChuLevel}等级`}</Text>
          </Center>
          <TimerUpDown />
        </HStack>
      </Pressable>
    );
  };

  const submitLockR = ()=>{
    if(offModalType === 0) { //遥控锁的控制
      try {
        const params = {
          gatewaySn: roomDetail.snCode.toString(),
          deviceSn: roomDetail.iduNames.join(','),
        };
        const value = LockMLocks === true 
          ? modelInfoStr["lock_R"]?.off
          : modelInfoStr["lock_R"]?.on;
  
        params["lock_R"] = parseInt(value);
  
        homeScreenList.forEach(item => {
          if (item.roomId === roomDetail?.roomId && item.iduStatus) {
            item.iduStatus["AuxFun__lock_R"] = value;
           
          }
        });
        dispatch({
          type: 'Control/updateState',
          payload: {homeScreenList},
        });
      
        setOffHomeModal(false)
        setLockMLocks(parseInt(value)===1)
        console.log(params);
        
        controlShadow(params).then(res=>{
          handleLockLockM()
        });
  
      } catch (e) {
       
      }
    }else{
      const params = {
        gatewaySn: roomDetail.snCode.toString(),
        deviceSn: roomDetail.iduNames.join(','),
      };
      const value = modelInfoStr["lock_M"]?.[heatingMode]
      params["lock_M"] = parseInt(value);

      homeScreenList.forEach(item => {
        if (item.roomId === roomDetail?.roomId && item.iduStatus) {
          item.iduStatus["AuxFun__lock_M"] = value;
         
        }
      });
      dispatch({
        type: 'Control/updateState',
        payload: {homeScreenList},
      });
   
      setOffHomeModal(false)
      setLockRLocks(true);
      controlShadow(params).then(res=>{
        handleLockLockR();
        if(heatingMode === '锁定制冷') {
          const modeName = {
            '自动':false,
            '送风':false,
            '空调制冷':false,
            '空调制热':true,
            '除湿':false,
            '地暖':true,
            '制热+地暖':true,
          };
          setModeLockType(modeName)
        }else{
          const modeName = {
            '自动':true,
            '送风':true,
            '空调制冷':true,
            '空调制热':false,
            '除湿':true,
            '地暖':false,
            '制热+地暖':false,
          };
          setModeLockType(modeName)
        }
      });
    }
  }
  const contrlModeLock = ()=>{
    if(roomDetail?.iduStatus?.AuxFun__lock_M?.toString() !==
    modelInfoStr?.lock_M['无锁定']?.toString()){

      const params = {
        gatewaySn: roomDetail.snCode.toString(),
        deviceSn: roomDetail.iduNames.join(','),
      };
      const value = modelInfoStr["lock_M"]?.['无锁定']
      params["lock_M"] = parseInt(value);

      homeScreenList.forEach(item => {
        if (item.roomId === roomDetail?.roomId && item.iduStatus) {
          item.iduStatus["AuxFun__lock_M"] = value;
         
        }
      });
      dispatch({
        type: 'Control/updateState',
        payload: {homeScreenList},
      });
     
      setOffHomeModal(false)
      setLockRLocks(false);
      controlShadow(params).then(res=>{
        handleLockLockR();
        const modeName = {
          '自动':false,
          '送风':false,
          '制冷':false,
          '制热':false,
          '除湿':false,
          '地暖':false,
          '制热+地暖':false,
        };
        setModeLockType(modeName)
      });
    }else{
      console.log("当前的模式",roomDetail.currentMode);
      if(['Heat','WarmHeat','Warm'].includes(roomDetail.currentMode)){
          setHeatingMode('锁定制热'); // 保存选择
      }else{
          setHeatingMode('锁定制冷'); // 保存选择
      }  
    
      setOpenStepModal(true)
    }
  }

  const contrlLock = ()=>{
    setOpenStepLockModal(true)
  }
  const jumpToMoreFuction = ()=>{
    dispatch({
      type: 'Control/updateState',
      payload:{
        roomMoreDetails:roomDetail
      }
    })
    navigation.navigate('MoreFunctionContrl')
  }

  const famV2 = ['自动',
    '高',
    '中',
    '低'
  ]

  useEffect(() => {
    if (immediate) {
      y.value = windowHeight;
 
      setImmediate(false);
      
   
    }
  }, []);
const animatedStyleVer = useAnimatedStyle(() => {
  return {
    transform: [
      {
        rotateZ: selectedACY === 5 
          ? '0deg' 
          : `${ACYRotate.value}deg`, // 注意要转成字符串 + 单位
      },
    ],
  };
});
const animatedStyleHor = useAnimatedStyle(() => {
  return {
    transform: [
      {
        rotateZ: selectedACX === 7 
          ? '0deg' 
          : `${ACXRotate.value}deg`, // 注意要转成字符串 + 单位
      },
    ],
  };
});
  useEffect(() => {
    // 设置初始位置
    // initialPosition.value = windowHeight;
    y.value = windowHeight;
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{
        translateY: immediate ? windowHeight : y.value
      }]
    };
  });

  const handleSwipe = (event) => {
    const { translationX, state } = event.nativeEvent;
    if (state === 5) { // 手势结束
      if (translationX < -10 &&  selectedIndex < routes.length - 1) {
        // 向左滑，下一页
        console.log('向左滑，下一页');
        dispatch({
          type: 'Control/updateState',
          payload: {tabIndex: selectedIndex + 1},
        })
        
      } else if (translationX > 10 && selectedIndex > 0) {
        // 向右滑，上一页
        console.log('向右滑，上一页');
        dispatch({
          type: 'Control/updateState',
          payload: {tabIndex: selectedIndex - 1},
        })
      }
    }
  };
  return (
    <Box mt={-1} h={'full'} overflowY={'visible'}>
      {
        loading &&  <Center  h={'full'}>
          <Spinner color="rgba(229, 31, 28, 1)" />
        </Center>
      }
      {
         <VStack w={'full'}>
              
        <RNScrollView
          scrollEnabled={pagerScrollEnabled}
          refreshControl={
            <RefreshControl
              refreshing={refresh}
              onRefresh={() => {
                dispatch({type: 'Control/refreshRoomStatus'});
                setRefresh(true);
                setTimeout(() => {
                  setRefresh(false);
                }, 1000);
              }}
            />
          }>
            {
              CurveContrl  ?  <Pressable mb={'20px'}>
               <Center mt={'14px'} mb={'10px'}>
              <Text style={style.RoomTitleNew}>室内温度</Text>
            </Center>
            {/* 其他指标 */}
            <HStack justifyContent="space-around" px={4} ml={'10px'} mr={'10px'}>
              <VStack alignItems="center">
                <Text style={style.subLabel}>湿度</Text>
                <Text style={style.subValue}>{extraInfoStrItem?.ieqx_HCHO || 50}%</Text>
                
              </VStack>
              <Divider bg="#97A3B4" thickness="1" mx="1" orientation="vertical" />
              <VStack alignItems="center">
                <Text style={style.subLabel}>CO2</Text>
                <Text style={style.subValue}>{extraInfoStrItem?.ieqx_CO2 || 600}ppm</Text>
              </VStack>
              <Divider bg="#97A3B4" thickness="1" mx="1" orientation="vertical" />
               <VStack alignItems="center">
                <Text style={style.RoomValue}>
                  {getRoomTemp()}°
                  {userPreferences?.temperatureUnit === 'f' ? 'F' : 'C'}
                </Text>
              </VStack>
              <Divider bg="#97A3B4" thickness="1" mx="1" orientation="vertical" />
              <VStack alignItems="center">
                <Text style={style.subLabel}>PM2.5</Text>
                <Text style={style.subValue}>{extraInfoStrItem?.ieqx_PM25 || 75}ug/m³</Text>
              </VStack>
              <Divider bg="#97A3B4" thickness="1" mx="1" orientation="vertical" />
              <VStack alignItems="center">
                <Text style={style.subLabel}>TVOC</Text>
                <Text style={style.subValue}>{extraInfoStrItem?.ieqx_TVOC || 0.3}mg/m³</Text>
              </VStack>
            </HStack>
            </Pressable>
           :
           <>
             <Center mt={'18px'}>
            <Text style={style.RoomTitle}>室内温度</Text>
          </Center>
          <Center mt={'8px'} mb={'20px'}>
            <HStack justifyContent={'center'} alignContent={'center'}>
              <Temperature height={18} width={18} />
              <Center mt={'-4px'}>
                <Text style={style.RoomTitle}>
                  {getRoomTemp()}°
                  {userPreferences?.temperatureUnit === 'f' ? 'F' : 'C'}
                </Text>
              </Center>
            </HStack>
          </Center>
           </>
            }

          <Center>
            {
              roomDetail?.deviceType === 'HRV' && (roomDetail.currentMode) === 'Wind' ?(
                <Image style={{marginBottom:40}}  resizeMode="cover" source={(powerOn && roomDetail?.iduState !== '0')?FreshAirFanOn:FreshAirFanOff} />
              ):(
              <TemperatureItem
                powerOn={powerOn}
                modelInfoStr={modelInfoStr}
                roomDetail={
                  {...roomDetail}
                }
                fanValue={ fan}
                current={ roomDetail.currentMode}
                updateState={()=>handleTabPress('Wind')}
                miniVWV={miniVWV}
              />
              )
            }
            
          </Center>
           
          <Center mt={-10}>
            {
              CurveContrl && 
              <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{width: 80,marginTop: 10,marginBottom:10}}
                  rounded={'full'}
                  isLoading={MoreLoadingHen}
                  onPress={() => {  
                    setMoreLoadingHen(true)
                    setTimeout(() => {
                      setMoreLoadingHen(false)
                    }, 1000);
                  }}>
                  <Center mt={-1} mb={-1}>
                    <Text style={style.MoreHenText}>
                      智能多恒
                    </Text>
                  </Center>
                </Button>
            }
            {roomDetail.iduState === '0'?<Power
                color={
                  'rgba(208, 213, 219, 1)'
                }
              />:
              <Pressable
              onPress={() => {
                if (roomDetail?.err?.length > 0 && !powerOn) {
                  dispatch({
                    type: 'Control/updateState',
                    payload: {showIduErrPanel: true, iduErr: roomDetail.err},
                  });
                  // return;
                }
                homeScreenList.forEach(item => {
                  if (roomDetail.roomId === item.roomId) {
                    item.powerOn = !powerOn;
                  }
                });
                dispatch({
                  type: 'Control/updateState',
                  payload: {
                    homeScreenList,
                  },
                });
                try {
                   modelInfoStr.Aux_onoff__idcb ? ChillerControlShadow({
                    gatewaySn: roomDetail.snCode.toString(),
                    deviceSn: roomDetail.iduNames.join(','),
                 
                },`{\\"Aux_onoff__idcb\\\": ${powerOn
                    ? parseInt(modelInfoStr.Aux_onoff__idcb.off, 10)
                    : parseInt(modelInfoStr.Aux_onoff__idcb.on, 10)}}`): 
                controlShadow({
                    gatewaySn: roomDetail.snCode.toString(),
                    deviceSn: roomDetail.iduNames.join(','),
                    onOff: powerOn
                      ? parseInt(modelInfoStr.onOffModel.off, 10)
                      : parseInt(modelInfoStr.onOffModel.on, 10),
                });
                
                } catch (e) {
                 
                }
              }}>
              <Power
                color={
                  powerOn ? 'rgba(229, 31, 28, 1)' : 'rgba(208, 213, 219, 1)'
                }
              />
            </Pressable> 
              }
          
          </Center>
  
               <Box h={100} />
          
         
        </RNScrollView>
        {
          <Animated.View
          style={[
            style.ControlPanel,
            animatedStyle
          ]}>
        {roomDetail.iduState === '0'?
              temp():
              <GestureDetector gesture={pan}>
            {temp()}
          </GestureDetector>
            }
          
          {panelMode !== 3 && panelMode !== 0 && (
            <Box
              width={'100%'}
              px={'20px'}
              mt={'10px'}
              pt={'10px'}
              borderTopColor={'rgba(227, 232, 239, 1)'}
              borderStyle={'solid'}
              borderTopWidth={1}>
                {
                  panelMode !== 4 && (
                    <>
                    {RHVisible && 
                    <Center mb={4}>
                    <HStack
                        w="100%"
                        alignItems="center"
                        justifyContent="space-between">
                        <HStack space={2} alignItems="center" >
                            
                            <Center >
                                <Text style={style.SectionTitle}>除湿等级</Text>
                            </Center>
                            
                        </HStack>
                        <Center pr={4}>
                        <Menu
                            w="240"
                            borderRadius={16}
                            mt={2}
                            mr={'-18px'}
                            placement="bottom right"
                            bg={'rgb(243,243,245)'}
                            trigger={triggerProps => getModeStatusIcon(triggerProps)}>
                        {[1,2,3,4,5]?.map(
                                (item, index) => {
                                

                                    return (
                                    (
                                        <>
                                        {index > 0 ? (
                                            <Divider w="100%" bg={'rgb(237,237,241)'} />
                                        ) : null}
                                        <Menu.Item
                                            my={1}
                                            onPress={() => {
                                      
                                              const temp = {
                                                1:35,
                                                2:40,
                                                3:45,
                                                4:50,
                                                5:55,
                                              }
                                              setChuLevel(`L${item}`)
                                            
                                            
                                              
                                              controlShadow({
                                                gatewaySn: roomDetail.snCode.toString(),
                                                deviceSn: roomDetail.iduNames.join(','),
                                                RH: item,
                                              });
                                              homeScreenList.forEach(idu => {
                                                if (idu.roomId === roomDetail.roomId) {
                                                  idu.iduStatus.RH = item;
                                                }
                                              });
                                            
                                              dispatch({
                                                type: 'Control/updateState',
                                                payload: {homeScreenList},
                                              });
                                              
                                            }}>
                                        {`L${item}等级`}
                                        
                                        </Menu.Item>
                                        </>
                                    )
                                    );
                                },
                                )
                            }
                                </Menu>
                        </Center>
                    </HStack>
                    
                </Center>
                    }
                  {roomDetail?.deviceType !== 'HRV' &&roomDetail?.currentMode !== 'Heat'   && <Text style={style.SectionTitle}>风速</Text>}
                  {roomDetail?.deviceType  !== 'HRV' &&roomDetail?.currentMode !== 'Heat'   && (
              <HStack my={'20px'}>
                <Pressable
                  onPress={() => {
                    if (roomDetail?.currentMode === 'Dry' && roomDetail?.outerFactory === 'Nanhai') {
                      return;
                    }
                    setFan(Math.max(0, fan - 1));
                  }}>
                  <Minus
                    style={style.avatarImage}
                    color={
                      roomDetail?.currentMode === 'Dry' && roomDetail?.outerFactory === 'Nanhai'
                        ? 'rgba(189, 188, 193, 1)'
                        : '#141923'
                    }
                  />
                </Pressable>
                <Box flex={1} px={2}>
                  <Slider
                 
                    value={(roomDetail?.currentMode !== 'Wind' || roomDetail?.outerFactory !== 'Hangzhou')?(fan):(Math.max(1,fan))}
                    disabled={roomDetail?.currentMode === 'Dry' && roomDetail?.outerFactory === 'Nanhai'}
                    onValueChange={value => {
                      if (roomDetail?.currentMode === 'Dry' && roomDetail?.outerFactory === 'Nanhai') {
                        return;
                      }
                      setFan(value[0]);
                    }}
                    minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
                    maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                    thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                    thumbStyle={{
                      borderColor:
                        roomDetail?.currentMode === 'Dry' && roomDetail?.outerFactory === 'Nanhai'
                          ? 'rgba(189, 188, 193, 1)'
                          : 'rgba(229, 31, 28, 1)',
                      borderStyle: 'solid',
                      borderWidth: 1,
                    }}
                    trackStyle={{height: 8, borderRadius: 360}}
                    step={1}
                    thumbTouchSize={{width: 60, height: 60}} 
                    onSlidingStart={() => {dispatch({
                      type: 'Control/updateState',
                      payload: {pagerScrollEnabled: false},
                    })}}
                    onSlidingComplete={() => {}}
                    maximumValue={fanMax}
                    minimumValue={(roomDetail?.currentMode !== 'Wind' || roomDetail?.outerFactory !== 'Hangzhou')?0:1}
                    renderAboveThumbComponent={(index, value) => {
                      return (
                        <Box
                          style={{
                            transform: [
                              {translateX: value === 0 ? -20.8 : -17.8},
                              {translateY: 8},
                            ],
                          }}>
                          <Box
                            style={{
                              ...style.AboveTextContainer,
                              backgroundColor:
                                roomDetail?.currentMode === 'Dry' && roomDetail?.outerFactory === 'Nanhai'
                                  ? 'rgba(189, 188, 193, 1)'
                                  : 'rgba(229, 31, 28, 1)',
                            }}>
                            <Text style={style.AboveText}>
                              {value === 0 ? '自动' : miniVWV ? `${value}速` : extraInfoStr?.C_Tier == 5?value+29:`${famV2[value]}`}
                              
                            </Text>
                          </Box>
                          <Center>
                            <Tippy
                              width={16}
                              height={8}
                              color={
                                roomDetail?.currentMode === 'Dry' && roomDetail?.outerFactory === 'Nanhai'
                                  ? 'rgba(189, 188, 193, 1)'
                                  : 'rgba(229, 31, 28, 1)'
                              }
                            />
                          </Center>
                        </Box>
                      );
                    }}
                  />
                  <HStack mb={'-4'} mt={'-1'} mx={'-2.5'}>
                    {
                      (roomDetail?.currentMode !== 'Wind' || roomDetail?.outerFactory !== 'Hangzhou') && miniVWV &&(
                        <Text style={{flex: 1, color: 'rgba(151, 163, 180, 1)'}}>
                        自动
                      </Text>
                      )
                    }
                  
                    { miniVWV && getNoneBlock(fanMax).map((value, index) => (
                      <Text
                        style={{
                          flex: 1,
                          textAlign: 'center',
                          color: 'rgba(151, 163, 180, 1)',
                        }}
                        key={'fantips' + value}>
                        {value + 1}
                      </Text>
                    ))}
                  </HStack>
                </Box>
                <Pressable
                  onPress={() => {
                    if (roomDetail?.currentMode === 'Dry' && roomDetail?.outerFactory === 'Nanhai') {
                      return;
                    }
                    setFan(Math.min(fanMax, fan + 1));
                  }}>
                  <Plus
                    style={style.avatarImage}
                    color={
                      roomDetail?.currentMode === 'Dry' && roomDetail?.outerFactory === 'Nanhai'
                        ? 'rgba(189, 188, 193, 1)'
                        : '#141923'
                    }
                  />
                </Pressable>
              </HStack>)}
              <HStack space={3} justifyContent="center" mr={4}>
              {modelInfoStr?.swingLonModel ? (
                  <VStack space={3} alignItems={'center'} flex={1} >
                    <Center mt={2}>
                      <HStack  alignItems={"center"}>
                        <Text style={style.WindTextTop}>纵风向</Text>
                        <Spacer />
                        <Switch
                          checked={openSlient}
                          style={{width: 48, height: 24}}
                          color="rgba(229, 31, 28, 1)"
                          onChange={()=>{switchButtoon()}}
                        />
                      </HStack>
              
                    </Center>
                    <Center h={'100px'}>
                       <Box ml={-12} >
                      <ACY
                        width={40}
                        height={40}
                        color={'rgba(217, 217, 219, 1)'}
                      />
                      <Animated.View style={[style.ACYArrowContainer, animatedStyleVer]}>
                        <Box style={style.WindArrowH} />
                      </Animated.View>
                      <Box mt={2}>
                        {dataYNew.map((item, index) => (
                          <Pressable
                            key={item}
                            style={{
                              ...style.ACYItemContainer,
                              transform: [{rotateZ: `${item}deg`}],
                            }}
                            onPress={() => {
                              setACYNumber(true);
                              if (ACYLoop) {
                                // cancelAnimation(ACYRotate);
                                // setACYLoop(false);
                              }
                              setTimeout(() => {
                                setSelectedACY(index);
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
                    </Center>
                   
                    <Center mt={2} h={'40px'}>
                      <Text style={style.WindText}>{getWindTitleY()}</Text>
                    </Center>
                  </VStack>
                ) : (
                  <Center  />
                )}
                {modelInfoStr?.swingLateralModel ? (
                  <VStack space={3} alignItems={'center'} flex={1} ml={4}>
                    <Center mt={2}>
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
                    <Center h={'100px'}>
                        <Box >
                      <Center>
                        <ACX
                          width={76}
                          height={30}
                          color={'rgba(217, 217, 219, 1)'}
                        />
                      </Center>
                      <Center>
                        
                        <Animated.View style={[style.ACXArrowContainer, animatedStyleHor]}>
                        <Box style={style.WindArrowH} />
                      </Animated.View>
                      </Center>
                      <Center mt={2}>
                        {dataXNew.map((item, index) => (
                          <Pressable
                            key={item}
                            style={{
                              ...style.ACXItemContainer,
                              // backgroundColor: 'rgba(0,0,0,.1)',
                              transform: [{rotateZ: `${item}deg`}],
                            }}
                            onPress={() => {
                              setACYNumberHen(true);
                              
                              if (ACXLoop) {
                                cancelAnimation(ACXRotate);
                                setACXLoop(false);
                              }
                              setTimeout(() => {
                                setSelectedACX(index);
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
                    </Center>
                  
                    <Center mt={2} h={'40px'}>
                      <Text style={style.WindText}>{getWindTitleX()}</Text>
                    </Center>
                  </VStack>
                ) : (
                  <Center />
                )}
            
              </HStack>
                    </>
                  )
                }
            
              
              {
                roomDetail?.deviceType === 'HRV' && modelInfoStr['hrv_exchage'] && panelMode === 4 &&
                    <Box mt={'8px'}>
                      <SettingItemHRv
                        name="换气类型"
                        mode="hrv_exchage"
                        checked={
                         
                          roomDetail?.iduStatus?.AuxFun__elec?.toString() ===
                          modelInfoStr?.elecModel?.on?.toString()
                        }
                        onPress={(value,mode)=>changeTemp(value,mode)}
                        modelInfoStr={modelInfoStr}
                        iduStatus={roomDetail?.iduStatus}
                      />
                    </Box>
            
              }
              {
                roomDetail?.deviceType === 'HRV' && modelInfoStr['hrv_air'] &&  panelMode === 4 &&
                    <Box mt={'8px'}>
                      <SettingItemHRv
                        name="换气量"
                        mode="hrv_air"
                        checked={
                          
                          roomDetail?.iduStatus?.AuxFun__elec?.toString() ===
                          modelInfoStr?.elecModel?.on?.toString()
                        }
                        onPress={(value,mode)=>changeTemp(value,mode)}
                        modelInfoStr={modelInfoStr}
                        iduStatus={roomDetail?.iduStatus}
                      
                      />
                    </Box>
            
              }
              {
                roomDetail?.deviceType === 'HRV' &&  modelInfoStr['hrv_state'] &&  panelMode === 4 &&
                    <Box mt={'8px'}>
                      <SettingItemHRv
                        name="运行状态"
                        mode="hrv_state"
                        checked={
                          
                          roomDetail?.iduStatus?.AuxFun__elec?.toString() ===
                          modelInfoStr?.elecModel?.on?.toString()
                        }
                        onPress={(value,mode)=>changeTemp(value,mode)}
                        modelInfoStr={modelInfoStr}
                        iduStatus={roomDetail?.iduStatus}
                      />
                    </Box>
            
              }
              {
                roomDetail?.deviceType === 'HRV' && modelInfoStr['ecoModel'] &&  panelMode === 4 &&
                    <Box mt={'8px'}>
                      <SettingItemHRv
                        name="节能模式"
                        mode="ecoModel"
                        checked={
                          roomDetail?.iduStatus?.AuxFun__eco?.toString() ===
                          modelInfoStr?.ecoModel?.on.toString()
                        }
                        onPress={(value,mode)=>changeTemp(value,'aux_eco')}
                        modelInfoStr={modelInfoStr}
                        iduStatus={roomDetail?.iduStatus}
                      />
                    </Box>
            
              }
              
            </Box>
          )}
          {panelMode === 3   && (
            <Box
              width={'100%'}
              px={'20px'}
              pt={'10px'}
              borderTopColor={'rgba(227, 232, 239, 1)'}
              borderStyle={'solid'}
              borderTopWidth={1}>
              <Text style={style.SectionTitle}>更多</Text>
              <Box height={Math.min(windowHeight - 150, 500)}>
                <ScrollView 
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{paddingBottom: 20}}>
                  <Box mt={'8px'}>
                    <SettingItem
                      name="定时器"
                      mode="Timer"
                      onPress={async() => {
                        if (isAdmin) {
                          navigation.navigate('TimerAdd', {
                            roomInfo: {
                              roomName: roomDetail?.roomName,
                              roomId: roomDetail?.roomId,
                            },
                            modelInfoStr,
                            roomDetail,
                            AddOrEdit: 'add',
                            settingModelV2ListMore,
                            miniVWV
                          });
                          await handleTabPress('TimerAdd')
                          await handleTabPress('TimerAddList')
                        } else {
                          if (!Toast.isActive('timer-toast')) {
                            Toast.show({
                              id: 'timer-toast',
                              title: '非管理员不能修改',
                            });
                            handleTabPress('TimerAdd')
                          }
                        }
                      }}
                    />
                  </Box>
                  {timerList?.length > 0 && (
                    <HStack
                      mt={'8px'}
                      mx={'1px'}
                      h={'64px'}
                      justifyContent={'space-between'}>
                      <ScrollView
                        flex={1}
                        scrollEnabled={timerList?.length > 2}
                        mr={2}
                        horizontal
                        showsHorizontalScrollIndicator={false}>
                        {timerList?.map((item, index) => {
                          const running = item?.status === '1';
                          let timerStr = `${item?.startTime}-${item?.endTime}`;
                          if (item?.timeType === '1') {
                            timerStr = `${item?.startTime}`;
                          } else if (item?.timeType === '2') {
                            timerStr = `${item?.endTime}`;
                          }

                          return (
                            <Center
                              key={'settingtimer' + item?.timerId}
                              ml={index > 0 ? 2 : 0}
                              w={Math.round(windowWidth * 0.39)}
                              h={'full'}
                              bg={'#fff'}
                              borderRadius={'12'}
                              borderColor={'rgba(255, 106, 105, 1)'}
                              borderStyle={'solid'}
                              borderWidth={running ? 1 : 0}>
                              <Text style={style.TimerTime}>{timerStr}</Text>
                              <HStack mt={1}>
                                <AText style={style.TimerName}>
                                  {item?.timerName?.length > 5
                                    ? item?.timerName.substring(0, 5) + '...'
                                    : item?.timerName}
                                </AText>                                
                                <Box
                                  w={'1px'}
                                  h={'full'}
                                  bg={'rgba(208, 213, 219, 1)'}
                                  mx={'10px'}
                                />
                                <Text
                                  style={{
                                    ...style.TimerStatus,
                                    color: running
                                      ? '#1BAF2D'
                                      : 'rgba(151, 163, 180, 1)',
                                  }}>
                                  {running ? '运行中' : '待生效'}
                                </Text>
                              </HStack>
                            </Center>
                          );
                        })}
                      </ScrollView>
                      <Pressable
                        onPress={() => {
                          setOpenTimerSheet(true);
                          handleTabPress("TimerList")
                        }}>
                        <Center
                          w={'26px'}
                          h={'full'}
                          bg={'#fff'}
                          borderRadius={'6'}
                          borderColor={'rgba(255, 106, 105, 1)'}
                          borderStyle={'solid'}
                          borderWidth={1}>
                          <TimerButton color={'rgba(229, 31, 28, 1)'} />
                        </Center>
                      </Pressable>
                    </HStack>
                  )}
                   {CurveContrl && (
                    <Box mt={'8px'}>
                      <Pressable 
                          style={({pressed}) => [
                            style.SettingItemContainer,
                            pressed && {opacity: 0.7}
                          ]}
                          onPress={() => {
                            // 导航到空气质量详情页
                             dispatch({
                                type: 'Control/updateState',
                                payload:{
                                  roomMoreDetails:roomDetail
                                }
                              })
                            navigation.navigate('AirQualityDetail');
                          }}
                        >
                               <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                        <Box style={style.SettingItemContainer}>
                          <HStack flexDirection={'row'} alignItems={'center'}>
                            <AtomFilled height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                            <Text style={style.SettingItemText}>空气质量</Text>
                          </HStack>
                            <Center >
                              <MaterialCommunityIcons
                                  name={'chevron-right'}
                                  color={'#6B7583'}
                                  size={24}
                                />
                            </Center>
                          </Box>
                        </Shadow>
                        </Pressable>
                  
                    </Box>
                  )}
                    {CurveContrl && (
                    <Box mt={'8px'}>
                       <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                        <Box style={style.SettingItemContainer}>
                          <HStack flexDirection={'row'} alignItems={'center'}>
                            <StarFilled height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                            <Text style={style.SettingItemText}>风阀</Text>
                          </HStack>
                          <Switch
                            color="rgba(229, 31, 28, 1)"
                            style={{width: 48, height: 24}}
                            checked={airValve}
                            onChange={async(c) => {
                              setAirValve(c);
                            }}
                   
                            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} // 扩大 10px 点击范围
                          />
                          </Box>
                        </Shadow>
                    </Box>
                  )}
                   {CurveContrl && (
                    <Box mt={'8px'}>
                       <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                        <Box style={style.SettingItemContainer}>
                          <HStack flexDirection={'row'} alignItems={'center'}>
                            <Star height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                            <Text style={style.SettingItemText}>负离子除菌</Text>
                          </HStack>
                          <Switch
                            color="rgba(229, 31, 28, 1)"
                            style={{width: 48, height: 24}}
                            checked={NegativeIonSterilization}
                            onChange={async(c) => {
                              setNegativeIonSterilization(c);
                            }}
                   
                            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} // 扩大 10px 点击范围
                          />
                          </Box>
                        </Shadow>
                    </Box>
                  )}
                   {CurveContrl && (
                    <Box mt={'8px'}>
                       <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                        <Box style={style.SettingItemContainer}>
                          <HStack flexDirection={'row'} alignItems={'center'}>
                            <Atom height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                            <Text style={style.SettingItemText}>智能多恒</Text>
                          </HStack>
                          <Switch
                            color="rgba(229, 31, 28, 1)"
                            style={{width: 48, height: 24}}
                            checked={IntelligentMultiConstant}
                            onChange={async(c) => {
                              setIntelligentMultiConstant(c);
                            }}
                   
                            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} // 扩大 10px 点击范围
                          />
                          </Box>
                        </Shadow>
                    </Box>
                  )}
                    {modelInfoStr?.ecoModel &&roomDetail?.currentMode !== 'Heat' && (
                    <Box mt={'8px'}>
                       <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                        <Box style={style.SettingItemContainer}>
                          <HStack flexDirection={'row'} alignItems={'center'}>
                            <Eco height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                            <Text style={style.SettingItemText}>经济运行</Text>
                          </HStack>
                          <Switch
                            color="rgba(229, 31, 28, 1)"
                            style={{width: 48, height: 24}}
                            checked={ecoAUX}
                            onChange={async(c) => {
                              console.log("eco",c);
                              
                              setEcoAUX(c)
                              changeButtonList(c,"Eco")
                              changeSetting("Eco",!c)
                            }}
                            disabled={updatedButtonListNew["Eco"]}
                            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} // 扩大 10px 点击范围
                          />
                          </Box>
                        </Shadow>
                    </Box>
                  )}
                
                    {modelInfoStr?.fresh &&roomDetail?.currentMode !== 'Heat' && (
                   <Box mt={'8px'}>
                   <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                    <Box style={style.SettingItemContainer}>
                      <HStack flexDirection={'row'} alignItems={'center'}>
                        <FreshData height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                        <Text style={style.SettingItemText}>空清模式</Text>
                      </HStack>
                      <Switch
                        color="#002EFF"
                        style={{width: 48, height: 24}}
                        checked={elecAUX}
                        onChange={async(c) => {
                         
                          
                          setElecAUX(c)
                          changeButtonList(c,"Fresh")
                          changeSetting("Fresh",!c)
                        }}
                        disabled={updatedButtonListNew["Fresh"]}
                        hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} // 扩大 10px 点击范围
                      />
                      </Box>
                    </Shadow>
                </Box>
                  )}
             
               {modelInfoStr?.silentModel &&roomDetail?.currentMode !== 'Heat' && (
                    <Box mt={'8px'}>
                       <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                        <Box style={style.SettingItemContainer}>
                          <HStack flexDirection={'row'} alignItems={'center'}>
                            <Mute height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                            <Text style={style.SettingItemText}>静音</Text>
                          </HStack>
                          <Switch
                            color="rgba(229, 31, 28, 1)"
                            style={{width: 48, height: 24}}
                            checked={silentAUX}
                            onChange={async(c) => {
                             
                              
                              setSilentAUX(c)
                              changeButtonList(c,"Mute")
                              changeSetting("Mute",!c)
                            }}
                            disabled={updatedButtonListNew["Mute"]}
                            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} // 扩大 10px 点击范围
                          />
                          </Box>
                        </Shadow>
                    </Box>
                  )}
                  {modelInfoStr?.sleepModel &&roomDetail?.currentMode !== 'Heat' && roomDetail?.outerFactory !== 'Hangzhou' && (
                    <Box mt={'8px'}>
                    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                     <Box style={style.SettingItemContainer}>
                       <HStack flexDirection={'row'} alignItems={'center'}>
                         <Sleep height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                         <Text style={style.SettingItemText}>睡眠</Text>
                       </HStack>
                       <Switch
                         color="rgba(229, 31, 28, 1)"
                         style={{width: 48, height: 24}}
                         checked={sleepAUX}
                         onChange={async(c) => {
                          
                           
                           setSleepAUX(c)
                           changeButtonList(c,"Sleep")
                           changeSetting("Sleep",!c)
                         }}
                         disabled={updatedButtonListNew["Sleep"]}
                         hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} // 扩大 10px 点击范围
                       />
                       </Box>
                     </Shadow>
                 </Box>
                  )}
                  {modelInfoStr?.forceModel &&roomDetail?.currentMode !== 'Heat' && ( roomDetail?.currentMode !== 'Dry') && (
                    <Box mt={'8px'}>
                    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                     <Box style={style.SettingItemContainer}>
                       <HStack flexDirection={'row'} alignItems={'center'}>
                         <Force height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                         <Text style={style.SettingItemText}>强劲</Text>
                       </HStack>
                       <Switch
                         color="rgba(229, 31, 28, 1)"
                         style={{width: 48, height: 24}}
                         checked={forceAUX}
                         onChange={async(c) => {
                          
                           
                           setForceAUX(c)
                           changeButtonList(c,"Force")
                           changeSetting("Force",!c)
                         }}
                         disabled={updatedButtonListNew["Force"]}
                         hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} // 扩大 10px 点击范围
                       />
                       </Box>
                     </Shadow>
                 </Box>
                  )}
                  {modelInfoStr?.lightModel &&roomDetail?.currentMode !== 'Heat' && (
                    <Box mt={'8px'}>
                    <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                     <Box style={style.SettingItemContainer}>
                       <HStack flexDirection={'row'} alignItems={'center'}>
                         <Light height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                         <Text style={style.SettingItemText}>灯光</Text>
                       </HStack>
                       <Switch
                         color="rgba(229, 31, 28, 1)"
                         style={{width: 48, height: 24}}
                         checked={lightAUX}
                         onChange={async(c) => {
                          
                           
                           setLightAUX(c)
                           changeButtonList(c,"Light")
                           changeSetting("Light",!c)
                         }}
                         disabled={updatedButtonListNew["Light"]}
                         hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} // 扩大 10px 点击范围
                       />
                       </Box>
                     </Shadow>
                 </Box>
                  )}
                
                      {modelInfoStr?.lock_R &&roomDetail?.currentMode !== 'Heat' && (
                    <Box mt={'8px'}>
                       <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                        <Box style={style.SettingItemContainer}>
                          <HStack flexDirection={'row'} alignItems={'center'}>
                            <LockR height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                            <Text style={style.SettingItemText}>遥控锁</Text>
                          </HStack>
                          <Switch
                            color="rgba(229, 31, 28, 1)"
                            style={{width: 48, height: 24}}
                            checked={LockMLocks}
                            onChange={async(c) => {
                              setOffModalType(0);setOffHomeModal(true)
                            }}
                            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} // 扩大 10px 点击范围
                          />
                          </Box>
                        </Shadow>
                    </Box>
                  )}
                    {modelInfoStr?.lock_M &&roomDetail?.currentMode !== 'Heat' && (
                    <Box mt={'8px'}>
                      <Shadow distance={5} startColor={'rgba(0, 0, 0, 0.05)'} offset={[0, 3]}>
                        <Box style={style.SettingItemContainer}>
                          <HStack flexDirection={'row'} alignItems={'center'}>
                            <Lock height={24} width={24}  color={'rgba(229, 31, 28, 1)'}/>
                            <Text style={style.SettingItemText}>模式锁</Text>
                          </HStack>
                          <Switch
                            color="rgba(229, 31, 28, 1)"
                            style={{width: 48, height: 24}}
                            checked={LockRLocks}
                            onChange={async(c) => {
                              contrlModeLock()
                            }}
                            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }} // 扩大 10px 点击范围
                          />
                          </Box>
                        </Shadow>
                    </Box>
                  )}
                  {false && (
                    <Box mt={'8px'}>
                      <SettingItem
                        name="锁定"
                        mode="Lock"
                        checked={
                        false
                        }
                        onPress={()=>{ contrlLock() }}
                        // disabled={buttonList["Light"]}
                      />
                    </Box>
                  )}
                    {modelInfoStr?.vwvMore && (
                    <Box mt={'8px'}>
                      <SettingItem
                        name="更多参数"
                        mode="MoreFuction"
                        checked={
                        false
                        }
                        onPress={()=>{ jumpToMoreFuction() }}
                        // disabled={buttonList["Light"]}
                      />
                    </Box>
                  )}
                  <Box h={120} />
                </ScrollView>
              </Box>
            </Box>
          )}
        </Animated.View>
        }
        
      </VStack>
      }
 
      
    
      {
        openTimerSheet &&   <Actionsheet
        isOpen={openTimerSheet}
        _backdrop={{bg: 'transparent'}}
        onClose={closeTimerSheet}>
        <Actionsheet.Content
          maxHeight={openTimerSheet ? '720' : null}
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
              <Box flex={1} justifyContent={'center'}>
                <Pressable onPress={closeTimerSheet}>
                  <TimerClose />
                </Pressable>
              </Box>
              <Center flex={1}>
                <Text style={style.SheetTitle}>定时器列表</Text>
              </Center>
              <Box flex={1} justifyContent={'center'} alignItems={'flex-end'}>
                <Pressable
                  onPress={async() => {
                    setOpenTimerSheet(false);
                    await handleTabPress("TimerListAdd");
                    if (isAdmin) {
                      navigation.navigate('TimerAdd', {
                        roomInfo: {
                          roomId: roomDetail?.roomId,
                          roomName: roomDetail?.roomName,
                        },
                        roomDetail,
                        modelInfoStr,
                        AddOrEdit: 'add',
                        settingModelV2ListMore,
                        miniVWV
                      });
                      await handleTabPress('TimerAddList')
                    } else {
                      setErrorMessage('非管理员不能修改');
                      setErrorVisible(true);
                    }
                  }}>
                  <TimerPlus />
                </Pressable>
              </Box>
            </Flex>
            <Center h={'640px'} pt={'18px'}>
              <ScrollView showsVerticalScrollIndicator={false}>
                <GestureHandlerRootView>
                  {timerList?.map((item, index) => {
                    const {temp, mode, timerStr} = renderTimerInfo(item);
                    const day = item?.weekDay?.split(',');
                    let running = item?.status === '1';

                    return (
                      <Box
                        m={1}
                        mt={2}
                        shadow={2}
                        borderRadius={12}
                        key={item?.timerId}>
                        <SwipeAction
                          right={[
                            {
                              text: '删除',
                              onPress: () => handleDelete(item),
                              backgroundColor: 'red',
                              color: 'white',
                              style: {
                                fontSize: 14, // 修改字体大小
                                fontWeight: 'bold', // 修改字体粗细
                              },
                            },
                          ]}
                          containerStyle={{
                            justifyContent: 'center',
                            alignItems: 'center',
                            borderRadius: 12, // 添加边框圆角
                            borderColor: 'rgba(255, 106, 105, 1)',
                            borderStyle: 'solid',
                            borderWidth: running ? 1 : 0,
                          }}>
                          <Pressable
                            onPress={() => {
                              if (switchLoading) {
                                return;
                              }
                              if (isAdmin) {
                                setOpenTimerSheet(false);
                                navigation.navigate('TimerAdd', {
                                  roomInfo: {
                                    roomId: roomDetail?.roomId,
                                    roomName: roomDetail?.roomName,
                                  },
                                  modelInfoStr,
                                  roomDetail,
                                  AddOrEdit: 'edit',
                                  editingTimer: item,
                                  settingModelV2ListMore,
                                  miniVWV
                                });
                              } else {
                                setErrorMessage('非管理员不能修改');
                                setErrorVisible(true);
                              }
                            }}>
                            <HStack
                              w={Math.round(windowWidth * 0.9)}
                              h={'84px'}
                              bg={'#fff'}
                              alignItems={'center'}
                              justifyContent={'space-between'}
                              px={'12px'}>
                              <HStack h={'84px'}>
                                <Box mt={'12px'}>
                                  <TimerIcon
                                    width={22}
                                    height={22}
                                    color={
                                      running
                                        ? 'rgba(229, 31, 28, 1)'
                                        : 'rgba(208, 213, 219, 1)'
                                    }
                                  />
                                </Box>

                                <VStack pt={'6px'} ml={2}>
                                  <Text style={style.TimerListTime}>
                                    {timerStr}
                                  </Text>
                                  <HStack>
                                    <AText style={style.TimerListName}>
                                      {item?.timerName?.length > 10
                                        ? item?.timerName.substring(0, 10) +
                                          '...'
                                        : item?.timerName}
                                    </AText>
                                    {temp !== null && mode !== 'RH' ?(
                                      <>
                                        <AText style={style.TimerListDivider}>
                                          |
                                        </AText>
                                        <AText style={style.TimerListTemp}>
                                          {`${temp}°${
                                            userPreferences?.temperatureUnit ===
                                            'f'
                                              ? 'F'
                                              : 'C'
                                          }`}
                                          <AText
                                            style={{
                                              ...style.TimerListName,
                                              color: 'transparent',
                                            }}>
                                            中
                                          </AText>
                                        </AText>
                                      </>
                                    ):(
                                      <>
                                      <AText style={style.TimerListDivider}>
                                        |
                                      </AText>
                                      <AText style={style.TimerListTemp}>
                                        {`L${item?.configInfo?.telemetry?.RH}`}
                                        <AText
                                          style={{
                                            ...style.TimerListName,
                                            color: 'transparent',
                                          }}>
                                          中
                                        </AText>
                                      </AText>
                                    </>
                                    )}
                                    {mode !== null && (
                                      <>
                                        <AText
                                          style={{
                                            ...style.TimerListDivider,
                                            marginLeft: -7,
                                          }}>
                                          |
                                        </AText>
                                        <Center>{ModeIcon[mode]}</Center>
                                      </>
                                    )}
                                  </HStack>
                                  <HStack space={1}>
                                    {day?.map(d => (
                                      <AText
                                        style={style.TimerListName}
                                        key={'weekd' + d}>
                                        {weekDay[d - 1]}
                                      </AText>
                                    ))}
                                  </HStack>
                                </VStack>
                              </HStack>
                              <Center pr={2}>
                                <Switch
                                  style={{
                                    width: 48,
                                    height: 24,
                                  }}
                                  color={'rgba(229, 31, 28, 1)'}
                                  checked={running}
                                  onChange={() => {
                                    setSwitchLoading(true); 
                                    const updatedTimerList = timerList.map(a => 
                                      a.timerId === item?.timerId 
                                        ? { ...a, status: running == '1' ? '0' : '1' } // 同步修改 status
                                        : a
                                    );
                                    timerList = updatedTimerList;
                                    handleTabPress("TimerListSwitch");
                                    switchTimer(item, running);
                                  }}
                                />
                              </Center>
                            </HStack>
                          </Pressable>
                        </SwipeAction>
                      </Box>
                    );
                  })}
                </GestureHandlerRootView>
              </ScrollView>
            </Center>
          </Center>
        </Actionsheet.Content>
      </Actionsheet>
      }
    {
      errorVisible && <ErrorModal
      isOpen={errorVisible}
      onCancel={() => setErrorVisible(false)}
      errorMessage={errorMessage}
    />
    }
      {
        isModalVisible &&   <ChongTuModal
        isOpen={isModalVisible}
        message={ErrorMessagenew}
        onCancel={() => {
          if (isAdmin) {
            setOpenTimerSheet(false);
            navigation.navigate('TimerAdd', {
              roomInfo: {
                roomId: roomDetail?.roomId,
                roomName: roomDetail?.roomName,
              },
              modelInfoStr,
              roomDetail,
              AddOrEdit: 'edit',
              editingTimer: selectItem,
              settingModelV2ListMore,
              miniVWV
            });
          } else {
            if (!Toast.isActive('chongtu-toast')) {
              Toast.show({
                id: 'chongtu-toast',
                title: '非管理员不能修改',
              });
            }
          }
          setModalVisible(false);
        }}
        onOk={() => {
          switchRoomTimer(selectItem?.timerId, !runningDe, true)
            .then(res => {
              if (!res?.extensions?.success) {
                if (
                  res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED'
                ) {
                  let nowItem = selectItem;
                  setselectItem(nowItem);
                  let temp = runningDe;
                  setRunningDe(temp);
                  setModalVisible(true);
                  setErrorMessagenew(res?.extensions?.errors[0]?.message);
                } else {
                  setErrorVisible(true);
                  setErrorMessage(res?.extensions?.errors[0]?.message);
                }
              }
              dispatch({
                type: 'Control/initRoomTimer',
                payload: {
                  houseId: currentHouseId,
                  roomId: roomDetail?.roomId,
                },
              });
            })
            .catch(e => {
            
            });

          setModalVisible(false);
        }}
      />
      }
    
       {(offHomeModal || openStepModal || openStepLockModal) && (
          <BlurView
            style={style.absolute}
            blurType="light"
            blurAmount={5}
            reducedTransparencyFallbackColor="white"
          />
        )}
        {
          offHomeModal &&  <Modal
          isOpen={offHomeModal}
          onClose={() => {
            setOffHomeModal(false)
          }}
          _backdrop={{bg: 'transparent'}}>
          <Modal.Content
            maxWidth="400px"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={16}>
            <Modal.Body>
              <Box>
                <Text style={style.InfoModalText}>
                {offModalType === 0?`确定${LockMLocks ? '关闭':"打开"}遥控锁吗?`:`确定${heatingMode}模式吗?`}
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
                { (
                  <Button
                    style={{width: 120, height: 50}}
                    bg={'rgba(227, 232, 239, 1)'}
                    _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                    rounded={'full'}
                    onPress={() => {
                      setOffHomeModal(false)
                    }}>
                    <Center>
                      <Text style={style.ModalCancelText}>取消</Text>
                    </Center>
                  </Button>
                )}
                <Spacer />
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{width:  120, height: 50}}
                  rounded={'full'}
                  onPress={() => {
                    submitLockR()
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
        }
        {
          openStepModal &&   <Modal
          isOpen={openStepModal}
          onClose={() => setOpenStepModal(false)}
          _backdrop={{bg: 'transparent'}}>
          <Modal.Content
              maxWidth="400px"
              bg={'rgba(248, 250, 252, 1)'}
              borderRadius={20}>
              <Flex direction="row" mt={5} px={5}>
                  <Box flex={0.5}>
                      <Pressable onPress={() => setOpenStepModal(false)}>
                          <MaterialCommunityIcons
                              name={'close'}
                              color={'#000'}
                              size={24}
                          />
                      </Pressable>
                  </Box>
                  <Center>
                      <Text style={style.ModalTitle}>模式锁</Text>
                  </Center>
                  <Box flex={0.5} />
              </Flex>
              <Modal.Body>
                  <Center>
                      <VStack>
                          <Text style={style.SelectTitle}>请选择模式锁类型</Text>
                          <Menu
                              w="250"
                              borderRadius={16}
                              mt={2}
                              mr={'8px'}
                              placement="bottom right"
                              bg={'rgb(243,243,245)'}
                              trigger={triggerProps => getModeTypeIcon(triggerProps)}>
                              <Menu.Item
                                  my={1}
                                  onPress={() => {
                                      setHeatingMode('锁定制热'); // 保存选择
                                      
                                  }}>
                                  <HStack justifyContent="space-between" w="100%">
                                      {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                      <HStack space={2} alignItems="center">
                                          <Text style={{color:'#000'}} allowFontScaling={false}>锁定制热</Text>
                                      </HStack>
                                  </HStack>
                              </Menu.Item>
                              <Menu.Item
                                  my={1}
                                  onPress={() => {
                                      setHeatingMode('锁定制冷'); // 保存选择
                                      
                                  }}>
                                  <HStack justifyContent="space-between" w="100%">
                                      {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                      <HStack space={2} alignItems="center">
                                          <Text style={{color:'#000'}} allowFontScaling={false}>锁定制冷</Text>
                                      </HStack>
                                  </HStack>
                              </Menu.Item>
                          </Menu>
                          
                      </VStack>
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
                      <Button
                          style={{width: 120, height: 50}}
                          bg={'rgba(227, 232, 239, 1)'}
                          _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                          rounded={'full'}
                          onPress={() => {
                             
                              setOpenStepModal(false);
                          }}>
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
                          isDisabled={!heatingMode}
                          onPress={() => {
                              setOffModalType(1);
                              setOpenStepModal(false);
                              setOffHomeModal(true)
                          }}>
                          <Center>
                              <Text style={style.ModalSubmitText}>确定</Text>
                          </Center>
                      </Button>
                  </HStack>
              </Center>
          </Modal.Content>
      </Modal>
        }
        {
          openStepLockModal &&  <Modal
          isOpen={openStepLockModal}
          onClose={() => setOpenStepLockModal(false)}
          _backdrop={{bg: 'transparent'}}>
          <Modal.Content
              maxWidth="400px"
              bg={'rgba(248, 250, 252, 1)'}
              borderRadius={20}>
              <Flex direction="row" mt={5} px={5}>
                  <Box flex={0.5}>
                      <Pressable onPress={() => setOpenStepLockModal(false)}>
                          <MaterialCommunityIcons
                              name={'close'}
                              color={'#000'}
                              size={24}
                          />
                      </Pressable>
                  </Box>
                  <Center>
                      <Text style={style.ModalTitle}>锁定</Text>
                  </Center>
                  <Box flex={0.5} />
              </Flex>
              <Modal.Body>
                  <Center>
                      <VStack>
                          <Text style={style.SelectTitle}>请选择模式</Text>
                          <Menu
                              w="250"
                              borderRadius={16}
                              mt={2}
                              mr={'8px'}
                              placement="bottom right"
                              bg={'rgb(243,243,245)'}
                              trigger={triggerProps => getModeTypeLockIcon(triggerProps)}>
                              <Menu.Item
                                  my={1}
                                  onPress={() => {
                                    setHeatingLockMode('取消锁定全部'); // 保存选择
                                      
                                  }}>
                                  <HStack justifyContent="space-between" w="100%">
                                      {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                      <HStack space={2} alignItems="center">
                                          <Text style={{color:'#000'}} allowFontScaling={false}>取消锁定全部</Text>
                                      </HStack>
                                  </HStack>
                              </Menu.Item>
                              <Menu.Item
                                  my={1}
                                  onPress={() => {
                                    setHeatingLockMode('锁定制冷'); // 保存选择
                                      
                                  }}>
                                  <HStack justifyContent="space-between" w="100%">
                                      {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                      <HStack space={2} alignItems="center">
                                          <Text style={{color:'#000'}} allowFontScaling={false}>锁定制冷</Text>
                                      </HStack>
                                  </HStack>
                              </Menu.Item>
                          </Menu>
                          
                      </VStack>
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
                      <Button
                          style={{width: 120, height: 50}}
                          bg={'rgba(227, 232, 239, 1)'}
                          _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                          rounded={'full'}
                          onPress={() => {
                             
                            setOpenStepLockModal(false);
                          }}>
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
                          isDisabled={!heatingMode}
                          onPress={() => {
                              setOffModalType(1);
                              setOpenStepLockModal(false);
                              setOffHomeModal(true)
                          }}>
                          <Center>
                              <Text style={style.ModalSubmitText}>确定</Text>
                          </Center>
                      </Button>
                  </HStack>
              </Center>
          </Modal.Content>
      </Modal>
        }
    </Box>
  );
};
export default ControlPanel;

const style = StyleSheet.create({
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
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
  ModalSubmitText:{
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
},
  ModalTitleSmallButton:{
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
    alignContent:'center',
    textAlign:'center'
},
SelectTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    marginTop:10,
},
ModalTitle:{
  fontSize: 16,
  lineHeight: 20,
  fontWeight: '600',
  fontFamily: 'PingFang SC',
  color: '#000',
},
  ControlModeTitle: {
    marginLeft: 16,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000005',
    textAlign: 'left',
    opacity: 0.6,
  },
  MoreText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  SheetTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: 'bold',
  },
  RoomTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 18,
    fontWeight: '500',
  },
  ControlPanel: {
    width: '100%',
    backgroundColor: 'rgba(248, 250, 252, 1)',
    height: 750,
    position: 'absolute',
    top: 0,
    borderRadius: 16,
  },
  ModalSaveText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  SectionTitle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  AboveText: {
    fontSize: 10,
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
    paddingVertical: 6,
  },
  avatarImage: {
    width: 18,
    height: 18,
  },
  TimerTime: {
    fontSize: 14,
    color: '#141923',
    fontWeight: 'bold',
  },
  TimerName: {
    fontSize: 12,
    color: 'rgba(107, 117, 131, 1)',
  },
  ModeSheetSubText:{
    color:'#000'


  },
  TimerStatus: {
    fontSize: 12,
    color: 'rgba(151, 163, 180, 1)',
  },
  TimerListName: {
    color: 'rgba(107, 117, 131, 1)',
    fontSize: 12,
  },
  TimerListTemp: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 12,
    fontWeight: '600',
  },
  TimerListDivider: {
    color: 'rgba(227, 232, 239, 1)',
    fontSize: 14,
    marginLeft: 4,
    marginRight: 4,
  },
  TimerListTime: {
    color: '#141923',
    fontSize: 22,
    fontWeight: 'bold',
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
    height: 135,
    justifyContent: 'flex-end',
    marginTop: -110,
    transformOrigin: 'top center',
    position: 'absolute',
    top: 0,
  },
  ACXArrowContainer: {
    height: 95,
    marginTop: -40,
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
   SettingItemContainer: {
    borderRadius: 16,
    backgroundColor: '#fff',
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
   RoomTitleNew: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    fontFamily: 'PingFang SC',
  },
  RoomValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000',
  },
  subLabel: {
    fontSize: 12,
    color: '#6B7583',
  },
  subValue: {
    fontSize: 12,
    fontWeight: '500',
    color: '#6B7583',
    marginTop: 8,
  },
  MoreHenText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    fontFamily: 'PingFang SC',
  },  
});