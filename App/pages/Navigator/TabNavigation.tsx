import React, { useEffect, useState } from 'react';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { createNativeStackNavigator, } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import IconHome from '../../static/svg/IconHome.svg';
import IconHomeSelect from '../../static/svg/IconHomeSelect.svg';
import IconService from '../../static/svg/IconService.svg';
import IconServiceSelect from '../../static/svg/IconServiceSelect.svg';
import IconSer from '../../static/svg/IconSer.svg';
import MyIcon from '../../static/svg/MyIcon.svg';
import MyIconSelect from '../../static/svg/MyIconSelect.svg';
import ServiceIconSelect from '../../static/svg/serviceIconSelect.svg';
import HomeScreen from '../HomeScreen/HomeScreen';
import Mine from '../Mine/Mine';
import HouseManagement from '../Mine/HouseManagement';
import Confirm from '../Distribution/Confirm';
import DeviceUpdate from '../Distribution/DeviceUpdate';
import StartNetWork from '../Distribution/StartNetWork';
// wifi
import DeviceSetupScreen from '../Wifi/DeviceSetupScreen';
import BluetoothDeviceList from '../Wifi/BluetoothDeviceList';
import BluetoothNoDevice from '../Wifi/BluetoothNoDevice';
import BluetoothSearch from '../Wifi/BluetoothSearch';
import DeviceConfirmation from '../Wifi/DeviceConfirmation';
// import ConnectingDevice from '../Wifi/ConnectingDevice';
import GuideLine from '../Wifi/GuideLine';
import DeviceSolution from '../Wifi/DeviceSolution';
import WifiSelection from '../Wifi/WifiSelection';
import DeviceLoading from '../Wifi/DeviceLoading';
import DeviceConnectionFailed from '../Wifi/DeviceConnectionFailed';
import WifiSolution from '../Wifi/WifiSolution';
import DeviceConnectionSuccess from '../Wifi/DeviceConnectionSuccess';

import UpdateHome from '../Distribution/UpdateHome';
import Odu from '../Distribution/Odu';
import OduList from '../Distribution/OduList';
import Camera from '../Distribution/Camera';
import HouseUser from '../Mine/HouseUser';
import MessageCenter from '../Mine/MessageCenter';
import IduList from '../Distribution/IduList';
import OduMessage from '../Distribution/OduMessage';
import LoadingPage from '../Distribution/LoadingPage';
import PersonUpdateHome from '../Distribution/PersonUpdateHome';
import DeviceList from '../DeviceList/DeviceList';
import UserSetting from '../Mine/UserSetting';
import AccountSafety from '../Mine/AccountSafety';
import Preferences from '../Mine/Preferences';
import VRFInfo from '../Mine/VRFInfo';
import ScenesHome from '../Scenes/ScenesHome';
import ScenesAdd from '../Scenes/ScenesAdd';
import FirmwareVersion from '../Mine/FirmwareVersion';
import GateWayPage from '../Mine/GateWayPage';
import AppVersion from '../Mine/AppVersion';
import { useSelector } from 'react-redux';
import Yinsi from '../Mine/YinSi';
import TimerAdd from '../HomeScreen/Timer/TimerAdd';
import CarrierPage from '../Mine/CarrierPage';
import TimerAll from '../Mine/TimerAll';
import UpdateTeach from '../Distribution/UpdateTeach';

import ServiceHome from '../Services/ServiceHome';
import ServiceStatistic from '../Services/ServiceStatistic';
import ServiceStatisticDetail from '../Services/ServiceStatisticDetail';
import ServiceStatisticAlert from '../Services/ServiceStatisticAlert';

