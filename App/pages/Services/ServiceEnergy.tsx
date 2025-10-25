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
  Modal,
  Button,
} from 'native-base';
import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet,  View, SafeAreaView, Dimensions, PanResponderr,Text as AText, PanResponder, TouchableOpacity} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import DeviceFloor from '../HomeScreen/icon/DeviceFloor.svg';
import DeviceFresh from '../HomeScreen/icon/DeviceFresh.svg';
import {LineChart} from 'react-native-chart-kit';
import SegmentedControl from 'react-native-segmented-control-2';

import RoomA from './image/roomicon/RoomA.svg';
import RoomB from './image/roomicon/RoomB.svg';
import RoomC from './image/roomicon/RoomC.svg';
import RoomD from './image/roomicon/RoomD.svg';
import RoomE from './image/roomicon/RoomE.svg';
import Device from '../HomeScreen/icon/Device.svg';
import {
  getHouseUsage,
  getHouseUsageDetail,
} from '../../services/Service/static';
import Svg, { Line } from 'react-native-svg';
import { getUniqueId } from 'react-native-device-info';
import { Calendar,LocaleConfig } from 'react-native-calendars';
// 配置中文
LocaleConfig.locales['cn'] = {
  monthNames: [
    '一月','二月','三月','四月','五月','六月',
    '七月','八月','九月','十月','十一月','十二月'
  ],
  monthNamesShort: [
    '1月','2月','3月','4月','5月','6月',
    '7月','8月','9月','10月','11月','12月'
  ],
  dayNames: ['星期日','星期一','星期二','星期三','星期四','星期五','星期六'],
  dayNamesShort: ['周日','周一','周二','周三','周四','周五','周六'],
  today: '今天'
};

LocaleConfig.defaultLocale = 'cn';
const orderByPartition = (data: any) => {
  return data.sort((a: any, b: any) => {
    return a.partition - b.partition;
  });
};
const orderByTime = (data: any) => {
  return data.sort((a: any, b: any) => {
    return b.useTime - a.useTime;
  });
};

const getRandomColor = () => {
 
  return '#FEA0A0';
};

const getRandomIcon = (type,color) => {
  if(type === 'AIR'){
    return <Device color={color} />;
  }else if(type === 'FHM'){   //地暖
    return <DeviceFloor color={'rgba(95,106,119,1)'} />;
  }else if(type === 'HRV'){
    return <DeviceFresh color={'rgba(95,106,119,1)'} />;
  }else{
    return <Device color={color} />;
  }

};

const getItemLength = (data, max, min) => {
  return Math.round(
    ((data - min) / (max - min)) * Dimensions.get('window').width * 0.5,
  );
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
function getCurrentMonthDays() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  // 获取当前月的天数
  const daysInMonth = new Date(year, month, 0).getDate();

  // 假设最多划分为 31 份
  const interval = Math.floor(daysInMonth / 4);

  // 生成日期数组并填充占位符
  const displayedDays = Array.from({ length: 31 }, (_, index) => {
    // 确保数组长度不超过当前月份天数
    if (index >= daysInMonth) return "";

    // 显示第1天、第9天和最后1天
    if (index === 0 || index === Math.floor(1 * interval) || index === Math.floor(2 * interval) || index === Math.floor(3 * interval) || index === daysInMonth - 1) {
      return (index + 1).toString();
    } else {
      return ""; // 其他位置显示空白
    }
  });

  return displayedDays;
}

const getLabel = type => {
  switch (type) {
    case 0:
      return ['0','06', '12', '18', ];
  
    case 1:
      return getCurrentMonthDays();
      
    default:
      return ['6:00', '12:00', '18:00', '24:00'];
  }
};

const getType = type => {
  switch (type) {
    case 0:
      return 'day';
    case 1:
      return 'week';
    case 2:
      return 'month';
    default:
      return 'day';
  }
};

const getText = type => {
  switch (type) {
    case 0:
      return ['当天', '昨天'];
    case 1:
      return ['当月', '上周'];
    default:
      return ['当天', '昨天'];
  }
};

