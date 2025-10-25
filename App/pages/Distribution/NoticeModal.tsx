/**
 * 确认用户协议界面
 * buxiancai
 *
 * @format
 */
import React, { useEffect, useState } from 'react';

import { StyleSheet,View} from 'react-native';
import Text from '../../utils/Text';
import {Modal, Button, Box, HStack, Pressable, Flex, Spacer,Input,Icon,FormControl,Center} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import {useDispatch, useSelector} from 'react-redux';
import { appOduEdit } from '../../services/test/MutaQuery';
import ErrorModal from '../Login/ErrorModal';


export type noticeModaldProps = {
  onCancel: () => void;
  onOk: ()=> void;
  isOpen: boolean;
  OduIds: string;
  snCode: string;
  OduListId: ()=> void;
  channel:number;
};

const NoticeModal: React.FC<noticeModaldProps> = props => {
  const dispatch = useDispatch();
  const {selectItem,selectSnCode} = useSelector(state=>state.Distribution);
  const navigation = useNavigation();
  const [snCodeValue,setSnCodeValue] = useState(selectSnCode|| '');
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  useEffect(()=>{
    setSnCodeValue(selectSnCode)
  },[selectSnCode])
  const snCodeText = (value: any)=>{
    setSnCodeValue(value);
  }
  const cancelSubmit =()=>{
    props.onCancel();
    dispatch({
      type: 'Distribution/updateState', 
      payload: {
        selectSnCode:'',
      }
    });
    setSnCodeValue('')
  }

  const submitResult =()=>{
    appOduEdit({
			"oduId": selectItem.oduId,
			"snCode": snCodeValue,

		},props.channel)
        .then(json => {
          
		  
          if (json.extensions.success) {
            props.OduListId();
            cancelSubmit();
			 
          } else {
              setErrorVisible(true);
              setErrorMessage(json.extensions.errors[0].message);
			        
			
          }
        })
        .catch(error => console.error(error));
    
  }

 

  return (
    <View>
      <Modal isOpen={props.isOpen} size="lg" _backdrop={{bg: 'transparent'}}>
      <Modal.Content maxWidth="300" borderRadius={20}>
          <Flex direction="row" mt={5} px={5}>
            <Box flex={0.2}>
              <Pressable onPress={() => props.onCancel()}>
                <MaterialCommunityIcons
                  name={'close'}
                  color={'#000'}
                  size={24}
                />
              </Pressable>
            </Box>
            <Center flex={1}>
              <Text style={styles.ModalTitle}>输入子室外机序列号</Text>
            </Center>
            <Box flex={0.2} />
          </Flex>
          <Modal.Body>
            <FormControl>
                <Input
                    mt={2}
                    placeholder="请输入"
                    h={52}
                    type="text"
                    variant="rounded"
                    rounded={16}
                    value={snCodeValue}
                    onChangeText={values=>snCodeText(values)}
                    backgroundColor="#fff"
                    _focus={{
                        borderColor: '#002EFF', // 输入时边框颜色
                       
                    }}
                    _input={{
                        fontSize:16,
                        fontFamily: "PingFang SC",
                        color: "#a1a09f",
                        paddingLeft:6,
                    }}
                    InputRightElement={
                      <Pressable onPress={() =>{
                        navigation.navigate('OduListCameraScreen');props.onCancel()}}>
                          <Icon as={<MaterialCommunityIcons name="line-scan"/>} size={6} mr="4" color="muted.400" />
                      </Pressable>}
                />
                <FormControl.ErrorMessage>
                    Something is wrong.
                </FormControl.ErrorMessage>
            </FormControl>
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
                  onPress={() => cancelSubmit()}>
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
                 
                  onPress={()=> submitResult()}
                  >
                  <Center>
                    <Text style={styles.ModalSaveText}>保存</Text>
                  </Center>
                </Button>
              </HStack>
            </Center>
      </Modal.Content>
    </Modal>
    <ErrorModal
                isOpen={errorVisible}
                onCancel={() => setErrorVisible(false)}
                errorMessage={errorMessage}
              />
    </View>
    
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
    marginTop: -5,
    fontWeight: 'bold',
  },
});
export default NoticeModal;
