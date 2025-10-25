/**
 * [BLE]-Confirm · 设备确认页
 * --------------------------------------------------------------
 * 1) 显示设备信息
 * 2) 页面加载时自动连接设备并获取设备信息
 * 3) 点击下一步直接进入WiFi选择页面
 * --------------------------------------------------------------
 */
import React, {useState, useRef, useEffect} from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Animated,
  BackHandler,
  Platform,
  Image,
} from 'react-native';
import {Box, Center, Button, Pressable} from 'native-base';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
// import Tangle from '../../static/svg/tangle.svg';
// import Tangle from '../../static/image/tangle.png';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  connectBle,
  onBlufiEvent,
  requestWifiList,
  isDeviceConnected,
  XBLUFI_TYPE,
  updateConnectionState,
  initBleEsp32,
  sendCustomData,
  disconnectBle,
} from '../../blufi/blufi.service';
import delay = Animated.delay;
import {appHouseGateway} from '../../services/test/MutaQuery';
import ErrorModal from '../Login/ErrorModal';

const TAG = '[BLE]-Confirm';

// 样式定义保持不变
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {
    padding: 8,
    zIndex: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
    textAlign: 'center',
    position: 'absolute',
    left: 0,
    right: 0,
  },
  view: {
    height: 40,
  },
  viewLayout: {
    height: 40,
    position: 'relative',
  },
  child: {
    top: 26,
    left: 10,
    borderRadius: 4,
    backgroundColor: '#FFC7C8',
    width: 230,
    height: 8,
    position: 'absolute',
  },
  text2: {
    color: '#1b1a18',
    fontFamily: 'PingFang SC',
    fontSize: 18,
    textAlign: 'left',
    fontWeight: '500',
    lineHeight: 32,
    left: 10,
    top: 6,
    position: 'absolute',
  },
  deviceInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  deviceInfoColumn: {
    flex: 1,
    marginTop: 4,
  },
  verticalSpacing: {
    height: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  deviceInfoText: {
    fontSize: 16,
    color: '#666',
  
    paddingLeft: 8,
  },
  solution: {
    fontSize: 14,
    color: '#6B7583',
    textAlign: 'left',
    paddingVertical: 12,
  },
  solutionLink: {
    fontSize: 14,
    color: '#E51F1C',
    textAlign: 'left',
    paddingVertical: 8,
  },
  imageWrapper: {
    width: '100%',
    borderRadius: 8,
    overflow: 'hidden',
  },
  img: {
    width: '100%',
    height: 300,
  },
});

