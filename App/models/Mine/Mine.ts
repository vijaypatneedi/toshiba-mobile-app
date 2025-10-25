import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  appHouseIdList,
  appHouseId,
  appHouseUserList,
  houseWeather,
} from '../../services/Mine/Mine';
import {
  getUserPreferences,
  getVRFList,
  gateWayInfo,
} from '../../services/Mine/Setting';

export default {
  namespace: 'Mine',
  state: {
    userInfoLoading: false,
    userInfo: {},
    houseInfo: {},
    houseUserList: [],
    currentHouseId: null,
    houseWeather: {
      humidity: '',
      temp: '',
      temp_high: '',
      temp_low: '',
      aqi: '',
      aqi_describe: '',
    },
    userPreferences: {
      temperatureUnit: 'c',
      temperatureUnitScale: '1.0',
      silentStartTime: null,
      silentEndTime: null,
    },
    vrfList: {
      idus: [],
      odus: [],
    },
    gateWayInfoObj: {},
    buttonList:{'Light':false,'Eco':false,'EHeat':false,'Mute':false,'Sleep':false,'Force':false,'Fresh':false},
    switchTravel:false,

    // webScoket 部分
    netWorkVisible:false,
    openAlertModalVisibe:false,
    openAlertContentMessage:'',
    resetNetWork:false,
    shopVisible:false,
    taskAlertCode:'',
    visibleTGP:false,
  },
  reducers: {
    updateState(state, {payload}) {
      return {
        ...state,
        ...payload,
      };
    },
    resetState() {
      return {
        userInfoLoading: false,
        userInfo: {},
        houseInfo: {},
        houseUserList: [],
        currentHouseId: null,
        houseWeather: {
          humidity: '',
          temp: '',
          temp_high: '',
          temp_low: '',
          aqi: '',
          aqi_describe: '',
        },
        userPreferences: {
          temperatureUnit: 'c',
          temperatureUnitScale: '1.0',
          silentStartTime: null,
          silentEndTime: null,
          autoOpenRepairOrder:null
        },
        vrfList: {
          idus: [],
          odus: [],
        },
        gateWayInfoObj: {},
      };
    },
  },
  effects: {
    *getAppUserInfoAll(_, {call, put, select}) {
      yield put({
        type: 'updateState',
        payload: {userInfoLoading: true},
      });
      try {
        const res = yield call(appHouseIdList);
        let {currentHouseId} = yield select(state => state.Mine);

        if (res.extensions?.success ) {
          if (
            currentHouseId === null &&
            res.data.appHouseIdList.houseInfo?.length > 0
          ) {
            const oldId = yield call(AsyncStorage.getItem, 'currentHouseId');
            if (
              res.data.appHouseIdList.houseInfo.filter(
                item => item.houseId?.toString() === oldId,
              ).length > 0
            ) {
              currentHouseId = parseInt(oldId, 10);
            } else {
              currentHouseId = res.data.appHouseIdList.houseInfo[0].houseId;
            }
          } else {
      
            if(currentHouseId === null && res.data.appHouseIdList.houseInfo?.length <= 0){
          
              yield put({
                type: 'Control/updateState',
                payload: {homeScreenLoading: false},
              });
            }
           
          }
          if (
            currentHouseId !== null &&
            res.data.appHouseIdList.houseInfo?.length > 0 && 
            !res.data.appHouseIdList.houseInfo?.some(item => item.houseId === currentHouseId)
          ) {
          
            currentHouseId = res.data.appHouseIdList.houseInfo[0].houseId;
          }
           // 缓存homeScreenList
           yield call(
            AsyncStorage.setItem,
            'userMessage',
            JSON.stringify(res.data.appHouseIdList),
          );
          yield put({
            type: 'updateState',
            payload: {
              userInfo: res.data.appHouseIdList,
              currentHouseId,
              userInfoLoading: false,
            },
          });
          yield put({
            type: 'getPreferences',
          });
        } else {
          yield put({
            type: 'updateState',
            payload: {userInfoLoading: false},
          });
          yield put({
            type: 'Control/updateState',
            payload: {homeScreenLoading: false},
          });
        }
      } catch (e) {
        console.log(e);
        yield put({
          type: 'updateState',
          payload: {userInfoLoading: false},
        });
        yield put({
          type: 'Control/updateState',
          payload: {homeScreenLoading: false},
        });
      }
    },
    *getAppUserInfo(_, {call, put, select}) {
      yield put({
        type: 'updateState',
        payload: {userInfoLoading: true},
      });
      try {
        const res = yield call(appHouseIdList);
        let {currentHouseId} = yield select(state => state.Mine);
        if (res.extensions?.success) {
          if (
            currentHouseId === null &&
            res.data.appHouseIdList.houseInfo?.length > 0
          ) {
            const oldId = yield call(AsyncStorage.getItem, 'currentHouseId');
            if (
              res.data.appHouseIdList.houseInfo.filter(
                item => item.houseId?.toString() === oldId,
              ).length > 0
            ) {
              currentHouseId = parseInt(oldId, 10);
            } else {
              currentHouseId = res.data.appHouseIdList.houseInfo[0].houseId;
            }
          } else {
      
            if(currentHouseId === null && res.data.appHouseIdList.houseInfo?.length <= 0){
          
              yield put({
                type: 'Control/updateState',
                payload: {homeScreenLoading: false},
              });
            }
           
          }
           // 缓存homeScreenList
           yield call(
            AsyncStorage.setItem,
            'userMessage',
            JSON.stringify(res.data.appHouseIdList),
          );
          yield put({
            type: 'updateState',
            payload: {
              userInfo: res.data.appHouseIdList,
              currentHouseId,
              userInfoLoading: false,
            },
          });
          yield put({
            type: 'getPreferences',
          });
        } else {
          yield put({
            type: 'updateState',
            payload: {userInfoLoading: false},
          });
          yield put({
            type: 'Control/updateState',
            payload: {homeScreenLoading: false},
          });
        }
      } catch (e) {
        console.log(e);
        yield put({
          type: 'updateState',
          payload: {userInfoLoading: false},
        });
        yield put({
          type: 'Control/updateState',
          payload: {homeScreenLoading: false},
        });
      }
    },
    //更改选择住宅
    *changeSelectHouse({payload}, {call, put, select}) {
      yield put({
        type: 'updateState',
        payload: {currentHouseId: payload.id},
      });
    },
    *getHouseUser(_, {call, put, select}) {
      try {
        const {currentHouseId} = yield select(state => state.Mine);
        if (currentHouseId !== null) {
          const res = yield call(appHouseUserList, currentHouseId);
          if (res.extensions?.success) {
            yield put({
              type: 'updateState',
              payload: {houseUserList: res.data.appHouseUserList},
            });
          } else {
            console.log(res.error[0].message);
            yield put({
              type: 'updateState',
              payload: {houseUserList: [],currentHouseId:null},
            });
          }
        } else {
          yield put({
            type: 'updateState',
            payload: {houseUserList: []},
          });
        }
      } catch (e) {
        console.log(e);
        yield put({
          type: 'updateState',
          payload: {houseUserList: []},
        });
      }
    },
    *getHouseInfo(_, {call, put, select}) {
      try {
        const {currentHouseId} = yield select(state => state.Mine);
        const res = yield call(appHouseId, currentHouseId);
        if (res.extensions?.success) {
          const roomInfo = res.data.appHouseId?.roomInfo || [];
          for (let i = 0; i < roomInfo.length; i++) {
            for (let j = 0; j < roomInfo.length - i - 1; j++) {
              if (roomInfo[j]?.orderNum > roomInfo[j + 1]?.orderNum) {
                let temp = roomInfo[j + 1];
                roomInfo[j + 1] = roomInfo[j];
                roomInfo[j] = temp;
              }
            }
          }
          yield put({
            type: 'updateState',
            payload: {houseInfo: {...res.data.appHouseId, roomInfo}},
          });
        }
      } catch (e) {
        console.log(e);
      }
    },
    *getHouseWeather(_, {call, put, select}) {
      try {
        const {currentHouseId} = yield select(state => state.Mine);
        const res = yield call(houseWeather, currentHouseId);
        if (res.extensions?.success) {
          yield put({
            type: 'updateState',
            payload: {houseWeather: res.data.houseWeather},
          });
        }
      } catch (e) {
        console.log(e);
      }
    },
    *getPreferences(_, {call, put}) {
      try {
        const res = yield call(getUserPreferences);
        yield put({
          type: 'updateState',
          payload: {
            userPreferences: {
              temperatureUnit:
                res.data.userExtendInfo?.temperatureUnit === 'f' ? 'f' : 'c',
              temperatureUnitScale:
                res.data.userExtendInfo?.temperatureUnitScale === '0.5'
                  ? '0.5'
                  : '1.0',
              silentStartTime: res.data.userExtendInfo?.silentStartTime || null,
              silentEndTime: res.data.userExtendInfo?.silentEndTime || null,
              autoOpenRepairOrder:res.data.userExtendInfo?.autoOpenRepairOrder || 0,
            },
          },
        });
      } catch (e) {
        console.log(e);
      }
    },
    *getHouseVrf(_, {call, put, select}) {
      try {
        const {currentHouseId} = yield select(state => state.Mine);
        if (currentHouseId !== null) {
          const res = yield call(getVRFList, currentHouseId);
          yield put({
            type: 'updateState',
            payload: {vrfList: res.data.vrfList},
          });
        } else {
          yield put({
            type: 'updateState',
            payload: {
              vrfList: {
                idus: [],
                odus: [],
              },
            },
          });
        }
      } catch (e) {
        yield put({
          type: 'updateState',
          payload: {
            vrfList: {
              idus: [],
              odus: [],
            },
          },
        });
        console.log(e);
      }
    },
    //网关信息 固件版本信息
    *gateWayInfo(_, {call, put, select}) {
      try {
        const {currentHouseId} = yield select(state => state.Mine);

        if (currentHouseId !== null) {
          const res = yield call(gateWayInfo, currentHouseId);
          yield put({
            type: 'updateState',
            payload: {gateWayInfoObj: res},
          });
        } else {
          yield put({
            type: 'updateState',
            payload: {
              gateWayInfoObj: {},
            },
          });
        }
      } catch (e) {
        yield put({
          type: 'updateState',
          payload: {
            gateWayInfoObj: {},
          },
        });
        console.log(e);
      }
    },
    *refreshApp(_, {call, put, select}) {
      yield put({type: 'getAppUserInfo'});
      yield put({type: 'Control/initHomeScreenList'});
      yield put({type: 'getHouseUser'});
      yield put({type: 'getHouseWeather'});
    },
    *refreshAppAll(_, {call, put, select}) {
      yield put({type: 'getAppUserInfoAll'});
      yield put({type: 'Control/initHomeScreenList'});
      yield put({type: 'getHouseUser'});
      yield put({type: 'getHouseWeather'});
    },
  },
  subscriptions: {},
};
