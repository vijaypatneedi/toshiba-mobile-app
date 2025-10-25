import React, {useState, useEffect, useRef} from 'react';
import {
  StyleSheet,
  View,
  Text,
  AppState, AppStateStatus,
  SafeAreaView,
  BackHandler,
  Platform,
} from 'react-native';
import {
  Box,
  Center,
  Icon,
  Button,
  Input,
  HStack,
  Toast,
  Spinner,
  // Alert,
  Pressable,
} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import Load from '../../static/svg/loading.svg';
import {useDispatch, useSelector} from 'react-redux';
import {appWebsocketWithOutOAuth} from '../../services/test/appScenes';
import { useWebSocket } from '../../utils/webScoketCommon';
import { ProOrDev } from '../../utils/config';

interface WebSocketMessage {
  type: string;
  state?: 'success' | 'ErrorUnauthorized';
  data?: {
    state: 'wait' | 'ready';
    msg?: string;
    errorcode?: string;
  };
}

const DeviceConnectionSuccess = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {params} = useRoute<any>();
  const { userInfo,} = useSelector(state => state.Mine);
  const {
    personFlag,
  } = useSelector(state => state.Distribution);

  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [lastMessage, setLastMessage] = useState<WebSocketMessage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const retryCountRef = useRef(0);
  const maxRetries = 3;

  const [socketCode, setSocketCode] = useState('')

  // WebSocket 配置
  const wsUrl =
    ProOrDev === 'Pro'
      ? 'wss://cnowb6e9z8.execute-api.cn-northwest-1.amazonaws.com.cn/production/'
      : ProOrDev === 'Dev'
      ? 'wss://e77c6jfppa.execute-api.cn-northwest-1.amazonaws.com.cn/production/'
      : 'wss://zryqmgs6u5.execute-api.cn-northwest-1.amazonaws.com.cn/production/';


  
  // const wsUrl = 'wss://e77c6jfppa.execute-api.cn-northwest-1.amazonaws.com.cn/production/';

 // 初始化 WebSocket 连接
 const connectWebSocket = (code) => {
    // 检查是否已有活跃连接，避免重复连接
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      console.log('WebSocket already connected, skipping reconnection');
      return;
    }

    // 在创建新连接前关闭旧连接
    if (wsRef.current && wsRef.current.readyState !== WebSocket.CLOSED) {
      console.log('Closing existing WebSocket connection');
      wsRef.current.close();
      wsRef.current = null;
    }

    setStatus('connecting');
    setError(null);

    console.log('Creating new WebSocket connection to:', wsUrl);
    wsRef.current = new WebSocket(wsUrl);

    wsRef.current.onopen = () => {
      console.log('WebSocket connected successfully');
      setStatus('connected');
      retryCountRef.current = 0; // 重置重试次数

      // 发送初始订阅请求
      sendWebSocketMessage(code);

      // 每 15 秒发送一次轮询请求
      intervalRef.current = setInterval(() => sendWebSocketMessage(code), 15000);
    };

    wsRef.current.onmessage = (event) => {
      try {
        console.log('WebSocket received raw message:', event.data);
        
        // 检查消息是否为字符串且不为空
        if (typeof event.data !== 'string' || !event.data.trim()) {
          console.warn('WebSocket received invalid message format:', event.data);
          return;
        }

        // 检查是否为纯文本状态消息（如"Success"）
        const trimmedData = event.data.trim();
        if (trimmedData === 'Success' || trimmedData === 'Error' || trimmedData === 'Failed') {
          console.log('WebSocket received status message:', trimmedData);
          // 对于纯文本状态消息，我们只记录但不进行进一步处理
          return;
        }

        // 尝试解析JSON
        let message: WebSocketMessage;
        try {
          message = JSON.parse(event.data);
        } catch (parseError) {
          // 检查是否为其他已知的非JSON消息格式
          if (trimmedData.startsWith('{') || trimmedData.startsWith('[')) {
            // 看起来像JSON但解析失败
            console.error('JSON Parse Error Details:', {
              error: parseError?.message,
              rawData: event.data,
              dataType: typeof event.data,
              dataLength: event.data?.length,
              firstChars: event.data?.substring(0, 50)
            });
          } else {
            // 可能是其他格式的消息，只记录警告
            console.warn('WebSocket received non-JSON message:', {
              rawData: event.data,
              dataLength: event.data?.length
            });
          }
          return; // 解析失败直接返回，不继续处理
        }

        console.log('WebSocket parsed message:', message);
        setLastMessage(message);

        if (message.state === 'ErrorUnauthorized') {
          setError(message.data?.msg || 'Unauthorized');
          disconnectWebSocket();
        }

        if (message.data?.state === 'ready') {
          disconnectWebSocket();
          if (personFlag) {
            navigation.navigate('PersonUpdateHome' as never);
          } else {
            navigation.navigate('UpdateHome' as never);
          }
        }
      } catch (err) {
        console.error('Failed to handle WebSocket message:', err);
        setError('Message handling error');
      }
    };

    wsRef.current.onerror = (event) => {
      console.error('WebSocket error:', event);
      setStatus('error');
      setError('Connection error');
      retryWebSocket();
    };

    wsRef.current.onclose = () => {
      console.log('WebSocket closed');
      setStatus('idle');
      clearInterval(intervalRef.current!);
    };
  };

