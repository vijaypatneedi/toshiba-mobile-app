/**
 * 确认用户协议界面
 * buxiancai
 *
 * @format
 */
import React, {useEffect, useState} from 'react';

import {Text, StyleSheet, View} from 'react-native';
import {
  Modal,
  Button,
  Box,
  HStack,
  Center,
  Pressable,
  Flex,
  Spacer,
} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {PickerView, Provider} from '@ant-design/react-native';
import {datacity}  from '../../../utils/DataCity';
// const datacity = require('@bang88/china-city-data');
import { TData } from '../../../utils/taiWan';
export type noticeModaldProps = {
  onCancel: () => void;
  onSubmit: (value: any) => void;
  isOpen: boolean;
  title?: string;
  isLoading?: boolean;
  nowData: any;
};

const SelectLocation: React.FC<noticeModaldProps> = props => {
  const [pickAllValue, setpickAllValue] = useState({});
  const [pickAllId,setPickAllId] = useState({});
  const {isOpen} = props;
  useEffect(() => {
    if (isOpen) {
      setpickAllValue({});
      setPickAllId({})
    }
  }, [isOpen]);
  const changeValue = () => {
 
    if (Object.keys(pickAllValue).length === 0) {
      props.onSubmit({
        items: [{label: '北京市'}, {label: '市辖区'},{label:"东城区"}],
      });
    } else {
      props.onSubmit(pickAllValue);
    }
    props.onCancel();
  };
  const changeValue2 = (value,extend) => {
    setPickAllId(value)
    setpickAllValue(extend);
  };
  return (
    <Modal
      isOpen={props.isOpen}
      onClose={() => props.onCancel()}
      _backdrop={{bg: 'transparent'}}>
      <Modal.Content maxWidth="400px" bg={'#F8FAFC'} borderRadius={20}>
        <Flex direction="row" mt={5} px={5}>
          <Box flex={0.5}>
            <Pressable onPress={() => props.onCancel()}>
              <MaterialCommunityIcons name={'close'} color={'#000'} size={24} />
            </Pressable>
          </Box>
          <Center flex={1}>
            <Text allowFontScaling={false} style={style.ModalTitle}>{props.title || '选择省市区'}</Text>
          </Center>
          <Box flex={0.5} />
        </Flex>
        <Modal.Body bg={'#F8FAFC'}>
          <Provider>
            <PickerView
              styles={{
                wrappper: {backgroundColor: 'transparent'},
                wheelWrapper: {backgroundColor: 'transparent'},
                maskMiddle: {
                  backgroundColor: 'rgba(151, 163, 180, .2)',
                },
              }}
              renderMaskBottom={() => (
                <View
                  style={{
                    flex: 1,
                    backgroundColor: 'transparent',
                    borderTopColor: 'rgba(229, 31, 28, 1)',
                    borderStyle: 'solid',
                    borderTopWidth: 1,
                  }}
                />
              )}
              itemHeight={40}
              itemStyle={{
                lineHeight: 20,
                textAlignVertical: 'center',
              }}
              renderMaskTop={() => (
                <View
                  style={{
                    flex: 1,
                    backgroundColor: 'transparent',
                    borderBottomColor: 'rgba(229, 31, 28, 1)',
                    borderStyle: 'solid',
                    borderBottomWidth: 1,
                  }}
                />
              )}
              data={datacity.concat(TData) }
              cols={3}
              value={pickAllId}
              onChange={(value, extend) => changeValue2(value,extend)}
              style={{height: 120}}
            />
          </Provider>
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
              style={{
                width: 120,
                height: 50,
              }}
              bg={'rgba(227, 232, 239, 1)'}
              _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
              rounded={'full'}
              onPress={() => props.onCancel()}>
              <Center>
                <Text allowFontScaling={false} style={style.ModalCancelText}>取消</Text>
              </Center>
            </Button>
            <Spacer />
            <Button
              bg={'rgba(229, 31, 28, 1)'}
              _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
              style={{width: 120, height: 50}}
              rounded={'full'}
              isLoading={props.isLoading ? props.isLoading : false}
              onPress={() => {
                changeValue();
              }}>
              <Center>
                <Text allowFontScaling={false} style={style.ModalSaveText}>保存</Text>
              </Center>
            </Button>
          </HStack>
        </Center>
      </Modal.Content>
    </Modal>
  );
};
const style = StyleSheet.create({
  ModalTitle: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
    marginTop: -5,
    fontWeight: 'bold',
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
});
export default SelectLocation;
