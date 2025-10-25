import {
  Center,
  Actionsheet,
  Flex,
  Pressable,
  Box,
  Button,
  HStack,
  VStack,
} from 'native-base';
import React, {useEffect, useState} from 'react';
import {Dimensions, StyleSheet,Image, Platform,  } from 'react-native';
import {Switch} from '@ant-design/react-native';
import Text from '../../utils/Text';
import Close from './Icon/Close.svg';
import  {
  useSharedValue,

} from 'react-native-reanimated';
import Plus from '../HomeScreen/icon/Plus.svg';
import Minus from '../HomeScreen/icon/Minus.svg';
import {Slider} from '@miblanchard/react-native-slider';
import {useSelector} from 'react-redux';

import {
  convertTemperature,
  modeType,
} from '../../utils/util';
import Power from '../HomeScreen/icon/Power.svg';
import SleepIcon from './Icon/sleepIcon.svg';
import { Shadow } from 'react-native-shadow-2';
import NightSleepIcon from './Icon/nightSleepIcon.svg';





const ModeActionSheetSleep: React.FC<any> = props => {
  const {open, onClose, onComplete, config, title, roomTemp,moreMessage} = props;
  const modelInfoStr = props?.modelInfoStr || '{}';
  const modeLength = modelInfoStr?.settingModel
    ? Object.keys(modelInfoStr?.settingModel).length
    : 0;

  const y = useSharedValue(0);
  const {userPreferences} = useSelector(state => state.Mine);

  const [currentMode, setCurrentMode] = useState<
    'Auto' | 'Cold' | 'Dry' | 'Heat' | 'Setting' | 'Warm' | 'WarmHeat' | 'Wind'
  >('Auto');
  const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';
  const tempStep = userPreferences?.temperatureUnitScale === '1.0' ? 1 : 0.5;


  const [fan, setFan] = useState(3);
  const defaultMaxFan = 5;
  const defaultMinFan = 0;

  const [powerOn,setPowerOn] = useState(true);
  const [tempValue,setTempValue] = useState(userPreferences?.temperatureUnit === 'f'?104:5);

  const [tempMax,setTempMax] = useState(10);
  const [tempMin,setTempMin] = useState(0);
  const [isChecked,setIsChecked] = useState(true);


const tyoeMode = (modeType)=>{
  if(modeType === 'cool'){
    return modelInfoStr?.settingModel?.[modeType]?? 2;
  }else if(modeType === 'heat'){
    return modelInfoStr?.settingModel?.[modeType]?? 3;
  }else{
    return 0;
  }
 
}
console.log("mode",modelInfoStr);

  const closeSheet = () => {
    if (config !== null && config !== undefined) {    
      let data = {
     
        ...config, 
        temperature: {
          ...config?.temperature,
          step: 5,
        },
    };
    data.temperature.step = tempUnit === 'F'? convertTemperature(tempValue,'c',userPreferences?.temperatureUnitScale) : tempValue
    data.temperature.stateExpression=`I_mode===${tyoeMode('cool')}?1:I_mode===${tyoeMode('heat')}?-1:0`;
    data.temperature.modelExpression="device_type!==\"FHM\"";
    data.temperature.operator="and";
    data.fan = fan,
   
    data.NightMode_set=isChecked?1:0
   
    
    onComplete(data);
    onClose();
    }else{
      let data = {
     
        temperature: {featureKey: "temperatureModel", stateKey: "T_set", step: 2,stateExpression:`I_mode===${tyoeMode('cool')}?1:I_mode===${tyoeMode('heat')}?-1:0`,modelExpression:"device_type!==\"FHM\"",operator:"and"}
        
   
      
    };
    data.temperature.step = tempUnit === 'F'? convertTemperature(tempValue,'c',userPreferences?.temperatureUnitScale) : tempValue
    data.fan = fan,
   
    data.NightMode_set=isChecked?1:0
   
    
    onComplete(data);
    onClose();
    }

   
  };



  useEffect(() => {
    console.log(config);
    if (!open) {
      return;
    }
    if (config !== null && config !== undefined) {
      setTempValue(tempUnit === 'F'?convertTemperature((config?.temperature?.step ?? 5),'f',userPreferences?.temperatureUnitScale) :(config?.temperature?.step ?? 5))
      setIsChecked(config?.NightMode_set ?? isChecked)
      setFan(config?.fan ?? fan)
    }
  }, [open]);




 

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
                  <Text style={style.SheetTitle}>{"安心睡眠设定"}</Text>
                </Center>
                <Box flex={1} />
              </Flex>
              <Center w="100%" h="200px"  rounded="md"  mt={20} mb={4}>
                <VStack space={2} alignItems="center"> 
                    <HStack>
                    <SleepIcon style={{marginTop:20}} />
                    <Box
                      w={100}  // 设置宽度
                      h={200}  // 设置高度，宽高比决定椭圆的形状
                      borderRadius={100}  // 设置边框半径为高度的一半，形成椭圆
                      borderWidth={2}  // 边框宽度
                      borderColor="#DDE1E4"  // 边框颜色
                      borderStyle="dashed"  // 虚线边框
                      justifyContent="center"
                      alignItems="center"
                      ml={10}
                    >
                      <Center w={'100%'}>
                      <VStack w={'100%'} justifyContent="center" alignItems="center" space={2}>
                            <Pressable
                                onPress={() => {
                                const result = parseFloat(tempValue) + tempStep;
                                setNowTemp(result)
                              }}>
                              <Plus style={style.avatarImage} color={ '#141923'} />
                            </Pressable>
                            
                            <Text style={tempUnit === 'C'?style.textTemp:style.textTempF}>{`${tempValue}°${tempUnit}`}</Text>
                            <Text style={style.text}>温度调整</Text>
                            <Pressable
                              onPress={() => {
                                const result = parseFloat(tempValue) - tempStep;
                                setNowTemp(result)
                              
                              }}>
                                <Minus style={style.avatarImage} color={ '#141923'} />
                            </Pressable>
                      </VStack>
                      </Center>
                     
                    </Box>
                    </HStack>

                </VStack>
                <VStack space={2} alignItems="center" mt={4}> 
                    {/* <Center mt={6}>
                      <Pressable onPress={()=>{operationPower()}}>
                        <Power color={powerOn ? 'rgba(229, 31, 28, 1)' : 'rgba(208, 213, 219, 1)'}/>
                      </Pressable>
                    </Center> */}
                    
                </VStack>
              </Center>

              <Box h={140} />
              <Center style={{ width: '100%', }}>
                <HStack ><Text>风速</Text><Box w={'80%'}/></HStack>
              </Center>
              <Center ml={4} mr={4} mb={0}>
                
                  <HStack my={'20px'}>
                      <Pressable
                        onPress={() => {
                          const result = (parseFloat(fan) - 1)<=0?0:(parseFloat(fan) - 1);
                          setFan(result)
                        
                        }}>
                          <Minus style={style.avatarImage} color={ '#141923'} />
                      </Pressable>
                          <Box flex={1} px={2} >
                              <Slider
                                  value={fan}
                                  onValueChange={value => {setFan(value)}}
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
                                  maximumValue={defaultMaxFan}
                                  minimumValue={defaultMinFan}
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
                                        backgroundColor: 'rgba(189, 188, 193, 1)',
                                      }}>
                                      <Text style={style.AboveText}>
                                        {value === 0 ? '自动' : `${value}速`}
                                      </Text>
                                    </Box>
                                  
                                      </Box>
                                  );
                                  }}
                              />
                              
                          </Box>
                      <Pressable
                          onPress={() => {
                          const result = (parseFloat(fan) + 1)>=5?5:(parseFloat(fan) + 1);
                          setFan(result)
                        }}>
                        <Plus style={style.avatarImage} color={ '#141923'} />
                      </Pressable>
                  </HStack>
              </Center>
              
              <Center mb={20}>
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
            
          
      
      </Actionsheet.Content>
    </Actionsheet>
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
  SheetTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '500',
  },
 
  ModalSaveText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  text: {
   
    color: '#000', // 根据需要设置文字颜色
    fontSize: 16, // 根据需要设置文字大小
    textAlign:'center',
    fontFamily: 'PingFang SC',
    fontWeight:'bold'
}, 
textTemp: {
   
    color: '#000', // 根据需要设置文字颜色
    fontSize: 30, // 根据需要设置文字大小
     fontWeight:'bold',
    fontFamily: 'PingFang SC',
},
textTempF: {
 
  color: '#000', // 根据需要设置文字颜色
  fontSize: 30, // 根据需要设置文字大小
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
});

export default ModeActionSheetSleep;