import TermsOfService from '../Mine/TermsOfService';
import SystemPermission from '../Mine/SystemPermission';
import ThirdParty from '../Mine/ThirdParty';
import PersonalInfor from '../Mine/PersonalInfor';
import { TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import OduCameraScreen from '../Distribution/OduCamera';
import OduListCameraScreen from '../Distribution/OduListCamera';
import ServiceMessage from '../Services/ServiceMessage';
import ServiceLv from '../Services/ServiceLv';
import ServiceShop from '../Services/ServiceShop';
import ServiceTask from '../Services/ServiceTask';
import ServiceLvDeta from '../Services/ServiceLvDeta';
// import { WebSocketProvider } from '../../utils/webScoketCommon';
import ServicePdf from '../Services/ServicePdf';
import ServicePro from '../Services/ServicePro';
import MoreFunction from '../HomeScreen/components/MoreFunction';
import OduListTian from '../Distribution/OduListTian';
import ScenesTianAdd from '../Scenes/ScenesTianAdd';
import MoreFunctionContrl from '../HomeScreen/components/MoreFunctionContrl';
import UpdateTeachVWV from '../Distribution/UpdateTeachVWV';
import UpdateTeachTian from '../Distribution/UpdateTeachTian';
import CameraScreenWifi from '../Distribution/CameraWifi';
import ScenesAddLinkAge from '../Scenes/ScenesAddLinkAge';
import AddLinkPage from '../Scenes/LinkAge/AddLinkPage';
import SelectHomePage from '../Scenes/LinkAge/SelectHomePage';
import AddLinkPageDIY from '../Scenes/LinkAge/AddLinkPageDIY';
import SelectOneOOne from '../Scenes/LinkAge/SelectOneOOne';
import AddLinkPageDIYSences from '../Scenes/LinkAge/AddLinkPageDIYSences';
import SelectDIYType from '../Scenes/LinkAge/SelectDIYType';
import MeteSelectPage from '../Scenes/LinkAge/MeteSelectPage';
import SelectTypePage from '../Scenes/LinkAge/SelectTypePage';
import SelectHomeFunctionPage from '../Scenes/LinkAge/SelectHomeFunctionPage';
import CillerControl from '../HomeScreen/chiller/CillerControl';
import ChillerMore from '../HomeScreen/chiller/CillerMore';
import ChillerDevice from '../HomeScreen/chiller/CillerDevice';
import CillerStatus from '../HomeScreen/chiller/CillerStatus';
import ScenesAddChiller from '../Scenes/ScenesAddChiller';
import UpdateTeachChiller from '../Distribution/UpdateTeachChiller';
import ChillerPage from '../Scenes/LinkAge/ChillerPage';
import ServiceEnergy from '../Services/ServiceEnergy';
import AirQualityDetail from '../HomeScreen/components/AirQualityDetail';
import UpdateTeachWH from '../Distribution/UpdateTeachWH';
import ScenesAddHF from '../Scenes/ScenesAddHF';
import ScenesAddLR from '../Scenes/ScenesAddLR';

import UpdateTeachAtw from '../Distribution/UpdateTeachAtw'
import ScenesAddAtw from '../Scenes/ScenesAddAtw';
import ATWDevice from '../HomeScreen/atw/ATWDevice';
import ATWControl from '../HomeScreen/atw/ATWControl';
const HomeStack = createNativeStackNavigator();

const HomeStackScreen = () => {
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerShown: false,
        orientation: 'portrait',
        gestureEnabled: true,
      }}>
      <HomeStack.Screen name="HomeMenu" component={HomeScreen} />
      <HomeStack.Screen name="TimerAdd" component={TimerAdd} />
      <MineStack.Screen name="MessageCenter" component={MessageCenter} />
      <MineStack.Screen name="cameraBarCode" component={Camera} />
      <MineStack.Screen name="PersonUpdateHome" component={PersonUpdateHome} />
      <MineStack.Screen name="IduList" component={IduList} />
      <MineStack.Screen name="LoadingPage" component={LoadingPage} />
      <MineStack.Screen name="atartNetWork" component={StartNetWork} />
      <MineStack.Screen name="ServiceMessageHome" component={ServiceMessage} />
      <MineStack.Screen name="MoreFunction" component={MoreFunction} />
      <MineStack.Screen
        name="MoreFunctionContrl"
        component={MoreFunctionContrl}
      />
      <MineStack.Screen name="OduListTian" component={OduListTian} />
      <MineStack.Screen
        name="DeviceSetupScreen"
        component={DeviceSetupScreen}
      />
      <MineStack.Screen name="BluetoothSearch" component={BluetoothSearch} />
      <MineStack.Screen
        name="BluetoothDeviceList"
        component={BluetoothDeviceList}
      />
      <MineStack.Screen
        name="BluetoothNoDevice"
        component={BluetoothNoDevice}
      />
      <MineStack.Screen
        name="DeviceConfirmation"
        component={DeviceConfirmation}
      />
      <MineStack.Screen name="WifiSelection" component={WifiSelection} />
      <MineStack.Screen
        name="DeviceConnectionFailed"
        component={DeviceConnectionFailed}
      />
      <MineStack.Screen
        name="DeviceConnectionSuccess"
        component={DeviceConnectionSuccess}
      />
      <MineStack.Screen name="WifiSolution" component={WifiSolution} />
      <MineStack.Screen name="DeviceSolution" component={DeviceSolution} />
      <MineStack.Screen name="DeviceLoading" component={DeviceLoading} />
      {/* <MineStack.Screen name="ConnectingDevice" component={ConnectingDevice} /> */}
      <MineStack.Screen name="CillerControl" component={CillerControl} />
      <MineStack.Screen name="ChillerMore" component={ChillerMore} />
      <MineStack.Screen name="ChillerDevice" component={ChillerDevice} />
      <MineStack.Screen name="CillerStatus" component={CillerStatus} />
      <MineStack.Screen name="ATWDevice" component={ATWDevice} />
      <MineStack.Screen name="ATWControl" component={ATWControl} />
      <MineStack.Screen name="AirQualityDetail" component={AirQualityDetail} />
    </HomeStack.Navigator>
  );
};

