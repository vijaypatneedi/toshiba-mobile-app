import { appSceneList } from "../../services/test/appScenes";

  export default {
      namespace: 'Scenes',
      state: {
        ScenesDetails:'',  // 场景的详情
        AddOrEdit:'', // 修改还是新增
        ScenesDIY:false, // 场景自定义还是推荐
        ScenesMore:'',  // 单个场景的详细信息
        MySceneList:[], // 我的场景列表
        SceneList:[], // 场景列表
        dataLoading:true,

        LvMoreMessage:'', // 滤网详情界面
        LVMoreItem:'',
        SelectItemType:'',
        DeviceStatusFlag:'false',

        // 一键执行还是自定义标识位
        OneKeyExecFlag:false,
        // 设备详细信息
        SelectConfigStr:{},

        // 选定的执行设备
        SelectExecDevice:{},

        //自定义联动场景重复次数
        DiyRepeatNum:0,
        //自定义联动场景定时信息
        DiyTimeInfo:{},
        //天气信息选择
        WeatherInfo:{},

        //气象还是设备变化
        MetOrDevFlag:'',

        //自定义选定的设备iD
        DiySelectDeviceId:{},

        //自定义选定的条件信息
        DiySelectConfigStr:{},
        isMiniVWV:false,
        ifRoomMore:[],
        sceneNameMore:'',
        visibleTime:false,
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
            ScenesDetails:'',  // 场景的详情
            AddOrEdit:'', // 修改还是新增
            ScenesDIY:false, // 场景自定义还是推荐
            ScenesMore:'',  // 单个场景的详细信息
            MySceneList:[], // 我的场景列表
            SceneList:[], // 场景列表
          };
        },
      },
      effects: {
        *appSceneListAll({payload}, {call, put, select}) {
          try {
            yield put({
              type: 'updateState',
                payload: {dataLoading: true},
            })
            const res = yield call(appSceneList,(payload.currentHouseId));
            if (res.extensions.success) {
              let list = [];
              let mylist = [];
              res.data?.appSceneList?.map((item, index) => {
                if (item.sceneType === '1') {
                  mylist.push(item);
                } else {
                  list.push(item);
                }
              });
              yield put({
                type: 'updateState',
                payload: {MySceneList: mylist, SceneList:list,dataLoading:false},
              });
            }else {
              console.log(res.error[0].message);
              yield put({
                type: 'updateState',
                  payload: {dataLoading: false},
              })
            }
          } catch (e) {
            console.log(e);
            yield put({
              type: 'updateState',
                payload: {dataLoading: false},
            })
          }
        },
        *appSceneListAllResh({payload}, {call, put, select}) {
          try {
          
            const res = yield call(appSceneList,(payload.currentHouseId));
            if (res.extensions.success) {
              let list = [];
              let mylist = [];
              res.data?.appSceneList?.map((item, index) => {
                if (item.sceneType === '1') {
                  mylist.push(item);
                } else {
                  list.push(item);
                }
              });
              yield put({
                type: 'updateState',
                payload: {MySceneList: mylist, SceneList:list},
              });
            }else {
              console.log(res.error[0].message);
            }
          } catch (e) {
            console.log(e);
          }
        },
      },
      subscriptions: {},
    };
    