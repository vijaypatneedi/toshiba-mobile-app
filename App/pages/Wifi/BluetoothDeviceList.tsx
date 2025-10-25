/**
 * [BLE]-List · 设备列表页
 * --------------------------------------------------------------
 * Props:  navigation ⟶ { deviceList: [{id,name}] }
 * 1) 支持下拉刷新重新扫描
 * 2) 点击设备 ➜ connectBle() ➜ 跳 DeviceConfirmation
 * --------------------------------------------------------------
 */

import React, {useCallback, useEffect, useState, useRef} from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {Box, Center, HStack, Spinner, Pressable} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useRoute} from '@react-navigation/native';
import Info from '../../static/svg/info.svg';
import {BleManager} from 'react-native-ble-plx';

import {
  onBlufiEvent,
  startScan,
  stopScan,
  connectBle,
  XBLUFI_TYPE,
} from '../../blufi/blufi.service';

const TAG = '[BLE]-List';

// interface Device {
//     id: string;
//     name?: string;
//     localName?: string;
//     rssi?: number;
//     isConnectable?: boolean;
// }

export default function BluetoothDeviceList({route}) {
  const navigation = useNavigation<any>();
  // const { params } = useRoute<any>();
  const {deviceList} = route?.params || {deviceList: []};

  // const [deviceList, setDeviceList] = useState<any>(params?.devices || []);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [connecting, setConnecting] = useState<boolean>(false);
  const [connectedDevices, setConnectedDevices] = useState<string[]>([]);
  const [bluetoothList, setBluetoothList] = useState<any>(
    route?.params?.deviceList || [],
  );
  const [loading, setLoading] = useState(false);
  const [isScanning, setIsScanning] = useState(false); // 控制扫描状态

  const isActive = useRef(true);
  // console.log('deviceList',deviceList)

  // ────────── 监听追加新设备 ──────────
  // useEffect(() => {
  //     const off = onBlufiEvent((event) => {
  //         // 获取事件类型和数据
  //         const type = event?.type;
  //         const data = event?.data;

  //         if (type !== XBLUFI_TYPE.TYPE_GET_DEVICE_LISTS) return;
  //         console.log(TAG, 'event:', { type, data });

  //         // esp-blufi扫描结果的数据格式处理
  //         if (data && data.result === true && Array.isArray(data.data)) {
  //             const newDevices = data.data
  //                 .filter((device) => device)
  //                 .map((device) => ({
  //                     id: device.id || device.deviceId || '',
  //                     name: device.name || '',
  //                     localName: device.localName || '',
  //                     rssi: device.rssi || -100,
  //                     isConnectable: device.isConnectable !== false
  //                 }))
  //                 .filter((d) => d.id);

  //             // 合并设备列表，避免重复
  //             setDeviceList(prev => {
  //                 const combined = [...prev];
  //                 newDevices.forEach((newDev) => {
  //                     if (!combined.some(d => d.id === newDev.id)) {
  //                         combined.push(newDev);
  //                     }
  //                 });
  //                 console.log(TAG, '设备列表 combined:', combined);
  //                 return combined;
  //             });
  //             // 打印设备列表
  //             console.log(TAG, '设备列表:', deviceList);
  //         }
  //     });

  //     // 如果列表为空，尝试重新扫描
  //     if (deviceList.length === 0) {
  //         startScan('').catch(() => {});
  //     }

  //     return () => {
  //         stopScan().catch(() => {});
  //         off();
  //     };
  // }, [deviceList.length]);

  // ────────── 点击连接 ──────────
  // const handleConnect = useCallback(
  //     async (dev:any) => {
  //         console.log(TAG, 'to DeviceConfirmation connectBle →', dev.id);
  //         try {
  //             setSelectedDeviceId(dev.id);
  //             setConnecting(true);
  //             // await connectBle(dev.id, dev.name);
  //             setConnectedDevices(prev => [...prev, dev.id]);
  //             navigation.navigate('DeviceConfirmation', { deviceID: dev.id, name: dev.name });
  //         } catch (e) {
  //             console.warn(e);
  //             setConnecting(false);
  //         }
  //     },
  //     [navigation],
  // );

  // 蓝牙设备管理器
  const manager = new BleManager();

  const handleConnect = async (device: any) => {
    try {
      setSelectedDeviceId(device.id);
      setConnecting(true);

      // // 连接到设备
      // const connectedDevice = await manager.connectToDevice(device.id);
      // console.log('设备已连接:', connectedDevice.name);
      //
      // // 发现服务（可选）
      // await connectedDevice.discoverAllServicesAndCharacteristics();
      // console.log('服务已发现:', connectedDevice.id);
      //
      // // 跳转到目标页面
      // navigation.navigate('DeviceConfirmation', { device: connectedDevice });

      // await connectBle(device.id, device.name);
      setConnectedDevices(prev => [...prev, device.id]);
      // console.log("DeviceConfirmation deviceID:", device.id, "name:", device.name )
      navigation.navigate('DeviceConfirmation', {
        deviceID: device.id,
        name: device.name,
      });
    } catch (error) {
      console.error('连接失败33333:', error);
      Alert.alert('连接失败，请重试');
    } finally {
      setConnecting(false);
      setSelectedDeviceId(null);
    }
  };

  const handlePressSolution = () => {
    // 可以跳转到帮助页面或者显示弹窗
    navigation.navigate('DeviceSolution');
  };

  const refreshBule = () => {
    setLoading(true);
    setTimeout(() => {
      manager.startDeviceScan(null, null, (error, device) => {
        if (error) {
          console.error('扫描出错:', {
            errorCode: error.errorCode,
            message: error.message,
            reason: error.reason,
            deviceInfo: error?.deviceInfo,
          });
          const {reason} = error;
          if (reason?.includes('BLUETOOTH_CONNECT')) {
            return {
              title: '缺少蓝牙权限',
              message: '需要BLUETOOTH_CONNECT权限才能获取设备名称',
              action: () => navigation.navigate('BluetoothNoDevice'),
            };
          }

          if (reason?.includes('Location')) {
            return {
              title: '需要位置权限',
              message: 'Android 10+需要位置权限才能扫描蓝牙',
              action: () => navigation.navigate('BluetoothNoDevice'),
            };
          }
          navigation.navigate('BluetoothNoDevice'); // 跳转到失败页面

          return;
        }

        if (device) {
          // console.log('device',device)
          // 只收集可连接的设备 RLC(H) wifi   Toshiba
          if (device.name !== null && device?.name?.startsWith('RLC(H) wifi')) {
            if (isActive.current) {
              setBluetoothList(prevDevices => {
                const isDuplicate = prevDevices.some(d => d.id === device.id);
                return isDuplicate ? prevDevices : [...prevDevices, device];
              });
              setLoading(false);
            }
          }
        }
      });
    }, 300);

    setTimeout(() => {
      manager.stopDeviceScan();
      setIsScanning(false);
      setLoading(false);
    }, 10000);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 顶部导航栏 */}
      <View style={styles.navBar}>
        {/* 返回按钮 */}
        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
            <View style={styles.iconBox}>
          <MaterialCommunityIcons name="chevron-left" size={24} color="#000" /></View>
        </Pressable>

        {/* 标题 */}
        <Text style={styles.title}>选择设备</Text>
      
          <TouchableOpacity onPress={refreshBule} style={styles.rightButton}>
          <View style={styles.iconBox}>
            <MaterialCommunityIcons name="refresh" size={20} color="#e74c3c" /></View>
          </TouchableOpacity>
        
      </View>

      <Center flex={1} px={4}>
        {loading ? (
          <Box alignItems="center">
            <ActivityIndicator size="large" color="#E51F1C" />
            <Text style={{marginTop: 16, color: '#666'}}>
              正在获取蓝牙列表...
            </Text>
          </Box>
        ) : (
          <>
            <Box w="100%" mb={4}>
              <View style={[styles.view, styles.viewLayout]}>
                <View style={styles.child} />
                <Text style={styles.text2}>请选择需要连接的蓝牙设备</Text>
              </View>
            </Box>

            {/* <Box w="100%"  p={4}>
            <HStack justifyContent="flex-end">
                <TouchableOpacity onPress={refreshBule}>
                <MaterialCommunityIcons
                    name="refresh"
                    size={24}
                    color="#e74c3c"
                />
                </TouchableOpacity>
            </HStack>
        </Box> */}

            <Box w="100%" flex={1} mt={0} bg="#fff" p={4} borderRadius={16}>
              <FlatList
                data={bluetoothList}
                keyExtractor={item => item.id}
                renderItem={({item}) => (
                  <Pressable onPress={() => handleConnect(item)}>
                    <Box
                      p={4}
                      borderBottomWidth={1}
                      borderBottomColor="gray.200">
                      <HStack
                        alignItems="center"
                        space={2}
                        justifyContent="space-between">
                        {/* 蓝牙名称 */}
                        <Text
                          style={styles.deviceName}
                          numberOfLines={1} // 限制为单行
                          ellipsizeMode="tail"
                          textAlignVertical="bottom">
                          {item.name || item.localName || '未知设备'}
                        </Text>

                        <HStack alignItems="center" space={2}>
                          <Text style={styles.deviceStatus}>
                            {
                              selectedDeviceId === item.id && connecting ? (
                                <Spinner color="gray" />
                              ) : (
                                '未连接'
                              )
                              // connectedDevices.includes(item.id) ? (
                              //   '已连接'
                              // ) : (
                              //   '未连接'
                              // )
                            }
                          </Text>
                          <Info style={styles.infoIcon} />
                        </HStack>
                      </HStack>
                    </Box>
                  </Pressable>
                )}
                refreshing={false}
                onRefresh={() => {
                  // setDeviceList([]);
                  startScan('').catch(() => {});
                }}
              />
              {/* )} */}
            </Box>

            <Pressable onPress={handlePressSolution}>
              <Text style={styles.solution}>
                找不到设备或连接失败怎么办？
                <Text style={styles.solutionLink}>查看解决方案</Text>
              </Text>
            </Pressable>
          </>
        )}
      </Center>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    // justifyContent: 'space-between',
    paddingHorizontal: 16,
    // paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    // position: 'relative', 
    height: 64,
  },
  backButton: {
    // padding: 8,
    width: 40,               
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
    textAlign: 'center',
    // position: 'absolute',
    // left: 0,
    // right: 0,
    flex: 1, // 占据中间空间
    includeFontPadding: false,    // 仅 Android 生效
    lineHeight: 64,  
    
  },
  rightButton: {
    // padding: 8,
    width: 40,               
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  iconBox: {
    alignItems: 'center',
    justifyContent: 'center',
    // 如个别图标仍有光学偏移，可微调：
    transform: [{ translateY: 1 }],
  },
  view: {
    height: 40,
  },
  viewLayout: {
    width: '100%',
  },
  child: {
    top: 26,
    left: 10,
    borderRadius: 4,
    backgroundColor: '#FFC7C8',
    width: 215,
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
  subHeader: {
    fontSize: 18,
    color: '#666',
    marginTop: 4,
    fontWeight: '600',
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  deviceStatus: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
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
    textAlign: 'left',
    paddingVertical: 12,
  },
  connectingText: {
    fontSize: 14,
    color: '#666',
  },
  infoIcon: {
    width: 24,
    height: 24,
    marginLeft: 'auto',
  },
});
