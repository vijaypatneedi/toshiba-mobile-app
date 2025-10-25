import {
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Heading,
  Input,
  Menu,
  Modal,
  Pressable,
  ScrollView,
  Spacer,
  Toast,
  VStack,
} from 'native-base';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, SafeAreaView, Image, Dimensions } from 'react-native';
import Text from '../../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { getChillerOduStatus } from '../../../services/Service/chiller';
import ChillerSystem from './icon/ChillerSystem.svg';
import ChillerIcon from './icon/ChillerIcon.svg';

const ChillerDevice: React.FC = () => {
  const navigation = useNavigation();

  const { chillerOduList, homeScreenList } = useSelector(state => state.Control);

  const chillerDeviceInfo = homeScreenList[0];

  const [oduData, setOduData] = useState([]);

  useEffect(() => {
    if (chillerDeviceInfo?.snCode) {
      getChillerOduStatus(chillerDeviceInfo?.snCode)
        .then(res => {
          if (res?.extensions.success) {
            setOduData(res?.data?.oduStateInfoOfChiller);
          }
        })
        .catch(e => {
          console.log(e.extensions.errors, '11112222');
        });
    }
    dispatch({ type: 'Control/getChillerOduList' });
  }, []);
  console.log(chillerOduList, '12333');

  const dispatch = useDispatch();

  const getState = item => {
    console.log(item);
    if (item?.O_online === '0') {
      return { color: 'rgb(153,157,159)', text: '离线' };
    }

    if (item?.Break_Down === '1') {
      return { color: 'rgb(255,195,12)', text: '故障' };
    }

    if (item?.Def_A === '1' || item?.Def_B === '1') {
      return { color: 'rgb(176,107,187)', text: '除霜' };
    }

    if (item?.Comp_A !== '0' || item?.Comp_B !== '0') {
      return { color: 'rgb(42,134,44)', text: '运行' };
    }

    return { color: 'rgb(17,87,253)', text: '待机' };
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
            <Text style={style.TopBarText}>机组状态</Text>
          </Center>
          <Box flex={1} />
        </View>
        <View style={style.BottomContainer}>
          <ScrollView px={4} py={0.5} height={'10%'} overflowX={'visible'}>
            <Box mt={'8px'}>
              <Pressable
                onPress={() => {
                  dispatch({
                    type: 'Control/updateState',
                    payload: {
                      chillerSelectOdu: 'system',
                    },
                  });
                  navigation.navigate('CillerStatus');
                }}>
                <Box style={style.SettingItemContainer}>
                  <HStack flexDirection={'row'} alignItems={'center'}>
                    <ChillerSystem height={24} width={24} />
                    <Text style={style.SettingItemText}>系统</Text>
                  </HStack>
                  <MaterialCommunityIcons
                    name={'chevron-right'}
                    color={'#6B7583'}
                    size={20}
                  />
                </Box>
              </Pressable>
            </Box>
            {oduData?.map(item => (
              <Box mt={'8px'} key={item?.oduSn}>
                <Pressable
                  onPress={() => {
                    dispatch({
                      type: 'Control/updateState',
                      payload: {
                        chillerSelectOdu: item?.oduSn,
                      },
                    });
                    navigation.navigate('CillerStatus');
                  }}>
                  <Box style={style.SettingItemContainer}>
                    <HStack flexDirection={'row'} alignItems={'center'}>
                      <ChillerIcon />
                      <Text style={style.SettingItemText}>{item?.oduSn}</Text>
                    </HStack>
                    <HStack flexDirection={'row'} alignItems={'center'}>
                      <Box
                        style={{
                          height: 8,
                          width: 8,
                          backgroundColor: getState(item).color,
                          borderRadius: 999,
                        }}
                      />
                      <Text style={style.SettingStatusText}>
                        {getState(item).text}
                      </Text>
                      <MaterialCommunityIcons
                        name={'chevron-right'}
                        color={'#6B7583'}
                        size={20}
                      />
                    </HStack>
                  </Box>
                </Pressable>
              </Box>
            ))}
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
    marginTop: Platform.OS === 'ios' ? 0 : -3,
    fontSize: 14,
    textTransform: 'capitalize',
    fontFamily: 'PingFang SC',
    textAlign: 'left',
    color: 'rgba(107, 117, 131, 1)'
  },
});

export default ChillerDevice;
