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
import {Dimensions, StyleSheet,Image,  } from 'react-native';
import Text from '../../utils/Text';
import Close from './Icon/Close.svg';

import Plus from '../HomeScreen/icon/Plus.svg';
import Minus from '../HomeScreen/icon/Minus.svg';
import {Slider} from '@miblanchard/react-native-slider';
import {useSelector} from 'react-redux';
import FloorOpen from '../../pages/HomeScreen/icon/FloorOpen.png';
import {
  convertTemperature,
} from '../../utils/util';
import Power from '../HomeScreen/icon/Power.svg';






const ModeActionSheetFloor: React.FC<any> = props => {
  const {open, onClose, onComplete, config, title, roomTemp,moreMessage} = props;
  const {userPreferences} = useSelector(state => state.Mine);
  const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';
  const tempStep = userPreferences?.temperatureUnitScale === '1.0' ? 1 : 0.5;
  const [powerOn,setPowerOn] = useState(true);
  const [tempValue,setTempValue] = useState(userPreferences?.temperatureUnit === 'f'?104:5);
  const tempMax=10;
  const tempMin=0;

  const closeSheet = () => {
    if (config !== null && config !== undefined) {    
      let data = {
        ...config,
        temperature: {featureKey: "temperatureModel", stateKey: "T_set",step: 5},
      };
      data.temperature.step = 0-(tempUnit === 'F'? convertTemperature(tempValue,'c',userPreferences?.temperatureUnitScale) : tempValue)
    
      onComplete(data);
      onClose();
    }else{
      let data = {
       temperature: {featureKey: "temperatureModel", stateKey: "T_set", step: -5}
      };
      data.temperature.step = 0-(tempUnit === 'F'? convertTemperature(tempValue,'c',userPreferences?.temperatureUnitScale) : tempValue)
    
      onComplete(data);
      onClose();
    }
   
  };

  function getAbsoluteValue(number) {
    if (number < 0) {
      return -number;
    } else {
      return number;
    }
  }
  useEffect(() => {
    console.log("当前的config",config);
    
    if (!open) {
      return;
    }
    if (config !== null && config !== undefined) {      
      setTempValue(tempUnit === 'F'?convertTemperature(getAbsoluteValue(config?.temperature?.step ?? 5),'f',userPreferences?.temperatureUnitScale) :getAbsoluteValue(config?.temperature?.step ?? 5))
   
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
                  <Text style={style.SheetTitle}>{"地暖节能设定"}</Text>
                </Center>
                <Box flex={1} />
              </Flex>
              <Center w="100%" h="200px"  rounded="md"  mt={20} mb={4}>
                <VStack space={2} alignItems="center"> 
                    <Center >
                        <Image  resizeMode="cover" source={FloorOpen} />
                        <Text style={style.text}>出水口温度降幅</Text>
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
                    <Center mt={4}>
                      {/* <Pressable onPress={()=>{operationPower()}}>
                        <Power color={powerOn ? 'rgba(229, 31, 28, 1)' : 'rgba(208, 213, 219, 1)'}/>
                      </Pressable> */}
                    </Center>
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
  top: '48%',
  left: '50%',
  transform: [{ translateX: -50 }, { translateY: -50 }],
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

export default ModeActionSheetFloor;
