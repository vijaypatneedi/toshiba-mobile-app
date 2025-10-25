/**
 * 成功界面
 * buxiancai
 *
 * @format
 */
import React from 'react';
import {StyleSheet} from 'react-native';
import {Center, Modal, Button, VStack, HStack} from 'native-base';

import Frame4 from '../../static/svg/Frame48283.svg';
import Frame5 from '../../static/svg/Frame48284.svg';

export type resultModalProps = {
  onCancel: () => void;
  onLogin: () => void;
  isOpen: boolean;
  type: number;
};

const ResultModal: React.FC<resultModalProps> = props => {
  return (
    <Modal isOpen={props.isOpen}>
      <Modal.Content maxWidth="260px" borderRadius={20}>
        <Modal.Body>
          <VStack space={4} alignItems="center">
            <Center w="64" h="40">
              {props.type === 1 ? (
                <Frame5 style={styles.stretch} />
              ) : (
                <Frame4 style={styles.stretch} />
              )}
            </Center>
            <Center h="10" mt="-2">
              <HStack w="100%" justifyContent="space-between">
                <Button
                  style={styles.ButtonStyle}
                  _text={styles.button1}
                  onPress={() => props.onLogin()}>
                  {props.type === 1 ? '开始体验' : '马上登录'}
                </Button>
              </HStack>
              {/* <Button
                style={styles.ButtonStyle}
                _text={styles.button1}
                onPress={() => props.onLogin()}>
                {props.type === 1 ? '开始体验' : '马上登录'}
              </Button> */}
            </Center>
          </VStack>
        </Modal.Body>
      </Modal.Content>
    </Modal>
  );
};

const styles = StyleSheet.create({
  stretch: {
    width: 200,
    bottom: 10,
  },
  button1: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
    textAlign: 'left',
  },
  ButtonStyle: {
    shadowColor: 'rgba(24, 145, 246, 0.08)',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowRadius: 6,
    elevation: 6,
    shadowOpacity: 1,
    borderRadius: 360,
    backgroundColor: '#E51F1C',
    height: 48,
    // padding:12,
    alignItems: 'center',
    justifyContent: 'center',
    // paddingHorizontal: 12,
    // paddingVertical: 8,
    width: '100%',
    flexDirection: 'row',
    flex: 1,
  },
});

export default ResultModal;
