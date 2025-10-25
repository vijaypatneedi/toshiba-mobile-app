/**
 * 登陆界面
 * buxiancai
 *
 * @format
 */
import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, ImageBackground, Platform} from 'react-native';
import {
  Box,
  Pressable,
  Icon,
  Center,
  VStack,
  FormControl,
  Input,
  Button,
  Flex,
  Divider,
  HStack,
  Modal,
} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  appResetPwdSendCode,
  appResetPwdConfirm,
  appResetPwd,
} from '../../services/test/forgetQuery';
import {appCheckPhone} from '../../services/test/appQuery';
import Carrier from '../../static/svg/LogoCarrier.svg';
import ResultModal from './ResultModal';
import ErrorModal from './ErrorModal';
import {useNavigation} from '@react-navigation/native';

export type registerProps = {
  backLogin: () => Promise<void>;
  jumpMessage: (value: any) => Promise<void>;
};

const NoticeMessageItem = ({condition, text}) => (
  <Flex direction="row" ml="2" mt="0.5">
    <Icon
      as={
        <MaterialCommunityIcons
          name={condition ? 'check-circle' : 'close-circle'}
        />
      }
      size={3}
      mr="1"
      mt="0.5"
      color={condition ? 'success.400' : 'muted.400'}
    />
    <Text allowFontScaling={false} style={styles.textStyles}>{text}</Text>
  </Flex>
);