const AccountStack = createNativeStackNavigator();

const AccountStackScreen = () => {
  return (
    <AccountStack.Navigator
      initialRouteName="Account"
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        animation: 'slide_from_right',
      }}>
      <AccountStack.Group>
        <AccountStack.Screen name="Account" component={ScenesHome} />
        <AccountStack.Screen name="ScenesAdd" component={ScenesAdd} />
        <AccountStack.Screen name="ScenesTianAdd" component={ScenesTianAdd} />
        <AccountStack.Screen name="ScenesAddLinkAge" component={ScenesAddLinkAge} />
        <AccountStack.Screen name="MessageCenter" component={MessageCenter} />
        <AccountStack.Screen name="AddLinkPage" component={AddLinkPage} />
        <AccountStack.Screen name="AddLinkPageDIY" component={AddLinkPageDIY} />
        <AccountStack.Screen name="SelectHomePage" component={SelectHomePage} />
        <AccountStack.Screen name="SelectOneOOne" component={SelectOneOOne} />
        <AccountStack.Screen name="SelectDIYType" component={SelectDIYType} />
        <AccountStack.Screen name="MeteSelectPage" component={MeteSelectPage} />
        <AccountStack.Screen name="SelectTypePage" component={SelectTypePage} />
        <AccountStack.Screen name="SelectHomeFunctionPage" component={SelectHomeFunctionPage} />
        <AccountStack.Screen name="AddLinkPageDIYSences" component={AddLinkPageDIYSences} />
        <AccountStack.Screen name="ScenesAddChiller" component={ScenesAddChiller} />
        <AccountStack.Screen name="ScenesAddHF" component={ScenesAddHF} />
        <AccountStack.Screen name="ScenesAddLR" component={ScenesAddLR} />
        {/* <AccountStack.Screen name="ScenesAddJie" component={ScenesAddJie} />
        <AccountStack.Screen name="ScenesAddLJ" component={ScenesAddLJ} /> */}
        <AccountStack.Screen name="ChillerPage" component={ChillerPage} />
        <AccountStack.Screen name="ScenesAddAtw" component={ScenesAddAtw} />
        <AccountStack.Screen
          name="ServiceMessageScences"
          component={ServiceMessage}
        />
      </AccountStack.Group>
    </AccountStack.Navigator>
  );
};

const ServiceStack = createNativeStackNavigator();

