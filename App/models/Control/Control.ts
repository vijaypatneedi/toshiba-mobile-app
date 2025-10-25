import { appOduListTian } from '../../services/test/MutaQuery';
import {
  appGatewayFetch,
  gatewayStateInfoGet,
  getHomeScreenList,
  iduStateOne,
  oduStateQuery,
  getChillerAlert
} from '../../services/Home/Home';
import { getRoomTimer } from '../../services/Mine/Timer';
import { IDU_ERR, modeType } from '../../utils/util';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { parseLinkageModels } from '../../utils/ModeConflict';


function getIduErr(idu) {
  let err = [];

  // // 按照 IDU_ERR 的顺序遍历
  // Object.keys(IDU_ERR).forEach(key => {
  //   if (idu[key] === '1') {
  //     err.push(IDU_ERR[key]);
  //   }
  // });
  // return err;
  if (idu?.error_code) {
    err = idu?.error_code.split(',');
  } else if (idu?.pro_code) {
    err = idu?.pro_code.split(',');
  }
  return err;
}

function orderRoom(homeScreenList) {
  for (let i = 0; i < homeScreenList.length; i++) {
    for (let j = 0; j < homeScreenList.length - i - 1; j++) {
      if (homeScreenList[j]?.orderNum > homeScreenList[j + 1]?.orderNum) {
        let temp = homeScreenList[j + 1];
        homeScreenList[j + 1] = homeScreenList[j];
        homeScreenList[j] = temp;
      }
    }
  }
  return homeScreenList;
}
function formatNumber(number) {
  // 如果数字是整数，直接返回整数
  return number % 1 === 0 ? parseInt(number, 10) : parseFloat(number);
  // return  parseInt(number,10) ;
}
async function fetchSettingModel(item, currentHouseId, gatewayStateInfoListMore) {
  let miniVWV = JSON.parse(item?.modelInfoStr)?.settingModelV2 === undefined
  if (!miniVWV && item?.modelInfoStr && gatewayStateInfoListMore && item?.snCode && currentHouseId !== null) {
    const result = await parseLinkageModels(JSON.parse(item?.modelInfoStr)?.settingModelV2, item?.snCode, currentHouseId, item, gatewayStateInfoListMore);
    console.log('result0', item?.roomId, result);
    return result;
  }
};
async function updateItemWithIdu(item, idu, currentHouseId, gatewayStateInfoListMore) {
  let settingModelV2List = await fetchSettingModel(item, currentHouseId, gatewayStateInfoListMore);
  setTimeout(() => {
    const modelInfoStr = JSON.parse(item?.modelInfoStr);
    let mode = 'Auto';
    if (modelInfoStr?.settingModel) {
      Object.keys(modelInfoStr?.settingModel).forEach(key => {
        if (idu?.I_mode === modelInfoStr?.settingModel[key]) {
          mode = modeType[key].mode;
        }
      });
    }
    if (modelInfoStr?.settingModelV2) {
      let result = {
        ...settingModelV2List?.configValue,
        ...settingModelV2List?.hiddenValue
      }
      Object.keys(result).forEach(key => {
        if (idu?.I_mode === result[key]) {
          mode = modeType[key].mode;
          console.log(mode);

        }
      });
    }
    item.iduStatus = idu;
    item.powerOn = modelInfoStr?.Aux_onoff__idcb ?
      (JSON.parse(idu?.extraInfo)?.Aux_onoff__idcb?.toString() === modelInfoStr?.Aux_onoff__idcb?.on?.toString()) :
      (idu?.I_onoff?.toString() === modelInfoStr?.onOffModel?.on?.toString());
    item.currentMode = mode;
    item.temp = idu?.T_set ? formatNumber(idu?.T_set) : 26;
    item.fan = (item?.extraInfoStr && JSON.parse(item?.extraInfoStr)?.C_Tier == 5) ? (idu?.I_fan != 0 ? idu?.I_fan - 29 : 0) : (idu?.I_fan ? parseInt(idu?.I_fan, 10) : 3);
    item.err = getIduErr(idu);
    const index = item.fltCur.findIndex(entry => entry.name === idu?.iduSn);
    item.conflictMode = {
      ...settingModelV2List?.configValue,
      ...settingModelV2List?.hiddenValue
    };
    if (index !== -1) {
      // 如果找到相同name的项，替换它
      item.fltCur[index] = {
        name: idu?.iduSn,
        cur: idu?.I_flt_cur,
        all: idu?.I_flt_all,
      };
    } else {
      // 如果没有找到相同name的项，新增一项
      item.fltCur = [
        ...item.fltCur,
        { name: idu?.iduSn, cur: idu?.I_flt_cur, all: idu?.I_flt_all },
      ];
    }
  }, 100)

}

