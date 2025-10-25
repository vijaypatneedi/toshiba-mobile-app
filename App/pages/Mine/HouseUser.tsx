import {
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Heading,
  Input,
  Menu,
  Modal,
  Pressable,
  ScrollView,
  Spacer,
  Toast,
} from 'native-base';
import React, {useEffect, useState} from 'react';
import {StyleSheet,  View, SafeAreaView} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import {BlurView} from '@react-native-community/blur';
import HouseUserItem from './components/HouseUserItem';
import {
  appHouseUserDelete,
  appHouseUserNicknameEdit,
} from '../../services/Mine/Mine';
import QRCodeModal from './components/QrcodeModal';
import {useDispatch, useSelector} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getTopSelector = (props: any) => {
  return (
    <Pressable {...props}>
      <Flex flexDirection={'row'}>
        <Center>
          <Text style={style.TopBarText}>
            {props.title?.slice(0, 10) || ''}
          </Text>
        </Center>
        <Center>
          <MaterialCommunityIcons
            name={'chevron-down'}
            color={'#000'}
            size={24}
          />
        </Center>
      </Flex>
    </Pressable>
  );
};

const getRightSelector = (props: any) => {
  return (
    <Pressable {...props}>
      <Center>
        <MaterialCommunityIcons
          name={'dots-vertical'}
          color={'#000'}
          size={24}
        />
      </Center>
    </Pressable>
  );
};

