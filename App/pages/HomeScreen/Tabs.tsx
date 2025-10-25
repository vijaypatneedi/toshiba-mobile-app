import { HStack, Box, Menu, ScrollView, Center, Spinner, FlatList, } from 'native-base';
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Platform,
  RefreshControl,
  ScrollView as RNScrollView,
  Dimensions,
  Pressable,
  Animated,
  StyleSheet,
  Text,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import NoRoom from './components/NoRoom';
import ControlPanel from './ControlPanel';
import FloorHeating from './components/FloorHeating';
import PagerView from 'react-native-pager-view';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DeviceDragView from './DeviceDragView';
import {
  TourGuideZone,
  TourGuideZoneByPosition,
  useTourGuideController,
} from 'rn-tourguide';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FreshAirFan from './components/FreshAirFan';
import FreshAirFanNew from './components/FreshAirFanNew';
import TianHeating from './components/TianHeating';
import { parseLinkageModels } from '../../utils/ModeConflict';
import ChillerItem from './chiller/ChillerItem';
import { modeType } from '../../utils/util';
import { AllInOne } from '../../utils/config';
import GLControl from './GLControl';
import AtwItem from './atw/ATWItem';

const { width } = Dimensions.get('window');
const childrenWidth = width / 2 - 30;
const childrenHeight = 150;

const getTabMenu = props => (
  <Pressable {...props}>
    <Box rounded={'2xl'} bg={'rgba(0, 0, 38, 0.08)'} p={1}>
      <Center>
        <MaterialCommunityIcons
          name={'filter-variant'}
          color={'rgba(107, 117, 131, 1)'}
          size={24}
        />
      </Center>
    </Box>
  </Pressable>
);

