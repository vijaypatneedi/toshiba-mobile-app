import {
  Actionsheet,
  Box,
  Button,
  Center,
  Divider,
  FlatList,
  Flex,
  HStack,
  Menu,
  Pressable,
  VStack,
} from 'native-base';
import React, {useEffect, useState} from 'react';
import {
  Dimensions,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text as AText,
  View,
  TouchableOpacity,
} from 'react-native';
import Text from '../../../utils/Text';
import {useDispatch, useSelector} from 'react-redux';
import LinearGradient from 'react-native-linear-gradient';
import Notification from '../../HomeScreen/icon/Notification.svg';
import HouseSelector from '../../components/HouseSelector';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {
  convertTemperature,
} from '../../../utils/util';


const getNoticeDot = noticeNum => {
  return noticeNum > 0 ? <Box style={style.NotificationDot} /> : null;
};
const getBottom = () => {
  return Platform.OS === 'ios' ? 120 : 70;
};
const getPadding = () => {
  return Platform.OS === 'ios' ? 180 : 118;
};



const SelectOneOOne: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {noticeNum} = useSelector(state => state.Upgrade);
  const {DiyRepeatNum} =useSelector(state => state.Scenes);
  const [MineTestingSum, setMineTestingSum] = useState({
    MessageCenter: 0,
  });
  const weekdays = [{label:'周日',value:7}, {label:'周一',value:1}, {label:'周二',value:2}, {label:'周三',value:3}, {label:'周四',value:4}, {label:'周五',value:5}, {label:'周六',value:6}];
  const [selectedDays, setSelectedDays] = useState<number[]>([]);


  const bottomY = getBottom();
  const bottomPadding = getPadding();
  const tabBarHeight = useBottomTabBarHeight();
  const [SubmitLoading, setSubmitLoading] = useState(false);
  useEffect(()=>{
    setSelectedDays(DiyRepeatNum === 0?[]:DiyRepeatNum);
  },[DiyRepeatNum])
  const loadClicks = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('MineTestingSum');
      if (storedTabSum) {
        setMineTestingSum(JSON.parse(storedTabSum)); // 解析并更新状态
      }
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
      await AsyncStorage.setItem(
        'MineTestingSum',
        JSON.stringify(MineTestingSum),
      ); // 保存到 AsyncStorage
    }
  };

  // 从 AsyncStorage 读取点击次数
  useEffect(() => {
    loadClicks();
  }, []);

  // 更新点击次数并存储到 AsyncStorage
  const handleTabPress = async tabKey => {
    try {
      const result = await AsyncStorage.getItem('MineTestingSum');
      const storedTabSum = JSON.parse(result);
      const updatedTabSum = {
        ...storedTabSum,
        [tabKey]: isNaN(storedTabSum[tabKey])
          ? 0 + 1
          : storedTabSum[tabKey] + 1,
      };

      await AsyncStorage.setItem(
        'MineTestingSum',
        JSON.stringify(updatedTabSum),
      ); // 保存到 AsyncStorage
    } catch (error) {
      await AsyncStorage.setItem(
        'MineTestingSum',
        JSON.stringify(MineTestingSum),
      ); // 保存到 AsyncStorage
      console.error('Failed to save tab clicks to AsyncStorage', error);
    }
  };



  const submitOk = async () => {
    console.log(selectedDays);
    dispatch({
      type:'Scenes/updateState',
      payload:{
        DiyRepeatNum:selectedDays?.length <= 0?0:selectedDays,
      }
    })
    navigation.goBack();
  };
  const deleteSences = async () => {
   navigation.goBack()
  };



  return (
    <LinearGradient
      colors={['rgba(194, 17, 19, .9)', 'rgba(229, 31, 28, .9)']} // 渐变颜色数组，可以根据需求调整
      start={{x: 0.5, y: 0}} // 渐变起点坐标，范围为 (0, 0) 到 (1, 1)
      end={{x: 0.5, y: 1}} // 渐变终点坐标，范围为 (0, 0) 到 (1, 1)
      style={style.Container} // 样式
    >
      <SafeAreaView style={style.container}>
        <View style={style.BgCircle} />
        <View style={style.BgCircleSmall} />
        <View style={style.TopBar}>
          <HouseSelector />
          <HStack space={'2'}>
            <Pressable
              onPress={() => {
                // dispatch({
                //   type: 'Upgrade/updateState',
                //   payload: {HomeVisible: 'ScensAdd'},
                // });
                navigation.navigate('MessageCenter');
                handleTabPress('MessageCenter');
              }}>
              <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                <Center>
                  {getNoticeDot(noticeNum)}
                  <Notification height={24} width={24} />
                </Center>
              </Box>
            </Pressable>
          </HStack>
        </View>
        <View
          style={{
            ...style.BottomContainer,
            top: bottomY,
            paddingBottom: bottomPadding,
          }}>
          <VStack space={2} alignItems="center">
            <HStack
              w="100%"
              alignItems="center"
              padding="16px"
              paddingBottom="0px">
              <Box flex={1}>
                <Pressable
                  onPress={() => {
                    navigation.goBack();
                  }}>
                  <MaterialCommunityIcons
                    name={'chevron-left'}
                    color={'#000'}
                    size={24}
                  />
                </Pressable>
              </Box>
              <Center zIndex={-1} flex={1}>
                <Text style={style.titleStyle}>{'重复'}</Text>
              </Center>
              <Box flex={1} />
            </HStack>
          </VStack>
          <VStack space={2} alignItems="left" ml={6} mt={4}>
                <Text style={style.titleStyleSmall}>不勾选将默认执行一次</Text>
          </VStack>
       
          <View style={style.card}>
           <FlatList
                data={weekdays}
                keyExtractor={(item) => item.value.toString()}
                scrollEnabled={false}
                renderItem={({ item }) => (
                <TouchableOpacity
                    style={style.optionRow}
                    onPress={() => {setSelectedDays(prev => prev.includes(item.value) ? prev.filter(v => v !== item.value) : [...prev, item.value])}}
                    activeOpacity={0.8}
                >
                    <Text style={style.label}>{item.label}</Text>
                    <View style={[style.radioOuter,selectedDays.includes(item.value) && { borderColor: '#E51F1C', borderWidth: 6 },]}/>
                   
                </TouchableOpacity>
                )}
            />
            </View>
              <Center w="100%" mt={2} mb={4}>
                { (
                    <HStack space={4} justifyContent="center">
                    <Button
                        style={{width: 176, height: 50}}
                        bg={'rgba(227, 232, 239, 1)'}
                        _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                        rounded={'full'}
                        ml={2}
                        onPress={() => deleteSences()}>
                        <Center>
                        <Text style={style.ModalCancelText}>取消</Text>
                        </Center>
                    </Button>
                    <Button
                        bg={'rgba(229, 31, 28, 1)'}
                        _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                        style={{width: 176, height: 50}}
                        rounded={'full'}
                        isLoading={SubmitLoading}
                        onPress={() => submitOk()}>
                        <Center>
                        <Text style={style.ModalSaveText}>保存</Text>
                        </Center>
                    </Button>
                    </HStack>
                )}
                </Center>
        </View>
    
      </SafeAreaView>
    </LinearGradient>
  );
};

