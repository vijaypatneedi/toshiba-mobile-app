import React, {useState, useEffect, useRef, useCallback} from 'react';
import {
  StyleSheet,
  View,
  SafeAreaView,
  Platform,
  Modal,
  TouchableOpacity,
  Linking,
  AppState,
  AppStateStatus,
  ToastAndroid,
  NativeEventEmitter,
  NativeModules,
} from 'react-native';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {VStack, Icon, Center, HStack, Box, Text, Pressable} from 'native-base';
import {useSelector, useDispatch} from 'react-redux';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Wifi from '../../static/svg/wifi.svg';
import Four from '../../static/svg/4G.svg';
import Device from '../../static/svg/device.svg';
import {
  PERMISSIONS,
  RESULTS,
  check,
  checkMultiple,
  requestMultiple,
  PermissionStatus,
  checkLocationAccuracy,
} from 'react-native-permissions';
import BleManager from 'react-native-ble-manager';
import IosInfo from '../../static/svg/iosInfo.svg';
import NetInfo, {
  NetInfoState,
  NetInfoSubscription,
} from '@react-native-community/netinfo';
import WifiManager from 'react-native-wifi-reborn';
// import BluetoothStateManager from 'react-native-bluetooth-status';
import DeviceInfo from 'react-native-device-info';

