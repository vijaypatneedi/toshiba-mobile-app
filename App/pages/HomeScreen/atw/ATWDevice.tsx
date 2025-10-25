import {Box, Center, HStack, Pressable, ScrollView} from 'native-base';
import React from 'react';
import {StyleSheet, View, SafeAreaView, Dimensions} from 'react-native';
import Text from '../../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import {useSelector} from 'react-redux';
import DeviceIcon from './icon/atwDevice.svg';
import {ATW_MODE_ICONS} from './utils/utils';

const ATWDevice: React.FC = () => {
  const navigation = useNavigation();

  const {atwOduStatus} = useSelector(state => state.Control);

  const getState = item => {
    const type = item?.odu_mode?.toString();

    switch (type) {
      case '-1':
        return {
          icon: ATW_MODE_ICONS({
            mode: 'Offline',
            restProps: {width: 24, height: 24},
          }),
          text: '离线',
        };
      case '0':
        return {
          icon: ATW_MODE_ICONS({
            mode: 'PowerOff',
            restProps: {width: 24, height: 24},
          }),
          text: '关机',
        };
      case '1':
        return {
          icon: ATW_MODE_ICONS({
            mode: 'Cold',
            restProps: {width: 24, height: 24},
          }),
          text: '制冷',
        };
      case '2':
        return {
          icon: ATW_MODE_ICONS({
            mode: 'Warm',
            restProps: {width: 24, height: 24},
          }),
          text: '制热',
        };
      case '3':
        return {
          icon: ATW_MODE_ICONS({
            mode: 'Water',
            restProps: {width: 24, height: 24},
          }),
          text: '制热水',
        };
      case '4':
        return {
          icon: ATW_MODE_ICONS({
            mode: 'ColdAndWater',
            restProps: {width: 24, height: 24},
          }),
          text: '制冷+制热水',
        };
      case '5':
        return {
          icon: ATW_MODE_ICONS({
            mode: 'WarmAndWater',
            restProps: {width: 24, height: 24},
          }),
          text: '制热+制热水',
        };
      default:
        return {icon: <></>, text: '-'};
    }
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
            <Text style={style.TopBarText}>机组状态</Text>
          </Center>
          <Box flex={1} />
        </View>
        <View style={style.BottomContainer}>
          <ScrollView px={4} py={0.5} height={'10%'} overflowX={'visible'}>
            {atwOduStatus?.oduStates?.map(item => (
              <Box mt={'8px'} key={item?.oduName}>
                <Box style={style.SettingItemContainer}>
                  <HStack flexDirection={'row'} alignItems={'center'}>
                    <DeviceIcon />
                    <Text style={style.SettingItemText}>{item?.oduName}</Text>
                  </HStack>
                  <HStack flexDirection={'row'} alignItems={'center'}>
                    {getState(item).icon}
                    <Text style={style.SettingStatusText}>
                      {getState(item).text}
                    </Text>
                  </HStack>
                </Box>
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
    marginLeft: 4,
    marginTop: Platform.OS === 'ios' ? 0 : -3,
    fontSize: 14,
    textTransform: 'capitalize',
    fontFamily: 'PingFang SC',
    textAlign: 'left',
    color: 'rgba(107, 117, 131, 1)',
  },
});

export default ATWDevice;