const Tabs = ({ toggleOpen, isOpen }) => {
  const { tabIndex, homeScreenList, homeScreenLoading, gatewayStateInfoListMore, pagerScrollEnabled } = useSelector(
    state => state.Control,
  );
  const { currentHouseId, } =
    useSelector(state => state.Mine);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const dispatch = useDispatch();
  const scrollViewRef = useRef(null);
  const tabsRef = useRef(null);

  const [sorting, setSorting] = useState(false);

  useEffect(() => {
    if (tabIndex !== selectedIndex) {
      setSelectedIndex(tabIndex);
      handleTabOpen(tabIndex);
      if (tabsRef.current) {
        tabsRef.current.setPageWithoutAnimation(tabIndex);
      }
    }
  }, [tabIndex]);
  // 用来保存 Box 的 ref
  const boxRefs = useRef([]);
  useEffect(() => {
    if (scrollViewRef.current && selectedIndex >= 1) {
      scrollViewRef.current.scrollToIndex({
        index: Math.max(selectedIndex - 1, 0), // 注意索引偏移
        animated: true,
      });
    } else if (scrollViewRef.current && selectedIndex === 0 && routes?.length > 1) {
      scrollViewRef.current.scrollToIndex({
        index: 0, // 注意索引偏移
        animated: true,
      });
    }
  }, [selectedIndex]);

  const renderScene = ({ route, index }) => {
    if (Math.abs(selectedIndex - routes.indexOf(route)) > 1) {
      return (
        <Center key={route.key} h={'full'}>
          <Spinner color="rgba(229, 31, 28, 1)" />
        </Center>
      );
    }
    if (route.key === 'all') {
      if (homeScreenList?.length > 0) {
        const extraInfoStr = JSON.parse(homeScreenList[0]?.extraInfoStr || '{}');
        if (extraInfoStr?.S_model?.toString() === '65544') {
          return (
            <RNScrollView
              key={route.key}
              scrollEnabled={!sorting}
              refreshControl={
                <RefreshControl
                  enabled={!sorting}
                  refreshing={homeScreenLoading}
                  onRefresh={() => {
                    dispatch({ type: 'Mine/refreshAppAll' });
                  }}
                />
              }>
              <Box paddingX={'2'} flex={1}>
                <AtwItem />
              </Box>
            </RNScrollView>
          );
        }
      }
      return (
        <RNScrollView
          key={route.key}
          scrollEnabled={!sorting}
          refreshControl={
            <RefreshControl
              enabled={!sorting}
              refreshing={homeScreenLoading}
              onRefresh={() => {
                dispatch({ type: 'Mine/refreshAppAll' });
              }}
            />
          }>
          <Box paddingX={'2'} flex={1}>
            <DeviceDragView setSorting={setSorting} />
          </Box>
        </RNScrollView>
      );
    } else if (/^di/.test(route.key)) {
      return (
        <RNScrollView
          key={route.key}
          scrollEnabled={!sorting}
          refreshControl={
            <RefreshControl
              enabled={!sorting}
              refreshing={homeScreenLoading}
              onRefresh={() => {
                dispatch({ type: 'Control/refreshRoomStatus' });

              }}
            />
          }
        >
          <Box paddingX={'2'} flex={1}>
            <FloorHeating routes={routes} setSorting={setSorting} index={index} roomDetail={route.roomDetail} />
          </Box>
        </RNScrollView>
      );
    }
    else if (/^guoluo/.test(route.key)) {

      return <GLControl isTab={routes.indexOf(route)} routes={routes} key={route.key} selectedIndex={selectedIndex} roomDetail={route?.roomDetail} miniVWV={false} settingModelV2List={route?.settingModelV2List} />;
    }
    else if (/^xin/.test(route.key)) {
      return (
        <RNScrollView
          key={route.key}
          scrollEnabled={!sorting}
          refreshControl={
            <RefreshControl
              enabled={!sorting}
              refreshing={homeScreenLoading}
              onRefresh={() => {
                dispatch({ type: 'Control/refreshRoomStatus' });

              }}
            />
          }>
          <Box paddingX={'2'} flex={1}>
            {
              AllInOne ? <FreshAirFanNew routes={routes} setSorting={setSorting} index={index} roomDetail={route.roomDetail} /> :
                <FreshAirFan routes={routes} setSorting={setSorting} index={index} roomDetail={route.roomDetail} />
            }


          </Box>
        </RNScrollView>
      );

    } else if (/^tian/.test(route.key)) {
      return (
        <RNScrollView
          key={route.key}
          scrollEnabled={!sorting}
          refreshControl={
            <RefreshControl
              enabled={!sorting}
              refreshing={homeScreenLoading}
              onRefresh={() => {
                dispatch({ type: 'Control/refreshRoomStatus' });
              }}
            />
          }>
          <Box paddingX={'2'} flex={1}>
            <TianHeating routes={routes} setSorting={setSorting} index={index} roomDetail={route.roomDetail} />
          </Box>
        </RNScrollView>
      )
    }
    else if (route.key === 'none') {
      return (
        <RNScrollView
          key={route.key}
          scrollEnabled={Platform.OS === 'ios'}
          refreshControl={
            <RefreshControl
              refreshing={homeScreenLoading}
              onRefresh={() => {
                dispatch({ type: 'Mine/refreshApp' });
              }}
            />
          }>
          <NoRoom />
        </RNScrollView>
      );
    } else {
      // return <Text>12312 3</Text>
      return <ControlPanel isTab={routes.indexOf(route)} routes={routes} key={route.key} selectedIndex={selectedIndex} roomDetail={route.roomDetail} miniVWV={JSON.parse(route.roomDetail?.modelInfoStr)?.settingModelV2 === undefined} settingModelV2List={route.settingModelV2List} />;
    }

  };
  const fetchSettingModel = async (item) => {
    let miniVWV = JSON.parse(item?.modelInfoStr)?.settingModelV2 === undefined
    if (!miniVWV && JSON.parse(item?.modelInfoStr)?.settingModelV2 && gatewayStateInfoListMore && item?.snCode && currentHouseId !== null) {
      const result = await parseLinkageModels(JSON.parse(item?.modelInfoStr)?.settingModelV2, item?.snCode, currentHouseId, item, gatewayStateInfoListMore);
      console.log('result', item?.roomId, result);
      return result;
    }
  };
  const getRoutes = useCallback(async () => {
    if (homeScreenLoading) {
      return [{ key: 'all', title: '全部' }];
    }
    if (homeScreenList?.length > 0) {
      const extraInfoStr = JSON.parse(homeScreenList[0]?.extraInfoStr || '{}');
      if (extraInfoStr?.S_model?.toString() === '65544') {
        return [{ key: 'all', title: '全部' }];
      }
    }
    const list = [];
    if (homeScreenList.length > 0) {
      list.push({ key: 'all', title: '全部' });
      // list.push({key: 'guoluo', title: '锅炉'});
      const settingPromises = homeScreenList.map(async item => {
        const settingModelV2List = JSON.parse(item?.modelInfoStr)?.settingModelV2 === undefined ? [] : await fetchSettingModel(item);
        return {
          key: item?.isTianfuDishui ? ('tian' + item.roomId) : item.isFloorHeat ? ('di' + item.roomId)
            :
            item?.deviceType === 'HRV' ?
              (JSON.parse(item?.extraInfoStr)?.hrv_type === 0 ? ('xin' + item.roomId) : item.roomId) : item.roomId,
          title: item?.roomName || item?.iduName,
          roomDetail: item,
          settingModelV2List
        };
      });
      const results = await Promise.all(settingPromises);
      list.push(...results);
    } else {
      list.push({ key: 'none', title: '暂无' });
    }
    return list;
  }, [homeScreenList, homeScreenLoading]);

  const [routes, setRoutes] = useState([{ key: 'all', title: '全部' }]);

  useEffect(() => {
    const loadRoutes = async () => {
      const newRoutes = await getRoutes();
      setRoutes(newRoutes);
    };
    loadRoutes();
  }, [getRoutes]);

  const handleTabOpen = index => {
    if (index === 0 && isOpen) {
      toggleOpen();
    }
    if (index !== 0 && !isOpen) {
      toggleOpen();
    }
  };

  const renderTabBar = useMemo(() => {
    let nameLength = 0;
    routes?.forEach(item => {
      nameLength = nameLength + item.title?.length || 0;
    });
    if (homeScreenList?.length > 0) {
      const extraInfoStr = JSON.parse(homeScreenList[0]?.extraInfoStr || '{}');
      if (
        extraInfoStr?.S_model?.toString() === '65544' ||
        extraInfoStr?.S_model?.toString() === '65664'
      ) {
        return (
          <Box
            // flex={1}
            mt={2}
            flexDirection="row"
            style={{ gap: 20 }}
            px="4"
            pb="2">
            {[{ key: 'all', title: '全部' }].map((route, i) => {
              const color =
                selectedIndex === i ? '#000' : 'rgba(107, 117, 131, 1)';
              const borderColor =
                selectedIndex === i ? 'rgba(229, 31, 28, 1)' : 'transparent';
              const borderBottomWidth = 3;
              const fontSize = 16;
              const fontWeight = 'bold';
              return (
                <Box
                  pt="2"
                  key={route.key + 'tab'}
                  borderBottomWidth={borderBottomWidth}
                  borderColor={borderColor}
                  alignItems="center"
                  justifyContent="center">
                  <Pressable
                    onPress={() => {
                      handleTabOpen(i);
                      setSelectedIndex(i);
                      if (tabsRef.current) {
                        tabsRef.current.setPageWithoutAnimation(i);
                      }
                      dispatch({
                        type: 'Control/updateState',
                        payload: { tabIndex: i },
                      });
                    }}>
                    <Animated.Text
                      allowFontScaling={false}
                      style={{
                        fontSize,
                        fontWeight,
                        color,
                      }}>
                      {route.title?.slice(0, 5)}
                    </Animated.Text>
                  </Pressable>
                </Box>
              );
            })}
          </Box>
        )
      }
    }
    return (
      <HStack justifyContent={'space-between'}>
        <Box
          // flex={1}
          mt={2}
          flexDirection="row"
          style={{ gap: 20 }}
          px="4"
          pb="2">
          {[{ key: 'all', title: '全部' }].map((route, i) => {
            const color =
              selectedIndex === i ? '#000' : 'rgba(107, 117, 131, 1)';
            const borderColor =
              selectedIndex === i ? 'rgba(229, 31, 28, 1)' : 'transparent';
            const borderBottomWidth = 3;
            const fontSize = 16;
            const fontWeight = 'bold';
            return (
              <Box
                pt="2"
                key={route.key + 'tab'}
                borderBottomWidth={borderBottomWidth}
                borderColor={borderColor}
                alignItems="center"
                justifyContent="center">
                <Pressable
                  onPress={() => {
                    handleTabOpen(i);
                    setSelectedIndex(i);
                    if (tabsRef.current) {
                      tabsRef.current.setPageWithoutAnimation(i);
                    }
                    dispatch({
                      type: 'Control/updateState',
                      payload: { tabIndex: i },
                    });
                  }}>
                  <Animated.Text
                    allowFontScaling={false}
                    style={{
                      fontSize,
                      fontWeight,
                      color,
                    }}>
                    {route.title?.slice(0, 5)}
                  </Animated.Text>
                </Pressable>
              </Box>
            );
          })}
        </Box>
        <FlatList
          ml={-2}
          ref={scrollViewRef}
          horizontal
          data={routes.filter((_, i) => i > 0)} // 过滤掉第一个路由（如果需要）
          keyExtractor={(route) => route.key} // 确保每个路由有唯一的 key
          showsHorizontalScrollIndicator={false}
          scrollEnabled={nameLength >= 20 || routes?.length > 4}
          contentContainerStyle={{
            paddingLeft: 16, // 替换 px="4"
            paddingRight: 16, // 替换 px="4"
            paddingBottom: 8, // 替换 pb="2"
            marginTop: 8, // 替换 mt="2"
            gap: 20, // 替换 style={{gap: 20}}
          }}
          renderItem={({ item: route, index: i }) => {
            const color =
              selectedIndex === i + 1 ? '#000' : 'rgba(107, 117, 131, 1)'; // 注意索引偏移
            const borderColor =
              selectedIndex === i + 1 ? 'rgba(229, 31, 28, 1)' : 'transparent'; // 注意索引偏移
            const borderBottomWidth = 3;
            const fontSize = 16;
            const fontWeight = 'bold';

            return (
              <Box
                pt="2"
                key={route.key + 'tab'}
                ref={(el) => (boxRefs.current[i + 1] = el)} // 注意索引偏移
                borderBottomWidth={borderBottomWidth}
                borderColor={borderColor}
                alignItems="center"
                justifyContent="center"
              >
                <Pressable
                  onPress={() => {
                    handleTabOpen(i + 1); // 注意索引偏移
                    setSelectedIndex(i + 1); // 注意索引偏移
                    if (tabsRef.current) {
                      tabsRef.current.setPageWithoutAnimation(i + 1); // 注意索引偏移
                    }
                    dispatch({
                      type: 'Control/updateState',
                      payload: { tabIndex: i + 1 }, // 注意索引偏移
                    });
                  }}
                >
                  <Animated.Text
                    allowFontScaling={false}
                    style={{
                      fontSize,
                      fontWeight,
                      color,
                    }}
                  >
                    {route.title?.slice(0, 5)}
                  </Animated.Text>
                </Pressable>
              </Box>
            );
          }}
        />

        <Box
          mt={2}
          flexDirection="row"
          justifyContent={'space-between'}
          pr="4"
          py="2">
          <Menu
            key={'tabbarMenu'}
            w="auto"  // 自适应宽度
            maxW="400"  // 设置最大宽度限度
            minW="100"
            borderRadius={16}
            mt={2}
            bg={'rgba(248, 250, 252, 1)'}

            trigger={triggerProps => getTabMenu(triggerProps)}>
            <Menu.Item
              key="allRooms"
              borderRadius={12}
              _pressed={{ bg: 'rgba(17, 112, 211, 0.08)' }}
              onPress={() => {
                setSelectedIndex(0);
                handleTabOpen(0);
                if (tabsRef.current) {
                  tabsRef.current.setPageWithoutAnimation(0);
                }
                dispatch({
                  type: 'Control/updateState',
                  payload: { tabIndex: 0 },
                });
              }} // 不做任何操作，防止下拉
              style={{

                width: '100%', // 确保宽度填充
                backgroundColor: 'rgba(248, 250, 252, 1)', // 确保背景色一致
              }}
            >
              全部
            </Menu.Item>
            {homeScreenList.length > 0 ? (
              homeScreenList.map((item, index) => (
                <Menu.Item
                  key={'tabbaritem' + item?.roomId}
                  borderRadius={12}
                  _pressed={{ bg: 'rgba(17, 112, 211, 0.08)' }}
                  onPress={() => {
                    setSelectedIndex(index + 1);
                    handleTabOpen(index + 1);
                    if (tabsRef.current) {
                      tabsRef.current.setPageWithoutAnimation(index + 1);
                    }
                    dispatch({
                      type: 'Control/updateState',
                      payload: { tabIndex: index + 1 },
                    });
                  }}>
                  {item?.roomName || item?.iduName}
                </Menu.Item>
              ))
            ) : (
              <Menu.Item
                borderRadius={12}
                _pressed={{ bg: 'rgba(17, 112, 211, 0.08)' }}>
                暂无房间信息
              </Menu.Item>
            )}
          </Menu>
        </Box>
      </HStack>
    );
  }, [selectedIndex, routes, tabsRef]);
  const safearea = useSafeAreaInsets();
  return (
    <>
      <TourGuideZoneByPosition
        zone={1}
        isTourGuide
        width={Dimensions.get('window').width - 80}
        height={40}
        left={20}
        top={55 - safearea.top}
      />
      <TourGuideZoneByPosition
        zone={2}
        isTourGuide
        width={Dimensions.get('window').width - 80}
        height={40}
        left={20}
        top={55 - safearea.top}
      />
      <TourGuideZoneByPosition
        zone={4}
        isTourGuide
        width={Dimensions.get('window').width}
        height={120}
        top={Dimensions.get('window').height - safearea.top - 150}
        tooltipBottomOffset={200}
      />
      <TourGuideZoneByPosition
        zone={5}
        isTourGuide
        width={Dimensions.get('window').width}
        height={550}
        top={Dimensions.get('window').height - safearea.top - 600}
        tooltipBottomOffset={20}
      />
      {renderTabBar}
      <TourGuideZoneByPosition
        zone={3}
        isTourGuide
        width={childrenWidth}
        height={childrenHeight}
        left={20}
        top={115 - safearea.top}
      />
      <PagerView
        scrollEnabled={pagerScrollEnabled && !sorting}   // ✅ 只在第一页才允许滑动
        key={homeScreenList + 'tabs'}
        ref={tabsRef}
        style={styles.container}
        initialPage={0}
        useNext={false}
        offscreenPageLimit={Platform.OS === 'android' ? 1 : 0}  // 默认值为1
        onPageSelected={e => {
          const index = e.nativeEvent.position;
          setSelectedIndex(index);
          handleTabOpen(index);
          dispatch({
            type: 'Control/updateState',
            payload: { tabIndex: index },
          });
          console.log("key:", e.nativeEvent.position);
        }}>
        {routes.map((route, index) => {


          return renderScene({ route, index });
        })}
      </PagerView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default Tabs;
