import {Box, Center, Flex, HStack, Pressable} from 'native-base';
import React, { useEffect, useState } from 'react';
import {Dimensions, StyleSheet,Text as AText} from 'react-native';
import Text from '../../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DeviceDisabled from '../icon/DeviceDisabled.svg';
import Device from '../icon/GroupSWJ.svg';
import Warning from '../icon/Warning.svg';
import LinearGradient from 'react-native-linear-gradient';
import Offline from '../icon/Offline.svg';
import DeviceFresh from '../icon/DeviceFresh.svg';
import {ModeIcon} from '../Timer/TimerAdd';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceFloor from '../icon/DeviceFloor.svg';
import Thermometer from '../icon/thermometer-warm.svg';
type ItemProps = {
  name: string;
  disabled?: boolean;
  mode?:
    | 'Auto'
    | 'Cold'
    | 'Dry'
    | 'Heat'
    | 'Setting'
    | 'Warm'
    | 'WarmHeat'
    | 'Wind';
  powerOn?: boolean;
  warnCode?: string;
  signal?: number;
  onPress?: () => void;
  onPressButton?: () => void;
  isSorting?: boolean;
  setIsSorting?: any;
  temperature?: number;
  unit?: string;
  item: any;
  temp:number;
  Twout:number;
  OMode?:
  | '关机'
    | '制冷'
    | '制热'
    | '制热水'
    | '制冷+制热水'
    | '制热+制热水'
};

const {width} = Dimensions.get('window');
const childrenWidth = width / 2 - 24;
const childrenHeight = 146;

