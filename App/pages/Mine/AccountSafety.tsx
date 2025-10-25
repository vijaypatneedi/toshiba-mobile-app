import {Box, Center, Pressable, ScrollView, Toast,Link} from 'native-base';
import React, {useEffect, useState} from 'react';
import {StyleSheet,  View, SafeAreaView, Platform} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DefaultMenuItem from './components/DefaultMenuItem';
import {useNavigation} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {getUserAccount} from '../../services/Mine/Setting';
import ForgetModal from './components/ForgetModal';
import { appUserDelete } from '../../services/test/forgetQuery';
import { useDispatch } from 'react-redux';
import { outLoadClicks } from '../../utils/Mai';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AccountSafety: React.FC = () => {
  const navigation = useNavigation();
  const [phonenumber, setPhonenumber] = useState('');
  const [wxId, setWxId] = useState('');
  const tabBarHeight = useBottomTabBarHeight();
  const [bottomPadding, setBottomPadding] = useState(
    Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight,
  );
  const [ForgetOpen, setForgetOpen] = useState(false);
  const [loading,setLoading] = useState(false);
  useEffect(() => {
    setBottomPadding(Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight);
  }, [tabBarHeight]);
  const dispatch = useDispatch();


  useEffect(() => {
    const fetchUserAccount = async () => {
      try {
        const res = await getUserAccount();
        setPhonenumber(res.data.accountSecurity.phonenumber);
        setWxId(res.data.accountSecurity.wxId);
      } catch (e) {
        Toast.show({ title: '获取信息失败' });
      }
    };
  
    fetchUserAccount();
  }, []);

  const LoginOut = () => {
   
    dispatch({type: 'Mine/resetState'});
    dispatch({type: 'Control/resetState'});
    dispatch({type: 'Scenes/resetState'});
    dispatch({
      type: 'Login/updateState',
      payload: {
        isLogin: false,
      },
    });

    // 移除存储的token
    Promise.all([
      AsyncStorage.removeItem('token'),
      AsyncStorage.removeItem('TopToken'),
    ])
      .then(() => {
        // 清理redux状态
     

        // 重置导航到Login页面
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
  };
  const [MineTestingSum, setMineTestingSum] = useState({
    LoginOutSum: 0,
    LoginOutSuccessSum:0,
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
      console.error('Failed to save tab clicks to AsyncStorage', error);
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
    }
  };
  
  const submitFinilly = () => {
    // 先弹出提示框
    handleTabPress('LoginOutSum')
    setForgetOpen(true);
  };

  const appUserDeleteOut =async()=>{
    setLoading(true)
    await handleTabPress('LoginOutSuccessSum')
    await outLoadClicks();
    await appUserDelete().then(res=>{
      if(!res?.extensions?.success){
        if (!Toast.isActive('deviceList-toast')) {
          Toast.show({
            id: 'deviceList-toast',
            title: res?.extensions?.errors[0].message,
          });
        }   
      }
    })
    await setForgetOpen(false)
    await LoginOut();
    setLoading(false)
  }
  
  function isPhoneNumberValid(phonenumber) {
    return /^toshiba|^t/i.test(phonenumber);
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
            <Text style={style.TopBarText}>账号与安全</Text>
          </Center>
          <View style={style.TopBarItem} />
        </View>
        <View style={{...style.BottomContainer, paddingBottom: bottomPadding}}>
          <ScrollView px={6} py={2} height={'50%'}>
            <Box backgroundColor={'white'} borderRadius={20} py={3} mt={3}>
              <DefaultMenuItem
                title="手机号"
                hideRightIcon
                extraContent={phonenumber || ''}
                slice={11}
              />
              {/* <DefaultMenuItem
                title="微信"
                hideRightIcon
                extraContent={wxId || ''}
              /> */}
            </Box>
            <Box h={12} />
            <Center mt={4}>
              {
                !isPhoneNumberValid(phonenumber) &&
                <Link _text={style.linkStyle} onPress={() => submitFinilly()}>
                注销账号
              </Link>
              }
           
          </Center>
          </ScrollView>
        </View>
        <ForgetModal
          isOpen={ForgetOpen}
          onCancel={() => setForgetOpen(false)}
          onOk={() => appUserDeleteOut()}
          loading={loading}
        />
      </View>
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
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
  BottomContainer: {
    backgroundColor: '#EDF0F3',
    height: '100%',
    width: '100%',
    borderRadius: 20,
  },
});

export default AccountSafety;
