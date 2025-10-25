/**
 * 确认用户协议界面
 * buxiancai
 *
 * @format
 */
import React from 'react';

import { StyleSheet} from 'react-native';
import Text from '../../../utils/Text';
import {Modal, Button, Box, HStack, Flex, Spacer, Center} from 'native-base';
import IconNotication from '../../../static/svg/IconNotication.svg';

export type noticeModaldProps = {
  onCancel: () => void;
  onOk: () => void;
  isOpen: boolean;
  loading:boolean;
};

const ForgetModal: React.FC<noticeModaldProps> = props => {
  return (
    <Modal isOpen={props.isOpen} size="lg" _backdrop={{bg: '#000'}}>
      <Modal.Content maxWidth="300" borderRadius={20}>
        <Modal.Body>
          <Flex direction="column" mt={5} px={2}>
            <Center>
              <IconNotication />
            </Center>
            <Center flex={1} mt={1}>
              <Text style={styles.ModalTitle}>注意</Text>
            </Center>
            <Center flex={2} mt={1}>
            <Text style={styles.ModalTitle}>{`1. 数据清空：应用中的所有数据将被清空，所有缓存数据将被清除。
2. 设备解除绑定：所有设备会与当前登录的账号解除绑定，并清除设备之前存在于服务端的数据。
3. 家庭、场景解除绑定：您创建的家庭、场景都将删除。
              `}</Text>
            </Center>
            <Box flex={0.5} />
          </Flex>
        </Modal.Body>
        <Center
          px={4}
          pt={2}
          pb={3}
          borderTopColor={'rgba(227, 232, 239, 1)'}
          borderTopStyle={'solid'}
          borderTopWidth={1}>
          <HStack>
            <Button
              style={{width: 120, height: 50}}
              bg={'rgba(227, 232, 239, 1)'}
              _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
              rounded={'full'}
              isLoading={props.loading}
              onPress={() => props.onCancel()}>
              <Center>
                <Text style={styles.ModalCancelText}>取消</Text>
              </Center>
            </Button>
            <Spacer />
            <Button
              bg={'rgba(229, 31, 28, 1)'}
              _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
              style={{width: 120, height: 50}}
              rounded={'full'}
              isLoading={props.loading}
              onPress={() => props.onOk()}>
              <Center>
                <Text style={styles.ModalSaveText}>注销</Text>
              </Center>
            </Button>
          </HStack>
        </Center>
      </Modal.Content>
    </Modal>
  );
};
const styles = StyleSheet.create({
  textFoot: {
    fontSize: 14,
    padding: 2,
    margin: 2,
    color: '#000000',
  },
  ModalCancelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  ModalSaveText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  textLink: {
    color: '#000',
    textDecorationLine: 'underline',
  },
  textLinkAgreed: {
    color: '#062DD7',
  },
  ModalTitle: {
    fontSize: 14,
    color: '#000',
    textAlign: 'center',
    marginTop: 5,
    fontWeight: 'bold',
  },
});
export default ForgetModal;
