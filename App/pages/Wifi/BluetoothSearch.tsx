import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  Easing,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Platform,
} from 'react-native';
import {Box, Center,Pressable,} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useIsFocused} from '@react-navigation/native';
import BluetoothSVG from '../../static/svg/bluetooth.svg';

import {
  initBlufi,
  startScan,
  stopScan,
  onBlufiEvent,
  XBLUFI_TYPE,
} from '../../blufi/blufi.service';
import {BleManager} from 'react-native-ble-plx';

const TAG = '[BLE]-Search';

// 初始化 BleManager
const manager = new BleManager();


export default function BluetoothSearch() {
  const nav = useNavigation<any>();
  const isFocused = useIsFocused();

  const [deviceList, setDeviceList] = useState([]); // 存储扫描到的蓝牙设备列表
  const [isScanning, setIsScanning] = useState(false); // 控制扫描状态


  // 设备列表
  const [devices, setDevices] = useState<
    Array<{id: string; name: string; rssi?: number; isConnectable?: boolean}>
  >([]);
  const devicesRef = useRef<
    Array<{id: string; name: string; rssi?: number; isConnectable?: boolean}>
  >([]);

  const isActive = useRef(true);

  // 防止重复触发停止事件
  const seenStop = useRef(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  /* ---------- 呼吸动画 ---------- */
  const breatheAnim = useRef(new Animated.Value(0.7)).current;
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(breatheAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(breatheAnim, {
          toValue: 0.7,
          duration: 1500,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [breatheAnim]);

  
  // 开始扫描蓝牙设备
  useEffect(() => {
    // if (!isFocused || Platform.OS !== 'ios') return;

    if (isFocused && !isScanning) {
      setIsScanning(true);
      setDeviceList([]); // 清空设备列表

      initBlufi();

      // 开始扫描
      setTimeout(() => {

      manager.startDeviceScan(null, null, (error, device) => {
        if (error) {
          console.error('扫描出错:', {
            errorCode: error.errorCode,
            message: error.message,
            reason: error.reason,
            deviceInfo: error?.deviceInfo
          });
          const { reason } = error;
          if (reason?.includes('BLUETOOTH_CONNECT')) {
            return {
              title: '缺少蓝牙权限',
              message: '需要BLUETOOTH_CONNECT权限才能获取设备名称',
              action: () => nav.navigate('BluetoothNoDevice')
            };
          }
          
          if (reason?.includes('Location')) {
            return {
              title: '需要位置权限',
              message: 'Android 10+需要位置权限才能扫描蓝牙',
              action: () => nav.navigate('BluetoothNoDevice')
            };
          }
          setIsScanning(false);
          nav.navigate('BluetoothNoDevice'); // 跳转到失败页面
         
          return;
        }

        if (device) {
          // console.log('device',device)
          // 只收集可连接的设备 RLC(H) wifi   Toshiba
          if (device.name!==null && device?.name?.startsWith('RLC(H) wifi')) {
            if (isActive.current) {
              setDeviceList((prevDevices) => {
                const isDuplicate = prevDevices.some((d) => d.id === device.id);
                return isDuplicate ? prevDevices : [...prevDevices, device];
              });
            }
            
          }

        }
      });

    }, 300)

      //   nav.navigate('BluetoothNoDevice'); // 失败界面 测试

      // 设置 10 秒后停止扫描
      setTimeout(() => {
        manager.stopDeviceScan();
        setIsScanning(false);
      }, 10000);
      // setTimeout(() => {
      //   manager.stopDeviceScan();
      //   setIsScanning(false);
      
      //   // 10秒后统一处理跳转逻辑
      //   if (isActive.current) {
      //     console.log('deviceList',deviceList)
      //     if (deviceList.length > 0) {
      //       nav.navigate('BluetoothDeviceList', { deviceList });
      //     } else {
      //       nav.navigate('BluetoothNoDevice');
      //     }
      //   }
      // }, 15000);

    }

    // 清理扫描
    return () => {
      if (isScanning) {
        manager.stopDeviceScan();
        setIsScanning(false);
      }
    };
  }, [isFocused]);


  // 跳转逻辑：2 秒后跳转到设备列表页面
  useEffect(() => {
    let timeoutId:any;
    if (!isScanning && deviceList?.length > 0) {
      // 如果扫描完成且有设备列表，2 秒后跳转
      timeoutId = setTimeout(() => {
        if (isActive.current) {
          nav.navigate('BluetoothDeviceList', { deviceList });
        }
      }, 2000);
    } else if(deviceList?.length===0){
      timeoutId = setTimeout(() => {
        if (isActive.current) {
          nav.navigate('BluetoothNoDevice', ); 
        }
      }, 2000);
    }

    return () => clearTimeout(timeoutId);
  }, [isScanning, deviceList]);

  useEffect(() => {
    isActive.current = true;
    return () => {
      isActive.current = false;
      manager.stopDeviceScan();
      setIsScanning(false);
    };
  }, []);


  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <Pressable style={styles.backButton} onPress={() => {
         isActive.current = false;
         manager.stopDeviceScan();
         setIsScanning(false);
         nav.goBack();
        }}>
          <MaterialCommunityIcons name={'chevron-left'} size={24} color="#000" />
        </Pressable>
        <Text style={styles.title}>连接蓝牙</Text>
      </View>

      <Center flex={1} px={6}>
        <Box mt={8}>
          <Animated.View
            style={[styles.circleOuter, {transform: [{scale: breatheAnim}]}]}>
            <Animated.View style={styles.circleInner}>
              <BluetoothSVG width={100} height={100} />
            </Animated.View>
          </Animated.View>
        </Box>
        <Text style={styles.subtitle}>
          正在搜索附近的蓝牙设备,
        </Text>
        <Text style={styles.subtitle}>请确保蓝牙处于打开状态...</Text>

      </Center>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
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
  subtitle: {
    fontSize: 18,
    color: '#1B1A18',
    textAlign: 'center',
    lineHeight: 32,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
  },
  circleOuter: {
    width: 290,
    height: 290,
    borderRadius: 145,
    backgroundColor: 'rgba(255,240,241,.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleInner: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255,240,241,.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});


