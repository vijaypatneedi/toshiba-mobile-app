import {Button, Center, HStack, VStack, Modal, Flex, Pressable} from 'native-base';
import React from 'react';
import {StyleSheet,} from 'react-native';
import Text from '../../../utils/Text';
import Alert from '../icon/Alert.svg';
import { useNavigation } from '@react-navigation/native';

type ItemProps = {
  open: boolean;
  alertTitle: string;
  alertContent?: string;
  onClose?: () => void;
  onPressConfirm?: () => void;
};

const AlertModal: React.FC<ItemProps> = props => {
  const {open, alertTitle, alertContent, onClose, onPressConfirm} = props;
  const navigation = useNavigation();
  

  return (
    <Modal
      isOpen={open}
      // onClose={() => {
      //   if (typeof onClose === 'function') {
      //     onClose();
      //   }
      // }}
      _backdrop={{bg: 'transparent'}}>
      <Modal.Content
        maxWidth="400px"
        bg={'rgba(248, 250, 252, 1)'}
        borderRadius={16}>
        <Modal.Body>
          <VStack>
            <Center>
              <Alert height={58} width={58} />
            </Center>
            <Center>
              <Text style={style.InfoModalText}>{alertTitle}</Text>
            </Center>
            <Center>
              <Text style={style.InfoModalText}>{alertContent}</Text>
            </Center>
            <Flex>
               <Pressable onPress={() => {
                if (typeof onClose === 'function') {
                  onClose();
                  navigation.navigate('服务',{
                    screen: 'ServiceStatisticAlert',
                  });
                }
              }}>
              <Text style={[style.InfoModalTextUnderLine,{marginLeft:6}]}>{'查看设备报警记录'}</Text>
              </Pressable>
            </Flex>
          </VStack>
        </Modal.Body>
        <Center px={4} pt={2} pb={3}>
          <HStack>
            <Button
              bg={'rgba(229, 31, 28, 1)'}
              _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
              style={style.ComfirmButton}
              rounded={'full'}
              onPress={() => {
                if (typeof onPressConfirm === 'function') {
                  onPressConfirm();
                }
              }}>
              <Center>
                <Text style={style.ModalSaveText}>确定</Text>
              </Center>
            </Button>
          </HStack>
        </Center>
      </Modal.Content>
    </Modal>
  );
};

const style = StyleSheet.create({
  ModalSaveText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
    textAlign: 'left',
  },
  InfoModalText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#252A32',
    textAlign: 'left',
    
  },
    InfoModalTextUnderLine: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: 'blue',
    textAlign: 'left',
    textDecorationLine: 'underline',
  },
  ComfirmButton: {
    width: '95%',
    height: 50,
  },
});
export default AlertModal;
