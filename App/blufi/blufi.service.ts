/**
 * blufi.service.ts
 * ------------------------------------------------------------
 * [BLE]-Svc · 统一封装 xBlufi 与 BleManager 相关操作
 * ------------------------------------------------------------
 */
import BleManager from 'react-native-ble-manager';
import xBlufi from './xBlufi';
import {Platform, NativeModules, NativeEventEmitter} from 'react-native';

/* ---------- 常量 ---------- */
export const XMQTT_SYSTEM = {
    ReactNative: 0,
    WeChat: 1,
    Alipay: 2,
};

export const XBLUFI_TYPE = {
    TYPE_STATUS_CONNECTED: '-2', /// 设备连接状态回调
    TYPE_CLOSE_CONNECTED: '-1', ///主动关闭连接
    TYPE_CONNECTED: '0', //主动连接
    TYPE_GET_DEVICE_LISTS: '1', //发现设备列表回调
    TYPE_INIT_ESP32_RESULT: '2',
    TYPE_RECIEVE_CUSTON_DATA: '3', //接收到自定义数据
    TYPE_CONNECT_ROUTER_RESULT: '4',
    TYPE_CONNECT_NEAR_ROUTER_LISTS: '5',
    TYPE_CONNECT_ROUTER_SEND_END: '8', // 发送wifi数据结束
    TYPE_GET_DEVICE_LISTS_START: '41', //发现设备列表回调开始
    TYPE_GET_DEVICE_LISTS_STOP: '42', //停止发现设备列表回调
    TYPE_GET_DEVICE_VERSION: '45', //获取设备版本
    TYPE_GET_DEVICE_STATE: '46', //获取设备状态
};

export const OnFireEvent = {
    EVENT_START_DISCONORY: '0', //蓝牙状态事件 发现设备
    EVENT_CONNECT_DISCONNECT: '1', //通知连接或断开蓝牙
    EVENT_NOFITY_INIT_ESP32: '3', //通知获取蓝牙设备的服务uuid列表等初始化工作
    ENENT_ALL: '6',
    EVENT_NOFITY_SEND_ROUTER_SSID_PASSWORD: '50', //通知发送路由器的ssid和password
    EVENT_NOFITY_SEND_CUSTON_DATA: '51', //通知发送自定义数据
    EVENT_NOFITY_SEND_GET_ROUTER_SSID: '52', //获取周围的SSID
    EVENT_NOFITY_SEND_GET_STATE: '60', //获取wifi状态
    EVENT_NOFITY_SEND_GET_VERSION: '80', //获取版本
};

/* ---------- 连接状态跟踪 ---------- */
// 保存当前连接状态
let _isConnected = false;
let _connectedDeviceId = '';

// 更新连接状态的函数
export function updateConnectionState(isConnected: boolean, deviceId: string = '') {
    console.log('[BLE]-Svc', 'updateConnectionState →', isConnected, deviceId);
    _isConnected = isConnected;

    if (isConnected) {
        _connectedDeviceId = deviceId;
    } else if (!isConnected && (deviceId === '' || deviceId === _connectedDeviceId)) {
        _connectedDeviceId = '';
    }
}

/**
 * 判断设备是否已连接
 * @param deviceId 设备ID
 */
export async function isDeviceConnected(deviceId: string) {
    console.log("[BLE]-Svc", 'isDeviceConnected:', deviceId);

    // 直接使用BleManager检查实际连接状态
    try {
        const isConnected = await BleManager.isPeripheralConnected(deviceId);
        // 更新内部状态以保持同步
        if (_isConnected !== isConnected || (_connectedDeviceId !== deviceId && isConnected)) {
            updateConnectionState(isConnected, isConnected ? deviceId : '');
        }
        return isConnected;
    } catch (error) {
        console.error("[BLE]-Svc", '连接状态检查失败:', error);
        return false;
    }
}

/* ---------- 初始化（App 启动一次即可） ---------- */
let inited = false;

export function initBlufi() {
    if (inited) return;
    console.log('[BLE]-Svc', 'initBlufi');
    // 初始化 BleManager（扫描 / 监听系统蓝牙状态）
    BleManager.start({showAlert: false});
    // 初始化 xBlufi
    xBlufi.initXBlufi(XMQTT_SYSTEM.ReactNative, {});
    inited = true;
}

/* ---------- BluFi 设备消息监听 ---------- */
/**
 * 监听 BluFi 原生上报的各类消息（包含 TYPE_GET_DEVICE_LISTS 等）
 */
export function onBlufiEvent(fn: any) {
    console.log('[BLE]-Svc', 'add listener');
    xBlufi.listenDeviceMsgEvent(true, fn);
    return () => {
        console.log('[BLE]-Svc', 'remove listener');
        xBlufi.listenDeviceMsgEvent(false, fn);
    };
}

