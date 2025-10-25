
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




const ThirdParty: React.FC = () => {
 
  const navigation = useNavigation();
  
  const data = [{
    id: "bd7acbea-c1b1-46c2-aed5-3ad53abb28ba",
    fullName: "高德天气服务",
    timeStamp: "12:47 PM",
    recentText: "提供精准的天气预报",
    Text: "获取个人信息：用户手动填写的地址信息",
    avatarUrl: "map-marker"
  }, {
    id: "3ac68afc-c605-48d3-a4f8-fbd91aa97f63",
    fullName: "极光推送服务",
    timeStamp: "11:11 PM",
    recentText: "推送消息通知，确保用户及时收到应用信息。",
    Text: "获取个人信息：设备标识符",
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
            <Center><Text style={style.titleStyle}>第三方信息共享</Text></Center>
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

export default ThirdParty;
