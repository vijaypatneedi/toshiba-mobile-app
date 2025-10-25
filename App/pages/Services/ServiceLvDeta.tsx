import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, Dimensions,  RefreshControl, ScrollView as RNScrollView } from 'react-native';
import { Box, Center, Divider, Flex, HStack, Image, Pressable, Progress, VStack } from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import Text from '../../utils/Text';
import AirPurr from './image/AirPurifierDialSuccess.svg';
import AirPurrFail from './image/AirPurifierDial.svg';
import SpeedDometer from './image/speedometer-01.svg';
import DividerImage from './image/divider.svg';
import { useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';


const ServiceLvDeta = () => {
  const navigation = useNavigation();
  const {LvMoreMessage,LVMoreItem} = useSelector(state=>state.Scenes);

  const matchedItem =  LvMoreMessage?.fltCur?.find(fltItem => fltItem.name === LVMoreItem.iduName);
  let all = 2500;
  let cur =  0;
  if (matchedItem) {
    cur = parseInt(matchedItem.cur) || 0; // 获取 cur 值并确保是数字
    all = parseInt(matchedItem.all) || 0; // 获取 all 值并确保是数字
  }
  const getIduName = (all,cur)=>{
    
    
    // 确保 `all` 不为 0 以避免除零错误
    if (all === 0) return 100; 

    // 计算百分比并保留两位小数
    const percentage = 100 - (cur / all) * 100;
   
    return percentage.toFixed(2); // 保留两位小数
  }
  const [MineTestingSum, setMineTestingSum] = useState({
    SMFWSum:0,
    GDLVSum:0,
  });
  const loadClicks = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('ScenesTestingSum');
      if (storedTabSum) {
        setMineTestingSum(JSON.parse(storedTabSum)); // 解析并更新状态
      }
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
      await AsyncStorage.setItem('ScenesTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
    }
  };
  // 从 AsyncStorage 读取点击次数
  useEffect(() => {
    

    loadClicks();
  }, []);

  // 更新点击次数并存储到 AsyncStorage
  const handleTabPress = async (tabKey) => {
    
    
    try {

      const result = await AsyncStorage.getItem('ScenesTestingSum');
      const storedTabSum = JSON.parse(result);
      const updatedTabSum = {
        ...storedTabSum,
        [tabKey]: isNaN(storedTabSum[tabKey]) ? 0 + 1 : storedTabSum[tabKey] + 1,
      };
   
      await AsyncStorage.setItem('ScenesTestingSum', JSON.stringify(updatedTabSum)); // 保存到 AsyncStorage
    } catch (error) {
      await AsyncStorage.setItem('ScenesTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
      console.error('Failed to save tab clicks to AsyncStorage', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.container}>
        <View style={styles.TopBar}>
          <Pressable
            onPress={() => {
              navigation.goBack();
            }}>
            <MaterialCommunityIcons name={'chevron-left'} color={'#000'} size={30} />
          </Pressable>
          
        </View>
        <Center mt={-8}>
          <Text style={styles.TopStyle}>滤网详情</Text>
        </Center>
        <HStack  w="100%" mt={4} justifyContent="space-between" paddingLeft="16px" paddingRight="16px">
            <Center w={'100%'}  h={"50px"} rounded="12"flex={1}> <Text style={styles.titleStyle}>{LVMoreItem?.iduName}</Text></Center>
            
        </HStack>
        <HStack  w="100%" justifyContent="space-between" paddingLeft="16px" paddingRight="16px">
            <Center w={'100%'}  h={"24px"} rounded="12"flex={1}> <Text style={styles.smallStyle}>{`滤网总时效 ${all}小时`}</Text></Center>
        </HStack>
        <HStack w="100%" mt={10} justifyContent="space-between" paddingLeft="16px" paddingRight="16px">
            <Center w={'100%'} position="relative">
               
                <Box position="relative" >
                    {getIduName(all,cur)>=20?<AirPurr />:<AirPurrFail />}
                    <VStack position="absolute" left={'18%'} top={"40%"} space={2}>  
                        <Center>
                            <Text style={getIduName(all,cur)>=20?styles.titleStyleTop:styles.titleStyleFail}>{`${getIduName(all,cur)>=20?'状态良好':'即将耗尽'}`}</Text>
                            <Text style={styles.titleStyleIn}>{`${getIduName(all,cur)}%`}</Text>
                        </Center>
                    </VStack>
                </Box>
            </Center>
        </HStack>
        <HStack  w="100%" mt={6} justifyContent="space-between" paddingLeft="16px" paddingRight="16px">
            <Center w={'100%'}  h={"24px"} rounded="12"flex={1}> <Text style={styles.lvStyle}>{`剩余时效： ${all-cur}小时`}</Text></Center>
        </HStack>
        <HStack w="100%" mt={24} justifyContent="space-between" paddingLeft="16px" paddingRight="16px" alignItems="center">
            <Box flex={1} h="1px" bg="gray.200" mr={2}  />
            <Text mx={2} >其他服务</Text>
            <Box flex={1} h="1px" bg="gray.200" ml={2} />
        </HStack>
        <HStack  w="100%" justifyContent="space-between" mt={8} space={2} paddingLeft="16px" paddingRight="16px">
          <Pressable  w={'100%'}  h={"90px"} flex={1} onPress={()=>{ navigation.navigate('ServicePro'); handleTabPress("SMFWSum")}}>
          {/* <Pressable  w={'100%'}  h={"90px"} flex={1} onPress={()=>{ }}> */}
            <Center w={'100%'}  h={"90px"} rounded="20"flex={1} backgroundColor={'#fafafa'}  >
                <HStack><SpeedDometer/></HStack>
                <HStack mt={2}><Text style={styles.bottomStyle}>预约上门保养</Text></HStack>
            </Center>
            </Pressable>
            <Pressable  w={'100%'}  h={"90px"} flex={1} onPress={()=>{ navigation.navigate('ServicePdf');handleTabPress("GDLVSum")}}>
            <Center w={'100%'}  h={"90px"} rounded="20"flex={1} backgroundColor={'#fafafa'} >
                
                <HStack><DividerImage/></HStack>
                <HStack mt={2}>
                  <Text style={styles.bottomStyle}>了解更多滤网</Text>
                </HStack>
                
              
               
            </Center>
            </Pressable>
        </HStack>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  TopBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 10,
    justifyContent: 'space-between',
    zIndex:1,
  },
  TopStyle:{
    fontSize:16,
    color: '#252a32',
    fontFamily: 'PingFang SC',
    fontWeight:'bold',
  },
  titleStyle:{
    color: '#252a32',
    fontFamily: 'PingFang SC',
    fontWeight:'bold',
    fontSize:20,
  },
  smallStyle:{
    color: '#252a32',
    fontFamily: 'PingFang SC',
    
    fontSize:12,
  },
  lvStyle:{
    color: 'red',
    fontFamily: 'PingFang SC',
    
    fontSize:14,
  },
  titleStyleTop:{
    fontSize:40,
    color:'#1BAF2D',
    fontWeight:'bold'
  },
  titleStyleFail:{
    fontSize:40,
    color:'#FF571F',
    fontWeight:'bold'
  },
  titleStyleIn:{
    fontSize:18,
    color:'#000',
    marginTop:10,
  },
  bottomStyle:{
    fontSize:14,
    color: '#252a32',
    fontFamily: 'PingFang SC',
  },
  
});

export default ServiceLvDeta;