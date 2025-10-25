/**
 * 成功界面
 * buxiancai
 *
 * @format
 */
import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {Center, Modal, Button, VStack} from 'native-base';

export type errorModalProps = {
  onCancel: () => void;
  isOpen: boolean;
  errorMessage: string;
};

const ErrorModal: React.FC<errorModalProps> = props => {
  return (
    <Modal isOpen={props.isOpen}>
      <Modal.Content maxWidth="260px" borderRadius={20}>
        <Modal.Body>
          <VStack space={4} alignItems="center">
            <Center>
              <Text allowFontScaling={false} style={styles.textStyles}>{props.errorMessage}</Text>
            </Center>
            <Center w="64" h="10" mt="1">
              <Button
                style={styles.ButtonStyle}
                onPress={() => props.onCancel()}>
                <Text allowFontScaling={false} style={styles.textStyles2}>知道了</Text>
              </Button>
            </Center>
          </VStack>
        </Modal.Body>
      </Modal.Content>
    </Modal>
  );
};

const styles = StyleSheet.create({
  ButtonStyle: {
    borderRadius: 20,
    width: '80%',
    backgroundColor: '#E51F1C',
  },
  textStyles: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'black',
  },
  textStyles2: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
    textAlign: 'left',
  },
});

export default ErrorModal;
