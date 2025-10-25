/**
 * [BLE]-WiFi · 配网页
 * --------------------------------------------------------------
 * 1) 聚焦即 requestWifiList()          —— 写 0x24
 * 2) TYPE_CONNECT_NEAR_ROUTER_LISTS('5') → 展示列表
 * 3) 用户输入密码 sendWifiConfig()
 * 4) TYPE_CONNECT_ROUTER_RESULT('4')     → 成功/失败提示
 * --------------------------------------------------------------
 */

import React, {useEffect, useState, useRef, useMemo} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  BackHandler,
  Platform,
} from 'react-native';
import {Box, Center, HStack, Icon, Input, Pressable} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  useIsFocused,
  useNavigation,
  useRoute,
  useFocusEffect,
} from '@react-navigation/native';
import {
  onBlufiEvent,
  requestWifiList,
  sendWifiConfig,
  XBLUFI_TYPE,
  isDeviceConnected,
  connectBle,
  sendCustomData,
} from '../../blufi/blufi.service';
import Lock from '../../static/svg/lock.svg';
import WifiOrigin from '../../static/svg/wifiOrigin.svg';
import Info from '../../static/svg/info.svg';
import Wifi0 from '../../static/svg/wifi-0.svg';
import Wifi1 from '../../static/svg/wifi-1.svg';
import Wifi2 from '../../static/svg/wifi-2.svg';
import Wifi3 from '../../static/svg/wifi-3.svg';
import Wifi4 from '../../static/svg/wifi-4.svg';

const TAG = '[BLE]-WiFi';

interface Wifi {
  ssid: string;
  rssi: number;
}

