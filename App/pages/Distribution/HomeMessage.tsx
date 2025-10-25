/**
 * 确认用户协议界面
 * buxiancai
 *
 * @format
 */
import React, {useEffect, useState} from 'react';

import { StyleSheet, View, FlatList} from 'react-native';
import Text from '../../utils/Text';
import {
  Modal,
  Button,
  Box,
  HStack,
  Pressable,
  Flex,
  Spacer,
  Input,
  Icon,
  FormControl,
  Center,
} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import CheckCircle from '../../static/svg/check-circle.svg';
import {useSelector} from 'react-redux';
import {
  appIduBindRoom,
  appHouseIduBindRoom,
} from '../../services/test/MutaQuery';

export type noticeModaldProps = {
  onCancel: () => void;
  isOpen: boolean;
  onOk: (value: any) => void;
};

const HomeMessage: React.FC<noticeModaldProps> = props => {
  const [HomeTitle, setHomeTitle] = useState([
    {id: '1', bg: 'primary.300', title: '客厅', check: false},
    {id: '2', bg: 'primary.500', title: '餐厅', check: false},
    {id: '3', bg: 'primary.700', title: '厨房', check: false},
    {id: '4', bg: 'primary.300', title: '卫浴', check: false},
    {id: '5', bg: 'primary.500', title: '卧室', check: false},
  ]);
  const {selectRoom, gatewayId, personFlag} = useSelector(
    state => state.Distribution,
  );

  const [homeAddress, setHomeAddress] = useState(
    selectRoom?.roomInfo?.roomName || '',
  );
  const [addressErrorVisible, setAddressErrorVisible] = useState(false);
  const [addressError, setAddressError] = useState('');

  const [deviceType, setDevicetype] = useState(selectRoom?.iType || '');
  const [deviceNo, setDeviceNo] = useState(selectRoom?.snCode || '');
  const [subMitLoading, setSubMitLoading] = useState(false);

  useEffect(() => {
    setHomeAddress(selectRoom?.roomInfo?.roomName);
    setDevicetype(selectRoom?.iType);
    setDeviceNo(selectRoom?.snCode);
  }, [props.isOpen, selectRoom]);

  const changeHome = (value: any) => {
    setHomeAddress(value.check ? '' : value.title);
    HomeTitle.map(item => {
      if (item.id === value.id) {
        item.check = !item.check;
      } else {
        item.check = false;
      }
    });
    setHomeTitle([...HomeTitle]);
  };
 // 计算字符数，汉字算 2 个字符，其他字符算 1 个字符
 const calculateLength = (input) => {
  let length = 0;
  // 匹配汉字，计算汉字字符数
  const chineseCharCount = (input.match(/[\u4e00-\u9fa5]/g) || []).length;
  length += chineseCharCount * 2; // 每个汉字占 2 个字符

  // 计算非汉字字符数
  const nonChineseCharCount = input.replace(/[\u4e00-\u9fa5]/g, '').length;
  length += nonChineseCharCount; // 每个非汉字字符占 1 个字符

  return length;
};
  const getHomeAddress = (value: any) => {
    setHomeAddress(value);
    const totalLength = calculateLength(value);

    // 判断总字符长度是否超过限制
    if (totalLength > 20) {
      setAddressErrorVisible(true);
      setAddressError('不能超过20个字符');
    } else {
      setAddressErrorVisible(false);
    }
  };

  const renderItem = ({item}) => (
    <Pressable onPress={() => changeHome(item)}>
      <View
        style={
          item.check
            ? [styles.chipInteractive, styles.chipLayout]
            : [styles.chipInteractive1, styles.chipLayout]
        }>
        <Text
          style={
            item.check
              ? [styles.label1, styles.labelFlexBox]
              : [styles.label2, styles.labelFlexBox]
          }>
          {item.title}
        </Text>
        <View
          style={
            item.check
              ? [styles.checkCircle, styles.checkLayout]
              : {display: 'none'}
          }>
          <View style={[styles.checkCircleChild, styles.checkLayout]} />
          <CheckCircle style={styles.iconcheckCircle} />
        </View>
      </View>
    </Pressable>
  );

  const cancelSubmit = () => {
    setHomeAddress('');
    setAddressErrorVisible(false);
    setAddressError('');
    setDeviceNo('');
    setDevicetype('');
    setHomeTitle([
      {id: '1', bg: 'primary.300', title: '客厅', check: false},
      {id: '2', bg: 'primary.500', title: '餐厅', check: false},
      {id: '3', bg: 'primary.700', title: '厨房', check: false},
      {id: '4', bg: 'primary.300', title: '卫浴', check: false},
      {id: '5', bg: 'primary.500', title: '卧室', check: false},
    ]);
    props.onCancel();
  };

  const submitOk = () => {
    if (!homeAddress) {
      setAddressErrorVisible(true);
      setAddressError('请输入房间名称');
    } else {
      setSubMitLoading(true);
      if (personFlag) {
        appHouseIduBindRoom({
          roomName: homeAddress,
          iduId: selectRoom.iduId,
          gatewayId: gatewayId,
          snCode: selectRoom.snCode,
        })
          .then(json => {
            if (json.extensions.success) {
              props.onOk({
                roomName: homeAddress,
                iduId: selectRoom.iduId,
                gatewayId: gatewayId,
                snCode: selectRoom.snCode,
              });
              cancelSubmit();
              setSubMitLoading(false);
            } else {
              console.log(json.extensions.errors[0].message);
              setSubMitLoading(false);
            }
          })
          .catch(error => {
            console.error(error);
            setSubMitLoading(false);
          });
      } else {
        appIduBindRoom({
          roomName: homeAddress,
          iduId: selectRoom.iduId,
          gatewayId: gatewayId,
          snCode: deviceNo,
          iType: deviceType,
        })
          .then(json => {
            if (json.extensions.success) {
              props.onOk({
                roomName: homeAddress || '',
                iduId: selectRoom.iduId || '',
                gatewayId: gatewayId || '',
                snCode: deviceNo || '',
                iType: deviceType || '',
              });
              cancelSubmit();
              setSubMitLoading(false);
            } else {
              console.log(json.extensions.errors[0].message);
              setSubMitLoading(false);
            }
          })
          .catch(error => {
            console.error(error);
            setSubMitLoading(false);
          });
      }
    }
  };

  const addressResult = () => {
    if (addressErrorVisible) {
      return (
        <>
          <Flex direction="row" ml="2">
            <Icon
              as={<MaterialCommunityIcons name="alert-circle-outline" />}
              size={3}
              mr="1"
              // mt="0.5"
              color="error.600"
            />
            <Text style={styles.textStyles}>{addressError}</Text>
          </Flex>
        </>
      );
    } else {
      return null;
    }
  };

  return (
    <Modal
      useRNModal
      isOpen={props.isOpen}
      size="lg"
      _backdrop={{bg: 'transparent'}}
      avoidKeyboard>
      <Modal.Content maxWidth="340" minWidth={'320'} borderRadius={20}>
        <Flex direction="row" mt={5} px={5}>
          <Box flex={0.5}>
            <Pressable onPress={() => cancelSubmit()}>
              <MaterialCommunityIcons name={'close'} color={'#000'} size={24} />
            </Pressable>
          </Box>
          <Center flex={1}>
            <Text style={styles.ModalTitle}>完善房间信息</Text>
          </Center>
          <Box flex={0.5} />
        </Flex>
        <Modal.Body>
          <View>
            <View style={styles.inputLabel}>
              <Text style={[styles.label, styles.textTypo1]}>
                <Text style={styles.text7}>默认房间名称</Text>
              </Text>
            </View>
            <FlatList
              data={HomeTitle}
              renderItem={renderItem}
              keyExtractor={item => item.id}
              numColumns={4}
            />

            <View style={styles.inputLabel}>
              <Text style={[styles.label, styles.textTypo1]}>
                <Text style={styles.text7}>房间名称</Text>
                <Text style={styles.text8}>*</Text>
              </Text>
            </View>
            <FormControl style={{marginTop: 8}} isInvalid={addressErrorVisible}>
              <Input
                h={52}
                type="text"
                variant="rounded"
                rounded={16}
                backgroundColor="#fff"
                placeholder="请输入房间名称"
                value={homeAddress}
                onChangeText={values => getHomeAddress(values)}
                _focus={{
                  borderColor: '#002EFF', // 输入时边框颜色
                }}
                _input={{
                  fontSize: 16,
                  fontFamily: 'PingFang SC',
                  color: '#000',
                  paddingLeft: 6,
                }}
              />
              <FormControl.ErrorMessage>
                {addressResult()}
              </FormControl.ErrorMessage>
            </FormControl>
            {personFlag ? null : (
              <>
                <View style={styles.inputLabel}>
                  <Text style={[styles.label, styles.textTypo1]}>
                    <Text style={styles.text7}>设备型号</Text>
                  </Text>
                </View>
                <FormControl style={{marginTop: 8}}>
                  <Input
                    h={52}
                    type="text"
                    variant="rounded"
                    rounded={16}
                    backgroundColor="#fff"
                    placeholder="请输入设备型号"
                    value={deviceType}
                    onChangeText={value => setDevicetype(value)}
                    _focus={{
                      borderColor: '#002EFF', // 输入时边框颜色
                    }}
                    _input={{
                      fontSize: 16,
                      fontFamily: 'PingFang SC',
                      color: '#000',
                      paddingLeft: 6,
                    }}
                  />
                  <FormControl.ErrorMessage>
                    Something is wrong.
                  </FormControl.ErrorMessage>
                </FormControl>
                <View style={styles.inputLabel}>
                  <Text style={[styles.label, styles.textTypo1]}>
                    <Text style={styles.text7}>设备序列号</Text>
                  </Text>
                </View>
                <FormControl style={{marginTop: 8}}>
                  <Input
                    h={52}
                    type="text"
                    variant="rounded"
                    rounded={16}
                    placeholder="请输入设备序列号"
                    value={deviceNo}
                    onChangeText={value => setDeviceNo(value)}
                    backgroundColor="#fff"
                    _focus={{
                      borderColor: '#002EFF', // 输入时边框颜色
                    }}
                    _input={{
                      fontSize: 16,
                      fontFamily: 'PingFang SC',
                      color: '#000',
                      paddingLeft: 6,
                    }}
                  />
                  <FormControl.ErrorMessage>
                    Something is wrong.
                  </FormControl.ErrorMessage>
                </FormControl>
              </>
            )}
          </View>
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
              isLoading={subMitLoading}
              onPress={() => submitOk()}>
              <Center>
                <Text style={styles.ModalSaveText}>保存</Text>
              </Center>
            </Button>
          </HStack>
        </Center>
      </Modal.Content>
    </Modal>
  );
};
const styles = StyleSheet.create({
  textStyles: {
    fontSize: 10,
    fontWeight: 'bold',
    color: 'black',
  },
  labelTypo: {
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  chipLayout: {
    minWidth: 64,
    paddingVertical: 4,
    paddingHorizontal: 12,
    height: 40,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  labelFlexBox: {
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 16,
    flex: 1,
  },
  checkLayout: {
    borderRadius: 100,
    position: 'absolute',
  },
  label: {
    color: '#141923',
    textAlign: 'left',
    lineHeight: 24,
    fontSize: 16,
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  inputLabel: {
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  textInputSingleLine: {
    width: 280,
    justifyContent: 'center',
  },
  label1: {
    fontWeight: '600',
    fontFamily: 'Roobert TRIAL',
    color: '#E51F1C',
    zIndex: 0,
  },
  checkCircleChild: {
    height: '90%',
    width: '90%',
    top: '5%',
    right: '5%',
    bottom: '5%',
    left: '5%',
    backgroundColor: '#fbfbfb',
  },
  iconcheckCircle: {
    height: '100%',
    top: '0%',
    right: '0%',
    bottom: '0%',
    left: '0%',
    maxWidth: '100%',
    overflow: 'hidden',
    maxHeight: '100%',
    position: 'absolute',
    width: '100%',
  },
  checkCircle: {
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    zIndex: 1,
  },
  chipInteractive: {
    backgroundColor: '#FFE1DF',
    marginLeft: 4,
    marginTop: 4,
    marginRight: 4,
  },
  label2: {
    color: '#252a32',
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  chipInteractive1: {
    backgroundColor: '#edf0f3',
    marginLeft: 4,
    marginTop: 4,
    marginRight: 4,
  },
  chipInteractiveParent: {
    width: 'auto',
    flexWrap: 'wrap',
    paddingVertical: 0,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  changeThis: {
    backgroundColor: '#f8fafc',
    height: 137,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    flex: 1,
    alignSelf: 'stretch',
  },

  textTypo1: {
    textAlign: 'left',
    fontFamily: 'PingFang SC',
    fontWeight: '500',
  },
  textInputSingleLine1: {
    height: 84,
    display: 'none',
  },
  text7: {
    color: '#141923',
  },
  text8: {
    color: '#ea0029',
  },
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
export default HomeMessage;
