import React, { useEffect, useState } from 'react';
import { WebView } from 'react-native-webview';
import { View, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { Pressable } from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import { useSelector } from 'react-redux';
import { houseDeviceAlertParam, pubLinkSsoLogin } from '../../services/Service/static';
import { ProOrDev } from '../../utils/config';

const ServiceTask = () => {
  const navigation = useNavigation()
  const { shopVisible,taskAlertCode,currentHouseId } = useSelector(state=>state.Mine);
  const [token,setToken] = useState('');
  const [houseDeviceAlertParamValue,setHouseDeviceAlertParamValue] = useState();
  const {userInfo} = useSelector(state=>state.Mine);
  useEffect(()=>{
    console.log(userInfo);
    
    pubLinkSsoLogin(userInfo?.phonenumber).then(res=>{
      if(res?.extensions?.success){
        setToken(res?.data?.pubLinkSsoLogin?.token)
      }else{
        Alert.alert(res?.extensions?.errors[0]?.message);
      }
  })
  },[])
  useEffect(()=>{
    if(!shopVisible){
      houseDeviceAlertParam(currentHouseId,taskAlertCode).then(res=>{
        console.log(res);
        setHouseDeviceAlertParamValue(res?.data?.houseDeviceAlertParam);
      })
    }
  },[shopVisible])
  const URLS = ProOrDev === 'Pro'?'https://cloud.shb.ltd/p/112027/19449#/service/serviceList?state=all': 'https://pctest.linker.ltd/p/102708/351#/service/serviceList?state=all';
  const CREATEURL = ProOrDev === 'Pro'?
  `https://cloud.shb.ltd/p/112027/19449#/event/create?templateId=ec3a77bd-b93b-11ef-b104-00163e1d52a9&templateName=%E6%9C%8D%E5%8A%A1%E4%BA%8B%E4%BB%B6&corpId=publink17321586267586856&certificate=${token}&field_tV2dLmOgEIY7DC6W=${encodeURIComponent(houseDeviceAlertParamValue?.errorCode)}&field_tbDfF6eKPsiQqGpb=${encodeURIComponent(houseDeviceAlertParamValue?.oduSn)}&field_I9T7fnruSFrcriEr=${encodeURIComponent("IOT创建")}&field_4CBY6JIthI4K8ZZG=${encodeURIComponent("东芝")}`:
  `https://pctest.linker.ltd/p/102708/351#/event/create?templateId=783346c9-a25b-11ef-a231-00163e17a657&templateName=%E6%9C%8D%E5%8A%A1%E4%BA%8B%E4%BB%B6&corpId=publink16916534261&field_4FGPhifw4keVvxvp=${encodeURIComponent("东芝")}&certificate=${token}&field_tV2dLmOgEIY7DC6W=${encodeURIComponent(houseDeviceAlertParamValue?.errorCode)}&field_tbDfF6eKPsiQqGpb=${encodeURIComponent(houseDeviceAlertParamValue?.oduSn)}&field_I9T7fnruSFrcriEr=${encodeURIComponent("IOT创建")}`
  console.log(CREATEURL);
 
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
        {
          shopVisible && token? 
          <WebView
            source={{
              uri:`${URLS}&certificate=${token}`
            }}
            key={token}
            style={{ marginTop: 0 }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
        />:
        token && 
        <WebView
            source={{
                uri:`${CREATEURL}`,
                // uri:`https://pctest.linker.ltd/p/102708#/event/create?templateId=783346c9-a25b-11ef-a231-00163e17a657&templateName=%E6%9C%8D%E5%8A%A1%E4%BA%8B%E4%BB%B6&corpId=publink16916534261&certificate=${token}`
            }}
            style={{ marginTop: 0 }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            key={token + CREATEURL}
        />
        }
      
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

export default ServiceTask;