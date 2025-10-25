import {Box, Center, Flex, Heading, Pressable, ScrollView} from 'native-base';
import React, {useEffect, useState} from 'react';
import {StyleSheet,  View, SafeAreaView, Platform} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DefaultMenuItem from './components/DefaultMenuItem';
import {useNavigation} from '@react-navigation/native';
import Animated, {useSharedValue, withTiming} from 'react-native-reanimated';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useDispatch, useSelector} from 'react-redux';
import NoticeModal from './components/NoticeModal';
import {BlurView} from '@react-native-community/blur';
import { appLogout } from '../../services/test/appQuery';
import DeviceInfo from 'react-native-device-info';
import { outLoadClicks } from '../../utils/Mai';


const UserSetting: React.FC = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const hardwareHeight = useSharedValue(190);
  const aboutHeight = useSharedValue(325);
  const openHeight = useSharedValue(190);
  const [hardwareOpen, setHardwareOpen] = useState(true);
  const [aboutOpen, setAboutOpen] = useState(true);
  const [modeOpen, setModeOpen] = useState(false);

  const [Open, setOpen] = useState(true);
 

  const tabBarHeight = useBottomTabBarHeight();
  const [bottomPadding, setBottomPadding] = useState(
    Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight,
  );
  useEffect(() => {
    setBottomPadding(Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight);
  }, [tabBarHeight]);

  const toggleHardwareOpen = () => {
    hardwareHeight.value = withTiming(hardwareOpen ? 70 : 190, {duration: 200});
    setHardwareOpen(!hardwareOpen);
  };

  const toggleAboutOpen = () => {
    aboutHeight.value = withTiming(aboutOpen ? 85 : 325, {duration: 200});
    setAboutOpen(!aboutOpen);
  };

  const toggleOpen = ()=>{
    openHeight.value = withTiming(aboutOpen ? 70 : 190, {duration: 200});
    setOpen(!Open)
  }

  const {otaGatewayNum, otavrfNum} = useSelector(state => state.Upgrade);

  const LoginOut = async() => {
    try{
      await dispatch({
        type: 'Login/updateState',
        payload: {
          isLogin: false,
        },
      });
      await outLoadClicks();
      await appLogout( DeviceInfo.getVersion(),Platform.OS,Platform.Version);

    
      await dispatch({type: 'Control/resetState'});
      await dispatch({type: 'Scenes/resetState'});
      await dispatch({type: 'Mine/resetState'});
      await dispatch({type: 'Upgrade/resetState'});
   
        // 移除存储的token
        await  Promise.all([
          AsyncStorage.removeItem('token'),
          AsyncStorage.removeItem('TopToken'),
          AsyncStorage.removeItem('homeScreenList'),
        ])
          .then(() => {
            // 清理redux状态
         
    
            // 重置导航到Login页面
            setModeOpen(false);
            navigation.navigate('HomeMenu');
            navigation.navigate('Login');
          })
          .catch(error => {
            console.error('Error clearing storage:', error);
            // 即使出错也导航到Login页面
            navigation.reset({
              index: 0,
              routes: [{name: 'Login'}],
            });
          });
    }catch(error){
      setModeOpen(false);
      navigation.navigate('HomeMenu');
      navigation.navigate('Login');
    }
    
    
  
   
  
  };


  const [MineTestingSum, setMineTestingSum] = useState({
    YinSiSum: 0,
    TermsOfServiceSum: 0,
    SystemPermissionSum: 0,
    ThirdPartySum: 0,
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
      console.log(updatedTabSum);
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(updatedTabSum)); // 保存到 AsyncStorage
    } catch (error) {
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
      console.error('Failed to save tab clicks to AsyncStorage', error);
    }
  };


 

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
          <Center style={style.TopBarItem}>
            <Text style={style.TopBarText}>设置</Text>
          </Center>
          <View style={style.TopBarItem} />
        </View>
        <View style={{...style.BottomContainer, paddingBottom: bottomPadding}}>
          <ScrollView px={6} py={2} height={'50%'}>
            <Box backgroundColor={'white'} borderRadius={20} py={3} mt={3}>
              <Pressable onPress={toggleOpen}>
                  <Flex
                    px={4}
                    // pb={2}
                    direction="row"
                    justifyContent={'space-between'}
                    alignItems={'center'}>
                    <Heading style={{fontSize: 18}} textAlign={'left'}>
                      {'基础设置'}
                    </Heading>
                    <MaterialCommunityIcons
                      name={!Open ? 'chevron-down' : 'chevron-up'}
                      color={'#000'}
                      size={24}
                    />
                  </Flex>
              </Pressable>
              {
                Open && <>
                 <DefaultMenuItem
                title="账号与安全"
                onPress={() => {
                  navigation.navigate('AccountSafety');
                }}
              />
              <DefaultMenuItem
                title="偏好设置"
                onPress={() => {
                  navigation.navigate('Preferences');
                }}
              />
           
              <DefaultMenuItem
                // icon="file-find-outline"
                title="退出登录"
                onPress={() => {
                  dispatch({
                    type:'Login/updateState',
                    payload:{
                      loginLoading:false,
                    }
                  })
                  setModeOpen(true);
                }}
              />
                </>
              }
             
           
            </Box>
            <Animated.View
              style={{
                ...style.CollapseView,
                height: hardwareHeight,
              }}>
              <Box backgroundColor={'white'} borderRadius={20} py={3} mt={4}>
                <Pressable onPress={toggleHardwareOpen}>
                  <Flex
                    px={4}
                    // pb={2}
                    direction="row"
                    justifyContent={'space-between'}
                    alignItems={'center'}>
                    <Heading style={{fontSize: 18}} textAlign={'left'}>
                      {'硬件信息'}
                    </Heading>
                    <MaterialCommunityIcons
                      name={!hardwareOpen ? 'chevron-down' : 'chevron-up'}
                      color={'#000'}
                      size={24}
                    />
                  </Flex>
                  {hardwareOpen && (
                    <>
                      <DefaultMenuItem
                        title="固件版本信息"
                        redIcon={otavrfNum > 0}
                        onPress={() => {
                          navigation.navigate('FirmwareVersion');
                        }}
                      />
                      <DefaultMenuItem
                        title="网关信息"
                        redIcon={otaGatewayNum > 0}
                        onPress={() => {
                          navigation.navigate('GateWayPage');
                        }}
                      />
                      <DefaultMenuItem
                        title="多联机设备信息"
                        onPress={() => {
                          navigation.navigate('VRFInfo');
                        }}
                      />
                    </>
                  )}
                </Pressable>
              </Box>
            </Animated.View>
            <Animated.View
              style={{
                ...style.CollapseView,
                height: aboutHeight,
              }}>
              <Box backgroundColor={'white'} borderRadius={20} py={3} mt={4}>
                <Pressable onPress={toggleAboutOpen}>
                  <Flex
                    px={4}
                    // pb={2}
                    direction="row"
                    justifyContent={'space-between'}
                    alignItems={'center'}>
                    <Heading style={{fontSize: 18}} textAlign={'left'}>
                      {'关于TOSHIBA'}
                    </Heading>
                    <MaterialCommunityIcons
                      name={!aboutOpen ? 'chevron-down' : 'chevron-up'}
                      color={'#000'}
                      size={24}
                    />
                  </Flex>
                  {aboutOpen && (
                    <>
                      <DefaultMenuItem
                        title="APP版本"
                        onPress={() => {
                          navigation.navigate('AppVersion');
                        }}
                      />
                      <DefaultMenuItem
                        title="隐私协议"
                        onPress={() => {
                          handleTabPress('YinSiSum')
                          navigation.navigate('YinSi');
                        }}
                      />
                      <DefaultMenuItem title="服务条款" onPress={() => {handleTabPress('TermsOfServiceSum');navigation.navigate('TermsOfService')}} />
                      <DefaultMenuItem
                        title="系统权限管理"
                        onPress={() => {handleTabPress('SystemPermissionSum');navigation.navigate('SystemPermission')}}
                      />
                      <DefaultMenuItem
                        title="第三方信息共享"
                        onPress={() => {handleTabPress('ThirdPartySum');navigation.navigate('ThirdParty')}}
                      />
                      <DefaultMenuItem
                        title="个人信息收集"
                        onPress={() => {navigation.navigate('PersonalInfor')}}
                      />
                    </>
                  )}
                </Pressable>
              </Box>
            </Animated.View>
            <Box h={12} />
          </ScrollView>
        </View>
      </View>
      {(modeOpen) && (
        <BlurView
          style={style.absolute}
          blurType="light"
          blurAmount={5}
          reducedTransparencyFallbackColor="white"
        />
      )}
      <NoticeModal
        isOpen={modeOpen}
        onCancel={() => setModeOpen(false)}
        onOk={() => LoginOut()}
      />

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
  CollapseView: {overflow: 'hidden', borderRadius: 20},
  BottomContainer: {
    backgroundColor: '#EDF0F3',
    height: '100%',
    width: '100%',
    borderRadius: 20,
  },
});

export default UserSetting;
