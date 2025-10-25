import {Box, Center, Pressable, ScrollView, VStack,Image, Toast} from 'native-base';
import React, {useEffect} from 'react';
import {StyleSheet,  View, SafeAreaView, Linking, Alert,Image as images, Platform,Text as AText} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import ToshibaWeiXin1 from '../../static/image/toshibaWeiXin1.jpg'; 
import ToshibaService from '../../static/image/toshibaService.jpg'; 
import RNFS from 'react-native-fs';
import {CameraRoll} from '@react-native-camera-roll/camera-roll';



const CarrierPage: React.FC = () => {
  const navigation = useNavigation();
  useEffect(() => {}, []);

  const CallButton = ()=>{
    const url = `tel:${4008880208}`;
   
    
    Linking.canOpenURL(url)
    .then((supported) => {
      if (supported) {
        Linking.openURL(url).catch((err) => {
          console.error('Failed to open URL', err);
        });
      } else {
        Alert.alert('无法拨打电话');
      }
    })
    .catch((err) => console.error('An error occurred', err));
  }

  const saveToCameraRoll = async () => {
    const imageSource = images.resolveAssetSource(ToshibaWeiXin1);
    console.log(imageSource);
    
     // 检查路径是否正确
    if (!imageSource || !imageSource.uri) {
      Alert.alert('无法保存图片', '图片路径解析失败');
      return;
    }
    // 复制图片到缓存目录
    try {
      // 下载图片到本地
      const filePath = `${RNFS.CachesDirectoryPath}/ToshibaWeiXin1.jpg`;
      if (Platform.OS === 'android') {
        // 在 Android 上复制静态资源文件到缓存目录
        const assetPath = 'toshibaWeiXin1.jpg'; // 图片在 assets 目录中的相对路径
        await RNFS.copyFileAssets(assetPath, filePath);
      } else {
        // iOS 使用 localhost URL
        await RNFS.downloadFile({
          fromUrl: imageSource.uri,
          toFile: filePath,
        }).promise;
      }
      await CameraRoll.saveToCameraRoll(filePath, 'photo' );
      Alert.alert('图片已保存到相册！');
      console.log('图片已复制到缓存目录:', filePath);
   
    } catch (error) {
      console.error('Error saving image:', error);
      Alert.alert('保存失败', `请检查错误信息:${error}`);
    }
    

  };

  const saveToCameraRollToshibaService = async () => {
    const imageSource = images.resolveAssetSource(ToshibaService);
    console.log(imageSource);
    
      // 检查路径是否正确
      if (!imageSource || !imageSource.uri) {
        Alert.alert('无法保存图片', '图片路径解析失败');
        return;
      }
    // 复制图片到缓存目录
    try {
      // 下载图片到本地
      const filePath = `${RNFS.DocumentDirectoryPath}/t ToshibaService.jpg`;
      if (Platform.OS === 'android') {
        // 在 Android 上复制静态资源文件到缓存目录
        const assetPath = 'toshibaService.jpg'; // 图片在 assets 目录中的相对路径
        await RNFS.copyFileAssets(assetPath, filePath);
      } else {
        // iOS 使用 localhost URL
        await RNFS.downloadFile({
          fromUrl: imageSource.uri,
          toFile: filePath,
        }).promise;
      }
      await CameraRoll.saveToCameraRoll(filePath, 'photo' );
      Alert.alert('图片已保存到相册！');
      console.log('图片已复制到缓存目录:', filePath);
   
    } catch (error) {
      console.error('Error saving image:', error);
      Alert.alert('保存失败', '请检查错误信息');
    }
    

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
            <Text style={style.TopBarText}>联系我们</Text>
          </Center>
          <View style={style.TopBarItem} />
        </View>
        <Box flex="1" w={'100%'}>
          <ScrollView w={'100%'}>
            <VStack w={'100%'} space={4} alignItems="flex-start" ml={8}>
              <Text style={style.textStyle}>服务热线</Text>
              <Pressable onPress={()=>CallButton()}>
                <Text style={style.textStyle2}>
                400-888-0208
                </Text>
              </Pressable>
              
              <AText style={style.textStyle2}>
                热线电话服务时间:  24小时不间断服务   全年无休
              </AText>
            
              <Text style={style.textStyle}>微信公众号</Text>
              <Text style={style.textStyle2}>
                更多品牌资讯，欢迎关注官方微信
              </Text>
              <Box
                borderWidth={1}
                borderColor="#ffffff"
                padding={1.5}
                // borderRadius={6}
                shadow={3}>
                {/* <QRCode value={'ceshi'} size={100} color="black" /> */}
                <Pressable onLongPress={saveToCameraRoll}>
                  <Image
                      style={{width:180,height:180}}
                      resizeMode="cover"
                      source={ToshibaWeiXin1}
                      
                    />
                </Pressable>
                {/* <Pressable onLongPress={saveToCameraRollToshibaService}>
                   <Image
                    style={{width:120,height:120,marginTop:20}}
                    resizeMode="cover"
                    source={ToshibaService}
                  />
                </Pressable> */}
              </Box>
              {/* <Text style={style.textStyle}>填写问题反馈单</Text>
                    <Box w="90%" maxW="330" position="relative">
                        <TextArea
                            h={40}
                            backgroundColor="#fff"
                            w="100%"
                            rounded={16}
                            _input={{
                                fontSize: 16,
                                fontFamily: 'PingFang SC',
                                color: '#a1a09f',
                                paddingLeft: 4,
                            }}
                            _focus={{
                                borderColor: '#DADADA', // 输入时边框颜色
                            }}
                        />
                        <Pressable
                            position="absolute"
                            bottom={4}
                            right={4}
                            onPress={() => console.log('Send')}
                        >
                            <Text style={{color:'#002EFF'}}>发送</Text>
                            <Divider mt={0.5} bg="#002EFF"/>
                        </Pressable>
                    </Box> */}
            </VStack>
          </ScrollView>
        </Box>
      </View>
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
  textStyle: {
    color: '#141923',
    fontSize: 16,
    fontWeight: 'bold',
  },
  textStyle2: {
    color: '#6B7583',
    fontSize: 12,
    fontWeight: 'bold',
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

export default CarrierPage;
