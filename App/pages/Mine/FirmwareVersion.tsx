import {Box, Center, Pressable, ScrollView, Toast} from 'native-base';
import React, {useEffect, useState} from 'react';
import {StyleSheet, View, SafeAreaView, Platform} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DefaultMenuItem from './components/DefaultMenuItem';
import {useNavigation} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {useDispatch, useSelector} from 'react-redux';
import { checkForUpdates, firmwareInfo } from '../../services/test/MutaQuery';
import UpgradeModal from '../HomeScreen/components/UpgradeModal';
import UpgradeBegin from '../HomeScreen/components/UpgradeBegin';
import UpgradeLoading from '../HomeScreen/components/UpgradeLoading';
import UpgradeSuccess from '../HomeScreen/components/UpgradeSuccess';
import UpgradeFail from '../HomeScreen/components/UpgradeFail';
import { appWebsocketMessageCode } from '../../services/test/appScenes';

const FirmwareVersion: React.FC = () => {
  const navigation = useNavigation();

  const tabBarHeight = useBottomTabBarHeight();
  const [bottomPadding, setBottomPadding] = useState(
    Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight,
  );
  const dispatch = useDispatch();
  const {currentHouseId} = useSelector(state => state.Mine);
  const [firmwareInfoMessage,setFirmwareInfoMessage] = useState({});
  const [loading,setLoading] = useState(false);

  useEffect(() => {
    setBottomPadding(Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight);
  }, [tabBarHeight]);
  const {
    openUpgradeModal,
    openUpgradeBegin,
    openUpgradeLoading,
    openUpgradeSuccess,
    openUpgradeFail,
  } = useSelector(state => state.Upgrade);

  useEffect(() => {
    setLoading(true);
    dispatch({type: 'Mine/gateWayInfo'});
    firmwareInfo(currentHouseId).then(res=>{
      if(res?.extensions?.success){
        setLoading(false);
        setFirmwareInfoMessage(res?.data?.firmwareInfo[0]);
      }else{
        setFirmwareInfoMessage({});
      }
    })
  }, []);
  const updateButton =()=>{
    if(!loading){
      checkForUpdates(firmwareInfoMessage?.gateway?.snCode,'odu').then(res=>{
        console.log(res);
        if(res?.extensions?.success){
          if(res?.data?.checkForUpdates?.length === 0){
               
            if (!Toast.isActive('update-toast')) {
              Toast.show({
                id: 'update-toast',
                title: '暂无更新',
              });
            }
          }else{
            appWebsocketMessageCode(res?.data?.checkForUpdates?.messageId).then(result=>{
              console.log(result);
              if(result?.extensions?.success){
                dispatch({
                  type: 'Upgrade/updateState',
                  payload: {
                    openUpgradeMessage:res?.data?.checkForUpdates,
                    openUpgradeModal: true,
                    openUpgradeCode:result?.data?.appWebsocketMessageCode,
                    iduUpdateVisible:false,
                  },
                });
                  
              }
            })
           
          }
        }else{
          if (!Toast.isActive('update-toastJie')) {
            Toast.show({
              id: 'update-toastJie',
              title: res?.extensions?.errors[0]?.message,
            });
          }
        }
      })
    }
   
  }

  useEffect(()=>{
    dispatch({
      type: 'Upgrade/updateState',
      payload: {
        openUpgradeCode:'success',
      },
    });
  },[])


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
          <Center >
            <Text style={style.TopBarText}>固件版本信息</Text>
          </Center>
          <View style={style.TopBarItem} />
        </View>
        <View style={{...style.BottomContainer, paddingBottom: bottomPadding}}>
          <ScrollView px={6} py={2} height={'50%'}>
            <Box backgroundColor={'white'} borderRadius={20} py={3} mt={3}>
              <DefaultMenuItem
                title="固件名称"
                hideRightIcon
                extraContent={
                  firmwareInfoMessage?.oduName || ''
                }
              />
              <DefaultMenuItem
                title="固件版本号"
                hideRightIcon
                slice={20}
                extraContent={
                  firmwareInfoMessage?.oVer || ''
                }
              
              />
              <Center mt={4}>
              <Pressable onPress={()=>updateButton()}>
                <Box>
                  <Text
                    style={{fontSize: 16, color: loading?'#808080':'#002EFF', paddingBottom: 4}}>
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
                </Pressable>
              </Center>
            </Box>

            <Box h={12} />
          </ScrollView>
        </View>
      </View>
      {openUpgradeModal && <UpgradeModal reshDate={()=>{}} />}
      {openUpgradeBegin && <UpgradeBegin />}
      {openUpgradeLoading && <UpgradeLoading />}
      {openUpgradeSuccess && <UpgradeSuccess />}
      {openUpgradeFail && <UpgradeFail />}
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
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
});

export default FirmwareVersion;