const ServiceEnergy: React.FC = () => {
  const navigation = useNavigation();
  const [date, setDate] = useState(new Date());
  const {currentHouseId, userInfo} = useSelector(state => state.Mine);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dispatch = useDispatch();

  const selectHouse = (id: number) => {
    dispatch({type: 'Mine/changeSelectHouse', payload: {id}});
  };

  const [usageData, setUsageData] = useState({
    labels: [],
    datasets: [
      {
        data: [],
      },
    ],
  });
  const [useTime, setUseTime] = useState([0, 0]);
    const [selected, setSelected] = useState('');

  const [roomList, setRoomList] = useState([]);

  //平均使用时间与对比时间
  const [avgTime, setAvgTime] = useState([0, 0]);
  const weekMap = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  //对比状态
  const [upDown, setUpDown] = useState<'增加' | '降低'>('降低');
  const [useRate, setUseRate] = useState(0);
  const [selectedPoint, setSelectedPoint] = useState(null); // 存储点击的点信息
  const [loading, setLoading] = useState(false);

  const refreshData = type => {
    setLoading(true);
    getHouseUsage(currentHouseId, getType(type))
    .then((res) => {
      if (res?.extensions?.success) {
        const dataSet = orderByPartition(res?.data?.houseStat?.statResultList);
        let data = dataSet
          ?.map((item) => item.useTime)
          .filter((value) => !isNaN(value) && value !== null && value !== undefined); // 过滤非法值
        if(data.length===0){
          data = Array.from({ length: 31 }, (_, index) => index-index)
        }
        let num = data.reduce((acc, curr) => acc + curr, 0);
        setUseTime([parseInt(num / 60, 10), parseInt(num % 60, 10)]);
       
        setUsageData({
          labels: getLabel(type),
          datasets: [
            {
              data: data,
            },
          ],
        });
        setUseRate(Math.abs(res?.data?.houseStat?.rate));
        setUpDown(res?.data?.houseStat?.rate >= 0 ? '增加' : '降低');
      }
      setLoading(false);
    })
    .catch((err) => {
   
      setUsageData({
        labels: getLabel(type),
        datasets: [
          {
            data: [0],
          },
        ],
      });
      setLoading(false);
    });

    getHouseUsageDetail(currentHouseId, getType(type))
      .then(res => {
        if (res?.extensions?.success) {
          const dataSet = orderByTime(res?.data?.houseStatdetails?.roomList);
   
          if (dataSet?.length > 0) {
            const roomList = [];
            const max = dataSet[0]?.useTime * 1.1;
            const min = dataSet[dataSet.length - 1]?.useTime * 0.9;
         
            let num = 0;
            dataSet?.forEach(item => {
              num += item.useTime;
              const color = getRandomColor();
              roomList.push({
                roomName: item.roomName,
                useTime: item.useTime,
                color: color,
                length: getItemLength(item.useTime, max, min),
                icon: getRandomIcon(item.deviceType,color),
              });
            });
            setRoomList(roomList);
            const avg = num / dataSet.length;
            setAvgTime([parseInt(avg / 60, 10), parseInt(avg % 60, 10)]);
          } else {
            setRoomList([]);
            setAvgTime([0, 0]);
          }
      
        }
      })
      .catch(err => {
        console.log(err);
      });
  };

  // 格式化日期
  const formatDate = (date: Date) => {
    if (selectedIndex === 1) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      return `${y}-${m}`;
    } else {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      const week = weekMap[date.getDay()];
      return `${y}-${m}-${d} ${week}`;
    }
  };

  // 上一个
  const prev = () => {
    const newDate = new Date(date);
    if (selectedIndex === 1) {
      newDate.setMonth(date.getMonth() - 1);
    } else {
      newDate.setDate(date.getDate() - 1);
    }
    setDate(newDate);
  };

  // 下一个
  const next = () => {
    const newDate = new Date(date);
    if (selectedIndex === 1) {
      newDate.setMonth(date.getMonth() + 1);
    } else {
      newDate.setDate(date.getDate() + 1);
    }
    setDate(newDate);
  };

  useEffect(() => {
    refreshData(selectedIndex);
    setSelectedPoint(null)
  }, [currentHouseId, selectedIndex]);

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
      // x2: selectedIndex === 2  ?screenWidth*2 - 25 :screenWidth - 25,
   
      stroke: 'rgba(206, 212, 220, 1)',
      strokeWidth: '1',
    },
  };
  const [currentIndex, setCurrentIndex] = useState(null); // 当前滑动点的索引
  const chartWidth = screenWidth; // 图表宽度
  const chartHeight = 220; // 图表高度
  
  const [layout, setLayout] = useState({ x: 0, width: screenWidth });
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (evt, gestureState) => {
        if (!layout || layout.width === 0) return; // 空值检查
  
        const chartX = gestureState.moveX - layout.x; // 使用 layout.x 计算相对位置
        const data = usageData.datasets?.[0]?.data || [];
        if (data.length === 0) return;
  
        const index = Math.floor((chartX / layout.width) * data.length);
      
  
        if (index >= 0 && index < data.length) {
          setSelectedPoint({
            x: (index / data.length) * layout.width,
            y: chartHeight - (data[index] / 100) * chartHeight,
            value: data[index],
          });
        }
      },
    }),
  ).current;
  return (
    <SafeAreaView style={style.container}>
      <View style={style.Container}>
        <View style={style.TopBar}>
          <Pressable
            onPress={() => {
              navigation.navigate('ServiceStatistic');
            }}
            flex={0.5}
            >
            <MaterialCommunityIcons
              name={'chevron-left'}
              color={'#000'}
              size={24}
            />
          </Pressable>
          <Center flex={1}>
            <Text style={style.Title}>能耗监控</Text>
          </Center>
          <Box flex={0.5}/>
        </View>
        
          <ScrollView w={'100%'}>
            <VStack px={'5'} w={'100%'}>
              <Box bg={'rgba(243, 245, 247, 1)'} borderRadius={'3xl'} pb={'4'}>
                <Center pt={'4'} pb={'3'}>
                   <SegmentedControl
                    activeTabColor="rgba(229, 31, 28, 1)"
                    activeTextColor="#fff"
                    textStyle={{color: '#000'}}
                    tabs={['每日', '每月']}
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
                <Box w={'100%'} mb={2}>
                  <View style={style.containerMore}>
                    
                    <Pressable
                        onPress={prev}
                    
                        style={style.leftBtn}
                        >
                        <MaterialCommunityIcons
                        name={'chevron-left'}
                        color={'#000'}
                        size={24}
                        />
                    </Pressable>
                    <Pressable  style={style.title} onPress={() => {
                      setIsOpen(true);
                    }}> 
                      <Text style={style.title}>{formatDate(date)}</Text>
                    </Pressable>
                    

                    <Pressable
                        onPress={next}
                      
                        style={style.rightBtn}
                        >
                        <MaterialCommunityIcons
                        name={'chevron-right'}
                        color={'#000'}
                        size={24}
                        />
                    </Pressable>
                    </View>
                </Box>
                <Text style={{ textAlign: 'left', marginLeft:10, fontSize: 12,color:"rgba(107, 117, 131, 1)" }}>kwh</Text>
                <ScrollView horizontal={false}>
                {(
                  <View  onLayout={(event) => {
                    const { x, width } = event.nativeEvent.layout;
                    setLayout({ x, width });
                  }} {...panResponder.panHandlers} 
                  style={{ width: screenWidth, height: chartHeight }}>
                    {
                    usageData.datasets?.[0]?.data?.length <= 0 || loading?  (
                        <Center flex={1} height={220}>
                          <Spinner size="lg" color="rgba(0, 100, 209, 1)" />
                        </Center>
                      ) : (
                        <LineChart
                                yAxisLabel=""
                                yAxisSuffix=""
                                // showBarTops={false}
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
                              
                                // fromZero={true}
                                // yLabelsOffset={20}
                              />
                      )
                    }
               
                  </View>
               
              )}
                {selectedPoint && (
                  <View style={[style.tooltip, { top: selectedPoint.y - 20, left: selectedPoint.x - 20 }]}>
                    <Text style={style.tooltipText}>{selectedPoint.value}</Text>
                  </View>
                )}
           
                </ScrollView>
               
                <Box px={'5'}>
                  <AText style={style.SubTitle}>
                    {getText(selectedIndex)[0]}共使用
                  </AText>
                </Box>
                <HStack px={'5'} justifyContent={'space-between'}>
                  <AText style={style.Time}>
                    662 kwh
                  </AText>
                  
                </HStack>
                <Box px={'5'} mt={-2}>
                  
                  <HStack>
                    <Center> <View style={style.dot} /></Center>
                   <Center ml={2}> <AText style={style.SubTitle}>
                      提示: 该能耗值仅做参考
                    </AText></Center>
                  </HStack>
                </Box>
              </Box>
             
            </VStack>
            <Box h={50} />
          </ScrollView>
          <Modal isOpen={isOpen} >
            <View style={style.modalBackground}>
              <View style={style.containerModal}>
             
                <View style={style.header}>
                  <Pressable onPress={() => {
                    setIsOpen(false);
                  }}>
                    <MaterialCommunityIcons name={'close'} color={'#000'} size={24} />
                  </Pressable>
                  <Text style={style.title}>请选择日期</Text>
                  <View style={{ width: 20 }} /> 
                </View>

             
                <Calendar
                  current={'2025-07-01'}
                  onDayPress={(day) => setSelected(day.dateString)}
                  markedDates={{
                    [selected]: { selected: true, selectedColor: '#FF0000' }
                  }}
                  monthFormat={'M月'}
                  hideExtraDays={false}
                  theme={{
                    textMonthFontSize: 18,
                    textDayFontSize: 16,
                    todayTextColor: '#FF0000',
                    arrowColor: '#000',
                  }}
                  hideArrows={true} 
                  renderHeader={(date) => {
                      const m = String(date.getMonth() + 1).padStart(2, '0');

                      return (
                        <View style={style.headerContainer}>
                          <Text style={style.monthText}>{m + '月'}</Text>
                          <View style={style.arrowsContainer}>
                             <Pressable
                                onPress={prev}
                                >
                                <MaterialCommunityIcons
                                name={'chevron-left'}
                                color={'#000'}
                                size={24}
                                />
                            </Pressable>
                    
                             <Pressable
                                onPress={next}
                                >
                                <MaterialCommunityIcons
                                name={'chevron-right'}
                                color={'#000'}
                                size={24}
                                />
                            </Pressable>
                          </View>
                        </View>
                      );
                    }}
                />

              
                <Button
                  mt={4}
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{width:  '100%', height: 50}}
                  rounded={'full'}
                  onPress={() => {
                    
                  }}>
                  <Center>
                    <Text style={style.ModalSaveText}>
                       确定
                    </Text>
                  </Center>
                </Button>
              </View>
            </View>
          </Modal>
      </View>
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
  Title: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'center',
  },
  Container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: '#fff',
    height: '100%',
    flex: 1,
     width: '100%',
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
    fontSize: 14,
    color: 'rgba(107, 117, 131, 1)',
    alignSelf: 'flex-end',
  },
  Time: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'rgba(20, 25, 35, 1)',
  },
  ListTime: {
    fontSize: 12,
    color: 'rgba(107, 117, 131, 1)',
    marginTop: -3,
  },
  ListTitle: {
    fontWeight: 'bold',
    fontSize: 14,
    color: 'rgba(20, 25, 35, 1)',
  },
  dot: {
    // 圆点颜色：FFC400
    backgroundColor: '#FFC400',
    // 宽高相等才能形成正圆
    width: 10,
    height: 10,
    // 50% 圆角将方形变成圆形
    borderRadius: 10, // 数值为宽高的一半
    // 可选：添加边框增强效果
    borderWidth: 1,
    borderColor: '#e6ac00', // 稍深一点的金色边框
  },
  containerMore: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    width:'100%',
    position: 'relative',
  },
  
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex:1,
    textAlign:'center'
  },
  leftBtn: {
  position: 'absolute',
  left: 20,
  zIndex: 10, // 保证在上层
},

rightBtn: {
  position: 'absolute',
  right: 10,
},
 modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
   header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  containerModal: {
    width: '100%',
    bottom: 0,
    height: '55%',
    position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
  },
   ModalSaveText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
 headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    marginBottom: 10,
    justifyContent: 'space-between', // 关键：左右分开
    width:'100%',
  },
  monthText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  arrowsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    // marginLeft: 'auto', // 可选，flex:1 + justifyContent: 'space-between' 已经足够
  },
  arrowText: {
    fontSize: 20,
    marginHorizontal: 10,
  },
});

export default ServiceEnergy;



