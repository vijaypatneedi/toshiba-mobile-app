import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, SafeAreaView, ScrollView, Dimensions,  RefreshControl, ScrollView as RNScrollView, LogBox } from 'react-native';
import { Box, Center, Divider, Flex, HStack, Image, Menu, Pressable, Progress, VStack } from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import Banner from './image/banner.png';
import LinearGradient from 'react-native-linear-gradient';
import PagerView from 'react-native-pager-view';
import Text from '../../utils/Text';
import Animated, {useSharedValue, withTiming} from 'react-native-reanimated';
import FillHome from './image/fillHome.svg';
import FlotFill from './image/flotFill.svg';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getHouseListDM } from '../../services/Mine/Mine';


const ServiceLv = () => {
  const navigation = useNavigation();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const scrollViewRef = useRef(null);
  const {currentHouseId, userInfo} = useSelector(state => state.Mine);
  const tabsRef = useRef(null);
  const animatedHeight = useSharedValue(105);
 
  const {homeScreenList} = useSelector(state=>state.Control)
  const [isOpen, setIsOpen] = useState(
    homeScreenList ? new Array(homeScreenList.length).fill(false) : []
  );
  const [FreshVisible,setFreshVisible] = useState(false);
  const [route,setRoute] = useState();
  const dispatch = useDispatch();
  // 统计当前有多少需要滤网
  const [LVSum,setLVSum] = useState(0)
  useEffect(()=>{
    getHouseListDM().then(res=>{
  
      setRoute(res?.data?.appHouseIdList)
    })
  },[])
  const getIduName = (item, route) => {

    let percentage = 100; // 默认值为 100，避免无结果时出错
  
    // 查找符合条件的项目
    const matchedItem = route?.fltCur?.find(fltItem => fltItem.name === item.iduName);
  
    if (matchedItem) {
      const cur = parseInt(matchedItem.cur) || 0; // 获取 cur 值并确保是数字
      const all = parseInt(matchedItem.all) || 0; // 获取 all 值并确保是数字
  
      // 确保 `all` 不为 0，避免除零错误
      if (all !== 0) {
        // 计算百分比并保留两位小数
        percentage = 100 - (cur / all) * 100;
      }
    }
  
    // 保留两位小数
    return percentage.toFixed(2);
  };

  const getIduNameNew = (item,route)=>{

    const cur = parseInt(route?.cur) || 0;
    const all = parseInt(route?.all) || 0;
    
    // 确保 `all` 不为 0 以避免除零错误
    if (all === 0) return 100; 

    // 计算百分比并保留两位小数
    const percentage = 100 - (cur / all) * 100;
   
    
    return percentage.toFixed(2); // 保留两位小数
  }
  const [MineTestingSum, setMineTestingSum] = useState({
    LvWangDetail:0,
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

  useEffect(()=>{
    // 对接系统纬度的接口进行判断是否显示滤网
  
    setLVSum(0);
    let foundHRV = false;
    let sum = 0;
    homeScreenList?.map(item => {
      if (item.deviceType === 'HRV') {
        foundHRV = true;
        setFreshVisible(true);
      }
      item?.fltCur?.map(a=>{
        if(getIduNameNew('',a)<20){
   
          sum = sum + 1;
          setLVSum(sum)
        }
      })
      
    });
   
    // 如果没有找到满足条件的项，则设置为 false
    if (!foundHRV) {
      setFreshVisible(false);
    }

    if (homeScreenList) {
      setIsOpen(new Array(homeScreenList.length).fill(false));
    }
    
  },[homeScreenList])
  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollTo({
        x: selectedIndex * 30,
        y: 0,
        animated: true,
      });
    }
  }, [selectedIndex]);

  const getStatus =(temp)=>{
 
    let flag = false;
    temp?.fltCur?.map(a=>{
      if(getIduNameNew('',a)<20){
        flag = true;
        
      }
    })
    if(!flag){
      return true
    }else{
      return false
    }
  }



  const HomeListPage = (route, index ,temp)=>{
 
    return (
      <Box background={temp?"":"#fafafa"} borderRadius={temp?'':20} pb={temp?'':5}>
        {
          route?.iduList?.map(item=>(
            <Pressable onPress={()=>{
              dispatch({
                type:'Scenes/updateState',
                payload:{
                  LvMoreMessage:route,
                  LVMoreItem:item,
                }
              })
              handleTabPress("LvWangDetail")
              navigation.navigate("ServiceLvDeta")}}>
          <HStack
            key={'iduresult' + route}
            w="100%"
            mt={3}
            justifyContent="space-between"
            paddingLeft="16px"
            paddingRight="16px"
            
          >

            <Center
           
              h={"58px"}
              rounded="12"
              flex={1}>
              <HStack
                w="100%"
                alignItems="center"
                justifyContent="space-between">
                <HStack space={4} alignItems="center" pl={0}>
                  <Center>
                    {
                      temp?<FillHome/>:    <FlotFill/>
                    }
                
                    
                  </Center>
                  <Flex>
                    <HStack justifyContent="space-between" w="89%">
                        <Text style={styles.smallText}>{item?.iduName}</Text>
                        <HStack space={2} alignItems="center">
                          <Text style={styles.smallText}>{`剩余时效:${getIduName(item,route)}%`}</Text>
                          <MaterialCommunityIcons
                            name={'chevron-right'}
                            color={'#000'}
                            size={20}
                          />
                        </HStack>
                    </HStack>
                    <HStack w="80%" mt={2}>
                      <Progress value={getIduName(item,route)} w="100%" bg="#fff" _filledTrack={{
        bg: (getIduName(item,route)<20)?"#F87171":  "#B1DDBB"
      }} />
                    </HStack>
                  </Flex>
                </HStack>
                
               
             
              </HStack>
            </Center>
            </HStack>
            </Pressable>
           
          ))
        }
        </Box>
     
    )
  }
  const DeviceList = (route, index ) =>{
 
     // 更新 isOpen 数组中对应 index 的状态
  const toggleIsOpen = (index) => {
    setIsOpen(prevState => {
      const newState = [...prevState]; // 创建 isOpen 的新副本
      newState[index] = !newState[index]; // 切换对应 index 的状态
      return newState;
    });
  };
    return (
      <Animated.View
      style={{
        ...styles.CollapseView,
        // height: animatedHeight,
      }}>
        <Box backgroundColor={'#fafafa'} borderRadius={20} py={3} mt={0}>
          <Pressable onPress={()=>toggleIsOpen(index)}>
            <Flex
              px={4}
              // pb={2}
              direction="row"
              justifyContent={'space-between'}
              alignItems={'center'}>
              <Text style={styles.SectionTitle}>{route?.roomName}</Text>
              <HStack space={2} alignItems="center">
                <Text style={getStatus(route)?styles.StatusTitle:styles.SectionTitleFail}>{getStatus(route)?'正常':'即将耗尽'}</Text>
                <MaterialCommunityIcons
                  name={isOpen[index] ? 'chevron-down' : 'chevron-up'}
                  color={'#000'}
                  size={24}
                />
              </HStack>
            
            </Flex>
            {isOpen[index]  && HomeListPage(route,index,true)}
          </Pressable>
        </Box>
      </Animated.View>
    )
  }

  const renderScene = ({ route, index }) => {
    // 添加日志查看当前页面是否渲染

    if(route.title === '新风'){
      return (
        <RNScrollView
          key={route.key}
          refreshControl={
            <RefreshControl
              enabled={true}
              refreshing={false}
              onRefresh={() => {
                // Refresh logic
              }}
            />
          }>
          <Box paddingX={'2'} flex={1}>
            {
              (homeScreenList?.filter(item => item.deviceType === 'HRV'))?.map(item=>{
                return  HomeListPage(item, index, false)  
              })
            }
          </Box>
        </RNScrollView>
      );
    }else{
      return (
        <RNScrollView
          key={route.key}
          refreshControl={
            <RefreshControl
              enabled={true}
              refreshing={false}
              onRefresh={() => {
                // Refresh logic
              }}
            />
          }>
          <Box paddingX={'2'} flex={1}>
            {
              homeScreenList
              ?.filter(item => item.deviceType !== 'HRV')?.map((item,index)=>{
             
                return DeviceList(item, index )  
              })    
            }
          </Box>
        </RNScrollView>
      );
    }
   
  };
  const selectHouse = (id: number) => {
    dispatch({type: 'Mine/changeSelectHouse', payload: {id}});
  };
  const getTopSelector = (props: any) => {
    return (
      <Pressable {...props}>
        <Flex flexDirection={'row'}>
          <Center>
            <Text style={styles.TopBarText}>
              {props.title?.slice(0, 10) || ''}
            </Text>
          </Center>
          <Center>
            <MaterialCommunityIcons
              name={'chevron-down'}
              color={'#000'}
              size={24}
            />
          </Center>
        </Flex>
      </Pressable>
    );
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
          <Center>
            {route?.houseInfo?.length < 1 ? null : (
              <Menu
                w="150"
                borderRadius={16}
                mt={2}
                placement="bottom"
                trigger={triggerProps =>
                  getTopSelector({
                    ...triggerProps,
                    title: route?.houseInfo?.filter(
                      item => item.houseId === currentHouseId,
                    )[0]?.houseName,
                  })
                }>
                {route?.houseInfo?.length ? (
                  route?.houseInfo?.map(item => (
                    <Menu.Item
                      borderRadius={12}
                      _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                      key={item.houseId}
                      onPress={async() => {
                    
                        await selectHouse(item.houseId);
                       
                      }}>
                      <Box py={1}>
                        <Text style={styles.MenuText}>{item.houseName}</Text>
                      </Box>
                    </Menu.Item>
                  ))
                ) : (
                  <Menu.Item>暂无数据</Menu.Item>
                )}
              </Menu>
            )}
          </Center>
          <Box />
        </View>

        <VStack space={4} alignItems="center" flex={1} key={LVSum}>
          <Center w="100%" h={100} mt={10}>
            <Box position="relative" >
              <Image resizeMode="cover" source={Banner}  />
              <VStack position="absolute" left={8} top={8} space={2}>  
                <Text style={styles.titleStyleTop}>{LVSum?`您有 ${LVSum} 台设备`:`当前没有设备`}</Text>
                <Text style={styles.titleStyle}>需要更换滤网</Text>
                <Divider  _dark={{bg: "muted.300" }} thickness="0.8"  _light={{ bg: "muted.600"}}/>
                <Pressable onPress={()=>{navigation.navigate('ServicePdf');handleTabPress("GDLVSum")}}>
                <Text style={styles.titleStyleSmall}>点击了解/更换滤网</Text>
                </Pressable>
              </VStack>
            </Box>
          </Center>

          <Flex w="100%" h={60}> 
            <ScrollView
              ref={scrollViewRef}
              horizontal
              width={Dimensions.get('window').width - 50}
              showsHorizontalScrollIndicator={false}
              scrollEnabled={true}
            >
              <Box
                flex={1}
                mt={2}
                flexDirection="row"
                style={{ gap: 20 }}
                px="4"
                pb="2"
              >
                {(FreshVisible?[{ key: '1', title: '空调' }, { key: '2', title: '新风' }]:[{ key: '1', title: '空调' }]).map((route, i) => {
                  const color = selectedIndex === i ? '#000' : 'rgba(107, 117, 131, 1)';
                  const borderColor = selectedIndex === i ? 'rgba(229, 31, 28, 1)' : 'transparent';
                  const fontSize = 18;
                  const fontWeight = 'bold';
                  return (
                    <Box
                      mt={4}
                      ml={5}
                      borderRadius={10}
                      key={route.key + 'tab'}
                      alignItems="center"
                      justifyContent="center"
                    >
                      <Pressable
                        onPress={() => {
                          setSelectedIndex(i);
                          tabsRef.current?.setPage(i); // 设置当前选项卡
                        }}
                      >
                        <Animated.Text
                          style={{
                            fontSize,
                            fontWeight,
                            color,
                            zIndex: 1,
                          }}
                        >
                          {route.title?.slice(0, 5)}
                        </Animated.Text>

                        {selectedIndex === i && (
                          <LinearGradient
                            colors={['rgba(255, 99, 71,1)', 'rgba(255,0,0,0)']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0.8, y: 0 }}
                            style={{
                              borderRadius: 20,
                              paddingHorizontal: 10,
                              paddingVertical: 4,
                              justifyContent: 'center',
                              alignItems: 'center',
                              marginTop: -6,
                            }}
                          />
                        )}
                      </Pressable>
                    </Box>
                  );
                })}
              </Box>
            </ScrollView>
          </Flex>

          <Center w={'100%'} flex={1} mt={-2}> 
            <PagerView
              scrollEnabled={true}
              key={'tabs'+ FreshVisible}
              ref={tabsRef}
              style={styles.containerB}
              initialPage={0}
              useNext={false}
              onPageSelected={(e) => {
                const index = e.nativeEvent.position;
                setSelectedIndex(index);
           
              }}
            >
              {  (FreshVisible?[{ key: '1', title: '空调' }, { key: '2', title: '新风' }]:[{ key: '1', title: '空调' }]).map((route, index) => {
                return renderScene({ route, index });
              })}
            </PagerView>
          </Center>
        </VStack>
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
  },
  containerB: {
    width: '100%',
    flex: 1,
  },
  titleStyleTop:{
    fontSize:20,
    color:'red',
    fontWeight:'bold'
  },
  titleStyle:{
    fontSize:20,
    color:'#000',
    fontWeight:'bold'
  },
  titleStyleSmall:{
    fontSize:14,
    color:'#525252'
  },
  CollapseView: {overflow: 'hidden', borderRadius: 20,margin:10},
  SectionTitle: {
    fontSize: 18,
    // lineHeight: 28,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  StatusTitle: {
    fontSize: 14,
    // lineHeight: 28,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#058034',
    textAlign: 'right',
  },
  SectionTitleFail:{
    fontSize: 14,
    // lineHeight: 28,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#EB3A00',
    textAlign: 'right',
  },
  smallText:{
    fontSize:14,
    fontFamily: 'PingFang SC',
    color: '#000',
   
  },
  MenuText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  TopBarText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
});

export default ServiceLv;