const DeviceItem: React.FC<ItemProps> = props => {
  const {
    name,
    disabled = false,
    mode,
    powerOn,
    warnCode,
    signal = 0,
    onPressButton,
    temperature,
    unit = 'C',
    item,
    temp,
    Twout,
    OMode
  } = props;

  

  const getPowerBG = () => {
    if (disabled) {
      return 'rgba(227, 232, 239, 1)';
    } else if (powerOn) {
      return 'rgba(229, 31, 28, 1)';
    } else {
      return 'rgba(0, 0, 38, 0.08)';
    }
  };
  const getPowerColor = () => {
    if (disabled) {
      return 'rgba(208, 213, 219, 1)';
    } else if (powerOn) {
      return 'rgba(255, 255, 255, 1)';
    } else {
      return 'rgba(107, 117, 131, 1)';
    }
  };

  const [MineTestingSum, setMineTestingSum] = useState({
    HomeSwitch: 0,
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
 
 const fanMax = parseInt(JSON.parse(item?.modelInfoStr)?.fanSpeedModel?.max_value , 10) || 6;

 const getModePicture = ()=>{
  if(disabled){
    return item?.isFloorHeat?
    (<DeviceFloor color={"#D0D5DB"} height={40} width={40} />): 
    (item?.deviceType === 'HRV' ? (<DeviceFresh height={40} width={40} color={"#D0D5DB"} />) : <Device  height={40} width={40} color={'#D0D5DB'}/>)
  }else{
    return item?.isFloorHeat?
    (<DeviceFloor color={"#6B7583"} height={40} width={40} />): 
    (item?.deviceType === 'HRV' ? (<DeviceFresh height={40} width={40} color={"#6B7583"} />) : <Device height={40} width={40} color={'#6B7583'}/>)
  }
 }
 const getModePictureIsTianfuDishui = ()=>{
  if(disabled){
    return (<DeviceFloor color={"#D0D5DB"} height={40} width={40} />)
     
  }else{
    return <DeviceFloor color={"#6B7583"} height={40} width={40} />
  }
 }
 const getSwitch = ()=>{
  return item?.isTianfuDishui? ((OMode === '制热水' || OMode === '制热+制热水') ? (
    <Center>
    <Pressable
      onPress={e => {
     
      }}
      rounded={'2xl'}
      bg={'rgba(229, 31, 28, 1)'}
      p={1}>
      <Center>
          <HStack style={style.flexBox}>
              <Thermometer color={'#fff'}/>
              <Text style={style.state}>{`${Twout}°${unit}`}</Text>
          </HStack>
      </Center>
    </Pressable>
  </Center>
  ):null):(
    <Center>
    <Pressable
      hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
      onPress={e => {
        e.stopPropagation();
        if (typeof onPressButton === 'function') {
          onPressButton();
          handleTabPress("HomeSwitch");
        }
      }}
      rounded={'2xl'}
      bg={getPowerBG()}
      p={1}>
      <Center>
        <MaterialCommunityIcons
          name={'power'}
          color={getPowerColor()}
          size={24}
        />
      </Center>
    </Pressable>
  </Center>
  )
 }
 const getName = (item)=>{
  if(item?.isGuoLuo){
    return '锅炉'
  }
    if(item?.isTianfuDishui){
      return '室外机'
    }
    if(item?.isFloorHeat){
      return '地暖模块'
    }
    if(item?.deviceType === 'HRV'){
      if(JSON.parse(item?.extraInfoStr)?.hrv_type === 0){
        return '新风机'
      }else{
        return '四效全能机'
      }
    }else{
      return '室内机'
    }
 }
  
  return (
    <Box
      w={childrenWidth}
      h={childrenHeight}
      style={style.ContentBlock}
      shadow={'1'}
      p={3}
      mt={4}
      borderRadius={10}>
      <Flex direction="column">
        <HStack justifyContent={'space-between'}>
          { item?.isTianfuDishui ? getModePictureIsTianfuDishui(): getModePicture()
          }
            {getSwitch()}
        
        </HStack>
        <HStack>
        {/* <Text style={style.ContentBlockTitle}>{item?.isTianfuDishui? "室外机":item?.isFloorHeat?"地暖模块": item?.deviceType ==='HRV' ?"新风机": "室内机"}</Text> */}
          <Text style={style.ContentBlockTitle}>{getName(item)}</Text>
          {warnCode && warnCode !== 'EF' && (
                <Center  ml={2} mt={1}>
                  <Warning height={14} width={14} color={warnCode?.startsWith('P')?"#FFD700":"#EA0029"} />
                </Center>
              )}
              {warnCode && (
                <Text style={style.TempWarnText}>{` ${warnCode === 'EF'?'':warnCode}`}</Text>
              )}
        </HStack>
       
        <HStack mt={1} justifyContent={'space-between'}>
          {disabled ? (
            <Offline height={24} width={24} />
          ) : (
            <>
            <HStack>
            {   !(JSON.parse(item?.extraInfoStr)?.hrv_type === 0 && item?.deviceType === 'HRV') && mode !== 'RH' && <Text style={mode=== 'Wind'?style.TempTextFail:style.TempText}>{`${item?.isTianfuDishui?temp:temperature}°${unit}`}</Text>}
              {  !(JSON.parse(item?.extraInfoStr)?.hrv_type === 0 && item?.deviceType === 'HRV') && mode !== 'RH' &&<Text style={style.TempDivider}>|</Text>} 
              {(!item?.isFloorHeat &&  !item?.isTianfuDishui &&    !(JSON.parse(item?.extraInfoStr)?.hrv_type === 0 && item?.deviceType === 'HRV')) ?<Center>{mode ? ModeIcon[mode] : ModeIcon.Cold}</Center>:null}
            </HStack>
             
       
              {powerOn && !disabled && !(item?.isFloorHeat) &&   !(item?.deviceType === 'HRV') && !item?.isTianfuDishui && mode !== 'Heat'  && (
                <LinearGradient
                  colors={['rgba(146, 242, 146, 1)', 'rgba(18, 154, 40, 1)']} // 渐变颜色数组，可以根据需求调整
                  start={{x: 0, y: 0}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
                  end={{x: 1, y: 1}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
                  style={[style.Container,{width:fanMax*10}]} // 样式
                >
                  <Box style={[style.SignalMask,{width:fanMax*10+10}]} />
                  <Box style={{...style.SignalDivider, left: 10}} />
                  <Box style={{...style.SignalDivider, left: 20}} />
                  <Box style={{...style.SignalDivider, left: 30}} />
                  <Box style={{...style.SignalDivider, left: 40}} />
                  <Box style={{...style.SignalDivider, left: 50}} />
                  <Box style={{...style.SignalGray, left: signal * 10}} />
                </LinearGradient>
              )}
            </>
          )}
        </HStack>
        <HStack justifyContent={'space-between'}>
          <AText style={disabled ? style.RoomNameDisabled : style.RoomName}>
            {name}
          </AText>
     
        </HStack>
      </Flex>
    </Box>
  );
  // ) : (
  //   <Pressable
  //     onLongPress={() => {
  //       setIsSorting(true);
  //       Toast.show({title: '开启拖动'});
  //     }}
  //     w={childrenWidth}
  //     h={childrenHeight}
  //     style={style.ContentBlock}
  //     shadow={'1'}
  //     p={3}
  //     mt={4}
  //     borderRadius={10}
  //     onPress={() => {
  //       if (typeof onPress === 'function') {
  //         onPress();
  //       }
  //     }}>
  //     <Flex direction="column">
  //       <HStack justifyContent={'space-between'}>
  //         {disabled ? (
  //           <DeviceDisabled height={40} width={40} />
  //         ) : (
  //           <Device height={40} width={40} />
  //         )}
  //         <Center>
  //           <Pressable
  //             onPress={e => {
  //               e.stopPropagation();
  //               if (typeof onPressButton === 'function') {
  //                 onPressButton();
  //               }
  //             }}>
  //             <Box
  //               rounded={'2xl'}
  //               bg={
  //                 disabled
  //                   ? 'rgba(227, 232, 239, 1)'
  //                   : powerOn
  //                   ? 'rgba(229, 31, 28, 1)'
  //                   : 'rgba(0, 0, 38, 0.08)'
  //               }
  //               p={1}>
  //               <Center>
  //                 <MaterialCommunityIcons
  //                   name={'power'}
  //                   color={
  //                     disabled
  //                       ? 'rgba(208, 213, 219, 1)'
  //                       : powerOn
  //                       ? 'rgba(255, 255, 255, 1)'
  //                       : 'rgba(107, 117, 131, 1)'
  //                   }
  //                   size={24}
  //                 />
  //               </Center>
  //             </Box>
  //           </Pressable>
  //         </Center>
  //       </HStack>

  //       <Text style={style.ContentBlockTitle}>控制器</Text>
  //       <HStack mt={1}>
  //         {disabled ? (
  //           <Offline height={24} width={24} />
  //         ) : (
  //           <>
  //             <Text style={style.TempText}>{`${temperature}°C`}</Text>
  //             <Text style={style.TempDivider}>|</Text>
  //             <Center mt={0.5}>
  //               {mode ? ModeIcon[mode] : <Cold height={16} width={16} />}
  //             </Center>
  //             {warnCode && (
  //               <Center mt={0.5} ml={4}>
  //                 <Warning height={16} width={16} />
  //               </Center>
  //             )}
  //             {warnCode && (
  //               <Text
  //                 style={
  //                   style.TempWarnText
  //                 }>{` ${warnCode[0]} ${warnCode[1]}${warnCode[2]}`}</Text>
  //             )}
  //           </>
  //         )}
  //       </HStack>
  //       <HStack justifyContent={'space-between'}>
  //         <Text style={disabled ? style.RoomNameDisabled : style.RoomName}>
  //           {name}
  //         </Text>
  //         {powerOn && (
  //           <LinearGradient
  //             colors={['rgba(146, 242, 146, 1)', 'rgba(18, 154, 40, 1)']} // 渐变颜色数组，可以根据需求调整
  //             start={{x: 0, y: 0}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
  //             end={{x: 1, y: 1}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
  //             style={style.Container} // 样式
  //           >
  //             <Box style={style.SignalMask} />
  //             <Box style={{...style.SignalDivider, left: 10}} />
  //             <Box style={{...style.SignalDivider, left: 20}} />
  //             <Box style={{...style.SignalDivider, left: 30}} />
  //             <Box style={{...style.SignalDivider, left: 40}} />
  //             <Box style={{...style.SignalDivider, left: 50}} />
  //             <Box style={{...style.SignalGray, left: signal * 10}} />
  //           </LinearGradient>
  //         )}
  //       </HStack>
  //     </Flex>
  //   </Pressable>
  // );
};
const style = StyleSheet.create({
  ContentBlock: {
    backgroundColor: '#f8fafc',
    borderRadius: 15,
  },
  ContentBlockTitle: {
    color: 'rgba(151, 163, 180, 1)',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '600',
  },
  Container: {
    width: 60,
    height:20,
    overflow: 'hidden',
  },
  SignalMask: {
    position: 'absolute',
    backgroundColor: '#f8fafc',
    width: 40,
    height: 18,
    left: -5,
    top: -8,
    transform: [{rotate: '-15deg'}],
    zIndex: 2,
  },
  SignalDivider: {
    position: 'absolute',
    backgroundColor: '#f8fafc',
    height: 24,
    width: 2,
    zIndex: 1,
  },
  SignalGray: {
    position: 'absolute',
    backgroundColor: '#D9D9D9',
    height: 24,
    width: 60,
    zIndex: 0,
  },
  TempText: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 28,
    color: 'rgba(20, 25, 35, 1)',
    alignSelf: 'stretch',
  },
  TempTextFail:{
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 28,
    color: '#ccc',
    alignSelf: 'stretch',
  },
  TempDivider: {
    fontSize: 18,
    margin: 1,
    color: 'rgba(227, 232, 239, 1)',
  },
  TempWarnText: {
    fontSize: 12,
    marginTop: 4,
    color: 'rgba(234, 0, 41, 1)',
  },
  RoomName: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(37, 42, 50, 1)',
  },
  RoomNameDisabled: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(151, 163, 180, 1)',
  },
  flexBox: {
    backgroundColor: "rgba(229, 31, 28, 1)",
    borderRadius: 36,
    paddingHorizontal: 2,
    paddingVertical: 2,
    gap: 2
  },
  state: {
    letterSpacing: 1,
    textTransform: "uppercase",
    fontWeight: "600",
    fontFamily: "PingFang SC",
    textAlign: "center",
    color: "#fff",
    lineHeight: 20,
    fontSize: 16
    },
});
export default DeviceItem;
