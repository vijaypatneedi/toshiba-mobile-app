import {
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Modal,
  Pressable,
  Toast,
  VStack,
} from 'native-base';
import React, {useEffect, useRef, useState} from 'react';
import {StyleSheet} from 'react-native';
import Text from '../../../utils/Text';
import QRCode from 'react-native-qrcode-svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import RNFS from 'react-native-fs';
import {CameraRoll} from '@react-native-camera-roll/camera-roll';
import {appShareLink} from '../../../services/Mine/Mine';
import {useSelector} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ItemProps = {
  openShareModal: boolean;
  onClose: () => void;
};

function saveQrToDisk(svg) {
  svg.toDataURL(data => {
    console.log(data);
    RNFS.writeFile(RNFS.CachesDirectoryPath + '/some-name.png', data, 'base64')
      .then(success => {
        return CameraRoll.saveToCameraRoll(
          RNFS.CachesDirectoryPath + '/some-name.png',
          'photo',
        );
      })
      .then(() => {
        Toast.show({title: '已保存到相册'});
      });
  });
}

const QRCodeModal: React.FC<ItemProps> = props => {
  const {currentHouseId} = useSelector(state => state.Mine);
  const {openShareModal, onClose} = props;
  const [link, setLink] = useState('');
  const [noCode, setNoCode] = useState(false);
  let myQRCode = useRef().current;
  useEffect(() => {
    if (openShareModal) {
      if (currentHouseId) {
        appShareLink(currentHouseId).then(res => {
          if (res.extensions.success) {
            setLink(res.data?.appShareLink || '');
            setNoCode(false);
          } else {
            setNoCode(true);
          }
        });
      } else {
        setNoCode(true);
      }
    }
  }, [openShareModal, currentHouseId]);


  const [MineTestingSum, setMineTestingSum] = useState({
    SaveQRCode: 0,
  });

  const loadClicks = async () => {
    try {
      const storedTabSum = await AsyncStorage.getItem('MineTestingSum');
      if (storedTabSum) {
        setMineTestingSum(JSON.parse(storedTabSum)); // 解析并更新状态
      }
    } catch (error) {
      console.error('Failed to load tab clicks from AsyncStorage', error);
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
    }
  };

  // 从 AsyncStorage 读取点击次数
  useEffect(() => {
  

    loadClicks();
  }, []);

  // 更新点击次数并存储到 AsyncStorage
  const handleTabPress = async (tabKey) => {


    
    try {
      const result = await AsyncStorage.getItem('MineTestingSum');
      const storedTabSum = JSON.parse(result);
      const updatedTabSum = {
        ...storedTabSum,
        [tabKey]: isNaN(storedTabSum[tabKey]) ? 0 + 1 : storedTabSum[tabKey] + 1,
      };
      console.log(updatedTabSum);
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(updatedTabSum)); // 保存到 AsyncStorage
    } catch (error) {
      await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum)); // 保存到 AsyncStorage
      console.error('Failed to save tab clicks to AsyncStorage', error);
    }
  };

  return (
    <Modal
      isOpen={openShareModal}
      onClose={() => {
        onClose();
      }}
      size={'xl'}
      _backdrop={{bg: 'transparent'}}>
      <Modal.Content bg={'rgba(248, 250, 252, 1)'} borderRadius={20}>
        <Flex direction="row" mt={5} px={5}>
          <Box flex={0.5}>
            <Pressable onPress={() => onClose()}>
              <MaterialCommunityIcons name={'close'} color={'#000'} size={24} />
            </Pressable>
          </Box>
          <Center flex={1}>
            <Text style={style.ModalTitle}>分享住宅</Text>
          </Center>
          <Box flex={0.5} />
        </Flex>
        <Modal.Body>
          {noCode ? (
            <Center>
              <Text style={style.QrcodeText}>只有管理员才可以添加成员</Text>
            </Center>
          ) : (
            <>
              <Center mt={4}>
                {link !== '' && (
                  <QRCode
                    value={link}
                    size={180}
                    color="black"
                    getRef={c => (myQRCode = c)}
                  />
                )}
              </Center>
              <Center mt={2}>
                <VStack>
                  <Text style={style.QrcodeText}>
                    该二维码10分钟内有效，快去发给别人吧~
                  </Text>
                  <Text style={style.QrcodeText}>
                    请使用TOSHIBA APP扫描加入住宅哦
                  </Text>
                </VStack>
              </Center>
            </>
          )}
        </Modal.Body>
        {!noCode ? (
          <Center
            px={4}
            pt={2}
            pb={3}
            borderTopColor={'rgba(227, 232, 239, 1)'}
            borderTopStyle={'solid'}
            borderTopWidth={1}>
            <HStack>
              <Button
                bg={'rgba(227, 232, 239, 1)'}
                _pressed={{bg: 'rgba(207, 212, 219, 1)'}}
                rounded={'full'}
                onPress={() => {
                  saveQrToDisk(myQRCode);
                  handleTabPress("SaveQRCode")
                }}>
                <Center>
                  <MaterialCommunityIcons
                    name={'download'}
                    color={'#000'}
                    size={24}
                  />
                </Center>
              </Button>
             
            </HStack>
          </Center>
        ) : (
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
                onPress={() => {
                  onClose();
                }}>
                <Center>
                  <Text style={style.ModalCancelText}>取消</Text>
                </Center>
              </Button>
            </HStack>
          </Center>
        )}
      </Modal.Content>
    </Modal>
  );
};
const style = StyleSheet.create({
  ModalTitle: {
    fontSize: 18,
    color: '#000',
    textAlign: 'center',
    marginTop: -5,
    fontWeight: 'bold',
  },
  QrcodeText: {
    alignSelf: 'stretch',
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'center',
  },
  ModalCancelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
});
export default QRCodeModal;