const ForgetPd: React.FC = props => {
  const navigation = useNavigation();
  const visionType = Platform.OS === 'android';
  const [username, setUsername] = useState(
    (props.route.params?.value.flag
      ? props.route.params?.value.username
      : '') || '',
  );
  const [password, setPassword] = useState('');
  const [resultPassword, setResultPassword] = useState('');
  const [isButtonEnabled, setIsButtonEnabled] = useState(true);
  const [isButtonResultEnabled, setIsButtonResultEnabled] = useState(true);
  const [show, setShow] = useState(true);
  const [showResult, setShowResult] = useState(true);
  const [capCode, setCapCode] = useState('');
  const [time, setTime] = useState(60);
  const [timeVisible, setTimeVisible] = useState(false);
  const [nextVisible, setNextVisible] = useState(false);

  const [userNameVisible, setUserNameVisible] = useState(
    props.route.params?.value.flag || false,
  );
  const [userNameInitVisible, setUserNameInitVisible] = useState(false);
  const [userNameError, setUserNameError] = useState('');

  const [passwprdVisible, setPasswordVisible] = useState(false);
  const [passwprdError, setPasswprdError] = useState<boolean[]>([]);

  const [passwprdResultVisible, setPasswordResultVisible] = useState(false);

  const [capCodeVisible, setCapCodeVisible] = useState(false);
  const [resultModalVisible, setResultModalVisible] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [nextLoading,setNextLoading] = useState(false);

  const backLogins = () => {
    navigation.navigate('Login');
  };

  useEffect(() => {
    setIsButtonEnabled(
      !(
        username !== undefined &&
        username !== '' &&
        capCode !== undefined &&
        capCode !== '' &&
        userNameVisible
      ),
    );
  }, [username, capCode, userNameVisible]);

  useEffect(() => {
    setIsButtonResultEnabled(
      !(
        password !== undefined &&
        password !== '' &&
        resultPassword !== undefined &&
        resultPassword !== '' &&
        passwprdVisible &&
        passwprdResultVisible
      ),
    );
  }, [password, resultPassword, passwprdVisible, passwprdResultVisible]);

  useEffect(() => {
    let timer: string | number | NodeJS.Timeout | undefined;
    if (timeVisible) {
      timer = setInterval(() => {
        setTime(prevTime => {
          if (prevTime === 0) {
            setTimeVisible(false);
            clearInterval(timer);
            return 0;
          } else {
            return prevTime - 1;
          }
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [timeVisible]);

  const onSubmit = async () => {
    if (nextVisible) {
      // 判断有没有点击
      setNextLoading(true);
      appResetPwd({
        phonenumber: username,
        smsCode: capCode,
        password: password,
        passwordConfirm: resultPassword,
      })
        .then(json => {
          if (json.extensions.success) {
            setResultModalVisible(true);
            setNextLoading(false);
          } else {
            setErrorMessage(json.extensions.errors[0].message);
            setErrorVisible(true);
            setNextLoading(false);
          }
        })
        .catch(error => console.error(error));
    } else {
      // 验证手机号和验证码是否通过
      setNextLoading(true);
      appResetPwdConfirm({phonenumber: username, code: capCode})
        .then(json => {
          if (json.extensions.success) {
            setNextVisible(true);
            setNextLoading(false);
          } else {
            setErrorMessage(json.extensions.errors[0].message);
            setErrorVisible(true);
            setNextLoading(false);
          }
        })
        .catch(error => console.error(error));
    }
  };

  const backCapCode = () => {
    setCapCodeVisible(false);
    setCapCode('');
    setPassword('');
    setResultPassword('');
    setNextVisible(false);
  };
  const [isSendCode, setIsSendCode] = useState(false);
  const sendCode = async () => {
    // 先验证手机号是否为空
    if (username && userNameVisible) {
      // 调用发送验证码接口进入倒计时60s
      setTimeVisible(true);
      setTime(60);
    
      appResetPwdSendCode(username)
        .then(json => {
          if (!json.extensions.success) {
            setTimeVisible(false);
            setErrorVisible(true);
            setErrorMessage(json.extensions.errors[0].message);
            
          }
        })
        .catch(error => console.error(error));
    } else {
      // 提示先输入手机号
      setErrorVisible(true);
      setErrorMessage('请先输入正确的手机号');
    }
  };

  /**
   * 密码校验
   * @param password
   * @returns
   */
  function validatePassword(password: string): boolean {
    const hasLength = password.length >= 8;
    const hasNumber = /\d/.test(password);
    const hasLowercase = /[a-z]/.test(password);  // Must have at least one lowercase letter
    const hasUppercase = /[A-Z]/.test(password);  // Must have at least one uppercase letter
    const hasSpecialChar = /[^a-zA-Z0-9]/.test(password);
    const conditions = [hasLength, hasNumber, hasLowercase,hasUppercase, hasSpecialChar];
    const validConditions = conditions.filter(condition => condition).length;
    if (validConditions === 5) {
      return true;
    } else {
      setPasswprdError(conditions);
      return false;
    }
  }

  const getUserName = (value: any) => {
    const pattern = /^1\d{10}$/;
    if (pattern.test(value)) {
      appCheckPhone(value).then(res => {
        if (res.data.appCheckPhone) {
          setUserNameVisible(true);
          setUserNameInitVisible(false);
        } else {
          setUserNameVisible(false);
          setUserNameInitVisible(true);
          setUserNameError('手机号未注册');
        }
      });
    } else {
      setUserNameVisible(false);
      setUserNameInitVisible(true);
      setUserNameError('手机号无效');
    }
    setUsername(value);
  };

  const getPassword = (value: any) => {
    if (validatePassword(value)) {
      setPasswordVisible(true);
      setPassword(value);
      setPasswordResultVisible(value === resultPassword);
      setPasswprdError([]);
    } else {
      setPasswordVisible(false);
      setPassword(value);
    }
  };

  const getResultPassword = (value: any) => {
    setResultPassword(value);
    setPasswordResultVisible(value === password);
  };

  const getCapCode = (value: any) => {
    if (value.length === 6) {
      setCapCodeVisible(true);
      setCapCode(value);
    } else if(value.length < 6){
      setCapCodeVisible(false);
      setCapCode(value);
    }
  };

  const noticeMessage = () => {
    if (!passwprdVisible && passwprdError?.length > 0) {
      return (
        <Flex direction="column" ml="2" mt="0">
          <NoticeMessageItem
            condition={passwprdError[0]}
            text="密码长度大于8"
          />
          <NoticeMessageItem condition={passwprdError[1]} text="包含数字" />
          <NoticeMessageItem condition={passwprdError[2] && passwprdError[3]} text="包含大小字母" />
          <NoticeMessageItem
            condition={passwprdError[4]}
            text="包含特殊字符，如?!@#$%^&*"
          />
        </Flex>
      );
    } else {
      return null;
    }
  };

  const noticeMessageResult = () => {
    if (!passwprdResultVisible && password && resultPassword) {
      return (
        <>
          <Flex direction="row" ml="2" mt="-2">
            <Icon
              as={<MaterialCommunityIcons name="alert-circle-outline" />}
              size={3}
              mr="1"
              mt={visionType ? '0.5' : '0'}
              color="error.600"
            />
            <Text allowFontScaling={false} style={styles.textStyles}>确认密码和密码不同</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };

  const getInputRight = () => {
    if (capCodeVisible) {
      return (
        <Icon
          as={<MaterialCommunityIcons name="check" />}
          size={6}
          mr="4"
          color="success.400"
        />
      );
    }
    if (timeVisible) {
      return (
        <Text
        allowFontScaling={false}
          style={{
            color: '#6b7583',
            paddingRight: 20,
          }}>
          {'发送验证码' + (time === 60 || time === 0 ? '' : '(' + time + 's)')}<Text style={{color:'transparent'}}>中</Text>
        </Text>
      );
    } else {
      return (
        <Text
        allowFontScaling={false}
          onPress={sendCode}
          style={{
            color: '#062DD7',
            paddingRight: 20,
          }}>
          {'发送验证码' + (time === 60 || time === 0 ? '' : '(' + time + 's)')}
        </Text>
      );
    }
  };

  const getNextStr = () => {
    if (isButtonEnabled) {
      return styles.buttonStyles;
    }

    if (isButtonResultEnabled) {
      return styles.buttonStyles2;
    } else {
      return styles.buttonStylesSuccess;
    }
  };

  const callBackItem = value => {
    return value ? 'eye-off-outline' : 'eye-check-outline';
  };

  const showPassWordOrText = show => {
    return show ? 'password' : 'text';
  };

  const nextText = nextVisible => {
    return nextVisible ? '完成' : '下一步';
  };

  const colorUpdate = userNameVisible => {
    return userNameVisible ? '#129a28' : '#002EFF';
  };

  const mtText = visionType => {
    return visionType ? '0.5' : '0';
  };

  return (
    <ImageBackground
      source={require('../../static/image/appLoginBg.png')}
      resizeMode="stretch"
      style={{
        width: '100%',
        height: '100%',
      }}>
      <Center w="100%">
        <Box safeArea py="8" w="100%" maxW="340" h="100%">
          <Box h="100%">
            <Center style={styles.topImage}>
              <Carrier style={styles.logoIcon} />
            </Center>
            <VStack space={3} mt="9">
              <Flex direction="row" mb="1" mt="3" ml="1" />
              <FormControl isInvalid={!userNameVisible && userNameInitVisible}>
                <Input
                  h={52}
                  value={username}
                  variant="rounded"
                  rounded={16}
                  backgroundColor="#fff"
                  onChangeText={value => getUserName(value)}
                  placeholder="请输入手机号"
                  keyboardType="numeric"
                  _focus={{
                    borderColor: colorUpdate(userNameVisible), // 输入时边框颜色
                  }}
                  _input={{
                    fontSize: 16,
                    fontFamily: 'PingFang SC',
                    color: '#313131',
                    paddingLeft: 2,
                  }}
                  readOnly={props.route.params?.value.flag || false}
                  isDisabled={props.route.params?.value.flag || false}
                  InputLeftElement={
                    <HStack backgroundColor="white" h="100%" pl="4">
                      <Center ml="1">
                        <Text allowFontScaling={false} style={styles.ChinaText}>+86</Text>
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
                  InputRightElement={
                    userNameVisible ? (
                      <Icon
                        as={<MaterialCommunityIcons name="check" />}
                        size={5}
                        mr="4"
                        color="success.400"
                      />
                    ) : undefined
                  }
                />
                <FormControl.ErrorMessage>
                  <Flex direction="row" ml="3" pl="1">
                    <Icon
                      as={<MaterialCommunityIcons name={'alert-circle'} />}
                      size={3}
                      mr="1"
                      mt={mtText(visionType)}
                      color={'error.600'}
                    />
                    <Text allowFontScaling={false} style={styles.textStyles}>{userNameError}</Text>
                  </Flex>
                </FormControl.ErrorMessage>
              </FormControl>
              {nextVisible ? null : (
                <FormControl mt="1">
                  <Input
                    h={52}
                    type="text"
                    value={capCode}
                    mt="1"
                    rounded={16}
                    backgroundColor="#fff"
                    onChangeText={value => getCapCode(value)}
                    placeholder="请输入验证码"
                    keyboardType="numeric"
                    _focus={{
                      borderColor: '#002EFF', // 输入时边框颜色
                    }}
                    _input={{
                      fontSize: 16,
                      fontFamily: 'PingFang SC',
                      color: '#313131',
                      paddingLeft: 6,
                    }}
                    variant="rounded"
                    // style={styles.inPutStyle}
                    InputRightElement={getInputRight()}
                  />
                </FormControl>
              )}
              {nextVisible ? (
                <>
                  <FormControl
                    isInvalid={!passwprdVisible && passwprdError?.length > 0}>
                    <Input
                      type={showPassWordOrText(show)}
                      value={password}
                      h={52}
                      mt="2"
                      rounded={16}
                      backgroundColor="#fff"
                      onChangeText={value => getPassword(value)}
                      placeholder="请输入密码"
                      variant="rounded"
                      _focus={{
                        borderColor: '#002EFF', // 输入时边框颜色
                      }}
                      _input={{
                        fontSize: 16,
                        fontFamily: 'PingFang SC',
                        color: '#313131',
                        paddingLeft: 6,
                      }}
                      InputRightElement={
                        <HStack>
                          <Pressable onPress={() => setShow(!show)}>
                            <Icon
                              as={
                                <MaterialCommunityIcons
                                  name={callBackItem(show)}
                                />
                              }
                              size={6}
                              mr="4"
                              color="muted.400"
                            />
                          </Pressable>

                          {!passwprdVisible &&
                          passwprdError?.length >= 0 ? null : (
                            <Icon
                              as={<MaterialCommunityIcons name="check" />}
                              size={6}
                              mr="4"
                              color="success.400"
                            />
                          )}
                        </HStack>
                      }
                    />
                    <FormControl.ErrorMessage>
                      {noticeMessage()}
                    </FormControl.ErrorMessage>
                  </FormControl>
                  <FormControl
                    isInvalid={
                      !passwprdResultVisible && password && resultPassword
                    }>
                    <Input
                      mt="2"
                      type={showPassWordOrText(showResult)}
                      value={resultPassword}
                      rounded={16}
                      backgroundColor="#fff"
                      h={52}
                      onChangeText={value => getResultPassword(value)}
                      placeholder="请再次输入密码"
                      variant="rounded"
                      // style={styles.inPutStyle}
                      _focus={{
                        borderColor: '#002EFF', // 输入时边框颜色
                      }}
                      _input={{
                        fontSize: 16,
                        fontFamily: 'PingFang SC',
                        color: '#313131',
                        paddingLeft: 6,
                      }}
                      InputRightElement={
                        <HStack>
                          <Center>
                            <Pressable
                              onPress={() => setShowResult(!showResult)}>
                              <Icon
                                as={
                                  <MaterialCommunityIcons
                                    name={callBackItem(showResult)}
                                  />
                                }
                                size={6}
                                mr="4"
                                color="muted.400"
                              />
                            </Pressable>
                          </Center>
                          {!passwprdResultVisible ? null : (
                            <Center ml="1">
                              <Icon
                                as={<MaterialCommunityIcons name="check" />}
                                size={6}
                                mr="4"
                                color="success.400"
                              />
                            </Center>
                          )}
                        </HStack>
                      }
                    />
                    <FormControl.ErrorMessage>
                      {noticeMessageResult()}
                    </FormControl.ErrorMessage>
                  </FormControl>
                </>
              ) : (
                <></>
              )}
              <HStack w="100%" justifyContent="space-between">
                <Button
                  mt="8"
                  colorScheme="muted"
                  _text={{
                    color: isButtonEnabled ? '#000' : '#fff',
                    fontSize: 18,
                    lineHeight: 28,
                    fontWeight: '500',
                    fontFamily: 'PingFang SC',
                  }}
                  onPress={onSubmit}
                  isLoading={nextLoading}
                  isDisabled={
                    (isButtonEnabled || nextVisible) && isButtonResultEnabled
                  }
                  style={getNextStr()}>
                  {nextText(nextVisible)}
                </Button>
              </HStack>
              <HStack w="100%" justifyContent="space-between">
                {nextVisible ? (
                  <Button
                    mt="2"
                    colorScheme="muted"
                    _text={{
                      color: '#000000',
                      fontSize: 18,
                      lineHeight: 28,
                      fontWeight: '500',
                      fontFamily: 'PingFang SC',
                    }}
                    onPress={backCapCode}
                    style={styles.buttonStyles}>
                    上一步
                  </Button>
                ) : null}
              </HStack>
              <HStack w="100%" justifyContent="space-between">
                <Button
                  mt="2"
                  colorScheme="muted"
                  _text={{
                    color: '#000000',
                    fontSize: 18,
                    lineHeight: 28,
                    fontWeight: '500',
                    fontFamily: 'PingFang SC',
                  }}
                  onPress={() => {
                    navigation.navigate('Login');
                  }}
                  style={styles.buttonStyles}>
                  返回
                </Button>
              </HStack>
            </VStack>
          </Box>
        </Box>
      </Center>
      <ResultModal
        isOpen={resultModalVisible}
        onCancel={() => setResultModalVisible(false)}
        onLogin={() => {
          setResultModalVisible(false);
          backLogins();
        }}
        type={2}
      />
      <ErrorModal
        isOpen={errorVisible}
        onCancel={() => setErrorVisible(false)}
        errorMessage={errorMessage}
      />
        <Modal isOpen={isSendCode} onClose={() => setIsSendCode(false)}>
      <Modal.Content maxWidth="260px" borderRadius={20}>
        <Modal.Body>
          <VStack space={4} alignItems="center">
            <Center w="64" h="20">
              <Text allowFontScaling={false} style={styles.textFoot2}>
              默认验证码为：123456
              </Text>
            </Center>
            <Center h="10" mt="-2">
              <HStack w="100%" justifyContent="space-between">
                <Button
                  style={styles.ButtonStyle}
                  _text={styles.button1}
                  onPress={() => {
                    setIsSendCode(false);
                    setCapCode('123456');
                    
                  }}>
                  {'确定'}
                </Button>
              </HStack>
            </Center>
          </VStack>
        </Modal.Body>
      </Modal.Content>
    </Modal>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: 50,
  },
  stretch: {
    width: 130,
    height: 52,
    resizeMode: 'stretch',
  },
  inputImage: {
    width: 24,
    height: 24,
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  IconStyle: {
    height: '100%',
    backgroundColor: '#fff',
  },
  topImage: {
    paddingTop: '10%',
  },
  logoIcon: {
    flex: 1,
    width: '100%',
    height: 52,
  },
  buttonStyles: {
    borderRadius: 360,
    backgroundColor: '#e3e8ef',
    flex: 1,
    width: 'auto',
    height: 48,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    flexDirection: 'row',
  },
  buttonStyles2: {
    borderRadius: 360,
    backgroundColor: '#E51F1C',
    flex: 1,
    width: 'auto',
    height: 48,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
  },
  buttonStylesSuccess: {
    borderRadius: 360,
    backgroundColor: '#E51F1C',
    flex: 1,
    width: 'auto',
    height: 48,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    flexDirection: 'row',
  },
  dividerStyle: {
    marginRight: 20,
    marginLeft: 20,
  },
  textStyle: {
    fontSize: 12,
    paddingLeft: 5,
    color: '#6C6C6C',
  },
  checkStyle: {
    borderRadius: 20,
  },
  otherType: {
    color: '#BEBEBE',
    paddingTop: 80,
    paddingBottom: 20,
  },
  textFoot: {
    fontSize: 12,
    padding: 0,
    margin: 0,
    color: '#6C6C6C',
  },
  checkboxInner: {
    backgroundColor: '#06b6d4',
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxText: {
    color: '#fff',
    fontSize: 10,
  },
  textLink: {
    color: '#000',
    textDecorationLine: 'underline',
  },
  textLinkAgreed: {
    color: '#062DD7',
  },
  errorText: {
    height: '100%',
    paddingTop: 12,
    backgroundColor: '#fff',
    fontSize: 10,
    color: 'red',
    paddingRight: 8,
  },
  inPutStyle: {
    backgroundColor: '#fff',
  },
  ChinaText: {
    // fontWeight: 'bold',
    color: '#a3a3a3',
  },
  textStyles: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'black',
  },
  button1: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
    textAlign: 'left',
  },
  ButtonStyle: {
    shadowColor: 'rgba(24, 145, 246, 0.08)',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowRadius: 6,
    elevation: 6,
    shadowOpacity: 1,
    borderRadius: 360,
    backgroundColor: '#E51F1C',
    height: 48,
    // padding:12,
    alignItems: 'center',
    justifyContent: 'center',
    // paddingHorizontal: 12,
    // paddingVertical: 8,
    width: '100%',
    flexDirection: 'row',
    flex: 1,
  },
  textFoot2: {
    fontSize: 16,
    fontWeight: 'bold',
    padding: 0,
    margin: 0,
    color: '#252a32',
    fontFamily: 'PingFang SC',
  },
});

export default ForgetPd;