const ServiceStackScreen = () => {
  return (
    <ServiceStack.Navigator
      initialRouteName="ServiceHome"
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
      }}>
      <ServiceStack.Group>
        <ServiceStack.Screen name="ServiceHome" component={ServiceHome} />
        <ServiceStack.Screen
          name="ServiceStatistic"
          component={ServiceStatistic}
        />
        <ServiceStack.Screen
          name="ServiceStatisticDetail"
          component={ServiceStatisticDetail}
        />
        <ServiceStack.Screen
          name="ServiceStatisticAlert"
          component={ServiceStatisticAlert}
        />
        <ServiceStack.Screen name="ServiceMessage" component={ServiceMessage} />
        <ServiceStack.Screen name="ServiceLv" component={ServiceLv} />
        <ServiceStack.Screen name="ServiceShop" component={ServiceShop} />
        <ServiceStack.Screen name="ServiceTask" component={ServiceTask} />
        <ServiceStack.Screen name="ServiceLvDeta" component={ServiceLvDeta} />
        <ServiceStack.Screen name="ServicePdf" component={ServicePdf} />
        <ServiceStack.Screen name="ServicePro" component={ServicePro} />
        <ServiceStack.Screen name="ServiceEnergy" component={ServiceEnergy} />
      </ServiceStack.Group>
    </ServiceStack.Navigator>
  );
};

const MineStack = createNativeStackNavigator();

const MineStackScreen = () => {
  return (
    <MineStack.Navigator
      initialRouteName="Mine"
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
      }}>
      <MineStack.Group>
        <MineStack.Screen
          name="Mine"
          component={Mine}
          options={{ gestureEnabled: true }}
        />
        <MineStack.Screen
          name="HouseManagement"
          component={HouseManagement}
          options={{ gestureEnabled: true }}
        />
        <MineStack.Screen
          name="HouseUser"
          component={HouseUser}
          options={{ gestureEnabled: true }}
        />
        <MineStack.Screen
          name="Confirm"
          component={Confirm}
          options={{ gestureEnabled: true }}
        />
        <MineStack.Screen name="DeviceUpdate" component={DeviceUpdate} />
        <MineStack.Screen name="StartNetWork" component={StartNetWork} />
        <MineStack.Screen
          name="DeviceSetupScreen"
          component={DeviceSetupScreen}
        />
        <MineStack.Screen name="BluetoothSearch" component={BluetoothSearch} />
        <MineStack.Screen
          name="BluetoothDeviceList"
          component={BluetoothDeviceList}
        />
        <MineStack.Screen
          name="BluetoothNoDevice"
          component={BluetoothNoDevice}
        />
        <MineStack.Screen
          name="DeviceConfirmation"
          component={DeviceConfirmation}
          options={{
            gestureEnabled: false, // 禁用左滑返回
          }}
        />
        <MineStack.Screen name="GuideLine" component={GuideLine} />
        <MineStack.Screen name="DeviceSolution" component={DeviceSolution} />
        <MineStack.Screen name="WifiSelection" component={WifiSelection} />
        <MineStack.Screen
          name="DeviceLoading"
          component={DeviceLoading}
        // options={{
        //   gestureEnabled: false, // 禁用左滑返回
        // }}
        />
        <MineStack.Screen
          name="DeviceConnectionFailed"
          component={DeviceConnectionFailed}
        // options={{
        //   gestureEnabled: false, // 禁用左滑返回
        // }}
        />
        <MineStack.Screen name="WifiSolution" component={WifiSolution} />
        <MineStack.Screen
          name="DeviceConnectionSuccess"
          component={DeviceConnectionSuccess}
        // options={{
        //   gestureEnabled: false, // 禁用左滑返回
        // }}
        />
        {/* <MineStack.Screen
          name="ConnectingDevice"
          component={ConnectingDevice}
        /> */}
        <MineStack.Screen name="UpdateHome" component={UpdateHome} />
        <MineStack.Screen name="Odu" component={Odu} />
        <MineStack.Screen name="OduList" component={OduList} />
        <MineStack.Screen name="cameraBarCode" component={Camera} />
        <MineStack.Screen name="MessageCenter" component={MessageCenter} />
        <MineStack.Screen name="IduList" component={IduList} />
        <MineStack.Screen name="OduMessage" component={OduMessage} />
        <MineStack.Screen name="LoadingPage" component={LoadingPage} />
        <MineStack.Screen
          name="PersonUpdateHome"
          component={PersonUpdateHome}
        />
        <MineStack.Screen name="DeviceList" component={DeviceList} />
        <MineStack.Screen name="UserSetting" component={UserSetting} />
        <MineStack.Screen name="AccountSafety" component={AccountSafety} />
        <MineStack.Screen name="Preferences" component={Preferences} />
        <MineStack.Screen name="VRFInfo" component={VRFInfo} />
        <MineStack.Screen name="FirmwareVersion" component={FirmwareVersion} />
        <MineStack.Screen name="GateWayPage" component={GateWayPage} />
        <MineStack.Screen name="AppVersion" component={AppVersion} />
        <MineStack.Screen name="YinSi" component={Yinsi} />
        <MineStack.Screen name="CarrierPage" component={CarrierPage} />
        <MineStack.Screen name="TimerAll" component={TimerAll} />
        <MineStack.Screen name="UpdateTeach" component={UpdateTeach} />
        <MineStack.Screen name="UpdateTeachVWV" component={UpdateTeachVWV} />
        <MineStack.Screen name="UpdateTeachTian" component={UpdateTeachTian} />
        <MineStack.Screen name="TermsOfService" component={TermsOfService} />
        <MineStack.Screen name='CameraScreenWifi' component={CameraScreenWifi} />
        <MineStack.Screen
          name="SystemPermission"
          component={SystemPermission}
        />
        <MineStack.Screen name="ThirdParty" component={ThirdParty} />
        <MineStack.Screen name="PersonalInfor" component={PersonalInfor} />
        <MineStack.Screen name="OduCameraScreen" component={OduCameraScreen} />
        <MineStack.Screen
          name="OduListCameraScreen"
          component={OduListCameraScreen}
        />
        <MineStack.Screen
          name="ServiceMessageMine"
          component={ServiceMessage}
        />
        <MineStack.Screen
          name="UpdateTeachChiller"
          component={UpdateTeachChiller}
        />
        <MineStack.Screen
          name="UpdateTeachAtw"
          component={UpdateTeachAtw}
        />
        <MineStack.Screen name="UpdateTeachWH" component={UpdateTeachWH} />
      </MineStack.Group>
    </MineStack.Navigator>
  );
};

