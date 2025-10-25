import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,

  Image,
  Pressable,
  SafeAreaView,
  Keyboard,
  Platform,
  BackHandler
} from 'react-native';
import Text from '../../utils/Text';
import IconPng from '../../static/image/Icon.png';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { FormControl, Input, Flex, Icon } from 'native-base';
import SelectModal from '../Login/SelectModal';
import { BlurView } from '@react-native-community/blur';
import { appHouseEdit, appOduListTian } from '../../services/test/MutaQuery';
import { useDispatch, useSelector } from 'react-redux';
import ErrorModal from '../Login/ErrorModal';
import { appWebsocketGatewayCode } from '../../services/test/appScenes';

const PersonUpdateHome = props => {
  const {
    personFlag,
    houseId,
    city,
    province,
    district,
    houseName,
    fullAddress,
    gatewayId,
    sModuleMiniVWV
  } = useSelector(state => state.Distribution);
  const navigation = useNavigation();
  const [selectVisible, setSelectVisible] = useState(false);
  const [address, setAddress] = useState(fullAddress || '');
  const dispatch = useDispatch();
  const [pickResult, setPickResult] = useState(
    city
      ? {
        items: [{ label: province }, { label: city }, { label: district }],
      }
      : [],
  );
  const [addressErrorVisible, setAddressErrorVisible] = useState(false);
  const [addressError, setAddressError] = useState('');

  const [nextVisible, setNextVisible] = useState(false);
  const [roomName, setRoomName] = useState(houseName || '');
  const [roomErrorVisible, setRoomErrorVisible] = useState(false);
  const [roomError, setroomError] = useState('');
  const [pickErrorVisible, setPickErrorVisible] = useState(false);

  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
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
  useEffect(() => {
    if (roomName === '' || roomName === null || addressErrorVisible) {
      setNextVisible(false);
    } else {
      setNextVisible(true);
    }
    if (pickResult?.items?.length > 0) {
      setPickErrorVisible(false);
    }
  }, [address, pickResult, roomName]);

  const getAddress = value => {
    if (value.length <= 100) {
      setAddressErrorVisible(false);
    } else {
      setAddressErrorVisible(true);
      setAddressError('不能超过100个字符');
    }
    setAddress(value);
  };

  const getRoom = value => {
    const noSpaceValue = value.replace(/\s+/g, ''); // 去掉所有空格

    if (noSpaceValue.length <= 20) {
      setRoomErrorVisible(false);
      setNextVisible(true);
    } else {
      setRoomErrorVisible(true);
      setroomError('不能超过20个字符');
    }
    setRoomName(noSpaceValue);
  };


  const addressResult = () => {
    if (addressErrorVisible) {
      return (
        <>
          <Flex direction="row" ml="2" mt="-2">
            <Icon
              as={<MaterialCommunityIcons name="alert-circle-outline" />}
              size={3}
              mr="1"
              // mt="0.5"
              color="error.600"
            />
            <Text style={styles.textStyles}>{addressError}</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };

  const roomResult = () => {
    if (roomErrorVisible) {
      return (
        <>
          <Flex direction="row" ml="2" mt="-2">
            <Icon
              as={<MaterialCommunityIcons name="alert-circle-outline" />}
              size={3}
              mr="1"
              // mt="0.5"
              color="error.600"
            />
            <Text style={styles.textStyles}>{roomError}</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };

  const pickResultMess = () => {
    if (pickErrorVisible && pickResult.length === 0) {
      return (
        <>
          <Flex direction="row" mt="1">
            <Icon
              as={<MaterialCommunityIcons name="alert-circle-outline" />}
              size={3}
              mr="1"
              // mt="0.5"
              color="error.600"
            />
            <Text style={styles.textStyles}>请选择地区</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };

  const nextSubmit = () => {
    if (!roomName) {
      setRoomErrorVisible(true);
      setroomError('请输入住宅名称');
    } else if (!roomErrorVisible && !addressErrorVisible) {
      // 调用接口验证

      appHouseEdit({
        houseId: houseId,
        houseName: roomName,
        province: pickResult.length !== 0 ? pickResult?.items[0]?.label : '',
        city: pickResult.length !== 0 ? pickResult?.items[1]?.label : '',
        district: pickResult.length !== 0 ? pickResult?.items[2]?.label : '',
        fullAddress: address,
      })
        .then(json => {
          if (json.extensions.success) {
            appOduListTian(gatewayId).then(res => {
              console.log(res);

              if (res?.data?.appOduList?.[0]?.sModule !== '65547' && sModuleMiniVWV !== '65664' && sModuleMiniVWV !== '65544') {
                appWebsocketGatewayCode(gatewayId).then(res => {
                  console.log(res);
                  if (res?.extensions?.success) {
                    dispatch({
                      type: 'Distribution/updateState',
                      payload: {
                        SwitchListCode: res?.data?.appWebsocketGatewayCode,
                      },
                    });
                    navigation.navigate('IduList');
                  }
                });
              } else {
                navigation.navigate('OduListTian');
              }
            })

          } else {
            setErrorVisible(true);
            setErrorMessage(json.extensions.errors[0].message);
            console.log(json.extensions.errors[0].message);
          }
        })
        .catch(error => console.error(error));
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.view}>
        <View style={styles.navBar}>
          <View style={styles.scrollBg} />
          <View style={styles.navBarSmall}>
            <View style={styles.navBarcontrols}>
              <View style={styles.view1}>
                <Pressable
                  onPress={() => {
                    // navigation.goBack();
                    navigation.navigate('HomeMenu');

                  }}>
                  <MaterialCommunityIcons
                    name={'chevron-left'}
                    color={'#000'}
                    size={24}
                  />
                </Pressable>
              </View>
            </View>
          </View>
        </View>

        <View style={[styles.button, styles.icon1Layout]} />
        <Pressable
          style={nextVisible ? styles.buttonSuccess : styles.button1}
          onPress={() => nextSubmit()}>
          <View style={styles.wrapSpaceBlock}>
            <Text
              style={
                nextVisible
                  ? [styles.button2Success, styles.textTypo1]
                  : [styles.button2, styles.textTypo1]
              }>
              下一步
            </Text>
          </View>
        </Pressable>
        <View style={[styles.textInputSingleLine, styles.textPosition1]} />
        <View style={styles.view4}>
          <View style={styles.rectangleView} />
          <Text style={[styles.text6, styles.textTypo1]}>
            {personFlag ? '请确认您的住宅名' : '请录入住宅信息'}
          </Text>
        </View>

        <View style={[styles.textInputSingleLine4, styles.textPosition1]}>
          <View style={styles.inputLabel}>
            <Text style={[styles.label, styles.textTypo1]}>
              <Text style={styles.text7}>住宅名称</Text>
              <Text style={styles.text8}>*</Text>
            </Text>
          </View>
          <FormControl style={{ marginTop: 8 }} isInvalid={roomErrorVisible}>
            <Input
              h={52}
              type="text"
              variant="rounded"
              rounded={16}
              backgroundColor="#fff"
              _focus={{
                borderColor: '#002EFF', // 输入时边框颜色
              }}
              value={roomName}
              onChangeText={value => getRoom(value)}
              _input={{
                fontSize: 16,
                fontFamily: 'PingFang SC',
                color: '#a1a09f',
                paddingLeft: 6,
              }}
            />
            <FormControl.ErrorMessage>{roomResult()}</FormControl.ErrorMessage>
          </FormControl>
        </View>
        <View style={styles.textPosition}>
          <View style={styles.inputLabel}>
            <Text style={[styles.label, styles.textTypo1]}>
              <Text style={styles.text7}>省市区</Text>
              {/* <Text style={styles.text8}>*</Text> */}
            </Text>
          </View>
          <Pressable onPress={() => { setSelectVisible(true); Keyboard.dismiss() }}>
            <View
              style={
                pickErrorVisible
                  ? [styles.inpotError, styles.inputBorder]
                  : [styles.input, styles.inputBorder]
              }>
              <View style={[styles.wrapText, styles.wrapSpaceBlock]}>
                <Text style={[styles.placeholder, styles.text5Typo]}>
                  {pickResult?.items
                    ?.map((item: any) => item.label)
                    .join(',') || ' 请选择省市区'}
                </Text>
              </View>
              <MaterialCommunityIcons
                name="chevron-down"
                size={24}
                style={styles.iconTrailing}
              />
              {/* <Image style={styles.iconTrailing} resizeMode="cover" source="Icon Trailing.png" /> */}
            </View>
          </Pressable>
          {pickResultMess()}
        </View>
        <View style={[styles.textInputSingleLine3, styles.textPosition1]}>
          <View style={styles.inputLabel}>
            <Text style={[styles.label, styles.textTypo1]}>
              <Text style={styles.text7}>详细地址</Text>
              {/* <Text style={styles.text8}>*</Text> */}
            </Text>
          </View>
          <FormControl style={{ marginTop: 8 }} isInvalid={addressErrorVisible}>
            <Input
              h={52}
              placeholder="请输入"
              type="text"
              variant="rounded"
              rounded={16}
              backgroundColor="#fff"
              _focus={{
                borderColor: '#002EFF', // 输入时边框颜色
              }}
              value={address}
              onChangeText={value => getAddress(value)}
              _input={{
                fontSize: 16,
                fontFamily: 'PingFang SC',
                color: '#a1a09f',
                paddingLeft: 6,
              }}
            />
            <FormControl.ErrorMessage>
              {addressResult()}
            </FormControl.ErrorMessage>
          </FormControl>
        </View>
        {selectVisible && (
          <BlurView
            style={styles.absolute}
            blurType="light"
            blurAmount={5}
            reducedTransparencyFallbackColor="white"
          />
        )}
        <SelectModal
          isOpen={selectVisible}
          onCancel={() => setSelectVisible(false)}
          onSubmit={value => setPickResult(value)}
          nowData={pickResult}
        />
        <ErrorModal
          isOpen={errorVisible}
          onCancel={() => {
            setErrorVisible(false);
          }}
          errorMessage={errorMessage}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  textStyles: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'black',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  cameraPosition: {
    left: '50%',
    position: 'absolute',
  },
  cursorPosition: {
    right: 0,
    bottom: 0,
  },
  icon1Layout: {
    height: 48,
    position: 'absolute',
  },
  textTypo1: {
    textAlign: 'left',
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  vectorBg: {
    backgroundColor: '#002eff',
    position: 'absolute',
  },
  textTypo: {
    color: '#252a32',
    textAlign: 'left',
    fontFamily: 'PingFang SC',
    lineHeight: 28,
    fontSize: 16,
  },
  textLayout: {
    height: 28,
    display: 'none',
    position: 'absolute',
  },
  text5Typo: {
    color: '#a1a09f',
    textAlign: 'left',
    fontFamily: 'PingFang SC',
  },
  itemLayout: {
    height: 1,
    width: 90,
    borderTopWidth: 1,
    top: 14,
    borderStyle: 'solid',
    position: 'absolute',
  },
  textPosition1: {
    left: 20,
    right: 20,
    width: 'auto',
    justifyContent: 'center',
    position: 'absolute',
  },
  textPosition: {
    top: 252,
    left: 20,
    right: 20,
    width: 'auto',
    justifyContent: 'center',
    position: 'absolute',
  },
  inputBorder: {
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 16,
    borderStyle: 'solid',
    padding: 12,
    flexDirection: 'row',
    alignSelf: 'stretch',
    backgroundColor: '#fff',
  },
  wrapSpaceBlock: {
    paddingVertical: 0,
    paddingHorizontal: 8,
    flexDirection: 'row',
  },
  scrollBg: {
    opacity: 0.05,
    zIndex: 0,
    backgroundColor: '#fff',
    bottom: 0,
    right: 0,
    left: 0,
    top: 0,
    position: 'absolute',
  },
  time: {
    top: 1,
    letterSpacing: 0,
    lineHeight: 21,
    fontWeight: '600',
    fontFamily: 'SF Pro Text',
    color: '#000005',
    textAlign: 'center',
    height: 20,
    fontSize: 16,
    width: 54,
    left: 0,
    position: 'absolute',
  },
  statusbarTime: {
    borderRadius: 24,
    height: 21,
    width: 54,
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
    overflow: 'hidden',
    top: '50%',
    left: '50%',
    marginTop: -18.5,
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
  },
  facetimeCamera: {
    marginLeft: 25.5,
    width: 37,
    overflow: 'hidden',
    top: '50%',
    left: '50%',
    marginTop: -18.5,
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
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
    zIndex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  stepperPadding: {
    zIndex: 2,
    height: 12,
    width: 393,
  },
  icon: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  view1: {
    padding: 8,
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  navBarcontrols: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  navBarSmall: {
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 2,
    zIndex: 3,
    top: 10,
    alignItems: 'center',
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  navBar: {
    paddingBottom: 16,
    width: 393,
    left: 0,
    top: 0,
    position: 'absolute',
  },
  bottomFadeIcon: {
    height: 50,
    bottom: 0,
    width: 393,
    position: 'absolute',
  },
  homeIndicator1: {
    marginLeft: 69.5,
    bottom: 8,
    width: 139,
    height: 5,
    transform: [
      {
        rotate: '180deg',
      },
    ],
    left: '50%',
    backgroundColor: '#000',
    borderRadius: 100,
  },
  homeIndicator: {
    backgroundColor: '#f8fafc',
    height: 21,
    bottom: 0,
    width: 393,
    left: 0,
    position: 'absolute',
  },
  button: {
    top: 528,
    left: 18,
    backgroundColor: '#062dd7',
    display: 'none',
    width: 353,
    height: 48,
    shadowOpacity: 1,
    elevation: 6,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowColor: 'rgba(24, 145, 246, 0.08)',
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button2: {
    color: '#141923',
    lineHeight: 28,
    fontSize: 18,
    fontFamily: 'PingFang SC',
  },
  button2Success: {
    color: '#fff',
    lineHeight: 28,
    fontSize: 18,
    fontFamily: 'PingFang SC',
  },
  button1: {
    top: 466,
    padding: 12,
    backgroundColor: '#e3e8ef',
    left: 20,
    right: 20,
    height: 48,
    width: 'auto',
    borderRadius: 360,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    position: 'absolute',
  },
  buttonSuccess: {
    top: 466,
    padding: 12,
    backgroundColor: '#E51F1C',
    left: 20,
    right: 20,
    height: 48,
    width: 'auto',
    borderRadius: 360,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    position: 'absolute',
  },
  vector: {
    height: '100%',
    top: '0%',
    right: '0%',
    bottom: '0%',
    left: '0%',
    borderRadius: 4,
    width: '100%',
  },
  iconcheck: {
    marginTop: -7,
    marginLeft: -7,
    width: 14,
    height: 14,
    overflow: 'hidden',
    top: '50%',
    left: '50%',
  },
  checkbox: {
    width: 16,
    height: 16,
    overflow: 'hidden',
  },
  text: {
    width: 65,
    marginLeft: 8,
  },
  checkboxwithLabel: {
    top: 450,
    left: 272,
    display: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    position: 'absolute',
  },
  text1: {
    left: 72,
    width: 49,
    top: 582,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text2: {
    left: 251,
    width: 49,
    top: 582,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text3: {
    color: '#1b1a18',
    lineHeight: 28,
    fontSize: 18,
    fontFamily: 'PingFang SC',
    left: 0,
    top: 0,
    position: 'absolute',
  },
  text4: {
    left: 112,
    color: '#bdbcbb',
    lineHeight: 28,
    fontSize: 16,
    top: 0,
    position: 'absolute',
  },
  child: {
    top: 4,
    left: 92,
    borderColor: '#bdbcbb',
    borderRightWidth: 1,
    width: 1,
    borderStyle: 'solid',
    height: 21,
    position: 'absolute',
  },
  view2: {
    top: 264,
    left: 41,
    width: 192,
  },
  text5: {
    left: 101,
    fontSize: 12,
    lineHeight: 20,
    top: 0,
    position: 'absolute',
  },
  item: {
    left: 185,
    borderColor: 'rgba(0, 0, 0, 0.45)',
  },
  inner: {
    borderColor: 'rgba(0, 0, 0, 0)',
    left: 0,
  },
  icon1: {
    top: 35,
    left: 110,
    width: 48,
    overflow: 'hidden',
  },
  view3: {
    top: 683,
    left: 60,
    width: 274,
    height: 83,
    display: 'none',
    position: 'absolute',
  },
  textInputSingleLine: {
    top: 262,
    height: 52,
    display: 'none',
  },
  rectangleView: {
    top: 20,
    left: 3,
    width: 132,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFC7C8',
    position: 'absolute',
  },
  text6: {
    fontSize: 20,
    lineHeight: 32,
    color: '#4d4d4d',
    left: 0,
    top: 0,
    position: 'absolute',
  },
  view4: {
    top: 60,
    left: 32,
    width: 'auto',
    height: 32,
    position: 'absolute',
  },
  textInputSingleLine1: {
    height: 84,
    display: 'none',
  },
  text7: {
    color: '#141923',
  },
  text8: {
    color: '#ea0029',
  },
  label: {
    lineHeight: 24,
    fontSize: 16,
  },
  inputLabel: {
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  placeholder: {
    fontWeight: '500',
    lineHeight: 28,
    fontSize: 16,
    flex: 1,
  },
  wrapText: {
    flex: 1,
  },
  iconTrailing: {
    width: 28,
    height: 24,
  },
  input: {
    borderColor: '#d0d5db',
  },
  inpotError: {
    borderColor: 'red',
  },
  cursor: {
    borderRadius: 2,
    bottom: 0,
    right: 0,
    left: 0,
    top: 0,
  },
  cursorBefore: {
    width: 2,
    height: 18,
  },
  placeholder1: {
    fontWeight: '500',
  },
  textwrap: {
    alignItems: 'center',
    flex: 1,
  },
  input1: {
    borderColor: '#002eff',
    shadowOpacity: 1,
    elevation: 6,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowColor: 'rgba(24, 145, 246, 0.08)',
    marginTop: 8,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  textInputSingleLine3: {
    top: 362,
  },
  textInputSingleLine4: {
    top: 142,
  },
  view: {
    borderRadius: 48,
    backgroundColor: '#fbfbfb',
    height: 852,
    width: '100%',
    flex: 1,
  },
  container: {
    backgroundColor: '#fbfbfb',
    width: '100%',
    height: 852,
    flex: 1,
  },
});

export default PersonUpdateHome;