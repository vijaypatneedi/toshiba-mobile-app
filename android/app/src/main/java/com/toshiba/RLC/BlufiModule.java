package com.toshiba.RLC;

import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattService;
import android.util.Log;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.*;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import java.nio.charset.StandardCharsets;
import java.util.List;

import blufi.espressif.BlufiCallback;
import blufi.espressif.BlufiClient;
import blufi.espressif.params.BlufiConfigureParams;
import blufi.espressif.params.BlufiParameter;
import blufi.espressif.response.BlufiScanResult;

/**
 * JS ↔️ ESP‑BluFi 桥接
 *
 * ★ 打开 adb logcat 过滤 BlufiModule 即可看到全部调试信息：
 *   adb logcat | grep BlufiModule
 */
public class BlufiModule extends ReactContextBaseJavaModule {

    /* -------- 常量 -------- */
    private static final String TAG = "BlufiModule";          // logcat tag
    private final ReactApplicationContext ctx;                // RN 上下文
    private BlufiClient blufiClient;                          // BluFi 客户端实例

    public BlufiModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.ctx = reactContext;
    }

    @NonNull @Override public String getName() { return "BlufiModule"; }

    /** 向 JS 发送事件 */
    private void emit(String event, WritableMap data) {
        Log.d(TAG, "emit → " + event + "  payload=" + data.toString());
        ctx.getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
                .emit(event, data);
    }

    /* **********************************************************************
     *                            RN 暴露 API
     * *********************************************************************/

    /** 建立 BluFi 连接 */
    @ReactMethod
    public void connect(String mac, Promise promise) {
        Log.i(TAG, "⏩ connect(" + mac + ')');

        /* 1. 检查蓝牙适配器 */
        BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
        if (adapter == null) {
            Log.e(TAG, "‼ 当前设备无蓝牙");
            promise.reject("NO_BT", "蓝牙不可用");
            return;
        }

        /* 2. 解析 MAC */
        BluetoothDevice device;
        try { device = adapter.getRemoteDevice(mac); }
        catch (IllegalArgumentException e) {
            Log.e(TAG, "‼ MAC 格式错误");
            promise.reject("BAD_MAC", e);
            return;
        }

        /* 3. 关闭旧连接 */
        if (blufiClient != null) { blufiClient.close(); blufiClient = null; }

        /* 4. 创建客户端并连接 */
        blufiClient = new BlufiClient(ctx, device);
        blufiClient.printDebugLog(true);               // 内部 SDK log
        blufiClient.setBlufiCallback(callback);        // 回调
        blufiClient.connect();                         // 异步 connect + discover
        promise.resolve(true);
    }

    /** 请求扫描 2.4G Wi‑Fi */
    @ReactMethod
    public void requestWifiScan(Promise promise) {
        Log.i(TAG, "⏩ requestWifiScan()");
        if (blufiClient == null) {
            promise.reject("NOT_READY", "未连接");
            return;
        }
        blufiClient.requestDeviceWifiScan();
        promise.resolve(true);
    }

    /** 配网 STA */
    @ReactMethod
    public void configureWifi(String ssid, String pwd, Promise promise) {
        Log.i(TAG, "⏩ configureWifi  ssid=" + ssid);
        if (blufiClient == null) {
            promise.reject("NOT_READY", "未连接");
            return;
        }

        BlufiConfigureParams cfg = new BlufiConfigureParams();
        cfg.setOpMode(BlufiParameter.OP_MODE_STA);
        cfg.setStaSSIDBytes(ssid.getBytes(StandardCharsets.UTF_8));
        cfg.setStaPassword(pwd);

        blufiClient.configure(cfg);
        promise.resolve(true);
    }

    /* **********************************************************************
     *                             BluFi 回调
     * *********************************************************************/
    private final BlufiCallback callback = new BlufiCallback() {

        /** GATT & 服务发现完成，通知 JS 可以发指令 */
        @Override
        public void onGattPrepared(BlufiClient client,
                                   BluetoothGatt gatt,
                                   BluetoothGattService service,
                                   BluetoothGattCharacteristic wChar,
                                   BluetoothGattCharacteristic nChar) {

            /* ---- 打印整个 GATT 表 ---- */
            Log.d(TAG, "========= GATT TABLE =========");
            for (BluetoothGattService svc : gatt.getServices()) {
                Log.d(TAG, "Service  ➜ " + svc.getUuid());
                for (BluetoothGattCharacteristic ch : svc.getCharacteristics()) {
                    String props = String.format("0x%02X", ch.getProperties());
                    Log.d(TAG, "  └─ Char ➜ " + ch.getUuid() + "  props=" + props);
                }
            }
            Log.d(TAG, "========= GATT TABLE =========");

            /* 原本的逻辑不变 */
            emit("onGattPrepared", Arguments.createMap());
        }

        /* 连接状态变化 */
        public void onGattConnected(BlufiClient client) {
            Log.d(TAG, "🔗 onGattConnected");
            emit("onBlufiConnected", Arguments.createMap());
        }

        public void onGattDisconnected(BlufiClient client) {
            Log.w(TAG, "❌ onGattDisconnected");
            emit("onBlufiDisconnected", Arguments.createMap());
        }

        /* 错误回调 */
        @Override
        public void onError(BlufiClient client, int code) {
            Log.e(TAG, "‼ onError code=" + code);
            WritableMap m = Arguments.createMap();
            m.putInt("code", code);
            emit("onBlufiError", m);
        }

        /* Wi‑Fi 列表 */
        @Override
        public void onDeviceScanResult(BlufiClient client,
                                       int status,
                                       List<BlufiScanResult> results) {
            Log.d(TAG, "📶 onDeviceScanResult status=" + status +
                    " count=" + (results == null ? 0 : results.size()));

            WritableArray arr = Arguments.createArray();
            if (status == BlufiCallback.STATUS_SUCCESS && results != null) {
                for (BlufiScanResult r : results) {
                    WritableMap w = Arguments.createMap();
                    w.putString("ssid", r.getSsid());
                    w.putInt("rssi", r.getRssi());
                    arr.pushMap(w);
                }
            }
            WritableMap m = Arguments.createMap();
            m.putInt("status", status);
            m.putArray("list", arr);
            emit("onWifiList", m);
        }

        /* 配网结果 */
        @Override
        public void onConfigureResult(BlufiClient client, int status) {
            Log.d(TAG, "⚙ onConfigureResult status=" + status);
            WritableMap m = Arguments.createMap();
            m.putInt("status", status);
            emit("onConfigureResult", m);
        }
    };
}