const TabNavigator = createBottomTabNavigator();

const getHomeIcon = (focused: boolean) => {
  return focused ? <IconHomeSelect color={'#F93A3A'} /> : <IconHome />;
};
const getSceneIcon = (focused: boolean) => {
  return focused ? <IconServiceSelect color={'#F93A3A'} /> : <IconService />;
};
const getServiceIcon = (focused: boolean) => {
  return focused ? <ServiceIconSelect color={'#F93A3A'} /> : <IconSer />;
};
const getMineIcon = (focused: boolean) => {
  return focused ? <MyIconSelect color={'#F93A3A'} /> : <MyIcon />;
};

const getTabBarStyle = (routeName, showBottomBar) => {
  if (
    [
      'OduListTian',
      'cameraBarCode',
      'MessageCenter',
      'PersonUpdateHome',
      'IduList',
      'LoadingPage',
      'atartNetWork',
      'ServiceMessageHome',
      'DeviceSetupScreen',
      'BluetoothDeviceList',
      'BluetoothNoDevice',
      'DeviceConfirmation',
      'GuideLine',
      'BluetoothSearch',
      'DeviceSolution',
      'WifiSelection',
      'DeviceLoading',
      'DeviceConnectionFailed',
      'WifiSolution',
      'DeviceConnectionSuccess',
      // 'ConnectingDevice',
      'MoreFunctionContrl',
      'CillerControl',
      'ChillerMore',
      'ChillerDevice',
      'CillerStatus',
      'AirQualityDetail',
      'ATWControl',
      'ATWDevice'
    ].includes(routeName)
  ) {
    return {
      display: 'none',
    };
  } else if (showBottomBar) {
    return {
      backgroundColor: 'rgba(248, 250, 252, 1)',
      shadowColor: 'transparent',
      position: 'absolute',
    };
  } else {
    return {
      transform: [{ translateY: 200 }],
      position: 'absolute',
      display: 'none',
    };
  }
};

