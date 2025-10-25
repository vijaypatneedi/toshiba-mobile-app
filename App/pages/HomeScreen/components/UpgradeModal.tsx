import React,{useEffect,useState} from 'react';

import { StyleSheet, View} from 'react-native';
import Text from '../../../utils/Text';
import {
  Box,
  Actionsheet,
  Button,
  CloseIcon,
  Center,
  ScrollView,
  VStack,
  IconButton,
  Toast,
} from 'native-base';
import {useDispatch, useSelector} from 'react-redux';
import { appWebsocketMessageCode, otaHandle } from '../../../services/test/appScenes';
import { appMessageOneRead } from '../../../services/test/MessageQuery';
import { ProOrDev } from '../../../utils/config';
import { useNavigation } from '@react-navigation/native';
export type noticeModaldProps = {
  reshDate: ()=> void;
};

const UpgradeModal: React.FC<noticeModaldProps> = props => {
  const {openUpgradeModal,openUpgradeMessage,openUpgradeCode,updateLoading,iduUpdateVisible} = useSelector(state => state.Upgrade);
  const {userInfo} = useSelector(state => state.Mine);
  const [loading,setLoading] = useState(false);


  const navigation = useNavigation();
  const dispatch = useDispatch();

  

  const [isButtonEnabled, setIsButtonEnabled] = useState(true);



  const onSure = async() => {

    // 设置加载效果
    // setLoading(true);
    dispatch({
      type: 'Upgrade/updateState',
      payload: {
        updateLoading:true,
      }
    })

    //  确认升级接口
    await otaHandle(openUpgradeMessage.messageId,'ready');

    // 已读逻辑实现
    await appMessageOneRead(openUpgradeMessage.messageId)
    props.reshDate();
    
    if(!isButtonEnabled){
      setLoading(false);
      dispatch({
        type: 'Upgrade/updateState',
        payload: {
          fillNumber: 0,
          openUpgradeModal:false,
        },
      });
    }
    
  };

  const onCancel = () => {
    dispatch({
      type: 'Upgrade/updateState',
      payload: {
        openUpgradeModal: false,
      },
    });
  };
   const onCancel2 = () => {
    dispatch({
      type: 'Upgrade/updateState',
      payload: {
        openUpgradeModal: false,
      },
    });
    navigation.navigate('LoadingPage');
  };
  useEffect(() => {
    // 获取 otaSendTime 并将其转换为 Date 对象
    const otaSendTime = JSON.parse(openUpgradeMessage?.extendInfo)?.otaSendTime;
    
    if (otaSendTime) {
      const sendTime = new Date(otaSendTime);
      const currentTime = new Date();
      
      // 如果当前时间晚于 otaSendTime，启用按钮
      if (currentTime >= sendTime) {
        setIsButtonEnabled(true);
      } else {
        setIsButtonEnabled(false);
      }
      const timer = setInterval(() => {
        const now = new Date();
        if (now >= sendTime) {
          setIsButtonEnabled(true);  // 时间到达，启用按钮
          clearInterval(timer);  // 时间已到，不再需要继续检测
        }
      }, 5000);  // 每秒检查一次

      // 清除定时器，防止内存泄漏
      return () => clearInterval(timer);
    }
  }, [openUpgradeMessage]);
  return (
    <View>
      <Actionsheet isOpen={openUpgradeModal}>
        <Actionsheet.Content>
          <Box>
            <ScrollView h={620} px={4} mt="8">
              <Center>
                <Text style={styles.title}>检测到硬件升级</Text>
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
                {
                  openUpgradeMessage?.messageContent
                }
              </Text>
             
             

            </ScrollView>
            <Center>
              {
                (openUpgradeMessage?.status === '0' || openUpgradeMessage?.status === '2') && !iduUpdateVisible?
                <Button
                mt={1}
                _text={{color: '#FFFFFF', fontSize: 'lg'}}
                style={styles.buttonStyles}
                onPress={() => onSure()}
                isLoading={updateLoading}
                // isDisabled={!isButtonEnabled}  // 根据按钮是否启用控制
                >
                <Text style={styles.buttonText}>确认升级</Text>
              </Button>:null
              }
              {
                iduUpdateVisible?
                <Button
                mt={1}
                _text={{color: '#FFFFFF', fontSize: 'lg'}}
                style={styles.buttonStyles2}
                onPress={() => onSure()}
                isLoading={updateLoading}
                // isDisabled={!isButtonEnabled}  // 根据按钮是否启用控制
                >
                <Text style={styles.buttonText}>确认升级</Text>
              </Button>:null
              }
              {
                iduUpdateVisible?
                <Button
                mt={1}
                _text={{color: '#141923', fontSize: 'lg'}}
                style={[styles.buttonStyles2,{backgroundColor: '#e3e8ef',marginBottom: 20}]}
                onPress={() => onCancel2()}
                isLoading={updateLoading}
                // isDisabled={!isButtonEnabled}  // 根据按钮是否启用控制
                >
                <Text style={[styles.buttonText,{color: '#141923'}]}>暂不升级</Text>
              </Button>:null
              }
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
    backgroundColor: '#e51f1c',
    width: 124,
    height: 48,
    marginBottom: 28,
  },
    buttonStyles2: {
    borderRadius: 32,
    backgroundColor: '#e51f1c',
    width: '90%',
    height: 48,
    marginBottom: 10,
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
    color:'#000'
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
  dustDirtContainer: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 24,
    color:'#000'
  },
  dustDirtContainerText: {
    lineHeight: 28,
    alignSelf: 'stretch',
  },
});
export default UpgradeModal;