/* ---------- 扫描命令 ---------- */
/** 开始扫描 */
export async function startScan(filter = '') {
    console.log('[BLE]-Svc', 'startScan', filter);
    await xBlufi.notifyStartDiscoverBle({isStart: true, filter});
}

/** 停止扫描 */
export async function stopScan() {
    console.log('[BLE]-Svc', 'stopScan');
    await xBlufi.notifyStartDiscoverBle({isStart: false});
}

/* ---------- 连接 / 断开 ---------- */
/** 连接设备 */
/** 连接设备 */
export async function connectBle(id: string, name?: string) {
    console.log('[BLE]-Svc', 'connectBle →', id, ',name:', name);

    try {
        // // 检查连接状态
        // if (_isConnected && _connectedDeviceId === id) {
        //     console.log('[BLE]-Svc', '设备已连接，无需重复连接');
        //     return true;
        // }

        console.log('[BLE]-Svc', '设备未连接，开始连接:', id);

        // 先重置状态
        updateConnectionState(false, '');

        // 执行连接，但不自动初始化
        const result = await xBlufi.notifyConnectBle({
            isStart: true,
            deviceId: id,
            _name: name
        });

        // 仅更新连接结果，不执行初始化
        return result;
    } catch (e) {
        console.error('[BLE]-Svc', '连接失败', e);
        updateConnectionState(false, '');
        return false;
    }
}

/** 断开连接 */
export function disconnectBle(id: string) {
    console.log('[BLE]-Svc', 'disconnectBle →', id);
    updateConnectionState(false, id);
    return xBlufi.notifyConnectBle({
        isStart: false,
        deviceId: id
    });
}

/** 初始化ESP32设备 */
export function initBleEsp32(deviceId: string) {
    console.log('[BLE]-Svc', '初始化ESP32', deviceId);
    try {
        // 确保使用正确的API调用
        xBlufi.notifyInitBleEsp32({
            deviceId: deviceId
        });
        return true;
    } catch (e) {
        console.error('[BLE]-Svc', '初始化ESP32失败', e);
        return false;
    }
}

/* ---------- Wi-Fi 获取 & 配网 ---------- */
/** 请求附近路由器 SSID 列表 */
export async function requestWifiList(deviceId = _connectedDeviceId) {
    console.log('[BLE]-Svc', 'requestWifiList deviceId:', deviceId);

    try {
        // 这里不做连接检查，直接发送指令
        // 使用官方推荐的API (无参数)
        xBlufi.notifySendGetNearRouterSsid();
        return true;
    } catch (e) {
        console.error('[BLE]-Svc', 'requestWifiList失败', e);
        throw e;
    }
}

/**
 * 发送路由器 SSID 和密码给 ESP32
 * @param ssid Wi-Fi 名称
 * @param pwd  Wi-Fi 密码
 * @param deviceId 设备ID
 */
export function sendWifiConfig(ssid: string, pwd: string, deviceId?: string) {
    console.log('[BLE]-Svc', 'sendWifiConfig → ssid:', ssid, ",deviceId:", deviceId, ",pwd:", pwd);
    return xBlufi.notifySendRouterSsidAndPassword({
        deviceId,
        ssid,
        password: pwd
    });
}

/**
 * 获取设备状态
 */
export function getDeviceState(deviceId?: string) {
    console.log('[BLE]-Svc', 'getDeviceState');
    return xBlufi.notifySendGetState();
}

/**
 * 获取设备版本
 */
export function getDeviceVersion(deviceId?: string) {
    console.log('[BLE]-Svc', 'getDeviceVersion');
    return xBlufi.notifySendGetVersion();
}

/**
 * 发送自定义数据
 * @param data 要发送的自定义数据（字符串或数组）
 * @param deviceId 设备ID
 */
export function sendCustomData(data: string | number[], deviceId = _connectedDeviceId) {
    console.log('[BLE]-Svc', 'sendCustomData:', data, ',deviceId:', deviceId);

    if (!data) {
        console.error('[BLE]-Svc', '发送的自定义数据不能为空');
        return Promise.reject(new Error('自定义数据不能为空'));
    }

    // // 在调用前修改配置
    // xBlufi.configSettings({
    //     isChecksum: false,  // 暂时禁用校验和
    //     isEncrypt: false    // 暂时禁用加密
    // });
    // 确保data是字符串
    const stringData = typeof data === 'string' ? data : JSON.stringify(data);

    return xBlufi.notifySendCustomData({
        deviceId: deviceId || _connectedDeviceId,
        customData: stringData  // 修改参数名从 data 到 customData
    });
}

// 重置并重新连接设备
export async function resetAndReconnect(deviceId: string) {
    console.log('[BLE]-Svc', '重置并重新连接:', deviceId);

    // 先断开连接
    await disconnectBle(deviceId);

    // 等待2秒让系统清理
    await new Promise(r => setTimeout(r, 2000));

    // 重新连接
    return connectBle(deviceId);
}