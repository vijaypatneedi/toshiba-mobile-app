import {Box, Center, Pressable, ScrollView, Toast,Link, HStack, Button,Modal, Flex, VStack, Menu, Spacer} from 'native-base';
import React, {useEffect, useState} from 'react';
import {StyleSheet, View, SafeAreaView, Platform,Text, Dimensions} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {BlurView} from '@react-native-community/blur';
import {useNavigation} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import { useDispatch, useSelector } from 'react-redux';
import Svg, { Circle, Defs, LinearGradient, Stop, Line } from 'react-native-svg';
import SegmentedControl from 'react-native-segmented-control-2';
import { LineChart } from 'react-native-chart-kit';
import { ieqxDataFetch } from '../../../services/Home/Home';





const AirQualityDetail: React.FC = () => {
    const screenWidth = Dimensions.get('window').width - 40;

    const tabs = ['温度', '湿度','CO2','PM2.5','TVOC','甲醛'];
    const [activeTab, setActiveTab] = useState(0);
    const [selectedIndex, setSelectedIndex] = useState(1);
    const navigation = useNavigation();
    const [offHome,setOffHome] = useState(false);
    const tabBarHeight = useBottomTabBarHeight();
    const [bottomPadding, setBottomPadding] = useState(
        Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight,
    );
    const dispatch = useDispatch();
    const [ieqxDataFetchList, setIeqxDataFetchList] = useState({});
    const [modelVisible,setModelVisible] = useState(false);
    // 为state添加类型定义，避免TypeScript错误
    const {homeScreenList,roomMoreDetails} = useSelector(
        (state: any) => state.Control,
      );
    const [usageData, setUsageData] = useState({
     labels: ['6:00', '12:00', '18:00', '24:00'],
    datasets: [
      {
        data: [],
      },
    ],
  });
    useEffect(() => {
        setBottomPadding(Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight);
    }, [tabBarHeight]);
     useEffect(()=>{
        ieqxDataFetch(roomMoreDetails.snCode,roomMoreDetails.iduNames.join(','),'week').then(res=>{
        console.log('ieqxDataFetch',res?.data?.ieqxDataFetch?.['humidity'])
        setIeqxDataFetchList(res?.data?.ieqxDataFetch)

        })
    },[])
    const getActive = (index: number) => {
        setActiveTab(index);
    };
    const renderBackgroundGrid = ({ width, height }) => {
        const numberOfLines = 5; // 背景水平线数量
        const xPadding = 20;     // 左右 padding
        const availableWidth = width - xPadding; 

        return (
            <Svg>
            {Array.from({ length: numberOfLines }).map((_, i) => {
                const y = (height / (numberOfLines - 1)) * i;
                return (
                <Line
                    key={`bg-line-${i}`}
                    x1={xPadding}
                    y1={y}
                    x2={availableWidth}
                    y2={y}
                    stroke="rgba(206, 212, 220, 1)"
                    strokeWidth="1"
                    strokeDasharray="5,5"
                />
                );
            })}
            </Svg>
        );
        };

     const chartConfig = {
        backgroundGradientFromOpacity: 0,
        backgroundGradientToOpacity: 0,
        fillShadowGradient: 'rgba(253, 182, 182, 0.8)',
        fillShadowGradientTo: 'rgba(248, 242, 242, 0.1)',
        fillShadowGradientFromOpacity: 0.8,
        fillShadowGradientToOpacity: 0.1,
        color: () => 'rgba(255, 106, 105, 1)',
        labelColor: () => 'rgba(151, 163, 180, 1)',
        decimalPlaces: 0,
        strokeWidth: 2, // optional, default 3
        barRadius: 5,
        barPercentage: 0.3,
        // useShadowColorFromDataset: true,
        propsForBackgroundLines: {
            // strokeDasharray: [5, 5],
            stroke: 'rgba(206, 212, 220, 1)',
            strokeWidth: '1',
        },
        
  };
    const CircleProgress = ({ 
        value = 27, 
        max = 40, 
        unit = '℃', 
        label = '温度', 
        gradientStart = '#EF4444', 
        gradientEnd = '#FCA5A5' 
    }) => {
    const size = 270; // 圆大小
    const strokeWidth = 24;
    const radius = (size - strokeWidth) / 2;
    const fullCircumference = 2 * Math.PI * radius;
    // 75%的弧形周长（270度）
    const arcLength = fullCircumference * 0.75;
    // 计算进度值（基于75%的弧形）
    const progress = (value / max) * arcLength;

    // 判断优良差状态
    const getQualityStatus = () => {
        const percentage = (value / max) * 100;
        if (unit === 'ppm') { // CO2
            if (percentage <= 40) return '优';
            if (percentage <= 70) return '良';
            return '差';
        } else if (unit === 'ug/m3') { // PM2.5
            if (percentage <= 35) return '优';
            if (percentage <= 75) return '良';
            return '差';
        } else if (unit === 'mg/m3') { // TVOC和甲醛
            if (percentage <= 30) return '优';
            if (percentage <= 60) return '良';
            return '差';
        }
        return '';
    };

    const qualityStatus = getQualityStatus();
    

    return (
        <Center mt={4}>
        <Svg width={size} height={size}>
            {/* 背景弧形 - 75%（270度），顺时针旋转22.5度 */}
            <Circle
            stroke="#E5E7EB"
            fill="none"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            // 只显示75%的弧
            strokeDasharray={`${arcLength}, ${fullCircumference}`}
            // 顺时针旋转22.5度（原始朝下90度 + 22.5度）
            rotation="135"
            origin={`${size / 2}, ${size / 2}`}
            />
            {/* 进度弧形 */}
            <Circle
            stroke="url(#grad)" // 使用渐变
            fill="none"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            strokeDasharray={`${progress}, ${fullCircumference}`}
            strokeLinecap="round"
            // 顺时针旋转22.5度（原始朝下90度 + 22.5度）
            rotation="135"
            origin={`${size / 2}, ${size / 2}`}
            />
            {/* 渐变定义 */}
            <Defs>
            <LinearGradient id="grad" x1="0" y1="0" x2="1" y2="0">
                <Stop offset="0" stopColor={gradientStart} />
                <Stop offset="1" stopColor={gradientEnd} />
            </LinearGradient>
            </Defs>
        </Svg>
        {/* 中间文字 - value和unit分开显示 */}
        <Center position="absolute" alignItems="center" justifyContent="center" >
            {/* 当单位为ppm、ug/m3或mg/m3时，显示优良差指标文字 */}
            {(['ppm', 'ug/m3', 'mg/m3'].includes(unit) && qualityStatus) && (
                <Text style={{
                    fontSize: 24,
                    fontWeight: '700',
                    color: gradientStart,
                    marginTop: 10
                }}>
                    {qualityStatus}
                </Text>
            )}
            <Box flexDirection="row" alignItems="flex-end" mt={['ppm', 'ug/m3', 'mg/m3'].includes(unit) ? '20px' : '50px'}>
                <Text style={{ fontSize: 60, fontWeight: '700', color: '#141923' }}>
                    {value}
                </Text>
                {/* 根据单位类型设置不同的字体大小 */}
                <Text style={{
                    fontSize: ['ppm', 'ug/m3', 'mg/m3'].includes(unit) ? 30 : 60,
                    fontWeight: '700',
                    color: '#141923',
                    marginBottom: ['ppm', 'ug/m3', 'mg/m3'].includes(unit) ? 10 : 0
                }}>
                    {unit}
                </Text>
            </Box>
            <Text style={style.state}>{label}</Text>
        </Center>
        </Center>
    );
    };
    // 根据 activeTab 返回不同数据和阈值
    const getChartDataAndThresholds = (tab: number) => {
    switch (tab) {
        case 0: // 温度
        return {
            data: [20, 22, 25, 27, 26, 28, 29],
            unit: '℃',
            thresholds: [
            { value: 25, label: '高温25℃', color: 'green' },
            { value: 18, label: '低温18℃', color: 'green' },
            ],
        }
        case 1: // 湿度
        return {
            data: [40, 45, 50, 55, 60, 62, 58],
            unit: '%',
            thresholds: [
            { value: 70, label: '潮湿70%', color: 'blue' },
            { value: 40, label: '干燥40%', color: 'orange' },
            ],
        }
        case 2: // CO2
        return {
            data: [400, 450, 500, 600, 800, 750, 700],
            unit: 'ppm',
            thresholds: [
            { value: 1000, label: '差1000ppm', color: 'red' },
            { value: 600, label: '良600ppm', color: 'orange' },
            ],
        }
        case 3: // PM2.5
        return {
            data: [10, 20, 30, 35, 40, 28, 25],
            unit: 'ug/m³',
            thresholds: [
            { value: 75, label: '良75', color: 'orange' },
            { value: 35, label: '优35', color: 'green' },
            ],
        }
        case 4: // TVOC
        return {
            data: [0.2, 0.3, 0.4, 0.5, 0.45, 0.35, 0.25],
            unit: 'mg/m³',
            thresholds: [
            { value: 0.6, label: '差0.6', color: 'red' },
            { value: 0.3, label: '良0.3', color: 'orange' },
            ],
        }
        case 5: // 甲醛
        return {
            data: [0.1, 0.15, 0.2, 0.3, 0.25, 0.2, 0.15],
            unit: 'mg/m³',
            thresholds: [
            { value: 0.3, label: '良0.3', color: 'orange' },
            { value: 0.1, label: '优0.1', color: 'green' },
            ],
        }
        default:
        return { data: [], unit: '', thresholds: [] }
    }
    }

    // 自定义横线
    // 阈值配置
    const thresholdsConfig: Record<number, { unit: string, thresholds: number[] }> = {
    0: { unit: "℃", thresholds: [37] },           // 温度，超过37警告
    1: { unit: "%", thresholds: [40, 70] },       // 湿度，低于40高于70不好
    2: { unit: "ppm", thresholds: [1000] },       // CO2，超过1000差
    3: { unit: "ug/m3", thresholds: [35, 75] },   // PM2.5
    4: { unit: "mg/m3", thresholds: [0.3, 0.6] }, // TVOC
    5: { unit: "mg/m3", thresholds: [0.08] },     // 甲醛
    };

// 获取当前 tab 的阈值（兼容新的数据结构）
const getThresholds = () => {
  // 使用getChartDataAndThresholds函数获取阈值，它返回的是{value, label, color}对象数组
  const { thresholds } = getChartDataAndThresholds(activeTab);
  return thresholds;
};

// 自定义装饰器（画虚线）
const renderThresholds = ({ height, width, data }: { height: number; width: number; data: { datasets: { data: number[] }[] } }) => {
  // 从data中获取图表数据
  const chartData = data?.datasets?.[0]?.data || [];
  // 获取阈值数组（对象格式）
  const thresholds = getThresholds();
  
  // 从阈值对象中提取所有value值
  const thresholdValues = thresholds.map(t => t.value);
  // 计算最大值（结合图表数据和阈值）
  const allValues = [...chartData, ...thresholdValues];
  const maxValue = Math.max(...allValues);
  const minValue = 0;

  return (
    <Svg>
      {thresholds.map((threshold, index) => {
        // 计算阈值线的Y坐标
        const y = height - ((threshold.value - minValue) / (maxValue - minValue)) * height;
        // 调整x1和x2，使阈值线从x轴0开始且不超出
        const x1 = 66;
        const x2 = width-10;
        return (
          <Line
            key={`threshold-${index}`}
            x1={x1}
            y1={y}
            x2={x2}
            y2={y}
            stroke={threshold.color || "rgba(255,0,0,0.6)"}
            strokeWidth="2"
            strokeDasharray="6,6"
          />
        );
      })}
    </Svg>
  );
};


    const getTimeType = () => {
        // 获取当前日期
        const now = new Date();
        
        // 格式化日期为YYYY-MM-DD格式
        const formatDate = (date: Date): string => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        
        // 根据selectedIndex返回不同的日期信息
        if (selectedIndex === 0) {
            // 日：显示当天日期
            return <Text style={style.timeTypetext}>{formatDate(now)}</Text>;
        } else if (selectedIndex === 1) {
            // 本周：显示本周日至本周六的日期
            const today = now.getDay(); // 0-6，0是周日
            const sunday = new Date(now);
            sunday.setDate(now.getDate() - today); // 本周日
            const saturday = new Date(sunday);
            saturday.setDate(sunday.getDate() + 6); // 本周六
            return <Text style={style.timeTypetext}>{formatDate(sunday)}至{formatDate(saturday)}</Text>;
        } else {
            // 上周：显示上周日至上周六的日期
            const today = now.getDay();
            const lastSunday = new Date(now);
            lastSunday.setDate(now.getDate() - today - 7); // 上周日
            const lastSaturday = new Date(lastSunday);
            lastSaturday.setDate(lastSunday.getDate() + 6); // 上周六
            return <Text style={style.timeTypetext}>{formatDate(lastSunday)}至{formatDate(lastSaturday)}</Text>;
        }
    }

    
    return (
        <SafeAreaView style={style.container}>
            <View style={style.Container}>
                <View style={style.TopBar}>
                    <Pressable
                        style={style.TopBarItem}
                        onPress={() => {
                            navigation.goBack();
                        }}>
                        <MaterialCommunityIcons
                            name={'chevron-left'}
                            color={'#000'}
                            size={24}
                        />
                    </Pressable>
                    <Center>
                        <Text style={style.TopBarText}>趋势曲线</Text>
                    </Center>
                    <View style={style.TopBarItem} />
                </View>
                 <HStack px={4} py={2}  justifyContent="center" w={'94%'} mb={4}>
                    {tabs.map((tab, index) => (
                    <React.Fragment key={index}>
                        {index > 0 && <View style={{width: 30}} />}
                        <Pressable onPress={() => getActive(index)}>
                            <Box pb={2} alignItems="center">
                                <Text  style={{fontSize:14,color:activeTab === index ? '#141923' : '#6B7583'}}>
                                    {tab}
                                </Text>
                                {activeTab === index && (
                                    <View style={{height: 2, backgroundColor: '#E51F1C', alignSelf: 'center', marginTop: 4}}>
                                        <Text style={{fontSize:14, color: 'transparent'}}>{tab}</Text>
                                    </View>
                                )}
                            </Box>
                        </Pressable>
                    </React.Fragment>
                    ))}
                </HStack>

                {/* 根据activeTab传递不同的参数 */}
                {activeTab === 0 && (
                    <CircleProgress value={27} max={50} unit="℃" label="温度" gradientStart="#EF4444" gradientEnd="#FCA5A5" />
                )}
                {activeTab === 1 && (
                    <CircleProgress 
                        value={(() => {
                            // 获取今天是星期几的英文缩写
                            const getTodayAbbr = () => {
                                const today = new Date().getDay();
                                const dayAbbrs = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                                return dayAbbrs[today];
                            };
                            
                            const todayAbbr = getTodayAbbr();
                            // 查找对应今天的数据
                            const todayData = ieqxDataFetchList?.humidity?.find(item => item.key === todayAbbr);
                            
                            return todayData?.value || 50; // 如果找不到今天的数据，使用默认值50
                        })()} 
                        max={100} 
                        unit="%" 
                        label="湿度" 
                        gradientStart="#64B4E1" 
                        gradientEnd="#D8EBF6" 
                    />
                )}
                {activeTab === 2 && (
                    <CircleProgress value={400} max={1000} unit="ppm" label="CO2" gradientStart="#8AD485" gradientEnd="#D8F6E1" />
                )}
                {activeTab === 3 && (
                    <CircleProgress value={27} max={40} unit="ug/m3" label="PM2.5" gradientStart="#FFC800" gradientEnd="#FCF6D8" />
                )}
                {activeTab === 4 && (
                    <CircleProgress value={50} max={100} unit="mg/m3" label="TVOC" gradientStart="#7E57C2" gradientEnd="#EDE7F6" />
                )}
                {activeTab === 5 && (
                    <CircleProgress value={0.3} max={1} unit="mg/m3" label="甲醛" gradientStart="#DB577B" gradientEnd="#FCE4EC" />
                )}
                 <VStack px={'5'} w={'100%'}>
              <Box style={style.parentShadowBox} borderRadius={'3xl'} pb={'4'}>
                <Center pt={'4'} pb={'3'}>
                   <SegmentedControl
                    activeTabColor="rgba(229, 31, 28, 1)"
                    activeTextColor="#fff"
                    textStyle={{color: '#000'}}
                    tabs={['日', '本周','上周']}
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
                  {getTimeType()}
                  {/* 图表标题、单位和图例 */}
                  <HStack width={screenWidth} justifyContent="space-between" alignItems="center" mb={2} px={2}>
                    <Text style={{fontSize: 14, color: '#141923', fontWeight: '500'}}>
                      {'单位:'}{activeTab === 0 ? '℃' : activeTab === 1 ? '%' : activeTab === 2 ? 'ppm' : 'mg/m³'}
                    </Text>
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                      <View style={{width: 10, height: 3, backgroundColor: 'rgba(255, 106, 105, 1)', marginRight: 6}} />
                      <Text style={{fontSize: 12, color: '#6B7583'}}>舒适温度</Text>
                    </View>
                  </HStack>
                  {/* 折线图 */}
                 {(() => {
                    const { data: defaultData, unit, thresholds } = getChartDataAndThresholds(activeTab)
                    
                    // 优先使用从API获取的数据
                    let chartData = defaultData;
                    let chartLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
                    
                    // 处理不同类型的数据
                    if (activeTab === 1 && ieqxDataFetchList?.humidity && Array.isArray(ieqxDataFetchList.humidity)) {
                        // 湿度数据
                        chartData = ieqxDataFetchList.humidity.map(item => item.value);
                        chartLabels = ieqxDataFetchList.humidity.map(item => item.key);
                    }
                    
                    return (
                        <View style={{width: '100%',marginRight:10}}>
                        <LineChart
                            data={{
                            labels: chartLabels,
                            datasets: [{ data: chartData }],
                            }}
                            width={screenWidth}
                            height={200}
                            chartConfig={chartConfig}
                            bezier
                            withHorizontalLabels={true}
                            withVerticalLabels={true}
                            fromZero
                            yAxisSuffix={unit}
                            yAxisInterval={1}
                            decorator={(props:any) => (
                                <>
                                {renderThresholds(props)}   
                            
                                </>
                            )}
                            
                        />
                        </View>
                    )
                    })()}
                
                </Center>
              
              </Box>
             
            </VStack>
              
            </View>
        </SafeAreaView>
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
    MenuText: {
        fontSize: 16,
        lineHeight: 24,
        fontWeight: '500',
        fontFamily: 'PingFang SC',
        color: '#141923',
        textAlign: 'left',
        flex: 1,
        marginLeft: 10,
        // marginTop: -5,
      },
    linkStyle: {
        color: '#6B7583',
        fontSize: 14,
        lineHeight: 24,
        fontFamily: 'PingFang SC',
        textAlign: 'left',
    },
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
    TopBar: {
        display: 'flex',
        flexDirection: 'row',
        alignContent: 'center',
        width: '100%',
        padding: 20,
        justifyContent: 'space-between',
    },
    TopBarItem: {
        flex: 1,
    },
    TopBarText: {
        fontSize: 18,
        color: '#000',
        fontWeight: 'bold',
    },
    travel: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#000',
    },
    BottomContainer: {
        backgroundColor: '#EDF0F3',
        height: '100%',
        width: '100%',
        borderRadius: 20,
    },
    switchStyle: {
        transform: [{scaleX: 0.8}, {scaleY: 0.8}],
        width: 60,
    },
    ModalSaveText: {
        fontSize: 12,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#fff',
    },
    ModalSubmitText:{
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#fff',
    },
    ModalTitle:{
        fontSize: 16,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#000',
    },
    ModalTitleSmall:{
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#000',
        alignContent:'center',
        textAlign:'center'
    },
    ModalTitleSmallButton:{
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#fff',
        alignContent:'center',
        textAlign:'center'
    },
    SelectTitle: {
        color: 'rgba(20, 25, 35, 1)',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 10,
        marginTop:10,
    },
    SelectTitleSmall:{
        color: '#6B7583',
        fontSize: 14,
        fontWeight: '600',
        marginTop:10,
    },
    ModalCancelText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
    },
    state: {
        
        fontSize: 24,
        letterSpacing: 6,
        lineHeight: 35,
        textTransform: "uppercase",
        fontWeight: "600",
        fontFamily: "PingFang SC",
        color: "#252a32",
        textAlign: "center",
        marginTop:40,
     
    },
    parentShadowBox: {
    backgroundColor: '#F8FAFC',  // 白色背景
    borderRadius: 24,            // 圆角（和图上一样偏圆润）

    // iOS 阴影
    shadowColor: '#000',
    shadowOpacity: 0.1,          // 阴影透明度
    shadowRadius: 20,            // 模糊半径大一点，柔和
    shadowOffset: {
      width: 0,
      height: 8,                 // 阴影往下偏
    },

    // Android 阴影
    elevation: 6,

    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',
  
  },
  timeTypetext: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "600",
    fontFamily: "NunitoSans12pt-SemiBold",
    color: "#141923",
    textAlign: "left",
    overflow: "hidden",
    marginTop:10,
    }
});

export default AirQualityDetail;