const DeviceSetupScreen = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {personFlag} = useSelector((state: any) => state.Distribution);

  const [appState, setAppState] = useState<AppStateStatus>(
    AppState.currentState,
  );

  const bleManagerEmitter = useRef(
    new NativeEventEmitter(NativeModules.BleManager),
  );
  const bluetoothEnabledRef = useRef(false);

  // 权限状态
  const [permissions, setPermissions] = useState<{
    bluetooth: PermissionStatus;
    location: PermissionStatus;
    wifi: PermissionStatus;
  }>({
    bluetooth: RESULTS.DENIED,
    location: RESULTS.DENIED,
    wifi: RESULTS.GRANTED,
  });

  // 弹窗状态
  const [alertVisible, setAlertVisible] = useState(false);
  const [alertType, setAlertType] = useState<
    'bluetooth' | 'ios_control_center' | 'settings' | 'wifi'
  >('bluetooth');
  const [alertMessage, setAlertMessage] = useState('');

  // 添加网络状态监听器引用
  const netInfoUnsubscribeRef = useRef<NetInfoSubscription | null>(null);

  useEffect(() => {
    if (Platform.OS === 'ios') {
      const bleManagerEmitter = new NativeEventEmitter(
        NativeModules.BleManager,
      );
      BleManager.start({showAlert: false});
      const subscription = bleManagerEmitter.addListener(
        'BleManagerDidUpdateState',
        args => {
          bluetoothEnabledRef.current = args.state === 'on';
        },
      );
      BleManager.checkState();
      return () => subscription.remove();
    }
  }, []);

  // 初始化蓝牙管理器和监听器
  const initializeBluetooth = useCallback(async () => {
    if (Platform.OS === 'ios') {
      try {
        // 确保只初始化一次
        await BleManager.start({showAlert: false});
        console.log('蓝牙管理器初始化成功');

        // 等待状态稳定
        await new Promise(resolve => setTimeout(resolve, 500));

        // 强制检查一次状态
        const state = await BleManager.checkState();
        console.log('初始化后蓝牙状态:', state);
        bluetoothEnabledRef.current = state === 'on';
      } catch (error) {
        console.error('蓝牙初始化失败:', error);
      }
    }
  }, []);

  // 检查权限状态
  const checkPermissionsStatus = useCallback(async () => {
    try {
      if (Platform.OS === 'ios') {
        const iosPermissions = [
          PERMISSIONS.IOS.BLUETOOTH,
          PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
        ];
        const statuses = await checkMultiple(iosPermissions);

        setPermissions({
          bluetooth: statuses[PERMISSIONS.IOS.BLUETOOTH],
          location: statuses[PERMISSIONS.IOS.LOCATION_WHEN_IN_USE],
          wifi: RESULTS.GRANTED,
        });
      } else {
        // Android权限检查
        let androidPermissions: any[] = [];
        if (Number(Platform.Version) >= 31) {
          androidPermissions = [
            PERMISSIONS.ANDROID.BLUETOOTH_SCAN,
            PERMISSIONS.ANDROID.BLUETOOTH_CONNECT,
            PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
          ];
        } else {
          androidPermissions = [PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION];
        }

        const statuses = await checkMultiple(androidPermissions);

        // 处理Android 12+的蓝牙权限
        let bluetoothStatus: PermissionStatus = RESULTS.GRANTED;
        if (Number(Platform.Version) >= 31) {
          const bluetoothScanStatus =
            statuses[PERMISSIONS.ANDROID.BLUETOOTH_SCAN];
          const bluetoothConnectStatus =
            statuses[PERMISSIONS.ANDROID.BLUETOOTH_CONNECT];

          if (
            bluetoothScanStatus !== RESULTS.GRANTED ||
            bluetoothConnectStatus !== RESULTS.GRANTED
          ) {
            bluetoothStatus =
              bluetoothScanStatus === RESULTS.BLOCKED ||
              bluetoothConnectStatus === RESULTS.BLOCKED
                ? RESULTS.BLOCKED
                : RESULTS.DENIED;
          }
        }

        setPermissions({
          bluetooth: bluetoothStatus,
          location: statuses[PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION],
          wifi: RESULTS.GRANTED,
        });
      }
    } catch (error) {
      console.error('检查权限状态失败:', error);
    }
  }, []);

  // 检查服务状态
  const checkServicesStatus = useCallback(async () => {
    try {
      let bluetoothEnabled = false;
      let wifiEnabled = false;
      let wifiConnected = false;

      if (Platform.OS === 'ios') {
        // 先等待一段时间，确保系统状态已更新
        await new Promise(resolve => setTimeout(resolve, 1000));

        // 检查WiFi状态 - 增加重试机制
        const checkWiFiStatus = async () => {
          const netInfo = await NetInfo.fetch();
          console.log('详细WiFi状态:', {
            type: netInfo.type,
            isConnected: netInfo.isConnected,
            isInternetReachable: netInfo.isInternetReachable,
            details: netInfo.details,
            isWifiEnabled: netInfo.type === 'wifi',
            rawState: netInfo,
          });

          // 修改WiFi状态判断逻辑
          let isWifiEnabled = false;
          let isWifiConnected = false;

          if (Platform.OS === 'ios') {
            // 在iOS上，通过多个条件来判断WiFi是否开启
            const details = netInfo.type === 'none';

            const hasDetails =
              details &&
              typeof details === 'object' &&
              Object.keys(details).length > 0;

            // WiFi开启的条件：
            // 1. type为wifi
            // 2. 或者details中包含WiFi相关信息
            // isWifiEnabled = netInfo.type === 'wifi' ||
            //   (details !== null && typeof details === 'object');

            isWifiEnabled = netInfo.type === 'wifi';
            // console.log('hasDetails',hasDetails,isWifiEnabled,netInfo)

            // isWifiEnabled = !!(details && typeof details === 'object');

            // WiFi连接的条件：
            // 必须type为wifi且isConnected为true
            isWifiConnected =
              netInfo.type === 'wifi' && netInfo.isConnected === true;
          } else {
            isWifiEnabled = netInfo.type === 'wifi';
            isWifiConnected =
              netInfo.type === 'wifi' && netInfo.isConnected === true;
          }

          console.log('详细WiFi状态检查:', {
            type: netInfo.type,
            isConnected: netInfo.isConnected,
            details: netInfo.details,
            isWifiEnabled,
            isWifiConnected,
          });

          return {
            isEnabled: isWifiEnabled,
            isConnected: isWifiConnected,
          };
        };

        // 尝试多次检查WiFi状态
        const maxRetries = 3;
        for (let i = 0; i < maxRetries; i++) {
          const status = await checkWiFiStatus();
          wifiEnabled = status.isEnabled;
          wifiConnected = status.isConnected;
          console.log(`第${i + 1}次WiFi检查详细结果:`, {
            wifiEnabled,
            wifiConnected,
            iteration: i + 1,
            maxRetries,
          });

          // 如果已经能确定WiFi状态，就跳出循环
          if (wifiEnabled || i === maxRetries - 1) {
            console.log('已确定WiFi状态，跳出检查循环');
            break;
          }

          if (i < maxRetries - 1) {
            console.log(`等待500ms后进行第${i + 2}次检查`);
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        }

        // 检查蓝牙状态
        bluetoothEnabled = await new Promise<boolean>(resolve => {
          let timeoutId: NodeJS.Timeout;
          let resolved = false;

          const checkBleState = async () => {
            try {
              const state = await BleManager.checkState();
              console.log('检查蓝牙状态结果:', state);
              return state === 'on';
            } catch (error) {
              console.error('检查蓝牙状态失败:', error);
              return false;
            }
          };

          // 先直接检查一次
          checkBleState().then(isEnabled => {
            if (!resolved) {
              resolved = true;
              clearTimeout(timeoutId);
              console.log('直接检查蓝牙状态结果:', isEnabled);
              resolve(isEnabled);
            }
          });

          // 同时监听状态变化
          const subscription = bleManagerEmitter.current.addListener(
            'BleManagerDidUpdateState',
            args => {
              if (!resolved) {
                resolved = true;
                clearTimeout(timeoutId);
                subscription.remove();
                const isEnabled = args.state === 'on';
                console.log('蓝牙状态变化事件:', isEnabled);
                resolve(isEnabled);
              }
            },
          );

          // 设置超时
          timeoutId = setTimeout(() => {
            if (!resolved) {
              resolved = true;
              subscription.remove();
              checkBleState().then(isEnabled => {
                console.log('超时后检查蓝牙状态:', isEnabled);
                resolve(isEnabled);
              });
            }
          }, 2000);
        });

        // 在最终判断前添加状态日志
        console.log('WiFi最终状态:', {
          wifiEnabled,
          wifiConnected,
          shouldShowConnectPrompt: wifiEnabled && !wifiConnected,
        });

        // 先判断WiFi是否开启
        if (!wifiEnabled) {
          console.log('WiFi未开启，显示开启提示');
          // showAlert('ios_control_center', '请在设置中打开蓝牙、wifi、定位');
          showAlert(
            'ios_control_center',
            '请前往【系统设置】->【Wi-Fi】中，找到名为 [您设备的热点名称] 的网络并连接，然后返回本App',
          );
          return;
        }

        // 只有在WiFi已开启但未连接的情况下才提示连接WiFi
        // if (wifiEnabled && !wifiConnected) {
        //   console.log('WiFi已开启但未连接，显示连接提示');
        //   showAlert('ios_control_center', '请先连接WiFi网络再进行配网');
        //   return;
        // }

        console.log('最终检查结果:', {
          bluetoothEnabled,
          wifiEnabled,
          wifiConnected,
          timestamp: new Date().toISOString(),
        });
      } else {
        let wifiSwitchOn = false;
        try {
          wifiSwitchOn = await WifiManager.isEnabled(); // ✅ 可靠判断
        } catch (e) {
          console.warn('检查WiFi开关状态失败:', e);
        }
        // Android状态检查
        const bleState = await BleManager.checkState();
        bluetoothEnabled = bleState === 'on';
        const netInfo = await NetInfo.fetch();

        // wifiEnabled = netInfo.type === 'wifi' 无法判断已开启未连接和未开启
        wifiEnabled = wifiSwitchOn;
        console.log('WiFi enabled66:', wifiEnabled);
        wifiConnected = netInfo.type === 'wifi' && netInfo.isConnected === true;
      }

      // const locationEnabled = permissions.location === RESULTS.GRANTED;

      return {
        bluetoothEnabled,
        // locationEnabled,
        wifiEnabled,
        wifiConnected,
      };
    } catch (error) {
      console.error('检查服务状态失败:', error);
      return {
        bluetoothEnabled: false,
        // locationEnabled: false,
        wifiEnabled: false,
        wifiConnected: false,
      };
    }
  }, []);

  // 显示提示弹窗
  const showAlert = useCallback(
    (
      type: 'bluetooth' | 'ios_control_center' | 'settings' | 'wifi',
      message: string,
    ) => {
      setAlertType(type);
      setAlertMessage(message);
      setAlertVisible(true);
    },
    [],
  );

  // 统一定位校验：系统总开关 + App 授权 + 精准/模糊
  type LocationCheckResult =
    | {ok: true}
    | {
        ok: false;
        reason:
          | 'service_disabled'
          | 'permission_denied'
          | 'accuracy_reduced'
          | 'error';
        message: string;
      };

  const REQUIRE_PRECISE_IOS = true; // 若可以接受“模糊定位(reduced)”，改为 false

  const checkLocationAll =
    useCallback(async (): Promise<LocationCheckResult> => {
      try {
        // 0) 系统定位总开关
        const systemEnabled = await DeviceInfo.isLocationEnabled();
        if (!systemEnabled) {
          return {
            ok: false,
            reason: 'service_disabled',
            message:
              Platform.OS === 'ios'
                ? '需要开启手机系统定位服务，请到"设置 -> 隐私与安全性 -> 定位服务"中开启定位功能'
                : '需要开启手机系统定位服务，请到"设置 -> 隐私 -> 定位服务"中开启定位功能',
          };
        }

        if (Platform.OS === 'ios') {
          // 1) App 定位授权
          const perm = await check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
          if (perm !== RESULTS.GRANTED) {
            return {
              ok: false,
              reason: 'permission_denied',
              message: '需要开启"位置"权限，请到"设置 -> APP -> Toshiba"中授权',
            };
          }

          // 2) 精准/模糊
          const accuracy = await checkLocationAccuracy(); // 'full' | 'reduced' | 'unavailable'
          if (REQUIRE_PRECISE_IOS && accuracy !== 'full') {
            return {
              ok: false,
              reason: 'accuracy_reduced',
              message: '需要开启"精确位置"，请到"设置 -> APP -> Toshiba"中授权',
            };
          }

          return {ok: true};
        } else {
          // ANDROID
          // 1) App 定位权限
          const fine = await check(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);
          if (fine !== RESULTS.GRANTED) {
            return {
              ok: false,
              reason: 'permission_denied',
              message: '需要开启"定位"权限，请到"设置 -> APP -> Toshiba"中授权',
            };
          }

          return {ok: true};
        }
      } catch (e) {
        console.warn('checkLocationAll error:', e);
        return {
          ok: false,
          reason: 'error',
          message: '检测定位服务时发生异常，请稍后重试。',
        };
      }
    }, []);

  // 处理WiFi配网
  const handleWifiSetup = useCallback(async () => {
    try {
      const loc = await checkLocationAll();
      if (!loc.ok) {
        if (Platform.OS === 'ios' && loc.reason === 'service_disabled') {
          showAlert('ios_control_center', '请在设置中打开蓝牙、wifi、定位'); // '需要开启手机系统定位服务，请到"设置 -> 隐私与安全性 -> 定位服务"中开启定位功能'
        } else {
          // App 权限 / 精准位置：跳 App 设置页
          showAlert('settings', loc.message);
        }
        // showAlert('settings', loc.message);
        return;
      }

      await checkPermissionsStatus();
      await initializeBluetooth();

      const handleServiceCheck = async () => {
        const servicesStatus = await checkServicesStatus();
        if (!servicesStatus) {
          console.error('获取服务状态失败');
          return;
        }

        const {bluetoothEnabled, wifiEnabled, wifiConnected} = servicesStatus;
        
        if (Platform.OS === 'ios') {
          // 先检查权限
          console.log('检查iOS权限...');
          const [bluetoothStatus, locationStatus] = await Promise.all([
            check(PERMISSIONS.IOS.BLUETOOTH),
            check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE),
          ]);
          if (bluetoothStatus !== RESULTS.GRANTED) {
            showAlert(
              'settings',
              '程序需要"蓝牙"搜索附近的设备，请到"设置 -> APP -> Toshiba"中授权',
            );
            return;
          }

          if (locationStatus !== RESULTS.GRANTED) {
            showAlert(
              'settings',
              '需要开启"位置"权限，请到"设置 -> APP -> Toshiba"中授权',
            );
            return;
          }

          const accuracy = await checkLocationAccuracy();
          if (accuracy !== 'full') {
            showAlert(
              'settings',
              '需要开启"精确位置"，请到"设置 -> APP -> Toshiba"中授权',
            );
            return;
          }

          // 分别检查蓝牙和WiFi状态
          if (!bluetoothEnabled) {
            showAlert('ios_control_center', '请在设置中打开蓝牙、wifi、定位');
            return;
          }

          if (!wifiEnabled) {
            // showAlert('ios_control_center', '请在设置中打开蓝牙、wifi、定位');
            showAlert(
              'ios_control_center',
              '请前往【系统设置】->【Wi-Fi】中，找到名为 [您设备的热点名称] 的网络并连接，然后返回本App',
            );

            return;
          }
          // 所有检查都通过
          (navigation as any).navigate('BluetoothSearch');
          return;
        }

        if (Platform.OS === 'android') {
          // 1.1 附近的设备权限
          const hasNearbyPermission = await checkNearbyPermission();
          if (!hasNearbyPermission) {
            showAlert(
              'settings',
              '需要开启"附近的设备"权限，请到"设置 -> APP -> Toshiba"中授权',
            );
            return;
          }
          // 1.2 定位权限和精准定位
          const locationCheck = await checkLocationAccuracyAndroid();
  
          // 检查系统定位服务状态
          if (locationCheck.status === 'service_disabled') {
            showAlert('settings', locationCheck.message);
            return;
          }

          if (locationCheck.status !== 'success') {
            showAlert(
              'settings',
              locationCheck.message ||
                '需要开启"定位"并设置为"精准定位"模式，请到"设置 -> APP -> Toshiba"中授权',
            );
            return;
          }
        }

        // 2. 权限检查（蓝牙/定位）
        const hasBluetoothPermission =
          permissions.bluetooth === RESULTS.GRANTED;
        const hasLocationPermission = permissions.location === RESULTS.GRANTED;
        if (!hasBluetoothPermission || !hasLocationPermission) {
          showAlert(
            'settings',
            '程序需要"蓝牙"搜索附近的设备，请到"设置 -> APP -> Toshiba"中授权',
          );
          return;
        }

        // 3. 服务开关检查（所有权限都通过后才判断）
        if (!bluetoothEnabled && hasBluetoothPermission) {
          if (Platform.OS === 'android') {
            showAlert(
              'bluetooth',
              '需要开启蓝牙，才能发现和添加蓝牙设备。现在前往开启？',
            );
          } else {
            showAlert('ios_control_center', '请在设置中打开蓝牙、wifi、定位'); 
            
          }
          return;
        }
        if (!wifiEnabled) {
          if (Platform.OS === 'android') {
            showAlert(
              'wifi',
              '需要开启WIFI，才能检测WIFI网络和配网。现在前往开启？',
            );
          } else {
            // showAlert('ios_control_center', '请在设置中打开蓝牙、wifi、定位');
             // 25.9.22 需求修改 ios wifi打开连接提示文案修改
             showAlert('ios_control_center', '请前往【系统设置】->【Wi-Fi】中，找到名为 [您设备的热点名称] 的网络并连接，然后返回本App');
          }
          return;
        }

        if (
          bluetoothEnabled &&
          // locationEnabled &&
          wifiEnabled &&
          hasBluetoothPermission &&
          hasLocationPermission
        ) {
          (navigation as any).navigate('BluetoothSearch');
          return;
        }
      };

      await handleServiceCheck();
    } catch (error) {
      if (Platform.OS === 'android') {
        ToastAndroid.show('操作失败，请稍后重试', ToastAndroid.SHORT);
      }
    }
  }, [
    checkPermissionsStatus,
    initializeBluetooth,
    checkServicesStatus,
    showAlert,
    navigation,
    permissions.bluetooth,
    permissions.location,
  ]);

  // 初始化和清理
  useEffect(() => {
    let subscription: any;

    const initialize = async () => {
      await initializeBluetooth();
      subscription = bleManagerEmitter.current.addListener(
        'BleManagerDidUpdateState',
        args => {
          bluetoothEnabledRef.current = args.state === 'on';
        },
      );
    };

    initialize();

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  }, [initializeBluetooth]);

  // 监听应用状态变化
  useEffect(() => {
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      if (appState.match(/inactive|background/) && nextAppState === 'active') {
        // 应用从后台回到前台时，重新检查所有状态
        await checkPermissionsStatus();
        await initializeBluetooth();

        // 强制重新检查服务状态
        const servicesStatus = await checkServicesStatus();
      }
      setAppState(nextAppState);
    };

    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange,
    );
    return () => subscription.remove();
  }, [
    appState,
    checkPermissionsStatus,
    initializeBluetooth,
    checkServicesStatus,
  ]);

  // 页面获得焦点时检查状态
  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      const refreshStatus = async () => {
        await checkPermissionsStatus();
        // 也可以在这里强制检查服务状态
        const servicesStatus = await checkServicesStatus();
        if (!cancelled) {
          console.log('页面获得焦点，服务状态:', servicesStatus);
        }
      };
      refreshStatus();
      return () => {
        cancelled = true;
      };
    }, [checkPermissionsStatus, checkServicesStatus]),
  );

  const handle4GSetup = () => {
    if (personFlag) {
      (navigation as any).navigate('atartNetWork');
    } else {
      (navigation as any).navigate('StartNetWork');
    }
  };

  const handleCheckStatus = () => {
    (navigation as any).navigate('CameraScreenWifi');
  };

  const checkNearbyPermission = async () => {
    if (Platform.OS === 'android' && Number(Platform.Version) >= 31) {
      try {
        const scanStatus = await check(PERMISSIONS.ANDROID.BLUETOOTH_SCAN);
        const connectStatus = await check(
          PERMISSIONS.ANDROID.BLUETOOTH_CONNECT,
        );
        console.log('BLUETOOTH_SCAN:', scanStatus);
        console.log('BLUETOOTH_CONNECT:', connectStatus);

        if (
          scanStatus !== RESULTS.GRANTED ||
          connectStatus !== RESULTS.GRANTED
        ) {
          return false;
        }

        if (PERMISSIONS.ANDROID.NEARBY_WIFI_DEVICES) {
          try {
            const nearbyStatus = await check(
              PERMISSIONS.ANDROID.NEARBY_WIFI_DEVICES,
            );
            console.log('NEARBY_WIFI_DEVICES 状态:', nearbyStatus);
            // 允许 unavailable 状态通过
            if (
              nearbyStatus !== RESULTS.GRANTED &&
              nearbyStatus !== RESULTS.UNAVAILABLE
            ) {
              return false;
            }
          } catch (e) {
            console.warn('NEARBY_WIFI_DEVICES 权限检查异常，忽略:', e);
          }
        }

        return true;
      } catch (e) {
        console.warn('checkNearbyPermission 异常:', e);
        return false;
      }
    }
    return true;
  };

  // android定位冗余防护
  const checkLocationAccuracyAndroid = async () => {
    if (Platform.OS === 'android') {
      try {
        // 1. 检查应用定位权限
        const locationStatus = await check(
          PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
        );
        if (locationStatus !== RESULTS.GRANTED) {
          return {
            status: 'permission_denied',
            message: '需要开启"定位"权限，请到"设置 -> APP -> Toshiba"中授权',
          };
        }

        // 2. 系统定位服务开关
        const enabled = await checkSystemLocationService();
        if (!enabled) {
          return {
            status: 'service_disabled',
            message:
              '需要开启手机系统定位服务，请到"设置 -> 隐私 -> 定位服务"中开启定位功能',
          };
        }

        // 3. 定位模式检查
        try {
          if (Number(Platform.Version) >= 29) {
            return {status: 'success', message: ''};
          } else {
            if (NativeModules.LocationModule) {
              const locationMode =
                await NativeModules.LocationModule.getLocationMode();
              if (locationMode !== 0) {
                return {
                  status: 'mode_incorrect',
                  message:
                    '需要设置为"精准位置"模式，请到"设置 -> 隐私 -> 定位服务"中调整',
                };
              }
            }
            return {status: 'success', message: ''};
          }
        } catch (error) {
          console.warn('检查定位模式失败:', error);
          return {status: 'success', message: ''};
        }
      } catch (error) {
        console.error('检查定位精度失败:', error);
        return {status: 'error', message: '检查定位服务时发生错误'};
      }
    }
    return {status: 'success', message: ''};
  };

  // 系统定位服务检测
  const checkSystemLocationService = async (): Promise<boolean> => {
    if (Platform.OS !== 'android') return true;

    try {
      // DeviceInfo 提供了 isLocationEnabled 方法
      const enabled = await DeviceInfo.isLocationEnabled();
      return enabled; // true = 开启，false = 关闭
    } catch (error) {
      console.warn('DeviceInfo 检测定位开关失败:', error);
      return true;
    }
  };

  // 处理弹窗取消按钮
  const handleAlertCancel = () => {
    setAlertVisible(false);
  };

  const handleAlertConfirm = () => {
    setAlertVisible(false);

    if (alertType === 'bluetooth') {
      if (Platform.OS === 'android') {
        // Linking.sendIntent('android.settings.BLUETOOTH_SETTINGS');
        Linking.sendIntent('android.settings.SETTINGS');
      }
    } else if (alertType === 'wifi') {
      if (Platform.OS === 'android') {
        Linking.sendIntent('android.settings.WIFI_SETTINGS');
      } else {
        Linking.openSettings(); // iOS只能跳到APP设置
      }
    } else if (alertType === 'settings') {
      // 根据提示信息判断跳转到哪里
      if (
        alertMessage.includes('位置信息') ||
        alertMessage.includes('定位服务') ||
        alertMessage.includes('系统定位服务')
      ) {
        // 跳转到系统定位设置
        if (Platform.OS === 'android') {
          // 使用标准的定位设置Intent
          Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS').catch(
            () => {
              // 如果失败，尝试打开系统设置主页面
              // Linking.sendIntent('android.settings.SETTINGS');
              Linking.openSettings();
            },
          );
        } else {
          console.log(1111);
          Linking.openSettings();
        }
      } else if (
        alertMessage.includes('高精度定位') ||
        alertMessage.includes('定位模式')
      ) {
        // 跳转到定位模式设置（如果支持）
        if (Platform.OS === 'android') {
          Linking.sendIntent('android.settings.LOCATION_SOURCE_SETTINGS').catch(
            () => {
              // Linking.sendIntent('android.settings.SETTINGS');
              Linking.openSettings();
            },
          );
        } else {
          Linking.openSettings();
        }
      } else {
        // 跳转到应用设置
        Linking.openSettings();
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.pressable}>
        {/* 导航栏 */}
        <View style={styles.navBar}>
          <View style={[styles.navBarSmall, styles.navBarSmallFlexBox]}>
            <View style={styles.leftControl}>
              <Pressable
                style={[styles.pressable1, styles.toggleFlexBox]}
                onPress={() => {
                  if (personFlag === true) {
                    // navigation.navigate('我的', {screen: 'Mine'});
                    // navigation.navigate('HomeMenu');
                    navigation.goBack();
                  } else {
                    // navigation.navigate('Confirm');
                    console.log('7788');
                    // navigation.navigate('HomeMenu');
                    navigation.goBack();
                  }
                }}>
                <MaterialCommunityIcons
                  name={'chevron-left'}
                  color={'#000'}
                  size={24}
                />
              </Pressable>
            </View>
            <View style={styles.text} />
          </View>
        </View>

        {/* 标题 */}
        <View style={styles.contentContainer}>
          <View style={[styles.view, styles.viewLayout]}>
            <View style={styles.child} />
            <Text style={styles.text2}>请选择配网方式</Text>
          </View>

          {/* 配网选项 */}
          <VStack space={6} mt={4} width="100%">
            {/* WIFI配网 */}
            <Pressable style={styles.menuItem} onPress={handleWifiSetup}>
              <HStack alignItems="center" justifyContent="space-between">
                <Wifi style={styles.icon} />
                <Text style={styles.menuText}>WIFI配网</Text>
                <Icon
                  as={MaterialCommunityIcons}
                  name="chevron-right"
                  size={5}
                  color="#999"
                />
              </HStack>
            </Pressable>

            {/* 4G配网 */}
            <Pressable style={styles.menuItem} onPress={handle4GSetup}>
              <HStack alignItems="center" justifyContent="space-between">
                <Four style={styles.icon} />
                <Text style={styles.menuText}>4G配网</Text>
                <Icon
                  as={MaterialCommunityIcons}
                  name="chevron-right"
                  size={5}
                  color="#999"
                />
              </HStack>
            </Pressable>

            {/* 设备状态查看 */}
            {!personFlag && (
              <Pressable style={styles.menuItem} onPress={handleCheckStatus}>
                <HStack alignItems="center" justifyContent="space-between">
                  <Device style={styles.icon} />
                  <Text style={styles.menuText}>设备状态查看</Text>
                  <Icon
                    as={MaterialCommunityIcons}
                    name="chevron-right"
                    size={5}
                    color="#999"
                  />
                </HStack>
              </Pressable>
            )}
          </VStack>
        </View>
      </View>

      {/* 统一的提示弹窗 */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={alertVisible}
        onRequestClose={handleAlertCancel}>
        <Center flex={1} bg="rgba(0,0,0,0.5)">
          <Box bg="white" borderRadius={12} p={6} mx={4} w="90%" maxW={400}>
            <Box mb={4}>
              <Text style={styles.modalTitle}>提示</Text>
            </Box>

            {alertType === 'ios_control_center' ? (
              <View style={styles.controlCenterContainer}>
                <Text style={styles.message}>{alertMessage}</Text>
                {/* ios定位是否需要图片 */}
                <Box mt={4} p={4} bg="#f5f5f5" borderRadius={8}>
                  <IosInfo />
                </Box>
              </View>
            ) : (
              <Text style={styles.message}>{alertMessage}</Text>
            )}

            <Box mt={6}>
              <View style={styles.modalFooter}>
                {alertType !== 'ios_control_center' ? (
                  <TouchableOpacity
                    style={[styles.footerButton, styles.cancelButton]}
                    onPress={handleAlertCancel}>
                    <Text style={styles.buttonCancel}>取消</Text>
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity
                  style={[styles.footerButton, styles.confirmButton]}
                  onPress={handleAlertConfirm}>
                  <Text style={styles.buttonText}>
                    {/* {alertType === 'ios_control_center' ? '确定' : 
                     alertType === 'bluetooth' ? '确定' : 
                     alertType === 'settings' ? '确定' : 
                     ''} */}
                    确定
                  </Text>
                </TouchableOpacity>
              </View>
            </Box>
          </Box>
        </Center>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  pressable: {
    flex: 1,
    backgroundColor: '#fff',
  },
  navBar: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  navBarSmall: {
    flex: 1,
  },
  navBarSmallFlexBox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftControl: {
    alignItems: 'flex-start',
  },
  pressable1: {
    padding: 8,
    zIndex: 10,
  },
  toggleFlexBox: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    flex: 1,
    textAlign: 'center',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  view: {
    position: 'relative',
  },
  viewLayout: {
    height: 32,
    marginBottom: 24,
  },
  child: {
    top: 20,
    left: 10,
    borderRadius: 4,
    backgroundColor: '#FFC7C8',
    width: 154,
    height: 8,
    position: 'absolute',
  },
  text2: {
    color: '#1b1a18',
    fontFamily: 'PingFang SC',
    fontSize: 20,
    textAlign: 'left',
    fontWeight: '500',
    lineHeight: 32,
    left: 10,
    top: 0,
    position: 'absolute',
  },
  menuItem: {
    backgroundColor: '#F5F7FA',
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  menuText: {
    flex: 1,
    marginLeft: 0,
    fontSize: 16,
    color: '#333',
  },
  icon: {
    width: 24,
    height: 24,
    marginRight: 16,
    marginLeft: 10,
  },
  modalTitle: {
    fontFamily: 'PingFang SC',
    fontSize: 18,
    fontWeight: '600',
    color: '#252A32',
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    lineHeight: 24,
    color: '#252A32',
    fontWeight: '500',
  },
  controlCenterContainer: {
    alignItems: 'center',
  },
  controlCenterHint: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
    marginRight: 8,
    borderRadius: 24,
  },
  confirmButton: {
    backgroundColor: '#e74c3c',
    marginLeft: 8,
    borderRadius: 24,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonCancel: {
    color: '#141923',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DeviceSetupScreen;
