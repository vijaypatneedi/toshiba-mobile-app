import {
  Box,
  Center,
  Flex,
  HStack,
  Menu,
  Pressable,
  ScrollView,
  VStack,
  Spinner,
  Skeleton,
} from 'native-base';
import React, {useEffect, useState} from 'react';
import {StyleSheet,  View, SafeAreaView, Dimensions} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {getHouseUsage,getAlarmList} from '../../services/Service/static';

import {LineChart} from 'react-native-chart-kit';
import Svg, { Line } from 'react-native-svg';
import ErrorModal from '../Login/ErrorModal';
import { EnergyConsumptionMonitoring } from '../../utils/config';

const orderByPartition = (data: any) => {
  return data.sort((a: any, b: any) => {
    return a.partition - b.partition;
  });
};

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

const ServiceStatistic: React.FC = () => {
  const navigation = useNavigation();

  const {currentHouseId, userInfo} = useSelector(state => state.Mine);
  const dispatch = useDispatch();

  const selectHouse = (id: number) => {
    dispatch({type: 'Mine/changeSelectHouse', payload: {id}});
  };

  const [alarmList,setAlarmList] = useState([]);

  const [usageData, setUsageData] = useState({
     labels: ['6:00', '12:00', '18:00', '24:00'],
    datasets: [
      {
        data: [],
      },
    ],
  });
  const [useTime, setUseTime] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorVisible,setErrorVisible] = useState(false);
  const [errorMessage,setErrorMessage] = useState();
 
  function getTime(dateString) {
    const inputDate = new Date(dateString);

    // 手动减去8小时
    inputDate.setHours(inputDate.getHours() - 8);
    // 当前年月日，显示时分，格式为 HH:mm
    const hours = String(inputDate.getHours()).padStart(2, '0');
    const minutes = String(inputDate.getMinutes()).padStart(2, '0');
    return inputDate.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
    })+' '+ `${hours}:${minutes}`;
    
    
  }

  function isTimestampTodayInChina(timestamp) {
    const adjustedTimestamp = timestamp - 8 * 60 * 60 * 1000; // 将时间戳减去8小时
  
    const now = new Date(); // 当前时间
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(); // 今天零点的时间戳（UTC+8）
    const todayEnd = todayStart + 24 * 60 * 60 * 1000 - 1; // 今天结束的时间戳（UTC+8）
  
    return adjustedTimestamp >= todayStart && adjustedTimestamp <= todayEnd;
  }
  useEffect(() => {
    setLoading(true);
    getHouseUsage(currentHouseId, 'day')
      .then(res => {
        if (res?.extensions?.success) {
          
          const dataSet = orderByPartition(res?.data?.houseStat?.statResultList);
          const data = [];
          let num = 0;
          dataSet?.forEach(item => {
            data.push(item.useTime);
            num += item.useTime;
          });
          console.log(data);
          
          setUseTime([parseInt(num / 60, 10), num % 60]);
          setUsageData({
            labels: ['6:00', '12:00', '18:00', '24:00'],
            datasets: [
              {
                data,
              },
            ],
          });
          setLoading(false)
        }else{
          setLoading(false);
          const data = [0,0,0,0];
          let num = 0;
        
          setUseTime([parseInt(num / 60, 10), num % 60]);
          setUsageData({
            labels: ['6:00', '12:00', '18:00', '24:00'],
            datasets: [
              {
                data:[0,0,0,0],
              },
            ],
          });
        }
      })
      .catch(err => {
        console.log(err);
        setLoading(false)
        const data = [];
          let num = 0;
        
          setUseTime([parseInt(num / 60, 10), num % 60]);
          setUsageData({
            labels: ['6:00', '12:00', '18:00', '24:00'],
            datasets: [
              {
                data:[0,0,0,0],
              },
            ],
          });
      });

     getAlarmList(currentHouseId).then(res=>{
   
      
      if (res?.extensions?.success) {
        setLoading(false);
        setAlarmList(res?.data?.houseDeviceAlertRecord?.data?.filter(a=> isTimestampTodayInChina(a.updateTime)))
      }
     }) .catch(err => {
      setLoading(false);
      console.log(err);
    });
  }, [currentHouseId]);

  const screenWidth = Dimensions.get('window').width - 40;

  const chartConfig = {
    backgroundGradientFromOpacity: 0,
    backgroundGradientToOpacity: 0,
    fillShadowGradientFromOpacity: 0,
    fillShadowGradientToOpacity: 0,
    color: () => 'rgba(255, 106, 105, 1)',
    labelColor: () => 'rgba(151, 163, 180, 1)',
    decimalPlaces: 0,
    strokeWidth: 2, // optional, default 3
    barRadius: 5,
    barPercentage: 0.3,
    useShadowColorFromDataset: false,
    propsForBackgroundLines: {
      strokeDasharray: [5, 5],
      // x1: 65,
      // x2: screenWidth - 25,
      stroke: 'rgba(206, 212, 220, 1)',
      strokeWidth: '1',
    },
  };
  const [useRate, setUseRate] = useState(0);
  const [selectedPoint, setSelectedPoint] = useState(null); // 存储点击的点信息

  const LoadingSkeleton = () => {
    return (
      <ScrollView>
        <VStack px={'5'} w={'full'} space={4}>
          <Box bg={'rgba(243, 245, 247, 1)'} borderRadius={'3xl'} pb={'4'}>
            <Box pl={'5'} py={'4'}>
              <Skeleton h="6" w="40%" />
            </Box>
            <Skeleton.Text px="5" />
            <Box h="220" px="5" py="4">
              <Skeleton h="full" />
            </Box>
            <Box pl={'5'}>
              <Skeleton h="4" w="30%" />
            </Box>
            <HStack px={'5'} justifyContent={'space-between'} mt="4">
              <Skeleton h="6" w="40%" />
              <Skeleton h="4" w="20%" />
            </HStack>
          </Box>
          
          <Box bg={'rgba(243, 245, 247, 1)'} borderRadius={'3xl'} pb={'4'}>
            <Box pl={'5'} py={'4'}>
              <Skeleton h="6" w="40%" />
            </Box>
            <VStack px={'5'} space={3}>
              <Skeleton h="20" />
              <Skeleton h="20" />
              <Skeleton h="20" />
            </VStack>
            <HStack px={'5'} justifyContent={'flex-end'} mt="4">
              <Skeleton h="4" w="20%" />
            </HStack>
          </Box>
        </VStack>
      </ScrollView>
    );
  };

  return (
    <SafeAreaView style={style.container}>
      <View style={style.Container}>
        <View style={style.TopBar}>
          <Pressable
            onPress={() => {
              navigation.goBack();
              navigation.navigate('ServiceHome');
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
        {loading ? (
          <Center flex={1}>
            <Spinner size="lg" color="rgba(0, 100, 209, 1)" />
          </Center>
        ) : (
           <ScrollView w={'100%'}>
            <VStack px={'5'} w={'100%'}>
            <Box bg={'rgba(243, 245, 247, 1)'} borderRadius={'3xl'} pb={'4'}>
              <Box pl={'5'} py={'4'}>
                <Text style={style.SectionTitle}>当天设备使用时间</Text>
              </Box>
              <Text style={{ textAlign: 'left', marginLeft:10, fontSize: 12,color:"rgba(107, 117, 131, 1)" }}>分钟</Text>
              {(
                <View >
                   {usageData.datasets?.[0]?.data?.length <= 0 || loading?  (
                        <Center flex={1} height={220}>
                          <Spinner size="lg" color="rgba(0, 100, 209, 1)" />
                        </Center>
                      ) : (
              <LineChart
                yAxisLabel=""
                yAxisSuffix=""
             
                data={usageData}
                width={screenWidth}
                height={220}
                chartConfig={chartConfig}
                bezier
                withHorizontalLabels={true}
                withVerticalLabels={true}
                onDataPointClick={(dataPoint) => {
                  // 点击时显示 tooltip 和参考线
                  setSelectedPoint({
                    x: dataPoint.x,
                    y: dataPoint.y,
                    value: dataPoint.value,
                  });
                }}
                decorator={() => {
                  if (!selectedPoint || !usageData?.datasets[0]?.data.length) return null;
                  return (
                    <Svg>
                      {/* 绘制横线 */}
                      <Line
                        x1="0"
                        y1={selectedPoint.y}
                        x2={screenWidth}
                        y2={selectedPoint.y}
                        stroke="rgba(151, 163, 180, 0.5)"
                        strokeWidth="1"
                      />
                      {/* 绘制竖线 */}
                      <Line
                        x1={selectedPoint.x}
                        y1="0"
                        x2={selectedPoint.x}
                        y2="220"
                        stroke="rgba(151, 163, 180, 0.5)"
                        strokeWidth="1"
                      />
                    </Svg>
                  );
                }}
              />)}
                </View>)
                
                }
                {selectedPoint && (
                <View style={[style.tooltip, { top: selectedPoint.y - 0, left: selectedPoint.x - 20 }]}>
                  <Text style={style.tooltipText}>{selectedPoint.value}</Text>
                </View>
              )}
         
              <Box pl={'5'}>
                <Text style={style.SubTitle}>今天系统使用时间</Text>
              </Box>
              <HStack px={'5'} justifyContent={'space-between'}>
                <Text style={style.Time}>
                  {useTime[0]}小时{useTime[1]}分钟
                </Text>
                <Pressable
                  alignSelf={'flex-end'}
                  onPress={() => {
                    navigation.navigate('ServiceStatisticDetail');
                  }}>
                  <Text style={style.More}>查看更多</Text>
                </Pressable>
              </HStack>
            </Box>
            {
              EnergyConsumptionMonitoring && (
                <Box
              bg={'rgba(243, 245, 247, 1)'}
              borderRadius={'3xl'}
              pb={'4'}
              mt={'2'}>
              <Box pl={'5'} py={'4'}>
                <Text style={style.SectionTitle}>能耗监控</Text>
              </Box>
              <Text style={style.AlertContent2}>662 kwh</Text>
            
              <HStack px={'5'} justifyContent={'space-between'}>
                <Box />
                <Pressable
                  onPress={() => {
                    navigation.navigate('ServiceEnergy');
                  }}>
                  <Text style={style.More}>查看更多</Text>
                </Pressable>
              </HStack>
            </Box>
            )}
            <Box
              bg={'rgba(243, 245, 247, 1)'}
              borderRadius={'3xl'}
              pb={'4'}
              mt={'2'}>
              <Box pl={'5'} py={'4'}>
                <Text style={style.SectionTitle}>设备报警记录</Text>
              </Box>
              {
                  alarmList?.length>0 ?  alarmList?.map(item=>(
                      <VStack px={'5'} py={'2'}>
               
                      <HStack alignItems={'center'} space={2}>
                        <Box
                          bg={'rgba(255, 196, 0, 1)'}
                          w={'8px'}
                          h={'8px'}
                          rounded={'full'}
                        />
                        <Text style={style.AlertContent}>{item?.alertCode || ''}</Text>
                      </HStack>
                      <Text style={style.AlertTime}>{getTime(item?.updateTime) || ''}</Text>
                    </VStack>
                    )):
                    <VStack px={'5'} py={'2'}>
               
                      <HStack alignItems={'center'} space={2} ml={2}>
                        <Text style={style.AlertContent}>无报警</Text>
                      </HStack>
                    
                    </VStack>
                  }
            
              <HStack px={'5'} justifyContent={'space-between'}>
                <Box />
                <Pressable
                  onPress={() => {
                    navigation.navigate('ServiceStatisticAlert');
                  }}>
                  <Text style={style.More}>查看更多</Text>
                </Pressable>
              </HStack>
            </Box>
          </VStack>
        </ScrollView>
        )}
       
      </View>
      <ErrorModal
                isOpen={errorVisible}
                onCancel={() => setErrorVisible(false)}
                errorMessage={errorMessage}
              />
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
  tooltip: {
    position: 'absolute',
    backgroundColor: '#fff',
    padding: 5,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'rgba(151, 163, 180, 0.5)',
  },
  tooltipText: {
    fontSize: 12,
    color: '#333',
  },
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
  SubTitle: {
    fontSize: 14,
    color: 'rgba(107, 117, 131, 1)',
  },
  Time: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'rgba(20, 25, 35, 1)',
  },
  More: {
    fontSize: 14,
    textDecorationLine: 'underline',
    color: 'rgba(0, 100, 209, 1)',
  },
  AlertTime: {
    fontSize: 12,
    color: 'rgba(20, 25, 35, 1)',
    alignSelf: 'flex-end',
  },
  AlertContent: {
    fontSize: 14,
    color: 'rgba(20, 25, 35, 1)',
    maxWidth: '96%',
  },
  AlertContent2: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#141923',
    maxWidth: '96%',
    marginLeft:20,
  },
});

export default ServiceStatistic;
