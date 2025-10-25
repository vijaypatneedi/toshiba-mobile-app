/**
 * 确认用户协议界面
 * buxiancai
 *
 * @format
 */
import React from 'react';

import {Text, StyleSheet} from 'react-native';
import {Modal, Button, Box, HStack, Center, Spacer} from 'native-base';

export type noticeModaldProps = {
  onCancel: () => void;
  onSubmit: () => void;
  openUserAccord: () => void;
  openUserAccord2:()=>void;
  isOpen: boolean;
};

const NoticeModalFirst: React.FC<noticeModaldProps> = props => {
  return (
    <Modal isOpen={props.isOpen} size="lg">
      <Modal.Content maxWidth="300" borderRadius={20}>
        <Modal.Body>
          <Box ml="2" mt="2">
            <Center>
              <Text allowFontScaling={false} style={styles.textFoot}>
                  温馨提示
              </Text>
            </Center>
          
          </Box>
          <Box ml="2" mt="2">
            <Text allowFontScaling={false} style={styles.textFoot}>
              欢迎使用“东芝空调”，我们非常重视您的个人信息和隐私保护。在您使用“东芝空调”服务之前，请仔细阅读
              <Text
              allowFontScaling={false}
                style={[styles.textLink && styles.textLinkAgreed]}
                onPress={() => props.openUserAccord()}>
                《用户使用协议》
              </Text>
              和
              <Text
              allowFontScaling={false}
                style={[styles.textLink && styles.textLinkAgreed]}
                onPress={() => props.openUserAccord2()}>
                《用户隐私协议》
              </Text>
              我们将按照您同意的条款使用您的个人信息，以便为您提供服务。
            </Text>
          </Box>
          <Box ml="2" mt="2">
            <Text allowFontScaling={false} style={styles.textFoot2}>
              如您同意此政策，请点击“同意”并开始使用我们的产品和服务，我们尽全力保护您的个人信息安全。
            </Text>
          </Box>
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
              onPress={() => props.onCancel()}>
              <Center>
                <Text allowFontScaling={false} style={styles.ModalCancelText}>不同意</Text>
              </Center>
            </Button>
            <Spacer />
            <Button
              bg={'#E51F1C'}
              _pressed={{bg: '#E51F1C'}}
              style={{width: 120, height: 50}}
              rounded={'full'}
              onPress={() => props.onSubmit()}
             
            >
              <Center>
                <Text allowFontScaling={false} style={styles.ModalSaveText}>同意</Text>
              </Center>
            </Button>
          </HStack>
        </Center>
        {/* <Modal.Footer>
          <HStack space={2}>
            <Pressable
              h="10"
              w="42%"
              mt="-2"
              mb="-1"
              mr="5"
              bg="#E3E8EF"
              rounded="md"
              // shadow={3}
              borderRadius={20}
              onPress={() => props.onCancel()}>
              <Center>
                <Text style={{color: '#141923', paddingTop: 10}}>不同意</Text>
              </Center>
            </Pressable>
            <Pressable
              h="10"
              w="42%"
              mt="-2"
              mb="-1"
              bg="#062DD7"
              rounded="md"
              // shadow={3}
              borderRadius={20}
              onPress={() => props.onSubmit()}>
              <Center>
                <Text style={{color: '#fff', paddingTop: 10}}>同意并继续</Text>
              </Center>
            </Pressable>
          </HStack>
        </Modal.Footer> */}
      </Modal.Content>
    </Modal>
  );
};
const styles = StyleSheet.create({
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
  textFoot: {
    fontSize: 14,
    padding: 2,
    margin: 2,
    color: '#000000',
  },
  textFoot2: {
    fontSize: 12,
    padding: 2,
    margin: 2,
    color: '#97A3B4',
  },
  textLink: {
    color: '#000',
    textDecorationLine: 'underline',
  },
  textLinkAgreed: {
    color: '#062DD7',
  },
});
export default NoticeModalFirst;
