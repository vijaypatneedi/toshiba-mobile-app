import React, { useState } from 'react';
import { WebView } from 'react-native-webview';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { Pressable } from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import JSEncrypt from 'jsencrypt';
import { useSelector } from 'react-redux';
import CryptoJS from 'crypto-js';

const MyWebComponent = () => {
    const navigation = useNavigation();
    const { userInfo} = useSelector(
      state => state.Mine,
    );
    var encryptor = new JSEncrypt() // 创建加密对象实例
    var pubKey = '-----BEGIN PUBLIC KEY-----MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCPyxM3NQ39JmDl7Zcnm+nE3UbzctLnubtoMvEtfEAnv6jOuyKyFJXkB1USUSobRCJzy4ZJjE3blwq+wKql5ZsgDU0ze7XgajdDxVlkAwi3qMjuw/mMVN4qLKZishzdF06eMZYR3F7rmBgC7kYVDZ15KWoiU10nZD27R24lXl8TuwIDAQAB-----END PUBLIC KEY-----' 
    encryptor.setPublicKey(pubKey)//设置公钥 
    let temp  = {

    "customer": {
      "c_name": "客户姓名kimi",
      "c_phone": "1100110012",
  }
    }
    var rsaPassWord = encryptor.encrypt(temp) // 对内容进行加密
    

    const randomSevenDigitNumber = Math.floor(1000000 + Math.random() * 9000000)
    
    const timestamp = Date.now();
    let signature = CryptoJS.SHA1(`nonce=${randomSevenDigitNumber}&timestamp=${timestamp}&web_token=${userInfo?.phonenumber}&3b21cb06cb1ce04f42085333cb201ecb`).toString().toUpperCase()
 

  return (
    <SafeAreaView style={styles.container}>
    <View style={styles.container}>
    <View style={styles.TopBar}>
          <Pressable
            onPress={() => {
              navigation.goBack();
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
                // uri:`https://carrierrlc.s4.udesk.cn/im_client/?web_plugin_id=72376&nonce=${randomSevenDigitNumber}&timestamp=${timestamp}&web_token=${userInfo?.phonenumber}&signature=${signature}&c_name=${userInfo?.nickName}&c_phone=${userInfo?.phonenumber}`
            uri:`https://carrierrlc.s4.udesk.cn/im_client/?web_plugin_id=72376&nonce=${randomSevenDigitNumber}&timestamp=${timestamp}&web_token=${userInfo?.phonenumber}&signature=${signature}&c_name=${userInfo?.nickName}&c_phone=${userInfo?.phonenumber}&c_cf_省份=${userInfo?.province}&c_cf_城市=${userInfo?.city}&c_cf_区县=${userInfo?.district}&c_cf_用户详细地址=${userInfo?.fullAddress}`
              }}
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

export default MyWebComponent;