import React from 'react';

import { StyleSheet} from 'react-native';
import Text from '../../../utils/Text';
import {Box, Actionsheet, Button, Center, View,IconButton,CloseIcon} from 'native-base';
import {useDispatch, useSelector} from 'react-redux';
import Fail from '../../../static/svg/fail.svg';
import { otaHandle } from '../../../services/test/appScenes';
import { useWebSocket } from '../../../utils/webScoketCommon';

const UpgradeFail: React.FC = props => {
  const {openUpgradeFail,openUpgradeFailRetry,openUpgradeMessage,openUpgradeModal} = useSelector(
    state => state.Upgrade,
  );

  const dispatch = useDispatch();
  const ws = useWebSocket();
  const onSure = async() => {
    if(openUpgradeFailRetry){

    //  确认升级接口
    await otaHandle(openUpgradeMessage.messageId,'ready');
      dispatch({
        type: 'Upgrade/updateState',
        payload: {
          openUpgradeFail: false,
          openUpgradeLoading: true,
        },
      });
    }else{
      await dispatch({
        type: 'Upgrade/updateState',
        payload: {
          openUpgradeFail: false,
          openUpgradeLoading: false,
          openUpgradeModal:false,
          openUpgradeCode:'success',
          openUpgradeMessage:''
        },
      });
      if (ws && ws.readyState === WebSocket.OPEN) {
        console.log("关闭webScoket连接");
        
        ws.onclose();
      }
    }

  };

  const onCancel = () => {
    dispatch({
      type: 'Upgrade/updateState',
      payload: {
        openUpgradeFail: false,
        openUpgradeCode:'success',
      },
    });
    if (ws && ws.readyState === WebSocket.OPEN) {
      console.log("关闭webScoket连接");
      
      ws.onclose();
    }
  };

  return (
    <View>
      <Actionsheet isOpen={openUpgradeFail && openUpgradeModal}>
        <Actionsheet.Content>
        <Box w={'100%'}>
        <View px={4} mt="8" h={620} mb="-6">
              <Center>
                <Text style={styles.title}>升级</Text>
                <IconButton
                  icon={<CloseIcon />}
                  aria-label="Close"
                  onPress={() => onCancel()}
                  position="absolute"
                  // top={1}
                  // bottom={8}
                  right={-10}
                  size="sm"
                  colorScheme="gray"
                />
              </Center>

              <Center>
                <View style={styles.failIcon}>
                  <Fail style={styles.icon} />
                </View>
                <Text style={styles.sourcesOfParticula}>
                  
                  {openUpgradeFailRetry?"升级失败，是否再次尝试？":"升级失败，请再次尝试"}
                </Text>
              </Center>
              <Center mt={40}>
              <Button style={styles.buttonStyles} onPress={() => onSure()}>
                <Text style={styles.buttonText}>{openUpgradeFailRetry?"重新升级":"确定"}</Text>
              </Button>
            </Center>
              </View>
            
          </Box>
        </Actionsheet.Content>
      </Actionsheet>
    </View>
  );
};
const styles = StyleSheet.create({
  failIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: '#FEF2F2',
    marginTop: 124,
    marginBottom: 24,
    textAlign: 'center',
  },
  icon: {
    // lineHeight: 88,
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
  // description: {
  //   fontSize: 14,
  //   lineHeight: 20,
  //   fontWeight: '400',
  //   marginTop: 124,
  //   marginBottom: 24,
  // },
  sourcesOfParticula: {
    fontSize: 14,
    lineHeight: 24,
    fontWeight: '600',
    color:'#000',
  },
});
export default UpgradeFail;
