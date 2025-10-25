
import { useNavigation } from '@react-navigation/native';
import {Center, FlatList, Pressable,Box, HStack,  VStack, Spacer} from 'native-base';
import React from 'react';
import {
  StyleSheet,

  View,
  SafeAreaView,
} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';




const SystemPermission: React.FC = () => {
 
  const navigation = useNavigation();
  
  const data = [{
    id: "bd7acbea-c1b1-46c2-aed5-3ad53abb28ba",
    fullName: "相机",
    timeStamp: "12:47 PM",
    recentText: "用于扫码进行设备配网或家庭联网操作",
    avatarUrl: "camera"
  }, {
    id: "3ac68afc-c605-48d3-a4f8-fbd91aa97f63",
    fullName: "照片",
    timeStamp: "11:11 PM",
    recentText: "用于上传/更换头像 ",
    avatarUrl: "image-area"
  },
  {
    id: "bd7acbea-c1b1-46c2-aed5-3ad53abb28ba",
    fullName: "个性化推荐权限",
    timeStamp: "12:47 PM",
    recentText: "个推推送服务需要，",
    avatarUrl: "card-account-details"
  }, {
    id: "3ac68afc-c605-48d3-a4f8-fbd91aa97f63",
    fullName: "访问网络连接权限",
    timeStamp: "11:11 PM",
    recentText: "APP与服务器的所有交互(登录、数据展示等) ",
    avatarUrl: "wifi-arrow-left-right"
  }];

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
          <View style={style.TopBarItem} />
        </View>
        <View style={{...style.BottomContainer, paddingBottom: 0}}>
            <Center><Text style={style.titleStyle}>系统权限管理</Text></Center>
            <Center mt={4} ml={4} mr={4}>
                <Text style={style.contentStyle}>{'\u3000\u3000'}下述权限在获取时会获得您同意后方才开启，如果您选择不开启，可能导致调用权限的目的不能实现。您可以随时通过：设置-隐私-权限管理->应用->APP-来管理您授予本APP的设备权限;在我的-设置权限-个性化推荐中进行开关个性化推荐权限。</Text>
            </Center>
            <Center mt={2} ml={4} mr={4}>
                <Text style={style.contentStyle}>{'\u3000\u3000'}此外，单独的设备信息登录标记是无法识别特定个人的身份信息;当此类信息与其此信息结合，可以确定特定个人身份或形成个人档案时，这些信息被视为个人信息。应用仅会在您同意情况下收集和使用。</Text>
            </Center>
            <Center mt={8} ml={8} mr={8} >
            <FlatList data={data} renderItem={({
                item
                }) => <Box borderBottomWidth="1" w={'100%'} _dark={{
                    borderColor: "muted.50",
                    }} borderColor="muted.200"  py="2" >
                        <HStack space={[2, 3]} w={'100%'}  justifyContent="space-between">
                        <MaterialCommunityIcons
                            name={item.avatarUrl}
                            color={'#a3a3a3'}
                            size={24}
                            style={{marginLeft:10}}
                            
                        />
                        <VStack ml={2}>
                            <Text style={{color:'#414c56',fontSize:16,fontWeight:'bold'}}>
                            {item.fullName}
                            </Text>
                            <Text style={{color:'#b8bcc0',fontSize:12,marginTop:2}}>
                            {item.recentText}
                            </Text>
                        </VStack>
                        <Spacer colorScheme="muted.200" />
                       
                        </HStack>
                    </Box>} keyExtractor={item => item.id} />
            </Center>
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
    APPText: {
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
    titleStyle:{
        fontSize: 16,
        lineHeight: 28,
        fontWeight: 'bold',
        fontFamily: 'PingFang SC',
        color: '#252a32',
        textAlign: 'left',
    },
    contentStyle:{
        fontSize: 12,
        lineHeight: 28,
        fontWeight: '500',
        fontFamily: 'PingFang SC',
        color: '#252a32',
        textAlign: 'left',
    },
  });

export default SystemPermission;
