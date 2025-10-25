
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




const PersonalInfor: React.FC = () => {
 
  const navigation = useNavigation();
  
  const data = [{
    id: "bd7acbea-c1b1-46c2-aed5-3ad53abb28ba",
    fullName: "APP首次安装及使用",
    timeStamp: "12:47 PM",
    recentText: "个人信息种类:用户名、设备ID",
    Text: "目的:提供定制化服务，进行账户维护",
    avatarUrl: "application"
  }, {
    id: "3ac68afc-c605-48d3-a4f8-fbd91aa97f63",
    fullName: "天气预报功能",
    timeStamp: "11:11 PM",
    recentText: "个人信息种类:地址信息",
    Text: "目的:提供精准的天气预报",
    avatarUrl: "weather-cloudy"
  },
  {
    id: "3ac68afc-c605-48d3-a4f8-f34",
    fullName: "消息推送功能",
    timeStamp: "11:11 PM",
    recentText: "个人信息种类:设备标识符",
    Text: "目的:提供个性化的推送消息服务",
    avatarUrl: "bell"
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
            <Center><Text style={style.titleStyle}>个人信息收集</Text></Center>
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
                            <Text style={{color:'#b8bcc0',fontSize:12,marginTop:2}}>
                            {item.Text}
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

export default PersonalInfor;
