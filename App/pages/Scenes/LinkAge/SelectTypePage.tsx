import {
  Actionsheet,
  Box,
  Button,
  Center,
  Divider,
  FlatList,
  Flex,
  HStack,
  Input,
  Menu,
  Pressable,
  VStack,
} from 'native-base';
import React, {useEffect, useRef, useState} from 'react';
import {
  Dimensions,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text as AText,
  View,
  TouchableOpacity,
  TextInput,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import Text from '../../../utils/Text';
import {PickerView, Switch} from '@ant-design/react-native';
import {useDispatch, useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import Notification from '../../HomeScreen/icon/Notification.svg';
import HouseSelector from '../../components/HouseSelector';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ErrorModal from '../../Login/ErrorModal';

import Auto from '../../HomeScreen/icon/ControlPanel/Auto.svg';
import Cold from '../../HomeScreen/icon/ControlPanel/Cold.svg';
import Dry from '../../HomeScreen/icon/ControlPanel/Dry.svg';
import Heat from '../../HomeScreen/icon/ControlPanel/Heat.svg';
import Setting from '../../HomeScreen/icon/ControlPanel/Setting.svg';
import Warm from '../../HomeScreen/icon/ControlPanel/Warm.svg';
import WarmHeat from '../../HomeScreen/icon/ControlPanel/WarmHeat.svg';
import Wind from '../../HomeScreen/icon/ControlPanel/Wind.svg';
import EditIcon from '../../../static/svg/EditIcon.svg';
import {Slider} from '@miblanchard/react-native-slider';
import Plus from '../../HomeScreen/icon/Plus.svg';
import Minus from '../../HomeScreen/icon/Minus.svg';
import SelectLocation from './SelectLocation';
import { BlurView } from '@react-native-community/blur';
import { iduErrorListFetch } from '../../../services/test/appScenes';

const getNoticeDot = noticeNum => {
  return noticeNum > 0 ? <Box style={style.NotificationDot} /> : null;
};

export const ModeIcon = {
  Auto: <Auto height={16} width={16} color={'rgba(229, 31, 28, 1)'} />,
  Cold: <Cold height={16} width={16} color={'rgba(0, 100, 209, 1)'} />,
  Dry: <Dry height={16} width={16} color={'rgba(100, 180, 225, 1)'} />,
  RH: <Dry height={16} width={16} color={'rgba(100, 180, 225, 1)'} />,
  Heat: <Heat height={16} width={16} color={'rgba(235, 114, 11, 1)'} />,
  Setting: <Setting height={16} width={16} color={'rgba(42, 71, 230, 1)'} />,
  Warm: <Warm height={16} width={16} color={'rgba(229, 31, 28, 1)'} />,
  WarmHeat: <WarmHeat height={16} width={16} color={'rgba(249, 58, 58, 1)'} />,
  Wind: <Wind height={16} width={16} color={'rgba(80, 190, 190, 1)'} />,
};
const getBottom = () => {
  return Platform.OS === 'ios' ? 120 : 70;
};
const getPadding = () => {
  return Platform.OS === 'ios' ? 180 : 118;
};

export const TitleName = {
  temperature: '温度',
  weather: '天气',
  humidity: '湿度',
  aqi: '空气质量',
  pm25: 'PM2.5',
  tvoc: 'TVOC',
  hcho: '甲醛',
  co2: '二氧化碳',
  Aux_onoff__idcb: '开关',
  T_set: '温度',
  hum: '湿度',
  I_fan: '风速',
  I_mode: '工作模式',
  error:'内机故障',
};

const SelectTypePage: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {noticeNum} = useSelector(state => state.Upgrade);
  const {SelectItemType,MetOrDevFlag,DiySelectDeviceId,DiySelectConfigStr} = useSelector(state => state.Scenes);
  const [MineTestingSum, setMineTestingSum] = useState({
    MessageCenter: 0,
  });
  const bottomY = getBottom();
  const bottomPadding = getPadding();
  const [weekdays,setWeekdays] = useState([]);
  const tabs = [{key:'lt',value:'小于'},{key:'eq',value:'等于'},{'key':'gt',value:'大于'}];
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedDay, setSelectedDay] = useState(null);
  const [SubmitLoading, setSubmitLoading] = useState(false);
  const [tempValue, setTempValue] = useState(30);
  const [tempStep, setTempStep] = useState(1);
  const [tempMax, setTempMax] = useState(40);
  const [tempMin, setTempMin] = useState(-40);
  const [selectVisible, setSelectVisible] = useState(false);
  const [pickResult, setPickResult] = useState({});
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [danWei,setDanWei]=useState('°C');
  const loadClicks = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('MineTestingSum');
      if (storedTabSum) {
        setMineTestingSum(JSON.parse(storedTabSum)); // 解析并更新状态
      }
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
      await AsyncStorage.setItem(
        'MineTestingSum',
        JSON.stringify(MineTestingSum),
      ); // 保存到 AsyncStorage
    }
  };
  const [errorList,setErrorList] = useState([]);
  const getValueAll = (DiySelectConfigStr) => {
    if(SelectItemType === 'I_fan' && JSON.parse(DiySelectDeviceId?.extraInfoStr)?.C_Tier == 5){
      return DiySelectConfigStr?.state_value ? DiySelectConfigStr?.state_value - 29 : 0;
    }else{
      return DiySelectConfigStr?.state_value ?? tempValue;
    }
  }
  useEffect(()=>{
    
    if(DiySelectConfigStr && Object.keys(DiySelectConfigStr).length > 0){
      setSelectedDay(getKeys(DiySelectConfigStr?.state_key, DiySelectConfigStr?.state_value));
      setActiveIndex(DiySelectConfigStr?.compare_type === 'eq' ? 1 : DiySelectConfigStr?.compare_type === 'gt' ? 2 : 0);
      setTempValue(getValueAll(DiySelectConfigStr));
      setPickResult({items:[{label:DiySelectConfigStr?.province},{label:DiySelectConfigStr?.city},{label:DiySelectConfigStr?.district}]});
    
    }
   
  },[DiySelectConfigStr,errorList])
  // 从 AsyncStorage 读取点击次数
  useEffect(() => {
    loadClicks();
  }, []);

  const [fanType,setFanType] = useState(false);
  useEffect(() => {
    if(SelectItemType === 'error'){
      iduErrorListFetch(DiySelectDeviceId?.snCode).then(res => {
  
      
      // 获取 JSON 字符串
      const errorCodeString = res?.data?.iduErrorListFetch?.error_code_string;
     
      
      // 解析 JSON 字符串为数组
      let parsedResult = null;
      try {
        parsedResult = errorCodeString ? JSON.parse(errorCodeString) : null;
      } catch (error) {
       
        parsedResult = null;
      }
      
      
      setErrorList(parsedResult);
      
      // 注意：这里是检查 parsedResult，不是原始的 errorCodeString
      const nameList = Array.isArray(parsedResult)
        ? ["正常", ...parsedResult.map(item => item.name)]
        : ["正常"];
      
      setWeekdays(nameList);
      
    });
    }
    if(SelectItemType === 'I_fan'){
   
      if(JSON.parse(DiySelectDeviceId?.extraInfoStr)?.C_Tier == 5){
        setFanType(true)
        setTempMax(71);
        setTempMin(0);
     
      }else{
        setFanType(false)
      }
    }
    
  }, [DiySelectDeviceId]);



  // 更新点击次数并存储到 AsyncStorage
  const handleTabPress = async tabKey => {
    try {
      const result = await AsyncStorage.getItem('MineTestingSum');
      const storedTabSum = JSON.parse(result);
      const updatedTabSum = {
        ...storedTabSum,
        [tabKey]: isNaN(storedTabSum[tabKey])
          ? 0 + 1
          : storedTabSum[tabKey] + 1,
      };

      await AsyncStorage.setItem(
        'MineTestingSum',
        JSON.stringify(updatedTabSum),
      ); // 保存到 AsyncStorage
    } catch (error) {
      await AsyncStorage.setItem(
        'MineTestingSum',
        JSON.stringify(MineTestingSum),
      ); // 保存到 AsyncStorage
      console.error('Failed to save tab clicks to AsyncStorage', error);
    }
  };

  useEffect(()=>{
    if(SelectItemType === 'humidity'){
      setWeekdays(['干燥','舒适','潮湿'])
    }else if(SelectItemType === 'weather'){
      setWeekdays(['晴天','阴天','雨天','雪天','霾天'])
    }else if(SelectItemType === 'pm25'){
      setWeekdays(['优','良','污染'])
    }else if(SelectItemType === 'aqi'){
      setWeekdays(['优','良','污染'])
    }else if(SelectItemType === 'tvoc'){
      setDanWei("mg/m³")
        setTempMax(3000);
      setTempMin(0);
    }else if(SelectItemType === 'hcho'){
      setDanWei("mg/m³")
      setTempMax(300);
      setTempMin(0);
    }else if(SelectItemType === 'co2'){
      setDanWei("ppm")
      setTempMax(50000);
      setTempMin(0);
    }else if(SelectItemType === 'Aux_onoff__idcb'){
      setWeekdays(['开','关'])
    }else if(SelectItemType === 'T_set'){
      // setWeekdays(['29','30','31'])
      setTempMax(35);
      setTempMin(15);
    }else if(SelectItemType === 'hum'){
      setDanWei('%')
      setTempMax(100);
      setTempMin(0);
    }else if(SelectItemType === 'I_fan'){
      setWeekdays(['自动','高','中','低'])
    }else if(SelectItemType === 'I_mode'){
      setWeekdays(['制冷','制热','送风','除湿','地暖','制热+地暖'])
    }
  },[SelectItemType])
  const onSubmit=()=>{
    const valueNum = parseFloat(tempValue);
  
    if (isNaN(valueNum) && (SelectItemType === 'temperature' || SelectItemType === 'T_set')) {
      setErrorVisible(true);
      setErrorMessage("请输入温度");
      return;
    }
        handleBlur();   
   
       if(MetOrDevFlag === 'weather'){
          submit()
        }else{
          submitState();
        }
    
  }
  const submit =()=>{
    
    if(!pickResult || Object.keys(pickResult).length === 0){
      setErrorVisible(true);
      setErrorMessage("请选择当前城市");
      return;
    }
    setSubmitLoading(true);
  
    dispatch({
      type: 'Scenes/updateState',
      payload: {
        WeatherInfo: SelectItemType === 'temperature'? {
          condition_type:'weather',
          key:SelectItemType,
          state_key:SelectItemType,
          state_value: tempValue>tempMax?tempMax:tempValue<tempMin?tempMin:tempValue,
          province:pickResult?.items?.map((item: any) => item.label)[0],
          city:pickResult?.items?.map((item: any) => item.label)[1],
          district:pickResult?.items?.map((item: any) => item.label)[2],
          compare_type:tabs[activeIndex]?.key,
        }:{
          condition_type:'weather',
          key:SelectItemType,
          state_key:SelectItemType,
          province:pickResult?.items?.map((item: any) => item.label)[0],
          city:pickResult?.items?.map((item: any) => item.label)[1],
          district:pickResult?.items?.map((item: any) => item.label)[2],
          compare_type:'eq',
          state_value:selectedDay,
        },
      },
    });
    
    setTimeout(() => {
      setSubmitLoading(false);
      navigation.navigate('AddLinkPageDIYSences');
    }, 100);
    
  }
  const getKeys = (key, value) => {
  // 数字转中文的映射
  const fanMap = { 0: '自动', 1: '高', 2: '中', 3: '低' };
  const modeMap = { 0: '制冷', 1: '制热', 2: '送风', 3: '除湿', 4: '地暖', 5: '制热+地暖' };
  
  if (key === 'Aux_onoff__idcb') {
    return value == 1 ? '开' : '关';
  } else if (key === 'I_fan') {
    return fanMap[value] || '自动';
  } else if (key === 'I_mode') {
    return modeMap[value] || '制冷';
  } else if (key === 'error') {
   
    if (value === 0) return '正常';
    
    
    const errorListParsed = errorList;
    const found = errorListParsed.find(item => item.code == value);
    return found ? found.name : '正常';
  }else{
    return value;
  }
};
  const getValue =(key,value)=>{
    if(key === 'Aux_onoff__idcb'){
      return value === '开'?1:0;
    }else if(key === 'I_fan'){
      return value === '自动'?0:value === '高'?1:value === '中'?2:value === '低'?3:0;
    }else if(key === 'I_mode'){
      return value === '制冷'?0:value === '制热'?1:value === '送风'?2:value === '除湿'?3:value === '地暖'?4:value === '制热+地暖'?5:0;
    }else if(key === 'error'){
      return value === '正常'?0:errorList.find(item=>item.name === value)?.code;
    }
  }
  const getKey =(key,value)=>{
    if(key === 'error'){
      return value === '正常'?'error':errorList.find(item=>item.name === value)?.code;
    }
  }


  const submitState=()=>{
  dispatch({
        type: 'Scenes/updateState',
        payload: {
          WeatherInfo: ['T_set','hum','co2','tvoc','hcho'].includes(SelectItemType)? {
            condition_type:'state',
            key:SelectItemType + DiySelectDeviceId?.roomId,
            state_value: tempValue>tempMax?tempMax:tempValue<tempMin?tempMin:tempValue,
            select_value:tempValue>tempMax?tempMax:tempValue<tempMin?tempMin:tempValue,
            state_key:SelectItemType,
            room_id:parseInt(DiySelectDeviceId?.roomId),  
            room_name:DiySelectDeviceId?.roomName,
            compare_type:tabs[activeIndex]?.key,
            danWei,
          }:{
            condition_type:'state',
            key:SelectItemType + DiySelectDeviceId?.roomId,
            compare_type:'eq',
            state_key:SelectItemType,
            state_value: fanType ? (tempValue?tempValue+29:0) : getValue(SelectItemType,selectedDay),
            select_value:fanType ? (tempValue?tempValue+29:0) : selectedDay,
            room_id:parseInt(DiySelectDeviceId?.roomId),  
            room_name:DiySelectDeviceId?.roomName,
            danWei:'',
            num_key:getKey(SelectItemType,selectedDay),
          },
        },
      });
      
      setTimeout(() => {
        setSubmitLoading(false);
        navigation.navigate('AddLinkPageDIYSences');
      }, 100);
  }

 const [isEditable, setIsEditable] = useState(false);
  const inputRef = useRef(null);

  const handleEdit = () => {
    setIsEditable(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100); // 等待渲染完成再聚焦
  };
   const handleBlur = () => {
    setIsEditable(false);
    const valueNum = parseFloat(tempValue);
    if (isNaN(valueNum)) {
      setTempValue(0);
      return;
    }
    if (valueNum < tempMin) {
      setTempValue(tempMin);
    } else if (valueNum > tempMax) {
      setTempValue(tempMax);
    } else {
      setTempValue(valueNum);
    }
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
                handleTabPress('MessageCenter');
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
                <Text style={style.titleStyle}>{TitleName[SelectItemType]}</Text>
              </Center>
              <Box flex={1} />
            </HStack>
          </VStack>
          {
            MetOrDevFlag === 'weather' && 
               <Pressable
                onPress={() => {
                  setSelectVisible(true)
                }}
                w="auto"
                ml={'16px'}
                mr={'16px'}
                mt={'10px'}
                mb="2px">
                <Center h="16" bg={'#FFFFFF'} rounded="16">
                  <HStack
                    w="100%"
                    alignItems="center"
                    justifyContent="space-between">
                    
                    <Center flex={1} pl={4}>
                      <Text style={style.zoneLabel}>当前城市</Text>
                    </Center>
                    <Center pr={4}>
                        <HStack>
                             <Text style={style.zoneLabelSmall}>{pickResult?.items?.map((item: any) => item.label).join(',')}</Text>
                            <MaterialCommunityIcons
                                name={'chevron-right'}
                                color={'#000'}
                                size={24}
                            />
                        </HStack>
                     
                    </Center>
                  </HStack>
                </Center>
            </Pressable>
          }
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
           <View style={style.card} >
                {
                       (SelectItemType === 'temperature' || SelectItemType === 'T_set' || SelectItemType === 'co2' || SelectItemType === 'hcho' || SelectItemType === 'tvoc' || SelectItemType === 'hum') && (
                        <>
  <View style={style.container2}>
                    <View style={style.tabWrapper}>
                        {tabs.map((tab, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[
                            style.tabButton,
                            activeIndex === index && style.activeTabButton,
                            ]}
                            onPress={() => setActiveIndex(index)}
                        >
                            <Text
                            style={[
                                style.tabText,
                                activeIndex === index && style.activeTabText,
                            ]}
                            >
                            {tab.value}
                            </Text>
                        </TouchableOpacity>
                        ))}
                    </View>
                    </View>
                    <Center>
                      <View style={{ flexDirection: 'row', }}>
                          <TextInput
                            ref={inputRef}
                            style={[style.SelectTitleBig, { borderBottomWidth: isEditable ? 1 : 0 }]}
                            value={tempValue?.toString()}
                            onChangeText={(text) => {
                                // 保留数字、小数点和负号
                                let numericText = text.replace(/[^0-9.-]/g, '');
                                console.log('numericText',numericText)
                                // 确保只有一个负号，且只能在开头
                                if (numericText.includes('-')) {
                                    // 如果有多个负号，只保留第一个且必须在开头
                                    const firstMinusIndex = numericText.indexOf('-');
                                    if (firstMinusIndex === 0) {
                                        // 开头有负号，移除其他所有负号
                                        numericText = '-' + numericText.substring(1).replace(/-/g, '');
                                    } else {
                                        // 负号不在开头，移除所有负号
                                        numericText = numericText.replace(/-/g, '');
                                    }
                                }
                                
                                // 确保只有一个小数点
                                const dotIndex = numericText.indexOf('.');
                                if (dotIndex !== -1) {
                                    // 已经有小数点，移除后面所有的小数点
                                    numericText = numericText.substring(0, dotIndex + 1) + 
                                                numericText.substring(dotIndex + 1).replace(/\./g, '');
                                }
                                
                                // 特殊处理：允许单独的负号
                                if (numericText === '-') {
                                    setTempValue('-');
                                } 
                                // 处理空值
                                else if (numericText === '') {
                                    setTempValue('');
                                }
                                // 处理有效数字
                                else {
                                    const numValue = parseFloat(numericText);
                                    if (!isNaN(numValue)) {
                                        setTempValue(numValue);
                                    }
                                }
                            }}
                            editable={isEditable}
                            onBlur={handleBlur}
                            onSubmitEditing={handleBlur}
                        />
                         <Text style={style.SelectTitleBig}>{danWei}</Text>
                            <Pressable style={{position: 'absolute', right: -60, top: 30}} onPress={()=>{handleEdit()}}>
                            <EditIcon
                                style={style.deviceIcons}
                                color={'#6B7583'}
                                />
                            </Pressable>
                      </View>
                       
                        <Center ml={4} mr={4} mt={-2}>
                        <HStack my={'20px'}> 
                            <Pressable
                            onPress={() => {
                                const result = parseFloat(tempValue === '-' || tempValue === '' ? tempMin : tempValue) - tempStep;
                                if(result<tempMin){
                                  setTempValue(tempMin);
                                }else{
                                  setTempValue(result);
                                }
                            }}>
                            <Minus style={style.avatarImage} color={'#141923'} />
                            </Pressable>
                            <Box flex={1} px={2}>
                            <Slider
                                value={tempValue === '-' || tempValue === '' ? tempMin : tempValue}
                                onValueChange={value => {
                                setTempValue(value[0])
                                }}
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
                                const result = parseFloat(tempValue === '-' || tempValue === '' ? tempMin : tempValue) + tempStep;
                                if(result>tempMax){
                                  setTempValue(tempMax);
                                }else{
                                  setTempValue(result);
                                }
                            }}>
                            <Plus style={style.avatarImage} color={'#141923'} />
                            </Pressable>
                        </HStack>
                        </Center>
                    </Center>
                        </>
                       )
                }
              
            {
                SelectItemType !== 'temperature' && SelectItemType !== 'T_set' && SelectItemType !== 'co2' && SelectItemType !== 'hcho' && SelectItemType !== 'tvoc' && SelectItemType !== 'hum' && !fanType &&
                     <FlatList
                        data={weekdays}
                        keyExtractor={(item) => item}
                        scrollEnabled={false}
                        renderItem={({ item }) => (
                        <TouchableOpacity
                            style={style.optionRow}
                            onPress={() => setSelectedDay(item)}
                            activeOpacity={0.8}
                        >
                            <Text style={style.labelItem}>{item}</Text>
                            <View style={[style.radioOuter,selectedDay == item && { borderColor: '#E51F1C', borderWidth: 6 },]}/>
                        
                        </TouchableOpacity>
                        )}
                    />
            }
            {
              fanType && (
                 <>

                    <Center>
                      <View style={{ flexDirection: 'row', }}>
                         
                        <Text  style={[style.SelectTitleBig, { borderBottomWidth: isEditable ? 1 : 0 }]}>{tempValue == 0?'自动':tempValue+29}</Text>
                           
                      </View>
                       
                        <Center ml={4} mr={4} mt={-2}>
                        <HStack my={'20px'}> 
                            <Pressable
                            onPress={() => {
                                const result = parseFloat(tempValue) - tempStep;
                                if(result<tempMin){
                                  setTempValue(tempMin);
                                }else{
                                  setTempValue(result);
                                }
                            }}>
                            <Minus style={style.avatarImage} color={'#141923'} />
                            </Pressable>
                            <Box flex={1} px={2}>
                            <Slider
                                value={tempValue}
                                onValueChange={value => {
                                setTempValue(value[0])
                                }}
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
                                if(result>tempMax){
                                  setTempValue(tempMax);
                                }else{
                                  setTempValue(result);
                                }
                            }}>
                            <Plus style={style.avatarImage} color={'#141923'} />
                            </Pressable>
                        </HStack>
                        </Center>
                    </Center>
                        </>
              )
            }
           
            </View>
        </TouchableWithoutFeedback>
            
            {
                SelectItemType === 'humidity' &&    <Flex ml={6}><Text style={style.footTextStyle}>{`干燥(0%-40%)，舒适(40%-70%)，潮湿(70%-100%)`}</Text></Flex>
            }
          
             <Center w="100%" mt={2} mb={4}>
                { (
                    <HStack space={4} justifyContent="center">
                    <Button
                        style={{width: 166, height: 50}}
                        bg={'rgba(227, 232, 239, 1)'}
                        _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                        rounded={'full'}
                        ml={2}
                        onPress={() => {navigation.goBack()}}>
                        <Center>
                        <Text style={style.ModalCancelText}>取消</Text>
                        </Center>
                    </Button>
                    <Button
                        bg={'rgba(229, 31, 28, 1)'}
                        _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                        style={{width: 166, height: 50}}
                        rounded={'full'}
                        isLoading={SubmitLoading}
                        onPress={() => {onSubmit()}}>
                        <Center>
                        <Text style={style.ModalSaveText}>保存</Text>
                        </Center>
                    </Button>
                    </HStack>
                )}
                </Center>
        </View>
          {selectVisible || errorVisible && (
          <BlurView
            style={style.absolute}
            blurType="light"
            blurAmount={5}
            reducedTransparencyFallbackColor="white"
          />
        )}
        {
            selectVisible && 
             <SelectLocation
                isOpen={selectVisible}
                onCancel={() => setSelectVisible(false)}
                onSubmit={value => setPickResult(value)}
                nowData={pickResult}
                />
        }

      <ErrorModal
        isOpen={errorVisible}
        onCancel={() => setErrorVisible(false)}
        errorMessage={errorMessage}
      />
       
      </SafeAreaView>
    </LinearGradient>
  );
};

