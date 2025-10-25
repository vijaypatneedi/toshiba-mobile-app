import { Box, Center, HStack, Menu, Pressable, ScrollView } from 'native-base';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, SafeAreaView, Dimensions } from 'react-native';
import Text from '../../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';

import {
  appGatewayFetch,
  gatewayStateInfoGet,
  oduStateQuery,
  appOduPlus,
} from '../../../services/Home/Home';

const SYSTEM_PARAM = [
  { label: '环境温度', code: 'T4' },
  { label: '总出水温度', code: 'S_Tout' },
  { label: '总回水温度', code: 'S_Tin' },
];

const ODU_PARAM = [
  { label: 'A系统驱动版本号', code: 'OdA_ver' },
  { label: 'B系统驱动版本号', code: 'OdB_ver' },
  { label: '单元出水温度', code: 'OTwout' },
  { label: '单元回水温度', code: 'OTwin' },
  { label: '单元进出水温差模块能力', code: 'TdeffUnit' },
  { label: '软件版本号', code: 'O_ver' },
  { label: 'A系统高压压力', code: 'dpA' },
  { label: 'A系统低压压力', code: 'spA' },
  { label: 'A系统一次侧电流值', code: 'cur1_A' },
  { label: 'A系统一次侧电压值', code: 'vol1_A' },
  { label: 'A系统除霜状态', code: 'Def_A' },
  { label: 'B系统高压压力', code: 'dpB' },
  { label: 'B系统低压压力', code: 'spB' },
  { label: 'B系统一次侧电流值', code: 'cur1_B' },
  { label: 'B系统一次侧电压值', code: 'vol1_B' },
  { label: 'B系统除霜状态', code: 'Def_B' },
  { label: '模块故障信息', code: 'error_code_with_simple_name' },
];

