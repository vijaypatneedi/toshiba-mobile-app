import {Box, Center, Pressable, ScrollView} from 'native-base';
import React from 'react';
import {StyleSheet, View, SafeAreaView} from 'react-native';
import Text from '../../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import SettingItem from '../components/SettingItem';

import {ChillerControlShadow} from '../../../services/Home/Home';

const CillerMore: React.FC = () => {
  const navigation = useNavigation();
  const {homeScreenList, chillerStatus} = useSelector(state => state.Control);

  const dispatch = useDispatch();

  const chillerDeviceInfo = homeScreenList[0];
  const chillerModel = JSON.parse(chillerDeviceInfo?.modelInfoStr || '{}');

  const controlChiller = modeStr => {
    ChillerControlShadow(
      {
        gatewaySn: chillerDeviceInfo?.snCode,
        deviceSn: 'system',
      },
      modeStr,
    )
      .then(res => {
        console.log(JSON.stringify(res), res, '666');
      })
      .catch(e => {
        console.log(e, JSON.stringify(e));
      });
  };

  const updateChillerStatus = status => {
    dispatch({
      type: 'Control/updateState',
      payload: {
        chillerStatus: {
          ...chillerStatus,
          ...status,
        },
      },
    });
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
          <Center style={{flex: 1}}>
            <Text style={style.TopBarText}>更多功能</Text>
          </Center>
          <Box flex={1} />
        </View>
        <View style={style.BottomContainer}>
          <ScrollView px={4} py={0.5} height={'10%'} overflowX={'visible'}>
            <Box mt={'8px'}>
              <SettingItem
                name="自动除积雪"
                mode="ChillerSnow"
                checked={chillerStatus?.chillerSnow}
                onPress={() => {
                  if (chillerStatus?.chillerSnow) {
                    controlChiller(
                      `{\\"S_AutoSnow\\": ${chillerModel?.S_AutoSnow?.关闭}}`,
                    );
                  } else {
                    controlChiller(
                      `{\\"S_AutoSnow\\": ${chillerModel?.S_AutoSnow?.打开}}`,
                    );
                  }
                  updateChillerStatus({
                    chillerSnow: !chillerStatus?.chillerSnow,
                  });
                }}
                disabled={false}
              />
            </Box>
            <Box mt={'8px'}>
              <SettingItem
                name="水泵轮换"
                mode="ChillerWheel"
                checked={chillerStatus?.ChillerWheel}
                onPress={() => {
                  if (chillerStatus?.ChillerWheel) {
                    controlChiller(
                      `{\\"S_PumpR\\": ${chillerModel?.S_PumpR?.停止}}`,
                    );
                  } else {
                    controlChiller(
                      `{\\"S_PumpR\\": ${chillerModel?.S_PumpR?.启动}}`,
                    );
                  }
                  updateChillerStatus({
                    ChillerWheel: !chillerStatus?.ChillerWheel,
                  });
                }}
                disabled={false}
              />
            </Box>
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
  TopBarText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
  BottomContainer: {
    minHeight: '100%',
    width: '100%',
    paddingBottom: 100,
    borderRadius: 16,
    backgroundColor: 'rgba(237, 240, 243, 1)',
  },
});

export default CillerMore;
