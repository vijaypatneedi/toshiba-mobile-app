import {
  Box,
  Center,
  HStack,
  Pressable,
  ScrollView,
  VStack,
} from 'native-base';
import React, { useEffect, useState } from 'react';
import {
  StyleSheet,

  View,
  ImageBackground,
  Platform,
  Image,
  Dimensions,
} from 'react-native';
import Text from '../../utils/Text';
import {useNavigation} from '@react-navigation/native';
import ServiceStat from './image/ServiceStat';
import ServiceManual from './image/ServiceManual';
import ServiceMall from './image/ServiceMall';
import ServiceTicket from './image/ServiceTicket';
import HelpHeardSet from './image/HelpHeardSet.svg';
import Swiper from 'react-native-swiper';
import CenterImage from './image/center.svg';
import { useDispatch, useSelector } from 'react-redux';
import { appHouseServiceList } from '../../services/test/MessageQuery';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Carousel from 'react-native-reanimated-carousel';
const { width: SCREEN_WIDTH } = Dimensions.get('window');
const BANNER_HEIGHT = Math.round(SCREEN_WIDTH * 286 / 350);

const BANNERS = [
  require('./image/TOSHIBA-393X286-banner-1.jpg'),
  require('./image/TOSHIBA-393X286-banner-2.jpg'),
  require('./image/TOSHIBA-393X286-banner-3.jpg'),
];
const ServiceHome: React.FC = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const [LVVisible,setLVVisible] = useState(false);
  const { currentHouseId } = useSelector(state=>state.Mine);
  const [currentIndex, setCurrentIndex] = useState(0);
  useEffect(()=>{
    let flag = false
    appHouseServiceList(currentHouseId).then(res=>{
     
      res?.data?.appHouseServiceList?.map(item=>{
        if(item?.serviceName === '滤网时效'){
          setLVVisible(true);
          flag = true
        }
      })
    })
    if(!flag){
      setLVVisible(false)
    }
  },[currentHouseId])
  const [MineTestingSum, setMineTestingSum] = useState({
    LvWangRK:0,
    LvWangMore:0,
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
  const content = ()=>{
    return (
      <Box borderRadius={'3xl'} bg={'white'} h={'full'} pt={'5'} px={'5'}>
          <ScrollView  mb={10} height={'10%'} style={{flex: 1}} >
          <VStack space={'3'}>
            <Pressable
              onPress={() => {
                navigation.navigate('ServiceStatistic');
              }}>
              <HStack
                bg={'rgba(248, 250, 252, 1)'}
                w={'full'}
                h={'72px'}
                borderRadius={'3xl'}
                space={'3'}
                px={'3'}>
                <Center>
                  <ServiceStat width={40} height={40} />
                </Center>
                <VStack justifyContent={'center'}>
                  <Text style={style.ItemText}>运行统计</Text>
                  <Text style={style.ItemSubText}>查看你的设备使用情况</Text>
                </VStack>
              </HStack>
            </Pressable>
            {
              LVVisible &&   <Pressable
              onPress={async() => {
                await handleTabPress('LvWangRK');
                await navigation.navigate('ServiceLv');
                await handleTabPress('LvWangMore');
              }}>
            <HStack
              bg={'rgba(248, 250, 252, 1)'}
              w={'full'}
              h={'72px'}
              borderRadius={'3xl'}
              space={'3'}
              px={'3'}>
              <Center>
              <CenterImage width={40} height={40} color={"#fff"} />
              </Center>
              <VStack justifyContent={'center'}>
                <Text style={style.ItemText}>滤网时效</Text>
                <Text style={style.ItemSubText}>查看你的设备滤网使用情况</Text>
              </VStack>
            </HStack>
              </Pressable>
            }
          
            {/* <HStack
              bg={'rgba(248, 250, 252, 1)'}
              w={'full'}
              h={'72px'}
              borderRadius={'3xl'}
              space={'3'}
              px={'3'}>
              <Center>
                <ServiceManual width={40} height={40} />
              </Center>
              <VStack justifyContent={'center'}>
                <Text style={style.ItemText}>电子手册</Text>
                <Text style={style.ItemSubText}>进一步了解我们的产品</Text>
              </VStack>
            </HStack> */}
            <Pressable
              onPress={async() => {
               
                await navigation.navigate('ServiceShop');
              }}>
               <HStack
                bg={'rgba(248, 250, 252, 1)'}
                w={'full'}
                h={'72px'}
                borderRadius={'3xl'}
                space={'3'}
                px={'3'}>
                <Center>
                  <ServiceMall width={40} height={40} />
                </Center>
                <VStack justifyContent={'center'}>
                  <Text style={style.ItemText}>在线商城</Text>
                  <Text style={style.ItemSubText}>精选商品，在线商城新体验</Text>
                </VStack>
              </HStack>
            </Pressable>
            <Pressable
              onPress={async() => {
                await dispatch({type:'Mine/updateState',payload:{shopVisible:true}})
                await navigation.navigate('ServiceTask');
              }}>
                <HStack
                  bg={'rgba(248, 250, 252, 1)'}
                  w={'full'}
                  h={'72px'}
                  borderRadius={'3xl'}
                  space={'3'}
                  px={'3'}>
                  <Center>
                    <ServiceTicket width={40} height={40} />
                  </Center>
                  <VStack justifyContent={'center'}>
                    <Text style={style.ItemText}>工单信息</Text>
                    <Text style={style.ItemSubText}>高效追踪，一键处理</Text>
                  </VStack>
                </HStack>
              </Pressable>
         
            {/* <Pressable
              onPress={() => {
                navigation.navigate('ServiceMessage');
              }}>
            <HStack
              bg={'rgba(248, 250, 252, 1)'}
              w={'full'}
              h={'72px'}
              borderRadius={'3xl'}
              space={'3'}
              px={'3'}
              mb={10}
              >
              <Center>
              <HelpHeardSet width={40} height={40} color={"#fff"} />
              </Center>
              <VStack justifyContent={'center'}>
                <Text style={style.ItemText}>快捷售后</Text>
                <Text style={style.ItemSubText}>核心问题，在线处理</Text>
              </VStack>
            </HStack>
              </Pressable> */}
           
          </VStack>
          </ScrollView>
         
        </Box>
    )
  }

  return (
    <View style={style.Container}>
        <Box   style={{
           flex: 1,
           width: '100%',
           height:'100%'
         }}>
           <View style={{ position: 'relative' }}>
             <Carousel
          width={SCREEN_WIDTH}
          height={BANNER_HEIGHT}
          autoPlay
          autoPlayInterval={3000}
          loop
          data={BANNERS}
          onSnapToItem={index => setCurrentIndex(index)} // ✅ 更新指示点
          renderItem={({ item }) => (
            <ImageBackground
              source={item}
              resizeMode="cover"
              style={{ width: SCREEN_WIDTH, height: BANNER_HEIGHT }}
            />
          )}
        />
         {/* ✅ 自定义指示点 */}
        <HStack
          space={2}
          justifyContent="center"
          position="absolute"
          bottom={10} // 相对 banner 高度调整
          width="100%"
        >
          {BANNERS.map((_, i) => (
            <View
              key={i}
              style={[
                style.dot,
                i === currentIndex ? style.activeDot : style.inactiveDot,
              ]}
            />
          ))}
        </HStack>
           </View>
        
          <Box h={'60%'} borderRadius={'3xl'} bg={'white'} style={{
             marginTop: -20, // 上移 20px 盖住部分图片
          }} >
            {content()}
          </Box>
         
        </Box>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  Container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: '#fff',
    height: '100%',
  },
  ItemText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'rgba(20, 25, 35, 1)',
    paddingBottom:4,
  },
  ItemSubText: {
    fontSize: 12,
    color: 'rgba(107, 117, 131, 1)',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activeDot: {
    backgroundColor: '#ffffff',
  },
  inactiveDot: {
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});

export default ServiceHome;
