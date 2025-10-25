import React, { useEffect, useState } from 'react';
import {
    StyleSheet, View, Text, FlatList, Pressable, SafeAreaView,
    Modal, TextInput, Alert, TouchableOpacity, ActivityIndicator,
    DeviceEventEmitter, NativeModules,
} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { Box, Center, HStack } from 'native-base';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import Lock from '../../static/svg/lock.svg';
import Wifi from '../../static/svg/wifi1.svg';

const { BlufiModule } = NativeModules;

/* ---------- 类型 ---------- */
interface BleDevice { id:string; name?:string }
interface WifiItem  { ssid:string; rssi:number }
interface Props { route:{ params:{ device:BleDevice } } }

/* ---------- 组件 ---------- */
const WifiSelection = ({ route }: Props) => {
    const { device } = route.params;
    const mac = device.id;                           // 蓝牙 MAC
    const nav = useNavigation();
    const isFocused = useIsFocused();

    /* ---------- State ---------- */
    const [wifiList, setWifiList] = useState<WifiItem[]>([]);
    const [loading,  setLoading]  = useState(false);
    const [selected, setSelected] = useState<string|null>(null);
    const [pwd,      setPwd]      = useState('');
    const [showModal,setShowModal]= useState(false);

    /* ---------- Native 事件监听 ---------- */
    useEffect(() => {
        const ready = DeviceEventEmitter.addListener('onGattPrepared', () => {
            console.log('[JS] Gatt ready → start scan');
            BlufiModule.requestWifiScan();
        });
        const list  = DeviceEventEmitter.addListener('onWifiList', (e:any) => {
            console.log('[JS] WiFi list recv', e);
            setWifiList(e.list as WifiItem[]);
            setLoading(false);
        });
        const err   = DeviceEventEmitter.addListener('onBlufiError', (e:any) => {
            console.log('[JS] Blufi error', e);
            Alert.alert('错误', `code=${e.code}`);
            setLoading(false);
        });
        const cfg   = DeviceEventEmitter.addListener('onConfigureResult', (e:any) => {
            console.log('[JS] Configure result', e);
            e.status === 0
                ? Alert.alert('配网成功', '模组正在联网…')
                : Alert.alert('配网失败', `status=${e.status}`);
        });
        return () => { ready.remove(); list.remove(); err.remove(); cfg.remove(); };
    }, []);

    /* ---------- 进入页面时连接 ---------- */
    useEffect(() => {
        if (!isFocused) return;
        (async () => {
            console.log('[JS] connect →', mac);
            setLoading(true);
            try { await BlufiModule.connect(mac); }
            catch (e:any) {
                Alert.alert('失败', e.message || String(e));
                setLoading(false);
            }
        })();
    }, [isFocused, mac]);

    /* ---------- 用户交互 ---------- */
    const onSelect  = (ssid:string) => { setSelected(ssid); setPwd(''); setShowModal(true); };
    const onConfirm = async () => {
        if (!selected) return;
        try {
            setShowModal(false);
            console.log('[JS] configureWifi →', selected);
            await BlufiModule.configureWifi(selected, pwd);
        } catch (e:any) {
            Alert.alert('失败', e.message || String(e));
        }
    };

    /* ---------- UI ---------- */
    return (
        <SafeAreaView style={styles.container}>
            {/* 顶栏 */}
            <View style={styles.navBar}>
                <Pressable onPress={() => nav.goBack()}>
                    <MaterialCommunityIcons name="chevron-left" size={24}/>
                </Pressable>
                <Text style={styles.title}>连接 Wi‑Fi</Text>
            </View>

            {/* 列表 / 加载中 */}
            <Center flex={1} px={4}>
                {loading
                    ? <ActivityIndicator size="large"/>
                    : <Box w="100%" flex={1} bg="#fff" p={4} borderRadius={16}>
                        <FlatList
                            data={wifiList}
                            keyExtractor={item => item.ssid}
                            renderItem={({item}) => (
                                <Pressable onPress={() => onSelect(item.ssid)}>
                                    <Box
                                        p={4} borderBottomWidth={1} borderBottomColor="#eee"
                                        flexDir="row" justifyContent="space-between" alignItems="center"
                                    >
                                        <Text style={styles.wifiName}>{item.ssid}</Text>
                                        <HStack space={2} alignItems="center">
                                            <Text style={{fontSize:12,color:'#666'}}>{item.rssi}</Text>
                                            <Lock width={20} height={20}/>
                                            <Wifi width={20} height={20}/>
                                        </HStack>
                                    </Box>
                                </Pressable>
                            )}
                        />
                    </Box>}
            </Center>

            {/* 密码弹窗 */}
            <Modal visible={showModal} transparent animationType="slide">
                <View style={styles.modalWrap}>
                    <View style={styles.modalBox}>
                        <Text style={styles.modalTitle}>{selected}</Text>
                        <TextInput
                            value={pwd} onChangeText={setPwd} placeholder="请输入密码"
                            secureTextEntry style={styles.input}
                        />
                        <HStack mt={4} space={3}>
                            <TouchableOpacity style={[styles.btn,styles.btnGray]} onPress={()=>setShowModal(false)}>
                                <Text>取消</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.btn,styles.btnRed]} onPress={onConfirm}>
                                <Text style={{color:'#fff'}}>连接</Text>
                            </TouchableOpacity>
                        </HStack>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

/* ---------- 样式 ---------- */
const styles = StyleSheet.create({
    container:{flex:1,backgroundColor:'#fff'},
    navBar:{flexDirection:'row',alignItems:'center',padding:16},
    title:{flex:1,textAlign:'center',fontSize:18,fontWeight:'600'},
    wifiName:{fontSize:16,flexShrink:1},
    modalWrap:{flex:1,justifyContent:'center',alignItems:'center',backgroundColor:'rgba(0,0,0,.4)'},
    modalBox:{width:'80%',backgroundColor:'#fff',borderRadius:12,padding:20},
    modalTitle:{fontSize:18,fontWeight:'bold',marginBottom:12,textAlign:'center'},
    input:{borderWidth:1,borderColor:'#ccc',borderRadius:8,padding:12,marginTop:8},
    btn:{flex:1,padding:14,borderRadius:8,alignItems:'center'},
    btnGray:{backgroundColor:'#eee'}, btnRed:{backgroundColor:'#e74c3c'},
});

export default WifiSelection;