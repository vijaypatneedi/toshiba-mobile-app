import {Center, Pressable} from 'native-base';
import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
 
  View,
  SafeAreaView,
  Platform,
  Dimensions,
} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import Pdf from 'react-native-pdf';

const pdf = require('../../static/LVApp.pdf');

const ServicePdf: React.FC = () => {
  const navigation = useNavigation();
  const tabBarHeight = useBottomTabBarHeight();
  const [bottomPadding, setBottomPadding] = useState(
    Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight,
  );
  useEffect(() => {
    setBottomPadding(Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight);
  }, [tabBarHeight]);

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
            <Text style={style.TopBarText}>滤网详情</Text>
          </Center>
          <View style={style.TopBarItem} />
        </View>
        <View style={{...style.BottomContainer, paddingBottom: bottomPadding}}>
          <Pdf
            trustAllCerts={Platform.OS === 'ios'}
            source={
              Platform.OS === 'ios' ? pdf : {uri: 'bundle-assets://LVApp.pdf'}
            }
            style={style.pdf}
          />
        </View>
      </View>
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
  pdf: {
    flex: 1,
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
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

export default ServicePdf;