function updateHomeScreenList(idu, homeScreenList, currentHouseId, gatewayStateInfoListMore) {
  homeScreenList.forEach(item => {
    if (
      item?.iduNames.includes(idu?.iduSn) ||
      item?.iduNames.includes(idu?.oduSn)
    ) {
      updateItemWithIdu(item, idu, currentHouseId, gatewayStateInfoListMore);
    }
  });
}

function getRoomStatus(statusRes, homeScreenList, currentHouseId, gatewayStateInfoListMore) {
  if (!statusRes) {
    return homeScreenList;
  }

  statusRes.forEach(idu => {
    updateHomeScreenList(idu, homeScreenList, currentHouseId, gatewayStateInfoListMore);
  });

  return homeScreenList;
}

export default {
  namespace: 'Control',
  state: {
    tabIndex: 0,
    homeScreenList: [],
    homeTimerList: {},
    homeScreenLoading: true,
    showBottomBar: true,
    showIduErrPanel: false,
    iduErr: [],
    isTourActive: false,
    roomMoreDetails: '',
    gatewayStateInfoListMore: {},
    functionLock: false,
    chillerOduList: [],
    chillerSelectOdu: null,
    chillerStatus: {},
    chillerAlert: [],
    atwStatus: {},
    atwAlert: [],
    atwOduStatus: {},
    pagerScrollEnabled: true,
    lastInitHomeScreenTime: null, // 添加这个字段
  },
  reducers: {
    updateState(state, { payload }) {
      return {
        ...state,
        ...payload,
      };
    },
    resetState() {
      return {
        tabIndex: 0,
        homeScreenList: [],
        homeTimerList: {},
        homeScreenLoading: true,
        showBottomBar: true,
        showIduErrPanel: false,
        iduErr: [],
        isTourActive: false,
        roomMoreDetails: '',
        functionLock: false,
        chillerOduList: [],
        chillerStatus: {},
        chillerAlert: [],
        atwStatus: {},
        atwAlert: [],
        atwOduStatus: {},
      };
    },
  },
  effects: {
    *initHomeScreenList(_, { call, put, select }) {
      const state = yield select(state => state.Control);
      const now = Date.now();

      // 1秒内只能调用一次
      if (state.lastInitHomeScreenTime && now - state.lastInitHomeScreenTime < 1000) {
        return;
      }
      // 更新时间戳
      yield put({
        type: 'updateState',
        payload: { lastInitHomeScreenTime: now },
      });
      yield put({
        type: 'updateState',
        payload: { homeScreenLoading: true },
      });
      const cachedHomeScreenList = yield call(
        AsyncStorage.getItem,
        'homeScreenList',
      );
      if (cachedHomeScreenList) {
        yield put({
          type: 'updateState',
          payload: {
            homeScreenList: JSON.parse(cachedHomeScreenList),
            // homeScreenLoading: false,
          },
        });
      }
      try {
        const { currentHouseId } = yield select(state => state.Mine);
        if (currentHouseId !== null) {
          const res = yield call(getHomeScreenList, currentHouseId);
          let homeScreenList = res.data.appRoomIduList_v4;
          homeScreenList.forEach(item => {
            item.powerOn = false;
            item.currentMode = 'Auto';
            item.temp = 26;
            item.fan = 3;
            item.fanX = 1;
            item.fanY = 1;
            item.err = [];
            item.fltCur = [];
          });
          let chillerLoading = false;
          if (homeScreenList?.length > 0) {
            console.log(homeScreenList[0], 15161);
            const extraInfoStr = JSON.parse(
              homeScreenList[0]?.extraInfoStr || '{}',
            );
            if (extraInfoStr?.S_model?.toString() === '65544') {
              chillerLoading = true;
              yield put({ type: 'refreshAtwStatus' });
            } else {
              chillerLoading = false;
              let gatewayRes = null;
              try {
                gatewayRes = yield call(
                  gatewayStateInfoGet,
                  homeScreenList[0].snCode,
                );
                yield put({
                  type: 'updateState',
                  payload: {
                    gatewayStateInfoListMore:
                      gatewayRes.data.gatewayStateInfoGet,
                  },
                });
              } catch (error) { }
              const statusRes = yield call(
                iduStateOne,
                homeScreenList[0].snCode,
              );
              homeScreenList = getRoomStatus(
                statusRes?.data?.iduStateQueryV2,
                homeScreenList,
                currentHouseId,
                gatewayRes.data.gatewayStateInfoGet || [],
              );
            }
          }
          yield put({
            type: 'updateState',
            payload: { homeScreenList: homeScreenList, homeScreenLoading: chillerLoading },
          });
          // 缓存homeScreenList
          yield call(
            AsyncStorage.setItem,
            'homeScreenList',
            JSON.stringify(homeScreenList),
          );
          // yield put({
          //   type: 'updateState',
          //   payload: {},
          // });
          // 在初始化完成后调用 gatewayStateInfoGetList
          if (homeScreenList?.length > 0) {
            if (homeScreenList[0]?.deviceType === 'WATER') {
              yield put({ type: 'refreshChillerStatus' });
            }
            try {
              const res = yield call(
                gatewayStateInfoGet,
                homeScreenList[0].snCode,
              );
              yield put({
                type: 'updateState',
                payload: {
                  gatewayStateInfoListMore: res.data.gatewayStateInfoGet,
                },
              });
            } catch (error) { }
          }
        } else {
          yield put({
            type: 'updateState',
            payload: { homeScreenList: [], homeScreenLoading: false },
          });
        }
      } catch (e) {
        yield put({
          type: 'updateState',
          payload: { homeScreenList: [], homeScreenLoading: false },
        });
      }
    },
    *refreshAtwStatus(_, { call, put, select }) {

      const { homeScreenList } = yield select(state => state.Control);

      if (homeScreenList?.length > 0) {

        const isNull = value => {
          return value === null || value === undefined;
        };

        function getAtwHasMode(info) {
          const S_CH = info?.S_CH?.toString()
          const S_Water = info?.S_Water?.toString()

          if (S_CH === '0' && S_Water === '1') {
            return ['Cold', 'Warm', 'Water', 'ColdAndWater', 'WarmAndWater']
          }
          if (S_CH === '0' && S_Water === '0') {
            return ['Cold', 'Warm']
          }
          if (S_CH === '1' && S_Water === '0') {
            return ['Warm']
          }
          if (S_CH === '1' && S_Water === '1') {
            return ['Warm', 'Water', 'WarmAndWater']
          }

          return []
        }

        function getAtwMode(model, status) {
          const modeList = {
            '制热+制热水': '-9999',
            '制冷水+制热水': '-9999',
            ...model?.S_mode
          }
          console.log(modeList, '361666')
          let mode = 'Warm';
          if (status?.S_mode?.toString() === modeList?.制热水?.toString()) {
            mode = 'Water';
          } else if (
            status?.S_mode?.toString() === modeList?.制冷?.toString()
          ) {
            mode = 'Cold';
          } else if (
            status?.S_mode?.toString() === modeList['制热+制热水']?.toString()
          ) {
            mode = 'WarmAndWater';
          } else if (
            status?.S_mode?.toString() === modeList['制冷水+制热水']?.toString()
          ) {
            mode = 'ColdAndWater';
          }

          return mode;
        }

        function getAtwOMode(status) {
          let mode = 'Warm';
          if (status?.O_mode?.toString() === '3') {
            mode = 'Water';
          } else if (status?.O_mode?.toString() === '1') {
            mode = 'Cold';
          }

          return mode;
        }

        function getAtwPump(status) {
          let state = '停止';
          if (status?.S_Pump && status?.S_Pump?.toString() === '1') {
            state = '启动';
          }

          return state;
        }

        function getAtwTemp(temp, value) {
          if (isNull(temp)) {
            return value;
          }
          const str = temp;
          const num = parseFloat(str);
          const result =
            num % 1 === 0 ? parseInt(str, 10) : Math.round(num * 2) / 2;
          return result;
        }

        try {
          const res = yield call(gatewayStateInfoGet, homeScreenList[0].snCode);
          const res2 = yield call(appGatewayFetch, homeScreenList[0].snCode);
          // console.log(res2?.data?.appGatewayFetch?.extraInfoStr)

          const atwDeviceInfo = homeScreenList[0];
          const atwModel = JSON.parse(atwDeviceInfo?.modelInfoStr || '{}');

          const atwStatus = JSON.parse(
            res.data.gatewayStateInfoGet?.extra_info || '{}',
          );
          const atwInfo = JSON.parse(
            res2?.data?.appGatewayFetch?.extraInfoStr
              ?.replaceAll('S_info/', '')
              .replaceAll('S_m/', '') || '{}',
          );

          console.log(
            atwModel,
            '//////////',
            atwStatus,
            '//////////',
            atwInfo,
            '666667',
          );

          const status = {
            //是否并联
            atwMul:
              atwInfo?.S_mul && atwInfo?.S_mul?.toString() === '1'
                ? true
                : false,
            //首页设定温度
            atwTs: getAtwTemp(atwStatus?.S_Ts, '-'),
            //热水温度
            atwTtank: getAtwTemp(atwStatus?.O_Ttank, '-'),
            //非并联出水温度
            atwTwOut: getAtwTemp(atwStatus?.T_wOut, '-'),
            //并联出水温度
            atwTwo: getAtwTemp(atwStatus?.T_wOut, '-'),
            //回水温度
            atwInWater: getAtwTemp(atwStatus?.T_win, '-'),
            //开关
            atwPower:
              atwStatus?.S_onoff && atwStatus?.S_onoff?.toString() === '1'
                ? true
                : false,
            //模式列表
            atwModeList: getAtwHasMode(atwInfo),
            //支持制热水
            atwCanHeatWater:
              atwInfo?.S_Water && atwInfo?.S_Water?.toString() === '1'
                ? true
                : false,
            //模式
            atwMode: getAtwMode(atwModel, atwStatus),
            //真实模式
            atwRealMode: getAtwOMode(atwStatus),
            //水泵状态 停止 启动
            pumpStatus: getAtwPump(atwStatus),
            //自适应制热
            heatDisable:
              atwStatus?.S_HCurve &&
                atwStatus?.S_HCurve?.toString() !== '0'
                ? true
                : false,
            //自适应制热
            coldDisable:
              atwStatus?.S_CCurve &&
                atwStatus?.S_CCurve?.toString() !== '0'
                ? true
                : false,
            //制冷模式温度
            atwTempCold: getAtwTemp(atwInfo?.S_Tcool, 12),
            atwColdMin: atwInfo?.S_Cmin
              ? parseInt(atwInfo?.S_Cmin || 9, 10)
              : 9,
            atwColdMax: atwInfo?.S_CMax
              ? parseInt(atwInfo?.S_CMax || 25, 10)
              : 25,
            //制热模式温度
            atwTempHeat: getAtwTemp(atwInfo?.S_Theat, 45),
            atwHeatMin: atwInfo?.S_Hmin
              ? parseInt(atwInfo?.S_Hmin || 25, 10)
              : 25,
            atwHeatMax: atwInfo?.S_Hmax
              ? parseInt(atwInfo?.S_Hmax || 50, 10)
              : 50,
            //制热水模式温度
            atwTempWater: getAtwTemp(atwInfo?.S_Twater, 45),
            atwWaterMin: atwInfo?.S_Hwmin
              ? parseInt(atwInfo?.S_Hwmin || 25, 10)
              : 25,
            atwWaterMax: atwInfo?.S_Hwmax
              ? parseInt(atwInfo?.S_Hwmax || 50, 10)
              : 50,
            //机组台数
            atwOduCount: atwStatus?.odu_num || '-',
            //环境温度
            atwEnvTemp: getAtwTemp(atwStatus?.T4, '-'),
            //电辅热模式
            atwHasElec:
              atwInfo?.O_ElecU &&
                atwInfo?.O_ElecU?.toString() === atwModel?.O_ElecU?.有?.toString()
                ? true
                : false,
            atwEHeat: atwStatus?.S_Elec?.toString(),
            //静音模式
            atwSilent:
              atwStatus?.S_Silent &&
                atwStatus?.S_Silent?.toString() ===
                atwModel?.S_Silent?.开启?.toString()
                ? true
                : false,
            //节能模式
            atwEco:
              atwStatus?.S_Eco &&
                atwStatus?.S_Eco?.toString() === atwModel?.S_Eco?.开启?.toString()
                ? true
                : false,
            //杀菌
            atwDistinct:
              atwStatus?.S_Ster &&
                atwStatus?.S_Ster?.toString() === atwModel?.S_Ster?.开?.toString()
                ? true
                : false,
            //杀菌温度
            atwDistinctTemp: !isNull(atwStatus?.S_Tster)
              ? parseInt(atwStatus?.S_Tster, 10)
              : 60,
          };
          console.log(status, 'atwstatus');
          yield put({
            type: 'updateState',
            payload: {
              gatewayStateInfoListMore: res.data.gatewayStateInfoGet,
              atwStatus: status,
              homeScreenLoading: false,
            },
          });

          const stateRes = yield call(
            atwOduListStatus,
            homeScreenList[0].snCode,
          );

          yield put({
            type: 'updateState',
            payload: {
              atwOduStatus: stateRes?.data?.oduStateInfoOfAtw,
            },
          });

          const res3 = yield call(getChillerAlert, homeScreenList[0].snCode);
          console.log(res3?.data?.getOduAlertByGatewaySn, '666');
          yield put({
            type: 'updateState',
            payload: {
              atwAlert: res3?.data?.getOduAlertByGatewaySn,
            },
          });
        } catch (error) {
          yield put({
            type: 'updateState',
            payload: {
              homeScreenLoading: false,
            },
          });
          console.log('刷新atw失败', error?.extensions?.error[0]?.message);
        }
      } else {
        yield put({
          type: 'updateState',
          payload: {
            homeScreenLoading: false,
          },
        });
      }
    },
    *refreshChillerStatus(_, { call, put, select }) {
      const { homeScreenList } = yield select(state => state.Control);
      if (
        homeScreenList?.length > 0 &&
        homeScreenList[0]?.deviceType === 'WATER'
      ) {
        function getChillerMode(chillerModel, chillerStatus) {
          let mode = 'off';
          if (
            chillerStatus?.S_mode?.toString() === chillerModel?.S_mode?.制冷?.toString()
          ) {
            mode = 'cold';
          } else if (
            chillerStatus?.S_mode?.toString() === chillerModel?.S_mode?.制热?.toString()
          ) {
            mode = 'warm';
          }

          return mode;
        }

        function getChillerPump(chillerModel, chillerStatus) {
          let state = '停止';
          if (
            chillerStatus?.S_Pump && chillerStatus?.S_Pump?.toString() ===
            chillerModel?.S_Pump?.启动?.toString()
          ) {
            state = '启动';
          }

          return state;
        }

        function getChillerTemp(temp, value) {
          if (!temp) {
            return value
          }
          const str = temp;
          const num = parseFloat(str);
          const result = num % 1 === 0 ? parseInt(str, 10) : Math.round(num * 2) / 2;
          return result
        }

        function getChillerSilent(chillerStatus) {

          if (chillerStatus?.S_Silent?.toString() === '0' && chillerStatus?.S_SilentN?.toString() === '0') {
            return 0
          }

          if (chillerStatus?.S_Silent?.toString() === '1' && chillerStatus?.S_SilentN?.toString() === '0') {
            return 1
          }

          if (chillerStatus?.S_Silent?.toString() === '1' && chillerStatus?.S_SilentN?.toString() === '1') {
            return 2
          }

          return 0
        }

        try {
          const res = yield call(gatewayStateInfoGet, homeScreenList[0].snCode);
          const res2 = yield call(appGatewayFetch, homeScreenList[0].snCode)
          // console.log(res2?.data?.appGatewayFetch?.extraInfoStr)

          const chillerDeviceInfo = homeScreenList[0];
          const chillerModel = JSON.parse(chillerDeviceInfo?.modelInfoStr || '{}');

          const chillerStatus = JSON.parse(
            res.data.gatewayStateInfoGet?.extra_info || '{}',
          );

          const chillerInfo = JSON.parse(
            res2?.data?.appGatewayFetch?.extraInfoStr?.replaceAll('S_info/', '') || '{}',
          );

          console.log(chillerModel, chillerStatus, chillerInfo, '66666')

          const status = {
            //模式 cold制冷 warm制热 off关机
            chillerMode: getChillerMode(chillerModel, chillerStatus),
            //水泵状态 停止 启动
            pumpStatus: getChillerPump(chillerModel, chillerStatus),
            //自适应制热
            heatDisable:
              chillerStatus?.S_HCurve?.toString() !== '0' ? true : false,
            //自适应制热
            coldDisable:
              chillerStatus?.S_CCurve?.toString() !== '0' ? true : false,
            //制冷模式温度
            chillerTempCold: getChillerTemp(chillerStatus?.S_Tcool, 23),
            chillerColdMin: parseInt(chillerInfo?.S_CMax || 9),
            chillerColdMax: parseInt(chillerInfo?.S_Cmin || 25),
            //制热模式温度
            chillerTempHeat: getChillerTemp(chillerStatus?.S_Theat, 26),
            chillerHeatMin: parseInt(chillerInfo?.S_Hmin || 25),
            chillerHeatMax: parseInt(chillerInfo?.S_Hmax || 50),
            //机组台数
            chillerOduCount: chillerStatus?.odu_num || '-',
            //开启台数
            chillerOduRun: chillerStatus?.S_OnNum || '-',
            //回水温度
            chillerInWater: getChillerTemp(chillerStatus?.S_Tin, '-'),
            //环境温度
            chillerEnvTemp: getChillerTemp(chillerStatus?.T4, '-'),
            //出水温度
            chillerOutWater: getChillerTemp(chillerStatus?.S_Tout, '-'),
            //静音模式
            chillerSilent: getChillerSilent(chillerStatus),
            //节能模式
            chillerEco:
              chillerStatus?.S_ECO == chillerModel?.S_ECO?.打开 ? true : false,
            //电辅热加热
            chillerEHeat:
              chillerStatus?.S_Elec == chillerModel?.S_Elec?.自动打开
                ? true
                : false,
            //除积雪模式
            chillerSnow:
              chillerStatus?.S_AutoSnow == chillerModel?.S_AutoSnow?.打开
                ? true
                : false,
            //水泵轮转
            chillerWheel:
              chillerStatus?.S_PumpR == chillerModel?.S_PumpR?.启动
                ? true
                : false,

          };
          console.log(status)
          yield put({
            type: 'updateState',
            payload: {
              gatewayStateInfoListMore: res.data.gatewayStateInfoGet,
              chillerStatus: status,
            },
          });

          const res3 = yield call(getChillerAlert, homeScreenList[0].snCode)
          console.log(res3?.data?.getOduAlertByGatewaySn, '666')
          yield put({
            type: 'updateState',
            payload: {
              chillerAlert: res3?.data?.getOduAlertByGatewaySn,
            },
          });
        } catch (error) {
          console.log('刷新chiller失败', error?.extensions?.error[0]?.message);
        }
      }
    },
    *getChillerOduList(_, { call, put, select }) {
      const { homeScreenList } = yield select(state => state.Control);
      if (
        homeScreenList?.length > 0 &&
        homeScreenList[0]?.deviceType === 'WATER'
      ) {
        try {
          const res = yield call(appOduListTian, homeScreenList[0].gatewayId);
          // const res2 = yield call(oduStateQuery, homeScreenList[0].snCode, res.data.appOduList[0].oduName);
          // console.log(res2.data.oduStateQueryAll, '66666666666')
          yield put({
            type: 'updateState',
            payload: {
              chillerOduList: res.data.appOduList,
            },
          });
        } catch (error) {
          console.log('获取chillerodu失败', error);
        }
      }
    },
    *refreshRoomStatus(_, { call, put, select }) {
      try {
        const { homeScreenList, currentHouseId, gatewayStateInfoListMore } = yield select(state => state.Control);
        if (homeScreenList?.length > 0) {
          let gatewayRes = null;
          try {
            gatewayRes = yield call(gatewayStateInfoGet, homeScreenList[0].snCode);
            yield put({
              type: 'updateState',
              payload: { gatewayStateInfoListMore: gatewayRes.data.gatewayStateInfoGet },
            });
          } catch (error) {


          }
          const statusRes = yield call(iduStateOne, homeScreenList[0].snCode);
          // console.log('statusRes1',statusRes?.data?.iduStateQueryV2);

          const newRoomList = getRoomStatus(
            statusRes?.data?.iduStateQueryV2,
            homeScreenList,
            currentHouseId,
            gatewayStateInfoListMore || []
          );
          yield put({
            type: 'updateState',
            payload: { homeScreenList: newRoomList },
          });
        }
      } catch (e) { }
    },
    *initRoomTimer({ payload }, { call, put, select }) {
      try {
        const res = yield call(
          getRoomTimer,
          payload.houseId,
          payload.roomId,
          null,
        );
        const { homeTimerList } = yield select(state => state.Control);
        yield put({
          type: 'updateState',
          payload: {
            homeTimerList: {
              ...homeTimerList,
              [payload.roomId]: res.data.appRoomTimerList.data,
            },
          },
        });
      } catch (e) { }
    },
  },
  subscriptions: {},
};
