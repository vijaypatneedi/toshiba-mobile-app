import {Box, Center, Pressable, ScrollView,  Heading} from 'native-base';
import React, {useEffect, useState} from 'react';
import {
  StyleSheet,

  View,
  SafeAreaView,
  Platform,
  Linking,
} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import Carrier from '../../static/svg/LogoCarrier.svg';
import {getAppVersion} from '../../services/Mine/Mine';
import DeviceInfo from 'react-native-device-info';

const renderTime = time => {
  if (!time) {
    return '-';
  }
  const date = new Date(time); // 时区问题，加8小时
  return (
    date.getUTCFullYear() +
    '/' +
    ('0' + (date.getUTCMonth() + 1)).slice(-2) +
    '/' +
    ('0' + date.getUTCDate()).slice(-2)
  );
};

const AppVersion: React.FC = () => {
  const navigation = useNavigation();
  const tabBarHeight = useBottomTabBarHeight();
  const [bottomPadding, setBottomPadding] = useState(
    Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight,
  );
  useEffect(() => {
    setBottomPadding(Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight);
  }, [tabBarHeight]);

  const [version, setVersion] = useState({});

  useEffect(() => {
    getAppVersion(DeviceInfo.getVersion())
      .then(res => {
        console.log(res);
        setVersion(res?.data?.getAppVersion);
      })
      .catch(err => {
        console.log(err);
      });
  }, []);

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
          <Center style={style.TopBarItem}>
            <Text style={style.TopBarText}>APP版本</Text>
          </Center>
          <View style={style.TopBarItem} />
        </View>
        <View style={{...style.BottomContainer, paddingBottom: bottomPadding}}>
          <ScrollView px={6} py={2} height={'50%'}>
            <Box backgroundColor={'white'} borderRadius={20} py={3} mt={3}>
              <Box style={style.topImage}>
                <Center>
                  <Carrier style={style.logoIcon} />
                </Center>
                <View style={style.versionView}>
                  <Heading>
                    版本：{version?.versionCode + '.' + version?.versionNum}
                  </Heading>
                  <Text style={style.dateText}>
                    发布日期：{renderTime(version?.createTime)}
                  </Text>
                  <Text style={style.versionText}>版本更新内容：</Text>
                  <Text style={style.appText}>{version?.versionDesc}</Text>
                </View>
              </Box>
            </Box>
            <Pressable
              onPress={() => {
                if (version?.appUrl) {
                  Linking.openURL(version?.appUrl);
                }
              }}>
              <Center mt={4}>
                <Box>
                  <Text
                    style={{fontSize: 16, color: '#002EFF', paddingBottom: 4}}>
                    检查更新
                  </Text>
                  <Box
                    style={{
                      height: 1,
                      backgroundColor: '#002EFF',
                      marginTop: -2,
                    }}
                  />
                </Box>
              </Center>
            </Pressable>
            <Box h={12} />
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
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
});

export default AppVersion;