export default function DeviceConfirmation() {
  const {cloudConnect, personFlag} = useSelector(
    (state: any) => state.Distribution,
  );

  const nav = useNavigation<any>();
  const {params} = useRoute<any>(); // {deviceID, name}
  const [connecting, setConnecting] = useState(true); // 默认为true，自动开始连接
  const [_requestingInfo, setRequestingInfo] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [_sentCustomData, setSentCustomData] = useState<string>('');
  const [_receivedCustomData, setReceivedCustomData] = useState<string>('');
  const [hasConnected, setHasConnected] = useState(false);
  const dispatch = useDispatch();
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  // 添加设备信息状态
  const [deviceInfo, setDeviceInfo] = useState({
    name: '',
    sn: '',
    wifiBand: '2.4GHz', // 默认值
  });

  // 获取设备信息，兼容不同参数格式
  const deviceId = (params.deviceID ?? params.device?.id) || '';
  const deviceName =
    (params.name ?? params.device?.name ?? params.device?.localName) || '';

  // 禁用返回功能
  // useFocusEffect(
  //   React.useCallback(() => {
  //     // 禁用Android硬件返回键
  //     const onBackPress = () => {
  //       // 阻止默认返回行为
  //       return true;
  //     };

  //     // 添加返回键监听
  //     if (Platform.OS === 'android') {
  //       const backHandler = BackHandler.addEventListener(
  //         'hardwareBackPress',
  //         onBackPress,
  //       );
  //       return () => backHandler.remove();
  //     }

  //     nav.setOptions({
  //       gestureEnabled: false,
  //       headerLeft: () => null,
  //       headerBackVisible: false,
  //     });

  //     return () => {
  //       nav.setOptions({
  //         gestureEnabled: true,
  //       });
  //     };
  //   }, [nav]),
  // );
  
  const updateDistributionState = (
    data: any,
    codeValue: any,
    isPersonFlag: any,
  ) => {
    dispatch({
      type: 'Distribution/updateState',
      payload: {
        houseId: data?.houseInfo?.houseId,
        gatewayId: data?.gatewayId,
        city: data?.houseInfo?.city,
        snCode: codeValue,
        gatewayCode: codeValue,
        province: data?.houseInfo?.province,
        district: data?.houseInfo?.district,
        houseName: data?.houseInfo?.houseName,
        fullAddress: data?.houseInfo?.fullAddress,
        channel: data?.channel,
        ...(isPersonFlag ? {personFlag: true} : {}),
        ...(data?.houseInfo?.provinceMaintainer
          ? {provinceMaintainer: data?.houseInfo?.provinceMaintainer}
          : {provinceMaintainer: ''}),
        ...(data?.houseInfo?.cityMaintainer
          ? {cityMaintainer: data?.houseInfo?.cityMaintainer}
          : {cityMaintainer: ''}),
        ...(data?.houseInfo?.districtMaintainer
          ? {districtMaintainer: data?.houseInfo?.districtMaintainer}
          : {districtMaintainer: ''}),
        ...(data?.houseInfo?.fullAddressMaintainer
          ? {fullAddressMaintainer: data?.houseInfo?.fullAddressMaintainer}
          : {fullAddressMaintainer: ''}),
      },
    });
  };

  // 组件挂载时自动连接设备
  useEffect(() => {
    async function handleConnection() {
      try {
        await connectBle(deviceId, deviceName);
      } catch (connectError) {
        nav.navigate('DeviceSolution');
        setConnecting(false);
        // Alert.alert('连接失败', '无法连接到设备，请稍后再试');
        return;
      }

      // 设置连接超时（15秒）
      timeoutRef.current = setTimeout(() => {
        setConnecting(prevConnecting => {
          if (prevConnecting && !cloudConnect) {
            nav.navigate('DeviceSolution');
            // Alert.alert(
            //   '连接超时',
            //   '无法连接到设备，请确保设备已开启并在范围内',
            // );
            return false;
          }
          return prevConnecting;
        });
      }, 15000);
    }

    async function autoConnect() {
      try {
        const isConnected = await isDeviceConnected(deviceId);
        if (isConnected) {
          try {
            await disconnectBle(deviceId);
          } catch (disconnectError) {
            nav.navigate('DeviceSolution');
            setConnecting(false);
            return;
          }
          await delay(1000); // 延迟 1 秒
          console.log(TAG, '重新连接设备:', deviceId);
          await handleConnection();
        } else {
          console.log(TAG, '自动连接设备:', deviceId);
          await handleConnection();
        }
      } catch (error) {
        console.error(TAG, '自动连接错误:', error);
        nav.navigate('DeviceSolution');
        setConnecting(false);
      }
    }

    if (deviceId) {
      autoConnect();
    } else if (!cloudConnect) {
      nav.navigate('DeviceSolution');
      setConnecting(false);
      // Alert.alert('设备ID错误', '没有有效的设备ID');
    }

    // 组件卸载时清理
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [deviceId, deviceName, nav]);

  // 监听蓝牙事件
  useEffect(() => {
    // 发送获取设备信息请求函数
    const requestDeviceInfo = async () => {
      try {
        if (await isDeviceConnected(deviceId)) {
          setRequestingInfo(true);
          // 设备已连接，发送请求
          const dataToSend = '{"Cmd": "get wifi inf"}';
          setSentCustomData(dataToSend);
          await sendCustomData(dataToSend, deviceId);

          // 设置超时，如果30秒内没有收到响应，也视为完成获取
          timeoutRef.current = setTimeout(() => {
            setRequestingInfo(false);
          }, 15000);
        } else {
          setRequestingInfo(false);
        }
      } catch (error) {
        console.error(TAG, '获取设备信息请求失败:', error);
        setRequestingInfo(false);
      }
    };

    // 设置连接状态处理函数
    const handleBlufiEvent = (options: any) => {
      switch (options.type) {
        case XBLUFI_TYPE.TYPE_CONNECTED:
          if (options.result) {
            initBleEsp32(deviceId);
          } else {
            setConnecting(false);
            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current);
              timeoutRef.current = null;
            }

            if (!cloudConnect) {
              nav.navigate('DeviceSolution');
              // Alert.alert('连接失败', '无法连接到设备，请确保设备已开启');
            }
          }
          break;

        case XBLUFI_TYPE.TYPE_INIT_ESP32_RESULT:
          console.log(TAG, '初始化ESP32结果:', options);
          if (options.result) {
            updateConnectionState(true, deviceId);
            setHasConnected(true);

            // 清除超时定时器
            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current);
              timeoutRef.current = null;
            }

            // 延迟500ms发送请求，确保连接稳定
            setTimeout(() => {
              requestDeviceInfo();
            }, 500);

            requestWifiList(deviceId);
          } else {
            setConnecting(false);
            nav.navigate('DeviceSolution');
            // Alert.alert('初始化失败', '设备初始化失败，请重试');
          }
          break;

        case XBLUFI_TYPE.TYPE_CLOSE_CONNECTED:
          if (!cloudConnect) {
            // 连接关闭
            updateConnectionState(false, deviceId);
            setHasConnected(false);

            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current);
              timeoutRef.current = null;
            }

            // setConnecting(false);
            setRequestingInfo(false);

            if (!options.result) {
              if (options.data === 'Peripheral not found') {
                nav.navigate('DeviceSolution');
                // Alert.alert(
                //   '设备未找到',
                //   '无法找到该蓝牙设备，请确保设备已开启并在附近',
                // );
              } else {
                nav.navigate('DeviceSolution');
                // Alert.alert(
                //   '连接失败',
                //   `蓝牙连接已断开: ${options.data || '未知原因'}`,
                // );
              }
            }
          }
          break;

        case XBLUFI_TYPE.TYPE_RECIEVE_CUSTON_DATA:
          console.log(TAG, '收到自定义数据:', options.data);

          setReceivedCustomData(options.data || '');
          setRequestingInfo(false);

          // 清除请求超时
          if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
            timeoutRef.current = null;
          }

          try {
            if (options.data) {
              // 清理字符串，移除末尾可能的空字符和其他不可见字符
              const cleanData = options.data.replace(/\u0000+$/, '').trim();
              console.log(TAG, '清理后的数据:', cleanData);

              const responseData = JSON.parse(cleanData);
              if (responseData.Name || responseData.SN) {
                // const decodedStr = decodeURIComponent(responseData.Name || deviceName)
                // console.log('decodedStr', decodeUTF8(responseData.Name || deviceName))

                setDeviceInfo({
                  name: responseData.Name || deviceName,
                  sn: responseData.SN || deviceId,
                  wifiBand: responseData.WiFiBand || '2.4GHz',
                });
                appHouseGateway(responseData.SN, !personFlag).then(json => {
                  if (json?.extensions?.success) {
                    updateDistributionState(
                      json.data.appHouseGateway,
                      responseData.SN,
                      personFlag,
                    );
                  }else if(json?.extensions?.errors?.[0]?.code === 'OPERATION_NOT_ALLOWED'){ 
                   
                    setErrorVisible(true);
                    setErrorMessage(json.extensions.errors[0].message);
               
                 
                  }
                });

                setConnecting(false);
              }
              // else if(!cloudConnect){
              //   nav.navigate('DeviceSolution');
              // }
            }
          } catch (e) {
            nav.navigate('DeviceSolution');
            console.error(TAG, '解析自定义数据失败:', e);
          }

          break;
      }
    };

    // 注册事件监听
    const off = onBlufiEvent(handleBlufiEvent);

    // 清理函数
    return () => {
      if (off) off();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }

      // 如果组件卸载时连接状态仍为true，断开连接
      if (hasConnected) {
        disconnectBle(deviceId);
      }
    };
  }, [deviceId, deviceName, nav, hasConnected]);

  // 处理下一步按钮
  const handleNext = async () => {
    // console.log('5555', deviceId, deviceName, deviceInfo);
    nav.navigate('WifiSelection', {
      device: {id: deviceId, name: deviceName},
      sn: deviceInfo?.sn,
    });
  };

  // 处理解决方案按钮
  const handlePressSolution = () => {
    nav.navigate('DeviceSolution');
  };

  // 确定当前是否显示加载状态
  const loadingText = connecting
    ? `正在连接设备 ${deviceName || deviceId}`
    : '正在获取设备信息...';

  const decodeUTF8 = (str: any) => {
    try {
      return decodeURIComponent(escape(str));
    } catch (e) {
      return str; // 失败时返回原字符串
    }
  };

  // 断开连接
  async function connectBack () {
    try {
      const res = await disconnectBle(deviceId);
      console.log('断开成功', res);
      
    } catch (err) {
      console.error('断开失败', err);
      Alert.alert(
        '断开失败',
        `蓝牙连接断开失败: ${err || '未知原因'}`,
      );
    }
    nav.goBack()
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* 顶部导航栏 */}
      <View style={styles.navBar}>
        {/* 返回按钮 */}
        <Pressable style={styles.backButton} onPress={() => connectBack() }>
          <MaterialCommunityIcons name="chevron-left" size={24} color="#000" />
        </Pressable>

        {/* 标题 */}
        <Text style={styles.title}>选择设备</Text>
        {/* <View style={{flex: 1}} />
        <Text style={styles.title}>选择设备</Text>
        <View style={{flex: 1}} /> */}
      </View>

      {/* 连接中/请求设备信息状态 */}
      {connecting ? (
        <Center flex={1}>
          <ActivityIndicator size="large" color="#E51F1C" />
          <Text style={{marginTop: 20, fontSize: 16, color: '#000'}}>
            {loadingText}
          </Text>
        </Center>
      ) : (
        <Center flex={1} px={6}>
          <Box w="100%" mb={10}>
            <View style={[styles.view, styles.viewLayout]}>
              <View style={styles.child} />
              <Text style={styles.text2}>请确认您需要连接的设备信息</Text>
            </View>
          </Box>

          <Box w="100%" my={0} flex={1}>
            <View style={styles.imageWrapper}>
              {/* <Tangle style={styles.img} /> */}
              <Image source={require('../../static/image/tangle.png')} style={styles.img} />
            </View>
            <Box w="100%" my={4} mb={2} bg="white" p={4} borderRadius={16}>
              <View style={styles.deviceInfoRow}>
                <View style={styles.deviceInfoColumn}>
                  <Text style={styles.sectionTitle}>网关名称</Text>
                </View>
                <View style={styles.deviceInfoColumn}>
                  <Text style={styles.deviceInfoText}>{deviceInfo.name}</Text>
                </View>
              </View>

              <View style={styles.verticalSpacing} />

              <View style={styles.deviceInfoRow}>
                <View style={styles.deviceInfoColumn}>
                  <Text style={styles.sectionTitle}>网关SN</Text>
                </View>
                <View style={styles.deviceInfoColumn}>
                  <Text style={styles.deviceInfoText}>{deviceInfo.sn}</Text>
                </View>
              </View>

              <View style={styles.verticalSpacing} />

              {/* 手动请求网关信息按钮 */}
              {/* <Button
                size="sm"
                colorScheme="red"
                variant="outline"
                isLoading={_requestingInfo}
                isLoadingText="请求中..."
                leftIcon={<MaterialCommunityIcons name="refresh" size={16} />}
                onPress={() => {
                  // 手动请求设备信息
                  const requestDeviceInfo = async () => {
                    try {
                      if (await isDeviceConnected(deviceId)) {
                        setRequestingInfo(true);
                        const dataToSend = '{"Cmd": "get wifi inf"}';
                        setSentCustomData(dataToSend);
                        await sendCustomData(dataToSend, deviceId);
                      }
                    } catch (error) {
                      console.error(TAG, '获取设备信息请求失败:', error);
                      setRequestingInfo(false);
                    }
                  };
                  requestDeviceInfo();
                }}>
                请求网关信息
              </Button> */}

              <View style={styles.deviceInfoRow}>
                <View style={styles.deviceInfoColumn}>
                  <Text style={styles.sectionTitle}>网关支持的WiFi频段</Text>
                </View>
                <View style={styles.deviceInfoColumn}>
                  <Text style={styles.deviceInfoText}>
                    {deviceInfo.wifiBand}
                  </Text>
                </View>
              </View>
            </Box>

            {/* 解决方案链接 */}
            <Pressable onPress={handlePressSolution}>
              <Text style={styles.solution}>
                不是我要连接的设备？
                <Text style={styles.solutionLink}>查看解决方案</Text>
              </Text>
            </Pressable>

            <Button
              w="100%"
              borderRadius={24}
              colorScheme="red"
              _text={{
                fontWeight: 'bold',
                fontSize: 16,
              }}
              mb={2}
              onPress={handleNext}>
              下一步
            </Button>
          </Box>
        </Center>
      )}
       <ErrorModal
        isOpen={errorVisible}
        onCancel={() => {
          
            setErrorVisible(false);
            nav.navigate('Mine');
            nav.navigate('HomeMenu');
        
         
        }}
        errorMessage={errorMessage}
      />
    </SafeAreaView>
  );
}
