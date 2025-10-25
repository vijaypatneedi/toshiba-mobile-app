import React, {useEffect, useState, useCallback} from 'react';
import {
  SafeAreaView,
  StyleSheet,
  
  View,
  Platform,
  PermissionsAndroid,
  TouchableOpacity,
  Alert,
  Animated,
  Easing
} from 'react-native';
import Text from '../../utils/Text';
import {
  useCameraPermission,
  useCameraDevice,
  Camera,
  useCodeScanner,
} from 'react-native-vision-camera';
import Reactangle from '../../static/svg/Rectangle40163.svg';
import {useNavigation} from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {appHouseGateway} from '../../services/test/MutaQuery';
import {appShareDecodeLink} from '../../services/test/MessageQuery';
import {useDispatch, useSelector} from 'react-redux';
import ErrorModal from '../Login/ErrorModal';
import ImagePicker from 'react-native-image-crop-picker';
import {appUserHouseBind} from '../../services/Mine/Mine';
import * as _ from 'lodash';
import RNQRGenerator from 'rn-qr-generator';
import {Center} from 'native-base';
import Torch from 'react-native-torch';

const CameraScreen: React.FC = ()=>{
  const {hasPermission, requestPermission} = useCameraPermission();
  const [isActive, setIsActive] = useState(false); // 初始状态设置为不激活
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [jumpHome,setJumpHome] = useState(false);
  const device = useCameraDevice('back');
  const navigation = useNavigation();
  const dispatch = useDispatch();

  const {personFlag,cameraType} = useSelector(state => state.Distribution);
  const [flashState,setFlashState] = useState('off');

 // 请求相机权限并在权限获取后激活相机
 useEffect(() => {
  const requestCameraPermission = async () => {
    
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

              if (!allPermissionsGranted) {
                // 处理权限被拒绝的情况
                console.log('某些权限被拒绝了');
              }
          } }
        ])
       
      }
     
    } else if (Platform.OS === 'ios') {
      const permission = await requestPermission();

      if (permission) {
        setIsActive(true); // 获取权限后激活相机
      } else {
        setErrorVisible(true);
        setErrorMessage('没有相机权限,请前往设置添加');
      }
    }
  };

  requestCameraPermission();
  return ()=>{
  
    setIsActive(false);
  };
}, []);

  const changeTemp = useCallback(
    _.debounce((value, mode) => {
      scanValue(value);
    }, 1000),
    [],
  );
  useEffect(()=>{
    setIsActive(true);
  },[cameraType])

  const updateDistributionState = (data, codeValue, isPersonFlag) => {
    dispatch({
      type: 'Distribution/updateState',
      payload: {
        houseId: data?.houseInfo?.houseId,
        gatewayId: data?.gatewayId,
        city: data?.houseInfo?.city,
        snCode: codeValue,
        gatewayCode: codeValue,
        province: data?.houseInfo?.province,
        district: data?.houseInfo?.district,
        houseName: data?.houseInfo?.houseName,
        fullAddress: data?.houseInfo?.fullAddress,
        channel: data?.channel,
        sModuleMiniVWV: data?.sModule,
        ...(isPersonFlag ? {personFlag: true} : {}),
        ...(data?.houseInfo?.provinceMaintainer
          ? {provinceMaintainer: data?.houseInfo?.provinceMaintainer}
          : {provinceMaintainer:""}),
        ...(data?.houseInfo?.cityMaintainer
          ? {cityMaintainer: data?.houseInfo?.cityMaintainer}
          : {cityMaintainer:""}),
        ...(data?.houseInfo?.districtMaintainer
          ? {districtMaintainer: data?.houseInfo?.districtMaintainer}
          : {districtMaintainer:""}),
        ...(data?.houseInfo?.fullAddressMaintainer
          ? {fullAddressMaintainer: data?.houseInfo?.fullAddressMaintainer}
          : {fullAddressMaintainer:""}),
      },
    });

  };

  const bindUserHouse = houseId => {
    appUserHouseBind(houseId).then(json => {
      if (json.extensions.success) {
        navigation.navigate('PersonUpdateHome');
      } else {
        showError(json.extensions.errors[0].message);
      }
    });
  };



  const showError = message => {
    setErrorVisible(true);
    setErrorMessage(message);
    setIsActive(true);
  };
  const handleUserScan = codeValue => {
    appHouseGateway(codeValue, false)
      .then(json => {
        if (json.extensions.success) {
          updateDistributionState(json.data.appHouseGateway, codeValue, true);
          bindUserHouse(json.data.appHouseGateway.houseInfo.houseId);
        } else {
          setJumpHome(false);
          showError(json.extensions.errors[0].message);
        }
      })
      .catch(() => {
        setJumpHome(false);
        showError('请扫描一维码');
      });
  };

  const handleScanBasedOnPropsValue = codeValue => {
    switch (cameraType) {
      case 'start':
        handleDeviceScan(codeValue);
        break;
      
      case 9:
        handleShareCodeOrQrCode(codeValue);
        break;
      default:
        break;
    }
  };

  const handleDeviceScan = codeValue => {
    appHouseGateway(codeValue, true)
      .then(json => {
        if (json.extensions.success) {
          setIsActive(false);
          updateDistributionState(json.data.appHouseGateway, codeValue, false);
         
          setErrorVisible(false);
          navigation.navigate('DeviceUpdate');
        } else {
          setJumpHome(false);
          showError(json.extensions.errors[0].message);
        }
      })
      .catch(() => {
        setJumpHome(false);
        showError('请扫描一维码');
      });
  };

  const handleShareCodeOrQrCode = codeValue => {
    if (
      typeof codeValue === 'string' &&
      !codeValue.includes('APP扫描二维码')
    ) {
      appHouseGateway(codeValue, false)
        .then(json => {
          if (json.extensions.success) {
            updateDistributionState(json.data.appHouseGateway, codeValue, true);
            setIsActive(false);
            bindUserHouse(json.data.appHouseGateway.houseInfo.houseId);
          } else {
            setJumpHome(false);
            showError(json.extensions.errors[0].message);
          }
        })
        .catch(() => {
          setJumpHome(false);
          showError('请扫描一维码');
        });
    } else {
      handleShareDecodeLink(codeValue);
    }
  };

  const handleShareDecodeLink = codeValue => {
    appShareDecodeLink(JSON.stringify(codeValue))
      .then(json => {
        if (json.extensions.success) {
          dispatch({
            type: 'Distribution/updateState',
            payload: {
              HomeMenuflag: true,
              houseName: json.data.appShareDecodeLink.houseName,
              shareBy: json.data.appShareDecodeLink.shareBy,
              shareHouseId: json.data.appShareDecodeLink.houseId,
              shareUserId: json.data.appShareDecodeLink.userId,
            },
          });
          setIsActive(false);
          navigation.navigate('Mine');
          navigation.navigate('HomeMenu');
        } else {
          if (json.extensions.errors[0].code === 'OPERATION_NOT_ALLOWED') {
            setJumpHome(true);
            setErrorVisible(true);
            setErrorMessage(json.extensions.errors[0].message);
            setIsActive(true);
          }else if(json.extensions.errors[0].code === 'DATA_EXPIRED'){
            setJumpHome(true)
            showError(`当前二维码已失效\n请联系用户: ${json.extensions.errors[0].extensions?.userName}重新发送`);
          }else{
            setJumpHome(false)
            showError(json.extensions.errors[0].message);
          }
        }
      })
      .catch(error => {
        console.error(error);
        setIsActive(true);
      });
  };

  const scanValue = codes => {
    const codeValue = codes[0]?.value.split('-')[0];

    if (personFlag) {
      handleUserScan(codeValue);
    } else {
      handleScanBasedOnPropsValue(codeValue);
    }
  };

  const codeScanner = useCodeScanner({
    codeTypes: [
      'qr',
      'ean-13',
      'itf',
      'code-128',
      'code-39',
      'code-93',
      'ean-8',
      'aztec',
      'data-matrix',
      'upc-a',
      'codabar',
    ],
    onCodeScanned: codes => {
      setIsActive(false);
      changeTemp(codes);
    },
  });

  /**
   * 打开相册选择照片
   */
  const pickImage = async () => {
    try {
      const result = await ImagePicker.openPicker({
        width: 300,
        height: 400,
        includeBase64: true,
      });

      RNQRGenerator.detect({
        base64: result.data,
      })
        .then(response => {
          const {values} = response; // Array of detected QR code values. Empty if nothing found.
  
          const temp = [{value: values[0]}];
          scanValue(temp);
        })
        .catch(error => console.log('Cannot detect QR code in image', error));
    } catch (error) {
      console.error(error);
    }
  };

  const [position] = useState(new Animated.Value(-150)); // 初始位置为顶部

  useEffect(() => {
    // 让图片在顶部和底部之间来回移动
    const moveAnimation = () => {
      Animated.sequence([
        // 向下移动到屏幕底部
        Animated.timing(position, {
          toValue: 300, // 这里的500是屏幕的高度，视具体需求调整
          duration: 2000, // 动画持续2秒
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        // 向上移动到顶部
        Animated.timing(position, {
          toValue: -150, // 移动回顶部
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ]).start(() => moveAnimation()); // 动画完成后重新开始
    };

    moveAnimation(); // 开始动画
  }, [position]);

  return (
    <SafeAreaView style={styles.container}>
      {device && hasPermission && (
        <Camera
          style={[StyleSheet.absoluteFill,{flex:1}]} // 相机视图填充整个屏幕
          device={device}
          isActive={isActive}
          codeScanner={codeScanner}
          enableZoomGesture={true}
          torch={flashState}
        />
      )}
      <View style={[styles.overlay, { pointerEvents: 'box-none' }]}>
        <TouchableOpacity
          style={[styles.closeButton, { pointerEvents: 'auto' }]}
          onPress={() => {
            if (cameraType === 9) {
              navigation.navigate('我的', {
                screen: 'Mine',
              });
              navigation.navigate('HomeMenu');
              setErrorVisible(false);
            } else if (cameraType === 'start') {
              navigation.goBack();
              setErrorVisible(false);
            } else {
              navigation.goBack();
              setErrorVisible(false);
            }
          }}>
          <View style={styles.view}>
            <MaterialCommunityIcons name="close" color="white" size={20} />
          </View>
        </TouchableOpacity>
        {cameraType === 9 ? (
          <View style={[styles.scannerContainer, { pointerEvents: 'none' }]}>
            <Text style={styles.overlayText}>
              {cameraType === 9
                ? '请识别二维码/住宅分享码'
                : '请扫描网关逻辑码'}
            </Text>
            <Center style={styles.colorStyleToast}>
              <Text style={styles.overlayTextToast}>
                { `温馨提示：可手动放大扫描框或打开手电筒，提高扫描效率`}
              </Text>
            </Center>
            <View style={styles.scannerFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
          </View>
        ) : (
          <View style={[styles.scannerOneContainer,{ pointerEvents: 'none' }]}>
            <Animated.View
              style={[ { transform: [{ translateY: position }] }]}>
              <Reactangle /> 
            </Animated.View>
            <View style={styles.scannerOneFrame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <Center style={styles.colorStyle}>
            <Text style={styles.overlayOneText}>{'请扫描网关逻辑码'}</Text>
            </Center>
            <Center style={styles.colorStyleToast}>
              <Text style={styles.overlayTextToast}>
                { `温馨提示：可手动放大扫描框或打开手电筒，提高扫描效率`}
              </Text>
            </Center>
           
          </View>
          
        )}

        <TouchableOpacity onPress={pickImage} style={[styles.imagePickerButton, { pointerEvents: 'auto' }]}>
          <MaterialCommunityIcons name="image-plus" size={30} color="white" />
        </TouchableOpacity>
        <TouchableOpacity onPress={()=>{
          if(Platform.OS === 'ios'){
            setFlashState(flashState === 'on'?'off':'on')
          }else{
            Torch.switchState(flashState === 'off')
            setFlashState(flashState === 'on'?'off':'on')
          }
          }} style={[styles.openButton, { pointerEvents: 'auto' }]}>
          <MaterialCommunityIcons name="flashlight" size={30} color="white" />
        </TouchableOpacity>
      </View>
      <ErrorModal
        isOpen={errorVisible}
        onCancel={() => {
          if(jumpHome){
            setErrorVisible(false);
            navigation.navigate('Mine');
            navigation.navigate('HomeMenu');
          }else{
            setErrorVisible(false);
          
          }
        }}
        errorMessage={errorMessage}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  rectangle: {
    position: 'absolute', // 设置为绝对定位，以便可以自由控制位置
    top: 20, // 初始位置为顶部
  },
  colorStyle: {
    backgroundColor: 'gray', // 设置灰色背景
    justifyContent: 'center', // 垂直居中
    alignItems: 'center', // 水平居中
    borderRadius: 20,
    padding: 10, // 在正方形上方留出一些空间
    marginTop: 10,
  },
  colorStyleToast:{
    backgroundColor: 'gray', // 设置灰色背景
    justifyContent: 'center', // 垂直居中
    alignItems: 'center', // 水平居中
    borderRadius: 20,
    padding: 10, // 在正方形上方留出一些空间
    marginLeft:40,
    marginRight:40,
    marginBottom:40,
    marginTop:10
  },
  imagePickerButton: {
    position: 'absolute',
    bottom: 40,
    left: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  openButton: {
    position: 'absolute',
    bottom: 40,
    right: 40,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'flex-start',
    zIndex: 1, // 设置较低的 zIndex 使 overlay 在相机组件的上面
  },
  scannerContainer: {
    marginTop: '30%', // 距离顶部30%
    width: '100%',
    alignItems: 'center',
  },
  scannerOneContainer: {
    marginTop: '50%', // 距离顶部30%
    width: '100%',
    alignItems: 'center',
  },
  overlayText: {
    color: 'white',
    fontSize: 18,
    marginBottom: 60, // 在正方形上方留出一些空间
    textAlign: 'center',
  },
  overlayTextToast:{
    color: 'white',
    fontSize: 16,
    lineHeight:20,
    
    textAlign: 'center',
  },
  overlayOneText: {
    color: 'white',
    fontSize: 16,
    justifyContent: 'center', // 垂直居中
    alignItems: 'center', // 水平居中
    textAlign: 'center',
  },
  scannerFrame: {
    width: 200,
    height: 200,
    backgroundColor: 'transparent',
    borderColor: 'rgba(255, 255, 255, 0.1)', // 灰色透明边框
    borderWidth: 1,
    position: 'relative',
  },
  scannerOneFrame: {
    width: 200,
    height: 100,
    backgroundColor: 'transparent',
    borderColor: 'rgba(255, 255, 255, 0.1)', // 灰色透明边框
    borderWidth: 1,
    position: 'relative',
  },
  corner: {
    width: 20,
    height: 20,
    position: 'absolute',
    borderColor: 'white',
  },
  topLeft: {
    top: -1,
    left: -1,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  topRight: {
    top: -1,
    right: -1,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  bottomLeft: {
    bottom: -1,
    left: -1,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  bottomRight: {
    bottom: -1,
    right: -1,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    left: 30,
    zIndex: 1,
  },
  closeButtonText: {
    color: 'white',
    fontSize: 24,
  },
  iconLeading: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  view: {
    borderRadius: 360,
    flex: 1,
    width: '100%',
    height: 40,
    flexDirection: 'row',

    padding: 8,
    overflow: 'hidden',
  },
});

export default CameraScreen;
