/**
 * 验证界面
 * buxiancai
 *
 * @format
 */
import React from 'react';
import {Text, View, StyleSheet} from 'react-native';
import {Center, Modal} from 'native-base';
import DIYCapCode from './DIYCapCode';
export type userAccordProps = {
  onCancel: () => void;
  isTrueCode: (value: any) => void;
  isOpen: boolean;
  iphone: string;
  iphone2: string;
  number: string;
};

const CapCode: React.FC<userAccordProps> = props => {
  const cancel = () => {
    props.onCancel();
  };

  return (
    <Modal isOpen={props.isOpen}>
      <Modal.Content maxWidth="300px"  h={"250px"}>
       
          <Center mb="2"  mt={4}>
            <Text allowFontScaling={false} style={styles.textStyle}>请完成以下验证</Text>
            <View style={styles.imageContainer} />
            <DIYCapCode
              isTrueCode={value => props.isTrueCode(value)}
              onCancel={() => cancel()}
              imageMess={props.iphone}
              imageMess2={props.iphone2}
              number={props.number}
            />
          </Center>
      
      </Modal.Content>
    </Modal>
  );
};
const styles = StyleSheet.create({
  imageContainer: {
    position: 'relative',
    paddingTop: 10,
    // width: '100%',
  },
  imageStyle: {
    width: 250,
    height: 120,
    resizeMode: 'stretch',
  },
  overlayTextContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 250, // 图片的宽度
    height: 120, // 图片的高度
    flexWrap: 'wrap',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  overlayText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    margin: 5,
    position: 'absolute',
    transform: [{translateX: Math.floor(Math.random() * 80)}],
  },
  textStyle: {
    fontWeight: 'bold',
    color: '#000',
  },
  badgeStyle: {
    position: 'absolute',
    top: 0,
    right: 0,
    zIndex: 1,
  },
  badgeText: {
    color: 'white',
  },
});
export default CapCode;
