import {
  appHouseIdList,

} from '../../services/Mine/Mine';

export default {
  namespace: 'Upgrade',
  state: {
    upgradeInfo: {},
    upgradeData: {},
    openUpgradeModal: false,
    openUpgradeBegin: false,
    openUpgradeLoading: false,
    openUpgradeSuccess: false,
    openUpgradeFail: false,
    openUpgradeFailRetry:false,
    fillNumber: 0,

    HomeVisible:'',
    openUpgradeMessage:'',
    openUpgradeCode:'success',
    noticeNum:0,
    alarmNum:0,
    otaGatewayNum:0,
    otavrfNum:0,
    updateLoading:false,
    iduUpdateVisible:false,
  },
  reducers: {
    updateState(state: any, {payload}: any) {
     
      return {
        ...state,
        ...payload,
      };
    },
    resetState() {
      return {
        upgradeInfo: {},
        upgradeData: {},
        openUpgradeModal: false,
        openUpgradeBegin: false,
        openUpgradeLoading: false,
        openUpgradeSuccess: false,
        openUpgradeFail: false,
        openUpgradeFailRetry:false,
        fillNumber: 0,
    
        HomeVisible:'',
        openUpgradeMessage:'',
        openUpgradeCode:'success',
        noticeNum:0,
        alarmNum:0,
        otaGatewayNum:0,
        otavrfNum:0,
        updateLoading:false,
      };
    },
  },
  effects: {
    *getUpgradeInfo(_, {call, put, select}) {
      try {
        const res = yield call(appHouseIdList);
        let {currentHouseId} = yield select(state => state.Upgrade);
        if (res.extensions?.success) {
          yield put({
            type: 'updateState',
            payload: {userInfo: res.data.appHouseIdList, currentHouseId},
          });
        } 
      } catch (e) {
        console.log(e);
      }
    },
  

    
  },
  subscriptions: {},
};
