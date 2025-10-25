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
  import Text from '../../utils/Text';
  import Close from './Icon/Close.svg';
  import  {
    useSharedValue,
  } from 'react-native-reanimated';
  import WarmHeat from '../HomeScreen/icon/ControlPanel/WarmHeat.svg';
  import {useSelector} from 'react-redux';
  import {
    convertTemperature,
  } from '../../utils/util';
import TemperatureSimple from '../HomeScreen/components/TemperatureSimple';
  
  
  
  
  
  const ModeActionSheetTian: React.FC<any> = props => {
    const {open, onClose, onComplete, config, title, roomTemp,moreMessage} = props;
    const modelInfoStr = props?.modelInfoStr || '{}';
 
  
    const y = useSharedValue(0);
    const {userPreferences} = useSelector(state => state.Mine);
  
    const [currentMode, setCurrentMode] = useState<
      'Auto' | 'Cold' | 'Dry' | 'Heat' | 'Setting' | 'Warm' | 'WarmHeat' | 'Wind'
    >('WarmHeat');
    const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';
    const tempStep = userPreferences?.temperatureUnitScale === '1.0' ? 1 : 0.5;
  
  
    const [fan, setFan] = useState(3);
    const [fill,setFill] =useState();
    const [tempValue,setTempValue] = useState(userPreferences?.temperatureUnit === 'f'?104:5);
  
    const [tempMax,setTempMax] = useState(10);
    const [tempMin,setTempMin] = useState(0);
    const [isChecked,setIsChecked] = useState(true);
  
  


    const closeSheet = () => {
      if (config !== null && config !== undefined) {    
        let data = {
           onOff:1,
          ...config,    
      };
      data.temperature= tempUnit === 'F'? convertTemperature(fill,'c',userPreferences?.temperatureUnitScale) : fill
     
      onComplete(data);
      onClose();
      }else{
        let data = {
          mode:6,
          onOff:1,
          ...config,    
      };
      data.temperature= tempUnit === 'F'? convertTemperature(fill,'c',userPreferences?.temperatureUnitScale) : fill
     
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
        setTempValue(tempUnit === 'F'?convertTemperature(config?.temperature?.step,'f',userPreferences?.temperatureUnitScale) :config?.temperature)
        setFill(tempUnit === 'F'?convertTemperature(config?.temperature?.step,'f',userPreferences?.temperatureUnitScale) :config?.temperature)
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
                    <Text style={style.SheetTitle}>{"快速制热设定"}</Text>
                  </Center>
                  <Box flex={1}  />
                </Flex>
                <Box  rounded="md"  mt={20} mb={4}/>
                    <TemperatureSimple
                        modelInfoStr={modelInfoStr}
                        currentMode={currentMode}
                        userPreferences={userPreferences}
                        fan={fan}
                        onChange={value => {
                          if (currentMode === 'Wind') {
                            setFan(value);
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
                          fanTemp={false}
                    />
             
       
                <Box h={150}  />
                <Center style={{ width: '100%' }}>
                  <HStack justifyContent="space-between" width="100%">
                    <HStack ml={8}>
                      <Text style={{ color:'#000' }}>模式</Text>
                    </HStack>
                    <HStack justifyContent="flex-end" mr={8} alignItems="center">
                      <WarmHeat height={24} width={24} color={"#E51F1C"} />
                      <Text style={{ marginLeft: 10,color:'#000' }}>制热+地暖</Text>
                    </HStack>
                  </HStack>
                </Center>
           
                
                <Center mb={40} mt={10}>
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
  
  export default ModeActionSheetTian;
  