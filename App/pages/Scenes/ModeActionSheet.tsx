import {
  Center,
  Actionsheet,
  Flex,
  Pressable,
  Box,
  Button,
  HStack,
  VStack,
  Modal,
  Spacer,
} from 'native-base';
import { Switch} from '@ant-design/react-native';
import React, {useEffect, useState} from 'react';
import {Dimensions, PanResponder, StyleSheet,Image, View,  } from 'react-native';
import Text from '../../utils/Text';
import Close from './Icon/Close.svg';
import Temperature from './Icon/Temperature.svg';
import Animated, {
  cancelAnimation,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import TemperatureSimple from '../HomeScreen/components/TemperatureSimple';
import ControlItemSimple from '../HomeScreen/components/ControlItemSimple';
import Tippy from '../HomeScreen/icon/Tippy.svg';
import Plus from '../HomeScreen/icon/Plus.svg';
import Minus from '../HomeScreen/icon/Minus.svg';
import {Slider} from '@miblanchard/react-native-slider';
import SettingItem from '../HomeScreen/components/SettingItemSimple';
import {useSelector} from 'react-redux';
import FloorOpen from '../../pages/HomeScreen/icon/FloorOpen.png';
import {BlurView} from '@react-native-community/blur';
import {
  convertTemperature,
  funType,
  settingConvert,
  funTable,
  modeType,
  dataX,
  dataY,
  settingConvertTian,
} from '../../utils/util';
import ACX from '../HomeScreen/icon/ACX.svg';
import ACY from '../HomeScreen/icon/ACY.svg';
import FloorHeating from '../HomeScreen/components/FloorHeating';
import Power from '../HomeScreen/icon/Power.svg';
import FloorDown from '../../pages/HomeScreen/icon/FloorDown.png';
import IconNotication from '../../static/svg/IconNotication.svg';

import FreshAirFanSences from './FreshAirFanSences';

import SettingItemHRvSences from './SettingItemHRvSences';
import FreshAirFanOn from '../HomeScreen/icon/FreshAirFanOn.png';
import { parseLinkageModels } from '../../utils/ModeConflict';

const getNoneBlock = num => {
  const list = [];
  for (let i = 0; i < num; i++) {
    list.push(i);
  }
  return list;
};

const getFanMax = (modelInfoStr,fanTemp) => {

  if(fanTemp){
    return 71;
  }
   if(modelInfoStr?.fanSpeedModelV2){
    return 3;
  }
  if (!modelInfoStr?.fanSpeedModel?.max_value) {
    return 6;
  }
 
  return parseInt(modelInfoStr?.fanSpeedModel?.max_value, 10);
};

const getNoneFun = modelInfoStr => {
  let num = 0;
  if (modelInfoStr?.ecoModel) {
    num++;
  }
  if (modelInfoStr?.elecModel) {
    num++;
  }
  if (modelInfoStr?.silentModel) {
    num++;
  }
  if (modelInfoStr?.sleepModel) {
    num++;
  }
  if (modelInfoStr?.forceModel) {
    num++;
  }
  if (modelInfoStr?.lightModel) {
    num++;
  }
  return num;
};

const ModeActionSheet: React.FC<any> = props => {
  const {open, onClose, onComplete, config, title,name, roomTemp,moreMessage,fanTemp,isMiniVWV} = props;

    const {userPreferences,currentHouseId} = useSelector(state => state.Mine);
 const { gatewayStateInfoListMore } = useSelector(state => state.Control);
  const modelInfoStr = props?.modelInfoStr || '{}';
  const getModeLength =()=>{
    if(modelInfoStr?.settingModelV2){
      return settingModelV2ListMore
      ? Object.keys(settingModelV2ListMore).length
      : 0
    }else{
      return modelInfoStr?.settingModel
      ? Object.keys(modelInfoStr?.settingModel).length
      : 0
    }
  }
  const [settingModelV2ListMore, setSettingModelV2ListMore] = useState({});
   const fetchSettingModel = async (item) => {
    let miniVWV = item?.modelInfoStr?.settingModelV2 === undefined

    if (!miniVWV && item?.modelInfoStr?.settingModelV2 && gatewayStateInfoListMore && item?.configInfo?.gatewaySn && currentHouseId !== null) {
      const result = await parseLinkageModels(item?.modelInfoStr?.settingModelV2, item?.configInfo?.gatewaySn, currentHouseId, item, gatewayStateInfoListMore);
      console.log('result', item?.roomId, result);
      return result;
    }
  };
useEffect(() => {
  const fetchData = async () => {
    // 1. 先处理异步函数
    const settingModelV2List = modelInfoStr?.settingModelV2 === undefined
      ? []
      : await fetchSettingModel(moreMessage);
    const settingModelV2ListMore = modelInfoStr?.settingModel
      ? modelInfoStr?.settingModel
      : {
          ...settingModelV2List?.configValue,
          ...settingModelV2List?.hiddenValue,
        };
    console.log('settingModelV2ListMore:', settingModelV2ListMore);
    // 如果需要设为状态，建议设置到 useState 里
    setSettingModelV2ListMore(settingModelV2ListMore);
  };

  fetchData();
}, [modelInfoStr, moreMessage, gatewayStateInfoListMore, currentHouseId]);
  const modeLength = getModeLength();
  const noneBlock = getNoneBlock(7 - modeLength);
  const y = useSharedValue(0);

  const itemWidth = Math.round((Dimensions.get('screen').width - 60) * 0.25);


  const [currentMode, setCurrentMode] = useState<
    'Auto' | 'Cold' | 'Dry' | 'Heat' | 'Setting' | 'Warm' | 'WarmHeat' | 'Wind' | 'RH'
  >('Auto');
  const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';
  const tempStep = userPreferences?.temperatureUnitScale === '1.0' ? 1 : 0.5;
  const [isDryMode, setIsDryMode] = useState(false);

  const [panelMode, setPanelMode] = useState(0);

  const [fan, setFan] = useState(null);
  const fanMax = getFanMax(modelInfoStr,fanTemp);

  const [powerOn,setPowerOn] = useState(true);
  const [tempValue,setTempValue] = useState(userPreferences?.temperatureUnit === 'f'?104:40);
 
  const [tempMax,setTempMax] = useState(50);
  const [tempMin,setTempMin] = useState(25);
  const [modelVisible,setModelVisible] = useState(false);
  const [openSlient,setOpenSlient] = useState(false);
  const [openSlientHen,setOpenSlientHen] = useState(false);
  const [ecoModelValue,setEcoModelValue] = useState(false);
  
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

  const [fill, setFill] = useState(null);

  const [selectedACX, setSelectedACX] = useState<number | null>(null);
  const [ACXLoop, setACXLoop] = useState<boolean>(false);
  const ACXRotate = useSharedValue('0deg');

  const [selectedACY, setSelectedACY] = useState<number | null>(null);
  const [ACYLoop, setACYLoop] = useState<boolean>(false);
  const ACYRotate = useSharedValue('0deg');
  const [hrvExchage,setHrvExchage] = useState();  // 换气类型

  const [hrvAir,setHrvAir] = useState();  // 换气量
  const [selectedBinary, setSelectedBinary] = useState(); // 保存二进制字符串
  const [RHValue,setRHValue] = useState(3);
  const [fun, setFun] = useState({
    Eco: false,
    EHeat: false,
    Force: false,
    Light: false,
    Mute: false,
    Sleep: false,
    WindX: false,
    WindY: false,
    Fresh: false,
  });
  const [disButtonList,setDisButtonList] = useState({
    Eco: false,
    EHeat: false,
    Force: false,
    Light: false,
    Mute: false,
    Sleep: false,
    Fresh:false,
  });

  const closeSheet = () => {
    let modeValue = -1;
    Object.keys(modeType)?.forEach(key => {
      if (modeType[key]?.mode === currentMode) {
        modeValue = settingModelV2ListMore && settingModelV2ListMore[key];
      }
    });
    let data = name === '智能净化'?{
      onOff: modelInfoStr?.onOffModel?.on,
      mode: modeValue,
      fan: fan,
      temperature: fill  || 26,
      originMode: currentMode,

      swing_lon:selectedACY !== null && selectedACY+2,
      swing_lat:selectedACX !== null && selectedACX +2,
      hrv_air:hrvAir,
      hrv_exchage:hrvExchage,
      hrv_state:selectedBinary,
      eco:ecoModelValue?1:0,
    }:
    currentMode === 'RH'?{
      onOff: modelInfoStr?.onOffModel?.on,
      mode: modeValue,
      fan: fan,
      RH: RHValue  || 3,
      originMode: currentMode,
      swing_lon:selectedACY !== null && selectedACY+2,
      swing_lat:selectedACX !== null && selectedACX +2,
    }:

    {
      
      onOff: modelInfoStr?.onOffModel?.on,
      mode: modeValue,
      fan: fanTemp &&  fan? fan+29:fan,
      temperature: fill  || 26,
      originMode: currentMode,
      swing_lon:selectedACY !== null && selectedACY+2,
      swing_lat:selectedACX !== null && selectedACX +2,
      hrv_air:hrvAir,
      hrv_exchage:hrvExchage,
      hrv_state:selectedBinary,
      eco:ecoModelValue?1:0,
    };
    if(moreMessage?.isFloorHeat){
      data.temperature = tempUnit === 'F'? convertTemperature(tempValue,'c',userPreferences?.temperatureUnitScale) : tempValue;
      data.onOff = powerOn;
   
    }
    Object.keys(fun)?.forEach(key => {
      if (fun[key]) {
        data[funTable[key]] = modelInfoStr[funType[key]]?.on;
      } else {
        data[funTable[key]] = modelInfoStr[funType[key]]?.off;
      }
      if (data[funTable[key]] === undefined) {
        delete data[funTable[key]];
      }
    });
    console.log(data);
    data.eco = ecoModelValue?1:0
    onComplete(data);
    onClose();
    cancelAnimation(ACYRotate);
  };

  const closeSheetFresh = (hrv_air,hrv_exchage,hrv_state) => {

    let data = {
      hrv_air:hrv_air,
      hrv_exchage:hrv_exchage,
      hrv_state:hrv_state,
      mode:moreMessage?.configInfoStr?.telemetry?.mode,
      temperature:moreMessage?.configInfoStr?.telemetry?.temperature
    };

    
    console.log(data);
    
    onComplete(data);
    onClose();
  };

  const handleType = () => {
    let mode = 'Auto';
    if (settingModelV2ListMore) {
      Object.keys(settingModelV2ListMore).forEach(key => {
        if (
          config?.mode?.toString() ==
          settingModelV2ListMore[key]?.toString()
        ) {
          mode = modeType[key].mode;
        }
      });
    }
    return mode;
  };

  useEffect(() => {
    console.log("当前的config",config);
    if (!open) {
      return;
    }
    y.value = withTiming(400, {duration: 100});
    if (config !== null && config !== undefined) {
      if(moreMessage?.isFloorHeat){
        setTempValue(tempUnit === 'F'?convertTemperature(config?.temperature,'f',userPreferences?.temperatureUnitScale) :config?.temperature)
        setPowerOn(config?.onOff)
        return;
      }
      const mode = handleType();
      if(mode === 'RH'){
        setRHValue(config?.RH || 3)
        if(config?.temperature < tempMin) {config.temperature = tempMin ;} 
        if(config?.temperature > tempMax ){config.temperature = tempMax ;} 
      }
      if (mode === 'Dry') {
        setIsDryMode(true);
      } else {
        setIsDryMode(false);
      }
      setCurrentMode(mode);
      setFan(fanTemp && config?.fan ? (config?.fan - 29) : (config?.fan ?? (fanTemp?0:3)));
      setTimeout(()=>{setFill(config?.temperature || 26);},1000) 
      setSelectedACY(config?.swing_lon && config?.swing_lon-2 || 0);
      setEcoModelValue(config?.eco === 1);
      
      if(config?.swing_lon && config?.swing_lon-2 === -1){
        setOpenSlient(true)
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
        ACYRotate.value = dataY[config?.swing_lon && config?.swing_lon-2 || 0];
      }
    
      setSelectedACX(config?.swing_lat && config?.swing_lat-2 || 0);
    
      if(config?.swing_lat && config?.swing_lat-2 === -1){
        setOpenSlientHen(true)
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
        ACXRotate.value = dataX[config?.swing_lat && config?.swing_lat-2 || 0];
      }
      const funList = {
        Eco: false,
        EHeat: false,
        Force: false,
        Light: false,
        Mute: false,
        Sleep: false,
        WindX: false,
        WindY: false,
      };
      Object.keys(config).forEach(item => {
        Object.keys(funTable).forEach(key => {
          if (
            item === funTable[key] &&
            config[item] === modelInfoStr[funType[key]]?.on
          ) {
            funList[key] = true;
          }
        });
      });
      console.log(funList);
      setFun(funList);
      let newdisButtonList = {
        Eco: true,
        EHeat: true,
        Force: true,
        Light: true,
        Mute: true,
        Sleep: true,
      }
      let anyButtonSetToFalse = false;
      Object.keys(newdisButtonList).forEach(key => {
        if (funList && funList[key] === true) {
          newdisButtonList[key] = false;
          anyButtonSetToFalse = true; // 标志变量更新为 true
        }
      });
      if (!anyButtonSetToFalse) {
        Object.keys(newdisButtonList).forEach(button => {
          newdisButtonList[button] = false;
        });
      }
      setDisButtonList(newdisButtonList)
      setHrvAir(config?.hrv_air)
      setHrvExchage(config?.hrv_exchage)
      setSelectedBinary(config?.hrv_state || '0000')
    } else {
      setFan((fanTemp?0:3));
      setFill(26);
      try {
        let mode = modeType[Object.keys(settingModelV2ListMore)[0]].mode || 'Auto';
        setCurrentMode(mode);
      } catch (error) {
        setCurrentMode('Auto')
      }
    }
  }, [open,settingModelV2ListMore]);

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_evt, gestureState) => {
      return gestureState.dy > 15 || gestureState.dy < -15;
    },
    onPanResponderMove: (e, gestureState) => {
      if (panelMode === 0) {
        if (gestureState.dy < 50 && gestureState.dy > -300) {
          y.value = gestureState.dy + 400;
        }
      } else if (panelMode === 1) {
        if (gestureState.dy > -50 && gestureState.dy < 300) {
          y.value = gestureState.dy + 150;
        }
      } else {
        if (gestureState.dy > -20 && gestureState.dy < 400) {
          y.value = gestureState.dy;
        }
      }
    },
    onPanResponderRelease: (_e, gestureState) => {
      if (panelMode === 0) {
        if (gestureState.dy < -50) {
          y.value = withTiming(150, {duration: 200});
          setPanelMode(1);
        } else {
          y.value = withTiming(400, {duration: 200});
          setPanelMode(0);
        }
      } else if (panelMode === 1) {
        if (gestureState.dy > 50) {
          y.value = withTiming(400, {duration: 200});
          setPanelMode(0);
        } else {
          y.value = withTiming(150, {duration: 200});
          setPanelMode(1);
        }
      } else {
        if (gestureState.dy > 200) {
          y.value = withTiming(400, {duration: 200});
          setPanelMode(0);
        } else if (gestureState.dy > 50) {
          y.value = withTiming(150, {duration: 200});
          setPanelMode(1);
        } else {
          y.value = withTiming(100, {duration: 200});
          setPanelMode(2);
        }
      }
    },
  });

  const changePanelMode = () => {
    if (panelMode === 2) {
      y.value = withTiming(400, {duration: 200});
      setPanelMode(0);
    }else{
      y.value = withTiming(400, {duration: 200});
      setPanelMode(0);
    }
  };

  const buttonMode = panelMode === 2 ? 'Setting' : panelMode === 3 ? 'XinWind': currentMode;

  const changeButtonList = (c, mode) => {
    // 如果 c 为 false，则将所有按钮设为 true
    if (!c) {
      const updatedButtonList = Object.keys(disButtonList).reduce((acc, key) => {
        acc[key] = false;
        return acc;
      }, {});
      setDisButtonList(updatedButtonList)
     
    } 
    // 如果 c 为 true，则只将 mode 对应的按钮设为 false，其他设为 true
    else {
      const updatedButtonList = Object.keys(disButtonList).reduce((acc, key) => {
        acc[key] = key === mode ? false : true;
        return acc;
      }, {});
      setDisButtonList(updatedButtonList)
    
    }
  };
  useEffect(()=>{
    if(moreMessage?.modelInfoStr){    
      if(tempUnit === 'F'){
        setTempMax(convertTemperature(moreMessage?.modelInfoStr?.temperatureModel?.max_value,'f',userPreferences?.temperatureUnitScale));
        setTempMin(convertTemperature(moreMessage?.modelInfoStr?.temperatureModel?.min_value,'f',userPreferences?.temperatureUnitScale));
      }else{
        setTempMax(moreMessage?.modelInfoStr?.temperatureModel?.max_value);
        setTempMin(moreMessage?.modelInfoStr?.temperatureModel?.min_value);
      }  
        
    }
  },[moreMessage,tempUnit])

  const setNowTemp = (value)=>{
   
    if(value>=tempMax){
        setTempValue(tempMax)
    }else if(value<=tempMin){
        setTempValue(tempMin)
    }else{
        setTempValue(value[0] || value)
    }
  }

    // 控制地暖设备的开关
    const operationPower = ()=>{
      setPowerOn(!powerOn)
   
    }