const HouseUser: React.FC = () => {
  const navigation = useNavigation();
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState(-1);

  const [modalInput, setModalInput] = useState('');
  const [modifyUser, serModifyUser] = useState(-1);
  const [openShareModal, setOpenShareModal] = useState(false);

  const {houseUserList, currentHouseId, userInfo} = useSelector(
    state => state.Mine,
  );
  const dispatch = useDispatch();

  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    setIsAdmin(false);
    houseUserList.forEach(item => {
      if (item.userId === userInfo.userId && item.isAdmin) {
        setIsAdmin(true);
      }
    });
  }, [houseUserList, userInfo]);

  useEffect(() => {
    refreshUserList();
  }, [currentHouseId]);

  const refreshUserList = () => {
    dispatch({type: 'Mine/getHouseUser'});
  };

  const selectHouse = (id: number) => {
    dispatch({type: 'Mine/changeSelectHouse', payload: {id}});
  };


  const [MineTestingSum, setMineTestingSum] = useState({
    ShareHome: 0,
    UserAdd:0,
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
    <SafeAreaView style={style.container}>
      <View style={style.Container}>
        <View style={style.TopBar}>
          <Pressable
            onPress={() => {
              navigation.goBack();
            }}>
            <MaterialCommunityIcons
              name={'chevron-left'}
              color={'#000'}
              size={24}
            />
          </Pressable>
          <View>
            <Menu
              w="150"
              borderRadius={16}
              mt={2}
              placement="bottom"
              trigger={triggerProps =>
                getTopSelector({
                  ...triggerProps,
                  title: userInfo?.houseInfo?.filter(
                    item => item.houseId === currentHouseId,
                  )[0]?.houseName,
                })
              }>
              {userInfo?.houseInfo?.map(item => (
                <Menu.Item
                  borderRadius={12}
                  _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                  key={item.houseId}
                  onPress={() => {
                    selectHouse(item.houseId);
                  }}>
                  <Box py={1}>
                    <Text style={style.MenuText}>{item.houseName}</Text>
                  </Box>
                </Menu.Item>
              ))}
            </Menu>
          </View>
          <View>
            <Menu
              w="240"
              mt={2}
              placement="bottom right"
              borderRadius={20}
              trigger={triggerProps => getRightSelector(triggerProps)}>
              <Menu.Item
                borderRadius={10}
                onPress={() => {
                  setOpenShareModal(true);
                  handleTabPress("ShareHome")
                }}>
                <Flex
                  direction="row"
                  justifyContent={'center'}
                  alignItems={'center'}>
                  <MaterialCommunityIcons
                    name={'share-variant-outline'}
                    color={'#000'}
                    size={20}
                  />
                  <Text style={style.RightMenuText}>分享住宅</Text>
                </Flex>
              </Menu.Item>
            </Menu>
          </View>
        </View>
        <View style={style.BottomContainer}>
          <ScrollView px={4} py={0.5} height={'10%'} overflowX={'visible'}>
            <Heading ml={4} style={{fontSize: 18}}>
              住宅用户
            </Heading>
            {houseUserList.map(item => (
              <HouseUserItem
                key={'user' + item.userId}
                src={item.avatar}
                name={
                  isAdmin ? item?.nickName || item?.userName : item?.userName
                }
                showTag={item.isAdmin}
                subName={item.isAdmin ? null : item?.userName}
                showIcon={!item.isAdmin}
                onPress={() => {
                  if (isAdmin) {
                    setShowModal(true);
                    setModalInput(item.nickName);
                    serModifyUser(item.userId);
                  } else {
                    if (!Toast.isActive('houseAll-toast')) {
                      Toast.show({
                        id: 'houseAll-toast',
                        title: '非管理员不能修改',
                      });
                    }
                  }
                }}
                onPressDelete={() => {
                  if (!item.isAdmin && isAdmin) {
                    setDeleteUserId(item.userId);
                    setShowDeleteModal(true);
                  }
                  if (!isAdmin) {
                    if (!Toast.isActive('houseAll-toast')) {
                      Toast.show({
                        id: 'houseAll-toast',
                        title: '非管理员不能修改',
                      });
                    }
                  }
                }}
              />
            ))}
            {isAdmin && (
              <HouseUserItem
                name="添加用户"
                add
                onPress={() => {
                  handleTabPress("UserAdd")
                  setOpenShareModal(true);
                }}
              />
            )}
            <Box h={10} />
          </ScrollView>
        </View>
        {(openShareModal || showModal) && (
          <BlurView
            style={style.absolute}
            blurType="light"
            blurAmount={5}
            reducedTransparencyFallbackColor="white"
          />
        )}
        <Modal
          useRNModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          _backdrop={{bg: 'transparent'}}>
          <Modal.Content
            maxWidth="400px"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={20}>
            <Flex direction="row" mt={5} px={5}>
              <Box flex={0.5}>
                <Pressable onPress={() => setShowModal(false)}>
                  <MaterialCommunityIcons
                    name={'close'}
                    color={'#000'}
                    size={24}
                  />
                </Pressable>
              </Box>
              <Center flex={1}>
                <Text style={style.ModalTitle}>修改用户备注</Text>
              </Center>
              <Box flex={0.5} />
            </Flex>
            <Modal.Body>
              <Input
                h={52}
                rounded={16}
                backgroundColor={'#fff'}
                mt={5}
                mb={2}
                value={modalInput}
                onChangeText={value => {
                  setModalInput(value);
                }}
                _input={{
                  fontSize: 16,
                  fontFamily: 'PingFang SC',
                  color: '#000',
                  paddingLeft: 6,
                }}
                _focus={{
                  borderColor: '#002EFF', // 输入时边框颜色
                }}
              />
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
                  onPress={() => {
                    setShowModal(false);
                  }}>
                  <Center>
                    <Text style={style.ModalCancelText}>取消</Text>
                  </Center>
                </Button>
                <Spacer />
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{width: 120, height: 50}}
                  rounded={'full'}
                  onPress={() => {
                    appHouseUserNicknameEdit(
                      currentHouseId,
                      modifyUser,
                      modalInput === null ? '' : modalInput,
                    ).then(res => {
                      if (res.data.appHouseUserNicknameEdit) {
                        Toast.show({title: '修改成功'});
                        refreshUserList();
                        setShowModal(false);
                      }
                    });
                  }}>
                  <Center>
                    <Text style={style.ModalSaveText}>保存</Text>
                  </Center>
                </Button>
              </HStack>
            </Center>
          </Modal.Content>
        </Modal>
        <Modal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
          _backdrop={{bg: 'transparent'}}>
          <Modal.Content
            maxWidth="400px"
            bg={'rgba(248, 250, 252, 1)'}
            borderRadius={20}>
            <Flex direction="row" mt={5} px={5}>
              <Box flex={0.5}>
                <Pressable onPress={() => setShowDeleteModal(false)}>
                  <MaterialCommunityIcons
                    name={'close'}
                    color={'#000'}
                    size={24}
                  />
                </Pressable>
              </Box>
              <Center flex={1}>
                <Text style={style.ModalTitle}>删除住宅用户</Text>
              </Center>
              <Box flex={0.5} />
            </Flex>
            <Modal.Body>
              <Center>
                <Text>确认删除该用户吗?</Text>
              </Center>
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
                  onPress={() => {
                    setShowDeleteModal(false);
                  }}>
                  <Center>
                    <Text style={style.ModalCancelText}>取消</Text>
                  </Center>
                </Button>
                <Spacer />
                <Button
                  bg={'rgba(229, 31, 28, 1)'}
                  _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                  style={{width: 120, height: 50}}
                  rounded={'full'}
                  onPress={() => {
                    appHouseUserDelete(currentHouseId, deleteUserId).then(
                      res => {
                          Toast.show({title: '删除成功'});
                          refreshUserList();
                          setShowDeleteModal(false);
                      },
                    );
                  }}>
                  <Center>
                    <Text style={style.ModalSaveText}>确认</Text>
                  </Center>
                </Button>
              </HStack>
            </Center>
          </Modal.Content>
        </Modal>
        <QRCodeModal
          id={currentHouseId}
          openShareModal={openShareModal}
          onClose={() => {
            setOpenShareModal(false);
          }}
        />
      </View>
    </SafeAreaView>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  Container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: '#fff',
    height: '100%',
  },
  TopBar: {
    display: 'flex',
    flexDirection: 'row',
    alignContent: 'center',
    width: '100%',
    padding: 20,
    justifyContent: 'space-between',
  },
  TopBarText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
  RightMenuText: {
    marginLeft: 10,
    fontWeight: 'bold',
    color: '#000',
  },
  SectionTitle: {
    color: '#000',
    fontSize: 20,
    fontWeight: 'bold',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  AvatarName: {textAlign: 'center'},
  CollapseView: {overflow: 'hidden', borderRadius: 20},
  ModalTitle: {
    fontSize: 18,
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
  BottomContainer: {
    minHeight: '100%',
    width: '100%',
    paddingBottom: 100,
    borderRadius: 20,
  },
  MenuText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
  },
});

export default HouseUser;