const style = StyleSheet.create({
  titleSmallStyle: {
    marginTop: -5,
    fontSize: 8,
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: 'green',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  ModalTitle: {
    fontSize: 18,
    color: '#000',
    textAlign: 'center',
    marginTop: -5,
    fontWeight: 'bold',
  },
  homeNameStyle: {
    fontSize: 16,

    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
  wenduStyle: {
    fontSize: 20,

    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
  iconTrailing: {
    width: 28,
    height: 24,
  },
  text5Typo: {
    color: '#000000',
    textAlign: 'left',
    fontFamily: 'PingFang SC',
  },
  placeholder: {
    fontWeight: '500',
    lineHeight: 28,
    fontSize: 16,
    flex: 1,
  },
  wrapSpaceBlock: {
    paddingVertical: 0,
    paddingHorizontal: 8,
    flexDirection: 'row',
  },
  wrapText: {
    flex: 1,
  },
  input: {
    borderColor: '#d0d5db',
  },
  inputBorder: {
    // marginTop: 8,
    width: '90%',
    // left: 12,
    // right: 12,
    borderWidth: 1,
    borderRadius: 16,
    borderStyle: 'solid',
    padding: 8,
    flexDirection: 'row',
    alignSelf: 'stretch',
    backgroundColor: '#fff',
  },
  label1: {
    fontWeight: '600',
    fontFamily: 'Roobert TRIAL',
    color: 'rgba(194, 17, 19, 1)',
    zIndex: 0,
  },
  checkCircleChild: {
    height: '90%',
    width: '90%',
    top: '5%',
    right: '5%',
    bottom: '5%',
    left: '5%',
    backgroundColor: '#fbfbfb',
  },
  avatarImage: {
    width: 18,
    height: 18,
  },
  ModalSubmitText:{
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
  },
  iconcheckCircle: {
    height: '100%',
    top: '0%',
    right: '0%',
    bottom: '0%',
    left: '0%',
    maxWidth: '100%',
    overflow: 'hidden',
    maxHeight: '100%',
    position: 'absolute',
    width: '100%',
  },
  chipLayout: {
    minWidth: 64,
    paddingVertical: 4,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  labelFlexBox: {
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 16,
    flex: 1,
  },
  checkLayout: {
    borderRadius: 100,
    position: 'absolute',
  },
  checkCircle: {
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    zIndex: 1,
  },
  chipInteractive: {
    backgroundColor: '#FFE1DF',
    marginLeft: 4,
    marginTop: 4,
  },
  label2: {
    color: '#252a32',
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  chipInteractive1: {
    backgroundColor: '#edf0f3',
    marginLeft: 4,
    marginTop: 4,
  },
  titleSolidStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    // marginTop:-10,
  },
  timeStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: 'rgba(0, 100, 209, 1)',
    // marginTop:-10,
  },
  SelectStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
    // marginTop:-10,
  },

  SelectStyleAction: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
    // marginTop:-10,
  },
  timeNewStyle: {
    fontSize: 22,
    lineHeight: 28,
    marginTop: 4,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
  startStyle: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000000',
  },
  samllStyle: {
    fontSize: 8,
    fontFamily: 'PingFang SC',
    color: 'rgba(0, 100, 209, 1)',
  },
  nowStyle: {
    fontSize: 12,
    fontFamily: 'PingFang SC',
    color: 'rgba(0, 100, 209, 1)',
    position: 'absolute',
    right: -50,
  },
  switchStyle: {
    transform: [{scaleX: 0.8}, {scaleY: 0.8}],
    width: 60,
  },
  zoneLabel: {
    alignSelf: 'stretch',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  zoneLabelSmall: {
    alignSelf: 'stretch',
    fontSize: 14,
    // lineHeight: 24,
    // fontWeight: "600",
    fontFamily: 'PingFang SC',
    color: '#97A3B4',
    textAlign: 'left',
  },
  titleStyle: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    //   textAlign: 'left',
  },
  titleStyleSmall: {
    fontSize: 14,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
    //   textAlign: 'left',
  },
  container: {
    flex: 1,
  },
  Container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    // justifyContent: 'center',
    width: '100%',
    height: '100%',
  },
  BgCircle: {
    position: 'absolute',
    top: -1290,
    left: -2250,
    width: 3000,
    height: 1500,
    backgroundColor: 'transparent',
    borderRadius: 1000,
    borderWidth: 40,
    borderColor: 'rgba(215, 53, 54, 1)',
    borderStyle: 'solid',
  },
  BgCircleSmall: {
    position: 'absolute',
    top: -400,
    left: -800,
    width: 1000,
    height: 500,
    backgroundColor: 'transparent',
    borderRadius: 1000,
    borderWidth: 40,
    borderColor: 'rgba(215, 53, 54, 1)',
    borderStyle: 'solid',
  },
  TopBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 20,
    paddingBottom: 10,
    justifyContent: 'space-between',
  },
  NotificationDot: {
    position: 'absolute',
    height: 8,
    width: 8,
    backgroundColor: 'rgba(239, 68, 68, 1)',
    borderRadius: 360,
    right: -4,
    top: 0,
  },
  ModalCancelText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  ModalSaveText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
    textAlign: 'left',
  },

  BottomContainer: {
    backgroundColor: 'rgba(237, 240, 243, 1)',
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
    borderRadius: 20,
    position: 'absolute',
  },
  SheetTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: 'bold',
  },
  ModeSheetText: {
    fontSize: 16,
    color: 'rgba(37, 42, 50, 1)',
    lineHeight: 48,
  },
  ModeSheetSubText: {
    marginRight: 8,
    fontSize: 16,
    color: 'rgba(107, 117, 131, 1)',
    lineHeight: 48,
    marginTop: Platform.OS === 'android' ? -2 : 0,
  },
    card: {
    backgroundColor: '#F8FAFC',
    borderRadius: 25,
    paddingVertical: 10,
    paddingHorizontal: 12,
    margin: 16,
    marginTop:10,
    // shadowColor: '#000',
    // shadowOpacity: 0.05,
    // shadowOffset: { width: 0, height: 2 },
    // shadowRadius: 4,
    elevation: 3,
  },
   optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    // borderBottomColor: '#F2F2F2',
    // borderBottomWidth: 1,
  },
  label: {
    fontSize: 18,
    color: '#000',
    marginLeft:10,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D0D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight:10
  },
  radioInner: {
    width: 14,
    height: 14,
    borderRadius: 10,
    
    backgroundColor: '#f00',
  },
});

export default SelectOneOOne;