// 发送 WebSocket 消息
const sendWebSocketMessage = (code:any) => {
  
  if (wsRef.current?.readyState === WebSocket.OPEN) {
    const requestData = {
      service: 'mtqq-lambda',
      action: 'sub',
      data: {
        type: 'new-birth-notice',
        code: code, // 使用传入的 sn 作为校验码
        userId: userInfo?.userId, // 替换为实际用户ID
        client: 'app',
      },
    };
    wsRef.current.send(JSON.stringify(requestData));
  }
};

// 断开 WebSocket 连接
const disconnectWebSocket = () => {
  if (wsRef.current) {
    wsRef.current.close();
    wsRef.current = null;
  }
  clearInterval(intervalRef.current!);
};

// 重试 WebSocket 连接（指数退避）
const retryWebSocket = () => {
  if (retryCountRef.current < maxRetries) {
    retryCountRef.current++;
    const delay = Math.min(1000 * 2 ** retryCountRef.current, 30000); // 最大 30s
    console.log(`Retrying in ${delay / 1000}s... (Attempt ${retryCountRef.current})`);
    setTimeout(() => connectWebSocket(socketCode), delay);
  } else {
    setError('Max retries reached. Please check your connection.');
  }
};

// 监听 App 状态变化
useEffect(() => {
  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (nextAppState === 'active' && wsRef.current?.readyState !== WebSocket.OPEN) {
      // 如果回到前台且连接未建立，尝试重新获取 WebSocket URL 并连接
      initWebSocketConnection();
    } else if (nextAppState === 'background' || nextAppState === 'inactive') {
      disconnectWebSocket();
    }
  };

  const subscription = AppState.addEventListener('change', handleAppStateChange);
  return () => subscription.remove();
}, [params]);

// 初始化 WebSocket 连接
const initWebSocketConnection = () => {
  // 如果已有活跃连接，不需要重新初始化
  if (wsRef.current?.readyState === WebSocket.OPEN) {
    console.log('WebSocket already connected, skipping initialization');
    return;
  }

  appWebsocketWithOutOAuth(params?.sn)
    .then(res => {
      if (res?.extensions?.success) {
        const code = res?.data?.appWebsocketWithOutOAuth;
        setSocketCode(res?.data?.appWebsocketWithOutOAuth);
        connectWebSocket(code);
      } else {
        setError('Failed to get WebSocket URL');
      }
    })
    .catch(err => {
      console.error('Failed to fetch WebSocket URL:', err);
      setError('Network error when fetching WebSocket URL');
    });
};

// 组件挂载时初始化连接
useEffect(() => {
  initWebSocketConnection();
  return () => disconnectWebSocket();
}, [params?.sn]); // 当 params.sn 变化时重新初始化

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
        <Spinner color="#E51F1C" size="lg" mb={6} />
        <Text style={styles.loadingText}>请稍等，正在扫描系统设置配置</Text>
        <Text style={styles.loadingText}>
          本步骤可能持续7-10分钟左右...
        </Text>
        <Text style={styles.loadingText}>等待期间请保持APP打开</Text>
      </Center>

      {/* <View style={styles.statusContainer}>
        {statusMessages.map(status => (
          <View key={status.id} style={styles.statusItem}>
            <View style={styles.leftContent}>
              {status.connected ? (
                <MaterialCommunityIcons
                  name="check-circle"
                  size={24}
                  color="#28A745"
                />
              ) : (
                <MaterialCommunityIcons
                  name="alert-circle"
                  size={24}
                  color="red"
                />
              )}

              <Text style={styles.statusText}>{status.message}</Text>
            </View>

            <Pressable
              style={styles.closeButton}
              onPress={() => handleClose(status.id)}>
              <MaterialCommunityIcons name="close" size={24} color="#999" />
            </Pressable>
          </View>
        ))}
      </View> */}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    height: 56,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
    textAlign: 'center',
    lineHeight: 24,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    marginTop: 32,
  },
  loadingText: {
    fontSize: 16,
    color: '#1B1A18',
    marginTop: 16,
    fontWeight: '600',
    lineHeight: 32,
  },
  

  // statusContainer: {
  //   marginTop: 32,
  //   width: '100%',
  // },
  // statusItem: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   marginBottom: 8,
  //   justifyContent: 'space-between',
  //   paddingHorizontal: 20,
  //   paddingVertical: 8,
  //   borderRadius: 8,
  //   backgroundColor: '#fff',
  //   shadowColor: '#000',
  //   shadowOffset: {
  //     width: 0,
  //     height: 2,
  //   },
  //   shadowOpacity: 0.25,
  //   shadowRadius: 3.84,
  //   elevation: 5,
  // },
  // leftContent: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  // },
  // statusText: {
  //   fontSize: 14,
  //   color: '#333',
  //   marginLeft: 8,
  // },
  // closeButton: {
  //   padding: 8,
  // },
});

export default DeviceConnectionSuccess;
