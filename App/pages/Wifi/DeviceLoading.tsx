import React, { useState, useEffect,useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ActivityIndicator,
  SafeAreaView,
  Animated,
  Easing,
  TouchableOpacity,
  BackHandler,
  Platform,
} from 'react-native';
import { Center, Spinner, Pressable } from 'native-base';
import { useDispatch, useSelector } from 'react-redux';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
  NavigationProp,
} from '@react-navigation/native';
import {
  onBlufiEvent,
  XBLUFI_TYPE,
  isDeviceConnected,
  sendCustomData,
} from '../../blufi/blufi.service';

// 定义导航类型
type RootStackParamList = {
  DeviceSolution: undefined;
  DeviceConnectionSuccess: { sn: string };
  DeviceConnectionFailed: {
    device: {
      id: string;
      name: string;
    };
    sn: string;
  };
};

type NavigationPropType = NavigationProp<RootStackParamList>;

interface StatusMessage {
  id: number;
  message: string;
  connected: number;
}
const DeviceLoading = () => {
  const navigation = useNavigation<NavigationPropType>();
  const cloudCheckTimeoutRef = React.useRef<{ netTimeout?: NodeJS.Timeout; requestTimeout?: NodeJS.Timeout }>({});
  const {params} = useRoute<any>();

  const dispatch = useDispatch();
  

  // 状态管理
  const [statusMessages, setStatusMessages] = useState<StatusMessage[]>([]);
  const [isTransitioningToSuccess, setIsTransitioningToSuccess] = useState(false); // 新增：标记是否正在过渡到成功页面
  const [isCloudConnected, setIsCloudConnected] = useState(false); // 新增：标记云端连接状态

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
    const timers: NodeJS.Timeout[] = [];
  
    statusMessages.forEach((msg) => {
      const timer = setTimeout(() => {
        setStatusMessages(prev =>
          prev.filter(m => m.id !== msg.id)
        );
      }, 5000);
      timers.push(timer);
    });
  
    // 清理定时器，避免内存泄漏
    return () => {
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [statusMessages.length]); // 只在数量变化时触发

  // 云端 发送
  const requestDeviceInfo = async () => {
    try {
      if (await isDeviceConnected(params?.deviceId)) {
        console.log('指令调取云端')
        const dataToSend = '{"Cmd": "get wifi net"}';
        await sendCustomData(dataToSend, params?.deviceId);
      } else {
        console.log('设备未连接，无法发送请求');
      }
    } catch (error) {
      console.error('获取设备信息请求失败:', error);
    }
  };

  const requestBleInfo = async () => {
    try {
      if (await isDeviceConnected(params?.deviceId)) {
        const dataToSend = '{"Cmd": "set ble deinit"}';
        await sendCustomData(dataToSend, params?.deviceId);
      } else {
        console.log('设备未连接，无法发送断开蓝牙请求');
      }
    } catch (error) {
      console.error('断开蓝牙请求失败:', error);
    }
  };

  // 监听wifi连接
  useEffect(() => {
    console.log('注册事件监听器，当前状态:', { isTransitioningToSuccess, isCloudConnected });

    // 修改事件处理函数，处理不同类型的事件对象
    const handleBlufiEvent = (event: { type: any; data: any } | null) => {
      console.log('event wifi',event);
      let eventType, eventData;
      if (typeof event === 'object' && event !== null) {
        eventType = event.type;
        eventData = event.data;
      } else {
        console.log('未知事件格式:', event);
        navigation.navigate('DeviceConnectionFailed', {
          device: {
            id: params?.deviceId,
            name: params?.deviceName,
          },
          sn: params?.sn,
        });
        return;
      }
      switch (eventType) {
        case XBLUFI_TYPE.TYPE_CONNECT_ROUTER_RESULT:
          if (eventData) {
            let resultData = eventData;

            if (typeof eventData === 'string') {
              try {
                resultData = JSON.parse(eventData);
              } catch (e) {
                console.error('解析结果数据失败:', e);
              }
            }
            console.log('wifi连接路由',resultData)
            const isSuccess = resultData.success === true;
            // const isFailure = resultData.success === false;
            console.log('isSuccess',isSuccess)

            if (isSuccess) {
              setStatusMessages(prev => [
                ...prev,
                { 
                  id: 1, 
                  message: '设备已连接WiFi', 
                  connected: 1, 
                },
              ]);
              
              // requestDeviceInfo(); // 指令云端
              let netTimeout: NodeJS.Timeout;
              let requestTimeout: NodeJS.Timeout;

              cloudCheckTimeoutRef.current.netTimeout = setTimeout(() => {
                if (!isCloudConnected) {
                  requestDeviceInfo();
              
                  cloudCheckTimeoutRef.current.requestTimeout = setTimeout(() => {
                    if (!isCloudConnected) {
                      console.log('[13秒] 云端仍无返回，判定失败');
                      setStatusMessages(prev => [...prev, {
                        id: 2,
                        message: '设备连接云端失败',
                        connected: 2,
                      }]);
              
                      navigation.navigate('DeviceConnectionFailed', {
                        device: {
                          id: params?.deviceId,
                          name: params?.deviceName,
                        },
                        sn: params?.sn,
                      });
                    }
                  }, 3000);
                }
              }, 10000);

            } else {
              setStatusMessages(prev => [
                ...prev,
                { 
                  id: 1, 
                  message: '设备连接WiFi失败', 
                  connected: 2, 
                },
              ]);

              navigation.navigate('DeviceConnectionFailed', {
                device: {
                  id: params?.deviceId,
                  name: params?.deviceName,
                },
                sn: params?.sn,
              });
            }

          }
          break;

        // 设备连接云端状态
        case XBLUFI_TYPE.TYPE_RECIEVE_CUSTON_DATA: 
          if (eventData) {
            const cleanData = eventData?.replace(/\u0000+$/, '').trim();
            const responseData = JSON.parse(cleanData);
            console.log('收到云端状态数据:', responseData);

            if (responseData?.NET && responseData?.NET === 'online') {
              setIsCloudConnected(true);
              if (cloudCheckTimeoutRef.current.netTimeout) {
                clearTimeout(cloudCheckTimeoutRef.current.netTimeout);
              }
              if (cloudCheckTimeoutRef.current.requestTimeout) {
                clearTimeout(cloudCheckTimeoutRef.current.requestTimeout);
              }
              setStatusMessages(prev => [
                ...prev,
                { 
                  id: 2, 
                  message: '设备已连接云端', 
                  connected: 1, 
                },
              ]);
              
              dispatch({
                type: 'Distribution/updateState',
                payload: {
                  cloudConnect: true
                }
              })
              // 设置过渡标志并断开蓝牙
              setIsTransitioningToSuccess(true);
              setTimeout(() => {
                requestBleInfo();
              }, 10000);
            } else if (responseData?.NET && responseData?.NET !== 'online') {
              if (!isCloudConnected) {
                console.log('888888错误')
                setStatusMessages(prev => [
                  ...prev,
                  { 
                    id: 2, 
                    message: '设备连接云端失败', 
                    connected: 2, 
                  },
                ]);

                setTimeout(() => {
                  navigation.navigate('DeviceConnectionFailed', {
                    device: {
                      id: params?.deviceId,
                      name: params?.deviceName,
                    },
                    sn: params?.sn,
                  });
                },2000)
              }
            } else {
              console.log('[云端状态] 非 online，但已标记连接成功，忽略该失败消息');
            }

            if (responseData?.Ask && responseData?.Ask === 'true') {
              console.log('收到设备确认，准备跳转到成功页面');
              setIsTransitioningToSuccess(true);
              setIsCloudConnected(true);
              
              const timer = setTimeout(() => {
                console.log('执行跳转到成功页面');
                navigation.navigate('DeviceConnectionSuccess', {
                  sn: params?.sn,
                });
              }, 3000);

              return () => clearTimeout(timer);
            }
          }
          break;

        // 处理蓝牙连接状态变化
        // case XBLUFI_TYPE.TYPE_CLOSE_CONNECTED:
        //   console.log('收到蓝牙断开事件，当前状态:', { isTransitioningToSuccess, isCloudConnected });
        //   // 只有在不是过渡到成功页面且未连接云端的情况下才跳转到DeviceSolution
        //   if (!isTransitioningToSuccess && !isCloudConnected) {
        //     console.log('跳转到DeviceSolution页面');
        //     navigation.navigate('DeviceSolution');
        //   } else {
        //     console.log('忽略蓝牙断开事件，因为正在过渡到成功页面或已连接云端');
        //   }
        //   break;

        default:
          break;
      }
    };

    console.log('注册 Blufi 事件监听器');
    const off = onBlufiEvent(handleBlufiEvent);
    return () => {
      console.log('清理事件监听器');
      off();
    };
  }, [navigation, isTransitioningToSuccess, isCloudConnected, params?.deviceId, params?.deviceName, params?.sn]);

  // 关闭提示
  const handleClose = (id:any) => {
    // 手动关闭提示
    setStatusMessages((prevMessages) =>
      prevMessages?.filter((message) => message.id !== id)
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 顶部导航栏 */}
      <View style={styles.navBar}>
        <View style={{flex: 1}} />
        <Text style={styles.title}>设备通讯</Text>
        <View style={{flex: 1}} />
      </View>

      {/* 加载动画 */}
      <Center style={styles.loadingContainer}>
        <>
          <Spinner color="#E51F1C" size="lg" mb={6} style={styles.spinner} />
          <Text style={styles.loadingText}>请稍等，设备通讯中...</Text>
        </>
      </Center>

      {/* 状态提示区域 */}
      <View style={styles.statusContainer}>
        {statusMessages?.map((status) => (
          <View key={status.id} style={styles.statusItem}>
            <View style={styles.leftContent}>
              {status.connected===1 ? (
                <MaterialCommunityIcons
                  name="check-circle"
                  size={24}
                  color="#28A745"
                />
              ) : status.connected===2?(
                <MaterialCommunityIcons
                  name="alert-circle"
                  size={24}
                  color="red"
                />
              ):null}
              <Text style={styles.statusText}>{status.message}</Text>
            </View>

            <Pressable
              style={styles.closeButton}
              onPress={() => handleClose(status.id)}>
              <MaterialCommunityIcons name="close" size={24} color="#999" />
            </Pressable>
          </View>
        ))}
        
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navBar: {
    paddingHorizontal: 16, // 左右内边距
    paddingVertical: 12, // 上下内边距
  },
  backButton: {
    padding: 8, 
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
    textAlign: 'center', 
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    marginTop: 32,
  },
  loadingText: {
    fontSize: 16,
    color: '#333',
    marginTop: 16,
  },
  statusContainer: {
    marginTop: 32,
    width: '100%',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    color: '#333',
    marginLeft: 8,
  },
  closeButton: {
    padding: 8,
  },
});

export default DeviceLoading;