/**
 * 登陆界面
 * buxiancai
 *
 * @format
 */
import React from 'react';

import {Text, StyleSheet, View, Platform} from 'react-native';
import {Box, Actionsheet, IconButton, CloseIcon, Center} from 'native-base';
import Pdf from 'react-native-pdf';
const pdf = require('../../static/Privacy.pdf');
const pdf2 = require('../../static/IoTApp.pdf');
export type userAccordProps = {
  onCancel: () => void;
  isOpen: boolean;
  type: number;
};

const UserAccord: React.FC<userAccordProps> = props => {
  const getSource = () => {
    if (Platform.OS === 'ios') {
      return props?.type === 1 ? pdf2 : pdf;
    }
    return props?.type === 1
      ? {uri: 'bundle-assets://IoTApp.pdf'}
      : {uri: 'bundle-assets://Privacy.pdf'};
  };

  return (
    <Actionsheet isOpen={props.isOpen} onClose={() => props.onCancel()}>
      <Actionsheet.Content>
        <Box w="100%" h="100%" px={4}>
          <Center>
            <IconButton
              icon={<CloseIcon />}
              aria-label="Close"
              onPress={() => props.onCancel()}
              position="absolute"
              top={1}
              bottom={8}
              left={2}
              size="sm"
              colorScheme="gray"
            />
            <Text
            allowFontScaling={false}
              fontSize="24"
              style={styles.textFoot}
              color="#000000"
              _dark={{color: 'black'}}
              textAlign="center">
              {props?.type === 1 ? '用户使用协议' : '用户隐私协议'}
            </Text>
          </Center>
          <Center>
            <View style={{...styles.BottomContainer, paddingBottom: 10}}>
              <Pdf
                trustAllCerts={Platform.OS === 'ios'}
                source={getSource()}
                style={styles.pdf}
              />
            </View>
          </Center>
        </Box>
      </Actionsheet.Content>
    </Actionsheet>
  );
};
const styles = StyleSheet.create({
  pdf: {
    flex: 1,
    // width: Dimensions.get('window').width,
    // height: Dimensions.get('window').height,
  },
  textFoot: {
    color: '#000',
  },
  BottomContainer: {
    marginTop: 40,
    height: '100%',
    width: '100%',
    borderRadius: 20,
  },
});
export default UserAccord;
