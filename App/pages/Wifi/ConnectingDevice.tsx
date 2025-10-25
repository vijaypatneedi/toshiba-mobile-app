// /**
//  * [BLE]-Connecting · 连接中的等待页
//  * --------------------------------------------------------------
//  * 1) 进入后等待原生连接回调：
//  *    ▸ TYPE_CONNECTED ('2')         —— 连接成功 → Wi‑Fi Scan
//  *    ▸ TYPE_CLOSE_CONNECTED ('3')   —— 失败返回
//  * --------------------------------------------------------------
//  */
// import React, { useEffect, useRef } from 'react';
// import { ActivityIndicator, SafeAreaView, StyleSheet, Text, View, Alert } from 'react-native';
// import { useNavigation, useRoute } from '@react-navigation/native';
// import { onBlufiEvent, requestWifiList, connectBle, XBLUFI_TYPE } from '../../blufi/blufi.service';

// const TAG = '[BLE]-Connecting';

// export default function ConnectingDevice() {
//   const nav = useNavigation<any>();
//   const { params } = useRoute<any>(); // {deviceID,name}
//   const timeoutRef = useRef<NodeJS.Timeout | null>(null);

//   useEffect(() => {
//     // 开始连接设备
//     connectBle(params.deviceID).catch(err => {
//       console.error('连接蓝牙失败:', err);
//       Alert.alert('连接失败', '请确保设备已开启并在范围内', [
//         { text: '返回', onPress: () => nav.goBack() }
//       ]);
//     });

//     // 设置连接超时（15秒）
//     timeoutRef.current = setTimeout(() => {
//       console.log('连接蓝牙超时');
//       Alert.alert(
//           '连接超时',
//           '无法连接到设备，请确保设备已开启并在范围内',
//           [{ text: '返回', onPress: () => nav.goBack() }]
//       );
//     }, 30000);

//     // 监听蓝牙事件
//     const off = onBlufiEvent((evt) => {
//       // 解析事件数据
//       let type, data;
//       if (typeof evt === 'object' && evt !== null) {
//         type = evt.type;
//         data = evt.data;
//       } else {
//         type = arguments[0];
//         data = arguments[1];
//       }

//       console.log(TAG, '收到事件:', type, data);

//       switch (type) {
//         case '2': // XBLUFI_TYPE.TYPE_CONNECTED
//                   // 清除超时定时器
//           if (timeoutRef.current) {
//             clearTimeout(timeoutRef.current);
//             timeoutRef.current = null;
//           }

//           // 连接成功，请求WiFi列表并导航
//           console.log(TAG, '连接成功，请求WiFi列表');
//           requestWifiList();

//           setTimeout(() => {
//             nav.replace('WifiSelection', { device: { id: params.deviceID } });
//           }, 1000);
//           break;

//         case '3': // XBLUFI_TYPE.TYPE_CLOSE_CONNECTED
//                   // 清除超时定时器
//           if (timeoutRef.current) {
//             clearTimeout(timeoutRef.current);
//             timeoutRef.current = null;
//           }

//           console.log(TAG, '连接关闭');
//           Alert.alert('连接失败', '设备连接已断开', [
//             { text: '返回', onPress: () => nav.goBack() }
//           ]);
//           break;

//         default:
//           break;
//       }
//     });

//     return () => {
//       if (off) off();
//       if (timeoutRef.current) {
//         clearTimeout(timeoutRef.current);
//         timeoutRef.current = null;
//       }
//     };
//   }, [nav, params.deviceID]);

//   return (
//       <SafeAreaView style={styles.container}>
//         <View style={styles.wrap}>
//           <ActivityIndicator size="large" color="#E51F1C" />
//           <Text style={[styles.txt,{color: '#333333'}]}>正在连接 {params.name || params.deviceID}</Text>
//         </View>
//       </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
//   wrap: { alignItems: 'center' },
//   txt: { marginTop: 20, fontSize: 16 },
// });