export default function WifiSelection() {
  const nav = useNavigation<any>();
  const isFocused = useIsFocused();
  const {params} = useRoute<any>();

  const deviceId = params?.device?.id;
  const deviceName = params?.device?.name;

  const [list, setList] = useState<Wifi[]>([]);
  const [loading, setLoading] = useState(false);
  const [sel, setSel] = useState<string>();
  const [pwd, setPwd] = useState('');
  const [show, setShow] = useState(false);
  const [passwordShow, setPasswordShow] = useState(true);
  const [pwdInput, setPwdInput] = useState('');
  const [inputName, setInputName] = useState('');
  const [inputShow, setInputShow] = useState(false);
  const [retry, setRetry] = useState(0); // 重试计数

  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  // ────────── 事件监听 ──────────
  useEffect(() => {
    // 修改事件处理函数，处理不同类型的事件对象
    const handleBlufiEvent = (event: {type: any; data: any} | null) => {
      // 确保event是对象格式
      let eventType, eventData;

      if (typeof event === 'object' && event !== null) {
        // 对象格式，直接使用type和data属性
        eventType = event.type;
        eventData = event.data;
      } else {
        // 旧格式或其他格式，暂不处理
        return;
      }

      switch (eventType) {
        case XBLUFI_TYPE.TYPE_CONNECT_NEAR_ROUTER_LISTS:
          if (eventData && Array.isArray(eventData.list)) {
            const processedList = eventData.list.map(
              (wifi: {rssi: number}) => ({
                ...wifi,
                rssi: wifi.rssi > 100 ? -(256 - wifi.rssi) : wifi.rssi,
              }),
            );

            setList(processedList);
          } else if (eventData && eventData.SSID) {
            // 单个WiFi信息格式
            const newWifi = {
              // auth: eventData.auth,
              ssid: eventData.SSID,
              rssi:
                eventData.rssi > 100 ? -(256 - eventData.rssi) : eventData.rssi,
            };

            setList(prev => {
              const idx = prev.findIndex(i => i.ssid === newWifi.ssid);
              if (idx >= 0) {
                const clone = [...prev];
                clone[idx] = {...clone[idx], rssi: newWifi.rssi};
                return clone;
              }
              return [...prev, newWifi]; 
            });
          }
          setLoading(false);
          break;

        // 连接状态事件，可以用来更新连接状态UI
        case '-2': // 蓝牙连接状态变化
          if (eventData) {
            let statusData = eventData;

            if (typeof eventData === 'string') {
              try {
                statusData = JSON.parse(eventData);
              } catch (e) {
                console.error(TAG, '解析状态数据失败:', e);
              }
            }

            // 状态为0表示已连接，可以尝试重新请求WiFi列表
            if (statusData.status === 0 && loading && list.length === 0) {
              console.log(TAG, '蓝牙连接成功，准备重试获取WiFi列表');
              // 延迟一秒后重试
              setTimeout(() => refreshWifiList(), 1000);
            }
          }
          break;

        default:
          break;
      }
    };

    const off = onBlufiEvent(handleBlufiEvent);
    return off;
  }, [nav, loading, list]);

  useEffect(() => {
    if (!isFocused) return;
    const tryGetWifiList = async () => {
      try {
        setLoading(true);
        if (retry === 0) setList([]);

        // 检查设备是否连接
        const deviceId = params?.device?.id;

        if (!deviceId) {
          throw new Error('没有设备ID');
        }
        // 使用服务层的方法检查连接状态
        const connected = await isDeviceConnected(deviceId);

        if (!connected) {
          // 尝试连接设备
          const success = await connectBle(deviceId, params?.device?.name);
          if (!success) {
            throw new Error('连接设备失败');
          }

          // 连接后延迟一下，让设备准备好
          await new Promise(r => setTimeout(r, 1500));

          // 再次检查连接状态
          const recheck = await isDeviceConnected(deviceId);
          if (!recheck) {
            throw new Error('设备连接状态检查失败');
          }
        }

        // 请求WiFi列表
        await requestWifiList(deviceId);

        // 设置超时
        setTimeout(() => {
          setLoading(prevLoading => {
            if (prevLoading && list.length === 0) {
              // 超时但自动重试
              if (retry < 2) {
                console.log(TAG, `WiFi列表请求超时，自动重试 (${retry + 1}/3)`);
                setRetry(retry + 1);
                tryGetWifiList();
                return true;
              } else {
                nav.navigate('DeviceConnectionFailed', {
                  device: {
                    id: params?.deviceId,
                    name: params?.deviceName,
                  },
                  sn: params?.sn,
                });
                return false;
              }
            }
            return prevLoading;
          });
        }, 20000); // 设置20秒超时
      } catch (e) {
        nav.navigate('DeviceConnectionFailed', {
          device: {
            id: params?.deviceId,
            name: params?.deviceName,
          },
          sn: params?.sn,
        });
      }
    };

    tryGetWifiList();
  }, [isFocused, retry]);

  useEffect(() => {
    refreshWifiList();
  }, []);

  // ────────── 发送配置 ──────────
  const onConfirm = async () => {
    // setLoading(true);
    if (!sel) return;
    try {
      setShow(false);
      await sendWifiConfig(sel, pwd, params?.device?.id);
      await nav.navigate('DeviceLoading', {
        deviceId: params?.device?.id,
        deviceName: params?.device?.name,
        sn: params?.sn,
      });
    } catch (e: any) {
      setLoading(false);
    }
  };

  const onConfirmInput = async () => {
    // setLoading(true);
    if (!inputName) return;
    if (!pwdInput) return;
    try {
      setInputShow(false);
      await sendWifiConfig(inputName, pwdInput, params?.device?.id);
      await nav.navigate('DeviceLoading', {
        deviceId: params?.device?.id,
        deviceName: params?.device?.name,
        sn: params?.sn,
      });
    } catch (e: any) {
      setLoading(false);
    }
  };

  // 手动刷新WiFi列表
  const refreshWifiList = async () => {
    try {
      setLoading(true);
      setList([]);
      setRetry(0);
      await requestWifiList(params?.device?.id);
    } catch (e) {
      setLoading(false);
      Alert.alert('刷新失败', String(e));
    }
  };

  // 根据RSSI值获取对应图标
  const getRssiIcon = (rssi: number) => {
    // rssi是负数，值越小信号越弱
    const absRssi = Math.abs(rssi);
    if (absRssi < 50) return 4;
    if (absRssi < 60) return 3;
    if (absRssi < 70) return 2;
    if (absRssi < 80) return 1;
    return 0;
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 顶栏 */}
      <View style={styles.navBar}>
        <Pressable style={styles.backButton} onPress={() => nav.goBack()}>
          <View style={styles.iconBox}>
            <MaterialCommunityIcons
              name="chevron-left"
              size={24}
              color="#000"
            />
          </View>
        </Pressable>
        <Text style={styles.title}>连接 Wi‑Fi</Text>
        <TouchableOpacity onPress={refreshWifiList} style={styles.rightButton}>
          <View style={styles.iconBox}>
            <MaterialCommunityIcons name="refresh" size={20} color="#e74c3c" />
          </View>
        </TouchableOpacity>
      </View>

      {/* 列表 / 加载 */}
      <Center flex={1} px={4}>
        {loading ? (
          <Box alignItems="center">
            <ActivityIndicator size="large" color="#E51F1C" />
            <Text style={{marginTop: 16, color: '#666'}}>
              正在获取 Wi-Fi 列表...
            </Text>
          </Box>
        ) : (
          <Box w="100%" flex={1} bg="#fff" p={4} borderRadius={16}>
            <FlatList
              data={list}
              keyExtractor={(item, index) => item?.ssid + index}
              renderItem={({item}) => {
                // const isOther = item?.flag || list?.length === 0;
                const level = getRssiIcon(item?.rssi);
                let WifiIcon;
                switch (level) {
                  case 4:
                    WifiIcon = Wifi4;
                    break;
                  case 3:
                    WifiIcon = Wifi3;
                    break;
                  case 2:
                    WifiIcon = Wifi2;
                    break;
                  case 1:
                    WifiIcon = Wifi1;
                    break;
                  default:
                    WifiIcon = Wifi0;
                    break;
                }
                return (
                  <>
                    <Pressable
                      onPress={() => {
                        setSel(item?.ssid);
                        setPwd('');
                        setShow(true);
                      }}>
                      <HStack
                        py={3}
                        borderBottomWidth={1}
                        borderBottomColor="#eee"
                        justifyContent="space-between">
                        <Text
                          style={{
                            fontSize: 16,
                            flexShrink: 1,
                            color: '#333',
                          }}>
                          {item?.ssid}
                        </Text>
                        <HStack alignItems="center">
                          <Lock style={styles.iconStyle} />
                          <WifiIcon style={styles.iconStyle} />
                          <Info style={styles.iconStyle} />
                        </HStack>
                      </HStack>
                    </Pressable>
                  </>
                );
              }}
              ListEmptyComponent={
                <Pressable
                  onPress={() => {
                    setInputName('');
                    setPwdInput('');
                    setInputShow(true);
                  }}>
                  <HStack py={3} justifyContent="space-between">
                    <Text style={{fontSize: 16, color: '#333'}}>其他...</Text>
                  </HStack>
                </Pressable>
              }
              ListFooterComponent={
                <Pressable
                  onPress={() => {
                    setInputName('');
                    setPwdInput('');
                    setInputShow(true);
                  }}>
                  <HStack
                    py={3}
                    // borderTopWidth={1}
                    // borderTopColor="#eee"
                    justifyContent="space-between">
                    <Text style={{fontSize: 16, color: '#333'}}>其他...</Text>
                  </HStack>
                </Pressable>
              }
            />
          </Box>
        )}
      </Center>

      {/* 密码弹窗 */}
      <Modal visible={show} transparent animationType="slide">
        <View style={styles.modalMask}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Pressable
                onPress={() => setShow(false)}
                style={styles.closeButton}>
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color="#141923"
                />
              </Pressable>
              <Text style={[styles.modalTitle]}>输入密码</Text>
              <View style={styles.headerSpacer} />
            </View>

            <View style={styles.modalContent}>
              <View style={styles.wifiInfoContainer}>
                <Text style={styles.wifiName}>{sel}</Text>
                <View style={styles.iconContainer}>
                  <Lock style={styles.iconStyle} />
                  <WifiOrigin style={styles.iconStyle} />
                  <Info style={styles.iconStyle} />
                </View>
              </View>

              <TextInput
                placeholder="请输入密码"
                // secureTextEntry={false}
                value={pwd}
                onChangeText={setPwd}
                style={[styles.inputField, {color: '#A1A09F'}]}
                placeholderTextColor="#A1A09F"
              />

              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={[styles.footerButton, styles.cancelButton]}
                  onPress={() => setShow(false)}>
                  <Text style={styles.buttonCancel}>取消</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.footerButton, styles.confirmButton]}
                  onPress={onConfirm}>
                  <Text style={styles.buttonText}>确定</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
      {/* 其他网络 */}
      <Modal visible={inputShow} transparent animationType="slide">
        <View style={styles.modalMask}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Pressable
                onPress={() => setInputShow(false)}
                style={styles.closeButton}>
                <MaterialCommunityIcons
                  name="close"
                  size={24}
                  color="#141923"
                />
              </Pressable>
              <Text style={[styles.modalTitle]}>其他网络</Text>
              <View style={styles.headerSpacer} />
            </View>

            <View style={styles.modalContent}>
              <View style={styles.wifiInfoContainer}>
                <Text style={styles.wifiName}>网络名称</Text>
              </View>

              <TextInput
                placeholder="请输入"
                // secureTextEntry={false}
                value={inputName}
                onChangeText={setInputName}
                style={[styles.inputField, {color: '#A1A09F'}]}
                placeholderTextColor="#A1A09F"
              />

              <View style={[styles.wifiInfoContainer, {marginTop: 16}]}>
                <Text style={styles.wifiName}>密码</Text>
              </View>
              <Input
                h={52}
                mt="1"
                rounded={14}
                backgroundColor="#fff"
                type={passwordShow ? 'password' : 'text'}
                placeholder="请输入"
                // secureTextEntry={false}
                value={pwdInput}
                onChangeText={setPwdInput}
                 variant="rounded"
                    // style={styles.inPutStyle}
                    _focus={{
                      borderColor: '#002EFF', // 输入时边框颜色
                    }}
                    _input={{
                      fontSize: 16,
                      fontFamily: 'PingFang SC',
                      color: '#313131',
                      paddingLeft: 4,
                    }}
                placeholderTextColor="#A1A09F"
                InputRightElement={
                      <Pressable onPress={() => setPasswordShow(!passwordShow)}>
                        <Icon
                          as={
                            <MaterialCommunityIcons
                              name={
                                passwordShow ? 'eye-off-outline' : 'eye-check-outline'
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

              <View style={styles.modalFooter}>
                <TouchableOpacity
                  style={[styles.footerButton, styles.cancelButton]}
                  onPress={() => setInputShow(false)}>
                  <Text style={styles.buttonCancel}>取消</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.footerButton, styles.confirmButton]}
                  onPress={onConfirmInput}>
                  <Text style={styles.buttonText}>确定</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1},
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
  title: {
    // position: 'absolute',
    // left: 0,
    // right: 0,
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
    flex: 1,
    includeFontPadding: false, // 仅 Android 生效
    lineHeight: 64,
  },
  backButton: {
    // padding: 8,
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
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
    transform: [{translateY: 1}],
  },
  modalMask: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,.4)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },

  // 新Modal样式 - 占70%高度
  modalContainer: {
    width: '100%',
    height: '70%',
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
    flex: 1,
    textAlign: 'center',
  },
  modalContent: {
    flex: 1,
    marginBottom: 20,
  },
  wifiName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#141923',
    flex: 1,
  },
  inputField: {
    borderWidth: 1,
    borderColor: '#D0D5DB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#fff',
    marginTop: 8,
    fontWeight: '500',
    color: '#A1A09F',
    ...Platform.select({
      android: {
        paddingVertical: 12, // Android减少垂直padding
        textAlignVertical: 'center', // Android文本垂直居中
      },
    }),
  },
  modalFooter: {
    marginTop: 32,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  footerButton: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 24,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#E3E8EF',
  },
  confirmButton: {
    backgroundColor: '#E51F1C',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  buttonCancel: {
    color: '#141923',
    fontWeight: '600',
    fontSize: 16,
  },

  closeButton: {
    // padding: 4,
    paddingBottom: 8,
    position: 'absolute',
    left: 0,
    zIndex: 1,
  },
  headerSpacer: {
    width: 32,
  },
  wifiInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 6,
    paddingRight: 6,
    // marginBottom: 16,
    // paddingBottom: 16,
    // borderBottomWidth: 1,
    // borderBottomColor: '#F0F0F0',
  },
  iconContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconStyle: {
    width: 20,
    height: 20,
    marginLeft: 8,
  },
});
