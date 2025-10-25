/**
 * 登陆界面
 * buxiancai
 *
 * @format
 */
import React, {useEffect, useState} from 'react';
import {StyleSheet, Text, View, ImageBackground, Platform,KeyboardAvoidingView,PermissionsAndroid,Alert} from 'react-native';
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
  Avatar,
  ScrollView,
  Toast,
  Actionsheet,
} from 'native-base';
import axios from 'axios';

import ImagePicker from 'react-native-image-crop-picker';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Man from '../../static/image/man.png';
import Woman from '../../static/image/woman.png';
import Donot from '../../static/image/donot.png';

import {BlurView} from '@react-native-community/blur';
import DeviceInfo from 'react-native-device-info';
import ResultModal from './ResultModal';
import SelectModal from './SelectModal';
import ErrorModal from './ErrorModal';
import {
  appUserRegistry,
  getUserAvatarUploadUrl,
  getDownloadUrl,
} from '../../services/test/appQuery';
import {modifyAppUser} from '../../services/Mine/Mine';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import {Buffer} from 'buffer';


export type registerProps = {
  backLogin: () => Promise<void>;
};

const PeopleMes: React.FC = props => {
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState(
    props.route.params?.value?.username || '',
  );
  const [capCode, setCapCode] = useState(
    (props.route.params?.value?.username &&
      props.route.params?.value?.username.substring(0, 3) +
        '****' +
        props.route.params?.value?.username.substring(7)) ||
      '',
  );
  const [address, setAddress] = useState('');
  const [email, setEmail] = useState('');
  const [emailVisible, setEmailVisible] = useState(false);
  const [emailError, setEmailError] = useState('');

  const [userNameVisible, setUserNameVisible] = useState(false);

  const [addressErrorVisible, setAddressErrorVisible] = useState(false);
  const [addressError, setAddressError] = useState('');

  const [nickVisible, setNickVisible] = useState(false);
  const [nickError, setNickError] = useState('');

  const [resultModalVisible, setResultModalVisible] = useState(false);

  const [pickVisible, setPickVisible] = useState(false);
  const [pickResult, setPickResult] = useState([]);
  const [sexList, setSexList] = useState([0, 0, 1]);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [imageNo, setImageNo] = useState(false);
  const [imageMess, setImageMess] = useState();
  const [manImage, setManImage] = useState(false);
  const [woManImage, setWomanImage] = useState(false);
  const [userId, setUserId] = useState();

  const [submitLoading, setSubmitLoading] = useState(false);

  const navigation = useNavigation();

  const {userInfo} = useSelector(state => state.Mine);
  const [isOpenCamera, setIsOpenCamera] = useState(false);
  const dispatch = useDispatch();

  const backLogin = () => {
    dispatch({
      type:'Login/updateState',
      payload:{
        registerLogin:false,
      }
    })
    navigation.navigate('Login');
  };

  const [imageName, setImageName] = useState();
  const [imagePath, setImagePath] = useState();

  useEffect(() => {
    if (Object.keys(userInfo).length > 0 && !props.route.params?.value?.flag) {
  

      setUserId(userInfo.userId);
   



      if (String(userInfo?.avatar) !== 'null') {
    
        getDownloadUrl(userInfo?.avatar).then(json => {
      
          setImageMess(json.data.getDownloadUrl.url);
          setImageNo(true);
        });

        // });
      } else {
        setImageNo(false);
        setManImage(userInfo?.sex === '0');
        setWomanImage(userInfo?.sex === '1');
      }

      setTitle('编辑您的信息');
      setUsername(userInfo?.phonenumber);
      setCapCode(userInfo?.nickName);
      setEmail(userInfo?.email);
      setSexList([
        userInfo?.sex === '0' ? 1 : 0,
        userInfo?.sex === '1' ? 1 : 0,
        userInfo?.sex === '2' ? 1 : 0,
      ]);

      setPickResult({
        items: [
          {label: userInfo?.province},
          {label: userInfo?.city},
          {label: userInfo?.district},
        ],
      });
      setEmail(userInfo?.email);
      setAddress(userInfo?.fullAddress || '');
    } else {
      setTitle('完善您的信息');
    }
  }, []);

  const handleError = (message) => {
    setSubmitLoading(false);
    setErrorMessage(message);
    setErrorVisible(true);
  };
  
  const handleSuccess = () => {
    setSubmitLoading(false);
    setResultModalVisible(true);
    setImageName('');
  };
  
  const handleAvatarUpload = async (uploadUrl, imagePath) => {
    await axios.put(uploadUrl.data.getUserAvatarUploadUrl.url, imagePath, {});
    return (await uploadUrl).data.getUserAvatarUploadUrl.key;
  };
  
  const getSex = (sexList) => {
    if (sexList[1]) return '1';
    if (sexList[2]) return '2';
    return '0';
  };
  
  const submitUserRegistry = async (avatar = null) => {
    const sex = getSex(sexList);
    const payload = {
      phonenumber: username,
      nickName: capCode,
      sex,
      province: pickResult.items[0].label,
      city: pickResult.items[1].label,
      district: pickResult.items[2].label,
      passport: props.route.params?.value.passport,
      password: props.route.params?.value.passwordFinilly,
      fullAddress: address ?? null,
      email: email ?? null,
      os: Platform.OS,
      appVersion: DeviceInfo.getVersion(),
      osVersion: Platform.Version,
      avatar,
    };
    try {
      const json = await appUserRegistry(payload);
      if (json.extensions.success) {
        handleSuccess();
      } else {
        if((json.extensions.errors[0].message || json.extensions.error) === '该用户已存在'){
          handleSuccess();
        }else{
          handleError(json.extensions.errors[0].message || json.extensions.error);
        }
       
      }
    } catch (error) {
      console.error(error);
      setSubmitLoading(false);
    }
  };
  
  const submitModifyAppUser = async (avatar = null) => { 
    const sex = getSex(sexList);
    const payload = {
      nickName: capCode,
      sex,
      province: pickResult.items[0].label,
      city: pickResult.items[1].label,
      district: pickResult.items[2].label,
      fullAddress: address,
      avatar: imageName? avatar  : userInfo?.avatar,
      email,
    };
  
    try {
      const json = await modifyAppUser(payload);
      if (json.extensions.success) {
          
        await dispatch({ type: 'Mine/getAppUserInfo' });
        Toast.show({ title: '修改成功' });
        navigation.goBack();
        setSubmitLoading(false);
        setImageName('');
      } else {
        handleError(json.extensions.errors[0].message || json.extensions.error);
      }
    } catch (error) {
      console.error(error);
      setSubmitLoading(false);
    }
  };
  
  const onSubmit = async () => {
    setSubmitLoading(true);
  
    if (nickVisible) {
      handleError('昵称限制15内');
      return;
    }
  
    if (addressErrorVisible) {
      handleError('地址限制100内');
      return;
    }
  
    let avatarKey = null;
    if (imageNo) {
      const uploadUrl = await getUserAvatarUploadUrl(imageName);
      avatarKey = await handleAvatarUpload(uploadUrl, imagePath);
      
    }
  
    if (title === '完善您的信息') {
      await submitUserRegistry(avatarKey);
    } else {
      await submitModifyAppUser(avatarKey);
    }
  };
  

  // 选择单张图片
  const selectSingleImage = () => {
    setIsOpenCamera(true);
  };

  const handleDataTypeOne = async()=>{
    if (Platform.OS === 'android') {
       
      const hasPermission = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
      if(!hasPermission){
        Alert.alert('相册权限申请使用说明','为了提供更方便的头像选择的服务。我们需要获取您的手机相册权限，授权后您可以通过手机系统设置对授权进行管理。不授权不影响使用App。',  [
          { text: '拒绝', style: 'cancel' },
          { text: '请求权限', onPress: async()=>{
              // 请求相机权限
              const cameraPermission = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.CAMERA,
                {
                  title: '相机权限申请',
                  message: '需要相机权限来扫码和拍照',
                  buttonNeutral: '以后',
                  buttonNegative: '不同意',
                  buttonPositive: '同意',
                },
              );

              // 检查权限是否被授予
              const allPermissionsGranted =
                cameraPermission === PermissionsAndroid.RESULTS.GRANTED

              if (allPermissionsGranted) {
                ImagePicker.openPicker({
                  width: 300,
                  height: 400,
                  cropping: true,
                  cropperCircleOverlay: true,
                  includeBase64: true,
                })
                  .then(image => {
                  
                    // 获取图片的file格式
                    setImageName(image?.filename || `Android${Date.now().toString()}`);
                    setImagePath(Buffer.from(image.data, 'base64'));
                    setImageMess(image.sourceURL || image.path);
                    setImageNo(true);
                  })
                  .catch(e => console.log(e));
                
              }
          } }
        ])
       
      }else{
        ImagePicker.openPicker({
          width: 300,
          height: 400,
          cropping: true,
          cropperCircleOverlay: true,
          includeBase64: true,
        })
          .then(image => {
         
            // 获取图片的file格式
            setImageName(image?.filename || `Android${Date.now().toString()}`);
            setImagePath(Buffer.from(image.data, 'base64'));
            setImageMess(image.sourceURL || image.path);
            setImageNo(true);
          })
          .catch(e => console.log(e));
      }
    
     
    }else{
      ImagePicker.openPicker({
        width: 300,
        height: 400,
        cropping: true,
        cropperCircleOverlay: true,
        includeBase64: true,
      })
        .then(image => {
     
          // 获取图片的file格式
          setImageName(image?.filename || `Android${Date.now().toString()}`);
          setImagePath(Buffer.from(image.data, 'base64'));
          setImageMess(image.sourceURL || image.path);
          setImageNo(true);
        })
        .catch(e => console.log(e));
    }
  }

  const handleDataTypeTwo =async()=>{
    if (Platform.OS === 'android') {
       
      const hasPermission = await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA);
      if(!hasPermission){
        Alert.alert('相机权限申请使用说明','为了提供更方便的扫描网关二维码和住宅分享码的服务。我们需要获取您的手机相机权限，授权后您可以通过手机系统设置对授权进行管理。不授权不影响使用App。',  [
          { text: '拒绝', style: 'cancel' },
          { text: '请求权限', onPress: async()=>{
              // 请求相机权限
              const cameraPermission = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.CAMERA,
                {
                  title: '相机权限申请',
                  message: '需要相机权限来扫码和拍照',
                  buttonNeutral: '以后',
                  buttonNegative: '不同意',
                  buttonPositive: '同意',
                },
              );

              // 检查权限是否被授予
              const allPermissionsGranted =
                cameraPermission === PermissionsAndroid.RESULTS.GRANTED

              if (allPermissionsGranted) {
                // 处理权限被拒绝的情况
                ImagePicker.openCamera({
                  width: 300,
                  height: 400,
                  cropping: true,
                  cropperCircleOverlay: true,
                  includeBase64: true,
                })
                  .then(image => {
              
                    setImageName(image?.filename || `Android${Date.now().toString()}`);
                    setImagePath(Buffer.from(image.data, 'base64'));
                    setImageMess(image.path);
                    setImageNo(true);
                  })
                  .catch(e => console.log(e));
                
              }
          } }
        ])
       
      }else{
        ImagePicker.openCamera({
          width: 300,
          height: 400,
          cropping: true,
          cropperCircleOverlay: true,
          includeBase64: true,
        })
          .then(image => {
            console.log(image);
            setImageName(image?.filename || `Android${Date.now().toString()}`);
            setImagePath(Buffer.from(image.data, 'base64'));
            setImageMess(image.path);
            setImageNo(true);
          })
          .catch(e => console.log(e));
      }
    
     
    }else{
      ImagePicker.openCamera({
        width: 300,
        height: 400,
        cropping: true,
        cropperCircleOverlay: true,
        includeBase64: true,
      })
        .then(image => {
       
          setImageName(image?.filename || `Android${Date.now().toString()}`);
          setImagePath(Buffer.from(image.data, 'base64'));
          setImageMess(image.path);
          setImageNo(true);
        })
        .catch(e => console.log(e));
    }
  }

  const openCameraType = async(type) => {
    setIsOpenCamera(false);
    if (type === 1) {
      handleDataTypeOne()
    } else {
      handleDataTypeTwo();
    }
  };

  const getUserName = (value: any) => {
    const pattern = /^1\d{10}$/;
    if (pattern.test(value)) {
      setUserNameVisible(true);
    } else {
      setUserNameVisible(false);
    }
    setUsername(value);
  };
  function validateEmail(email: string) {
    // 邮箱正则表达式
    let regex =
      /^[a-zA-Z0-9._%+\-]+@(?=.*[a-zA-Z0-9.-])[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    // 使用正则表达式测试邮箱格式
    return regex.test(email);
  }
  const getEmail = (value: any) => {
    if (validateEmail(value)) {
      setEmail(value);
      setEmailVisible(false);
    } else {
      setEmail(value);
      setEmailVisible(true);
      setEmailError('请输入正确的邮箱');
    }
  };
  const noticeMessageResult = () => {
    if (emailVisible && email) {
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
            <Text allowFontScaling={false} style={styles.textStyles}>{emailError}</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };
  const addressResult = () => {
    if (addressErrorVisible && address) {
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
            <Text allowFontScaling={false} style={styles.textStyles}>{addressError}</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };

  const getAddress = (value: any) => {
    if (value.length <= 100) {
      setAddressErrorVisible(false);
    } else {
      setAddressErrorVisible(true);
      setAddressError('地址限制100内');
    }
    setAddress(value);
  };

  const nickResult = () => {
    if (nickVisible && capCode) {
      return (
        <Flex direction="row" ml="2" mt="-2">
          <Icon
            as={<MaterialCommunityIcons name="alert-circle-outline" />}
            size={3}
            mr="1"
            // mt="0.5"
            color="error.600"
          />
          <Text allowFontScaling={false} style={styles.textStyles}>{nickError}</Text>
        </Flex>
      );
    } else {
      return null;
    }
  };

  const getNickName = (value: any) => {
    setCapCode(value);
    const chineseLength = (value.match(/[\u4e00-\u9fa5]/g) || []).length;
          const englishLength = value.length - chineseLength;
          const totalLength = chineseLength + (englishLength / 2);
    if (totalLength <= 15) {
      setNickVisible(false);
    } else {
      setNickVisible(true);
      setNickError('中文字符最多15个，英文字符最多30个');
    }
    
  };

  const getImage = () => {
    if (imageNo) {
      return (
        <Pressable onPress={() => selectSingleImage()}>
          <Avatar
            key={userId}
            bg="amber.500"
            source={{uri: imageMess}}
            size="xl">
            ''
            <Avatar.Badge bg="muted.500" borderColor={'muted.500'}>
              <Center>
                <MaterialCommunityIcons name="camera" size={20} color="white" />
              </Center>
            </Avatar.Badge>
          </Avatar>
        </Pressable>
      );
    } else if (manImage) {
      return (
        <Pressable onPress={() => selectSingleImage()}>
          <Avatar key={1} bg="amber.500" source={Man} size="xl">
            ''
            <Avatar.Badge bg="muted.500" borderColor={'muted.500'}>
              <Center>
                <MaterialCommunityIcons name="camera" size={20} color="white" />
              </Center>
            </Avatar.Badge>
          </Avatar>
        </Pressable>
      );
    } else if (woManImage) {
      return (
        <Pressable onPress={() => selectSingleImage()}>
          <Avatar key={2} bg="amber.500" source={Woman} size="xl">
            ''
            <Avatar.Badge bg="muted.500" borderColor={'muted.500'}>
              <Center>
                <MaterialCommunityIcons name="camera" size={20} color="white" />
              </Center>
            </Avatar.Badge>
          </Avatar>
        </Pressable>
      );
    }

    return (
      <Pressable onPress={() => selectSingleImage()}>
        <Avatar key={3} bg="amber.500" source={Donot} size="xl">
          ''
          <Avatar.Badge bg="muted.500" borderColor={'muted.500'}>
            <Center>
              <MaterialCommunityIcons name="camera" size={20} color="white" />
            </Center>
          </Avatar.Badge>
        </Avatar>
      </Pressable>
    );
  };

  const changeColor = (value)=>{
    return value? '#E51F1C' : '#E3E8EF';
  }

  return (
    <ImageBackground
      source={require('../../static/image/appLoginBg.png')}
      resizeMode="stretch"
      style={{
        width: '100%',
        height: '100%',
      }}>
         <KeyboardAvoidingView behavior='padding'>
         <ScrollView w="100%" h="100%">
        <Center w="100%">
          <Box safeArea py="2" w="100%" maxW="340" h="100%">
            <Box h="100%">
              <HStack alignItems={'center'}>
                {title === '编辑您的信息' ? (
                  <Pressable
                    flex={1}
                    onPress={() => {
                      navigation.goBack();
                    }}>
                    <MaterialCommunityIcons
                      name={'chevron-left'}
                      color={'#000'}
                      size={24}
                    />
                  </Pressable>
                ) : (
                  <Box flex={1} />
                )}
                <Text allowFontScaling={false} style={styles.topTitle}>{title}</Text>
                <Box flex={1}></Box>
              </HStack>
              <Center mt="6">{getImage()}</Center>
              <VStack space={3}>
                <Flex direction="row" mb="1" ml="1" />
                <FormControl isDisabled={true}>
                  <FormControl.Label>手机号</FormControl.Label>
                  <Input
                    h={52}
                    rounded={16}
                    backgroundColor="#fff"
                    value={username}
                    isDisabled={true}
                    readOnly={true}
                    _focus={{
                      borderColor: '#002EFF', // 输入时边框颜色
                    }}
                    _input={{
                      fontSize: 16,
                      fontFamily: 'PingFang SC',
                      color: '#313131',
                      paddingLeft: 2,
                    }}
                    onChangeText={value => getUserName(value)}
                    placeholder="请输入手机号"
                    variant="rounded"
                    keyboardType="numeric"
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
                </FormControl>
                <FormControl isInvalid={nickVisible && capCode}>
                  <FormControl.Label>
                    <Text allowFontScaling={false} style={styles.labelStyles}>昵称</Text>
                  </FormControl.Label>
                  <Input
                    type="text"
                    h={52}
                    mt="1"
                    rounded={16}
                    backgroundColor="#fff"
                    value={capCode}
                    onChangeText={value => getNickName(value)}
                    placeholder="请输入昵称"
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
                  />
                  <FormControl.ErrorMessage>
                    {nickResult()}
                  </FormControl.ErrorMessage>
                </FormControl>

                <FormControl>
                  <FormControl.Label>
                    <Text allowFontScaling={false} style={styles.labelStyles}>性别</Text>
                  </FormControl.Label>
                  <HStack space={3} mt="1">
                    <Pressable
                      h="10"
                      w="24%"
                      bg={changeColor(sexList[0])}
                      rounded="md"
                      shadow={3}
                      borderRadius={20}
                      onPress={() => {
                        setSexList([1, 0, 0]);
                        setManImage(true);
                      }}>
                      <Flex
                        direction="row"
                        alignItems="center"
                        justifyContent="center">
                        <Center mt="1" mr="2">
                          <MaterialCommunityIcons
                            name="gender-male"
                            size={30}
                            color={sexList[0] ? '#ffffff' : '#141923'}
                          />
                        </Center>
                        <Center mt="1">
                          <Text
                          allowFontScaling={false}
                            style={{
                              color: sexList[0] ? '#ffffff' : '#000',
                              fontSize: 14,
                            }}>
                            男
                          </Text>
                        </Center>
                      </Flex>
                    </Pressable>
                    <Pressable
                      h="10"
                      w="24%"
                      bg={changeColor(sexList[1])}
                      rounded="md"
                      shadow={3}
                      borderRadius={20}
                      onPress={() => {
                        setSexList([0, 1, 0]);
                        setWomanImage(true);
                        setManImage(false);
                      }}>
                      <Flex
                        direction="row"
                        alignItems="center"
                        justifyContent="center">
                        <Center mt="1" mr="2">
                          <MaterialCommunityIcons
                            name="gender-female"
                            size={30}
                            color={sexList[1] ? '#ffffff' : '#141923'}
                          />
                        </Center>
                        <Center mt="1">
                          <Text
                          allowFontScaling={false}
                            style={{
                              color: sexList[1] ? '#ffffff' : '#000',
                              fontSize: 14,
                            }}>
                            女
                          </Text>
                        </Center>
                      </Flex>
                    </Pressable>
                    <Pressable
                      h="10"
                      w="26%"
                      bg={changeColor(sexList[2])}
                      rounded="md"
                      shadow={3}
                      borderRadius={20}
                      onPress={() => {
                        setSexList([0, 0, 1]);
                        setWomanImage(false);
                        setManImage(false);
                      }}>
                      <Flex
                        direction="row"
                        alignItems="center"
                        justifyContent="center">
                        <Center mt="2" mr="2">
                          <MaterialCommunityIcons
                            name="circle-outline"
                            size={26}
                            color={sexList[2] ? '#ffffff' : '#141923'}
                          />
                        </Center>
                        <Center mt="1">
                          <Text
                          allowFontScaling={false}
                            style={{
                              color: sexList[2] ? '#ffffff' : '#000',
                              fontSize: 14,
                            }}>
                            保密
                          </Text>
                        </Center>
                      </Flex>
                    </Pressable>
                  </HStack>
                </FormControl>
                <FormControl isRequired>
                  <FormControl.Label>
                    <Text allowFontScaling={false} style={styles.labelStyles}>省市区</Text>
                  </FormControl.Label>
                  <Pressable onPress={() => setPickVisible(true)}>
                    <View style={[styles.input, styles.inputBorder]}>
                      <View style={[styles.wrapText, styles.wrapSpaceBlock]}>
                        <Text allowFontScaling={false} style={[styles.placeholder, styles.text5Typo]}>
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
                    </View>
                  </Pressable>
                </FormControl>
                <FormControl isInvalid={emailVisible && email}>
                  <FormControl.Label>
                    <Text allowFontScaling={false} style={styles.labelStyles}>邮箱</Text>
                  </FormControl.Label>
                  <Input
                    type="text"
                    h={52}
                    mt="1"
                    rounded={16}
                    backgroundColor="#fff"
                    value={email}
                    onChangeText={getEmail}
                    placeholder="请输入邮箱"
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
                  />
                  <FormControl.ErrorMessage>
                    {noticeMessageResult()}
                  </FormControl.ErrorMessage>
                </FormControl>

                <FormControl isInvalid={addressErrorVisible && address}>
                  <FormControl.Label>
                    <Text allowFontScaling={false} style={styles.labelStyles}>详细地址</Text>
                  </FormControl.Label>
                  <Input
                    type="text"
                    h={52}
                    mt="1"
                    rounded={16}
                    backgroundColor="#fff"
                    value={address}
                    onChangeText={value => getAddress(value)}
                    placeholder="请输入详细地址"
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
                  />
                  <FormControl.ErrorMessage>
                    {addressResult()}
                  </FormControl.ErrorMessage>
                </FormControl>

                <Button
                  // mt="6"
                  colorScheme="muted"
                  _text={{
                    color: pickResult.length === 0 ? '#000000' : '#fff',
                    fontSize: 'lg',
                  }}
                  isDisabled={pickResult?.length === 0}
                  onPress={onSubmit}
                  isLoading={submitLoading}
                  style={
                    pickResult.length === 0
                      ? styles.buttonStyles
                      : styles.buttonStylesSuccess
                  }>
                  完成
                </Button>
              </VStack>
            </Box>
          </Box>
          {pickVisible ? (
            <BlurView
              style={styles.absolute}
              blurType="light"
              blurAmount={5}
              reducedTransparencyFallbackColor="white"
            />
          ) : null}
          <SelectModal
            isOpen={pickVisible}
            onCancel={() => setPickVisible(false)}
            onSubmit={value => setPickResult(value)}
            nowData={pickResult}
          />
          <ResultModal
            isOpen={resultModalVisible}
            onCancel={() => setResultModalVisible(false)}
            onLogin={() => backLogin()}
            type={1}
          />
          <ErrorModal
            isOpen={errorVisible}
            onCancel={() => setErrorVisible(false)}
            errorMessage={errorMessage}
          />
        </Center>
        <Actionsheet
          isOpen={isOpenCamera}
          onClose={() => {
            setIsOpenCamera(false);
          }}
          disableOverlay>
          <Actionsheet.Content>
            <VStack space={4} alignItems="center" w={'100%'}>
              <Center w="100%" h="10" bg="#fff" rounded="md">
                <Pressable
                  onPress={() => openCameraType(1)}
                  style={{
                    width: '100%',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingVertical: 10,
                  }}>
                  <Text allowFontScaling={false} style={{color: '#000'}}>相册</Text>
                </Pressable>
              </Center>
              <Center w="100%" h="10" bg="#fff" rounded="md">
                <Pressable
                  onPress={() => openCameraType(2)}
                  style={{
                    width: '100%',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingVertical: 10,
                  }}>
                  <Text allowFontScaling={false} style={{color: '#000'}}>相机</Text>
                </Pressable>
              </Center>
            </VStack>
          </Actionsheet.Content>
        </Actionsheet>
      </ScrollView>
         </KeyboardAvoidingView>
    
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  text5Typo: {
    color: '#a1a09f',
    textAlign: 'left',
    fontFamily: 'PingFang SC',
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
  IconStyle: {
    height: '100%',
    backgroundColor: '#fff',
  },
  topImage: {
    // paddingTop: 2,
  },
  topTitle: {
    flex: 2,
    fontSize: 22,
    lineHeight: 32,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'center',
  },
  buttonStyles: {
    borderRadius: 20,
    backgroundColor: '#C3C3C3',
  },
  buttonStylesSuccess: {
    borderRadius: 20,
    backgroundColor: '#E51F1C',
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
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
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
    fontWeight: 'bold',
    color: '#a3a3a3',
  },
  textStyles: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'black',
  },
  labelStyles: {
    fontWeight: 'bold',
    color: '#141923',
  },
});

export default PeopleMes;
