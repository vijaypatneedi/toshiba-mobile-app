/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, {useEffect, useState} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import {NativeBaseProvider, extendTheme} from 'native-base';
import {
  ImageBackground,
  Platform,
  UIManager,
  LogBox,
  Alert,
} from 'react-native';

import {Provider} from 'react-redux';
import AppModel from './models/index';
import {create} from 'dva-core';

import Navigator from './pages/Navigator/Navigator';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import JPush from 'jpush-react-native';
import {TourGuideProvider} from 'rn-tourguide';
import TooltipComponent from './pages/HomeScreen/TourGuide/TooltipComponent';
import { createUserBehavior } from './services/test/appScenes';
import DeviceInfo from 'react-native-device-info';
import RootChecker from 'react-native-root-checker';
import RNExitApp from 'react-native-exit-app';
import { WebSocketProvider } from './utils/webScoketCommon';

const newColorTheme = {
  brand: {
    900: '#8287af',
    800: '#7c83db',
    700: '#b3bef6',
  },
};
const theme = extendTheme({colors: newColorTheme});


if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const App: React.FC = () => {
  useEffect(() => {
    const jsonValue = AsyncStorage.getItem('token');
   
  }, []);
  LogBox.ignoreAllLogs();
  //dva
  const app = create();
  AppModel.forEach(item => app.model(item));
  app.start();
  const store = app._store;

  const [openingApp, setOpeningApp] = useState(true);


  useEffect(() => {
    const checkRoot = async () => {
        try {
            const isRooted = await RootChecker.isRooted();
            if (isRooted) {
                Alert.alert(
                    "安全警告",
                    "该应用不支持在已root的设备上运行。",
                    [{ text: "关闭应用", onPress: () => RNExitApp.exitApp() }]
                );
            }
        } catch (error) {
            console.error("检查root状态时出错:", error);
        }
    };

    checkRoot();
}, []);

  useEffect(() => {
    setTimeout(() => {
      setOpeningApp(false);
    }, 1000);
  }, []);

  useEffect(()=>{
 
    if(Platform.OS === 'ios'){
      JPush.setLoggerEnable(true);
      JPush.init({"appKey":"2dc36803868d35345f77b6c4","channel":"dev","production":1});
      JPush.getRegistrationID(result =>
        {
          
          AsyncStorage.setItem('registerID',result?.registerID);
        }
        )
         //连接状态
      const connectListener = result => {
        console.log("connectListener:" + JSON.stringify(result))
      };
        JPush.addConnectEventListener(connectListener);
        //通知回调
      const  notificationListener = result => {
        console.log("notificationListener:" + JSON.stringify(result))
      };
      JPush.addNotificationListener(notificationListener);
    }
    const loadClicks = async () => {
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
          
          "IntelligentOpen":"智能净化启动",
          "FloorOpen":"地暖节能启动",
          "SleepOpen":"安心睡眠启动",
          "ComfortableOpen":"舒适除湿启动",

          "LvWangRK":"点击滤网统计入口",
          "LvWangMore":"浏览房间滤网时效页面",
          "LvWangDetail":"浏览房间滤网详情页面",
         
          "SMFWSum":"点击预约上门服务",
          "GDLVSum":"点击了解更多滤网",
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

          "IntelligentOpen":"场景-推荐场景",
          "FloorOpen":"场景-推荐场景",
          "SleepOpen":"场景-推荐场景",
          "ComfortableOpen":"场景-推荐场景",

          "LvWangRK":"服务",
          "LvWangMore":"房间滤网时效页",
          "LvWangDetail":"房间滤网详情页",
          
          "SMFWSum":"服务",
          "GDLVSum":"服务",
        };

        const getUserBehavior = (value) => {
          return ["SyeSum", "TimerAddList", "TimerList", "AllTimerList", "MessageCenter","LvWangMore","LvWangDetail"].includes(value) ? 0 : 1;
        }
        

        const getOperation = (value) => {
          return ["SyeSum", "TimerAddList", "TimerList", "AllTimerList", "MessageCenter","LvWangMore","LvWangDetail"].includes(value) ? "页面" : "按钮";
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
              IntelligentOpen:0,
              FloorOpen:0,
              SleepOpen:0,
              ComfortableOpen:0,
    
              LvWangRK:0,
              LvWangMore:0,
              LvWangDetail:0,
              
              SMFWSum:0,
              GDLVSum:0,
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
          IntelligentOpen:0,
          FloorOpen:0,
          SleepOpen:0,
          ComfortableOpen:0,

          LvWangRK:0,
          LvWangMore:0,
          LvWangDetail:0,
          
          SMFWSum:0,
          GDLVSum:0,
        }))
      }
    };

    setInterval(()=>{
 
      loadClicks()
    },60000)
 
  },[])

  if (openingApp) {
    return (
      <ImageBackground
        source={require('./static/splash.jpg')}
        resizeMode="stretch"
        style={{
          width: '100%',
          height: '100%',
        }}
      />
    );
  }

  return (
    <NativeBaseProvider theme={theme}>
      <Provider store={store}>
      <TourGuideProvider
          {...{
            borderRadius: 8,
            verticalOffset:-10,
            maskOffset:60,
            tooltipComponent: TooltipComponent,
          }}>
        <GestureHandlerRootView>
          <WebSocketProvider>
            <Navigator />
          </WebSocketProvider>
          
        </GestureHandlerRootView>
        </TourGuideProvider>
      </Provider>
    </NativeBaseProvider>
  );
};

export default App;
