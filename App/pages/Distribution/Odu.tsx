import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,
  
  Image,
  Pressable,
  SafeAreaView,
} from 'react-native';
import Text from '../../utils/Text';
import IconPng from '../../static/image/Icon.png';
import {useNavigation} from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {Input, Icon, FormControl, Flex, Popover, Center} from 'native-base';
import BaseTooltipIcon from '../../static/svg/BaseTooltipIcon.svg';
import {appOduMain,appOduMainQuery} from '../../services/test/MutaQuery';
import {useDispatch, useSelector} from 'react-redux';
import ErrorModal from '../Login/ErrorModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Odu = props => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const {gatewayId,oduCode} = useSelector(state => state.Distribution);
  const [oduIds, setOduIds] = useState(props.route.params?.value || '');

  const [oduIdsErrorVisible, setOduIdsErrorVisible] = useState(false);
  const [oduIdsError, setOduIdsError] = useState('');

  const [nextVisible, setNextVisible] = useState(false);

  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const getOduIds = value => {
    if (value) {
      setNextVisible(true);
      setOduIdsErrorVisible(false);
    }
    setOduIds(value);
  };
  useEffect(()=>{
    appOduMainQuery(gatewayId).then(res=>{
      if(res.extensions?.success){
        setOduIds(res?.data?.appOduMain?.snCode);
      }
    })
  },[])
  useEffect(()=>{
    console.log("oduCode:",oduCode);
    
    setOduIds(oduCode)
  },[oduCode])
  useEffect(() => {
    if (oduIds) {
      setNextVisible(true);
      setOduIdsErrorVisible(false);
    } else {
      setNextVisible(false);
    }
  }, [oduIds]);

  const nextSubmit = () => {
    if (!oduIds) {
      setOduIdsErrorVisible(true);
      setOduIdsError('请先输入序列号');
    } else {
      appOduMain(oduIds, gatewayId)
        .then(json => {
          if (json.extensions.success) {
            navigation.navigate('OduList', {
              value: {List: json.data.appOduMain, OduIds: oduIds},
            });
            dispatch({
              type: 'Distribution/updateState',
              payload: {
                OduIds: oduIds,
              },
            });
          } else {
            setErrorVisible(true);
            setErrorMessage(json.extensions.errors[0].message);
          }
        })
        .catch(error => {});
    }
  };

  const addressResult = () => {
    if (oduIdsErrorVisible) {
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
            <Text style={styles.textStyles}>{oduIdsError}</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };

  const handleAction = async () => {
    dispatch({
      type: 'Distribution/updateState',
      payload: {oduCode:''},
    });
  
    // 更新状态后再进行导航
    navigation.navigate('OduCameraScreen');
  };

  const getTipTrigger = triggerProps => {
    return (
      <Pressable {...triggerProps}>
          <BaseTooltipIcon
            
          />
      </Pressable>
    );
  };

  const [temp, setTemp] = useState(false);

  const getAccord = async () => {
    try {
      const value = await AsyncStorage.getItem('CareF');
      console.log(value);
      
      setTemp(value === 'true');
      return value;
    } catch (error) {
      // Handle error retrieving data
    }
  };

  useEffect(() => {
    getAccord();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.odu}>
        <View style={styles.navBar}>
          <View style={[styles.scrollBg, styles.scrollBgPosition]} />
          <View style={styles.navBarSmall}>
            <View style={styles.navBarcontrols}>
              <View style={[styles.view, styles.viewLayout]}>
                <Pressable
                  onPress={() => {
                    navigation.navigate('UpdateHome');
                  }}>
               
                  <MaterialCommunityIcons
                     style={[styles.icon, styles.iconLayout]}
                        name={'chevron-left'}
                        color={'#000'}
                        size={24}
                      />
                </Pressable>
              </View>
            </View>
            <View style={styles.navBarSmallChild} />
          </View>
        </View>
        <Image
          style={[styles.bottomFadeIcon, styles.scrollBgPosition]}
          resizeMode="cover"
          source="Bottom fade.png"
        />
        <View style={styles.button} />
        <Pressable
          style={
            nextVisible
              ? [styles.button1Success, styles.inputSpaceBlock]
              : [styles.button1, styles.inputSpaceBlock]
          }
          onPress={() => nextSubmit()}>
          <View style={styles.wrapSpaceBlock}>
            <Text
              style={
                nextVisible
                  ? [styles.button2Success, styles.textTypo]
                  : [styles.button2, styles.textTypo]
              }>
              下一步
            </Text>
          </View>
        </Pressable>
        <View style={[styles.textInputSingleLine, styles.button1Position]} />
        <View style={styles.view3}>
          <View style={[styles.rectangleView, styles.vectorLayout]} />
          <Text style={[styles.text6, styles.textTypo]}>
            请输入室外机主机序列号
          </Text>
          <View style={[styles.iconannotationQuestion, styles.childPosition]} />
          <Center style={temp?[styles.baseTooltipIconTemp, styles.childPosition]:[styles.baseTooltipIcon, styles.childPosition]}>
            <Popover
                placement="top"
                trigger={triggerProps =>
                  getTipTrigger(triggerProps)
                
                }>
                <Popover.Content
                  maxW={'300px'}
                  borderRadius={12}
                  borderColor={'rgba(86, 85, 90, 1)'}>
                  <Popover.Arrow
                    bg={'rgba(86, 85, 90, 1)'}
                    borderColor={'rgba(86, 85, 90, 1)'}
                  />
                  <Popover.Body
                    py={2}
                    bg={'rgba(86, 85, 90, 1)'}
                    _text={{color: '#fff'}}>
                      请输入室外机主机序列号
                  </Popover.Body>
                </Popover.Content>
              </Popover>
          </Center>
         
          
     
        
        </View>
        
        <View style={[styles.textInputSingleLine1, styles.textPosition]} />
        <View style={styles.textPosition}>
          <FormControl isInvalid={oduIdsErrorVisible}>
            <Input
              placeholder="请输入"
              h={52}
              type="text"
              variant="rounded"
              rounded={16}
              backgroundColor="#fff"
              _focus={{
                borderColor: '#002EFF', // 输入时边框颜色
              }}
              value={oduIds}
              onChangeText={value => getOduIds(value)}
              _input={{
                fontSize: 16,
                fontFamily: 'PingFang SC',
                color: '#a1a09f',
                paddingLeft: 6,
              }}
              InputRightElement={
                <Pressable
                  onPress={() => {
                    handleAction()
                  }}>
                  <Icon
                    as={<MaterialCommunityIcons name="line-scan" />}
                    size={6}
                    mr="4"
                    color="muted.400"
                  />
                </Pressable>
              }
            />
            <FormControl.ErrorMessage>
              {addressResult()}
            </FormControl.ErrorMessage>
          </FormControl>
        </View>
      </View>
      <ErrorModal
        isOpen={errorVisible}
        onCancel={() => setErrorVisible(false)}
        errorMessage={errorMessage}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  textStyles: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'black',
  },
  scrollBgPosition: {
    bottom: 0,
    position: 'absolute',
  },
  cameraPosition: {
    left: '50%',
    position: 'absolute',
  },
  viewLayout: {
    borderRadius: 360,
    alignItems: 'center',
  },
  iconLayout: {
    width: 24,
    height: 24,
  },
  inputSpaceBlock: {
    padding: 12,
    flexDirection: 'row',
  },
  textTypo: {
    textAlign: 'left',
    fontFamily: 'PingFang SC',
  },
  vectorLayout: {
    borderRadius: 4,
    position: 'absolute',
  },
  textLayout: {
    height: 28,
    display: 'none',
    position: 'absolute',
  },
  childPosition: {
    top: 4,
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
  button1Position: {
    left: 20,
    width: 353,
    justifyContent: 'center',
    position: 'absolute',
  },
  textPosition: {
    top: 142,
    left: 20,
    right: 20,
    width: 'auto',
    justifyContent: 'center',
    position: 'absolute',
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
    right: 0,
    bottom: 0,
    left: 0,
    top: 0,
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
    height: 24,
    overflow: 'hidden',
  },
  view: {
    padding: 8,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  navBarcontrols: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  navBarSmallChild: {
    height: 52,
    width: 1,
    overflow: 'hidden',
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
    right: 0,
    bottom: 0,
    width: 393,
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
    width: 393,
    left: 0,
  },
  button: {
    top: 528,
    left: 18,
    shadowColor: 'rgba(24, 145, 246, 0.08)',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowRadius: 6,
    elevation: 6,
    shadowOpacity: 1,
    backgroundColor: '#062dd7',
    display: 'none',
    height: 48,
    width: 353,
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
  },
  button2: {
    color: '#141923',
    fontWeight: '500',
    lineHeight: 28,
    fontSize: 18,
    fontFamily: 'PingFang SC',
  },
  button2Success: {
    color: '#fff',
    fontWeight: '500',
    lineHeight: 28,
    fontSize: 18,
    fontFamily: 'PingFang SC',
  },
  button1: {
    top: 242,
    backgroundColor: '#e3e8ef',
    left: 20,
    right: 20,
    width: 'auto',
    justifyContent: 'center',
    position: 'absolute',
    height: 48,
    borderRadius: 360,
    alignItems: 'center',
    overflow: 'hidden',
  },
  button1Success: {
    top: 242,
    backgroundColor: '#E51F1C',
    left: 20,
    right: 20,
    width: 'auto',
    justifyContent: 'center',
    position: 'absolute',
    height: 48,
    borderRadius: 360,
    alignItems: 'center',
    overflow: 'hidden',
  },
  vector: {
    height: '100%',
    top: '0%',
    right: '0%',
    bottom: '0%',
    left: '0%',
    backgroundColor: '#002eff',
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
    color: '#252a32',
    width: 65,
    lineHeight: 28,
    marginLeft: 8,
    fontSize: 16,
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
    fontWeight: '500',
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
    fontWeight: '500',
    lineHeight: 28,
    fontSize: 16,
    top: 0,
    position: 'absolute',
  },
  child: {
    left: 92,
    borderColor: '#bdbcbb',
    borderRightWidth: 1,
    borderStyle: 'solid',
    width: 1,
    height: 21,
  },
  view1: {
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
    height: 48,
    overflow: 'hidden',
    position: 'absolute',
  },
  view2: {
    top: 683,
    left: 60,
    width: 274,
    height: 83,
    display: 'none',
    position: 'absolute',
  },
  textInputSingleLine: {
    top: 262,
    display: 'none',
    height: 52,
  },
  rectangleView: {
    top: 20,
    left: 3,
    width: 197,
    height: 8,
    backgroundColor: '#FFC7C8',
  },
  text6: {
    fontSize: 20,
    lineHeight: 32,
    color: '#4d4d4d',
    fontWeight: '500',
    left: 0,
    top: 0,
    position: 'absolute',
  },
  iconannotationQuestion: {
    left: 168,
    display: 'none',
    height: 24,
    width: 24,
    overflow: 'hidden',
  },
  baseTooltipIcon: {
    left: 222,
    height: 24,
    width: 24,
  },
  baseTooltipIconTemp:{
    left: 262,
    height: 24,
    width: 24,
  },
  view3: {
    top: 60,
    left: 32,
    width: 'auto',
    height: 32,
    position: 'absolute',
  },
  textInputSingleLine1: {
    height: 108,
    display: 'none',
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
    borderRadius: 16,
    borderColor: '#d0d5db',
    borderWidth: 1,
    borderStyle: 'solid',
    alignSelf: 'stretch',
    backgroundColor: '#fff',
  },
  odu: {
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

export default Odu;
