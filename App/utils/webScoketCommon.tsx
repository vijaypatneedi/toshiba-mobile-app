import React, { createContext, useState, useEffect, useContext, useRef, useCallback } from 'react';
import { ProOrDev } from './config';
import { AppState } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getAlarm } from '../services/Home/Home';
import * as _ from 'lodash';
import { Toast } from 'native-base';
import { appWebsocketMessageCode } from '../services/test/appScenes';

const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children }) => {
  const [webSocket, setWebSocket] = useState(null);
  const { userInfo,resetNetWork,visibleTGP} = useSelector(state => state.Mine);
  const {
    DeviceListCode,
    NoticeListCode,
    SwitchListCode
  } = useSelector(state => state.Distribution);
  const dispatch = useDispatch();
  const {openUpgradeMessage,openUpgradeCode,openUpgradeModal} = useSelector(state => state.Upgrade);

  const reconnectAttempts = useRef(0);
  const MAX_RECONNECT_ATTEMPTS = 5; // 最大重连次数
  const timers = useRef({}); // 定时器管理对象
  const wsRef = useRef(null); // WebSocket 实例
  // 用于记录当前的定时器 ID
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimerOTA = (message) => {
    // 保证只有一个定时器存在
    if (timerRef.current) return;
    safeSend(message);
    timerRef.current = setInterval(() => {
      safeSend(message)
      // 此处可执行需要的逻辑
    }, 15000);

    console.log('定时器已启动');
  };

  const clearTimerOTA = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
      console.log('定时器已清除');
    }
  };
  const wsUrl =
  ProOrDev === 'Pro'
    ? 'wss://cnowb6e9z8.execute-api.cn-northwest-1.amazonaws.com.cn/production/'
    : ProOrDev === 'Dev'
    ? 'wss://e77c6jfppa.execute-api.cn-northwest-1.amazonaws.com.cn/production/'
    : 'wss://zryqmgs6u5.execute-api.cn-northwest-1.amazonaws.com.cn/production/';

  let ws = new WebSocket(wsUrl);

  const refreshStatus = useCallback(
    _.debounce(() => {
      dispatch({type: 'Control/refreshRoomStatus'});
      dispatch({type: 'Control/refreshChillerStatus'});
    }, 300),
    [],
  );


  const safeSend = (message) => {
    // const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(message);
    } else {
      console.warn('WebSocket is not open. Skipping message send.');
    }
  };

  const setTimer = (name, callback, interval) => {
    if (timers.current[name]) clearInterval(timers.current[name]);
    timers.current[name] = setInterval(callback, interval);
  };

  const clearAllTimers = () => {
    Object.values(timers.current).forEach((timer) => clearInterval(timer));
    timers.current = {};
  };
  const clearTimer = (name) => {
    if (timers.current[name]) {
      clearInterval(timers.current[name]);
      delete timers.current[name];
    }
  };
  async function name() {
    await  appWebsocketMessageCode(openUpgradeMessage.messageId).then(res=>{
          console.log(res);
          if(res?.extensions?.success){
            dispatch({
              type: 'Upgrade/updateState',
              payload: {
                
                openUpgradeCode:res?.data?.appWebsocketMessageCode,
              },
            });
              
          }
        })
        ws.onopen();
  } 
  const handleWsMessage = useCallback(
    async (e) => {
      try {
        const message = JSON.parse(e.data);
        const { type, state, data } = message;
        if (state === 'Error' && type !== 'ota') {
          clearAllTimers();
          attemptReconnect();
        } else if (data === 'update') {
          reconnectAttempts.current = 0;
          dispatch({ type: 'Distribution/toggleWebSocketDevice' });
          // refreshStatus();
        }
  
        // 处理 alarmNum
        if (type !== 'ota' && data?.alarmNum >= 0) {
          if(data?.alarmNum>0){
            const alarmResponse = await getAlarm();
            if (alarmResponse?.data?.alarmList?.length > 0) {
              dispatch({
                type: 'Mine/updateState',
                payload: {
                  openAlertModalVisibe: true,
                  openAlertContentMessage: alarmResponse.data.alarmList,
                },
              });
            }
          }
         
          dispatch({
            type: 'Upgrade/updateState',
            payload: { alarmNum: data.alarmNum },
          });
        }
  
        // 处理 noticeNum
        if (type !== 'ota' && data?.noticeNum >= 0) {
          dispatch({
            type: 'Upgrade/updateState',
            payload: { noticeNum: data.noticeNum },
          });
        }
  
        // 处理 otaGatewayNum
        if (type !== 'ota' && data?.otaGatewayNum >= 0) {
          dispatch({
            type: 'Upgrade/updateState',
            payload: { otaGatewayNum: data.otaGatewayNum },
          });
        }
  
        // 处理 otaVrfNum
        if (type !== 'ota' && data?.otaVrfNum >= 0) {
          dispatch({
            type: 'Upgrade/updateState',
            payload: { otavrfNum: data.otaVrfNum },
          });
        }
  
        // 处理 registerNum
        if (type !== 'ota' && data?.registerNum > 0  ) {
          console.log("更新房间更新");
          
          await AsyncStorage.setItem('homeScreenList', JSON.stringify([]));
          dispatch({
            type: 'Control/updateState',
            payload: {
              // homeScreenList: [],
              tabIndex: 0,
            },
          });
          if(!visibleTGP){
            console.log("visibleTGP",visibleTGP);
            
             dispatch({ type: 'Mine/resetState' });
          setTimeout(() => {
            dispatch({ type: 'Mine/refreshApp' });
          }, 1000);
          }
         
        }
  
        // OTA 升级成功
        if (state === 'Success' && type === 'ota') {
          dispatch({
            type: 'Upgrade/updateState',
            payload: {
              fillNumber: data,
              openUpgradeLoading: true,
              updateLoading: false,
            },
          });
          if (data === '100%') {
             // 清除OTA相关定时器
              console.log("OTA成功",data);
              
             dispatch({
              type: 'Upgrade/updateState',
              payload: {
                openUpgradeCode:'success',
                openUpgradeLoading: false,
              },
            });
        
             clearTimerOTA();
          }
        }
  
        // OTA 重试
        if (state === 'Retry' && type === 'ota') {
          dispatch({
            type: 'Upgrade/updateState',
            payload: {
              fillNumber: 0,
              openUpgradeFail: true,
              openUpgradeFailRetry: true,
              openUpgradeLoading: false,
              updateLoading: false,
            },
          });
        }
  
        // OTA 失败或错误
        if ((state === 'Error' || state === 'Failed') && type === 'ota') {
          if (message?.errorCode === 'Unauthorized') {
            dispatch({
              type: 'Upgrade/updateState',
              payload: { updateLoading: false },
            });
            clearTimerOTA();
            await name(); // 重新获取 WebSocket 信息
          } else {
            dispatch({
              type: 'Upgrade/updateState',
              payload: {
                fillNumber: 0,
                openUpgradeFail: true,
                openUpgradeFailRetry: false,
                openUpgradeLoading: false,
                updateLoading: false,
              },
            });
            clearTimerOTA();
          }
        }
      } catch (err) {
        // console.error('Failed to handle WebSocket message2:', err);
      }
    },
    [dispatch, refreshStatus,visibleTGP]
  );


  const connectWebSocket = useCallback(() => {
     // 在创建新连接前关闭旧连接
    wsRef.current = ws;
    ws.onopen = () => {
      console.log('WebSocket connected');
      reconnectAttempts.current = 0;

      if (DeviceListCode) {
        const temp = { service: 'mtqq-lambda', action: 'sub', data: { type: 'ctrl', code: DeviceListCode, userId: userInfo?.userId } };
        console.log("发送了device",temp);
        
        safeSend(JSON.stringify(temp));
        setTimer('deviceList', () => safeSend(JSON.stringify(temp)), 15000);
      }

      if (NoticeListCode && userInfo?.userId) {
        const temp = { service: 'mtqq-lambda', action: 'sub', data: { type: 'msg', code: NoticeListCode, userId: userInfo?.userId } };
        console.log("发送了notice",temp);
        safeSend(JSON.stringify(temp));
        setTimer('noticeList', () => safeSend(JSON.stringify(temp)), 15000);
      }
      if(SwitchListCode && SwitchListCode !== 'null'){
        const temp = {
          service: 'mtqq-lambda',
          action: 'sub',
          data: {
            type: 'ctrl',
            code: SwitchListCode,
            userId: userInfo.userId,
          },
        };
        console.log("发送了switch",temp);
        safeSend(JSON.stringify(temp));
        setTimer('switchList', () => safeSend(JSON.stringify(temp)), 15000);
      
      }
      // console.log('3333'+openUpgradeCode+openUpgradeModal);
      
      // if (false) {
      //   clearTimerOTA();
      //   const temp = {
      //     service: 'mtqq-lambda',
      //     action: 'sub',
      //     data: { type: 'ota', code: openUpgradeCode, jobId: JSON.parse(openUpgradeMessage?.extendInfo).job_id, userId: userInfo?.userId },
      //   };
      //   console.log("发送了ota",temp);
          
      //   // setTimer('upgrade', () => safeSend(JSON.stringify(temp)), 15000);
      //   startTimerOTA(JSON.stringify(temp))
      // }else{
      //   clearTimerOTA();
      // }
    };

    ws.onmessage = handleWsMessage;

    ws.onerror = (err) => {
      console.error('WebSocket error1:', err.message);
      clearAllTimers();
      clearTimerOTA();
      // attemptReconnect();
       setTimeout(()=>{attemptReconnect();},1000) 
    };

    ws.onclose = () => {
      console.warn('WebSocket connection closed2');
      clearAllTimers();
      clearTimerOTA();
      // setTimeout(()=>{attemptReconnect();},1000) 
    };
  }, [DeviceListCode, NoticeListCode, userInfo, handleWsMessage,SwitchListCode]);
  const connectWebSocketOTA = useCallback(() => {
    // 在创建新连接前关闭旧连接
   wsRef.current = ws;
   ws.onopen = () => {
     console.log('WebSocket connected');
     reconnectAttempts.current = 0;

     console.log('3333'+openUpgradeCode+openUpgradeModal);
     
     if (openUpgradeCode && openUpgradeCode !== 'success') {
       clearTimerOTA();
       const temp = {
         service: 'mtqq-lambda',
         action: 'sub',
         data: { type: 'ota', code: openUpgradeCode, jobId: JSON.parse(openUpgradeMessage?.extendInfo).job_id, userId: userInfo?.userId },
       };
       console.log("发送了ota",temp);
         
       // setTimer('upgrade', () => safeSend(JSON.stringify(temp)), 15000);
       startTimerOTA(JSON.stringify(temp))
     }else{
       clearTimerOTA();
     }
   };

   ws.onmessage = handleWsMessage;

   ws.onerror = (err) => {
     console.error('WebSocket error1:', err.message);
     clearAllTimers();
     clearTimerOTA();
    
     // attemptReconnect();
   };

   ws.onclose = () => {
     console.warn('WebSocket connection closed');
     
     clearTimerOTA();
    
   };
 }, [openUpgradeCode]);


  const attemptReconnect = useCallback(() => {
    if (reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
      reconnectAttempts.current++;
      console.log("重新链接");
      
      // ws = new WebSocket(wsUrl);
      setTimeout(()=>{ws = new WebSocket(wsUrl); connectWebSocket();}, Math.min(5000 * 2 ** reconnectAttempts.current, 30000));
    } else {
      console.warn('Max reconnect attempts reached. Giving up.');
      reconnectAttempts.current = 0;
      clearAllTimers();
    
      setTimeout(()=>{ ws = new WebSocket(wsUrl); connectWebSocket();},2000) 
    }
  }, [dispatch, connectWebSocket]);


  const attemptReconnectOTA = useCallback(() => {
    if (reconnectAttempts.current < MAX_RECONNECT_ATTEMPTS) {
      reconnectAttempts.current++;
      console.log("重新链接OTA",openUpgradeCode);
      clearTimerOTA();
      // ws = new WebSocket(wsUrl);
      setTimeout(()=>{ws = new WebSocket(wsUrl); connectWebSocketOTA();}, Math.min(5000 * 2 ** reconnectAttempts.current, 30000));
    } else {
      console.warn('Max reconnect attempts reached. Giving up.');
      reconnectAttempts.current = 0;
      
      clearTimerOTA();
      setTimeout(()=>{ ws = new WebSocket(wsUrl); connectWebSocketOTA();},2000) 
    }
  }, [dispatch, connectWebSocketOTA]);

  useEffect(() => {
    if (DeviceListCode || NoticeListCode ) {
      clearTimerOTA();
      connectWebSocket();
    }
    const sub = AppState.addEventListener('change', (state) => {
      console.log("当前的开屏1",state);
      wsRef.current = ws;
      if (state === 'active') {
        console.log('App resumed — reconnecting WebSocket');
        attemptReconnect();
        // if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
         
        // }
      }
    });
    return () => {
      wsRef.current?.close();
      clearTimerOTA();
      clearAllTimers();
      sub.remove();
    };
  }, [DeviceListCode, NoticeListCode,SwitchListCode, connectWebSocket,resetNetWork]);

  useEffect(() => {
    if (openUpgradeCode ) {
      clearTimerOTA();
      connectWebSocketOTA();
    }
    const subOta = AppState.addEventListener('change', (state) => {
      console.log("当前的开屏2",state);
      wsRef.current = ws;
      if (state === 'active') {
        console.log('App resumed — reconnecting WebSocket');
        attemptReconnectOTA();
        // if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
         
        // }
      }
    });
    return () => {
      wsRef.current?.close();
      clearTimerOTA();
   
      subOta.remove();
    };
  }, [openUpgradeCode]);


  return <WebSocketContext.Provider value={wsRef.current}>{children}</WebSocketContext.Provider>;
};

export const useWebSocket = () =>  useContext(WebSocketContext);
