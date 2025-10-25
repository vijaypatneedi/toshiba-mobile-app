import React from 'react';

import { StyleSheet} from 'react-native';
import Text from '../../../utils/Text';
import {Box, Actionsheet, Button, Center, View} from 'native-base';
import {useDispatch, useSelector} from 'react-redux';
import Success from '../../../static/svg/success.svg';
import { useNavigation } from '@react-navigation/native';
import { useWebSocket } from '../../../utils/webScoketCommon';


const UpgradeSuccess: React.FC = props => {
  const {openUpgradeSuccess,openUpgradeModal,iduUpdateVisible} = useSelector(state => state.Upgrade);

  const dispatch = useDispatch();
  const navigation = useNavigation();
  const ws = useWebSocket();
  const onSure = () => {
    
    dispatch({
      type: 'Upgrade/updateState',
      payload: {
        openUpgradeSuccess: false,
        openUpgradeModal:false,
        fillNumber:0,
        openUpgradeCode:'success',
        openUpgradeMessage:''
      },
    });
    if(iduUpdateVisible){
      navigation.navigate('LoadingPage');
      dispatch({
        type: 'Upgrade/updateState',
        payload: {
          iduUpdateVisible:false,
        },
      });
    }else{
      navigation.navigate('Mine');
      navigation.navigate('HomeMenu');
    }
 
    setTimeout(()=>{
      if (ws && ws.readyState === WebSocket.OPEN) {
        console.log("关闭webScoket连接");
        
        ws.onclose();
      }
    },1000)
  };

  return (
    <Actionsheet isOpen={openUpgradeSuccess && openUpgradeModal}>
      <Actionsheet.Content>
        <Box w={'100%'}>
        <View px={4} mt="8" h={'380'} mb="-6">
            <Text style={styles.title}>升级</Text>
            <Center>
              <View style={styles.successIcon}>
                <Success style={styles.icon} />
              </View>
              <Text style={styles.sourcesOfParticula}>
                设备升级成功
                
              </Text>
              <Text style={styles.sourcesOfParticula}>
                温馨提示
              </Text>
              <Text style={styles.sourcesOfParticulaMore}>
                设备升级完成后，设备需要预计10分钟左右进行扫描工作，请耐心等待。
              </Text>
            </Center>
          </View>
          <Center>
            <Button style={styles.buttonStyles} onPress={() => onSure()}>
              <Text style={styles.buttonText}>开始使用</Text>
            </Button>
          </Center>
        </Box>
      </Actionsheet.Content>
    </Actionsheet>
  );
};
const styles = StyleSheet.create({
  successIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#CAFCCA',
    marginTop: 44,
    marginBottom: 24,
    textAlign: 'center',
  },
  icon: {
    marginTop: 23,
    marginLeft: 23,
  },
  buttonStyles: {
    borderRadius: 32,
    backgroundColor: '#E51F1C',
    width: 124,
    color: '#FFFFFF',
    marginBottom: 45,
  },
  buttonText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  title: {
    alignSelf: 'stretch',
    fontSize: 22,
    lineHeight: 32,
    fontWeight: '600',
    color:'#000',
  },
  sourcesOfParticula: {
    fontSize: 14,
    lineHeight: 30,
    fontWeight: '600',
    color:'#000',
  },
  sourcesOfParticulaMore: {
    fontSize: 14,
    lineHeight: 24,
    fontWeight: '600',
    color:'#000',
    marginLeft:40,
    marginRight:40,
  },
});
export default UpgradeSuccess;
