import {
  Box,
  Center,
  Flex,
  HStack,
  Menu,
  Pressable,
  ScrollView,
  Spinner,
  VStack,
} from 'native-base';
import React, { useEffect, useRef, useState} from 'react';
import {StyleSheet,  View, SafeAreaView, Linking, Alert,Text as AText } from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation,CommonActions} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import SegmentedControl from 'react-native-segmented-control-2';

import AlertNormal from './image/ServiceAlertNormal.svg';
import Alerts from './image/ServiceAlert.svg';
import Animated, {useSharedValue, withTiming} from 'react-native-reanimated';
import { houseDeviceAlertRecordDetail } from '../../services/Service/static';

const getTopSelector = (props: any) => {
  return (
    <Pressable {...props}>
      <Flex flexDirection={'row'}>
        <Center>
          <Text style={style.TopBarText}>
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

const ServiceStatisticAlert: React.FC = () => {
  const navigation = useNavigation();

  const {currentHouseId, userInfo} = useSelector(state => state.Mine);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const lineHeight = useSharedValue(0);
  const dispatch = useDispatch();
  const [isBottom, setIsBottom] = useState(false);
  const [bottomVisible,setBoottomVisible] = useState(false);
  const [maxHeight,setMaxHeight] = useState(600);

  const selectHouse = (id: number) => {
    dispatch({type: 'Mine/changeSelectHouse', payload: {id}});
  };

  const lastItemRef = useRef();
  const [loading,setLoading] = useState(false);

  const handleLayout = () => {
    lastItemRef?.current?.measure((a, b, c, d, e, pageY) => {
 
      
      lineHeight.value = withTiming(maxHeight>pageY?maxHeight:pageY, {duration: 100});
    });
  };

  useEffect(()=>{
    handleLayout()
  },[maxHeight])

  const [alarmList,setAlarmList] = useState();
  const [pageNum,setPageNum] = useState(1);
  const [pageSize,setPageSize] = useState(10);
  useEffect(() => {

    setLoading(true);
    setAlarmList([])
    setPageNum(1)
    setIsBottom(false)
    setMaxHeight(600)
    setBoottomVisible(false)
    setBottomWei(false)
    houseDeviceAlertRecordDetail(currentHouseId,selectedIndex === 0? 90:30,pageSize,1).then(res=>{
     
      setPageNum(1)
      setLoading(false)
      if (res?.extensions?.success) {
        setAlarmList(res?.data?.houseDeviceAlertRecordDetail?.data)
      }
     }) .catch(err => {
      setLoading(false)
      console.log(err);
    });
  }, [selectedIndex,currentHouseId]);

  function formatDate(dateString) {
    const inputDate = new Date(dateString);

    // 手动减去8小时
    inputDate.setHours(inputDate.getHours() - 8);
    // 当前年月日，显示时分，格式为 HH:mm
 
    return inputDate.toLocaleDateString(undefined, {
      year: 'numeric',
 
    }) ;
  }


  function formatDate2(dateString) {
    const inputDate = new Date(dateString);

    // 手动减去8小时
    inputDate.setHours(inputDate.getHours() - 8);
    // 当前年月日，显示时分，格式为 HH:mm
 
    return inputDate.toLocaleDateString(undefined, {
    
      month: 'numeric',
      day: 'numeric',
    });
  }

  const getTime = (dateString)=>{
    const inputDate = new Date(dateString);

    // 手动减去8小时
    inputDate.setHours(inputDate.getHours() - 8);
    // 当前年月日，显示时分，格式为 HH:mm
    const hours = String(inputDate.getHours()).padStart(2, '0');
    const minutes = String(inputDate.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }


  const handleScroll = event => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const isScrolledToBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 10; 
    if (!isBottom && isScrolledToBottom) {
      setIsBottom(true);
    } else if (isBottom && !isScrolledToBottom) {
      setIsBottom(false);
    }
  
    if (maxHeight < layoutMeasurement.height + contentOffset.y) {
      setMaxHeight(layoutMeasurement.height + contentOffset.y);
    }
  };
  const [bottomWei,setBottomWei]  = useState(false);
  const reshData = () => {
    houseDeviceAlertRecordDetail(currentHouseId, selectedIndex === 0 ? 90 : 30, pageSize, pageNum + 1)
      .then(res => {
        if (res?.extensions?.success) {
         
          if (alarmList.length === res?.data?.houseDeviceAlertRecordDetail?.total) {
            setBottomWei(true);
          }else{
            setAlarmList(prev => [...prev, ...res?.data?.houseDeviceAlertRecordDetail?.data]);
            setPageNum(prevPageNum => prevPageNum + 1);  
       }
        
          setBoottomVisible(false);
        }
      })
      .catch(err => {
        console.log(err);
      });
  };
  

  useEffect(() => {
    if (isBottom && !bottomWei) {
      if (!bottomVisible) {
        setBoottomVisible(true);
        reshData();
      }
    }
  }, [isBottom]);

  const CallButton = ()=>{
    const url = `tel:${4008880208}`;
   
    
    Linking.canOpenURL(url)
    .then((supported) => {
      if (supported) {
        Linking.openURL(url).catch((err) => {
          console.error('Failed to open URL', err);
        });
      } else {
        Alert.alert('无法拨打电话');
      }
    })
    .catch((err) => console.error('An error occurred', err));
  }

  return (
    <SafeAreaView style={style.container}>
      <View style={style.Container}>
        <View style={style.TopBar}>
          <Pressable
            onPress={() => {
              // navigation.goBack();
             navigation.dispatch(
                CommonActions.reset({
                  index: 0,
                  routes: [
                    {
                      name: '服务',
                      state: {
                        index: 0,
                        routes: [{ name: 'ServiceHome' }],
                      },
                    },
                  ],
                })
              );
            }}>
            <MaterialCommunityIcons
              name={'chevron-left'}
              color={'#000'}
              size={24}
            />
          </Pressable>
          <Center>
            {userInfo?.houseInfo?.length < 1 ? null : (
              <Menu
                w="150"
                borderRadius={16}
                mt={2}
                placement="bottom"
                trigger={triggerProps =>
                  getTopSelector({
                    ...triggerProps,
                    title: userInfo?.houseInfo?.filter(
                      item => item.houseId === currentHouseId,
                    )[0]?.houseName,
                  })
                }>
                {userInfo?.houseInfo?.length ? (
                  userInfo?.houseInfo?.map(item => (
                    <Menu.Item
                      borderRadius={12}
                      _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                      key={item.houseId}
                      onPress={() => {
                        selectHouse(item.houseId);
                      }}>
                      <Box py={1}>
                        <Text style={style.MenuText}>{item.houseName}</Text>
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
        {
          
          <Center pt={'4'} pb={'3'}>
          <SegmentedControl
            activeTabColor="rgba(229, 31, 28, 1)"
            activeTextColor="#fff"
            textStyle={{color: '#000'}}
            tabs={['每季度', '每月']}
            onChange={setSelectedIndex}
            value={selectedIndex}
            style={{
              width: '50%',
              borderRadius: 16,
              backgroundColor: 'rgba(227, 232, 239, 1)',
            }}
            tabStyle={{borderRadius: 16}}
            selectedTabStyle={{borderRadius: 16}}
          />
        </Center>
        }
       
        <ScrollView w={'full'} onScroll={handleScroll} scrollEventThrottle={16}>
          <Box px={'10'} pb={'1'}>
            <Text style={style.SectionTitle}>设备报警记录</Text>
          </Box>
          {
            loading?< Spinner/>:
             
              alarmList?.map((item,index)=>{
                if(item?.recover){
                  return   <HStack mx={'5'} mt={'2'} key={index}>
                  <HStack h={'56px'} flex={3}>
                    <VStack justifyContent={'center'} flex={1} alignItems={'center'}>
                      <Center>
                      <AText allowFontScaling={false} style={style.TimeDay}>{formatDate(item?.updateTime)}</AText>
                      <AText allowFontScaling={false} style={style.TimeDay}>{formatDate2(item?.updateTime)}</AText>
                      <AText allowFontScaling={false} style={style.Time}>{getTime(item?.updateTime)}</AText>
                      </Center>
                     
                    </VStack>
                    <Center flex={2}>
                      {
                        index === 0? <Box
                        bg={'rgba(208, 213, 219, 1)'}
                        w={'6px'}
                        h={'6px'}
                        rounded={'full'}>
                        <Animated.View
                          style={{
                            height: lineHeight,
                            width: 2,
                            alignSelf: 'center',
                            backgroundColor: 'rgba(227, 232, 239, 1)',
                            marginTop: 5,
                          }}
                        />
                      </Box>: <Box
                        bg={'rgba(208, 213, 219, 1)'}
                        w={'6px'}
                        h={'6px'}
                        rounded={'full'}
                        onLayout={handleLayout}
                        ref={lastItemRef}
                      />
                      }
                     
                    </Center>
                  </HStack>
                  <HStack
                    w={'full'}
                    bg={'#EBFEEB'}
                    flex={7}
                    pl={'5'}
                    space={2}
                    rounded={'3xl'}>
                    <Center h={'56px'}>
                      <AlertNormal />
                    </Center>
                    <VStack justifyContent={'center'}>
                      <Text style={style.AlertTitle}>设备恢复正常</Text>
                    </VStack>
                  </HStack>
                </HStack>
                }else{
                  return <HStack mx={'5'} mt={'2'}>
                  <HStack h={'56px'} flex={3}>
                    <VStack justifyContent={'center'} flex={1} alignItems={'center'}>
                    <Center>
                      <AText allowFontScaling={false} style={style.TimeDay}>{formatDate(item?.updateTime)}</AText>
                      <AText allowFontScaling={false} style={style.TimeDay}>{formatDate2(item?.updateTime)}</AText>
                      <AText allowFontScaling={false} style={style.Time}>{getTime(item?.updateTime)}</AText>
                      </Center>
                    </VStack>
                    <Center flex={2}>
                    {
                        index === 0? <Box
                        bg={'rgba(208, 213, 219, 1)'}
                        w={'6px'}
                        h={'6px'}
                        rounded={'full'}>
                        <Animated.View
                          style={{
                            height: lineHeight,
                            width: 2,
                            alignSelf: 'center',
                            backgroundColor: 'rgba(227, 232, 239, 1)',
                            marginTop: 5,
                          }}
                        />
                      </Box>: <Box
                        bg={'rgba(208, 213, 219, 1)'}
                        w={'6px'}
                        h={'6px'}
                        rounded={'full'}
                        onLayout={handleLayout}
                        ref={lastItemRef}
                      />
                      }
                    </Center>
                  </HStack>
                  <HStack
                    w={'full'}
                    bg={'rgba(254, 242, 242, 1)'}
                    flex={7}
                    pl={'3'}
                    space={2}
                    rounded={'3xl'}>
                    <Center h={'56px'}>
                      <Alerts />
                    </Center>
                    <VStack my={'12px'} minH={'56px'}>
                      <Text style={style.AlertTitle}>您的设备出现了报警</Text>
                      <Text style={style.AlertContent}>{`故障代码为:${item?.alertCode}`}</Text>
                  
                      <Pressable onPress={()=>CallButton()}>
                        <Text style={style.AlertContent}>
                        请联系服务热线:400-888-0208
                        </Text>
                      </Pressable>
                      <Pressable onPress={async()=>{
                        await dispatch({type:'Mine/updateState',payload:{shopVisible:false,taskAlertCode:item?.map}})
                        await navigation.navigate('ServiceTask')}}>
                        <Text style={style.More}>发起工单入口</Text>
                      </Pressable>
                    </VStack>
                  </HStack>
                </HStack>
                }
              }
              )
          }
         
            {
            bottomVisible && <Spinner/>
          }
   
         
          <Box h={50} />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  MenuText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  Container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: '#fff',
    height: '100%',
  },
  TopBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 20,
    justifyContent: 'space-between',
  },
  TopBarText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
  RightMenuText: {
    marginLeft: 10,
    // marginTop: -4,
    fontWeight: 'bold',
    color: '#000',
  },
  SectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#141923',
    textAlign: 'left',
  },
  AlertTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'left',
  },
  SectionSubTitle: {
    fontSize: 14,
    color: 'rgba(107, 117, 131, 1)',
    marginTop: 3,
  },
  SubTitle: {
    fontSize: 14,
    color: 'rgba(107, 117, 131, 1)',
  },
  More: {
    fontSize: 12,
    color: 'rgba(0, 46, 255, 1)',
    textDecorationLine: 'underline',
    textDecorationColor: 'rgba(0, 46, 255, 1)',
    marginTop: 4,
  },
  TimeDay: {
    fontSize: 8,
    paddingBottom:2,
    fontWeight: 'bold',
    color: 'rgba(20, 25, 35, 1)',
  },
  Time: {
    fontSize: 8,
    color: '#6B7583',
  },
  AlertContent: {
    fontSize: 8,
    color: 'rgba(107, 117, 131, 1)',
  },
});

export default ServiceStatisticAlert;
