import React, { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Center, Modal, Button, VStack, HStack } from 'native-base';
import IconAndText from '../../static/svg/Iconandtext.svg';

export type resultModalProps = {
  onCancel: () => void;
  isOpen: boolean;
  type: number;
};

const ResultModal: React.FC<resultModalProps> = props => {
  const [countdown, setCountdown] = useState(5);
  const [isButtonEnabled, setIsButtonEnabled] = useState(false);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer); // 清除计时器
    } else {
      setIsButtonEnabled(true); // 倒计时结束后按钮可点击
    }
  }, [props.isOpen,countdown]);

  return (
    <Modal isOpen={props.isOpen}>
      <Modal.Content maxWidth="260px" borderRadius={20}>
        <Modal.Body>
          <VStack space={4} alignItems="center">
            <Center w="64" h="80">
              <IconAndText />
              <Text style={{color:'#010101'}}>您的住宅设备配置成功</Text>
            </Center>
            <Center h="10" mt="-2">
              <HStack w="80%" justifyContent="space-between" mb={4}>
                <Button
                  style={[
                    styles.ButtonStyle,
                    { backgroundColor: isButtonEnabled ? '#E51F1C' : '#B0B0B0' },
                  ]}
                  _text={styles.button1}
                  isDisabled={!isButtonEnabled} // 禁用按钮
                  onPress={() => props.onCancel()}
                >
                  {isButtonEnabled ? '开始体验' : `倒计时 ${countdown}s`}
                </Button>
              </HStack>
            </Center>
          </VStack>
        </Modal.Body>
      </Modal.Content>
    </Modal>
  );
};

const styles = StyleSheet.create({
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
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    flexDirection: 'row',
    flex: 1,
  },
});

export default ResultModal;