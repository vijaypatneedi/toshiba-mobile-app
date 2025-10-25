import * as React from 'react';
import {

  StyleSheet,
  View,
  Image,
  Pressable,
  SafeAreaView,
  Platform,
  BackHandler,
} from 'react-native';
import Text from '../../utils/Text';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import IconPng from '../../static/image/Icon.png';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Outline from '../../static/image/Outline.png';
import Settings from '../../static/image/settings-04.png';
import Dealers from '../../static/image/dealers.png';
import { useSelector } from 'react-redux';
import { UpdateTeachWH } from '../../utils/config';
const DeviceUpdate = () => {
  const navigation = useNavigation();
  const { maintainerType, sModuleMiniVWV } = useSelector(state => state.Distribution);
  // 禁用返回功能
  useFocusEffect(
    React.useCallback(() => {
      // 禁用Android硬件返回键
      const onBackPress = () => {
        // 阻止默认返回行为
        return true;
      };

      // 添加返回键监听
      if (Platform.OS === 'android') {
        const backHandler = BackHandler.addEventListener(
          'hardwareBackPress',
          onBackPress,
        );
        return () => backHandler.remove();
      }

      // 对于iOS，通过navigation options禁用手势返回
      navigation.setOptions({
        gestureEnabled: false,
        headerLeft: () => null,
        headerBackVisible: false,
      });

      return () => {
        // 清理函数：在页面失去焦点时恢复默认行为（如果需要）
        navigation.setOptions({
          gestureEnabled: true,
        });
      };
    }, [navigation]),
  );
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.view}>
        <View style={styles.navBar}>
          <View style={[styles.navBarSmall, styles.navBarSmallFlexBox]}>
            <View style={styles.leftControl}>
              <Pressable
                style={[styles.pressable, styles.toggleFlexBox]}
                onPress={() => navigation.navigate('StartNetWork')}>
                <MaterialCommunityIcons
                  name={'chevron-left'}
                  color={'#000'}
                  size={24}
                />
              </Pressable>
            </View>
            <View style={styles.text} />
          </View>
        </View>
        <View style={styles.airPurifierBottomSheet} />
        <Pressable
          style={styles.iconsignal01outlineParent}
          onPress={() => {
            navigation.navigate('UpdateHome');
          }}>
          <Image
            style={styles.iconsignal01outline}
            resizeMode="cover"
            source={Outline}
          />
          <Text style={[styles.text2, styles.oduTypo]}>开始配网</Text>
        </Pressable>
        {
          (sModuleMiniVWV === '65664' || sModuleMiniVWV === '65544') ? <Pressable
            style={[styles.iconsettings04Parent, styles.parentShadowBox,]}
            onPress={() => {
              if (sModuleMiniVWV === '65544') {
                navigation.navigate('UpdateTeachAtw');
                return
              }
              if (UpdateTeachWH) {
                navigation.navigate('UpdateTeachWH');
              } else {
                navigation.navigate('UpdateTeachChiller');
              }

            }}>
            <Image
              style={styles.iconsignal01outline}
              resizeMode="cover"
              source={Settings}
            />
            <Text style={[styles.odu, styles.oduTypo2]}>设备参数</Text>
          </Pressable> :
            <Pressable
              style={[styles.iconsettings04Parent, styles.parentShadowBox,]}
              onPress={() => {
                navigation.navigate('OduMessage');
              }}>
              <Image
                style={styles.iconsignal01outline}
                resizeMode="cover"
                source={Settings}
              />
              <Text style={[styles.odu, styles.oduTypo2]}>ODU基本参数</Text>
            </Pressable>
        }
       
         
        {maintainerType === '02' && sModuleMiniVWV !== '65664' && sModuleMiniVWV !== '65544' ? (
          <Pressable
            style={[styles.icondealersParent, styles.parentShadowBox]}
            onPress={() => {
              if (sModuleMiniVWV === '196609' || sModuleMiniVWV === '196610' || sModuleMiniVWV === '196611') { //miniVWV
                navigation.navigate('UpdateTeachVWV');
              } else if (sModuleMiniVWV === '65547') {
                navigation.navigate('UpdateTeachTian');
              } else {
                navigation.navigate('UpdateTeach');
              }

            }}>
            <Image
              style={styles.iconsignal01outline}
              resizeMode="cover"
              source={Dealers}
            />
            <Text style={[styles.odu, styles.oduTypo]}>维修入口</Text>
          </Pressable>
        ) : null}

        <View style={styles.view1}>
          <View style={styles.child} />
          <Text style={styles.text4}>设备调试</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  iconPosition1: {
    top: '50%',
    position: 'absolute',
  },
  navBarSmallFlexBox: {
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  toggleFlexBox: {
    borderRadius: 360,
    alignItems: 'center',
    flexDirection: 'row',
  },
  iconPosition: {
    display: 'none',
    position: 'absolute',
  },
  titleTypo: {
    fontFamily: 'Roobert TRIAL',
    textAlign: 'center',
  },
  valueSpaceBlock: {
    marginLeft: 4,
    flexDirection: 'row',
  },
  gm3Typo: {
    fontWeight: '500',
    textAlign: 'left',
    color: '#141923',
    fontFamily: 'Roobert TRIAL',
  },
  low1Typo: {
    lineHeight: 12,
    fontSize: 12,
    bottom: 1,
    color: '#6b7583',
    fontWeight: '500',
    fontFamily: 'Roobert TRIAL',
    position: 'absolute',
  },
  barPosition: {
    height: 48,
    marginTop: -36.5,
    top: '50%',
    left: 0,
    position: 'absolute',
  },
  selected1Position: {
    bottom: 0,
    right: 0,
    left: 0,
    position: 'absolute',
  },
  oduTypo: {
    marginTop: 3,
    letterSpacing: 1,
    fontFamily: 'PingFang SC',
    fontSize: 18,
    lineHeight: 30,
    textAlign: 'left',
  },
  oduTypo2: {
    marginTop: 3,
    letterSpacing: 1,
    fontFamily: 'PingFang SC',
    fontSize: 18,
    lineHeight: 30,
    textAlign: 'left',
  },
  parentShadowBox: {
    backgroundColor: '#F8FAFC',  // 白色背景
    borderRadius: 24,            // 圆角（和图上一样偏圆润）

    // iOS 阴影
    shadowColor: '#000',
    shadowOpacity: 0.1,          // 阴影透明度
    shadowRadius: 20,            // 模糊半径大一点，柔和
    shadowOffset: {
      width: 0,
      height: 8,                 // 阴影往下偏
    },

    // Android 阴影
    elevation: 6,

    paddingVertical: 20,
    alignItems: 'center',
    justifyContent: 'center',

    position: 'absolute',
  },
  time: {
    top: 1,
    letterSpacing: 0,
    lineHeight: 21,
    fontFamily: 'SF Pro Text',
    color: '#000005',
    height: 20,
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
    width: 54,
    left: 0,
    position: 'absolute',
  },
  statusbarTime: {
    height: 21,
    width: 54,
    borderRadius: 24,
  },
  leftSide: {
    paddingLeft: 10,
    paddingBottom: 3,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    flex: 1,
  },
  truedepthCamera: {
    marginLeft: -62.5,
    width: 80,
    left: '50%',
    top: '50%',
    marginTop: -18.5,
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
    position: 'absolute',
    overflow: 'hidden',
  },
  facetimeCamera: {
    marginLeft: 25.5,
    width: 37,
    left: '50%',
    marginTop: -18.5,
    top: '50%',
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
    overflow: 'hidden',
  },
  statusbarDynamicisland: {
    width: 125,
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
  },
  dynamicIsland: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  iconMobileSignal: {
    width: 18,
    height: 12,
  },
  wifiIcon: {
    width: 17,
    marginLeft: 8,
    height: 12,
  },
  statusbarBatteryIcon: {
    width: 27,
    height: 13,
    marginLeft: 8,
  },
  signalWifiBattery: {
    flexDirection: 'row',
  },
  rightSide: {
    paddingRight: 11,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    alignSelf: 'stretch',
    flex: 1,
  },
  statusbar: {
    height: 60,
    alignItems: 'flex-end',
    justifyContent: 'center',
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  stepperPadding: {
    height: 12,
    width: 393,
  },
  icon: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  pressable: {
    padding: 8,
    justifyContent: 'center',
  },
  leftControl: {
    zIndex: 0,
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  text: {
    marginLeft: -16.5,
    top: 10,
    width: 33,
    zIndex: 1,
    height: 24,
    left: '50%',
    alignItems: 'center',
    position: 'absolute',
  },
  navBarSmall: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    top: 10,
  },
  navBar: {
    paddingBottom: 8,
    width: 393,
    left: 0,
    top: 0,
    position: 'absolute',
  },
  title: {
    fontSize: 24,
    color: '#141923',
    lineHeight: 32,
    fontFamily: 'Roobert TRIAL',
    fontWeight: '600',
  },
  pm25: {
    textAlign: 'left',
    color: '#6b7583',
    fontWeight: '500',
    lineHeight: 24,
    fontFamily: 'Roobert TRIAL',
    fontSize: 16,
  },
  gm3: {
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 2,
    textAlign: 'left',
  },
  value: {
    alignItems: 'baseline',
  },
  temperature: {
    alignItems: 'baseline',
    flexDirection: 'row',
  },
  separatorIcon: {
    maxHeight: '100%',
    width: 1,
    marginLeft: 12,
    alignSelf: 'stretch',
  },
  value1: {
    alignItems: 'center',
  },
  humidity: {
    marginLeft: 12,
    alignItems: 'baseline',
    flexDirection: 'row',
  },
  stats: {
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  airPurifierDetail: {
    alignItems: 'center',
    width: 393,
  },
  circleIcon: {
    marginTop: -99.42,
    marginLeft: -99.96,
    width: 200,
    height: 200,
    left: '50%',
  },
  wrapper: {
    marginTop: -39.42,
    marginLeft: -48.96,
    left: '50%',
    alignItems: 'center',
  },
  airPurifierDial: {
    width: 280,
    height: 280,
    marginTop: 24,
  },
  label: {
    textAlign: 'left',
    lineHeight: 24,
    fontWeight: '500',
    fontSize: 16,
  },
  handleIcon: {
    width: 28,
    height: 28,
  },
  toggle: {
    backgroundColor: '#d0d5db',
    paddingLeft: 2,
    paddingTop: 2,
    paddingRight: 16,
    paddingBottom: 2,
    minWidth: 52,
  },
  autoWrapper: {
    alignItems: 'center',
    alignSelf: 'stretch',
  },
  low1: {
    textAlign: 'left',
    left: 0,
  },
  medium: {
    marginLeft: -22.5,
    left: '50%',
    textAlign: 'center',
  },
  turbo: {
    textAlign: 'right',
    right: 0,
  },
  bar: {
    backgroundColor: '#dde1e4',
    borderRadius: 1000,
    right: 0,
  },
  selected1: {
    backgroundColor: '#002eff',
    borderRadius: 1000,
    top: 0,
  },
  thermostatknobIcon: {
    marginTop: -20,
    right: 4,
    width: 40,
    height: 40,
  },
  selected: {
    width: 113,
  },
  speedBar: {
    width: 353,
    height: 73,
    marginTop: 24,
  },
  wrap3: {
    marginTop: 24,
    alignItems: 'center',
  },
  airPurifierWrapper: {
    top: 143,
    alignItems: 'center',
    justifyContent: 'center',
    left: 0,
  },
  homePosition: {
    transform: [
      {
        rotate: '180deg',
      },
    ],
    height: 5,
    width: 139,
    bottom: 8,
    marginLeft: 69.5,
    left: '50%',
    backgroundColor: '#000',
    borderRadius: 100,
    position: 'absolute',
  },
  homeIndicator: {
    height: 21,
  },
  airPurifierBottomSheet: {
    shadowColor: 'rgba(18, 18, 23, 0.04)',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: 132,
    justifyContent: 'flex-end',
    backgroundColor: '#f8fafc',
    shadowOpacity: 1,
    elevation: 50,
    shadowRadius: 50,
    shadowOffset: {
      width: 0,
      height: -12,
    },
    bottom: 0,
    right: 0,
    display: 'none',
    alignItems: 'center',
    left: 0,
    position: 'absolute',
    overflow: 'hidden',
  },
  d135099421Icon: {
    top: 37,
    left: 191,
    width: 199,
    height: 199,
  },
  iconsignal01outline: {
    width: 56,
    height: 56,
    overflow: 'hidden',
  },
  text2: {
    color: '#fff',
  },
  iconsignal01outlineParent: {
    top: 124,
    shadowColor: 'rgba(24, 145, 246, 0.25)',
    backgroundColor: '#F93A3A',
    paddingVertical: 16,

    width: 'auto',
    right: 40,
    left: 40,
    shadowOpacity: 1,
    elevation: 50,
    shadowRadius: 50,
    shadowOffset: {
      width: 0,
      height: -12,
    },
    borderRadius: 24,
    alignItems: 'center',
    position: 'absolute',
    overflow: 'hidden',
  },
  odu: {
    color: '#141923',
  },
  iconsettings04Parent: {
    top: 267,
    left: 41,
    right: 40,
  },
  icondealersParent: {
    top: 410,
    left: 42,
    right: 40,
  },
  icon1: {
    top: 516,
    left: 2,
    height: 315,
    width: 393,
  },
  child: {
    top: 20,
    left: 3,
    borderRadius: 4,
    backgroundColor: '#FFC7C8',
    width: 77,
    height: 8,
    position: 'absolute',
  },
  text4: {
    color: '#1b1a18',
    fontFamily: 'PingFang SC',
    fontSize: 20,
    textAlign: 'left',
    fontWeight: '500',
    lineHeight: 32,
    left: 0,
    top: 0,
    position: 'absolute',
  },
  view1: {
    top: 60,
    height: 32,
    left: 40,
    width: 'auto',
    position: 'absolute',
  },
  view: {
    borderRadius: 48,
    backgroundColor: '#fbfbfb',
    width: '100%',
    height: 852,
    overflow: 'hidden',
    flex: 1,
  },
  container: {
    backgroundColor: '#fbfbfb',
    width: '100%',
    height: 852,
    flex: 1,
  },
});

export default DeviceUpdate;
