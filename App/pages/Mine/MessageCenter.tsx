import {
  Pressable,
  Box,
  FlatList,
  Modal,
  Center,
  Flex,
  Avatar,
  HStack,
  Button,
  Spacer,
  ScrollView,
  Spinner,
  Actionsheet,

  IconButton,
  CloseIcon,
  Link,
} from 'native-base';
import React, {useCallback, useEffect,  useState} from 'react';
import {
 
  StyleSheet,
  View,
  SafeAreaView,
  Text,
  Image,
} from 'react-native';
// import Text from '../../utils/Text';
import {SwipeAction} from '@ant-design/react-native';
import { useNavigation} from '@react-navigation/native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CenterSystem from '../../static/svg/centerSystem.svg';
import CenterPerson from '../../static/svg/centerPerson.svg';
import CenterDevice from '../../static/svg/centerDevice.svg';
import CenterOthers from '../../static/svg/centerOthers.svg';

import MessageUser from '../../static/svg/MessageUser.svg';
import HomeSmile from '../../static/svg/HomeSmile.svg';

import {useDispatch, useSelector} from 'react-redux';
import {
  appMessageList,
  appMessage,
  appMessageRead,
  appMessageReadAll,
  appMessageDel,
  appMessageOneRead,
} from '../../services/test/MessageQuery';
import UpgradeModal from '../HomeScreen/components/UpgradeModal';
import UpgradeBegin from '../HomeScreen/components/UpgradeBegin';
import UpgradeLoading from '../HomeScreen/components/UpgradeLoading';
import UpgradeSuccess from '../HomeScreen/components/UpgradeSuccess';
import UpgradeFail from '../HomeScreen/components/UpgradeFail';
import IconPng from '../../static/image/Icon.png';
import IconNotication from '../../static/svg/IconNotication.svg';
import ClearSvg from '../../static/svg/clear.svg';
import {BlurView} from '@react-native-community/blur';
import {getDownloadUrl} from '../../services/test/appQuery';
import { appWebsocketMessageCode } from '../../services/test/appScenes';
import { useTourGuideController } from 'rn-tourguide';
import AsyncStorage from '@react-native-async-storage/async-storage';
import _ from 'lodash';

const getTypeCenter = type => {
  switch (type) {
    case '1':
      return <CenterSystem />;
    case '2':
      return <CenterPerson />;
    case '3':
      return <CenterDevice />;
    case '4':
      return <CenterOthers />;
    default:
      return <CenterSystem />;
  }
};

