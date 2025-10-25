import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import { createUserBehavior } from '../services/test/appScenes';
export const outLoadClicks = async () => {
    try {
      const userMessage = await AsyncStorage.getItem('userMessage');

      
      const storedTabSum = await AsyncStorage.getItem('tabSum');
      const storedMine = await AsyncStorage.getItem('MineTestingSum');
      const storedScenes = await AsyncStorage.getItem('ScenesTestingSum');
   
      const temp = {
        "homeSum":"首页icon",
        "senceSum":"场景icon",
        "serviceSum":"服务icon",
        "mineSum":"我的icon",

        "ShareHome":"分享住宅",

        "SaveQRCode":"保存至相册",

        "UserAdd":"添加用户入口(分享住宅)",


        "startAddSum":"点击开始配网",
        "userPeiWangSum":"用户配网流程",

        "shareHomeSum":"分享住宅",
        "saoSaoSum":"扫一扫",

        "Wind":"点击风速加减",
        "HWind":"点击横风向",
        "ZWind":"点击纵风向",
        "More":"更多功能开关",
        "HomeSwitch":"房间卡片开关",

        "SyeSum": "访问场景页",
        "ScenesAddSum": "新增场景",
        "allStartSum":"一键启动启动",
        "goHomeSum":"回家模式启动",
        "catDogSum":"宠物模式启动",
        "hengwenSum":"离家模式启动",
     
        "DeviceOutSum":"设备解绑",
        "OutSuccessSum":"解绑成功的用户",
        "DiySum":"个性化推荐",
        "CareSum":"关怀模式",

        "TimerAdd":"点击添加按钮",
        "TimerAddList": "浏览新增定时器页面",
        "TimerList": "浏览房间定时器列表",
        "TimerListAdd":"点击添加按钮",
        "TimerListSwitch":"点击开启按钮",
        "AllTimerList":"浏览全部定时器列表页",
        "AllTimerSwitch":"点击开启按钮",

        "MessageCenter":"浏览消息中心页面",


        "YinSiSum": "点击隐私协议入口",
        "TermsOfServiceSum": "点击服务条款入口",
        "SystemPermissionSum": "点击系统权限管理入口",
        "ThirdPartySum": "点击第三方信息共享入口",
        "LoginOutSum":"点击注销账号",
        "LoginOutSuccessSum":"成功注销数",

        "clickCS":"点击模式按钮",
      };


      const tempPage = {
        "homeSum":"底部tab",
        "senceSum":"底部tab",
        "serviceSum":"底部tab",
        "mineSum":"底部tab",

        "ShareHome":"分享住宅",

        "SaveQRCode":"生成住宅分享二维码",

        "UserAdd":"添加用户入口(分享住宅)",


        "startAddSum":"用户配网流程",
        "userPeiWangSum":"用户配网流程",


        "shareHomeSum":"更多功能入口",
        "saoSaoSum":"更多功能入口",


        "Wind":"设定风速、风向",
        "HWind":"设定风速、风向",
        "ZWind":"设定风速、风向",
        "More":"更多功能",
        "HomeSwitch":"房间卡片快捷开关",

        "SyeSum": "场景",
        "ScenesAddSum": "场景",
        "allStartSum":"场景-推荐场景",
        "goHomeSum":"场景-推荐场景",
        "catDogSum":"场景-推荐场景",
        "hengwenSum":"场景-推荐场景",

        "DeviceOutSum":"设备解绑",
        "OutSuccessSum":"设备解绑",
        "DiySum":"偏好设置",
        "CareSum":"偏好设置",


        "TimerAdd":"定时器入口",
        "TimerAddList": "新增定时器",
        "TimerList": "房间定时器列表",
        "TimerListAdd":"房间定时器列表",
        "TimerListSwitch":"房间定时器列表",
        "AllTimerList":"全部定时器列表",
        "AllTimerSwitch":"全部定时器列表",

        "MessageCenter":"消息中心列表",

        "YinSiSum": "我的-设置",
        "TermsOfServiceSum": "我的-设置",
        "SystemPermissionSum": "我的-设置",
        "ThirdPartySum": "我的-设置",
        "LoginOutSum":"我的-设置-注销账号",
        "LoginOutSuccessSum":"我的-设置-注销账号",

        "clickCS":"设定模式",

      };

      const getUserBehavior = (value) => {
        return ["SyeSum", "TimerAddList", "TimerList", "AllTimerList", "MessageCenter"].includes(value) ? 0 : 1;
      }
      

      const getOperation = (value) => {
        return ["SyeSum", "TimerAddList", "TimerList", "AllTimerList", "MessageCenter"].includes(value) ? "页面" : "按钮";
      }
      
      let result = [];
      await Object.keys(JSON.parse(storedTabSum))?.map(item=>{
        if(JSON.parse(storedTabSum)[item] > 0){
          result.push({
            user_id: JSON.parse(userMessage)?.userId,
            phonenumber: JSON.parse(userMessage)?.phonenumber,
            phone_model: DeviceInfo.getModel(),
            visit_page: tempPage[item],
            user_behavior: getUserBehavior(item),
            usage_function: temp[item],
            operation_target: getOperation(item),
            usage_count: JSON.parse(storedTabSum)[item],
          })
        }
      
      })
      await Object.keys(JSON.parse(storedMine))?.map(item=>{
        if(JSON.parse(storedMine)[item] > 0){
          result.push({
            user_id: JSON.parse(userMessage)?.userId,
            phonenumber: JSON.parse(userMessage)?.phonenumber,
            phone_model: DeviceInfo.getModel(),
            visit_page: tempPage[item],
            user_behavior: getUserBehavior(item),
            usage_function: temp[item],
            operation_target: getOperation(item),
            usage_count: JSON.parse(storedMine)[item],
          })
        }
      
      })
      await Object.keys(JSON.parse(storedScenes))?.map(item=>{
        if(JSON.parse(storedScenes)[item] > 0){
          result.push({
              user_id: JSON.parse(userMessage)?.userId,
            phonenumber: JSON.parse(userMessage)?.phonenumber,
            phone_model: DeviceInfo.getModel(),
            visit_page: tempPage[item],
            user_behavior: getUserBehavior(item),
            usage_function: temp[item],
            operation_target: getOperation(item),
            usage_count: JSON.parse(storedScenes)[item],
          })
        }
      
      })
  
      
      result?.length>0 && await createUserBehavior(result).then(res=>{
     
        if(res?.data?.createUserBehavior){
          AsyncStorage.setItem('tabSum',JSON.stringify({
            homeSum: 0,
            senceSum: 0,
            serviceSum: 0,
            mineSum: 0,
            SyeSum:0,
          }))
          AsyncStorage.setItem('MineTestingSum',JSON.stringify({
            YinSiSum: 0,
            TermsOfServiceSum: 0,
            SystemPermissionSum: 0,
            ThirdPartySum: 0,
            LoginOutSum:0,
            LoginOutSuccessSum:0,
            DeviceOutSum:0,
            DiySum:0,
            CareSum:0,
            TimerAdd:0,
            TimerAddList:0,
            TimerList: 0,
            TimerListAdd:0,
            TimerListSwitch:0,
            AllTimerList:0,
            AllTimerSwitch:0,
            ShareHome:0,
            SaveQRCode:0,
            startAddSum:0,
            More:0,
            Wind:0,
            HWind:0,
            ZWind:0,
            userPeiWangSum:0,
            saoSaoSum:0,
            HomeSwitch:0,
            UserAdd:0,
            shareHomeSum:0,
            OutSuccessSum:0,
            clickCS:0,
          }))
          AsyncStorage.setItem('ScenesTestingSum', JSON.stringify({
            ScenesAddSum: 0,
            allStartSum:0,
            goHomeSum:0,
            catDogSum:0,
            hengwenSum:0,
            MessageCenter:0,
          }))
        }
      })
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
    
      AsyncStorage.setItem('MineTestingSum',JSON.stringify({
        YinSiSum: 0,
        TermsOfServiceSum: 0,
        SystemPermissionSum: 0,
        ThirdPartySum: 0,
        LoginOutSum:0,
        LoginOutSuccessSum:0,
        DeviceOutSum:0,
        DiySum:0,
        CareSum:0,
        TimerAdd:0,
        TimerList: 0,
        TimerAddList:0,
        TimerListAdd:0,
        TimerListSwitch:0,
        AllTimerList:0,
        AllTimerSwitch:0,
        ShareHome:0,
        SaveQRCode:0,
        startAddSum:0,
        More:0,
        Wind:0,
        HWind:0,
        ZWind:0,
        userPeiWangSum:0,
        saoSaoSum:0,
        HomeSwitch:0,
        UserAdd:0,
        shareHomeSum:0,
        OutSuccessSum:0,
        clickCS:0,
      }))
      AsyncStorage.setItem('ScenesTestingSum', JSON.stringify({
        ScenesAddSum: 0,
        allStartSum:0,
        goHomeSum:0,
        catDogSum:0,
        hengwenSum:0,
        MessageCenter:0,
      }))
    }
  };