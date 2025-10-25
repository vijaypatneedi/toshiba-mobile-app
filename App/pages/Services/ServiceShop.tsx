import React, { useEffect, useState } from 'react';
import { WebView } from 'react-native-webview';
import { View, StyleSheet, SafeAreaView, Alert, } from 'react-native';
import { Pressable } from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import { pubLinkSsoLogin } from '../../services/Service/static';
import { useSelector } from 'react-redux';
import { ProOrDev } from '../../utils/config';

const ServiceShop = () => {
  const navigation = useNavigation()
  const [token,setToken] = useState('');
  const {userInfo} = useSelector(state=>state.Mine);
  useEffect(()=>{

    
    pubLinkSsoLogin(userInfo?.phonenumber).then(res=>{
        if(res?.extensions?.success){
          setToken(res?.data?.pubLinkSsoLogin?.token)
        }else{
          Alert.alert(res?.extensions?.errors[0]?.message);
        }
    })
  },[])
  const URLS = ProOrDev === 'Pro'?'https://cloud.shb.ltd/p/112027/19449#/mall/shop': 'https://pctest.linker.ltd/p/102708/351#/mall/shop';

  return (
    <SafeAreaView style={styles.container}>
    <View style={styles.container}>
    <View style={styles.TopBar}>
          <Pressable
            onPress={() => {
              navigation.navigate('服务', {
                screen: 'ServiceHome',
              });
            }}>
            <MaterialCommunityIcons
              name={'chevron-left'}
              color={'#000'}
              size={24}
            />
          </Pressable>
        </View>
        <WebView
            source={{
                // uri: 'https://carrierrlc.s4.udesk.cn/im_client/?web_plugin_id=72376'
                uri:`${URLS}?certificate=${token}`
            }}
            key={token}
            style={{ marginTop: 0 }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
        />
        </View>
    </SafeAreaView>
    
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  TopBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 10,
    justifyContent: 'space-between',
  },
});

export default ServiceShop;