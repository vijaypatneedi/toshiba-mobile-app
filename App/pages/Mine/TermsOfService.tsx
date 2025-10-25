import {useNavigation} from '@react-navigation/native';
import {Center, Pressable} from 'native-base';
import React from 'react';
import {StyleSheet,  View, SafeAreaView, Platform} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Pdf from 'react-native-pdf';

const pdf2 = require('../../static/IoTApp.pdf');

const TermsOfService: React.FC = () => {
  const navigation = useNavigation();
  const getSource = () => {
    if (Platform.OS === 'ios') {
      return pdf2;
    }
    return {
      uri: 'bundle-assets://IoTApp.pdf',
    };
  };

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
            <Text style={style.TopBarText}>服务条款</Text>
          </Center>
          <View style={style.TopBarItem} />
        </View>
        <View style={{...style.BottomContainer, paddingBottom: 0}}>
          <Pdf
            trustAllCerts={Platform.OS === 'ios'}
            source={getSource()}
            style={{flex: 1}}
          />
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
    backgroundColor: '#fff',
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
  titleStyle: {
    fontSize: 16,
    lineHeight: 28,
    fontWeight: 'bold',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'left',
  },
  contentStyle: {
    fontSize: 12,
    lineHeight: 28,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'left',
  },
});

export default TermsOfService;
