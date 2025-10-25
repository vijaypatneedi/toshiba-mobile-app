/**
 * 登陆界面
 * buxiancai
 *
 * @format
 */
import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ImageBackground,
  Platform,
  PermissionsAndroid,
  Alert,
  BackHandler
} from 'react-native';
import {
  Box,
  Pressable,
  Icon,
  Center,
  VStack,
  FormControl,
  Input,
  Link,
  Button,
  Flex,
  Divider,
  HStack,
  Checkbox,
} from 'native-base';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import RNExitApp from 'react-native-exit-app';
import {
  appPwdLogin,
  appSmsLogin,

  appLoginPictureCode,
  appCheckPhone,
} from '../../services/test/appQuery';
import Carrier from '../../static/svg/LogoCarrier.svg';
import DeviceInfo from 'react-native-device-info';
import UserAccord from './UseAccord';
import CapCode from './CapCode';
import NoticeModal from './NoticeModal';
import NoticeModalFirst from './NoticeModalFirst';
import ErrorModal from './ErrorModal';
import IconCheckBox from '../../static/svg/IconCheckBox.svg';
import {useDispatch,useSelector} from 'react-redux';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import CryptoJS from 'react-native-crypto-js';
import {
  PERMISSIONS,
  RESULTS,
  request,
  requestMultiple,
  checkMultiple,
  check,
  openSettings,
} from 'react-native-permissions';

export type loginProps = {
  onLogin: () => Promise<void>;
  jumpToRegister: () => Promise<void>;
  jumpToForget: (value: any) => Promise<void>;
};

