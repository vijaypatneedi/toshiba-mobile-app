import {
  Box,
  Button,
  Center,
  Flex,
  HStack,
  Heading,
  Pressable,
  ScrollView,
  Modal,
  Input,
  Spacer,
} from 'native-base';
import React, {useEffect, useState} from 'react';
import {StyleSheet, View, SafeAreaView, Platform} from 'react-native';
import Text from '../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import DefaultMenuItem from './components/DefaultMenuItem';
import {useNavigation} from '@react-navigation/native';
import Animated, {useSharedValue, withTiming} from 'react-native-reanimated';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import {BlurView} from '@react-native-community/blur';
import {useDispatch, useSelector} from 'react-redux';
import {editVRFList} from '../../services/Mine/Setting';

const getModels = (list, key) => {
  const models = {};
  list?.forEach(element => {
    if (element[key]) {
      models[element[key]] = 1;
    }
  });

  return Object.keys(models);
};

const VRFInfo: React.FC = () => {
  const navigation = useNavigation();

  const [editInput, setEditInput] = useState('');
  const [editItem, setEditItem] = useState({});
  const [editLoading, setEditLoading] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);

  const {
    vrfList: {idus, odus},
  } = useSelector(state => state.Mine);
  const dispatch = useDispatch();

  const iduModels = getModels(idus, 'iType');
  const oduModels = getModels(odus, 'oModel');

  useEffect(() => {
    refreshVRF();
  }, []);

  useEffect(() => {
    if (outDoorModelOpen) {
      outDoorModelHeight.value = withTiming(70 + (oduModels?.length * 40 || 0), {
        duration: 200,
      });
    }
    if (outDoorNumOpen) {
      outDoorNumHeight.value = withTiming(70 + (odus?.length * 40 || 0), {
        duration: 200,
      });
    }
    if (inDoorModelOpen) {
      inDoorModelHeight.value = withTiming(70 + (iduModels?.length * 40 || 0), {
        duration: 200,
      });
    }
    if (inDoorNumOpen) {
      inDoorNumHeight.value = withTiming(70 + (idus?.length * 40 || 0), {
        duration: 200,
      });
    }
  }, [idus, odus]);

  const refreshVRF = () => {
    dispatch({type: 'Mine/getHouseVrf'});
  };

  const outDoorModelHeight = useSharedValue(70 + (oduModels?.length * 40 || 0));
  const outDoorNumHeight = useSharedValue(70 + (odus?.length * 40 || 0));
  const inDoorModelHeight = useSharedValue(70 + (iduModels?.length * 40 || 0));
  const inDoorNumHeight = useSharedValue(70 + (idus?.length * 40 || 0));

  const [outDoorModelOpen, setOutDoorModelOpen] = useState(true);
  const [outDoorNumOpen, setOutDoorNumOpen] = useState(true);
  const [inDoorModelOpen, setInDoorModelOpen] = useState(true);
  const [inDoorNumOpen, setInDoorNumOpen] = useState(true);

  const tabBarHeight = useBottomTabBarHeight();
  const [bottomPadding, setBottomPadding] = useState(
    Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight,
  );
  useEffect(() => {
    setBottomPadding(Platform.OS === 'ios' ? tabBarHeight : 65 + tabBarHeight);
  }, [tabBarHeight]);

  const toggleOutModelOpen = () => {
    outDoorModelHeight.value = withTiming(
      outDoorModelOpen ? 70 : 70 + oduModels?.length * 40,
      {
        duration: 200,
      },
    );
    setOutDoorModelOpen(!outDoorModelOpen);
  };

  const toggleOutDoorNumOpen = () => {
    outDoorNumHeight.value = withTiming(
      outDoorNumOpen ? 70 : 70 + odus?.length * 40,
      {
        duration: 200,
      },
    );
    setOutDoorNumOpen(!outDoorNumOpen);
  };

  const toggleInDoorModelOpen = () => {
    inDoorModelHeight.value = withTiming(
      inDoorModelOpen ? 70 : 70 + iduModels?.length * 40,
      {
        duration: 200,
      },
    );
    setInDoorModelOpen(!inDoorModelOpen);
  };

  const toggleInDoorNumOpen = () => {
    inDoorNumHeight.value = withTiming(
      inDoorNumOpen ? 70 : 70 + idus?.length * 40,
      {
        duration: 200,
      },
    );
    setInDoorNumOpen(!inDoorNumOpen);
  };

  return (
    <SafeAreaView style={style.container}>
      <View style={style.Container}>
        <View style={style.TopBar}>
          <Pressable
            style={style.TopBarItem}
            onPress={() => {
              navigation.goBack();
            }}>
            <MaterialCommunityIcons
              name={'chevron-left'}
              color={'#000'}
              size={24}
            />
          </Pressable>
          <Center >
            <Text style={style.TopBarText}>多联机设备信息</Text>
          </Center>
          <View style={style.TopBarItem} />
        </View>
        <View style={{...style.BottomContainer, paddingBottom: bottomPadding}}>
          <ScrollView px={6} py={2} height={'50%'}>
            <Box backgroundColor={'white'} borderRadius={20} py={3} mt={3}>
              <DefaultMenuItem
                title="设备品牌"
                extraContent="TOSHIBA"
                hideRightIcon
              />
            </Box>
            <Box mt={4}>
              <Text style={style.listTitle}>室外机</Text>
            </Box>
            {/* <Animated.View
              style={{
                ...style.CollapseView,
                height: outDoorModelHeight,
              }}>
              <Box backgroundColor={'white'} borderRadius={20} py={3} mt={4}>
                <Pressable onPress={toggleOutModelOpen}>
                  <Flex
                    px={4}
                    // pb={2}
                    direction="row"
                    justifyContent={'space-between'}
                    alignItems={'center'}>
                    <Heading style={{fontSize: 18}} textAlign={'left'}>
                      {'设备型号'}
                    </Heading>
                    <MaterialCommunityIcons
                      name={!outDoorModelOpen ? 'chevron-down' : 'chevron-up'}
                      color={'#000'}
                      size={24}
                    />
                  </Flex>
                  {outDoorModelOpen && (
                    <>
                      {oduModels.map(item => (
                        <DefaultMenuItem
                          key={'odu' + item}
                          title="设备型号"
                          onPress={() => {}}
                          hideRightIcon
                          extraContent={item}
                        />
                      ))}
                    </>
                  )}
                </Pressable>
              </Box>
            </Animated.View> */}
            <Animated.View
              style={{
                ...style.CollapseView,
                height: outDoorNumHeight,
              }}>
              <Box backgroundColor={'white'} borderRadius={20} py={3} mt={4}>
                <Pressable onPress={toggleOutDoorNumOpen}>
                  <Flex
                    px={4}
                    // pb={2}
                    direction="row"
                    justifyContent={'space-between'}
                    alignItems={'center'}>
                    <Heading style={{fontSize: 18}} textAlign={'left'}>
                      {'设备序列号'}
                    </Heading>
                    <MaterialCommunityIcons
                      name={!outDoorNumOpen ? 'chevron-down' : 'chevron-up'}
                      color={'#000'}
                      size={24}
                    />
                  </Flex>
                  {outDoorNumOpen && (
                    <>
                      {odus?.map(item => (
                        <DefaultMenuItem
                          key={item.oduId}
                          title="室外机"
                          onPress={() => {
                            setOpenEditModal(true);
                            setEditInput(item?.snCode || '');
                            setEditItem({id: item.oduId, type: 'odu'});
                          }}
                          extraContent={item?.snCode}
                        />
                      ))}
                    </>
                  )}
                </Pressable>
              </Box>
            </Animated.View>
            <Box mt={4}>
              <Text style={style.listTitle}>室内机</Text>
            </Box>
            {/* <Animated.View
              style={{
                ...style.CollapseView,
                height: inDoorModelHeight,
              }}>
              <Box backgroundColor={'white'} borderRadius={20} py={3} mt={4}>
                <Pressable onPress={toggleInDoorModelOpen}>
                  <Flex
                    px={4}
                    // pb={2}
                    direction="row"
                    justifyContent={'space-between'}
                    alignItems={'center'}>
                    <Heading style={{fontSize: 18}} textAlign={'left'}>
                      {'设备型号'}
                    </Heading>
                    <MaterialCommunityIcons
                      name={!inDoorModelOpen ? 'chevron-down' : 'chevron-up'}
                      color={'#000'}
                      size={24}
                    />
                  </Flex>
                  {inDoorModelOpen && (
                    <>
                      {iduModels?.map(item => (
                        <DefaultMenuItem
                          key={'idu' + item}
                          title="设备型号"
                          onPress={() => {}}
                          hideRightIcon
                          extraContent={item}
                        />
                      ))}
                    </>
                  )}
                </Pressable>
              </Box>
            </Animated.View> */}
            <Animated.View
              style={{
                ...style.CollapseView,
                height: inDoorNumHeight,
              }}>
              <Box backgroundColor={'white'} borderRadius={20} py={3} mt={4}>
                <Pressable onPress={toggleInDoorNumOpen}>
                  <Flex
                    px={4}
                    // pb={2}
                    direction="row"
                    justifyContent={'space-between'}
                    alignItems={'center'}>
                    <Heading style={{fontSize: 18}} textAlign={'left'}>
                      {'设备序列号'}
                    </Heading>
                    <MaterialCommunityIcons
                      name={!inDoorNumOpen ? 'chevron-down' : 'chevron-up'}
                      color={'#000'}
                      size={24}
                    />
                  </Flex>
                  {inDoorNumOpen && (
                    <>
                      {idus?.map(item => (
                        <DefaultMenuItem
                          key={item.iduId}
                          title="室内机"
                          onPress={() => {
                            setOpenEditModal(true);
                            setEditInput(item?.snCode || '');
                            setEditItem({id: item.iduId, type: 'idu'});
                          }}
                          extraContent={item?.snCode}
                        />
                      ))}
                    </>
                  )}
                </Pressable>
              </Box>
            </Animated.View>
            <Box h={12} />
          </ScrollView>
        </View>
      </View>
      {openEditModal && (
        <BlurView
          style={style.absolute}
          blurType="light"
          blurAmount={5}
          reducedTransparencyFallbackColor="white"
        />
      )}
      <Modal
        useRNModal
        isOpen={openEditModal}
        onClose={() => {
          setOpenEditModal(false);
          setEditInput('');
          setEditItem({});
        }}
        _backdrop={{bg: 'transparent'}}>
        <Modal.Content
          maxWidth="400px"
          bg={'rgba(248, 250, 252, 1)'}
          borderRadius={20}>
          <Flex direction="row" mt={5} px={5}>
            <Box flex={0.5}>
              <Pressable
                onPress={() => {
                  setOpenEditModal(false);
                  setEditInput('');
                  setEditItem({});
                }}>
                <MaterialCommunityIcons
                  name={'close'}
                  color={'#000'}
                  size={24}
                />
              </Pressable>
            </Box>
            <Center>
              <Text style={style.ModalTitle}>修改设备序列号</Text>
            </Center>
            <Box flex={0.5} />
          </Flex>
          <Modal.Body>
            <Input
              h={52}
              rounded={16}
              backgroundColor="#fff"
              mt={5}
              mb={2}
              value={editInput}
              onChangeText={value => {
                setEditInput(value);
              }}
              _focus={{
                borderColor: '#002EFF', // 输入时边框颜色
                
              }}
              _input={{
                fontSize: 16,
                fontFamily: 'PingFang SC',
                color: '#252a32',
                paddingLeft: 6,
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
                  setOpenEditModal(false);
                  setEditInput('');
                  setEditItem({});
                }}>
                <Center>
                  <Text style={style.ModalCancelText}>取消</Text>
                </Center>
              </Button>
              <Spacer />
              <Button
                disabled={editInput?.length <= 0}
                bg={
                  editInput?.length <=0
                    ? 'rgba(163, 195, 255, 1)'
                    : 'rgba(229, 31, 28, 1)'
                }
                _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                style={{width: 120, height: 50}}
                rounded={'full'}
                isLoading={editLoading}
                onPress={() => {
                  setEditLoading(true);
                  editVRFList(editItem?.id, editInput, editItem?.type)
                    .then(res => {
                      refreshVRF();
                      setOpenEditModal(false);
                      setEditInput('');
                      setEditItem({});
                      setEditLoading(false);
                    })
                    .catch(e => {
                      console.log(e);
                      setEditLoading(false);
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
  TopBarItem: {
    flex: 1,
  },
  TopBarText: {
    fontSize: 18,
    color: '#000',
    fontWeight: 'bold',
  },
  CollapseView: {overflow: 'hidden', borderRadius: 20},
  BottomContainer: {
    backgroundColor: '#EDF0F3',
    height: '100%',
    width: '100%',
    borderRadius: 20,
  },
  listTitle: {
    color: 'rgba(37, 42, 50, 1)',
    fontSize: 14,
    fontWeight: '500',
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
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
});

export default VRFInfo;
