import {Box, Center, Pressable, ScrollView, Toast,Link, HStack, Button,Modal, Flex, VStack, Menu, Spacer} from 'native-base';
import React, {useEffect, useState} from 'react';
import {StyleSheet, View, SafeAreaView, Platform,Text} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {BlurView} from '@react-native-community/blur';
import {useNavigation} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import { useDispatch, useSelector } from 'react-redux';
import HootIcon from '../icon/hoot.svg';
import Credit from '../icon/credit-card-01.svg';
import {Switch} from '@ant-design/react-native';
import IconNotication from '../../../static/svg/IconNotication.svg';
import {controlShadow,} from '../../../services/Home/Home';
const MoreFunction: React.FC = () => {
    const navigation = useNavigation();
    const [offHome,setOffHome] = useState(false);
    const tabBarHeight = useBottomTabBarHeight();
    const [bottomPadding, setBottomPadding] = useState(
        Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight,
    );
    const dispatch = useDispatch();
    const [modelVisible,setModelVisible] = useState(false);
    const {homeScreenList,roomMoreDetails} = useSelector(
        state => state.Control,
      );
    useEffect(() => {
        setBottomPadding(Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight);
    }, [tabBarHeight]);
    const [hootState,setHootState] = useState(false);
    const [openStepModal,setOpenStepModal] = useState(false);
    const [heatingMode, setHeatingMode] = useState(); // 新增状态来保存电加热模式的选择
    const [clickCount, setClickCount] = useState(0);
    const [lastClickTime, setLastClickTime] = useState(0);
    const MuteModeCon = (c)=>{
       
        const params = {
          gatewaySn: roomMoreDetails.snCode.toString(),
          deviceSn: roomMoreDetails.iduNames.join(','),
          F_def:1
        };
       
        homeScreenList.forEach(item => {
          if (item.roomId === roomMoreDetails?.roomId && item.iduStatus) {
            item.iduStatus["F_def"] = 1;
           
          }
        });
        dispatch({
          type: 'Control/updateState',
          payload: {homeScreenList},
        });
        console.log(params);
       
        controlShadow(params).then(res=>{
         
        });
      }
    const handleButtonClick = () => {
      const currentTime = Date.now();
      if (currentTime - lastClickTime > 10000) {
          // 如果当前时间减去最后一次点击时间超过10秒，重置点击计数
          setClickCount(1);
      } else {
          // 否则增加点击计数
          setClickCount(prev => prev + 1);
      }
      // 更新最后一次点击时间
      setLastClickTime(currentTime);

      if (clickCount >= 4) {
          // 如果点击次数达到5次，显示“操作频繁，请稍后再试。”弹窗
          setModelVisible(true);
      } else {
          setModelVisible(false);
          MuteModeCon()
      }
    };
    const getModeTypeIcon = props => {
        return (
            <Pressable {...props}>
                <Box
                    h={52}
                    minWidth="260"
                    mt={1}
                    rounded={16}
                    backgroundColor="#fff"
                    fontSize={16}
                    color={'rgba(37, 42, 50, 1)'}
                    borderWidth={1} // 设置边框宽度
                    borderColor="gray.300" // 设置边框颜色为灰色
                >
                    <HStack ml="1.5" justifyContent="space-between" alignItems="center" h="100%">
                        <Center h={52} ml={4}>
                            <Text style={{
                                fontSize: 16,
                                fontFamily: 'PingFang SC',
                                paddingLeft: 2,
                                color:'#000'
                            }}>
                                {heatingMode} {/* 显示电加热模式 */}
                            </Text>
                        </Center>
                        <Center h={52} mr={6}>
                            <MaterialCommunityIcons
                                name={'chevron-down'}
                                color={'#000'}
                                size={24}
                            />
                        </Center>
                    </HStack>
                </Box>
            </Pressable>
        );
    };
    const submitLockR = ()=>{
       
        try {
          const params = {
            gatewaySn: roomMoreDetails.snCode.toString(),
            deviceSn: roomMoreDetails.iduNames.join(','),
          };
          const value = heatingMode === '水温优先' ?1:0
    
          params["O_elec"] = parseInt(value);
    
          homeScreenList.forEach(item => {
            if (item.roomId === roomMoreDetails?.roomId && item.iduStatus) {
              item.iduStatus["O_elec"] = value;
              roomMoreDetails.iduStatus["O_elec"] = value;
            }
          });
          dispatch({
            type: 'Control/updateState',
            payload: {homeScreenList},
          });
          console.log(params);
          setOpenStepModal(false);
          controlShadow(params).then(res=>{
            
          });
    
        } catch (e) {
          console.log(e);
        }
      
    }

    useEffect(()=>{
        if(JSON.parse(roomMoreDetails?.modelInfoStr)?.O_elec){
            setHeatingMode(roomMoreDetails?.iduStatus?.O_elec == '0'?'智能温控':'水温优先')
        }
    },[roomMoreDetails])

    return (
        <SafeAreaView style={style.container}>
            <View style={style.Container}>
                <View style={style.TopBar}>
                    <Pressable
                        style={style.TopBarItem}
                        onPress={() => {
                            navigation.goBack();
                        }}>
                        <MaterialCommunityIcons
                            name={'chevron-left'}
                            color={'#000'}
                            size={24}
                        />
                    </Pressable>
                    <Center>
                        <Text style={style.TopBarText}>更多功能</Text>
                    </Center>
                    <View style={style.TopBarItem} />
                </View>
                <View style={{...style.BottomContainer, paddingBottom: bottomPadding}}>
                    {/* <Center h="50px" bg={'#FFFFFF'} rounded="12" mt={6} ml={4} mr={4}>
                        <HStack
                            w="100%"
                            alignItems="center"
                            justifyContent="space-between">
                            <HStack space={2} alignItems="center" pl={4}>
                                <Center ml={2}>
                                <Credit color={'rgba(229, 31, 28, 1)'}/>
                                </Center>
                                <Center ml={1}>
                                    <Text allowFontScaling={false} style={style.travel}>强制除霜</Text>
                                </Center>
                            </HStack>
                            <Center pr={4}>
                                <Button
                                    bg={'rgba(229, 31, 28, 1)'}
                                    _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                                    style={{width: 55,}}
                                    rounded={'full'}
                                    onPress={()=>{handleButtonClick()}}>
                                    <Center mt={-1} mb={-1}>
                                        <Text style={style.ModalSaveText}>
                                            开启
                                        </Text>
                                    </Center>
                                </Button>
                            </Center>
                        </HStack>
                    </Center> */}
                    {
                        JSON.parse(roomMoreDetails?.modelInfoStr)?.O_elec && 
                    <Center h="50px" bg={'#FFFFFF'} rounded="12" mt={4} ml={4} mr={4}>
                        <HStack
                            w="100%"
                            alignItems="center"
                            justifyContent="space-between">
                            <HStack space={2} alignItems="center" pl={4}>
                                <Center ml={2}>
                                    
                                    <HootIcon color={'rgba(229, 31, 28, 1)'}/>
                                </Center>
                                <Center ml={1}>
                                    <Text allowFontScaling={false} style={style.travel}>电加热</Text>
                                </Center>
                            </HStack>
                            <Center pr={4}>
                                <Pressable onPress={()=>{ setOpenStepModal(true); }}>
                                <HStack space={2} alignItems="center" pl={4}>
                                    <Text style={{ color: '#6B7583',fontSize: 16 }}>{roomMoreDetails?.iduStatus?.O_elec == '0'?'智能温控':'水温优先'}</Text>
                                    <MaterialCommunityIcons
                                        name={'chevron-right'}
                                        color={'#6B7583'}
                                        size={20}
                                    />
                                </HStack>
                                </Pressable>
                            </Center>
                        </HStack>
                    </Center>
                    }
                </View>
                {modelVisible || openStepModal && (
                    <BlurView
                        style={style.absolute}
                        blurType="light"
                        blurAmount={5}
                        reducedTransparencyFallbackColor="white"
                    />
                )}
                <Modal isOpen={modelVisible} size="lg" _backdrop={{bg: '#000'}}>
                    <Modal.Content maxWidth="300" borderRadius={20}>
                        <Modal.Body>
                            <Flex direction="column" mt={5} px={2}>
                                <Center>
                                    <IconNotication />
                                </Center>
                                <Center flex={1} mt={2}>
                                    <Text allowFontScaling={false} style={style.ModalTitle}>注意</Text>
                                </Center>
                                <Center flex={2} mt={1}>
                                    <Text allowFontScaling={false} style={style.ModalTitleSmall}>{`操作频繁,请稍后再试`}</Text>
                                </Center>
                                <Box flex={0.5} />
                                <Button
                                    style={{width: '100%', height: 46}}
                                    mt={4}
                                    bg={'rgba(229, 31, 28, 1)'}
                                    _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                                    rounded={'full'}
                                    onPress={()=>setModelVisible(false)}
                                >
                                    <Center>
                                        <Text allowFontScaling={false} style={style.ModalTitleSmallButton}>确定</Text>
                                    </Center>
                                </Button>
                            </Flex>
                        </Modal.Body>
                    </Modal.Content>
                </Modal>
                <Modal
                    isOpen={openStepModal}
                    onClose={() => setOpenStepModal(false)}
                    _backdrop={{bg: 'transparent'}}>
                    <Modal.Content
                        maxWidth="400px"
                        bg={'rgba(248, 250, 252, 1)'}
                        borderRadius={20}>
                        <Flex direction="row" mt={5} px={5}>
                            <Box flex={0.5}>
                                <Pressable onPress={() => setOpenStepModal(false)}>
                                    <MaterialCommunityIcons
                                        name={'close'}
                                        color={'#000'}
                                        size={24}
                                    />
                                </Pressable>
                            </Box>
                            <Center>
                                <Text style={style.ModalTitle}>电加热</Text>
                            </Center>
                            <Box flex={0.5} />
                        </Flex>
                        <Modal.Body>
                            <Center>
                                <VStack>
                                    <Text style={style.SelectTitle}>请选择电加热模式</Text>
                                    <Menu
                                        w="250"
                                        borderRadius={16}
                                        mt={2}
                                        mr={'8px'}
                                        placement="bottom right"
                                        bg={'rgb(243,243,245)'}
                                        trigger={triggerProps => getModeTypeIcon(triggerProps)}>
                                              <Menu.Item
                                            my={1}
                                            onPress={() => {
                                                setHeatingMode('智能温控'); // 保存选择
                                                
                                            }}>
                                            <HStack justifyContent="space-between" w="100%">
                                                {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                                <HStack space={2} alignItems="center">
                                                    <Text style={{color:'#000'}} allowFontScaling={false}>智能温控</Text>
                                                </HStack>
                                            </HStack>
                                        </Menu.Item>
                                        <Menu.Item
                                            my={1}
                                            onPress={() => {
                                                setHeatingMode('水温优先'); // 保存选择
                                               
                                            }}>
                                            <HStack justifyContent="space-between" w="100%">
                                                {/* 左侧内容：getHQLS 和 item 左右排列 */}
                                                <HStack space={2} alignItems="center">
                                                    <Text style={{color:'#000'}} allowFontScaling={false}>水温优先</Text>
                                                </HStack>
                                            </HStack>
                                        </Menu.Item>
                                      
                                    </Menu>
                                    <Text style={style.SelectTitleSmall}>{heatingMode === '智能温控' ? '电加热根据室外温度及水温需求自动启停': '电加热仅根据水温需求自动启停，优先保证水温稳定性，会增加耗电量'}</Text>
                                </VStack>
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
                                <Button
                                    style={{width: 120, height: 50}}
                                    bg={'rgba(227, 232, 239, 1)'}
                                    _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                                    rounded={'full'}
                                    onPress={() => {
                                        setHootState(false)
                                        setOpenStepModal(false);
                                    }}>
                                    <Center>
                                        <Text style={style.ModalCancelText}>取消</Text>
                                    </Center>
                                </Button>
                                <Spacer />
                                <Button
                                    bg={'rgba(229, 31, 28, 1)'}
                                    _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                                    style={{width: 120, height: 50}}
                                    rounded={'full'}
                                    onPress={() => {
                                        submitLockR()
                                    }}>
                                    <Center>
                                        <Text style={style.ModalSubmitText}>确定</Text>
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

const style = StyleSheet.create({
    absolute: {
        position: 'absolute',
        top: 0,
        left: 0,
        bottom: 0,
        right: 0,
    },
    linkStyle: {
        color: '#6B7583',
        fontSize: 14,
        lineHeight: 24,
        fontFamily: 'PingFang SC',
        textAlign: 'left',
    },
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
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
    },
    TopBarText: {
        fontSize: 18,
        color: '#000',
        fontWeight: 'bold',
    },
    travel: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#000',
    },
    BottomContainer: {
        backgroundColor: '#EDF0F3',
        height: '100%',
        width: '100%',
        borderRadius: 20,
    },
    switchStyle: {
        transform: [{scaleX: 0.8}, {scaleY: 0.8}],
        width: 60,
    },
    ModalSaveText: {
        fontSize: 12,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#fff',
    },
    ModalSubmitText:{
        fontSize: 16,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#fff',
    },
    ModalTitle:{
        fontSize: 16,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#000',
    },
    ModalTitleSmall:{
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#000',
        alignContent:'center',
        textAlign:'center'
    },
    ModalTitleSmallButton:{
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '600',
        fontFamily: 'PingFang SC',
        color: '#fff',
        alignContent:'center',
        textAlign:'center'
    },
    SelectTitle: {
        color: 'rgba(20, 25, 35, 1)',
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 10,
        marginTop:10,
    },
    SelectTitleSmall:{
        color: '#6B7583',
        fontSize: 14,
        fontWeight: '600',
        marginTop:10,
        lineHeight:20,
    },
    ModalCancelText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#000',
    },
});

export default MoreFunction;