const TabNavigatorScreen = () => {
  const { showBottomBar, isTourActive } = useSelector(state => state.Control);
  const [tabSum, setTabSum] = useState({
    homeSum: 0,
    senceSum: 0,
    serviceSum: 0,
    mineSum: 0,
    SyeSum: 0,
  });
  const [tabVisible, setTabVisible] = useState(false);
  const [_, forceUpdate] = useState(0);
  useEffect(() => {
    setTabVisible(isTourActive);
    forceUpdate(n => n + 1); // 强制刷新 UI
  }, [isTourActive]);
  const loadClicks = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('tabSum');
      if (storedTabSum) {
        setTabSum(JSON.parse(storedTabSum)); // 解析并更新状态
      }
    } catch (error) {
      console.error('Failed ', error);
      await AsyncStorage.setItem('tabSum', JSON.stringify(tabSum)); // 保存到 AsyncStorage
    }
  };
  // 从 AsyncStorage 读取点击次数
  useEffect(() => {
    loadClicks();
  }, []);

  // 更新点击次数并存储到 AsyncStorage
  const handleTabPress = async tabKey => {
    try {
      const result = await AsyncStorage.getItem('tabSum');
      const storedTabSum = JSON.parse(result);
      const updatedTabSum = {
        ...storedTabSum,
        [tabKey]: storedTabSum[tabKey] + 1, // 更新对应 tab 的点击次数
      };

      await AsyncStorage.setItem('tabSum', JSON.stringify(updatedTabSum)); // 保存到 AsyncStorage
    } catch (error) {
      console.error('Failed to save tab clicks', error);
      await AsyncStorage.setItem('tabSum', JSON.stringify(tabSum)); // 保存到 AsyncStorage
    }
  };
  return (
    // <WebSocketProvider>
    <TabNavigator.Navigator
      screenOptions={{
        tabBarStyle: {
          backgroundColor: 'rgba(248, 250, 252, 1)',
          shadowColor: 'transparent',

        }, // 设置背景
      }}
      tabBarOptions={{
        activeTintColor: '#F93A3A', // 选中状态下的文本颜色
      }}>
      <TabNavigator.Screen
        name="首页"
        component={HomeStackScreen}
        options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? '';
          const tabBarStyle = getTabBarStyle(routeName, showBottomBar);

          return {
            lazy: true,
            headerShown: false,
            tabBarIcon: ({ focused }) => getHomeIcon(focused),
            tabBarStyle,
            tabBarButton: props => (
              <TouchableOpacity
                {...props}
                onPress={() => {
                  props.onPress?.();
                  handleTabPress('homeSum'); // 记录首页 tab 被点击的次数
                }}
              />
            ),
          };
        }}
      />
      <TabNavigator.Screen
        name="场景"
        component={AccountStackScreen}
        // options={{
        //   headerShown: false,
        //   tabBarIcon: IconService,
        // }}
        options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? '';
          // Dynamically set tabBarStyle based on the current route
          const tabBarStyle = tabVisible
            ? {
              position: 'absolute',
              backgroundColor: 'rgba(248, 250, 252, 1)',
              shadowColor: 'transparent',
              pointerEvents: 'none',
            }
            : ['ScenesAddHF', 'ScenesAddLR', 'ScenesAddJie', 'ScenesAddLJ', 'ChillerPage', 'ScenesAddAtw', 'ScenesAddChiller', 'SelectHomeFunctionPage', 'SelectTypePage', 'MeteSelectPage', 'SelectDIYType', 'AddLinkPageDIYSences', 'SelectOneOOne', 'ScenesAdd', 'MessageCenter', 'ServiceMessageScences', 'ScenesTianAdd', 'ScenesAddLinkAge', 'AddLinkPage', 'SelectHomePage', 'AddLinkPageDIY'].includes(
              routeName,
            )
              ? { display: 'none' }
              : {
                position: 'absolute',
                backgroundColor: 'rgba(248, 250, 252, 1)',
                shadowColor: 'transparent',
              };

          return {
            lazy: true,
            headerShown: false,
            tabBarStyle,
            tabBarIcon: ({ focused }) => getSceneIcon(focused),
            tabBarButton: props => (
              <TouchableOpacity
                {...props}
                onPress={async () => {
                  if (!tabVisible) {
                    props.onPress?.();
                    await handleTabPress('senceSum'); // 记录首页 tab 被点击的次数
                    await handleTabPress('SyeSum');
                  }
                }}
              />
            ),
          };
        }}
      />
      <TabNavigator.Screen
        name="服务"
        component={ServiceStackScreen}
        options={({ route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? '';
          // Dynamically set tabBarStyle based on the current route
          const tabBarStyle = tabVisible
            ? {
              position: 'absolute',
              backgroundColor: 'rgba(248, 250, 252, 1)',
              shadowColor: 'transparent',
              pointerEvents: 'none',
            }
            : [
              'ServiceLv',
              'ServiceShop',
              'ServiceTask',
              'ServiceMessage',
              'ServiceLvDeta',
              'ServicePdf',
              'ServiceEnergy',
            ].includes(routeName)
              ? {
                opacity: 0,
                pointerEvents: 'none',
                marginTop: -40,
                backgroundColor: '#fff',
                position: 'absolute',
                shadowColor: 'transparent',
              }
              : {
                position: 'absolute',
                backgroundColor: 'rgba(248, 250, 252, 1)',
                shadowColor: 'transparent',
              };

          return {
            lazy: true,
            headerShown: false,
            tabBarStyle,
            tabBarIcon: ({ focused }) => getServiceIcon(focused),
            tabBarButton: props => (
              <TouchableOpacity
                {...props}
                onPress={() => {
                  if (!tabVisible) {
                    props.onPress?.();
                    handleTabPress('serviceSum'); // 记录首页 tab 被点击的次数
                  }
                }}
              />
            ),
          };
        }}
      />
      <TabNavigator.Screen
        name="我的"
        component={MineStackScreen}
        options={({ navigation, route }) => {
          const routeName = getFocusedRouteNameFromRoute(route) ?? '';

          const tabBarStyle = tabVisible
            ? {
              position: 'absolute',
              backgroundColor: 'rgba(248, 250, 252, 1)',
              shadowColor: 'transparent',
              pointerEvents: 'none',
            }
            : [
              'DeviceList',
              'PersonUpdateHome',
              'LoadingPage',
              'OduMessage',
              'Confirm',
              'DeviceUpdate',
              'StartNetWork',
              'DeviceSetupScreen',
              'BluetoothDeviceList',
              'BluetoothNoDevice',
              'DeviceConfirmation',
              // 'ConnectingDevice',
              'GuideLine',
              'BluetoothSearch',
              'DeviceSolution',
              'WifiSelection',
              'DeviceLoading',
              'DeviceConnectionFailed',
              'WifiSolution',
              'DeviceConnectionSuccess',
              'UpdateHome',
              'Odu',
              'OduList',
              'cameraBarCode',
              'IduList',
              'Preferences',
              'VRFInfo',
              'FirmwareVersion',
              'UserSetting',
              'AccountSafety',
              'GateWayPage',
              'AppVersion',
              'YinSi',
              'UpdateTeach',
              'TermsOfService',
              'SystemPermission',
              'ThirdParty',
              'PersonalInfor',
              'OduCameraScreen',
              'OduListCameraScreen',
              'ServiceMessageMine',
              'UpdateTeachVWV',
              'UpdateTeachTian',
              'CameraScreenWifi',
              'UpdateTeachChiller',
              'UpdateTeachAtw',
              'UpdateTeachWH',
            ].includes(routeName)
              ? { display: 'none', position: 'absolute', pointerEvents: 'none' }
              : {
                position: 'absolute',
                backgroundColor: 'rgba(248, 250, 252, 1)',
                shadowColor: 'transparent',
              };

          return {
            lazy: true,
            headerShown: false,
            tabBarIcon: ({ focused }) => getMineIcon(focused),
            tabBarStyle,
            tabBarButton: props => (
              <TouchableOpacity
                {...props}
                onPress={() => {
                  if (!tabVisible) {
                    props.onPress?.();
                    handleTabPress('mineSum'); // 记录首页 tab 被点击的次数
                  }
                }}
              />
            ),
          };
        }}
      />
    </TabNavigator.Navigator>
    // </WebSocketProvider>
  );
};

export default TabNavigatorScreen;