const ChillerDevice: React.FC = () => {
  const navigation = useNavigation();

  const { chillerOduList, homeScreenList, chillerSelectOdu } = useSelector(
    state => state.Control,
  );

  const [showData, setShowData] = useState([]);

  useEffect(() => {
    console.log(chillerOduList);
    if (chillerSelectOdu === 'system') {
      getSystemInfo();
    } else {
      getOduInfo();
    }
  }, [chillerSelectOdu]);

  const dispatch = useDispatch();

  const getOduInfo = async () => {
    try {
      console.log('1231', homeScreenList[0]?.snCode, chillerSelectOdu);
      // const oduInfo = oduResult.find(odu => odu.oduName === item.oduName);

      function getAllname(item) {
        if (!item) {
          return '';
        }
        let str = '';
        Object.keys(item).forEach((key, index) => {
          str = str + item[key];
          if (index < Object.keys(item)?.length - 1) {
            str = str + '\n';
          }
        });
        return str;
      }

      const res = await oduStateQuery(
        homeScreenList[0]?.snCode,
        chillerSelectOdu,
      );
      const res2 = await appOduPlus(
        homeScreenList[0]?.snCode,
        chillerSelectOdu,
      );
      const list = [];
      console.log(res?.data?.oduStateQueryAll, '123');
      const data = JSON.parse(res?.data?.oduStateQueryAll?.extra_info);
      const data2 = JSON.parse(res2?.data?.appOduDetailPlus?.extraInfoStr);

      const keys = Object.keys(data);
      const keys2 = Object.keys(data2);
      ODU_PARAM.forEach(item => {
        const obj = item;
        if (keys.includes(item?.code)) {
          obj.value = data[item.code];
          if (item.code === 'error_code_with_simple_name') {
            obj.value = getAllname(data[item.code]);
          }
        }
        if (keys2.includes(item?.code)) {
          obj.value = data2[item.code];
        }
        list.push(obj);
      });
      setShowData(list);
    } catch (e) {
      console.log(e);
    }
  };

  const getSystemInfo = async () => {
    try {
      const res = await gatewayStateInfoGet(homeScreenList[0].snCode);
      const res2 = await appGatewayFetch(homeScreenList[0].snCode);

      const data = JSON.parse(res?.data?.gatewayStateInfoGet?.extra_info);
      const data2 = JSON.parse(res2?.data?.appGatewayFetch?.extraInfoStr);

      console.log(data, data2);

      const list = [];
      const keys = Object.keys(data);
      const keys2 = Object.keys(data2);

      SYSTEM_PARAM.forEach(item => {
        const obj = item;
        if (keys.includes(item?.code)) {
          obj.value = data[item.code];
        }
        if (keys2.includes(item?.code)) {
          obj.value = data2[item.code];
        }
        list.push(obj);
      });
      setShowData(list);
    } catch (e) {
      console.log(e);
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
          <HStack
            ml="1.5"
            justifyContent="space-between"
            alignItems="center"
            h="100%">
            <Center h={52} ml={4}>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: 'PingFang SC',
                  paddingLeft: 2,
                  color: '#000',
                }}>
                {chillerSelectOdu}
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

  return (
    <SafeAreaView style={style.container}>
      <View style={style.Container}>
        <View style={style.TopBar}>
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
          <Center style={{ flex: 1 }}>
            <Text style={style.TopBarText}>
              {chillerSelectOdu === 'system' ? '系统状态' : chillerSelectOdu}
            </Text>
          </Center>
          <Box flex={1} />
        </View>
        <View style={style.BottomContainer}>
          <ScrollView px={4} py={0.5} height={'10%'} overflowX={'visible'}>
            {chillerSelectOdu !== 'system' && (
              <Menu
                w="250"
                borderRadius={16}
                mt={2}
                mr={'8px'}
                placement="bottom right"
                bg={'rgb(243,243,245)'}
                trigger={triggerProps => getModeTypeIcon(triggerProps)}>
                {chillerOduList?.length < 1 ? (
                  <Menu.Item
                    my={1}
                    onPress={() => {
                    }}
                  >
                    <HStack justifyContent="space-between" w="100%">
                      {/* 左侧内容：getHQLS 和 item 左右排列 */}
                      <HStack space={2} alignItems="center">
                        <Text style={{ color: '#000' }} allowFontScaling={false}>
                          暂无数据
                        </Text>
                      </HStack>
                    </HStack>
                  </Menu.Item>
                ) : (
                  chillerOduList?.map(item => {
                    return (
                      <Menu.Item
                        my={1}
                        onPress={() => {
                          console.log(item);
                          if (item?.oduName) {
                            dispatch({
                              type: 'Control/updateState',
                              payload: {
                                chillerSelectOdu: item?.oduName,
                              },
                            });
                          }
                        }}
                        key={item?.oduId}>
                        <HStack justifyContent="space-between" w="100%">
                          {/* 左侧内容：getHQLS 和 item 左右排列 */}
                          <HStack space={2} alignItems="center">
                            <Text
                              style={{ color: '#000' }}
                              allowFontScaling={false}>
                              {item?.oduName}
                            </Text>
                          </HStack>
                        </HStack>
                      </Menu.Item>
                    );
                  })
                )}
              </Menu>
            )}
            {showData.map(item => {
              return (
                <HStack
                  key={item?.label}
                  mt={1}
                  w="100%"
                  justifyContent="space-between"
                  pl={1}
                  pr={1}>
                  <Center minH={6} rounded="12" flex={1}>
                    <HStack
                      w="100%"
                      alignItems="center"
                      justifyContent="space-between">
                      <Center flex={3}>
                        <Text style={style.zoneLabel}>{item?.label}</Text>
                      </Center>
                      <Center flex={3}>
                        <Text style={style.zoneLabel}>{item?.value}</Text>
                      </Center>
                      <Center flex={1}>
                        <Text
                          style={{
                            ...style.zoneLabel,
                            textAlign: 'right',
                            color: 'rgba(107, 117, 131, 1)',
                          }}
                        />
                      </Center>
                    </HStack>
                    <HStack>
                      <View style={style.lineView} />
                    </HStack>
                  </Center>
                </HStack>
              );
            })}
            <Box h={10} />
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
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
  warningBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 12,
    justifyContent: 'space-between',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 240, 241, 0.35)',
  },
  warningText: {
    fontWeight: '600',
    color: 'rgba(194, 17, 19, 1)',
    fontSize: 14,
    marginLeft: 16,
  },
  TopBarText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
  RightMenuText: {
    marginLeft: 10,
    // marginBottom: 4,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  NotificationDot: {
    position: 'absolute',
    height: 8,
    width: 8,
    backgroundColor: 'rgba(239, 68, 68, 1)',
    borderRadius: 360,
    right: -4,
    top: 0,
  },
  SectionTitle: {
    color: '#000',
    fontSize: 20,
    fontWeight: 'bold',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  AvatarName: { textAlign: 'center' },
  CollapseView: { overflow: 'hidden', borderRadius: 20 },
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
  BottomContainer: {
    minHeight: '100%',
    width: '100%',
    paddingBottom: 100,
    borderRadius: 16,
    backgroundColor: '#fff',
  },
  MenuText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
  RoomTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 18,
    fontWeight: '500',
  },
  text: {
    position: 'absolute',
    bottom: 110,
    color: '#000', // 根据需要设置文字颜色
    fontSize: 16, // 根据需要设置文字大小
    textAlign: 'center',
    fontFamily: 'PingFang SC',
    fontWeight: 'bold',
  },
  textTemp: {
    position: 'absolute',
    bottom: 140,
    color: '#000', // 根据需要设置文字颜色
    fontSize: 40, // 根据需要设置文字大小
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
  },
  textTempF: {
    position: 'absolute',
    bottom: 140,
    color: '#000', // 根据需要设置文字颜色
    fontSize: 36, // 根据需要设置文字大小
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
  },
  avatarImage: {
    width: 18,
    height: 18,
  },
  textTitle: {
    color: 'rgba(107, 117, 131, 1)',
    fontSize: 14,
    fontWeight: '600',
  },
  textContent: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 24,
    fontWeight: '600',
  },
  smtextContent: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 14,
    fontWeight: '600',
  },
  smDivider: {
    width: 1,
    backgroundColor: 'rgba(227, 232, 239, 1)',
    height: 60,
    color: 'rgba(227, 232, 239, 1)',
    marginLeft: 48,
    marginRight: 48,
  },
  ControlPanel: {
    width: '100%',
    backgroundColor: 'rgba(248, 250, 252, 1)',
    height: 750,
    position: 'absolute',
    top: 0,
    borderRadius: 16,
  },
  SettingItemContainer: {
    borderRadius: 16,
    backgroundColor: 'rgba(243, 245, 247, 1)',
    height: 60,
    width: Dimensions.get('window').width * 0.9,
    paddingHorizontal: 24,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  SettingItemText: {
    marginLeft: 14,
    marginTop: Platform.OS === 'ios' ? 0 : -5,
    fontSize: 14,
    textTransform: 'capitalize',
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: 'rgba(42, 42, 55, 1)',
    textAlign: 'left',
  },
  SettingStatusText: {
    marginLeft: 2,
    marginTop: Platform.OS === 'ios' ? 0 : -5,
    fontSize: 14,
    textTransform: 'capitalize',
    fontFamily: 'PingFang SC',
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
  lineView: {
    borderStyle: 'solid',
    borderColor: '#e3e8ef',
    borderTopWidth: 1,
    flex: 1,
    width: '100%',
    height: 1,
    marginTop: 2,
  },
});

export default ChillerDevice;
