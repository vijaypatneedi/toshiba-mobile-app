import {
  Box,
  Center,
  Pressable,
  ScrollView,
  Flex,
  Heading,
  HStack,
  Spinner,
  VStack,
  Popover,
} from 'native-base';
import React, {useEffect, useState} from 'react';
import {StyleSheet,Text, View, SafeAreaView} from 'react-native';
// import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import HomeTimerIcon from '../../static/svg/HomeTimerIcon.svg';
import SchedulesLeading from '../../static/svg/SchedulesLeading.svg';
import {
  deleteRoomTimer,
  getRoomTimer,
  switchRoomTimer,
} from '../../services/Mine/Timer';
import {useDispatch, useSelector} from 'react-redux';
import {SwipeAction, Switch} from '@ant-design/react-native';
import ErrorModal from '../Login/ErrorModal';
import {getRoomModel} from '../../services/Home/Home';
import Info from './Image/Info.svg';
import {ModeIcon} from '../HomeScreen/Timer/TimerAdd';
import {convertTemperature, weekDay, modeType} from '../../utils/util';
import ChongTuModal from '../Scenes/ChongTuModal';
import AsyncStorage from '@react-native-async-storage/async-storage';

function subName(name, num) {
  if (name?.length > num) {
    return name.substring(0, num) + '...';
  }
  return name;
}

function getMode(item, modelInfoStr,temp,homeScreenList) {
  if (!modelInfoStr?.settingModel) {
    let mode = 'Auto';
    homeScreenList?.forEach(a => {
      if (a?.roomName === temp?.name) {
         Object.keys(a?.conflictMode).forEach(key => {
          if (item?.toString() === a?.conflictMode[key]?.toString()) {
            mode = modeType[key].mode;
          }
        });
      }
    });
 
  return mode;
  }else{
let mode = 'Auto';
  Object.keys(modelInfoStr?.settingModel).forEach(key => {
    if (item?.toString() === modelInfoStr?.settingModel[key]?.toString()) {
      mode = modeType[key].mode;
    }
  });
  return mode;
  }
  
}