const famV2 = ['自动',
    '高',
    '中',
    '低'
  ]
    useEffect(()=>{
      if(tempUnit === 'F'){
        if(tempValue >= 113){
          setModelVisible(true);
      }
      }else{
        if(tempValue >= 45){
          setModelVisible(true);
      }
      }
    
    },[tempValue])

    const switchButtoon = ()=>{
      if(!openSlient){
        setOpenSlient(true);
      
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
        setOpenSlient(false);
        setTimeout(()=>{cancelAnimation(ACYRotate); ACYRotate.value = withTiming('-45deg', {
          duration: 750,
        });},1000) 
        setSelectedACY(2);
      }
     
    }
    const switchButtoonHen = ()=>{
      if(!openSlientHen){
        setOpenSlientHen(true);
      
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
        },500)
      }else{
        setOpenSlientHen(false);
        setTimeout(()=>{cancelAnimation(ACXRotate); ACXRotate.value = withTiming('-10deg', {
          duration: 500,
        });},1000) 
        setSelectedACX(2);
      
      }
     
    }

    useEffect(()=>{
      if(moreMessage?.extraInfoStr && JSON.parse(moreMessage?.extraInfoStr)?.hrv_type === 1){
        y.value = withTiming(100, {duration: 200});
        setPanelMode(3);
      }
    },[moreMessage?.extraInfoStr]) 
    const changeSetting =(value,type)=>{
      console.log(value,type);
      if(type === 'hrv_exchage'){
        setHrvExchage(value)
      }else if(type === 'hrv_air'){
        setHrvAir(value)
      }else if(type === 'eco'){
        console.log("eco",value);
        
        setEcoModelValue(value)
      }
      else{  
        setSelectedBinary(value)
      }
    }
  return (
    <Actionsheet
      isOpen={open}
      _backdrop={{bg: 'transparent'}}
      onClose={closeSheet}>
      <Actionsheet.Content
        maxHeight={'780'}
        bg={'#fff'}
        px={0}
        py={0}
        _dragIndicator={{bg: 'rgba(227, 232, 239, 1)'}}>
           {
            moreMessage?.isFloorHeat ? (
              <Center>
                 <Flex
                  direction="row"
                  justifyContent={'space-between'}
                  px={'24px'}
                  pb={'16px'}
                  borderBottomColor={'rgba(227, 232, 239, 1)'}
                  borderStyle={'solid'}
                  borderBottomWidth={1}>
                  <Pressable flex={1} onPress={closeSheet}>
                    <Close />
                  </Pressable>
                  <Center flex={1}>
                    <Text style={style.SheetTitle}>{title || ''}</Text>
                  </Center>
                  <Box flex={1} />
                </Flex>
                <Center w="100%" h="200px"  rounded="md"  mt={20} mb={4}>
                  <VStack space={2} alignItems="center"> 
                      <Center >
                          <Image  resizeMode="cover" source={FloorOpen} />
                          <Text style={style.text}>供水温度</Text>
                          <Text style={tempUnit === 'C'?style.textTemp:style.textTempF}>{`${tempValue}°${tempUnit}`}</Text>
                      </Center>
                      <Center ml={4} mr={4} mt={-12}>
                          <HStack my={'20px'}>
                              <Pressable
                                onPress={() => {
                                  const result = parseFloat(tempValue) - tempStep;
                                  setNowTemp(result)
                                
                                }}>
                                  <Minus style={style.avatarImage} color={ '#141923'} />
                              </Pressable>
                                  <Box flex={1} px={2} >
                                      <Slider
                                          value={tempValue}
                                          onValueChange={value => {setNowTemp(value)}}
                                          minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
                                          maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                                          thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                                          thumbStyle={{
                                              borderColor:'rgba(229, 31, 28, 1)',
                                              borderStyle: 'solid',
                                              borderWidth: 1,
                                          }}
                                          trackStyle={{height: 8, borderRadius: 360}}
                                          step={1}
                                          maximumValue={tempMax}
                                          minimumValue={tempMin}
                                          renderAboveThumbComponent={(index, value) => {
                                          return (
                                              <Box
                                              style={{
                                                  transform: [
                                                  {translateX: value === 0 ? -20.8 : -17.8},
                                                  {translateY: 8},
                                                  ],
                                              }}>
                                  
                                              </Box>
                                          );
                                          }}
                                      />
                                      
                                  </Box>
                              <Pressable
                                  onPress={() => {
                                  const result = parseFloat(tempValue) + tempStep;
                                  setNowTemp(result)
                                }}>
                                <Plus style={style.avatarImage} color={ '#141923'} />
                              </Pressable>
                          </HStack>
                      </Center>
                      {/* <Center mt={4}>
                        <Pressable onPress={()=>{operationPower()}}>
                          <Power color={powerOn ? 'rgba(229, 31, 28, 1)' : 'rgba(208, 213, 219, 1)'}/>
                        </Pressable>
                      </Center> */}
                  </VStack>
                </Center>
               
              
                <Box h={300} />
                <Center mb={10}>
                    <Button
                      bg={'rgba(229, 31, 28, 1)'}
                      _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                      style={{width: Dimensions.get('window').width - 40, height: 50}}
                      rounded={'full'}
                      onPress={closeSheet}>
                      <Center>
                        <Text style={style.ModalSaveText}>确定</Text>
                      </Center>
                    </Button>
                  </Center>
              </Center>
            ):
            moreMessage?.extraInfoStr && JSON.parse(moreMessage?.extraInfoStr)?.hrv_type === 0 && moreMessage?.deviceType === 'HRV' ? (
              <Center>
                  
                <FreshAirFanSences roomDetail={moreMessage} closeSheet={closeSheetFresh} /></Center>
              
            ):
            (
              <Center>
                <Flex
                  direction="row"
                  justifyContent={'space-between'}
                  px={'24px'}
                  pb={'16px'}
                  borderBottomColor={'rgba(227, 232, 239, 1)'}
                  borderStyle={'solid'}
                  borderBottomWidth={1}>
                  <Pressable flex={1} onPress={closeSheet}>
                    <Close />
                  </Pressable>
                  <Center flex={1}>
                    <Text style={style.SheetTitle}>{title || ''}</Text>
                  </Center>
                  <Box flex={1} />
                </Flex>
              
                <Center mt={'18px'}>
                  {/* <Text style={style.RoomTitle}>室内温度</Text> */}
                </Center>
                <Center mt={'8px'} mb={'20px'}>
                  {/* <HStack justifyContent={'center'} alignContent={'center'}>
                    <Temperature height={18} width={18} />
                    <Center mt={'-4px'}>
                      <Text style={style.RoomTitle}>{roomTemp}</Text>
                    </Center>
                  </HStack> */}
                </Center>
                {
                   moreMessage?.extraInfoStr && JSON.parse(moreMessage?.extraInfoStr)?.hrv_type === 1 && currentMode === 'Wind' ?
                   (
                    <Image  resizeMode="cover" source={FreshAirFanOn} />
                   ):
                   (
                    <TemperatureSimple
                    modelInfoStr={modelInfoStr}
                    currentMode={currentMode}
                    userPreferences={userPreferences}
                    fan={fan}
                    onChange={value => {
                      if (currentMode === 'Wind') {
                        setFan(value);
                      }else if(currentMode === 'RH'){
                      
                        setRHValue((value-30)/5)
                      } 
                      else {
                        if (userPreferences?.temperatureUnit === 'f') {
                          value = convertTemperature(
                            value,
                            'c',
                            userPreferences?.temperatureUnitScale === '1.0'
                              ? '1.0'
                              : '0.5',
                          );
                        }
                        setFill(value);
                      }
                    }}
                    fillValue={fill}
                    config={config}
                    moreMessage={moreMessage}
                    fanTemp={fanTemp}
                  />

                   )
                }
              
              
                <Box h={350} />
                <Animated.View
                  style={{
                    ...style.ControlPanel,
                    transform: [{translateY: y}],
                  }}>
                  <Box {...panResponder.panHandlers}>
                    <Center pt={2}>
                      <Box
                        height={'4px'}
                        bg={'rgba(227, 232, 239, 1)'}
                        width={'40px'}
                        rounded={'full'}
                      />
                    </Center>
                    <Flex
                      flexDirection={'row'}
                      flexWrap={'wrap'}
                      justifyContent={'space-evenly'}>
                         {
                         moreMessage?.extraInfoStr && JSON.parse(moreMessage?.extraInfoStr)?.hrv_type === 1 &&
                         
                         <ControlItemSimple
                          sheetMode
                          name="新风"
                          mode="XinWind"
                          currentMode={panelMode === 3 ? 'XinWind' : currentMode}
                          onPress={() => {
                            y.value = withTiming(panelMode === 3 ? 150 : 100, {
                              duration: 200,
                            });
                            setPanelMode(panelMode === 3 ? 1 : 3);
                          }}
                       />
                        } 
                      {settingModelV2ListMore &&
                        Object.keys(settingModelV2ListMore).map(item => {
                          const itemInfo = moreMessage?.deviceType === 'TFDS'? settingConvertTian(item): settingConvert(item);
                          return (
                            itemInfo && (
                              <ControlItemSimple
                                key={itemInfo.name + itemInfo.mode}
                                sheetMode
                                currentMode={buttonMode}
                                name={itemInfo.name}
                                mode={itemInfo.mode}
                                onPress={() => {
                                  if (itemInfo.mode === 'Dry') {
                                    setFan(1);
                                    setIsDryMode(true);
                                  } else {
                                    setIsDryMode(false);
                                  }
                                  if(itemInfo.mode === 'Wind'){
                                    setFan(1);
                                  }
                                  setCurrentMode(itemInfo.mode);
                                  changePanelMode();
                                  setFun({
                                    Eco: false,
                                    EHeat: false,
                                    Force: false,
                                    Light: false,
                                    Mute: false,
                                    Sleep: false,
                                    WindX: false,
                                    WindY: false,
                                  });
                                
                                  setDisButtonList({
                                    Eco: false,
                                    EHeat: false,
                                    Force: false,
                                    Light: false,
                                    Mute: false,
                                    Sleep: false,
                                  });
                                }}
                              />
                            )
                          );
                        })}
                         {
                         moreMessage?.extraInfoStr && JSON.parse(moreMessage?.extraInfoStr)?.hrv_type === 1 ?
                         <></>:
                         <ControlItemSimple
                         sheetMode
                         name="设置"
                         mode="Setting"
                         currentMode={buttonMode}
                         onPress={() => {
                           y.value = withTiming(panelMode === 2 ? 150 : 0, {
                             duration: 200,
                           });
                           setPanelMode(panelMode === 2 ? 1 : 2);
                         }}
                       />
                        } 
                     
                      {noneBlock.map(item => (
                        <Box h={90} width={itemWidth} key={'none' + item} />
                      ))}
                    </Flex>
                  </Box>
                  {panelMode === 1 && (currentMode !== "Heat" ) &&  !(moreMessage?.extraInfoStr && JSON.parse(moreMessage?.extraInfoStr)?.hrv_type === 1) && (
                    <Box
                      width={'100%'}
                      px={'20px'}
                      pt={'10px'}
                      borderTopColor={'rgba(227, 232, 239, 1)'}
                      borderStyle={'solid'}
                      borderTopWidth={1}>
                      <Text style={style.SectionTitle}>风速</Text>
                      <HStack my={'20px'}>
                        <Pressable
                          onPress={() => {
                            if (isDryMode && moreMessage?.outerFactory === 'Nanhai') {
                              return;
                            }
                            setFan(Math.max((currentMode !== 'Wind' || moreMessage?.outerFactory !== 'Hangzhou')?0:1, fan - 1));
                          }}>
                          <Minus
                            style={style.avatarImage}
                            color={isDryMode && moreMessage?.outerFactory === 'Nanhai' ? 'rgba(189, 188, 193, 1)' : '#141923'}
                          />
                        </Pressable>
                        <Box flex={1} px={2}>
                          <Slider
                            value={fan}
                            disabled={isDryMode && moreMessage?.outerFactory === 'Nanhai'}
                            onValueChange={value => {
                              if (isDryMode && moreMessage?.outerFactory === 'Nanhai') {
                                return;
                              }
                              setFan(value[0]);
                            }}
                            minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
                            maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                            thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                            thumbStyle={{
                              borderColor: isDryMode && moreMessage?.outerFactory === 'Nanhai'
                                ? 'rgba(189, 188, 193, 1)'
                                : 'rgba(229, 31, 28, 1)',
                              borderStyle: 'solid',
                              borderWidth: 1,
                            }}
                            trackStyle={{height: 8, borderRadius: 360}}
                            step={1}
                            maximumValue={fanMax}
                            minimumValue={  (currentMode !== 'Wind' || moreMessage?.outerFactory !== 'Hangzhou')?0:1}
                            renderAboveThumbComponent={(index, value) => {
                              return (
                                <Box style={style.AboveContainer}>
                                  <Box
                                    style={{
                                      ...style.AboveTextContainer,
                                      backgroundColor: isDryMode && moreMessage?.outerFactory === 'Nanhai'
                                        ? 'rgba(189, 188, 193, 1)'
                                        : 'rgba(229, 31, 28, 1)',
                                    }}>
                                    <Text style={style.AboveText}>
                                      {value === 0 ? '自动' :  fanTemp?value+29:isMiniVWV ? `${famV2[value]}` : `${value}速`}
                                      {/* {value === 0 ? '自动' : isMiniVWV ? `${famV2[value]}` : `${value}速`} */}
                                    </Text>
                                  </Box>
                                  <Center>
                                    <Tippy
                                      width={16}
                                      height={8}
                                      color={
                                        isDryMode && moreMessage?.outerFactory === 'Nanhai'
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
                        
                              (currentMode !== 'Wind' || moreMessage?.outerFactory !== 'Hangzhou') &&  !fanTemp &&
                              <Text style={{flex: 1, color: 'rgba(151, 163, 180, 1)'}}>
                              自动
                            </Text>
                            }
                        
                            { !fanTemp && getNoneBlock(fanMax).map((value, index) => (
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
                            if (isDryMode && moreMessage?.outerFactory === 'Nanhai') {
                              return;
                            }
                            setFan(Math.min(fanMax, fan + 1));
                          }}>
                          <Plus
                            style={style.avatarImage}
                            color={isDryMode && moreMessage?.outerFactory === 'Nanhai' ? 'rgba(189, 188, 193, 1)' : '#141923'}
                          />
                        </Pressable>
                      </HStack>
                      <HStack alignItems={'center'}>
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
                                    transform: [{rotateZ: selectedACY === 5?'0deg':ACYRotate}],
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
                          <VStack space={3} alignItems={'center'} flex={1} mr={6}>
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
                            <Box ml={8} >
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
                                      setOpenSlientHen(false)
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
                            <Center mt={8}>
                              <Text style={style.WindText}>{getWindTitleX()}</Text>
                            </Center>
                          </VStack>
                        ) : (
                          <Center />
                        )}
                       
                      </HStack>
                    </Box>
                  )}
                  {panelMode === 2 && (
                    <Box
                      width={'100%'}
                      px={'20px'}
                      pt={'10px'}
                      borderTopColor={'rgba(227, 232, 239, 1)'}
                      borderStyle={'solid'}
                      borderTopWidth={1}>
                      <Text style={style.SectionTitle}>更多</Text>
                      {modelInfoStr?.ecoModel && (currentMode !== "Heat" )  && (
                        <Box mt={'8px'}>
                          <SettingItem
                            name="经济运行"
                            mode="Eco"
                            checked={fun?.Eco === true}
                            onPress={(mode, checked) => {
                              setFun({...fun, [mode]: checked});
                              changeButtonList(checked,mode)
                            }}
                            disabled={disButtonList['Eco']}
                          />
                        </Box>
                      )}
                       {modelInfoStr?.fresh && (currentMode !== "Heat" )  &&  (
                        <Box mt={'8px'}>
                          <SettingItem
                            name="空清模式"
                            mode="Fresh"
                            checked={
                              fun?.Fresh === true
                            }
                            onPress={(mode, checked) => {
                              setFun({...fun, [mode]: checked});
                              changeButtonList(checked,mode)
                            }}
                            disabled={disButtonList["Fresh"]}
                          />
                        </Box>
                      )}
                      {/* {modelInfoStr?.elecModel && (
                        <Box mt={'8px'}>
                          <SettingItem
                            name="电辅热加热"
                            mode="EHeat"
                            checked={fun?.EHeat === true}
                            onPress={(mode, checked) => {
                              setFun({...fun, [mode]: checked});
                              changeButtonList(checked,mode)
                            }}
                            disabled={disButtonList['EHeat']}
                          />
                        </Box>
                      )} */}
                      {modelInfoStr?.silentModel && (currentMode !== "Heat" )  && (
                        <Box mt={'8px'}>
                          <SettingItem
                            name="静音"
                            mode="Mute"
                            checked={fun?.Mute === true}
                            onPress={(mode, checked) => {
                              setFun({...fun, [mode]: checked});
                              changeButtonList(checked,mode)
                            }}
                            disabled={disButtonList['Mute']}
                          />
                        </Box>
                      )}
                      {modelInfoStr?.sleepModel && (currentMode !== "Heat" )  && moreMessage?.outerFactory !== 'Hangzhou' && (
                        <Box mt={'8px'}>
                          <SettingItem
                            name="睡眠"
                            mode="Sleep"
                            checked={fun?.Sleep === true}
                            onPress={(mode, checked) => {
                              setFun({...fun, [mode]: checked});
                              changeButtonList(checked,mode)
                            }}
                            disabled={disButtonList['Sleep']}
                          />
                        </Box>
                      )}
                      {modelInfoStr?.forceModel && (currentMode !== "Heat" )  && currentMode !== 'Dry' &&(
                        <Box mt={'8px'}>
                          <SettingItem
                            name="强劲"
                            mode="Force"
                            checked={fun?.Force === true}
                            onPress={(mode, checked) => {
                              setFun({...fun, [mode]: checked});
                              changeButtonList(checked,mode)
                            }}
                            disabled={disButtonList['Force']}
                          />
                        </Box>
                      )}
                      {modelInfoStr?.lightModel && (currentMode !== "Heat" )  && (
                        <Box mt={'8px'} mb={'15px'}>
                          <SettingItem
                            name="灯光"
                            mode="Light"
                            checked={fun?.Light === true}
                            onPress={(mode, checked) => {
                              setFun({...fun, [mode]: checked});
                              changeButtonList(checked,mode)
                            }}
                            disabled={disButtonList['Light']}
                          />
                        </Box>
                      )}
                      {getNoneBlock(6 - getNoneFun(modelInfoStr)).map(item => (
                        <Box key={'nonefun' + item} h={'60px'} />
                      ))}
                    </Box>
                  )}
                  {
                    panelMode === 3 && (currentMode !== "Heat" )  && modelInfoStr?.hrv_exchage && (
                      <Box mt={10} ml={4}>
                        <SettingItemHRvSences
                          name="换气类型"
                          mode="hrv_exchage"
                          checked={
                            false
                          }
                          onPress={(value)=>changeSetting(value,'hrv_exchage')}
                          modelInfoStr={modelInfoStr}
                          config={config}
                        />
                      </Box>
             
                    )
                  }
                   {
                    panelMode === 3 && (currentMode !== "Heat" )  && modelInfoStr?.hrv_air && (
                      <Box mt={'8px'} ml={4}>
                        <SettingItemHRvSences
                          name="换气量"
                          mode="hrv_air"
                          checked={
                            false
                          }
                          onPress={(value)=>changeSetting(value,'hrv_air')}
                          modelInfoStr={modelInfoStr}
                          config={config}
                        />
                      </Box>
             
                    )
                  }
                   {
                    panelMode === 3 && (currentMode !== "Heat" )  && modelInfoStr?.hrv_state && (
                      <Box mt={'8px'} ml={4}>
                        <SettingItemHRvSences
                          name="运行状态"
                          mode="hrv_state"
                          checked={
                            false
                          }
                          onPress={(value)=>changeSetting(value,'hrv_state')}
                          modelInfoStr={modelInfoStr}
                          config={config}
                        />
                      </Box>
             
                    )
                  }
                   {
                    panelMode === 3 && (currentMode !== "Heat" )  &&  modelInfoStr?.ecoModel &&(
                      <Box mt={'8px'} ml={4} mb={5}>
                        <SettingItemHRvSences
                          name="节能模式"
                          mode="eco"
                          checked={
                            ecoModelValue
                          }
                          onPress={(value)=>changeSetting(value,'eco')}
                          modelInfoStr={modelInfoStr}
                          config={config}
                        />
                      </Box>
             
                    )
                  }
                  <Center mt={panelMode > 0 ? 4 : 10}>
                    <Button
                      bg={'rgba(229, 31, 28, 1)'}
                      _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                      style={{width: Dimensions.get('window').width - 40, height: 50}}
                      rounded={'full'}
                      onPress={closeSheet}>
                      <Center>
                        <Text style={style.ModalSaveText}>确定</Text>
                      </Center>
                    </Button>
                  </Center>
                </Animated.View>
            </Center>
            )
          }
        {modelVisible && (
           <View
           style={[style.absolute, { backgroundColor: 'transparent' }]} // 设置背景透明
           
         />
        )}
      <Modal isOpen={modelVisible} size="lg" _backdrop={{bg: '#000'}}>
        <Modal.Content maxWidth="300" borderRadius={20}>
            <Modal.Body>
            <Flex direction="column" mt={5} px={2}>
                <Center>
                <IconNotication />
                </Center>
                <Center flex={1} mt={2}>
                <Text style={style.ModalTitle}>温馨提示</Text>
                </Center>
                <Center flex={2} mt={1}>
                <Text style={style.ModalTitleSmall}>{`温度设定过高时，会显著增加设备的耗电量，建议您将温度设定在${tempUnit === 'C'?45:113}°以下`}</Text>
                </Center>
                <Box flex={0.5} />
                <Button
                    style={{width: '100%', height: 46}}
                    mt={4}
                    bg={'rgba(227, 232, 239, 1)'}
                    _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                    rounded={'full'}
                    onPress={()=>setModelVisible(false)}
                >
                    <Center>
                        <Text style={style.ModalTitleSmall}>确定</Text>
                    </Center>
                    </Button>
            </Flex>
            </Modal.Body>
        </Modal.Content>
      </Modal>
      </Actionsheet.Content>
    </Actionsheet>
  );
};

const style = StyleSheet.create({
  ModalTitle:{
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000',
},
ModalTitleSmall:{
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000',
    alignContent:'center',
    textAlign:'left'
},  
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  SheetTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '500',
  },
  RoomTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 18,
    fontWeight: '500',
  },
  ControlPanel: {
    width: '100%',
    backgroundColor: 'rgba(248,250,252, 1)',
    height: 750,
    position: 'absolute',
    bottom: 0,
    borderRadius: 16,
  },
  ModalSaveText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  text: {
    position: 'absolute',
    bottom:110,
    color: '#000', // 根据需要设置文字颜色
    fontSize: 16, // 根据需要设置文字大小
    textAlign:'center',
    fontFamily: 'PingFang SC',
    fontWeight:'bold'
}, 
textTemp: {
    position: 'absolute',
   bottom:140,
    color: '#000', // 根据需要设置文字颜色
    fontSize: 40, // 根据需要设置文字大小
     fontWeight:'bold',
    fontFamily: 'PingFang SC',
},
textTempF: {
  position: 'absolute',
  bottom:140,
  color: '#000', // 根据需要设置文字颜色
  fontSize: 36, // 根据需要设置文字大小
   fontWeight:'bold',
  fontFamily: 'PingFang SC',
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

export default ModeActionSheet;
