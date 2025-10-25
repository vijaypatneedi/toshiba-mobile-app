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
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Input,
  Icon,
  FormControl,
  Center,
  HStack,
  Divider,
  Flex,
  Spinner,
  Popover,
} from 'native-base';
import {appMaintainerLogin} from '../../services/test/MutaQuery';
import ErrorModal from '../Login/ErrorModal';
import {useDispatch} from 'react-redux';
import CryptoJS from 'react-native-crypto-js';
import BaseTooltipIcon from '../../static/svg/BaseTooltipIcon.svg';

const Confirm: React.FC = () => {
  const dispatch = useDispatch();

  const navigation = useNavigation();
  const [show, setShow] = useState(true);
  const [phone, setPhone] = useState();
  const [password, setPassword] = useState();

  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [Loading, setLoading] = useState(false);
  const [buttonSuccess,setButtonSuccess] = useState(true);
  const [userNameVisible, setUserNameVisible] = useState(false);
  const [userNameError, setUserNameError] = useState('');

  const [temp, setTemp] = useState(false);

  const getAccord = async () => {
    try {
      const value = await AsyncStorage.getItem('CareF');

      
      setTemp(value === 'true');
      return value;
    } catch (error) {
      // Handle error retrieving data
    }
  };

  useEffect(() => {
    getAccord();
  }, []);

  useEffect(()=>{
    if(!userNameVisible && phone && password){
      setButtonSuccess(false)
    }else{
      setButtonSuccess(true);
    }
  },[userNameVisible,phone,password])

  const getPhone = (value: string) => {
    const pattern = /^(toshiba|t)?1(3\d|4[5-9]|5[0-35-9]|6[5-6]|7[0-8]|8\d|9[189])\d{8}$/;
    setPhone(value);
    if (pattern.test(value)) {
      setUserNameVisible(false);
      setUserNameError('');
    } else {
      setUserNameVisible(true);
      setUserNameError('手机号无效');
    }
  };

  const getPassword = (value: string) => {
    setPassword(value);
  };
  const encrypt=(data: string)=> {
    return CryptoJS.AES.encrypt(data, 'Vca:n!/=1laFSim/').toString();
 }

  const submitPassword = () => {
    if(!buttonSuccess){
    setLoading(true);
    appMaintainerLogin({
      phonenumber: phone,
      maintainerPassword: encrypt(password),
    })
      .then(json => {
       
        if (json.extensions.success) {
          setLoading(false);

          AsyncStorage.setItem(
            'TopToken',
            json.data.appMaintainerLogin.token,
          ).then(() => {
            // navigation.navigate('StartNetWork');
            navigation.navigate('DeviceSetupScreen')
          });
          dispatch({
            type: 'Distribution/updateState',
            payload: {
              TopToken: json.data.appMaintainerLogin.token,
              maintainerType:json.data.appMaintainerLogin.maintainerType,
              personFlag: false,
              userNameTop:phone,
            },
          });
        } else {
          setErrorVisible(true);
          setErrorMessage(json.extensions.errors[0].message);
         
          setLoading(false);
        }
      })
      .catch(error => {
        setErrorVisible(true);
          setErrorMessage(error?.error);
         
          setLoading(false);
      });
    }
  };

  const getTipTrigger = triggerProps => {
    return (
      <Pressable {...triggerProps}>
          <BaseTooltipIcon
            
          />
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.view}>
        <View style={styles.navBar}>
          <View style={[styles.scrollBg, styles.scrollBgPosition]} />
          <View style={styles.navBarSmall}>
            <View style={styles.navBarcontrols}>
              <View style={styles.view1}>
                <Pressable
                  onPress={() => {
                    navigation.navigate('Mine');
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
        {Loading ? (
          <Pressable style={styles.buttonSuccess}>
            <View style={[styles.wrap, styles.wrapSpaceBlock]}>
             
              <Spinner/>
            </View>
          </Pressable>
        ) : (
          <Pressable style={buttonSuccess?styles.button:styles.buttonSuccess} onPress={() => submitPassword()}>
            <View style={[styles.wrap, styles.wrapSpaceBlock]}>
              <Text style={[buttonSuccess?styles.button1:styles.button1Success, styles.textTypo]}>完成</Text>
            </View>
          </Pressable>
        )}

        <View style={[styles.text, styles.textLayout]} />
       
        <View style={[styles.textInputSingleLine, styles.textPosition]}>
          <FormControl>
            <Input
              placeholder="请输入密码"
              h={52}
              type={show ? 'password' : 'text'}
              variant="rounded"
              rounded={16}
              backgroundColor="#fff"
              value={password}
              onChangeText={getPassword}
              _focus={{
                borderColor: '#002EFF', // 输入时边框颜色
               
              }}
              _input={{
                fontSize: 16,
                fontFamily: 'PingFang SC',
                color: '#a1a09f',
                paddingLeft: 6,
              }}
              InputRightElement={
                <Pressable onPress={() => setShow(!show)}>
                  <Icon
                    as={
                      <MaterialCommunityIcons
                        name={show ? 'eye-off-outline' : 'eye-check-outline'}
                      />
                    }
                    size={6}
                    mr="4"
                    color="muted.400"
                  />
                </Pressable>
              }
            />
            <FormControl.ErrorMessage>
              Something is wrong.
            </FormControl.ErrorMessage>
          </FormControl>
        </View>
        <View style={[styles.textInputSingleLine1, styles.textPosition]}>
          <View style={styles.textInputSingleLine2}>
            <FormControl isInvalid={userNameVisible}>
              <Input
                placeholder="请输入手机号"
                h={52}
                type={'text'}
                variant="rounded"
                rounded={16}
                value={phone}
                onChangeText={getPhone}
                backgroundColor="#fff"
                _focus={{
                  borderColor: '#002EFF', // 输入时边框颜色
                  
                }}
                _input={{
                  fontSize: 16,
                  fontFamily: 'PingFang SC',
                  color: '#000',
                  paddingLeft: 2,
                }}
                InputLeftElement={
                  <HStack backgroundColor="white" h="100%" pl="4">
                    <Center ml="1">
                      <Text style={styles.ChinaText}>+86</Text>
                    </Center>
                    <Center>
                      <Divider
                        bg="#a3a3a3"
                        thickness="1"
                        mx="2"
                        h="4"
                        orientation="vertical"
                      />
                    </Center>
                  </HStack>
                }
              />
              <FormControl.ErrorMessage>
                <Flex direction="row" ml="3" pl="1">
                  <Icon
                    as={<MaterialCommunityIcons name={'alert-circle'} />}
                    size={3}
                    mr="1"
                    mt="0.5"
                    color={'error.600'}
                  />
                  <Text style={styles.textStyles}>{userNameError}</Text>
                </Flex>
              </FormControl.ErrorMessage>
            </FormControl>
          </View>
          <View style={styles.helperText} />
        </View>
        <View style={styles.view3}>
          <View style={styles.item} />
          <Text style={[styles.text7, styles.textTypo]}>请输入授权的账号和密码</Text>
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
                      该入口仅限授权的服务工程师使用
                  </Popover.Body>
                </Popover.Content>
              </Popover>
          </Center>
        </View>
        <ErrorModal
          isOpen={errorVisible}
          onCancel={() => setErrorVisible(false)}
          errorMessage={errorMessage}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  childPosition: {
    top: 4,
    position: 'absolute',
  },
  baseTooltipIcon: {
    left: 222,
    height: 24,
    width: 24,
  },
  baseTooltipIconTemp: {
    left: 262,
    height: 24,
    width: 24,
  },
  textStyles: {
    fontSize: 10,
    marginTop:2,
    fontWeight: '500',
    fontFamily: 'Roobert TRIAL',
    color: '#000005',
    textAlign: 'left',
   
  },
  ChinaText: {
   
    color: '#a3a3a3',
  },
  scrollBgPosition: {
    bottom: 0,
    position: 'absolute',
  },
  cameraPosition: {
    overflow: 'hidden',
    top: '50%',
    marginTop: -18.5,
    left: '50%',
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
    position: 'absolute',
  },
  iconLayout1: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  wrapSpaceBlock: {
    paddingHorizontal: 8,
    paddingVertical: 0,
    flexDirection: 'row',
  },
  textTypo: {
    textAlign: 'left',
    fontFamily: 'PingFang SC',
  },
  textLayout: {
    height: 28,
    position: 'absolute',
  },
  textPosition: {
    left: 18,
    right: 18,
    width: 'auto',
    justifyContent: 'center',
    position: 'absolute',
  },
  inputBorder: {
    borderWidth: 1,
    borderRadius: 16,
    borderStyle: 'solid',
    padding: 12,
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  usTypo: {
    lineHeight: 24,
    textAlign: 'left',
    fontWeight: '500',
    fontSize: 16,
  },
  textwrapSpaceBlock: {
    paddingHorizontal: 4,
    flexDirection: 'row',
  },
  iconLayout: {
    width: 28,
    height: 24,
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
  },
  facetimeCamera: {
    marginLeft: 25.5,
    width: 37,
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
  icon: {
    height: 24,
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
    zIndex: 3,
    top: 10,
    paddingVertical: 2,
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
    position: 'absolute',
  },
  homeIndicator: {
    backgroundColor: '#f8fafc',
    height: 21,
    width: 393,
    left: 0,
  },
  button1: {
    color: '#141923',
    fontWeight: '500',
    textAlign: 'left',
    lineHeight: 28,
    fontSize: 18,
  },
  button1Success: {
    color: '#fff',
    fontWeight: '500',
    textAlign: 'left',
    lineHeight: 28,
    fontSize: 18,
  },
  wrap: {
    paddingVertical: 0,
  },
  button: {
    top: 316,
    left: 18,
    right: 18,
    height: 48,
    width: 'auto',
    backgroundColor: '#e3e8ef',
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    position: 'absolute',
  },
  buttonSuccess: {
    top: 316,
    left: 18,
    right: 18,
    height: 48,
    width: 'auto',
    backgroundColor: '#E51F1C',
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    position: 'absolute',
  },
  text: {
    top: 515,
    left: 251,
    width: 49,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text1: {
    color: '#1b1a18',
    fontWeight: '500',
    textAlign: 'left',
    lineHeight: 28,
    fontSize: 18,
    left: 0,
    top: 0,
    position: 'absolute',
  },
  text2: {
    left: 112,
    color: '#bdbcbb',
    fontWeight: '500',
    textAlign: 'left',
    lineHeight: 28,
    fontSize: 16,
    top: 0,
    position: 'absolute',
  },
  view2: {
    top: 204,
    left: 41,
    width: 192,
    display: 'none',
  },
  placeholder: {
    color: '#a1a09f',
    lineHeight: 28,
    fontSize: 16,
    flex: 1,
  },
  wrapText: {
    paddingVertical: 0,
    flex: 1,
  },
  inputContainer: {
    borderWidth: 1,
    borderRadius: 16,
    borderStyle: 'solid',
    padding: 12,
    backgroundColor: '#fff',
    borderColor: '#d0d5db',
  },
  input: {
    borderColor: '#d0d5db',
    backgroundColor: '#fff',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#d0d5db',
    borderWidth: 1,
    borderRadius: 16,
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    // height: 52,
  },
  nativeBaseInput: {
   
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: '100%',
  },
  textInputSingleLine: {
    top: 214,
    paddingTop: 20,
  },
  inputLabel: {
    display: 'none',
    height: 24,
    alignSelf: 'stretch',
  },
  us: {
    fontFamily: 'Roobert TRIAL',
    color: '#97a3b4',
    display: 'none',
  },
  text4: {
    color: '#97a3b4',
  },
  text5: {
    color: '#bdbcbb',
  },
  text3: {
    fontFamily: 'PingFang SC',
    lineHeight: 24,
  },
  addOnLeading: {
    paddingVertical: 2,
  },
  iconLeading: {
    display: 'none',
  },
  text6: {
    color: '#97a3b4',
    fontWeight: '500',
    textAlign: 'left',
    lineHeight: 28,
    fontSize: 16,
    flex: 1,
  },
  textwrap: {
    paddingVertical: 0,
    flex: 1,
  },
  iconchevronDown: {
    display: 'none',
    height: 24,
  },
  addOnTrailing: {
    width: 66,
    paddingLeft: 8,
    display: 'none',
    height: 24,
    flexDirection: 'row',
  },
  input1: {
    borderColor: '#eeedec',
    marginTop: 8,
    backgroundColor: '#f8fafc',
  },
  helperText: {
    marginTop: 8,
    display: 'none',
    height: 20,
    alignSelf: 'stretch',
  },
  textInputSingleLine2: {
    marginTop: 8,
    width: 'auto',
    justifyContent: 'center',
  },
  textInputSingleLine1: {
    top: 142,
  },
  item: {
    top: 20,
    left: 3,
    borderRadius: 4,
    width: 217,
    height: 8,
    backgroundColor: '#FFC7C8',
    position: 'absolute',
  },
  text7: {
    fontSize: 20,
    lineHeight: 32,
    color: '#4d4d4d',
    fontWeight: '500',
    textAlign: 'left',
    left: 0,
    top: 0,
    position: 'absolute',
  },
  view3: {
    top: 60,
    left: 32,
    width: 'auto',
    height: 32,
    position: 'absolute',
  },
  view: {
    borderRadius: 48,
    backgroundColor: '#fbfbfb',
    width: '100%',
    height: 852,
    flex: 1,
  },
  container: {
    backgroundColor: '#fbfbfb',
    width: '100%',
    height: 852,
    flex: 1,
  },
});

export default Confirm;