const TimerAll: React.FC = props => {
  const refreshId = props?.route?.params?.refreshId;
  const navigation = useNavigation();
  const tabBarHeight = useBottomTabBarHeight();
  const [timerList, setTimerList] = useState([]);
  const [spinVisible, setSpinVisible] = useState(false);

  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [pageNum, setpageNum] = useState(0);
  const [total, setTotal] = useState(-1);

  const dispatch = useDispatch();

  const {userPreferences, currentHouseId, houseUserList, userInfo} =
    useSelector(state => state.Mine);
  const { homeScreenList } = useSelector(
    state => state.Control,
  );
  const [isAdmin, setIsAdmin] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);

  const [ErrorMessagenew, setErrorMessagenew] = useState('');

  const [abc, setAbc] = useState();
  const [runningDe, setRunningDe] = useState();

  useEffect(() => {
    setIsAdmin(false);
    houseUserList.forEach(item => {
      if (item.userId === userInfo.userId && item.isAdmin) {
        setIsAdmin(true);
      }
    });
  }, [houseUserList, userInfo]);

  useEffect(() => {
    if (refreshId !== null && refreshId !== undefined) {
      getRoomTimer(currentHouseId, refreshId, null)
        .then(res => {
          const list = [...timerList];
          list.forEach((room, i) => {
            if (room.id === refreshId) {
              room.idList = res?.data?.appRoomTimerList?.data;
            }
          });
          setTimerList(list);
        })
        .catch(e => {
          console.log(e);
        });
    }
  }, [props?.route]);

  const [bottomPadding, setBottomPadding] = useState(tabBarHeight);
  useEffect(() => {
    setBottomPadding(tabBarHeight);
  }, [tabBarHeight]);

  useEffect(() => {
    loadMore();
  }, []);

  const changeOpen = (item: any) => {
    setTimerList(
      timerList.map(a => {
        if (a.id === item.id) {
          a.open = !a.open;
        }
        return a;
      }),
    );
  };

  const tempUnit = userPreferences?.temperatureUnit === 'f' ? 'F' : 'C';
  const [isBottom, setIsBottom] = useState(false);

  const handleScroll = event => {
    const {layoutMeasurement, contentOffset, contentSize} = event.nativeEvent;
    const isScrolledToBottom =
      layoutMeasurement.height + contentOffset.y >= contentSize.height - 200;
    setIsBottom(isScrolledToBottom);
  };

  useEffect(() => {
    if (isBottom) {
      let sum = 0;
      timerList.forEach(item => {
        sum += item?.idList.length;
      });
      if (sum < total) {
        loadMore();
      }
    }
  }, [isBottom]);

  const loadMore = () => {
    setSpinVisible(true);
    getRoomTimer(currentHouseId, null, pageNum + 1)
      .then(res => {
        const list = [...timerList];
        const roomRequests = [];
        res?.data?.appRoomTimerList?.data?.forEach(item => {
          let flag = false;
          let index = 0;
          list.forEach((room, i) => {
            if (room.id === item.roomId) {
              flag = true;
              index = i;
            }
          });
          if (!flag) {
            list.push({
              id: item?.roomId,
              name: item?.roomInfo?.roomName,
              open: true,
              idList: [item],
            });
          } else {
            list[index].idList.push(item);
          }
        });
        list.forEach(item => {
          roomRequests.push(getRoomModel(currentHouseId, item?.id));
        });
        Promise.all(roomRequests)
          .then(roomRes => {
            roomRes.forEach((res, i) => {
              list.forEach((room, j) => {
                if (room.id === res?.data?.appRoomIduList_v2[0]?.roomId) {
                  room.modelInfoStr = JSON.parse(
                    res?.data?.appRoomIduList_v2[0]?.modelInfoStr,
                  );
                }
              });
            });
            setTimerList(list);
            setpageNum(pageNum + 1);
            setTotal(res?.data?.appRoomTimerList?.total);
            setSpinVisible(false);
          })
          .catch(e => {
            console.log(e);
            setSpinVisible(false);
          });
      })
      .catch(e => {
        console.log(e);
        setSpinVisible(false);
      });
  };

  const handleSwitchItem = (a, running) => {
    return switchRoomTimer(a?.timerId, !running)
      .then(res => {
        if (res?.extensions?.success) {
          getRoomTimer(currentHouseId, a?.roomId, null)
            .then(res => {
              const list = [...timerList];
              list.forEach((room, i) => {
                if (room.id === a?.roomId) {
                  room.idList = res?.data?.appRoomTimerList?.data;
                }
              });
              setTimerList(list);
              dispatch({
                type: 'Control/initRoomTimer',
                payload: {
                  houseId: currentHouseId,
                  roomId: a?.roomId,
                },
              });
            })
            .catch(e => {
              console.log(e);
            });
        } else {
          if (res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED') {
            setModalVisible(true);
            setAbc(a);
            setRunningDe(running);
            setErrorMessagenew(res?.extensions?.errors[0].message);
          } else {
            setErrorVisible(true);
            setErrorMessage(res?.extensions?.errors[0]?.message);
          }
        }
      })
      .catch(e => {
        console.log(e);
      });
  };

  const handleDeleteTimer = a => {
    deleteRoomTimer(a?.timerId).then(res => {
      if (res?.extensions?.success) {
        getRoomTimer(currentHouseId, a?.roomId, null)
          .then(res => {
            const list = [...timerList];
            list.forEach((room, i) => {
              if (room.id === a?.roomId) {
                room.idList = res?.data?.appRoomTimerList?.data;
              }
            });
            setTimerList(list);
          })
          .catch(e => {
            console.log(e);
          });
          dispatch({
            type: 'Control/initRoomTimer',
            payload: {
              houseId: currentHouseId,
              roomId: a?.roomId,
            },
          });
      } else {
        setErrorVisible(true);
        setErrorMessage(res?.extensions?.errors[0]?.message);
      }
    });
  };

 const handleEditTimer = async (a,result) => {
    if (!isAdmin) {
      setErrorVisible(true);
      setErrorMessage('非管理员不能修改');
      return;
    }

    // 先处理本地数据
    let settingModelV2ListMore;
    let miniVWV;
 
    const roomItem = result?.find(item => item?.roomId === a?.roomId);

    if (roomItem) {
      settingModelV2ListMore = JSON.parse(roomItem?.modelInfoStr)?.settingModelV2 === undefined? JSON.parse(roomItem?.modelInfoStr)?.settingModel : roomItem?.conflictMode;
      miniVWV =
        JSON.parse(roomItem?.modelInfoStr)?.settingModelV2 === undefined;
    }

    try {
      // 再调接口
      const res = await getRoomModel(currentHouseId, a?.roomId);
      const roomData = res?.data?.appRoomIduList_v2?.[0];

      navigation.navigate('TimerAdd', {
        roomInfo: {
          roomId: roomData?.roomId,
          roomName: roomData?.roomName,
        },
        modelInfoStr: JSON.parse(roomData?.modelInfoStr),
        roomDetail: roomData,
        AddOrEdit: 'edit',
        editingTimer: a,
        back: 'all',
        settingModelV2ListMore,
        miniVWV,
      });
    } catch (e) {
      console.log(e);
    }
  };


  const getColor = running => {
    return running ? 'rgba(229, 31, 28, 1)' : 'rgba(208, 213, 219, 1)';
  };

  const [MineTestingSum, setMineTestingSum] = useState({
    AllTimerSwitch: 0,
   
  });

  const loadClicks = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('MineTestingSum');
      if (storedTabSum) {
        setMineTestingSum(JSON.parse(storedTabSum)); // 解析并更新状态
      }
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
    }
  };

  // 从 AsyncStorage 读取点击次数
  useEffect(() => {
  

    loadClicks();
  }, []);

  // 更新点击次数并存储到 AsyncStorage
  const handleTabPress = async (tabKey) => {


    
    try {
      const result = await AsyncStorage.getItem('MineTestingSum');
      const storedTabSum = JSON.parse(result);
      const updatedTabSum = {
        ...storedTabSum,
        [tabKey]: isNaN(storedTabSum[tabKey]) ? 0 + 1 : storedTabSum[tabKey] + 1,
      };
    
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(updatedTabSum)); // 保存到 AsyncStorage
    } catch (error) {
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
      console.error('Failed to save tab clicks to AsyncStorage', error);
    }
  };
  const getPopItem = props => (
    <Pressable
            {...props}
           >
            <Info />
          </Pressable>
  );
  return (
    <SafeAreaView style={style.container}>
      <View style={{...style.Container, paddingBottom: bottomPadding}}>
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
          <Center style={style.TopBarItem}>
            <Text allowFontScaling={false} style={style.TopBarText}>全部定时器</Text>
          </Center>
          <Center ml={2}   style={style.TopBarItem}  alignItems={'flex-end'}>
            <Popover
              placement="bottom"
              trigger={triggerProps => getPopItem(triggerProps)}>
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
                  如需添加定时器，请前往房间内添加
                </Popover.Body>
              </Popover.Content>
            </Popover>
          </Center>
          
        </View>

        <Box flex="1" w={'90%'} ml={4} mr={4}>
          <ScrollView
            w={'100%'}
            showsVerticalScrollIndicator={false}
            onScroll={handleScroll}
            scrollEventThrottle={16}>
            {timerList?.map(item => {
             
              //房间名称
              const rName = subName(item.name, 8);
              return (
                <View
                  key={'timerRoom' + item.id}
                  style={{
                    ...style.CollapseView,
                  }}>
                  <Box
                    backgroundColor={'#fbfbfb'}
                    borderRadius={20}
                    py={3}
                    mt={4}>
                    <Pressable onPress={() => changeOpen(item)}>
                      <Flex
                        px={4}
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center">
                        <Flex direction="row" alignItems="center">
                          <HomeTimerIcon />
                          <Heading
                            style={{fontSize: 18, marginLeft: 8}}
                            textAlign="left">
                            {rName}
                          </Heading>
                        </Flex>
                        <MaterialCommunityIcons
                          name={item.open ? 'chevron-up' : 'chevron-down'}
                          color={'#000'}
                          size={24}
                        />
                      </Flex>
                    </Pressable>
                    {item.open && (
                      <>
                        {item?.idList?.map(a => {
                          const day = a?.weekDay?.split(',');
                          const running = a?.status === '1';
                          let temp = null;
                          if (a?.configInfo?.telemetry?.temperature) {
                            temp = a.configInfo.telemetry.temperature;
                            if (userPreferences?.temperatureUnit === 'f') {
                              temp = convertTemperature(
                                temp,
                                'f',
                                userPreferences?.temperatureUnitScale,
                              );
                            }
                          }

                          //定时器时间
                          let timeStr = `${a?.startTime}-${a?.endTime}`;
                          if (a?.timeType === '1') {
                            timeStr = `${a?.startTime}`;
                          } else if (a?.timeType === '2') {
                            timeStr = `${a?.endTime}`;
                          }
                          //模式
                          const mode =
                            a?.configInfo?.telemetry?.mode !== null &&
                            a?.configInfo?.telemetry?.mode !== undefined
                              ? getMode(
                                  a.configInfo.telemetry.mode,
                                  item?.modelInfoStr,
                                  item,
                                  homeScreenList,
                                )
                              : null;
                          //定时器名称
                          const name = subName(a?.timerName, 10);
                          return (
                            <Center m={1} borderRadius={12} key={a?.timerId}>
                              <SwipeAction
                                right={[
                                  {
                                    text: '删除',
                                    onPress: () => {
                                      handleDeleteTimer(a);
                                    },
                                    backgroundColor: 'red',
                                    color: 'white',
                                    style: {
                                      fontSize: 14, // 修改字体大小
                                      fontWeight: 'bold', // 修改字体粗细
                                    },
                                  },
                                ]}
                                containerStyle={{
                                  justifyContent: 'center',
                                  alignItems: 'center',
                                  borderRadius: 12, // 添加边框圆角
                                  borderColor: 'rgba(255, 106, 105, 1)',
                                  borderStyle: 'solid',
                                  borderWidth: running ? 1 : 0,
                                }}>
                                <Pressable
                                  h={'84px'}
                                  w={'96%'}
                                  onPress={() => {
                                    handleEditTimer(a,homeScreenList);
                                  }}>
                                  <HStack
                                    h={'84px'}
                                    w={'96%'}
                                    shadow={1}
                                    bg={'#fff'}
                                    alignItems={'center'}
                                    px={'12px'}>
                                    <HStack h={'84px'} w={'90%'}>
                                      <Box mt={'12px'}>
                                        <SchedulesLeading
                                          width={22}
                                          height={22}
                                          color={getColor(running)}
                                        />
                                      </Box>

                                      <VStack pt={'6px'} ml={2}>
                                        <Text allowFontScaling={false} style={style.TimerListTime}>
                                          {timeStr}
                                        </Text>
                                        <HStack mb={1}>
                                          <Text allowFontScaling={false} style={style.TimerListName}>
                                            {name}
                                          </Text>
                                          {temp !== null &&  mode !== 'RH' ? (
                                            <>
                                              <Text
                                              allowFontScaling={false}
                                                style={style.TimerListDivider}>
                                                |
                                              </Text>
                                              <Text allowFontScaling={false} style={style.TimerListTemp}>
                                                {`${temp}°${tempUnit}`}
                                                <Text
                                                allowFontScaling={false}
                                                  style={{
                                                    color: 'transparent',
                                                  }}>
                                                  中
                                                </Text>
                                              </Text>
                                            </>
                                          ):(
                                            <>
                                            <Text
                                            allowFontScaling={false}
                                              style={style.TimerListDivider}>
                                              |
                                            </Text>
                                            <Text allowFontScaling={false} style={style.TimerListTemp}>
                                            {`L${a?.configInfo?.telemetry?.RH}`}
                                              <Text
                                              allowFontScaling={false}
                                                style={{
                                                  color: 'transparent',
                                                }}>
                                                中
                                              </Text>
                                            </Text>
                                          </>
                                          )}
                                          {mode !== null && (
                                            <>
                                              <Text
                                              allowFontScaling={false}
                                                style={{
                                                  ...style.TimerListDivider,
                                                  marginLeft: -7,
                                                }}>
                                                |
                                              </Text>
                                              <Center>{ModeIcon[mode]}</Center>
                                            </>
                                          )}
                                        </HStack>
                                        <HStack space={1}>
                                          {day?.map(d => (
                                            <Text
                                            allowFontScaling={false}
                                              style={style.TimerListName}
                                              key={a?.timerId + d}>
                                              {weekDay[d - 1]}
                                            </Text>
                                          ))}
                                        </HStack>
                                      </VStack>
                                    </HStack>
                                    <Center pr={2}>
                                      <Switch
                                        style={{
                                          width: 48,
                                          height: 24,
                                        }}
                                        color={'rgba(229, 31, 28, 1)'}
                                        checked={running}
                                        onChange={() => {
                                          handleTabPress('AllTimerSwitch')
                                          const updatedTimerList = timerList.map(a => 
                                            a.timerId === item?.timerId 
                                              ? { ...a, status: running == '1' ? '0' : '1' } // 同步修改 status
                                              : a
                                          );
                                          setTimerList(updatedTimerList); // 触发 UI 即时更新
                                          return handleSwitchItem(a, running);
                                        }}
                                      />
                                    </Center>
                                  </HStack>
                                </Pressable>
                              </SwipeAction>
                            </Center>
                          );
                        })}
                      </>
                    )}
                  </Box>
                </View>
              );
            })}
            {spinVisible ? (
              <Center h={50}>
                <Spinner color={'rgba(229, 31, 28, 1)'} />
              </Center>
            ) : (
              <Center h={50}>
                <Text allowFontScaling={false}>没有更多了</Text>
              </Center>
            )}
          </ScrollView>
        </Box>
      </View>
      <ErrorModal
        isOpen={errorVisible}
        onCancel={() => setErrorVisible(false)}
        errorMessage={errorMessage}
      />
      <ChongTuModal
        isOpen={isModalVisible}
        message={ErrorMessagenew}
        onCancel={() => {
          if (isAdmin) {
            let settingModelV2ListMore;
            let miniVWV;
            homeScreenList?.forEach(item => {
              if (item?.roomId === abc?.roomId) {
                // settingModelV2ListMore = item?.conflictMode;
                
                settingModelV2ListMore = JSON.parse(item?.modelInfoStr)?.settingModelV2 === undefined? JSON.parse(item?.modelInfoStr)?.settingModel : item?.conflictMode;
                miniVWV = JSON.parse(item?.modelInfoStr)?.settingModelV2 === undefined;
              }
            });
            getRoomModel(currentHouseId, abc?.roomId)
              .then(res => {
                navigation.navigate('TimerAdd', {
                  roomInfo: {
                    roomId: res?.data?.appRoomIduList_v2[0]?.roomId,
                    roomName: res?.data?.appRoomIduList_v2[0]?.roomName,
                  },
                  modelInfoStr: JSON.parse(
                    res?.data?.appRoomIduList_v2[0]?.modelInfoStr,
                  ),
                  roomDetail:res?.data?.appRoomIduList_v2[0],
                  AddOrEdit: 'edit',
                  editingTimer: abc,
                  back: 'all',
                  settingModelV2ListMore,
                  miniVWV
                });
              })
              .catch(e => {
                console.log(e);
              });
          } else {
            setErrorVisible(true);
            setErrorMessage('非管理员不能修改');
          }
          setModalVisible(false);
        }}
        onOk={() => {
          switchRoomTimer(abc?.timerId, !runningDe, true)
            .then(res => {
              if (res?.extensions?.success) {
                getRoomTimer(currentHouseId, abc?.roomId, null)
                  .then(res => {
                    const list = [...timerList];
                    list.forEach((room, i) => {
                      if (room.id === abc?.roomId) {
                        room.idList = res?.data?.appRoomTimerList?.data;
                      }
                    });
                    setTimerList(list);
                    dispatch({
                      type: 'Control/initRoomTimer',
                      payload: {
                        houseId: currentHouseId,
                        roomId: abc?.roomId,
                      },
                    });
                  })
                  .catch(e => {
                    console.log(e);
                  });
              } else {
                if (
                  res?.extensions?.errors[0]?.code === 'OPERATION_NOT_ALLOWED'
                ) {
                  setModalVisible(true);
                  setErrorMessagenew(res?.extensions?.errors[0].message);
                } else {
                  setErrorVisible(true);
                  setErrorMessage(res?.extensions?.errors[0]?.message);
                }
              }
            })
            .catch(e => {
              console.log(e);
            });
          setModalVisible(false);
        }}
      />
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
  CollapseView: {overflow: 'hidden', borderRadius: 20, height: 'auto'},
  openIcons: {
    flex: 1,
    width: '100%',
    height: 24,
  },
  nameStyle: {
    fontSize: 14,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
  },
  nameBlackStyle: {
    color: '#141923',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: -30,
  },
  versionText: {
    marginTop: 15,
    fontSize: 15,
    fontWeight: 'bold',
    color: 'black',
  },
  appText: {
    marginTop: 10,
    fontWeight: '400',
    color: 'black',
  },
  dateText: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: '400',
    color: 'black',
  },
  versionView: {
    marginTop: '5%',
    marginLeft: 15,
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
    justifyContent: 'center',
  },
  TopBarText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
  BottomContainer: {
    backgroundColor: '#EDF0F3',
    height: '100%',
    width: '100%',
    borderRadius: 20,
  },
  topImage: {
    paddingTop: '5%',
  },
  logoIcon: {
    flex: 1,
    width: '100%',
    height: 52,
  },
  TimerTime: {
    fontSize: 14,
    color: '#141923',
    fontWeight: 'bold',
  },
  TimerName: {
    fontSize: 12,
    color: 'rgba(107, 117, 131, 1)',
  },
  TimerStatus: {
    fontSize: 12,
    color: 'rgba(151, 163, 180, 1)',
  },
  TimerListName: {
    color: 'rgba(107, 117, 131, 1)',
    fontSize: 12,
  },
  TimerListTemp: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 12,
    fontWeight: '600',
  },
  TimerListDivider: {
    color: 'rgba(227, 232, 239, 1)',
    fontSize: 14,
    marginLeft: 4,
    marginRight: 4,
  },
  TimerListTime: {
    color: '#141923',
    fontSize: 22,
    fontWeight: 'bold',
  },
});

export default TimerAll;
