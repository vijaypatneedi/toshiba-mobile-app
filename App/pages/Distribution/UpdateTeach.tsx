import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,
 
  Image,
  Pressable,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import Text from '../../utils/Text';
import {
  Box,
  Center,
  HStack,
  Input,
  ScrollView,
  VStack,
  FormControl,
  Icon,
  Spinner,
  Menu,
} from 'native-base';
import {useNavigation} from '@react-navigation/native';
import IconPng from '../../static/image/Icon.png';
import SearchIg from '../../static/svg/search-lg.svg';
import {appMaintainerEntry} from '../../services/test/appScenes';
import {useSelector} from 'react-redux';
import {DATA_UNIT, M_IDU_DATA_ID, M_ODU_DATA_ID} from '../../utils/util';
import Down from './Image/Down.svg';
import Current from './Image/Current.svg';
import Refresh from './Image/Refresh.svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
const UpdateTeach: React.FC = () => {
  const navigation = useNavigation();

  const {gatewayCode} = useSelector(state => state.Distribution);
  const [systemResult, setSystemResult] = useState({});
  const [iduResult, setIduResult] = useState([]);
  const [oduResult, setOduResult] = useState([]);
  const [result, setResult] = useState({});
  const [selectedTab, setSelectedTab] = useState(0); //0system 1idu 2odu
  const [searchWord, setSearchWord] = useState('');
  const [spinVisible, setSpinVisible] = useState(false);
  const [updateTime, setUpdateTime] = useState({
    gatewayUpdateTime: '',
    iduUpdateTime: '',
    oduUpdateTime: '',
  });

  const getTime = () => {
    switch (selectedTab) {
      case 0:
        return updateTime?.gatewayUpdateTime || '';
      case 1:
        return updateTime?.iduUpdateTime || '';
      case 2:
        return updateTime?.oduUpdateTime || '';
      default:
        return '';
    }
  };

  const refreshData = () => {
    setSpinVisible(true);
    appMaintainerEntry(gatewayCode)
      .then(res => {
        if (res.extensions.success === true) {
          const idu = JSON.parse(res?.data?.appMaintainerEntry?.idu) || [];
          const odu = JSON.parse(res?.data?.appMaintainerEntry?.odu) || [];
          const system = {
            O_num: res?.data?.appMaintainerEntry?.O_num,
            I_num: res?.data?.appMaintainerEntry?.I_num,
          };
          setOduResult(odu);
          setIduResult(idu);
          setSystemResult(system);
          setUpdateTime({
            gatewayUpdateTime: res?.data?.appMaintainerEntry?.gatewayUpdateTime,
            iduUpdateTime: res?.data?.appMaintainerEntry?.iduUpdateTime,
            oduUpdateTime: res?.data?.appMaintainerEntry?.oduUpdateTime,
          });
          setResult({});
          setSelectedTab(0);
          setSpinVisible(false);
        } else {
          setOduResult([]);
          setIduResult([]);
          setSystemResult({});
          setResult({});
          setSelectedTab(0);
          setSpinVisible(false);
        }
      })
      .catch(e => {
        setOduResult([]);
        setIduResult([]);
        setSystemResult({});
        setResult({});
        setSelectedTab(0);
        setSpinVisible(false);
      });
  };

  useEffect(() => {
    refreshData();
  }, []);

  const getMenu = (triggerProps, name, num) => (
    <Pressable {...triggerProps}>
      <HStack>
        <Center>
          <Text
            style={{
              ...styles.MenuText,
              color:
                selectedTab === num
                  ? 'rgba(0, 46, 255, 1)'
                  : 'rgba(107, 117, 131, 1)',
            }}>
            {name}
          </Text>
        </Center>
        <Center ml={2}>
          <Down
            color={
              selectedTab === num
                ? 'rgba(0, 46, 255, 1)'
                : 'rgba(107, 117, 131, 1)'
            }
          />
        </Center>
      </HStack>
    </Pressable>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.view}>
        <View style={styles.navBar}>
          <View style={styles.navBarSmall}>
            <HStack justifyContent="center">
              <View style={styles.navBarcontrols}>
                <View style={styles.view1}>
                  <Pressable
                    onPress={() => {
                      navigation.goBack();
                    }}>
                     <MaterialCommunityIcons
                        name={'chevron-left'}
                        color={'#000'}
                        size={24}
                      />
                  </Pressable>
                </View>
              </View>
              <Center flex={2}>
                <Text style={styles.titleTypo}>设备运行参数</Text>
              </Center>
              <Box flex={1} />
            </HStack>
          </View>
        </View>
        <View style={styles.toast}>
          <FormControl style={{marginTop: 8}}>
            <Input
              h={52}
              type="text"
              variant="rounded"
              rounded={16}
              backgroundColor="#fff"
              placeholder="搜索...."
              _focus={{
                borderColor: '#002EFF', // 输入时边框颜色
              }}
              _input={{
                fontSize: 16,
                fontFamily: 'PingFang SC',
                color: '#a1a09f',
                paddingLeft: 4,
              }}
              value={searchWord}
              onChangeText={text => {
              
                setSearchWord(text);
              }}
              InputLeftElement={
                <Icon as={<SearchIg />} size={6} ml="4" color="muted.400" />
              }
            />
            <FormControl.ErrorMessage>
              Something is wrong.
            </FormControl.ErrorMessage>
          </FormControl>
        </View>
        <View style={styles.toast2}>
          <Pressable
            onPress={() => {
              refreshData();
            }}>
            <HStack pl={5} mt={-5} mb={5}>
              <Text style={{color: 'rgba(0, 46, 255, 1)'}}>
                数据更新时间:{getTime()}
              </Text>
              <Center ml={1} mt={1}>
                <Refresh />
              </Center>
            </HStack>
          </Pressable>
          <HStack space={4} pl={5} mb={3}>
            <Menu
              w="144"
              borderRadius={16}
              mt={2}
              bg={'rgba(248, 250, 252, 1)'}
              trigger={triggerProps => getMenu(triggerProps, 'System', 0)}>
              <Menu.Item
                borderRadius={12}
                _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                onPress={() => {
                  setResult({});
                  setSelectedTab(0);
                }}>
                <HStack justifyContent={'space-between'} w={'100px'}>
                  <Text style={{color: 'rgba(37, 42, 50, 1)'}}>System</Text>
                  {selectedTab === 0 && (
                    <Center>
                      <Current />
                    </Center>
                  )}
                </HStack>
              </Menu.Item>
            </Menu>
            <Menu
              w="144"
              borderRadius={16}
              mt={2}
              bg={'rgba(248, 250, 252, 1)'}
              trigger={triggerProps => getMenu(triggerProps, 'ODU', 2)}>
              {oduResult.length > 0 ? (
                oduResult.map((item, index) => {
                  return (
                    <Menu.Item
                      key={item?.oduName}
                      borderRadius={12}
                      _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                      onPress={() => {
                        oduResult.forEach((odu, index) => {
                          if (odu?.oduName === item?.oduName) {
                        
                            setResult(odu);
                          }
                        });
                        setSelectedTab(2);
                      }}>
                      <HStack justifyContent={'space-between'} w={'100px'}>
                        <Text style={{color: 'rgba(37, 42, 50, 1)'}}>
                          {item?.oduName}
                        </Text>
                        {result?.oduName === item?.oduName && (
                          <Center>
                            <Current />
                          </Center>
                        )}
                      </HStack>
                    </Menu.Item>
                  );
                })
              ) : (
                <Menu.Item
                  borderRadius={12}
                  _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}>
                  暂无信息
                </Menu.Item>
              )}
            </Menu>
            <Menu
              w="144"
              borderRadius={16}
              mt={2}
              bg={'rgba(248, 250, 252, 1)'}
              trigger={triggerProps => getMenu(triggerProps, 'IDU', 1)}>
              {iduResult.length > 0 ? (
                iduResult.map((item, index) => {
                  return (
                    <Menu.Item
                      key={item?.iduName}
                      borderRadius={12}
                      _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                      onPress={() => {
                        iduResult.forEach((idu, index) => {
                          if (idu?.iduName === item?.iduName) {
                        
                            setResult(idu);
                          }
                        });
                        setSelectedTab(1);
                      }}>
                      <HStack justifyContent={'space-between'} w={'100px'}>
                        <Text style={{color: 'rgba(37, 42, 50, 1)'}}>
                          {item?.iduName}
                        </Text>
                        {result?.iduName === item?.iduName && (
                          <Center>
                            <Current />
                          </Center>
                        )}
                      </HStack>
                    </Menu.Item>
                  );
                })
              ) : (
                <Menu.Item
                  borderRadius={12}
                  _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}>
                  暂无信息
                </Menu.Item>
              )}
            </Menu>
          </HStack>
          <ScrollView
            w="100%"
            maxHeight={Dimensions.get('window').height * 0.8 - 20}>
            {spinVisible && <Spinner />}
            <VStack space={2} alignItems="center">
              {selectedTab === 0 && !spinVisible && (
                <>
                  <HStack
                    w="100%"
                    justifyContent="space-between"
                    paddingLeft="20px"
                    paddingRight="20px">
                    <Center h="6" rounded="12" flex={1}>
                      <HStack
                        w="100%"
                        alignItems="center"
                        justifyContent="space-between">
                        <Center flex={1}>
                          <Text style={styles.zoneLabel}>O_num</Text>
                        </Center>
                        <Center flex={1}>
                          <Text style={styles.zoneLabel}>
                            {systemResult?.O_num}
                          </Text>
                        </Center>
                      </HStack>
                      <HStack>
                        <View style={styles.lineView} />
                      </HStack>
                    </Center>
                  </HStack>
                  <HStack
                    w="100%"
                    justifyContent="space-between"
                    paddingLeft="20px"
                    paddingRight="20px">
                    <Center h="6" rounded="12" flex={1}>
                      <HStack
                        w="100%"
                        alignItems="center"
                        justifyContent="space-between">
                        <Center flex={1}>
                          <Text style={styles.zoneLabel}>I_num</Text>
                        </Center>
                        <Center flex={1}>
                          <Text style={styles.zoneLabel}>
                            {systemResult?.I_num}
                          </Text>
                        </Center>
                      </HStack>
                      <HStack>
                        <View style={styles.lineView} />
                      </HStack>
                    </Center>
                  </HStack>
                </>
              )}
              {selectedTab === 1 &&
                !spinVisible &&
                Object.keys(M_IDU_DATA_ID).map(item => {
                  if (searchWord !== '') {
                    if (
                      !item.toLowerCase().includes(searchWord?.toLowerCase()) &&
                      !M_IDU_DATA_ID[item]
                        ?.toLowerCase()
                        .includes(searchWord?.toLowerCase())
                    ) {
                      return null;
                    }
                  }
                  let str = result[item]?.toString() || '';
                  if (result[item] && typeof result[item] === 'object') {
                    str = '';
                    Object.keys(result[item]).forEach(key => {
                      str += key + ':' + result[item][key]?.toString() + ',';
                    });
                  }
                  return (
                    <HStack
                      key={item}
                      w="100%"
                      justifyContent="space-between"
                      paddingLeft="20px"
                      paddingRight="20px">
                      <Center minH={6} rounded="12" flex={1}>
                        <HStack
                          w="100%"
                          alignItems="center"
                          justifyContent="space-between">
                          <Center flex={3}>
                            <Text style={styles.zoneLabel}>
                              {M_IDU_DATA_ID[item]}
                            </Text>
                          </Center>
                          <Center flex={3}>
                            <Text style={styles.zoneLabel}>{str}</Text>
                          </Center>
                          <Center flex={1}>
                            <Text
                              style={{
                                ...styles.zoneLabel,
                                textAlign: 'right',
                                color: 'rgba(107, 117, 131, 1)',
                              }}>
                              {DATA_UNIT[M_IDU_DATA_ID[item]]}
                            </Text>
                          </Center>
                        </HStack>
                        <HStack>
                          <View style={styles.lineView} />
                        </HStack>
                      </Center>
                    </HStack>
                  );
                })}
              {selectedTab === 2 &&
                !spinVisible &&
                Object.keys(M_ODU_DATA_ID).map(item => {
                  if (searchWord !== '') {
                    if (
                      !item.toLowerCase().includes(searchWord?.toLowerCase()) &&
                      !M_ODU_DATA_ID[item]
                        ?.toLowerCase()
                        .includes(searchWord?.toLowerCase())
                    ) {
                      return null;
                    }
                  }
                  let str = result[item]?.toString() || '';
                  if (result[item] && typeof result[item] === 'object') {
                    str = '';
                    Object.keys(result[item]).forEach(key => {
                      str += key + ':' + result[item][key]?.toString() + ',';
                    });
                  }
                  return (
                    <HStack
                      key={item}
                      w="100%"
                      justifyContent="space-between"
                      paddingLeft="20px"
                      paddingRight="20px">
                      <Center minH={6} rounded="12" flex={1}>
                        <HStack
                          w="100%"
                          alignItems="center"
                          justifyContent="space-between">
                          <Center flex={3}>
                            <Text style={styles.zoneLabel}>
                              {M_ODU_DATA_ID[item]}
                            </Text>
                          </Center>
                          <Center flex={3}>
                            <Text style={styles.zoneLabel}>{str}</Text>
                          </Center>
                          <Center flex={1}>
                            <Text
                              style={{
                                ...styles.zoneLabel,
                                textAlign: 'right',
                                color: 'rgba(107, 117, 131, 1)',
                              }}>
                              {DATA_UNIT[M_ODU_DATA_ID[item]]}
                            </Text>
                          </Center>
                        </HStack>
                        <HStack>
                          <View style={styles.lineView} />
                        </HStack>
                      </Center>
                    </HStack>
                  );
                })}
            </VStack>
            <Box h={100} />
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  MenuText: {
    color: 'rgba(107, 117, 131, 1)',
    fontSize: 14,
    fontWeight: '600',
  },
  lineView: {
    borderStyle: 'solid',
    borderColor: '#e3e8ef',
    borderTopWidth: 1,
    flex: 1,
    width: '100%',
    height: 1,
    marginTop: 2,
  },
  labelFlexBox: {
    flexDirection: 'row',
    flex: 1,
  },
  textTypo: {
    textAlign: 'left',
    fontFamily: 'PingFang SC',
    fontWeight: '500',
    lineHeight: 20,
    fontSize: 14,
  },
  label: {
    color: '#252a32',
  },
  labelOptional: {
    alignItems: 'center',
  },
  text: {
    color: '#6b7583',
    marginLeft: 8,
    flex: 1,
    fontFamily: 'PingFang SC',
    fontWeight: '500',
    lineHeight: 20,
    fontSize: 14,
  },
  labelTextHorizontal: {
    width: '100%',
    paddingHorizontal: 0,
    paddingVertical: 2,
  },
  button9: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'left',
  },
  zoneLabel: {
    alignSelf: 'stretch',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#252a32',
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
    left: 20,
    right: 20,
    position: 'absolute',
  },
  toast2: {
    top: 140,
    maxHeight: 750,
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
    lineHeight: 20,
    fontSize: 14,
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
    width: '100%',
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
    backgroundColor: '#d0d5db',
    flex: 1,
    width: '100%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    flexDirection: 'row',
    marginTop: 10,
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
    borderRadius: 48,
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
});

export default UpdateTeach;
