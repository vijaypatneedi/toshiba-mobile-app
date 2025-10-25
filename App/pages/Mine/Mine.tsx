import {
  Avatar,
  Box,
  Center,
  Flex,
  HStack,
  Heading,
  Pressable,
  ScrollView,
  Toast,
} from 'native-base';
import React, {useEffect, useState} from 'react';
import {
  ImageBackground,
  SafeAreaView,
  StyleSheet,

  View,
 
} from 'react-native';
import Text from '../../utils/Text';
import DefaultMenuItem from './components/DefaultMenuItem';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import {getDownloadUrl} from '../../services/test/appQuery';
import {useDispatch, useSelector} from 'react-redux';
import HouseSelector from '../components/HouseSelector';
import Notification from '../HomeScreen/icon/Notification.svg';
import SettingButton from '../../static/svg/SettingButton.svg';

import {appWebsocketHouseCode} from '../../services/test/appScenes';
import AppBackground from '../../static/image/AppBackground.png';
import Man from '../../static/image/man.png';
import Woman from '../../static/image/woman.png';
import Donot from '../../static/image/donot.png';
import AsyncStorage from '@react-native-async-storage/async-storage';
const Mine: React.FC = () => {
  const {userInfo, currentHouseId} = useSelector(state => state.Mine);
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const {noticeNum, otaGatewayNum, otavrfNum} = useSelector(
    state => state.Upgrade,
  );

  const refreshHouseInfo = () => {
    dispatch({type: 'Mine/getAppUserInfo', payload: {}});
  };


  const [avatarUrl, setAvatarUrl] = useState('');

  useEffect(() => {
    refreshHouseInfo();
  }, [currentHouseId]);

  useEffect(() => {
    const fetchAvatarUrl = async () => {
      if (userInfo?.avatar !== 'null' && userInfo?.avatar !== undefined) {
        try {     
          const url = await getDownloadUrl(userInfo.avatar);
          setAvatarUrl(url.data.getDownloadUrl.url);
        } catch (error) {
          console.error('Error fetching avatar URL:', error);
        }
      }else{
        setAvatarUrl(userInfo?.sex === '0'?'Man':userInfo?.sex === '1'?'Woman':'Donot')
      }
    };
    fetchAvatarUrl();
  }, [userInfo]);

  const getAvator = ()=>{
    return avatarUrl === 'Man'?Man:avatarUrl === 'Woman'?Woman:avatarUrl === 'Donot'?Donot:{uri: avatarUrl}
  }


  const [MineTestingSum, setMineTestingSum] = useState({
    AllTimerList: 0,
    MessageCenter:0,
  });

  const loadClicks = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('MineTestingSum');
      if (storedTabSum) {
        setMineTestingSum(JSON.parse(storedTabSum)); // 解析并更新状态
      }
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
    }
  };

  // 从 AsyncStorage 读取点击次数
  useEffect(() => {
  

    loadClicks();
  }, []);

  // 更新点击次数并存储到 AsyncStorage
  const handleTabPress = async (tabKey) => {


    
    try {
      const result = await AsyncStorage.getItem('MineTestingSum');
      const storedTabSum = JSON.parse(result);
      const updatedTabSum = {
        ...storedTabSum,
        [tabKey]: isNaN(storedTabSum[tabKey]) ? 0 + 1 : storedTabSum[tabKey] + 1,
      };
     
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(updatedTabSum)); // 保存到 AsyncStorage
    } catch (error) {
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
      console.error('Failed to save tab clicks to AsyncStorage', error);
    }
  };

  return (
    <View
      style={style.Container} // 样式
    >
      <ImageBackground
        source={AppBackground}
        resizeMode="stretch"
        style={{
          flex: 1,
          width: '100%',
          height: '100%',
        }}>
        <SafeAreaView style={style.container}>
          <View style={style.TopBar}>
            <HouseSelector />
            <HStack space={'2'}>
            {/* <Pressable
              onPress={() => {
                navigation.navigate("ServiceMessageMine")
               
              }}>
              <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                <Center >
                  <MaterialCommunityIcons
                    name={'headset'}
                    color={'#fff'}
                    size={24}
                  />
                </Center>
              </Box>
            </Pressable> */}
              <Pressable
                onPress={() => {
                  dispatch({
                    type: 'Upgrade/updateState',
                    payload: {HomeVisible: 'My'},
                  });
                  navigation.navigate('MessageCenter');
                  handleTabPress("MessageCenter")
                }}>
                <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                  <Center>
                    {/* 有未读消息加红点提示 */}
                    {noticeNum > 0 ? (
                      <Box style={style.NotificationDot} />
                    ) : null}
                    <Notification height={24} width={24} />
                  </Center>
                </Box>
              </Pressable>
              <Pressable
                onPress={() => {
                  navigation.navigate('UserSetting');
                }}>
                <Box rounded={'full'} bg={'rgba(0, 0, 38, 0.08)'} p={2}>
                  <Center>
                    {otaGatewayNum > 0 || otavrfNum > 0 ? (
                      <Box style={style.NotificationDot} />
                    ) : null}
                    <SettingButton height={24} width={24} />
                  </Center>
                </Box>
              </Pressable>
            </HStack>
          </View>
          <View style={style.Content}>
            <Flex direction="column">
              <Center h={20}>
                <Pressable
                  onPress={() => {
                    navigation.navigate('Message', {value: {flag: false}});
                  }}>
                  {avatarUrl ? (
                    <Avatar key={userInfo} size="lg" source={getAvator()}>
                      {userInfo?.nickName ||
                        userInfo?.phonenumber?.slice(0, 3) ||
                        ''}
                      <Avatar.Badge
                        justifyContent={'center'}
                        bg={'gray.500'}
                        borderColor={'gray.500'}>
                        <Center>
                          <MaterialCommunityIcons
                            name={'pencil'}
                            color={'#fff'}
                            size={12}
                          />
                        </Center>
                      </Avatar.Badge>
                    </Avatar>
                  ) : null}
                </Pressable>
              </Center>
              <Center mt={2}>
                <Text style={style.UserName}>
                  {userInfo?.nickName || userInfo?.phonenumber || ''}
                </Text>
              </Center>
            </Flex>
          </View>
          <View style={{...style.BottomContainer, flex:1}}>
          <ScrollView px={6} py={4} mb={10} height={'10%'} style={{flex: 1}} >
              <Box backgroundColor={'white'} borderRadius={20} py={1}>
                <Heading
                  style={{fontSize: 18}}
                  textAlign={'left'}
                  px={4}
                  py={1}>
                  {'住宅管理'}
                </Heading>
                <DefaultMenuItem
                  icon="home-outline"
                  title="我的住宅"
                  onPress={() => {
                    navigation.navigate('HouseManagement');
                  }}
                />
              </Box>
              <Box backgroundColor={'white'} borderRadius={20} py={2} mt={4}>
                <Heading
                  style={{fontSize: 18}}
                  textAlign={'left'}
                  px={4}
                  py={1}>
                  {'设备管理'}
                </Heading>
                <DefaultMenuItem
                  icon="cube-outline"
                  title="全部设备"
                  onPress={() => {
                    if(currentHouseId){
                    appWebsocketHouseCode(currentHouseId).then(res => {
                     
                      if (res?.extensions?.success) {
                        dispatch({
                          type: 'Distribution/updateState',
                          payload: {
                            DeviceListCode: res?.data?.appWebsocketHouseCode,
                          },
                        });
                        navigation.navigate('DeviceList');
                      }else{
                        dispatch({
                          type: 'Distribution/updateState',
                          payload: {
                            DeviceListCode: '',
                          },
                        });
                      }
                    });
                  }else{
                  
                    if (!Toast.isActive('all-device-toast')) {
                      Toast.show({
                        id: 'all-device-toast',
                        title: '当前没有设备',
                      });
                    }
                  }
                 
                  }}
                />
                <DefaultMenuItem
                  icon="recycle-variant"
                  title="调试入口"
                  // onPress={() => {
                  //   dispatch({type: 'Mine/getAppUserInfo', payload: {}});
                  // }}
                  onPress={() => {
                    dispatch({
                      type: 'Distribution/updateState',
                      payload: {
                        personFlag: false,
                      },
                    });
                    navigation.navigate('Confirm');
                  }}
                />
              </Box>
              <Box backgroundColor={'white'} borderRadius={20} py={2} mt={4}>
                <Heading
                  style={{fontSize: 18}}
                  textAlign={'left'}
                  px={4}
                  py={1}>
                  {'定时器'}
                </Heading>
                <DefaultMenuItem
                  icon="cube-outline"
                  title="全部定时器"
                  onPress={() => {
                    handleTabPress("AllTimerList")
                    navigation.navigate('TimerAll');
                  }}
                />
              </Box>
              <Box backgroundColor={'white'} borderRadius={20} py={2} mt={4}>
                <Heading
                  style={{fontSize: 18}}
                  textAlign={'left'}
                  px={4}
                  py={1}>
                  {'联系我们'}
                </Heading>
                <DefaultMenuItem
                  icon="cube-outline"
                  title="联系TOSHIBA"
                  onPress={() => {
                    navigation.navigate('CarrierPage');
                  }}
                />
              </Box>
              <Box h={10} />
            </ScrollView>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
  },
  Container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    // justifyContent: 'center',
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
    color: '#fff',
    fontWeight: 'bold',
  },
  Content: {
    minHeight: 150,
    // backgroundColor: '#fff',
  },
  UserName: {
    color: '#fff',
    fontSize: 24,
  },
  BottomContainer: {
    backgroundColor: '#EDF0F3',
    height: '100%',
    borderRadius: 20,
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
});

export default Mine;
