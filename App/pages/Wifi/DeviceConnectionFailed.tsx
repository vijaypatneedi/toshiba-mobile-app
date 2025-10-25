import React from 'react';
import {
  StyleSheet,
  View,
  Text,
  SafeAreaView,
  Pressable,
  BackHandler,
  Platform,
} from 'react-native';
import {Box, Center} from 'native-base';
import {
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import Bluetooth from '../../static/svg/bluetoothFail.svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const DeviceConnectionFailed = () => {
  const navigation = useNavigation();
  const {params} = useRoute<any>();

  
  useFocusEffect(
    React.useCallback(() => {
      // 禁用Android硬件返回键
      let backHandler: any;
      // if (Platform.OS === 'android') {
      //   backHandler = BackHandler.addEventListener(
      //     'hardwareBackPress',
      //     () => true,
      //   );
      // }
      if (Platform.OS === 'android') {
        backHandler = BackHandler.addEventListener(
          'hardwareBackPress',
          () => {
            handleRetry(); // ← 点击返回时执行自定义跳转逻辑
            return true;   // ← 阻止默认行为
          }
        );
      }
  

      // 对于iOS，通过navigation options禁用手势返回和系统返回按钮
      navigation.setOptions({
        gestureEnabled: false,
        headerLeft: () => null,
        headerBackVisible: false,
      });

      return () => {
        // 清理函数：在页面失去焦点时恢复默认行为（如果需要）
        if (backHandler) {
          backHandler.remove();
        }
        navigation.setOptions({
          gestureEnabled: true,
          headerLeft: undefined,
          headerBackVisible: true,
        });
      };
    }, [navigation]),
  );

  const handleRetry = () => {
    if (params?.device?.id && params?.device?.name && params?.sn){
      navigation.navigate('WifiSelection', {
        device: {id: params?.device?.id, name: params?.device?.name},
        sn: params?.sn,
      });
    } else {
      navigation.navigate('DeviceSolution');
    }
    

  };

  const handleViewSolution = () => {
    // 查看解决方案
    navigation.navigate('WifiSolution');
  };

  const handleWifiSelection = () => {
    // 跳转到wifi选择页面
    (navigation as any).navigate('WifiSelection', {
      device: (params as any)?.device,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 顶部导航栏 */}
      <View style={styles.navBar}>
        {/* <View style={{flex: 1}} />
        <Text style={styles.title}>设备通讯</Text>
        <View style={{flex: 1}} /> */}
        <Pressable style={styles.backButton} onPress={() => handleRetry()}>
          <MaterialCommunityIcons name={'chevron-left'} size={24} color="#333" />
        </Pressable>
        <Text style={styles.title}>设备通讯</Text>
      </View>

      <Center flex={1} bg="white" px={6}>
        <Box mt={2} mb={6}>
          {/* <Animated.View
            style={[
              styles.circleOuter,
              {
                transform: [{ scale: breatheAnim }],
              },
            ]}> */}
          <View style={styles.circleInner}>
            <Bluetooth style={styles.icon} />
          </View>
          {/* </Animated.View> */}
        </Box>

        {/* 错误信息 */}
        <Text style={styles.errorText}>设备连接失败，请再次尝试</Text>

        {/* 解决方案链接 */}
        <Pressable onPress={handleViewSolution}>
          <Text style={styles.solution}>
            连接失败怎么办？
            <Text style={styles.solutionLink}>查看解决方案</Text>
          </Text>
        </Pressable>

        {/* 重试按钮 */}
        {/* <Pressable style={styles.retryButton} onPress={handleRetry}>
          <Text style={styles.retryButtonText}>重新尝试</Text>
        </Pressable> */}

        {/* 跳转到wifi选择页面WifiSelection */}
        {/* <Pressable style={styles.wifiButton} onPress={handleWifiSelection}>
          <Text style={styles.wifiButtonText}>重新选择WiFi</Text>
        </Pressable> */}
      </Center>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  // navBar: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  //   justifyContent: 'center',
  //   paddingHorizontal: 16,
  //   paddingVertical: 12,
  //   height: 56,
  // },
  // title: {
  //   fontSize: 18,
  //   fontWeight: '600',
  //   color: '#333',
  //   textAlign: 'center',
  //   lineHeight: 24,
  // },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backButton: {padding: 8,zIndex: 10,},
  title: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
  },
  errorText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '500',
  },
  errorDetail: {
    fontSize: 14,
    color: '#d32f2f',
    fontWeight: '500',
  },
  solution: {
    fontSize: 14,
    color: '#6B7583',
    textAlign: 'left',
    paddingVertical: 12,
    marginLeft: 10,
  },
  solutionLink: {
    fontSize: 14,
    color: '#E51F1C',
    textDecorationLine: 'underline',
    textAlign: 'left',
    marginVertical: 8,
  },

  circleOuter: {
    width: 290,
    height: 290,
    borderRadius: 145,
    backgroundColor: 'rgba(255,240,241,0.3)', // 浅粉色半透明
    justifyContent: 'center',
    alignItems: 'center',
    // opacity: 0.3,
  },
  circleInner: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,240,241,0.7)', // 实心粉色
    justifyContent: 'center',
    alignItems: 'center',
    // opacity: 0.7,
  },
  icon: {
    width: 24, // 增大 SVG 图标的尺寸
    height: 24,
    opacity: 1,
  },
  retryButton: {
    backgroundColor: '#E51F1C',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 16,
  },
  retryButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  wifiButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12,
  },
  wifiButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

export default DeviceConnectionFailed;