const style = StyleSheet.create({
  titleSmallStyle: {
    marginTop: -5,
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
  avatarImage: {
    width: 18,
    height: 18,
  },
  ModalSubmitText:{
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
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
  footTextStyle:{
    fontSize: 12,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
  },
  timeNewStyle: {
    fontSize: 22,
    lineHeight: 28,
    marginTop: 4,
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
    fontSize: 16,
    // lineHeight: 24,
    // fontWeight: "600",
    fontFamily: 'PingFang SC',
    color: '#6B7583',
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


  BottomContainer: {
    backgroundColor: 'rgba(237, 240, 243, 1)',
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    borderRadius: 20,
    position: 'absolute',
  },
   card: {
    backgroundColor: '#FFF',
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 12,
    margin: 16,
    marginTop:10,
    // shadowColor: '#000',
    // shadowOpacity: 0.05,
    // shadowOffset: { width: 0, height: 2 },
    // shadowRadius: 4,
    elevation: 3,
  },
optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    // borderBottomColor: '#F2F2F2',
    // borderBottomWidth: 1,
  },
  label: {
    fontSize: 18,
    color: '#000',
    marginLeft:10,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
  },
  labelItem: {
    fontSize: 18,
    color: '#000',
    marginLeft:10,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    flexWrap: 'wrap',      // 允许文本换行
    width: '80%',          // 设置宽度限制，根据需要调整
    
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D0D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight:10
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
   container2: {
    padding: 20,
    paddingTop:10,
  },
  SelectTitleBig: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 36,
    fontWeight: '600',
    marginBottom: 10,
    marginTop:10,
    },
  deviceIcons: {
    flex: 1,
    width: '100%',
    height: 32,
    overflow: 'hidden',
  },
  tabWrapper: {
    flexDirection: 'row',
    backgroundColor: '#E9ECF2',
    borderRadius: 30,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 30,
  },
  activeTabButton: {
    backgroundColor: '#E53935',
  },
  tabText: {
    color: '#333',
    fontSize: 16,
  },
  activeTabText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default SelectTypePage;
