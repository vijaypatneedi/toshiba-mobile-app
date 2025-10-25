import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,

  Image,
  Pressable,
  SafeAreaView,
  FlatList,
} from 'react-native';
import Text from '../../utils/Text';
import {
  Box,
  Button,
  Center,
  HStack,
  ScrollView,
  VStack,
  Spinner,
  Modal,
  Flex,
  Input,
  FormControl,
  Spacer,
  Icon,
} from 'native-base';
import LinearGradient from 'react-native-linear-gradient';
import {useNavigation} from '@react-navigation/native';
import {BlurView} from '@react-native-community/blur';
import IconPng from '../../static/image/Icon.png';
import EditIcon from '../../static/svg/EditIcon.svg';
import NoticeModal from './NoticeModal';
import {appOduList,appOduListTian,oduBindRoom, oduBindRoomTian} from '../../services/test/MutaQuery';
import {useDispatch, useSelector} from 'react-redux';
import Device from '../HomeScreen/icon/Device.svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import AlertCircle from './Image/Solid.svg';
import { appWebsocketGatewayCode, oduEditById } from '../../services/test/appScenes';
import ChillerIcon from '../HomeScreen/chiller/icon/ChillerIcon.svg';
const OduListTian: React.FC = props => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const {flag, OduIds, gatewayId,selectItem,sModuleMiniVWV,channel} = useSelector(state => state.Distribution);
  const [showModal, setShowModal] = useState(flag || false);
  const [showChillerModal,setShowChillerModal] = useState(false);
  const [spinVisible, setSpinVisible] = useState(false);
  const [showError,setShowError] = useState(true);
  const [ResultList, setResultList] = useState([]);
  const [showOduModal,setShowOduModal] = useState(false);
  const [deviceName,setDeviceName] = useState();
  const [subMitLoading, setSubMitLoading] = useState(false);
  const [HomeTitle, setHomeTitle] = useState([
    {id: '1', bg: 'primary.300', title: '零售', check: false},
    {id: '2', bg: 'primary.500', title: '项目', check: false},
   
  ]);
  const [tipsVisible,setTipsVisible] = useState(false);
  useEffect(()=>{
    setShowModal(flag);
  },[flag])

  useEffect(() => {
    setSpinVisible(true);
    appOduListTian( gatewayId)
      .then(json => {
        setSpinVisible(false);

        if (json.extensions.success) {
          setResultList(json.data.appOduList);
          dispatch({
            type: 'Distribution/updateState',
            payload: {
              OduListResult: json.data.appOduList,
            },
          });
        } else {
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => console.error(error));
  }, []);

  const submitResult = () => {
    setSpinVisible(true);
    setResultList([]);
    appOduListTian( gatewayId)
      .then(json => {
        if (json.extensions.success) {
          setSpinVisible(false);
          setResultList(json.data.appOduList);
          dispatch({
            type: 'Distribution/updateState',
            payload: {
              OduListResult: json.data.appOduList,
            },
          });
        } else {
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => console.error(error));
  };
  const [snCode,setSnCode] = useState();
  const [addressErrorVisible, setAddressErrorVisible] = useState(false);
  const [addressError, setAddressError] = useState('');
  const [snCodeErr, setSnCodeErr] = useState(false);
  const [snCodeError, setSnCodeError] = useState('');
  const [homeAddress, setHomeAddress] = useState(
    ''
   );
   const [homeAddressVisible,setHomeAddressVisible] = useState(false);
 
  const addressResult = () => {
    if (addressErrorVisible) {
      return (
        <>
          <Flex direction="row" ml="2">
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
 // 计算字符数，汉字算 2 个字符，其他字符算 1 个字符
 const calculateLength = (input) => {
  let length = 0;
  // 匹配汉字，计算汉字字符数
  const chineseCharCount = (input.match(/[\u4e00-\u9fa5]/g) || []).length;
  length += chineseCharCount * 2; // 每个汉字占 2 个字符

  // 计算非汉字字符数
  const nonChineseCharCount = input.replace(/[\u4e00-\u9fa5]/g, '').length;
  length += nonChineseCharCount; // 每个非汉字字符占 1 个字符

  return length;
};
  const getHomeAddress = (value: any) => {
    setDeviceName(value);
    const totalLength = calculateLength(value);

    // 判断总字符长度是否超过限制
    if (totalLength > 20) {
      setAddressErrorVisible(true);
      setAddressError('不能超过20个字符');
    }else if(totalLength < 2){
      setAddressErrorVisible(true);
      setAddressError('不能少于2个字符');
    } 
    else {
      setAddressErrorVisible(false);
    }
  };
  const submitCancel =()=>{
     setShowOduModal(false)
    setShowChillerModal(false)
    setDeviceName('');
    setAddressError('')
    setAddressErrorVisible(false)
  }
  const submitOk = () => {
    if (!deviceName) {
      setAddressErrorVisible(true);
      setAddressError('请输入设备名称');
    } else {
      setSubMitLoading(true);
      oduBindRoomTian(selectItem.oduId,deviceName)
        .then(json => {
          if (json.extensions.success) {
            console.log(json);
            
            submitCancel();
            setSubMitLoading(false);
            setSpinVisible(true);
            appOduListTian( gatewayId)
              .then(json => {
                setSpinVisible(false);

                if (json.extensions.success) {
                  setResultList(json.data.appOduList);
                  dispatch({
                    type: 'Distribution/updateState',
                    payload: {
                      OduListResult: json.data.appOduList,
                    },
                  });
                } else {
                  console.log(json.extensions.errors[0].message);
                }
              })
              .catch(error => console.error(error));
          } else {
            console.log(json.extensions.errors[0].message);
            setSubMitLoading(false);
          }
        })
        .catch(error => {
          console.error(error);
          setSubMitLoading(false);
        });
    }
  };
  const changeHome = (value: any) => {
    setHomeAddress(value.check ? '' : value.title);
    setHomeAddressVisible(false)
    HomeTitle.map(item => {
      if (item.id === value.id) {
        item.check = !item.check;
      } else {
        item.check = false;
      }
    });
    setHomeTitle([...HomeTitle]);
  };
  const renderItem = ({item}) => (
    <Pressable onPress={() =>changeHome(item)}>
      <View
        style={
          item.check
            ? [styles.chipInteractive, styles.chipLayout]
            : [styles.chipInteractive1, styles.chipLayout]
        }>
        <Text
          style={
            item.check
              ? [styles.label1, styles.labelFlexBox]
              : [styles.label2, styles.labelFlexBox]
          }>
          {item.title}
        </Text>
        
      </View>
    </Pressable>
  );

  const nextSubmit = ()=>{
    // if( ResultList[0]?.sModule !== '65547' && !homeAddress){
    //   setHomeAddressVisible(true)
    //   return;
    // }
    // if(ResultList[0]?.sModule !== '65547' && homeAddress){
    //   appOduCheck(gatewayId,homeAddress === '零售'?0:1).then(res=>{
    //     if (!res?.extensions?.success) {
    //       console.log(res);
    //       return;
    //     }
    //   })
      
    // }
   if((sModuleMiniVWV === '65664'||sModuleMiniVWV === '65544')){
     navigation.navigate('LoadingPage');
    }else{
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
    }
  }
    const SnCodeResult = () => {
    if (snCodeErr) {
      return (
        <>
          <Flex direction="row" ml="2">
            <Icon
              as={<MaterialCommunityIcons name="alert-circle-outline" />}
              size={3}
              mr="1"
              // mt="0.5"
              color="error.600"
            />
            <Text style={styles.textStyles}>{snCodeError}</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };
    const submitCancelChongzhi =()=>{
    
    setDeviceName('');
    setAddressError('')
    setAddressErrorVisible(false)
    setSnCode('');
    setSnCodeErr(false);
  }

  const submitOkChiller =()=>{
    if (!deviceName) {
      setAddressErrorVisible(true);
      setAddressError('请输入设备名称');
     
    }else{
      setAddressErrorVisible(false);
      setAddressError('请输入设备名称');
    }
    if(!snCode){
      setSnCodeErr(true);
      setSnCodeError('请输入设备SN');
    
    }else{
      setSnCodeErr(false);
    } 
    if((deviceName && snCode) ) {
      setSubMitLoading(true);
      oduEditById(selectItem.oduId,snCode,channel,deviceName)
        .then(json => {
          if (json.extensions.success) {
      
            
            submitCancel();
            setSubMitLoading(false);
            setSpinVisible(true);
             appOduListTian( gatewayId)
              .then(json => {
                setSpinVisible(false);

                if (json.extensions.success) {
                  setResultList(json.data.appOduList);
                  dispatch({
                    type: 'Distribution/updateState',
                    payload: {
                      OduListResult: json.data.appOduList,
                    },
                  });
                } else {
                  console.log(json.extensions.errors[0].message);
                }
              })
              .catch(error => console.error(error));
          } else {
            console.log(json.extensions.errors[0].message);
            setSubMitLoading(false);
          }
        })
        .catch(error => {
          console.error(error);
          setSubMitLoading(false);
        });
    }
  }
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.view}>
        <View style={styles.navBar}>
          <View style={[styles.scrollBg, styles.scrollBgPosition]} />
          <View style={styles.navBarSmall}>
            <HStack space={2} justifyContent="center">
              <View style={styles.navBarcontrols}>
                <View style={styles.view1}>
                  <Pressable
                    onPress={() => {
                      navigation.navigate('PersonUpdateHome');
                    }}>
                      <MaterialCommunityIcons
                     style={[styles.icon, styles.iconLayout1]}
                        name={'chevron-left'}
                        color={'#000'}
                        size={24}
                      />
                  </Pressable>
                </View>
              </View>
              <Center w="100%" zIndex={-1}>
                <HStack space={2} justifyContent="center">
                  <Text style={styles.titleTypo}>当前全部室外机</Text>
                </HStack>
              </Center>
            </HStack>
          </View>
        </View>
          {
          showError &&
        <View style={styles.toast}>
          <View
            style={
             (sModuleMiniVWV === '65664'||sModuleMiniVWV === '65544')? [styles.alert, styles.alertFlexBox,{backgroundColor:'#FFF0F1'}]:
                [styles.alert, styles.alertFlexBox]
            }>
            <AlertCircle style={styles.icon3Layout} color={(sModuleMiniVWV === '65664'||sModuleMiniVWV === '65544')? '#C21113': '#97A3B4'} />
            <View style={styles.wrapper9}>
              <Text
                style={
                   (sModuleMiniVWV === '65664'||sModuleMiniVWV === '65544')? [styles.alertTitle,{color:'#C21113'}]: [styles.alertTitle]
                }>
                {ResultList[0]?.sModule === '65547' ? "请输入室外机SN": "请输入主机SN"}
              </Text>
            </View>
            {
              (sModuleMiniVWV === '65664'||sModuleMiniVWV === '65544') &&
              <Pressable onPress={() => {setShowError(false)}}>
                <MaterialCommunityIcons name={'close'} color={'#000'} size={24} />
              </Pressable>
            }
          </View>
        </View>
        }
        {/* {
          ResultList[0]?.sModule === '65547' ? null:
          <View style={styles.textPosition}>
          <View style={styles.inputLabel}>
            <Text style={[styles.label, styles.textTypo1]}>
              <Text style={styles.text7}>渠道</Text>
              <Text style={styles.text8}>*</Text>
            </Text>
          </View>
          <FlatList
              data={HomeTitle}
              renderItem={renderItem}
              keyExtractor={item => item.id}
              numColumns={4}
            />
            {
              homeAddressVisible && 
              <Flex direction="row" pl="1">
              <Icon
                as={<MaterialCommunityIcons name={'alert-circle'} />}
                size={4}
                mr="1"
                mt={1}
                color={'error.600'}
              />
              <Text allowFontScaling={false} style={[styles.textStylesQu]}>{"请选择渠道信息"}</Text>
            </Flex>
            }
         
        </View>
        } */}
    
       <View style={[styles.toast2,]}>
          <ScrollView w="100%">
            {spinVisible && <Spinner />}
            <VStack space={2} alignItems="center">
              {(ResultList || props?.route.params?.value?.List)?.map(
                (item, index) => (
                  <HStack
                    key={'odulist' + item.snCode}
                    w="100%"
                    justifyContent="space-between"
                    paddingLeft="16px"
                    paddingRight="16px">
                    <Center h="110" bg="#f3f5f7" rounded="12" flex={1}>
                      <HStack
                        w="100%"
                        alignItems="center"
                        justifyContent="space-between">
                        <HStack space={4} alignItems="center" pl={4}>
                          <Center>
                            <View style={styles.avatarIcon}>
                              {/* <LinearGradient
                                style={styles.image2}
                                locations={[0, 0.18, 0.35, 0.51, 0.68, 0.84, 1]}
                                colors={[
                                  '#1400ff',
                                  '#28fac7',
                                  '#b1ee71',
                                  '#f7b10c',
                                  '#ff7a2c',
                                  '#bf3fa0',
                                  '#7e24c8',
                                ]}
                                useAngle={true}
                                angle={90}
                              /> */}
                               {(sModuleMiniVWV === '65664'||sModuleMiniVWV === '65544') ? <ChillerIcon width={32} height={32} color={'rgba(32,157,225,0.72)'}/> : <Device color={'rgba(32,157,225,0.72)'} />}
                               {/* <Device color={'rgba(32,157,225,0.72)'} /> */}
                            </View>
                          </Center>
                        </HStack>
                        <Box flex={1} pl={4}>
                        {
                            item.sModule !== '65547' && 
                            <Text style={styles.time1Typo}>
                            { index === 0  ? '主室外机' : (sModuleMiniVWV === '65664'||sModuleMiniVWV === '65544') ? '子室外机' : '从室外机'}
                          </Text>
                          }
                          <Text style={styles.titleTypo}>{item.oduName || item.devName}</Text>
                          {
                            item.sModule !== '65547' && 
                            <Text
                            style={
                              styles.time1Typo
                            }>{`序列号：${item.snCode}`}</Text>
                          }
                          <HStack
                            space={4}
                            alignItems="center"
                            justifyContent="space-between">
                              <Box flex={1} pr={2}>
                            <Text style={styles.time1Typo}>
                              {item.sModule === '65547' ? (`SN:${item.snCode}`): ( index === 0 
                                ? `逻辑码：${item.logicCode || item.oduName}`
                                : `逻辑号：${item.logicCode || item.oduName}`)}
                            </Text>
                            </Box>
                          {(index === 0 && item.sModule !== '65547' || (sModuleMiniVWV === '65664'||sModuleMiniVWV === '65544')) ? null : (
                             <Box w="40px">
                                <Pressable
                                  onPress={() => {
                                    dispatch({
                                      type: 'Distribution/updateState',
                                      payload: {
                                        selectItem: item,
                                        selectSnCode: '',
                                      },
                                    });
                                    if(item.sModule === '65547'){
                                      setDeviceName(item.oduName)
                                      setShowOduModal(true)
                                    }else{
                                      // if(homeAddress){
                                        setShowModal(true);
                                      // }else{
                                      //   setHomeAddressVisible(true)
                                      // }
                                      
                                    }
                                  }}>
                                  <EditIcon
                                    style={styles.deviceIcons}
                                    color={'#6B7583'}
                                  />
                                </Pressable>
                                </Box>
                            )}
                             {
                              (sModuleMiniVWV === '65664'||sModuleMiniVWV === '65544') && (
                              <Box w="40px">
                                <Pressable
                                  onPress={() => {
                                    dispatch({
                                      type: 'Distribution/updateState',
                                      payload: {
                                        selectItem: item,
                                        selectSnCode: '',
                                      },
                                    });
                                      setDeviceName(item?.devName)
                                      setSnCode(item?.snCode)
                                      setShowChillerModal(true)
                                    
                                  }}>
                                  <EditIcon
                                    style={styles.deviceIcons}
                                    color={'#6B7583'}
                                  />
                                </Pressable>
                              </Box>
                            )
                            }
                          </HStack>
                        </Box>
                      </HStack>
                    </Center>
                  </HStack>
                ),
              )}
            </VStack>
          </ScrollView>
          <HStack
            w="100%"
            justifyContent="space-between"
            paddingLeft="16px"
            paddingRight="16px">
            <Button
              style={[styles.button]}
              _text={styles.button9}
              onPress={() => {
                nextSubmit()
              }}>
              下一步
            </Button>
          </HStack>
        </View>
        {showModal || showOduModal  || tipsVisible &&(
          <BlurView
            style={styles.absolute}
            blurType="light"
            blurAmount={5}
            reducedTransparencyFallbackColor="white"
          />
        )}
        <NoticeModal
          isOpen={showModal}
          onCancel={() => {
            setShowModal(false);
            dispatch({
              type: 'Distribution/updateState',
              payload: {
                flag: false,
              },
            });
          }}
          OduIds={props?.route.params?.value?.OduIds}
          onOk={() => setShowModal(true)}
          snCode={props?.route.params?.value?.snCode || ''}
          OduListId={() => submitResult()}
          // channel={homeAddress === '零售'?0:1}
        />
         <Modal  useRNModal
      isOpen={showOduModal} size="lg" _backdrop={{bg: 'transparent'}}
      avoidKeyboard>
            <Modal.Content maxWidth="300" borderRadius={20}>
                <Flex direction="row" mt={5} px={5}>
                  <Box flex={0.5}>
                    <Pressable onPress={() => submitCancel()}>
                      <MaterialCommunityIcons
                        name={'close'}
                        color={'#000'}
                        size={24}
                      />
                    </Pressable>
                  </Box>
                  <Center flex={1}>
                    <Text style={styles.ModalTitle}>配置室外机</Text>
                  </Center>
                  <Box flex={0.5} />
                </Flex>
                <Modal.Body>
                  <View style={styles.inputLabel}>
                    <Text style={[styles.label, styles.textTypo1]}>
                      <Text style={styles.text7}>设备名称</Text>
                      <Text style={styles.text8}>*</Text>
                    </Text>
                  </View>
                  <FormControl style={{marginTop: 8}} isInvalid={addressErrorVisible}>
                      <Input
                        h={52}
                        type="text"
                        variant="rounded"
                        rounded={16}
                        backgroundColor="#fff"
                        placeholder="请输入"
                        value={deviceName}
                        onChangeText={values => getHomeAddress(values)}
                        _focus={{
                          borderColor: '#002EFF', // 输入时边框颜色
                        }}
                        _input={{
                          fontSize: 16,
                          fontFamily: 'PingFang SC',
                          color: '#000',
                          paddingLeft: 6,
                        }}
                      />
                      <FormControl.ErrorMessage>
                        {addressResult()}
                      </FormControl.ErrorMessage>
                    </FormControl>
                  </Modal.Body>
                  <Center
                    px={4}
                    pt={2}
                    pb={3}
                    borderTopColor={'rgba(227, 232, 239, 1)'}
                    borderTopStyle={'solid'}
                    borderTopWidth={1}>
                    <HStack>
                      <Button
                        style={{width: 120, height: 50}}
                        bg={'rgba(227, 232, 239, 1)'}
                        _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                        rounded={'full'}
                        onPress={() => submitCancel()}>
                        <Center>
                          <Text style={styles.ModalCancelText}>取消</Text>
                        </Center>
                      </Button>
                      <Spacer />
                      <Button
                        bg={'rgba(229, 31, 28, 1)'}
                        _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                        style={{width: 120, height: 50}}
                        rounded={'full'}
                        isLoading={subMitLoading}
                        onPress={()=> submitOk()}
                        >
                        <Center>
                          <Text style={styles.ModalSaveText}>保存</Text>
                        </Center>
                      </Button>
                    </HStack>
                  </Center>
            </Modal.Content>
          </Modal>
           <Modal  useRNModal isOpen={showChillerModal} size="lg" _backdrop={{bg: 'transparent'}}
      avoidKeyboard>
            <Modal.Content maxWidth="300" borderRadius={20}>
                <Flex direction="row" mt={5} px={5}>
                  <Box flex={0.5}>
                    <Pressable onPress={() => submitCancel()}>
                      <MaterialCommunityIcons
                        name={'close'}
                        color={'#000'}
                        size={24}
                      />
                    </Pressable>
                  </Box>
                  <Center flex={1}>
                    <Text style={styles.ModalTitle}>配置室外机</Text>
                  </Center>
                  <Box flex={0.5} />
                </Flex>
                <Modal.Body>
                   <View style={styles.inputLabel}>
                    <Text style={[styles.label, styles.textTypo1]}>
                      <Text style={styles.text7}>设备SN</Text>
                      {
                         <Text style={styles.text8}>*</Text> 
                      }
                    </Text>
                  </View>
                  <FormControl style={{marginTop: 8}} isInvalid={snCodeErr}>
                      <Input
                        h={52}
                        type="text"
                        variant="rounded"
                        rounded={16}
                        backgroundColor="#fff"
                        placeholder="请输入"
                        value={snCode}
                        onChangeText={values => setSnCode(values)}
                        _focus={{
                          borderColor: '#002EFF', // 输入时边框颜色
                        }}
                        _input={{
                          fontSize: 16,
                          fontFamily: 'PingFang SC',
                          color: '#000',
                          paddingLeft: 6,
                        }}
                      />
                      <FormControl.ErrorMessage>
                        {SnCodeResult()}
                      </FormControl.ErrorMessage>
                    </FormControl>
                  <View style={styles.inputLabel}>
                    <Text style={[styles.label, styles.textTypo1,{marginTop: 16}]}>
                      <Text style={styles.text7}>设备名称</Text>
                      <Text style={styles.text8}>*</Text>
                    </Text>
                  </View>
                  <FormControl style={{marginTop: 8}} isInvalid={addressErrorVisible}>
                      <Input
                        h={52}
                        type="text"
                        variant="rounded"
                        rounded={16}
                        backgroundColor="#fff"
                        placeholder="请输入"
                        value={deviceName}
                        onChangeText={values => getHomeAddress(values)}
                        _focus={{
                          borderColor: '#002EFF', // 输入时边框颜色
                        }}
                        _input={{
                          fontSize: 16,
                          fontFamily: 'PingFang SC',
                          color: '#000',
                          paddingLeft: 6,
                        }}
                      />
                      <FormControl.ErrorMessage>
                        {addressResult()}
                      </FormControl.ErrorMessage>
                    </FormControl>
                  </Modal.Body>
                  <Center
                    px={4}
                    pt={2}
                    pb={3}
                    borderTopColor={'rgba(227, 232, 239, 1)'}
                    borderTopStyle={'solid'}
                    borderTopWidth={1}>
                    <HStack>
                      <Button
                        style={{width: 120, height: 50}}
                        bg={'rgba(227, 232, 239, 1)'}
                        _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                        rounded={'full'}
                        onPress={() => submitCancelChongzhi()}>
                        <Center>
                          <Text style={styles.ModalCancelText}>重置</Text>
                        </Center>
                      </Button>
                      <Spacer />
                      <Button
                        bg={'rgba(229, 31, 28, 1)'}
                        _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                        style={{width: 120, height: 50}}
                        rounded={'full'}
                        isLoading={subMitLoading}
                        onPress={()=> submitOkChiller()}
                        >
                        <Center>
                          <Text style={styles.ModalSaveText}>保存</Text>
                        </Center>
                      </Button>
                    </HStack>
                  </Center>
            </Modal.Content>
          </Modal>
          <Modal
          isOpen={tipsVisible}
          onClose={() => {
            setTipsVisible(false)
          }}
          _backdrop={{bg: 'transparent'}}>
          <Modal.Content
            maxWidth="400px"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={16}>
            <Modal.Body>
              <Center mt={4} mb={4}>
                <Text style={styles.InfoModalText}>
                {"请填写所有室外机序列号"}
                </Text>
              </Center>
            </Modal.Body>
            <Center
              px={4}
              pt={2}
              pb={3}
              borderTopColor={'rgba(227, 232, 239, 1)'}
              borderTopStyle={'solid'}
              borderTopWidth={1}>
              <HStack>
                <Spacer />
                <Button
                  bg={'rgba(6, 45, 215, 1)'}
                  _pressed={{bg: 'rgba(6, 45, 215, .8)'}}
                  style={{width:  270, height: 50}}
                  rounded={'full'}
                  onPress={() => {
                    setTipsVisible(false)
                  }}>
                  <Center>
                    <Text style={styles.ModalSaveText}>
                       确定
                    </Text>
                  </Center>
                </Button>
              </HStack>
            </Center>
          </Modal.Content>
        </Modal>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  test: {
    border: '2px solid #000',
  },
  textStyles: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'black',
  },
  textStylesQu: {
    fontSize: 14,
    marginTop:4,
    color: '000005',
  },
  textTypo1: {
    textAlign: 'left',
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  button9: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#fff',
    textAlign: 'left',
  },
  ModalTitle: {
    fontSize: 18,
    color: '#000',
    textAlign: 'center',
    marginTop: -5,
    fontWeight: 'bold',
  },
  ModalCancelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  ModalSaveText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  InfoModalText:{
    fontSize: 16,
    fontWeight: 'bold',
    color: '#252A32',
  },
  textPosition: {
    top: 112,
    left: 20,
    right: 20,
    width: 'auto',
    justifyContent: 'center',
    position: 'absolute',
  },
  chipLayout: {
    minWidth: 70,
    paddingVertical: 4,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  chipInteractive: {
    backgroundColor: '#062DD7',
    marginLeft: 0,
    marginTop: 4,
    marginRight: 4,
  },
  label1: {
    fontWeight: '600',
    fontFamily: 'Roobert TRIAL',
    color: '#fff',
    zIndex: 0,
  },
  labelFlexBox: {
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 16,
    flex: 1,
  },
  label2: {
    color: '#252a32',
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  chipInteractive1: {
    backgroundColor: '#edf0f3',
    marginLeft: 0,
    marginTop: 4,
    marginRight: 4,
  },
  label: {
    color: '#141923',
    textAlign: 'left',
    lineHeight: 24,
    fontSize: 16,
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  inputLabel: {
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  text7: {
    color: '#141923',
  },
  text8: {
    color: '#ea0029',
  },
  zoneLabel: {
    alignSelf: 'stretch',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  openIcons: {
    flex: 1,
    width: '100%',
    height: 24,
  },
  deviceIcons: {
    flex: 1,
    width: '100%',
    height: 32,
    overflow: 'hidden',
  },
  card: {
    backgroundColor: '#f3f5f7',
    paddingLeft: 16,
    paddingTop: 8,
    paddingRight: 8,
    paddingBottom: 8,
    overflow: 'hidden',
    borderRadius: 12,
    flexDirection: 'row',
    flex: 1,
  },
  baseTooltipIcon: {
    top: 82,
    left: 254,
    position: 'absolute',
  },
  alertTitle: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6b7583',
    textAlign: 'left',
  },
  wrapper9: {
    paddingHorizontal: 12,
    paddingVertical: 0,
    flexDirection: 'row',
    flex: 1,
  },
  alert: {
    backgroundColor: '#edf0f3',
    flex: 1,
    width: '100%',
    alignItems: 'center',
    padding: 12,
  },
  alertFlexBox: {
    flexDirection: 'row',
    flex: 1,
  },
  icon3Layout: {
    height: 20,
    width: 20,
  },
  toast: {
    top: 53,
    flexDirection: 'row',
    alignItems: 'center',
    width: 'auto',
    left: 0,
    position: 'absolute',
  },
  toast2: {
    top: 105,
    maxHeight: 600,
    // flexDirection: "row",
    // alignItems: "center",
    // width: 'auto',
    // left: 0,
    // position: "absolute"
  },
  button3: {
    // top: 620,
    // left: 118,
    backgroundColor: '#062dd7',
    width: 120,
    padding: 12,
    borderRadius: 360,
    marginTop: 20,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  button1: {
    color: '#fff',
    fontFamily: 'PingFang SC',
    lineHeight: 28,
    fontWeight: '500',
    fontSize: 18,
  },
  titleText: {
    marginTop: 20,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#062dd7',
    textAlign: 'center',
    width: 353,
  },
  zhuText: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'PingFang SC',
    color: '#a1a09f',
    textAlign: 'center',
    width: 353,
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  navPosition: {
    top: 0,
    left: 0,
    position: 'absolute',
  },
  sideFlexBox: {
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  cameraPosition: {
    left: '42%',
    position: 'absolute',
  },
  titleTypo: {
    color: '#141923',
    fontFamily: 'PingFang SC',
    lineHeight: 24,
    fontWeight: '600',
    fontSize: 16,
  },
  homeIndicatorPosition: {
    bottom: 0,
    width: 393,
    position: 'absolute',
  },
  imageFlexBox: {
    padding: 12,
    alignItems: 'center',
    flexDirection: 'row',
  },
  odu1Typo: {
    fontWeight: '500',
    textAlign: 'left',
    fontFamily: 'PingFang SC',
  },
  childBg: {
    backgroundColor: '#e3e8ef',
    position: 'absolute',
  },
  notificationItemLayout: {
    minHeight: 98,
    backgroundColor: '#f3f5f7',
    width: 'auto',
    left: 20,
    right: 20,
    padding: 8,
    borderRadius: 24,
    alignItems: 'center',
    flexDirection: 'row',
    position: 'absolute',
  },
  time1Typo: {
    //     lineHeight: 20,
    fontSize: 12,
    color: '#6b7583',
    fontFamily: 'PingFang SC',
    fontWeight: '600',
  },
  moreLayout: {
    height: 40,
    width: 40,
    right: 29,
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    position: 'absolute',
  },
  navBar: {
    paddingBottom: 16,
    width: 393,
    left: 0,
    top: 0,
    position: 'absolute',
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
  scrollBgPosition: {
    bottom: 0,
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
    flex: 1,
  },
  truedepthCamera: {
    marginLeft: -62.5,
    width: 80,
    overflow: 'hidden',
    top: '50%',
    marginTop: -18.5,
    left: '50%',
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
  },
  facetimeCamera: {
    marginLeft: 25.5,
    width: 37,
    overflow: 'hidden',
    top: '50%',
    marginTop: -18.5,
    left: '50%',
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
    flexDirection: 'row',
    flex: 1,
  },
  statusbar: {
    height: 60,
    alignItems: 'flex-end',
    flexDirection: 'row',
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
  iconLayout1: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  pressable: {
    padding: 8,
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  leftControl: {
    zIndex: 0,
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  title: {
    textAlign: 'center',
  },
  text: {
    // marginLeft: -56,
    top: 10,
    zIndex: 1,
    alignItems: 'center',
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
  navBar1: {
    paddingBottom: 8,
    width: 393,
    left: 0,
  },
  bottomFadeIcon: {
    right: 0,
    height: 50,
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
    backgroundColor: '#000',
    borderRadius: 100,
    left: '50%',
  },
  homeIndicator: {
    backgroundColor: '#f8fafc',
    height: 21,
    left: 0,
  },
  wrap: {
    paddingHorizontal: 8,
    paddingVertical: 0,
    flexDirection: 'row',
  },
  button: {
    borderRadius: 360,
    backgroundColor: '#E51F1C',
    flex: 1,
    width: '100%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    flexDirection: 'row',
    marginTop: 40,
  },
  child: {
    top: 20,
    left: 3,
    borderRadius: 4,
    width: 112,
    height: 8,
  },
  odu1: {
    fontSize: 20,
    lineHeight: 32,
    color: '#4d4d4d',
    textAlign: 'left',
    left: 0,
    top: 0,
    position: 'absolute',
  },
  view: {
    backgroundColor: '#fbfbfb',
    width: '100%',
    height: 852,
    flex: 1,
  },
  avatarIcon: {
    width: 32,
    height: 32,
    borderRadius: 360,
  },
  category: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Roobert TRIAL',
    color: '#6b7583',
    fontWeight: '500',
    textAlign: 'center',
    flex: 1,
  },
  wrap1: {
    alignItems: 'baseline',
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  text1: {
    marginTop: 2,
    textAlign: 'left',
    alignSelf: 'stretch',
  },
  time1: {
    textAlign: 'left',
    marginTop: 2,
  },
  wrapper: {
    paddingRight: 12,
    marginLeft: 8,
    flex: 1,
  },
  notificationItem: {
    top: 72,
  },
  image2: {
    height: '100%',
    top: '0%',
    right: '0%',
    bottom: '0%',
    left: '0%',
    backgroundColor: 'transparent',
    borderRadius: 360,
    position: 'absolute',
    width: '100%',
  },
  category1: {
    textAlign: 'left',
    flex: 1,
  },
  notificationItem1: {
    top: 182,
  },
  icon1: {
    width: 40,
    overflow: 'hidden',
    height: 40,
  },
  moreAction: {
    top: 236,
  },
  notificationItem2: {
    top: 292,
  },
  notificationItem3: {
    top: 462,
  },
  moreAction1: {
    top: 344,
  },
  button2: {
    top: 560,
    height: 48,
    width: 353,
    left: 20,
    borderRadius: 360,
    justifyContent: 'center',
    overflow: 'hidden',
    alignItems: 'center',
    display: 'none',
  },
  odu: {
    borderRadius: 48,
    backgroundColor: '#fbfbfb',
    height: 852,
    width: '100%',
    flex: 1,
  },
  //     container: {
  //         backgroundColor: "#fbfbfb",
  //         width: "100%",
  //         height: 852,
  //         flex: 1
  //     }
});

export default OduListTian;