const Login: React.FC = props => {
  const visionType = Platform.OS === 'android';
  const [username, setUsername] = useState();
  const [password, setPassword] = useState();
  const [isChecked, setIsChecked] = useState(false);
  const [isRememberPd, setIsRememberPd] = useState(true);
  const [isButtonEnabled, setIsButtonEnabled] = useState(true);
  const [openAccord, setOpenAccord] = useState(false);
  const [show, setShow] = useState(true);
  const loginType = true;
  const [capCode, setCapCode] = useState();
  const [time, setTime] = useState(60);
  const [timeVisible, setTimeVisible] = useState(false);
  const [moreVisible, setMoreVisible] = useState(false);
  const [userNameVisible, setUserNameVisible] = useState(false);
  const [userNameInitVisible, setUserNameInitVisible] = useState(false);
  const [userNameError, setUserNameError] = useState('');
  const [noticeModalVisible, setNoticeModalVisible] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [errorCount, setErrorCount] = useState(0);
  const [imageMess, setImageMess] = useState('');
  const [imageSmallMess, setImageSmallMess] = useState('');
  const [pictureCode, setPictureCode] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [registerID,setRegisterId] = useState('');
  const [userAccordType,setUserAccordType] = useState(1);
  const [firstAccord,setFirstAccord] = useState(false);
  const {registerLogin} = useSelector(state=>state.Login);

  const navigation = useNavigation();
  const onLogin = () => {
    // navigation.navigate('App');
    navigation.reset({
      index: 0,
      routes: [{name: 'App'}],
    });
  };

  const jumpToRegister = () => {
    navigation.navigate('Register');
    dispatch({
      type:'Login/updateState',
      payload:{
        registerLogin:true,
      }
    })
  };
  useEffect(()=>{
    if(!registerLogin){
      changeUserName(username)
    }
  },[registerLogin])

  const jumpToForget = (value: { username: undefined; flag: boolean; }) => {
    navigation.navigate('ForgetPd', {value});
  };

  const dispatch = useDispatch();
  const requestPermissionsOnFirstLaunch = async () => {
    try {
      if (Platform.OS === 'android') {
       
        const hasPermission = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA);
        if(!hasPermission){
          Alert.alert('相机权限申请使用说明','为了提供更方便的扫描网关二维码和住宅分享码的服务。我们需要获取您的手机相机权限，授权后您可以通过手机系统设置对授权进行管理。不授权不影响使用App。',  [
            { text: '拒绝', style: 'cancel' },
            { text: '请求权限', onPress: async()=>{
                // 请求相机权限
                const cameraPermission = await PermissionsAndroid.request(
                  PermissionsAndroid.PERMISSIONS.CAMERA,
                  {
                    title: '相机权限申请',
                    message: '需要相机权限来扫码和拍照',
                    buttonNeutral: '以后',
                    buttonNegative: '不同意',
                    buttonPositive: '同意',
                  },
                );

                // 检查权限是否被授予
                const allPermissionsGranted =
                  cameraPermission === PermissionsAndroid.RESULTS.GRANTED

                if (!allPermissionsGranted) {
                  // 处理权限被拒绝的情况
                  console.log('某些权限被拒绝了');
                  
                }
            } }
          ])
         
        }
       
        const hasPermissionPosition = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
        if(!hasPermissionPosition){
          Alert.alert('定位权限申请使用说明','用于蓝牙设备发现、WiFi网络检测以及安全配网，不收集地理位置。',  [
            { text: '拒绝', style: 'cancel' },
            { text: '请求权限', onPress: async()=>{
                // 请求相机权限
                const positionPermission = await PermissionsAndroid.request(
                  PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                  {
                    title: '是否允许"TOSHIBA"访问位置信息？',
                    message: '',
                    buttonNeutral: '仅使用期间允许',
                    buttonNegative: '禁止',
                    buttonPositive: '始终允许',
                  },
                );
                // 检查权限是否被授予
                const allPermissionsGranted =
                positionPermission === PermissionsAndroid.RESULTS.ACCESS_FINE_LOCATION
                if (!allPermissionsGranted) {
                  // 处理权限被拒绝的情况
                  console.log('某些权限被拒绝了');
                  
                }
            } }
          ])
         
        }


      } else if (Platform.OS === 'ios') {
        // 在 iOS 上权限默认由用户在安装时授予
        // console.log('在 iOS 上无需请求权限');
        const hasBluetoothPermission = await check(PERMISSIONS.IOS.BLUETOOTH);
        const hasLocationPermission = await check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
        
        console.log('iOS权限检查结果:', {
          bluetooth: hasBluetoothPermission,
          location: hasLocationPermission
        });

        // 如果权限都已授予，则不显示弹窗
        if (hasBluetoothPermission === RESULTS.GRANTED && hasLocationPermission === RESULTS.GRANTED) {
          console.log('iOS权限都已授予');
          return;
        }

        // 如果缺少权限，弹出选择弹窗
        Alert.alert(
          '权限申请使用说明',
          '用于蓝牙设备发现、WiFi网络检测以及安全配网，不收集地理位置。',
          [
            { 
              text: '拒绝', 
              style: 'cancel',
              onPress: () => {
                console.log('用户拒绝了iOS权限申请');
              }
            },
            { 
              text: '请求权限', 
              onPress: async () => {
                await requestIOSPermissionsManual();
              }
            }
          ]
        );
       

      }
    } catch (err) {
      console.warn(err);
    }
  };

  // 手动请求iOS权限（用户选择后）
  const requestIOSPermissionsManual = async () => {
    if (Platform.OS !== 'ios') return;

    try {
      // 需要检查的权限
      const bluetoothPermission = PERMISSIONS.IOS.BLUETOOTH;
      const locationPermission = PERMISSIONS.IOS.LOCATION_WHEN_IN_USE;

      // 先检查当前权限状态
      const statuses = await checkMultiple([
        bluetoothPermission,
        locationPermission,
      ]);

      console.log('当前iOS权限状态:', statuses);

      // 找出需要请求的权限
      const permissionsToRequest = [];
      
      if (statuses[bluetoothPermission] !== RESULTS.GRANTED) {
        permissionsToRequest.push(bluetoothPermission);
      }
      
      if (statuses[locationPermission] !== RESULTS.GRANTED) {
        permissionsToRequest.push(locationPermission);
      }

      if (permissionsToRequest.length === 0) {
        console.log('所有iOS权限已授予');
        return;
      }

      // 请求权限
      const results = await requestMultiple(permissionsToRequest);

      console.log('iOS权限请求结果:', results);

      // 检查权限授予情况
      const grantedPermissions: string[] = [];
      const deniedPermissions: string[] = [];

      Object.entries(results).forEach(([permission, result]) => {
        if (result === RESULTS.GRANTED) {
          grantedPermissions.push(permission);
        } else {
          deniedPermissions.push(permission);
        }
      });

      if (grantedPermissions.length > 0) {
        console.log('已授予的权限:', grantedPermissions);
      }

      if (deniedPermissions.length > 0) {
        console.log('被拒绝的权限:', deniedPermissions);
        
        // 检查是否有权限被永久拒绝
        const blockedPermissions = Object.entries(results).filter(
          ([_, result]) => result === RESULTS.BLOCKED
        );

        if (blockedPermissions.length > 0) {
          // 有权限被永久拒绝，引导用户去设置
          Alert.alert(
            '权限未完全开启',
            '部分权限被拒绝，请前往设置手动开启以获得最佳使用体验。',
            [
              { text: '稍后再说', style: 'cancel' },
              {
                text: '去设置',
                onPress: () => openSettings(),
              },
            ]
          );
        }
      }

      // 所有权限都授予了
      if (deniedPermissions.length === 0) {
        console.log('所有iOS权限授权成功');
      }

    } catch (error) {
      console.error('iOS权限请求失败:', error);
      Alert.alert('错误', '权限请求失败，请稍后重试');
    }
  };

 // 禁用返回功能
 useFocusEffect(
  React.useCallback(() => {
    // 禁用Android硬件返回键
    const onBackPress = () => {
      // 阻止默认返回行为
      return true;
    };

    // 添加返回键监听
    if (Platform.OS === 'android') {
      const backHandler = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );
      return () => backHandler.remove();
    }

    // 对于iOS，通过navigation options禁用手势返回
    navigation.setOptions({
      gestureEnabled: false,
      headerLeft: () => null,
      headerBackVisible: false,
    });

    return () => {
      // 清理函数：在页面失去焦点时恢复默认行为（如果需要）
      navigation.setOptions({
        gestureEnabled: true,
      });
    };
  }, [navigation]),
);
  useEffect(() => {
    setIsButtonEnabled(
      !(
        username !== undefined &&
        username !== '' &&
        password !== undefined &&
        password !== '' && !userNameInitVisible
      ),
    );
  }, [username, password,userNameInitVisible]);
  useEffect(() => {
    setUsername('');
    setPassword('');
    getRegistrationID();
    const temp =  getAccord();
    if(temp === 'true'){
      requestPermissionsOnFirstLaunch();
    } 
  }, []);
  const getAccord = async () => {
    try {
      const value = await AsyncStorage.getItem('firstAccordFlag');
      if(value === 'true'){
        setFirstAccord(false);
      }else{
        setFirstAccord(true);
      }
      return value;
    } catch (error) {
      // Error retrieving data
    }
  };
  useEffect(()=>{
    if(!openAccord && !getAccord()){
      setFirstAccord(true);
    }
  },[openAccord])
  const getRegistrationID = async () => {
    try {
      const value = await AsyncStorage.getItem('registerID');
      setRegisterId(value);
    } catch (error) {
      // Error retrieving data
    }
  };

  useEffect(() => {
    let timer: string | number | NodeJS.Timeout | undefined;
    if (timeVisible) {
      timer = setInterval(() => {
        setTime(prevTime => {
          if (prevTime === 0) {
            setTimeVisible(false);
            clearInterval(timer);
            return 0;
          } else {
            return prevTime - 1;
          }
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [timeVisible]);

  const baocunData = async () => {
    try {
      // AsyncStorage.clear()
      const value = await AsyncStorage.getItem('iphonePassword');

      if (value !== null) {
        let flag = false;
        let result = JSON.parse(value);
        result.map((item: { username: undefined; password: any; }) => {
          if (item.username === username) {
            item.password = encrypt(password);
            flag = true;
          }
        });

        if (!flag) {
          result.push({username: username, password: encrypt(password)});
        }
        AsyncStorage.setItem('iphonePassword', JSON.stringify(result));
      } else {
        AsyncStorage.setItem(
          'iphonePassword',
          JSON.stringify([{username: username, password: encrypt(password)}]),
        );
      }
    } catch (error) {
      // Error retrieving data
    }
  };
  const deleteData = async ()=>{
    try {
        // AsyncStorage.clear()
        const value = await AsyncStorage.getItem('iphonePassword');

        // 如果数据为空，不做任何操作
        if (value === null) {
          return;
        }

        // 如果数据不为空，解析数据
        let result = JSON.parse(value);
        
        // 查找匹配的 username 并删除
        result = result.filter((item: { username: undefined; }) => item.username !== username);

        // 将删除后的结果重新保存到本地存储
        AsyncStorage.setItem('iphonePassword', JSON.stringify(result));
    } catch (error) {
      // Error retrieving data
    }
  }

  const encrypt=(data: string)=> {
    return CryptoJS.AES.encrypt(data, 'Vca:n!/=1laFSim/').toString();
 }
 const jieCrypt = (data:string) =>{
  return CryptoJS.AES.decrypt(data,'Vca:n!/=1laFSim/').toString(CryptoJS.enc.Utf8);
}

  const handlePasswordLogin = () => {
    appPwdLogin({
      phonenumber: username,
      smsCode: encrypt(password),
      appVersion: DeviceInfo.getVersion(),
      os: Platform.OS,
      osVersion: Platform.Version,
      code: pictureCode || '',
      registerID:registerID,
    })
      .then(json => {
        if (json.extensions.success) {
          AsyncStorage.setItem('token', json.data.appPwdLogin.token).then(
            async() => {
              await dispatch({type: 'Mine/getAppUserInfo'});
              await onLogin();
              await  setSubmitLoading(false);
            },
          );
          if (isRememberPd) {
            baocunData();
          }else{
            deleteData();
          }

        } else {
          setErrorMessage(json.extensions.errors[0].message);
          setErrorVisible(true);
          setSubmitLoading(false);

          if (json.extensions.errors[0].extensions.needCaptcha) {
            appLoginPictureCode(username)
              .then(json => {
                setImageMess(json?.data?.appLoginPictureCode?.bigImage);
                setImageSmallMess(json?.data?.appLoginPictureCode?.smallImage);
                setMoreVisible(true);
              })
              .catch(error => {console.error(error);setSubmitLoading(false);});
          }
        }
      })
      .catch(error => {
        setErrorMessage(error.error);
        setErrorVisible(true);
        setSubmitLoading(false);
      });
  };

  const handleSmsLogin = () => {
    appSmsLogin({phonenumber: username, smsCode: capCode})
      .then(json => {
        if (json.extensions.success) {
          onLogin();
          AsyncStorage.setItem('token', json.data.appSmsLogin.token);
          setSubmitLoading(false);
        } else {
          setErrorMessage(json.extensions.errors[0].message);
          setErrorVisible(true);
          const count = errorCount + 1;
          setErrorCount(count);
          setSubmitLoading(false);
        }
      })
      .catch(error => {
        console.error(error);
        setSubmitLoading(false);
        if (!time) {
          setCapCode('');
          sendCode();
        }
      });
  };

  const jumpToLogin = () => {
    setSubmitLoading(true);

    if (loginType) {
      handlePasswordLogin();
    } else {
      handleSmsLogin();
    }
  };

  const onSubmit = async () => {
    if (isChecked) {
      jumpToLogin();
    } else {
      setNoticeModalVisible(true);
    }
  };

  const checkBoxButton = async () => {
    setIsChecked(!isChecked);
  };

  const openUse = async () => {
    setOpenAccord(true);
  };

  const closeUse = async () => {
    setOpenAccord(false);
  };



  const jumpRegister = async () => {
    jumpToRegister();
  };
  const jumpForget = async () => {
    jumpToForget({
      username: username,
      flag: userNameVisible,
    });
  };
  const retrieveData = async (iphone: any) => {
    try {
      const value = await AsyncStorage.getItem('iphonePassword');

      if (value !== null) {
        JSON.parse(value).map((item: { username: any; password: string; }) => {
          if (item.username == iphone) {
            setPassword(jieCrypt(item.password));
          }
        });
      }
    } catch (error) {
      // Error retrieving data
    }
  };

  const changeUserName = async (value: any) => {
    const pattern =
      /^(toshiba|t)?1(3\d|4[5-9]|5[0-35-9]|6[5-6]|7[0-8]|8\d|9[189])\d{8}$/;
    setUsername(value);
    if (pattern.test(value)) {
      setUserNameError('');
      setUserNameInitVisible(false);
      appCheckPhone(value).then(res => {
        if (res.data.appCheckPhone) {
          setUserNameVisible(true);
          setUserNameInitVisible(false);

          if (isRememberPd) {
            retrieveData(value);
          }
        } else {
          setUserNameVisible(false);
          setUserNameInitVisible(true);
          setUserNameError('手机号未注册');
        }
      });
    } else {
      setUserNameVisible(false);
      setUserNameInitVisible(true);
      setUserNameError('手机号无效');
    }
  };

  const changePassword = async (value: any) => {
    setPassword(value);
  };

  return (
    <View style={styles.container}>
      <ImageBackground
        source={require('../../static/image/appLoginBg.png')}
        resizeMode="stretch"
        style={{
          flex: 1,
          width: '100%',
          height: '100%',
        }}>
        <View style={styles.contentContainer}>
          <Center w="100%" h="90%">
            <Box safeArea py="8" w="100%" maxW="340" h="100%">
              <Center style={styles.topImage}>
                <Carrier style={styles.logoIcon} />
              </Center>
              <VStack space={2} mt="8">
                {/* <Flex direction="row" mb="1" mt="3" ml="4">
                  <Text
                    style={loginType ? [styles.text] : [styles.textOther]}
                    onPress={() => onChangeType('1')}>
                    密码登录
                  </Text>
                  <Divider
                    bg="#d4d4d4"
                    thickness="2"
                    mx="2"
                    orientation="vertical"
                  />
                  <Text
                    style={loginType ? [styles.textOther] : [styles.text]}
                    onPress={() => onChangeType('2')}>
                    验证码登录
                  </Text>
                </Flex> */}
                <View style={[styles.textPosition1]}>
                  <FormControl
                    style={{marginTop: 4}}
                    isInvalid={!userNameVisible && userNameInitVisible}>
                    <Input
                      h={52}
                      type="text"
                      variant="rounded"
                      rounded={16}
                      backgroundColor="#fff"
                      _focus={{
                        borderColor: userNameVisible ? '#129a28' : '#002EFF', // 输入时边框颜色
                      }}
                      _input={{
                        fontSize: 16,
                        fontFamily: 'PingFang SC',
                        color: '#313131',
                        paddingLeft: 2,
                      }}
                      value={username}
                      onChangeText={changeUserName}
                      placeholder="请输入手机号"
                      // style={styles.inPutStyle}
                      InputLeftElement={
                        <HStack backgroundColor="white" h="100%" pl="4">
                          <Center ml="1">
                            <Text allowFontScaling={false} style={styles.ChinaText}>+86</Text>
                          </Center>
                          <Center>
                            <Divider
                              bg="#a3a3a3"
                              thickness="1"
                              mx="2"
                              h="4"
                              orientation="vertical"
                            />
                          </Center>
                        </HStack>
                      }
                      InputRightElement={
                        userNameVisible ? (
                          <Icon
                            as={<MaterialCommunityIcons name="check" />}
                            size={5}
                            mr="4"
                            color="success.400"
                          />
                        ) : undefined
                      }
                    />

                    <FormControl.ErrorMessage>
                      <Flex direction="row" ml="3" pl="1">
                        <Icon
                          as={<MaterialCommunityIcons name={'alert-circle'} />}
                          size={3}
                          mr="1"
                          mt={visionType ? '0.5' : '0'}
                          color={'error.600'}
                        />
                        <Text allowFontScaling={false} style={styles.textStyles}>{userNameError}</Text>
                      </Flex>
                    </FormControl.ErrorMessage>
                  </FormControl>
                </View>

                <FormControl>
                  <Input
                    h={52}
                    mt="1"
                    rounded={16}
                    backgroundColor="#fff"
                    type={show ? 'password' : 'text'}
                    value={password}
                    onChangeText={changePassword}
                    placeholder="请输入密码"
                    variant="rounded"
                    // style={styles.inPutStyle}
                    _focus={{
                      borderColor: '#002EFF', // 输入时边框颜色
                    }}
                    _input={{
                      fontSize: 16,
                      fontFamily: 'PingFang SC',
                      color: '#313131',
                      paddingLeft: 6,
                    }}
                    InputRightElement={
                      <Pressable onPress={() => setShow(!show)}>
                        <Icon
                          as={
                            <MaterialCommunityIcons
                              name={
                                show ? 'eye-off-outline' : 'eye-check-outline'
                              }
                            />
                          }
                          size={6}
                          mr="4"
                          color="muted.400"
                        />
                      </Pressable>
                    }
                  />
                </FormControl>
                <Flex
                  direction="row"
                  mb="2"
                  // mr="2"
                  justifyContent="flex-end">
                  <Checkbox
                    _checked={{
                      borderColor: 'blue', // 选中状态的边框颜色
                      borderWidth: 1, // 选中状态的边框粗细
                    }}
                    _unchecked={{
                      borderColor: 'rgba(18, 18, 23, 0.05)', // 未选中状态的边框颜色
                      borderWidth: 1, // 未选中状态的边框粗细
                    }}
                    onChange={values => {
                      setIsRememberPd(values);
                    }}
                    defaultIsChecked
                    value="info"
                    icon={<Icon as={<IconCheckBox width={8} height={8} />} />}
                    _icon={{size: 2}}
                    colorScheme="blue"
                    style={{borderRadius: 4}}>
                    <Text allowFontScaling={false} style={styles.remeber}>记住密码</Text>
                  </Checkbox>
                </Flex>

                <HStack w="100%" justifyContent="space-between">
                  <Button
                    isLoading={submitLoading}
                    style={[styles.button]}
                    _text={styles.button9}
                    isDisabled={isButtonEnabled}
                    onPress={onSubmit}>
                    登录
                  </Button>
                </HStack>

                <Box alignItems="center">
                  <HStack space={3} justifyContent="center" h="58" p="4">
                    <Center w="50%">
                      <Link _text={styles.primary} onPress={jumpRegister}>
                        用户注册
                      </Link>
                    </Center>
                    <Center w="50%">
                      <Link _text={styles.primary} onPress={jumpForget}>
                        忘记密码?
                      </Link>
                    </Center>
                  </HStack>
                </Box>
              </VStack>

              <UserAccord
                isOpen={openAccord}
                onCancel={() => {
                  closeUse();
                }}
                type={userAccordType}
              />
              <CapCode
                isOpen={moreVisible}
                number={username}
                iphone={imageMess}
                iphone2={imageSmallMess}
                onCancel={() => {
                  setMoreVisible(false);
                  setErrorVisible(false);
                }}
                isTrueCode={value => {
                  setPictureCode(value);
                }}
              />
              <NoticeModal
                isOpen={noticeModalVisible}
                onCancel={() => setNoticeModalVisible(false)}
                onSubmit={() => {
                  setNoticeModalVisible(false);
                  setIsChecked(true);
                  jumpToLogin();
                }}
                openUserAccord={() => {
                  setNoticeModalVisible(false);
                  setOpenAccord(true);
                  setUserAccordType(1);
                }}
                openUserAccord2={() => {
                  setNoticeModalVisible(false);
                  setOpenAccord(true);
                  setUserAccordType(2);
                }}
              />
               <NoticeModalFirst
                isOpen={firstAccord}
                onCancel={() => {RNExitApp.exitApp();}}
                onSubmit={() => {
                  setFirstAccord(false);
                  AsyncStorage.setItem('firstAccordFlag', 'true');
                 
                  requestPermissionsOnFirstLaunch();
                }}
                openUserAccord={() => {
                  setFirstAccord(false);
                  setOpenAccord(true);
                  setUserAccordType(1);
                }}
                openUserAccord2={() => {
                  setFirstAccord(false);
                  setOpenAccord(true);
                  setUserAccordType(2);
                }}
              />
              <ErrorModal
                isOpen={errorVisible}
                onCancel={() => setErrorVisible(false)}
                errorMessage={errorMessage}
              />
            </Box>
          </Center>
        </View>
      </ImageBackground>
      <Center h="10%" style={styles.bottomCenter}>
        <Flex direction="row">
          <TouchableOpacity onPress={checkBoxButton}>
            <Box
              borderWidth={isChecked ? 0 : 1}
              borderColor={isChecked ? '#002EFF' : '#D0D5DB'}
              borderRadius={20}
              backgroundColor={'#fff'}
              width={5}
              height={5}
              alignItems="center"
              justifyContent="center"
              mr="1"
              mt={visionType ? '0.5' : '0'}>
              {isChecked && (
                <Box
                  // position="absolute"
                  backgroundColor="#fff"
                  borderColor={isChecked ? '#002EFF' : '#D0D5DB'}
                  borderWidth={4}
                  width={5}
                  height={5}
                  borderRadius={20}
                />
              )}
            </Box>
          </TouchableOpacity>
          <Text allowFontScaling={false} style={styles.textFoot}>
            已阅读并同意
            <Text allowFontScaling={false} style={[styles.textLinkAgreed]} onPress={()=>{setUserAccordType(1);openUse()}}>
              《用户使用协议》
            </Text>
            和
            <Text allowFontScaling={false} style={[styles.textLinkAgreed]} onPress={()=>{setUserAccordType(2);openUse()}}>
              《用户隐私协议》
            </Text>
          </Text>
        </Flex>
      </Center>
    
    </View>
  );
};

const styles = StyleSheet.create({
  primary: {
    fontSize: 14,
    lineHeight: 24,
    fontFamily: 'PingFang SC',
    color: '#062dd7',
    textAlign: 'left',
  },
  button: {
    shadowColor: 'rgba(24, 145, 246, 0.08)',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowRadius: 6,
    elevation: 6,
    shadowOpacity: 1,
    borderRadius: 360,
    backgroundColor: '#E51F1C',
    flex: 1,
    width: 'auto',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    // padding: 12,
    flexDirection: 'row',
    marginTop: 20,
  },
  button9: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#fff',
    textAlign: 'left',
  },
  logoIcon: {
    flex: 1,
    width: '100%',
    height: 52,
  },
  textPosition1: {
    // left: 20,
    // right: 20,
    width: 'auto',
    justifyContent: 'center',
    // position: "absolute"
  },
  container: {
    // paddingTop: 50,
    flex: 1,
  },
  contentContainer: {
    flex: 1,
    // justifyContent: 'space-between',
    justifyContent: 'space-between',
  },
  bottomCenter: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
  },
  stretch: {
    width: 130,
    height: 52,
    resizeMode: 'stretch',
  },
  inputImage: {
    width: 24,
    height: 24,
  },
  topImage: {
    paddingTop: '10%',
  },
  buttonStyles: {
    borderRadius: 20,
    backgroundColor: '#062DD7',
  },
  IconStyle: {
    height: '100%',
    backgroundColor: '#fff',
  },
  textStyles: {
    fontSize: 10,
    // lineHeight: 20,
    fontWeight: '500',
    fontFamily: 'Roobert TRIAL',
    color: '#000005',
    textAlign: 'left',
    // marginLeft: 4
  },
  dividerStyle: {
    marginRight: 20,
    marginLeft: 20,
  },
  textStyle: {
    fontSize: 12,
    paddingLeft: 5,
    color: '#6C6C6C',
  },
  checkStyle: {
    borderRadius: 20,
  },
  otherView: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: '10%',
  },
  otherViewIn: {
    height: 2,
    width: '25%',
  },
  otherType: {
    fontSize: 12,
    paddingBottom: 10,
    paddingLeft: 12,
    paddingRight: 12,
    lineHeight: 20,
    fontFamily: 'PingFang SC',
    color: '#a1a09f',
    textAlign: 'left',
  },
  textFoot: {
    fontSize: 12,
    padding: 0,
    margin: 0,
    color: '#252a32',
    fontFamily: 'PingFang SC',
  },
  remeber: {
    fontSize: 12,
    lineHeight: 28,
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'left',
    width: 65,
  },
  checkboxInner: {
    backgroundColor: '#062DD7',
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxText: {
    color: '#fff',
    fontSize: 10,
  },
  textLinkAgreed: {
    color: '#062dd7',
  },
  text: {
    fontSize: 20,
    lineHeight: 32,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#1b1a18',
    textAlign: 'left',
  },
  textOther: {
    fontSize: 20,
    lineHeight: 32,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#6b7583',
    textAlign: 'left',
  },
  inPutStyle: {
    backgroundColor: '#fff',
  },
  weiStyle: {
    width: 50,
    height: 50,
    borderRadius: 50 / 2,
    backgroundColor: '#28C445',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
  },
  ChinaText: {
    // fontWeight: 'bold',
    color: '#a3a3a3',
  },
});

export default Login;