const MessageCenter: React.FC = () => {
  const dispatch = useDispatch();
  const {
    openUpgradeModal,
    openUpgradeBegin,
    openUpgradeLoading,
    openUpgradeSuccess,
    openUpgradeFail,
    noticeNum,
  } = useSelector(state => state.Upgrade);
  const navigation = useNavigation();
  const [data, setData] = useState<any>([]);
  const [result, setResult] = useState();
  const [selectOne, setSelectOne] = useState();
  const [showMessage, setShowMessage] = useState(false);
  const {HomeVisible} = useSelector(state => state.Upgrade);
  const {currentHouseId} = useSelector(state=>state.Mine);
  const {homeScreenList} = useSelector(state=>state.Control);
  const [spinVisible, setSpinVisible] = useState(false);
  const [clearNews, setClearNews] = useState(false);
  const [clearAllVisible, setClearAllVisible] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const messageTypeList = [
    '',
    '设备消息',
    '用户消息',
    '售后消息',
    '其他消息',
    '升级信息',
  ];
  const [selectMessage, setSelectMessage] = useState('');
  const [readLoading, setReadLoading] = useState(false);

  const pageSize = 20;
  const [pageNum, setPageNum] = useState(1);
  const [loading, setLoading] = useState(false);
  const [messageImage, setMessageImage] = useState();
  const [showButton, setShowButton] = useState(false);
  const [operationLoading, setOperationLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);

  useEffect(() => {
    setSpinVisible(true);
    // 获取数据接口
    appMessageList({pageNum: 1, pageSize: pageSize, delFlag: '0'})
      .then(json => {
       

        setSpinVisible(false);

        if (json.extensions.success) {
          const result = json.data.appMessageList?.filter(number=>number?.messageCode != 'mode_conflict')
          setData(result);
        
        } else {
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => console.error(error));
  }, []);
  const {
    canStart, // a boolean indicate if you can start tour guide
    start, // a function to start the tourguide
    stop, // a function  to stopping it
    eventEmitter, // an object for listening some events
  } = useTourGuideController();
  const getTour = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('newTourGuide');
      
      
      return storedTabSum ? false :true;
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
      await AsyncStorage.setItem('newTourGuide', JSON.stringify(true));
      return true;
    }
  };

  const temp =async(value)=>{
    if(await getTour() && currentHouseId && homeScreenList.length > 0){
      await  dispatch({
        type:'Control/updateState',
        payload:{
          isTourActive:true,
        }
      })
      await navigation.navigate('HomeMenu')
      await start()
    }else{
      appMessage(value.messageId)
      .then(json => {
      

        if (json.extensions.success) {
          setResult(json.data.appMessage);
          setIsOpen(true);
          setSelectMessage(value);
        }
      })
      .catch(error => console.error(error));
    }
  }
  const selectItem = (value: any) => {
   
    
    setSelectOne(value);
    if (
      value.messageType === '1' &&
      value.messageCode === 'house_apply' &&
      (value.status === '0' || value.status === '2')
    ) {
      appMessage(value.messageId)
        .then(json => {
      

          if (json.extensions.success) {
            setResult(json.data.appMessage);
            setShowMessage(true);
            setShowButton(value.status === '1');
          } else {
            console.log(json.extensions.errors[0].message);
          }
        })
        .catch(error => console.error(error));
    } else if (value.messageType === '5') {
      setSelectMessage(value);
      appWebsocketMessageCode(value.messageId).then(res=>{
        
        if(res?.extensions?.success){
          dispatch({
            type: 'Upgrade/updateState',
            payload: {
              openUpgradeModal: true,
              openUpgradeSuccess:false,
              openUpgradeFail:false,
              openUpgradeLoading:false,
              openUpgradeMessage:value,
              openUpgradeCode:res?.data?.appWebsocketMessageCode,
              iduUpdateVisible:false,
            },
          });
            
        }
      })
    }else if(value.messageType === '1' &&
      value.messageCode === 'other'){
        temp(value)
    } 
    else {
      appMessage(value.messageId)
        .then(json => {
       

          if (json.extensions.success) {
            setResult(json.data.appMessage);
            setIsOpen(true);
            setSelectMessage(value);
          }
        })
        .catch(error => console.error(error));
    }
  };

  const reshData = page => {
    setSpinVisible(true);
    appMessageList({pageNum: page, pageSize: pageSize, delFlag: '0'})
      .then(json => {
      

        if (json.extensions.success) {
          const result = json.data.appMessageList?.filter(number=>number?.messageCode != 'mode_conflict')
          setData(result);
          setSpinVisible(false);
        } else {
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => console.error(error));
  };

  const reshDataFilly = () => {
    const current = pageNum;
    setLoading(true);
    appMessageList({pageNum: current + 1, pageSize: pageSize, delFlag: '0'})
      .then(json => {
       

        if (json.extensions.success) {
          const result = json.data.appMessageList?.filter(number=>number?.messageCode != 'mode_conflict')
          
          setData([...data, ...result]);
          setPageNum(pageNum + 1);
          setLoading(false);
        } else {
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => console.error(error));
  };

  const subCancel = () => {
    setOperationLoading(true);
    appMessageRead(selectOne.messageId, '2')
      .then(json => {
      

        if (json.extensions.success) {
          setOperationLoading(false);
          reshData(1);
          setShowMessage(false);
        } else {
          setOperationLoading(false);
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => {
        console.error(error);
        setOperationLoading(false);
      });
  };

  const submitOk = () => {
    setOperationLoading(true);
    setPageNum(1);
    appMessageRead(selectOne.messageId, '1')
      .then(json => {
     

        if (json.extensions.success) {
          reshData(1);
          setShowMessage(false);
          setOperationLoading(false);
        } else {
          setOperationLoading(false);
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => {
        setOperationLoading(false);
        console.error(error);
      });
  };

  const clearAll = () => {
    setPageNum(1);
    setReadLoading(true);
    appMessageReadAll()
      .then(json => {
        if (json.extensions.success) {
          setClearNews(false);
          setClearAllVisible(true);
          setReadLoading(false);
          reshData(1);
        } else {
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => console.error(error));
  };
  const DeleteScenesList = value => {
    setPageNum(1);
    appMessageDel(value.messageId)
      .then(json => {
        if (json.extensions.success) {
          reshData(1);
        } else {
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => console.error(error));
  };

  const ReadScenesList = value => {
  

    setPageNum(1);
    const temp = (value.messageType === '1') || value.messageType === '5' ? '2':'1'
    appMessageRead(value.messageId,temp)
      .then(json => {
       

        if (json.extensions.success) {
          reshData(1);
        } else {
          console.log(json.extensions.errors[0].message);
        }
      })
      .catch(error => console.error(error));
  };
  const [isBottom, setIsBottom] = useState(false);

  const handleScroll = event => {
    const {layoutMeasurement, contentOffset, contentSize} = event.nativeEvent;
    const isScrolledToBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 100;
    setIsBottom(isScrolledToBottom);
  };

  useEffect(() => {
    if (isBottom) {
      reshDataFilly();
    }
  }, [isBottom]);

  function formatDate(dateString) {
    const inputDate = new Date(dateString);

    // 手动减去8小时
    inputDate.setHours(inputDate.getHours() - 8);

    const currentDate = new Date();

    const isSameDay = inputDate.toDateString() === currentDate.toDateString();

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(currentDate.getDate() - 7);

    const daysOfWeek = [
      '星期天',
      '星期一',
      '星期二',
      '星期三',
      '星期四',
      '星期五',
      '星期六',
    ];

    if (isSameDay) {
      // 当前年月日，显示时分，格式为 HH:mm
      const hours = String(inputDate.getHours()).padStart(2, '0');
      const minutes = String(inputDate.getMinutes()).padStart(2, '0');
      return `${hours}:${minutes}`;
    } else if (inputDate > oneWeekAgo) {
      // 一周内，显示周几
      return daysOfWeek[inputDate.getDay()];
    } else {
      // 一周外，显示年月日
      return inputDate.toLocaleDateString(undefined, {
        month: 'numeric',
        day: 'numeric',
      });
    }
  }
  const initRoomTimer = useCallback(
    _.debounce((value, roomId) => {
      setImageLoading(true);
      getDownloadUrl(value).then(json => {
        setMessageImage(json.data.getDownloadUrl.url);
        setImageLoading(false);
      })
      .catch(error => {
        console.error('Failed to load image:', error);
        setImageLoading(false);
      });
    }, 300),
    [],
  );


  useEffect(()=>{
    if(result && JSON.parse(result?.extendInfo)?.link?.image_url){
      initRoomTimer(JSON.parse(result?.extendInfo)?.link?.image_url)
    }
    
  },[result])

  const MAX_LENGTH = 40; // 设置最大字符数

  const truncateMessage = (message) => {
    // 查找换行符的位置
    const newlineIndex = message.indexOf('\n');
    
    // 如果存在换行符且位置在前40个字符之内，直接截断到换行处
    if (newlineIndex !== -1 && newlineIndex < MAX_LENGTH) {
      return message.substring(0, newlineIndex) + '...';
    }
  
    // 如果没有换行符或者换行符超过40个字符，按照最大字符数截断
    return message.length > MAX_LENGTH 
      ? message.substring(0, MAX_LENGTH) + '...' 
      : message;
  };
  // useEffect(()=>{
  //   dispatch({
  //     type: 'Upgrade/updateState',
  //     payload: {
  //       openUpgradeCode:'',
  //     },
  //   });
  // },[])

  return (
    <SafeAreaView style={styles.container}>
     
     <View style={{...styles.Container, paddingBottom: 0}}>
        <View style={styles.TopBar}>
          <Pressable
            style={styles.TopBarItem}
            onPress={() => {
              setPageNum(1);

              if (HomeVisible === 'Home') {
                navigation.navigate('我的', {
                  screen: 'Mine',
                });
                navigation.navigate('HomeMenu');
              } else if (HomeVisible === 'My') {
                navigation.navigate('我的', {
                  screen: 'Mine',
                });
              } else if (HomeVisible === 'Scens') {
                navigation.navigate('我的', {
                  screen: 'Mine',
                });
                navigation.navigate('Account');
              } else if (HomeVisible === 'ScensAdd') {
                navigation.navigate('我的', {
                  screen: 'Mine',
                });
                navigation.navigate('ScenesAdd');
              }else {
                navigation.goBack();
              }
            }}>
            <MaterialCommunityIcons
              name={'chevron-left'}
              color={'#000'}
              size={24}
            />
          </Pressable>
          <Center style={styles.TopBarItem}>
          <HStack w="100%" justifyContent="center" alignItems="center" position="relative">
                {/* 消息中心文本居中 */}
                <Text allowFontScaling={false} style={styles.centertitleTypo}>消息中心</Text>

                {/* 使用绝对定位将图标放置到右侧 */}
                <Pressable
                  onPress={() => setClearNews(true)}
                  style={{  position: 'absolute',
                    right: '-10%',
                    padding: 15, // 增加点击面积
                    justifyContent: 'center',
                    alignItems: 'center', }}>
                  <ClearSvg style={{ width: 24, height: 24 }} />
                </Pressable>
              </HStack>

              <Text
              allowFontScaling={false}
                style={
                  clearAllVisible || noticeNum === 0
                    ? styles.allClear
                    : { display: 'none' }
                }>
                全部已读
              </Text>
          </Center>
          <Center ml={2}   style={styles.TopBarItem}  alignItems={'flex-end'}>
            
          </Center>
        </View>
        <ScrollView
          h={'100%'}
          w={'100%'}
          px={4}
      
          mb="10"
          py={2}
          showsVerticalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}>
          {spinVisible && <Spinner />}
          <FlatList
            data={data}
            renderItem={({item}) => (
              <SwipeAction
                right={
                  item.status === '0'
                    ? [
                        {
                          text: '标记已读',
                          onPress: () => ReadScenesList(item),
                          backgroundColor: '#FF7D52',
                          color: 'white',
                          style: {
                            fontSize: 9, // 修改字体大小
                            fontWeight: 'bold', // 修改字体粗细
                          },
                        },
                        {
                          text: '删除消息',
                          onPress: () => DeleteScenesList(item),
                          backgroundColor: '#EF4444',
                          color: 'white',
                          style: {
                            fontSize: 9, // 修改字体大小
                            fontWeight: 'bold', // 修改字体粗细
                          },
                        },
                      ]
                    : [
                        {
                          text: '删除消息',
                          onPress: () => DeleteScenesList(item),
                          backgroundColor: '#EF4444',
                          color: 'white',
                          style: {
                            fontSize: 9, // 修改字体大小
                            fontWeight: 'bold', // 修改字体粗细
                          },
                        },
                      ]
                }
                containerStyle={{
                  // width:100,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: 10, // 添加边框圆角
                  marginTop: 10,
                  paddingRight: 2,
                  paddingLeft: 2,
                }}>
                <Pressable w="100%" onPress={() => selectItem(item)}>
                  <HStack w="100%" justifyContent="space-between">
                    <Center h="16" bg={'#f3f5f7'} rounded="12" flex={1}>
                      <HStack
                        w="100%"
                        alignItems="center"
                        justifyContent="space-between">
                        <HStack space={4} alignItems="center" pl={4}>
                          <Center>{getTypeCenter(item.messageType)}</Center>
                          <Center pl={1} pr={2}>
                            <Text allowFontScaling={false} style={styles.title2}>
                              {item.messageTitle ||
                                messageTypeList[item.messageType]}
                            </Text>
                            <Text allowFontScaling={false} style={styles.title3}>{truncateMessage(item.messageContent)}</Text>
                          </Center>
                        </HStack>

                        <Center pr={4}>
                          <Text allowFontScaling={false} style={styles.titleTime}>
                            {formatDate(item.createTime)}
                          </Text>
                          {item.status === '0' && <View style={styles.badge} />}
                        </Center>
                      </HStack>
                    </Center>
                  </HStack>
                </Pressable>
              </SwipeAction>
            )}
          />
          {loading ? (
            <Center h={50}>
              <Spinner color={'rgba(229, 31, 28, 1)'} />
            </Center>
          ) : (
            <Center h={50}>
              <Text allowFontScaling={false}>没有更多了</Text>
            </Center>
          )}
        </ScrollView>
      </View>

      {showMessage && (
        <Modal
          isOpen={showMessage}
          onClose={() => setShowMessage(false)}
          size="lg"
          style={[styles.modal, styles.modalLayout]}>
          <Modal.Content maxWidth="380" borderRadius={20}>
            <Flex direction="row" mt={5} px={5}>
              <Box flex={0.5}>
                <Pressable
                  onPress={() => {
                    setShowMessage(false);
                  }}>
                  <MaterialCommunityIcons
                    name={'close'}
                    color={'#000'}
                    size={24}
                  />
                </Pressable>
              </Box>
              <Center flex={2}>
                <Text allowFontScaling={false} style={styles.ModalTitle}>加入住宅申请</Text>
                <Text allowFontScaling={false} style={styles.ModalTitle2}>
                  用户加入住宅后可以使用住宅内设备
                </Text>
              </Center>
              <Box flex={0.5} />
            </Flex>
            <Modal.Body>
              <View style={[styles.notificationItem, styles.imageFlexBox]}>
                <View style={[styles.imageBody, styles.imageFlexBoxBody]}>
                  <Avatar size="sm" bg="#E3E8EF">
                    <Center style={styles.avatarIcon}>
                      <MessageUser />
                    </Center>
                  </Avatar>
                </View>
                <View style={styles.wrapperBody}>
                  <Text allowFontScaling={false} style={styles.textBodyUser}>用户</Text>
                  <Text allowFontScaling={false}  style={styles.timeBody}>{`${
                    JSON.parse(result?.extendInfo)?.house_apply?.user_phone
                  }申请加入`}</Text>
                </View>
              </View>
              <View style={[styles.notificationItem, styles.imageFlexBox]}>
                <View style={[styles.imageBody, styles.imageFlexBoxBody]}>
                  <Avatar size="sm" bg="#7A9FFF">
                    <Center style={styles.avatarIcon}>
                      <HomeSmile />
                    </Center>
                  </Avatar>
                </View>
                <View style={styles.wrapperBody}>
                  <Text allowFontScaling={false} style={styles.textBodyUser}>住宅</Text>
                  <Text allowFontScaling={false} style={styles.timeBody}>{`${
                    JSON.parse(result?.extendInfo)?.house_apply?.house_name
                  }，是否通过该申请？`}</Text>
                </View>
              </View>
            </Modal.Body>
            {showButton ? null : (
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
                    isLoading={operationLoading}
                    onPress={() => subCancel()}>
                    <Center>
                      <Text allowFontScaling={false} style={styles.ModalCancelText}>拒绝</Text>
                    </Center>
                  </Button>
                  <Spacer />
                  <Button
                    bg={'rgba(229, 31, 28, 1)'}
                    _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                    style={{width: 120, height: 50}}
                    rounded={'full'}
                    isLoading={operationLoading}
                    onPress={() => submitOk()}>
                    <Center>
                      <Text allowFontScaling={false} style={styles.ModalSaveText}>确认加入</Text>
                    </Center>
                  </Button>
                </HStack>
              </Center>
            )}
          </Modal.Content>
        </Modal>
      )}
      {/* 硬件升级 */}
      {openUpgradeModal && <UpgradeModal reshDate={()=>reshData(1)} />}
      {openUpgradeBegin && <UpgradeBegin />}
      {openUpgradeLoading && <UpgradeLoading />}
      {openUpgradeSuccess && (
        <UpgradeSuccess />
      )}
      {openUpgradeFail && (
        <UpgradeFail />
      )}
      {clearNews && (
        <BlurView
          style={styles.absolute}
          blurType="light"
          blurAmount={5}
          reducedTransparencyFallbackColor="white"
        />
      )}
      {clearNews && (
        <Modal
          isOpen={clearNews}
          onClose={() => setClearNews(false)}
          size="lg"
          style={[styles.modal, styles.modalLayout]}>
          <Modal.Content maxWidth="380" borderRadius={20}>
            <Modal.Body>
              <Flex direction="column" mt={2} px={2}>
                <Center>
                  <IconNotication />
                </Center>
                <Center flex={1} mt={1}>
                  <Text allowFontScaling={false} style={styles.clearNewTitle}>注意</Text>
                </Center>
                <Center flex={2} mt={1}>
                  <Text
                  allowFontScaling={false}
                    style={
                      styles.clearNewTitle2
                    }>{`确定将所有未读消息标为已读？`}</Text>
                </Center>
                <Box flex={0.5} />
              </Flex>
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
                  onPress={() => setClearNews(false)}>
                  <Center>
                    <Text allowFontScaling={false} style={styles.ModalCancelText}>取消</Text>
                  </Center>
                </Button>
                <Spacer />
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{width: 120, height: 50}}
                  rounded={'full'}
                  onPress={() => clearAll()}
                  isLoading={readLoading}>
                  <Center>
                    <Text allowFontScaling={false} style={styles.ModalSaveText}>已读</Text>
                  </Center>
                </Button>
              </HStack>
            </Center>
          </Modal.Content>
        </Modal>
      )}
      {
        <Actionsheet
          isOpen={isOpen}
          onClose={() => {
            ReadScenesList(selectMessage);
            setIsOpen(false);
          }}>
          <Actionsheet.Content>
            <ScrollView w="100%" h="100%">
            <Box w="100%" h="100%" px={4}>
              <Center>
                <IconButton
                  icon={<CloseIcon />}
                  aria-label="Close"
                  onPress={() => {
                    ReadScenesList(selectMessage);
                    setIsOpen(false);
                  }}
                  position="absolute"
                  top={1}
                  bottom={8}
                  left={2}
                  size="sm"
                  colorScheme="gray"
                />
                <Text
                allowFontScaling={false}
                  style={styles.textFoot}
                  color="#000000"
                  _dark={{color: 'black'}}
                  textAlign="center">
                  {messageTypeList[parseInt(selectMessage.messageType)]}
                </Text>
              </Center>
              <Box w="100%" h={820} px={4} mt="8">
                <Text allowFontScaling={false} style={styles.messageTitle}>
                  {selectMessage.messageTitle}
                </Text>
                <Text allowFontScaling={false} style={styles.messageStyles}>
                  {selectMessage.messageContent}
                </Text>
                {result && JSON.parse(result?.extendInfo)?.link?.link_name ? (
                  <Link  href={JSON.parse(result?.extendInfo)?.link?.link_url}>
                    <Text style={styles.messageStylesLink}>
                      {'戳链接：' + JSON.parse(result?.extendInfo)?.link?.link_name}
                    </Text>
                    
                  </Link>
                ) : null}
               {selectMessage.messageTitle === '设备报警' ? (
                <Pressable onPress={() => {
                  ReadScenesList(selectMessage);
                  setIsOpen(false);
                  
                  if (HomeVisible === 'Home') {
                    navigation.navigate('我的', {
                      screen: 'Mine',
                    });
                    navigation.navigate('HomeMenu');
                  } else if (HomeVisible === 'My') {
                    navigation.navigate('我的', {
                      screen: 'Mine',
                    });
                  } else if (HomeVisible === 'Scens') {
                    navigation.navigate('我的', {
                      screen: 'Mine',
                    });
                    navigation.navigate('Account');
                  } else if (HomeVisible === 'ScensAdd') {
                    navigation.navigate('我的', {
                      screen: 'Mine',
                    });
                    navigation.navigate('ScenesAdd');
                  }else {
                    navigation.goBack();
                  }
                  navigation.navigate('服务',{
                    screen: 'ServiceStatisticAlert',
                  });
                }}>
                  <Text style={styles.messageStylesLink}>
                    查看设备报警记录
                  </Text>
                </Pressable>
              ) : null}

                {result && JSON.parse(result?.extendInfo)?.link?.image_url
                  ? (
                    <>
                      {imageLoading ? (
                        <Center h="80%" w="100%">
                          <Spinner color="rgba(229, 31, 28, 1)" />
                        </Center>
                      ) : (
                        <Image
                          style={{width: '100%', height: '80%'}}
                          source={{
                            uri: messageImage,
                          }}
                          resizeMode="contain"
                        />
                      )}
                    </>
                  ) : null}
              </Box>
             
            </Box>
            </ScrollView>
          
          </Actionsheet.Content>
        </Actionsheet>
      }
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  Container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: '#fff',
    height: '100%',
  },
  TopBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 20,
    justifyContent: 'space-between',
  },
  TopBarItem: {
    flex: 1,
    justifyContent: 'center',
  },
  TopBarText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
  messageTitle: {
    fontSize: 16,
    color: '#000',
    marginTop: 5,
    marginBottom: 10,
    fontWeight: 'bold',
  },
  messageStyles: {
    fontSize: 14,
    color: '#000',
    marginTop: 5,
  },
  messageStylesLink:{
    fontSize: 14,
    color: 'blue',
    marginTop: 8,
    paddingBottom: 2, 
    textDecorationLine: 'underline', // 添加下划线
  },
  textFoot: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
    marginTop: 5,
    fontWeight: 'bold',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  allClear: {
    fontSize: 10,
    color: 'red',
  },
  clearNewTitle: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
    marginTop: 5,
    fontWeight: 'bold',
  },
  clearNewTitle2: {
    fontSize: 14,
    color: '#000',
    textAlign: 'center',
    marginTop: 5,
    fontWeight: 'bold',
  },
  centertitleTypo: {
    color: '#141923',
    fontFamily: 'PingFang SC',
    lineHeight: 24,
    fontWeight: '600',
    fontSize: 16,
  },
  centericonLayout1: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  centericon: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  centerview1: {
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
  centerNavBarSmall: {
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    zIndex: 3,
    top: 10,
    paddingVertical: 2,
    alignItems: 'center',
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  scrollBgPosition: {
    bottom: 0,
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
  centernavBar: {
    paddingBottom: 16,
    width: 393,
    left: 0,
    top: 0,
    position: 'absolute',
  },
  scrollView: {
    height: '100%',
    minHeight: '100%',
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
  ModalTitle: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
    marginTop: -5,
    fontWeight: 'bold',
  },
  ModalTitle2: {
    fontSize: 10,
    color: '#97A3B4',
    textAlign: 'center',
    marginTop: 5,
    fontWeight: 'bold',
  },
  modal: {
    borderRadius: 16,
    height: 301,
    overflow: 'hidden',
    //backgroundColor: "#f8fafc"
  },
  modalLayout: {
    width: '100%',
    overflow: 'hidden',
    flex: 1,
  },
  timeBody: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    color: '#6b7583',
    textAlign: 'left',
    marginTop: 2,
    fontFamily: 'PingFang SC',
  },
  textBodyUser: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    color: '#141923',
    textAlign: 'left',
    fontFamily: 'PingFang SC',
    alignSelf: 'stretch',
  },
  wrapperBody: {
    paddingRight: 12,
    flex: 1,
  },
  avatarIcon: {
    borderRadius: 360,
    width: 32,
    height: 32,
  },
  imageFlexBoxBody: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  imageBody: {
    padding: 10,
  },
  imageFlexBox: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  notificationItem: {
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    width: '100%',
    //paddingLeft: 1,
    paddingRight: 1,
    minHeight: 60,
    flex: 1,
    alignSelf: 'stretch',
  },
  ErrorIcon: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  modalTitle: {
    fontSize: 18,
    lineHeight: 28,
    color: '#1b1a18',
    fontWeight: '500',
    textAlign: 'left',
  },
  item: {
    backgroundColor: '#f9c2ff',
    padding: 20,
    marginVertical: 8,
    marginHorizontal: 16,
  },
  box: {
    height: 72,
    width: 353,
    borderWidth: 0,
    marginTop: 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    height: '100%',
  },
  groupLayout: {
    height: 82,
    //left: 10,
    width: 353,
    position: 'absolute',
    // alignItems:'center',
    // justifyContent:'center',
    // display:'flex'
  },
  bg1Position: {
    borderRadius: 16,
    left: 0,
    top: 0,
    position: 'absolute',
  },
  imageLayout: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  titleTypo: {
    textAlign: 'left',
    fontFamily: 'PingFang SC',
  },
  notificationBorder: {
    borderStyle: 'solid',
    overflow: 'hidden',
  },
  pressable: {
    //padding: 8,
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  text: {
    marginLeft: -32,
    zIndex: 2,
    top: 10,
    alignItems: 'center',
    left: '50%',
    position: 'absolute',
  },
  bg1: {
    backgroundColor: '#f3f5f7',
    zIndex: 0,
    bottom: 0,
    right: 0,
  },
  image15: {
    top: '-1%',
    right: '3.9%',
    bottom: '1%',
    left: '-3.9%',
  },
  image16: {
    top: '0.96%',
    right: '-0.98%',
    bottom: '-0.96%',
    left: '0.98%',
  },
  image17: {
    top: '2.92%',
    right: '-5.88%',
    bottom: '-2.92%',
    left: '5.88%',
  },
  illustrationimage04: {
    width: 56,
    height: 56,
    marginLeft: 4,
    zIndex: 1,
  },
  title2: {
    fontSize: 14,
    lineHeight: 20,
    color: '#141923',
    fontWeight: '600',
    alignSelf: 'stretch',
  },
  title1: {
    alignSelf: 'stretch',
  },
  title3: {
    lineHeight: 12,
    color: '#6b7583',
    fontWeight: '500',
    fontSize: 10,
    textAlign: 'left',
    maxWidth: 200,
  },
  titleTime: {
    lineHeight: 12,
    color: '#6b7583',
    fontWeight: '500',
    fontSize: 10,
    textAlign: 'left',
  },
  details: {
    paddingHorizontal: 0,
    paddingVertical: 3,
    paddingRight: 30,
    alignItems: 'center',
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  titleParent: {
    marginLeft: 4,
    zIndex: 2,
    justifyContent: 'center',
    flex: 1,
  },
  notificationeventScheduled: {
    width: 353,
    borderRadius: 16,
    padding: 8,
    alignItems: 'center',
    flexDirection: 'row',
    overflow: 'hidden',
    backgroundColor: '#fff',
  },
  badge: {
    width: 12,
    backgroundColor: '#ea0029',
    height: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 100,
    marginTop: 4,
  },
  gift1IconCenter: {
    flex: 1,
    top: 12,
    left: 14,
    width: 40,
    height: 40,
    borderRadius: 360,
    position: 'absolute',
    backgroundColor: '#CC5DE8',
  },
  alertIconCenter: {
    flex: 1,
    top: 12,
    left: 14,
    width: 40,
    height: 40,
    borderRadius: 360,
    position: 'absolute',
    backgroundColor: '#FFC400',
  },
  gift2IconCenter: {
    flex: 1,
    top: 12,
    left: 14,
    width: 40,
    height: 40,
    borderRadius: 360,
    position: 'absolute',
    backgroundColor: '#1BAF2D',
  },
  featuredIconCenter: {
    flex: 1,
    top: 12,
    left: 14,
    //width: 40,
    width: 40,
    height: 40,
    borderRadius: 360,
    position: 'absolute',
    // backgroundColor: '#5279FF',
  },
  notification: {
    right: 295,
    backgroundColor: '#ef4444',
    borderColor: '#fbfbfb',
    borderWidth: 2,
    width: 16,
    height: 16,
    display: 'none',
    position: 'absolute',
    top: 10,
    borderRadius: 360,
  },
  notificationeventScheduledParent: {},
  view: {
    borderRadius: 48,
    overflow: 'hidden',
    width: '100%',
    backgroundColor: '#fff',
    height: '100%',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
});
export default MessageCenter;
