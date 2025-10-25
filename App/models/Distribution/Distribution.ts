import {
  appWebsocketHouseCode,
  appWebsocketMessage,
} from '../../services/test/appScenes';
import {
  appMaintainerLogin,
} from '../../services/test/MutaQuery';
export default {
  namespace: 'Distribution',
  state: {
    open:false,
    currentMode: null,
    userMessage: {},
    TopToken: '',
    snCode: '',
    OduListResult: [],
    OduIds: '',
    selectItem: {},
    selectSnCode: '',
    flag: false,
    personFlag: false,
    gatewayId: 0,
    houseId: 0,
    selectRoom: {},
    visible: false,
    HomeMenuflag: false,
    shareHouseId: 0,
    shareUserId: 0,
    gatewayCode: '',
    provinceMaintainer: '',
    cityMaintainer: '',
    districtMaintainer: '',
    fullAddressMaintainer: '',
    province: '',
    city: '',
    district: '',
    houseName: '',
    fullAddress: '',
    maintainerType: '',
    DeviceListCode: '',
    NoticeListCode: '',
    SwitchListCode: '',
    userNameTop: '',
    cameraType:'',
    oduCode:'',
    webSocketDevice:false,
    channel:'',
    cloudConnect: false,
    sModuleMiniVWV: '',
  },
  reducers: {
    updateState(state, {payload}) {
      return {
        ...state,
        ...payload,
      };
    },
  },
  effects: {
    //二次登陆
    *toggleWebSocketDevice({ payload }, { call, put, select }) {
      try {
        // 获取当前的 webSocketDevice 状态
        const { webSocketDevice } = yield select(state => state.Distribution);
        
        // 切换 webSocketDevice 的值
        yield put({
          type: 'updateState',
          payload: { webSocketDevice: !webSocketDevice },
        });
      } catch (e) {
        console.log('Error toggling webSocketDevice:', e);
      }
    },
    *appLoginSecond({payload}, {call, put, select}) {
      try {
        const res = yield call(appMaintainerLogin);
        if (res.extensions?.success) {
          yield put({
            type: 'updateState',
            payload: {TopToken: json.data.appMaintainerLogin.token},
          });
        } 
      } catch (e) {
      
      }
    },
    *appWsCode({payload}, {call, put, select}) {
      try {
        const {currentHouseId} = yield select(state => state.Mine);
        const houseCode = yield call(appWebsocketHouseCode, currentHouseId);
        const noticeCode = yield call(appWebsocketMessage);
        if (houseCode.extensions?.success && noticeCode.extensions?.success) {
         
          yield put({
            type: 'updateState',
            payload: {
              DeviceListCode: houseCode?.data?.appWebsocketHouseCode,
              NoticeListCode: noticeCode?.data?.generateCode,
            },
          });
        }
        else{
          yield put({
            type: 'updateState',
            payload: {
              DeviceListCode: '',
              NoticeListCode: '',
            },
          });
        } 
      } catch (e) {
    
      }
    },
    *appNullHouseCode({payload}, {call, put, select}) {
      try {
    
        const noticeCode = yield call(appWebsocketMessage);
        if ( noticeCode.extensions?.success) {
         
          yield put({
            type: 'updateState',
            payload: {
              
              NoticeListCode: noticeCode?.data?.generateCode,
            },
          });
        }
        else{
          yield put({
            type: 'updateState',
            payload: {
            
              NoticeListCode: '',
            },
          });
        } 
      } catch (e) {
     
      }
    },
  },
  subscriptions: {},
};
