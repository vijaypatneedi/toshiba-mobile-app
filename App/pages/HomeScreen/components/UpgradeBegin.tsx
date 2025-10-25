import React from 'react';
import { StyleSheet} from 'react-native';
import Text from '../../../utils/Text';
import {
  Box,
  Actionsheet,
  Button,
  Center,
  ScrollView,
  IconButton,
  CloseIcon,
  View,
} from 'native-base';
import {useDispatch, useSelector} from 'react-redux';


const UpgradeBegin = () => {
  const {openUpgradeBegin,openUpgradeMessage} = useSelector(
    state => state.Upgrade,
  );

  const dispatch = useDispatch();

  const onSure = () => {
    if(!JSON.parse(openUpgradeMessage?.extendInfo)?.otaSendTime){
      dispatch({
        type: 'Upgrade/updateState',
        payload: {
          openUpgradeBegin: false,
          openUpgradeLoading: true,
          // openUpgradeFail: true,
        },
      });
    }
  
  };

  const onCancel = () => {
    dispatch({
      type: 'Upgrade/updateState',
      payload: {
        openUpgradeBegin: false,
      },
    });
  };

  return (
    <View>
      <Actionsheet isOpen={openUpgradeBegin}>
        <Actionsheet.Content>
        <Box w={'100%'} h={620}>
          <ScrollView h={620} px={4} mt="8" w={'100%'}>
              <Center>
              <Text style={styles.title}>{JSON.parse(openUpgradeMessage?.extendInfo)?.version+'版本'}</Text>
                <IconButton
                  icon={<CloseIcon />}
                  aria-label="Close"
                  onPress={() => onCancel()}
                  position="absolute"
                  top={1}
                  bottom={8}
                  right={2}
                  size="sm"
                  colorScheme="gray"
                />
              </Center>

              <Text style={styles.description}>
                检测到硬件版本更新，是否立即升级
              </Text>
             
              <Text style={styles.begin}>我们会在您设备空闲时完成升级。</Text>
              {
                JSON.parse(openUpgradeMessage?.extendInfo)?.otaSendTime?
                <Text style={styles.begin}>{'预备升级时间'+ JSON.parse(openUpgradeMessage?.extendInfo)?.otaSendTime}</Text>:null
              }
            </ScrollView>
            <Center>
              <Button mt={1} style={styles.buttonStyles} onPress={() => onSure()}>
                <Text style={styles.buttonText}>开始升级</Text>
              </Button>
            </Center>
          </Box>
        </Actionsheet.Content>
      </Actionsheet>
    </View>
  );
};
const styles = StyleSheet.create({
  buttonStyles: {
    borderRadius: 32,
    backgroundColor: '#E51F1C',
    width: 124,
    height: 48,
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
  description: {
    alignSelf: 'stretch',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    marginTop: 5,
    color:'#000',
  },
  sourcesOfParticula: {
    alignSelf: 'stretch',
    fontSize: 16,
    lineHeight: 32,
    fontWeight: '600',
    marginTop: 15,
    color:'#000',
  },
  particulateMatterC: {
    alignSelf: 'stretch',
    fontSize: 14,
    lineHeight: 24,
    fontWeight: '400',
    fontFamily: 'PingFang SC',
    color:'#000',
  },
  begin: {
    marginTop: 10,
    marginBottom: 4,
    color:'#000',
  },
});
export default UpgradeBegin;
