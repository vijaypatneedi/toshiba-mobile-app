import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  StyleSheet,
  View,
  Pressable,
  SafeAreaView,
  TextInput,
} from 'react-native';
import Text from '../../utils/Text';
import {
  Box,
  Center,
  HStack,
  Input,
  VStack,
  FormControl,
  Icon,
  Spinner,
  Menu,
  Modal,
  Flex,
  Button,
  Spacer,
  FlatList,
} from 'native-base';
import {useNavigation} from '@react-navigation/native';
import SearchIg from '../../static/svg/search-lg.svg';
import {appMaintainerEntry} from '../../services/test/appScenes';
import {useSelector} from 'react-redux';
import Down from './Image/Down.svg';
import Current from './Image/Current.svg';
import Refresh from './Image/Refresh.svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  appGatewayFetch,
  ChillerControlShadow,
  gatewayStateInfoGet,
  oduStateQuery,
} from '../../services/Home/Home';
import {BlurView} from '@react-native-community/blur';
import Minus from '../HomeScreen/icon/Minus.svg';
import Plus from '../HomeScreen/icon/Plus.svg';
import {Slider} from '@miblanchard/react-native-slider';
import EditIcon from '../../static/svg/EditIcon.svg';
import IconNotication from '../../static/svg/IconNotication.svg';
import {appOduListMore} from '../../services/test/MutaQuery';
import * as _ from 'lodash';
import {
  atwOduListStatus,
  appGatewayMoreParamsListTempToken,
} from '../../services/Home/Chiller';

const UpdateTeachAtw: React.FC = () => {
  const tabs = ['全部', '售后', '点检'];
  const navigation = useNavigation();
  const {gatewayCode, gatewayId} = useSelector(state => state.Distribution);
  const [inputValue, setInputValue] = useState(''); // 临时输入值
  const [searchWord, setSearchWord] = useState('');
  const [systemResult, setSystemResult] = useState({});
  const [iduResult, setIduResult] = useState([]);
  const [oduResult, setOduResult] = useState([]);
  const [result, setResult] = useState({});
  const [resultOdu, setResultOdu] = useState({});
  const [selectedTab, setSelectedTab] = useState(0); // 0:system 1:idu 2:odu
  const [activeTab, setActiveTab] = useState(0); // 0:全部 1:售后 2:点检
  const [oduInfoMore, setOduInfoMore] = useState();
  const [spinVisible, setSpinVisible] = useState(false);
  const [updateTime, setUpdateTime] = useState({
    gatewayUpdateTime: '',
    iduUpdateTime: '',
    oduUpdateTime: '',
  });
  const [StepValue, setStepValue] = useState(1);
  const [UnitValue, setUnitValue] = useState('');
  const [gatewayState, setGatewayState] = useState();
  const [gatewayInfo, setGatewayInfo] = useState();
  const [gatewayMoreParams, setGatewayMoreParams] = useState();

  // 参数列表 - 重构数据结构
  const [paramsData, setParamsData] = useState({
    // 全部标签页
    all: {
      system: [],
      odu: [],
    },
    // 售后标签页
    afterSale: {
      system: [],
      odu: [],
    },
    // 点检标签页
    pointCheck: {
      system: [],
      odu: [],
    },
  });

  const [selectItemOdu, setSelectItemOdu] = useState();

  // 防抖搜索
  const changeTemp = useCallback(
    _.debounce(value => {
      setSearchWord(value);
    }, 500),
    [],
  );

  const getTime = () => {
    switch (selectedTab) {
      case 0:
        return updateTime?.gatewayUpdateTime || '';
      case 1:
        return updateTime?.iduUpdateTime || '';
      case 2:
        return updateTime?.oduUpdateTime || '';
      default:
        return '';
    }
  };

  const refreshData = () => {
    setSpinVisible(true);
    appMaintainerEntry(gatewayCode)
      .then(res => {
        if (res.extensions.success === true) {
          const idu = JSON.parse(res?.data?.appMaintainerEntry?.idu) || [];
          const odu = JSON.parse(res?.data?.appMaintainerEntry?.odu) || [];
          const system = {
            O_num: res?.data?.appMaintainerEntry?.O_num,
            I_num: res?.data?.appMaintainerEntry?.I_num,
          };
          setOduResult(odu);
          setIduResult(idu);
          setSystemResult(system);
          setUpdateTime({
            gatewayUpdateTime: res?.data?.appMaintainerEntry?.gatewayUpdateTime,
            iduUpdateTime: res?.data?.appMaintainerEntry?.iduUpdateTime,
            oduUpdateTime: res?.data?.appMaintainerEntry?.oduUpdateTime,
          });
          setSelectedTab(0);
          setSpinVisible(false);
        } else {
          setOduResult([]);
          setIduResult([]);
          setSystemResult({});
          setResult({});
          setSelectedTab(0);
          setSpinVisible(false);
        }
      })
      .catch(e => {
        setOduResult([]);
        setIduResult([]);
        setSystemResult({});
        setResult({});
        setSelectedTab(0);
        setSpinVisible(false);
      });
  };

  const getSystemList = () => {
    gatewayStateInfoGet(gatewayCode).then(res => {
      if (res?.data?.gatewayStateInfoGet?.extra_info) {
        setGatewayState(JSON.parse(res?.data?.gatewayStateInfoGet?.extra_info));
      } else {
        setGatewayState({});
      }
    });
  };

  const getGatewayInfo = () => {
    appGatewayFetch(gatewayCode).then(res => {
      if (res?.data?.appGatewayFetch?.extraInfoStr) {
        setGatewayInfo(JSON.parse(res?.data?.appGatewayFetch?.extraInfoStr));
      } else {
        setGatewayInfo({});
      }
    });
  };

  const getGatewayMoreParams = () => {
    appGatewayMoreParamsListTempToken(gatewayCode).then(res => {
      if (res?.data?.appGatewayMoreParamsList?.extra_info) {
        const JSON_DATA = JSON.parse(
          res?.data?.appGatewayMoreParamsList?.extra_info,
        );
        setGatewayMoreParams(JSON_DATA);

        // 重构数据结构
        setParamsData({
          all: {
            system: JSON_DATA?.repair?.system || [],
            odu: JSON_DATA?.repair?.odu || [],
          },
          afterSale: {
            system: JSON_DATA?.afterSale?.system || [],
            odu: JSON_DATA?.afterSale?.odu || [],
          },
          pointCheck: {
            system: JSON_DATA?.pointCheck?.system || [],
            odu: JSON_DATA?.pointCheck?.odu || [],
          },
        });
      } else {
        setGatewayMoreParams({});
        setParamsData({
          all: {system: [], odu: []},
          afterSale: {system: [], odu: []},
          pointCheck: {system: [], odu: []},
        });
      }
    }).catch(e=>{
      console.log(JSON.stringify(e),'656666')
    })
  };

  const getOduInfoMore = () => {
    appOduListMore(gatewayCode, gatewayId).then(res => {
      if (res?.extensions?.success) {
        const JSON_DATA = res?.data?.appOduList;
        setOduInfoMore(JSON_DATA);
      } else {
        setOduInfoMore({});
      }
    });
  };

  useEffect(() => {
    refreshData();
    getSystemList();
    getGatewayInfo();
    getGatewayMoreParams();
    getOduInfoMore();
  }, []);

  useEffect(() => {
    if (gatewayInfo || gatewayState) {
      setResult({...gatewayInfo, ...gatewayState});
    }
  }, [gatewayInfo, gatewayState]);

  // 获取当前标签页对应的数据
  const getCurrentParamsData = () => {
    const tabKey =
      activeTab === 0 ? 'all' : activeTab === 1 ? 'afterSale' : 'pointCheck';
    const typeKey = selectedTab === 0 ? 'system' : 'odu';

    return paramsData[tabKey]?.[typeKey] || [];
  };

  // 获取数据显示函数
  const getDisplayValueFunction = () => {
    if (selectedTab === 0) {
      return getStrNameSystem1;
    } else if (selectedTab === 2) {
      return getStrNameSystem3;
    }
    return getStrNameSystem1;
  };

  const getMenu = (triggerProps, name, num) => (
    <Pressable {...triggerProps}>
      <HStack>
        <Center>
          <Text
            style={{
              ...styles.MenuText,
              color: selectedTab === num ? '#0064D1' : 'rgba(107, 117, 131, 1)',
            }}>
            {name}
          </Text>
        </Center>
        <Center ml={2}>
          <Down
            color={selectedTab === num ? '#0064D1' : 'rgba(107, 117, 131, 1)'}
          />
        </Center>
      </HStack>
    </Pressable>
  );

  const [selectVisible, setSelectVisible] = useState(false);
  const [selectData, setSelectData] = useState([]);
  const [selectItem, setSelectItem] = useState('');
  const [heatingMode, setHeatingMode] = useState('');
  const [selectType, setSelectType] = useState('');
  const [tempValue, setTempValue] = useState(15);
  const [tempStep, setTempStep] = useState(1);
  const [tempMax, setTempMax] = useState(100);
  const [tempMin, setTempMin] = useState(0);

  const debouncedSetTempValue = useCallback(
    _.debounce(value => {
      const result = parseFloat(value.toFixed(10));
      setTempValue(Number.isInteger(result) ? Math.round(result) : result);
    }, 300),
    [],
  );

  const getModeTypeIcon = props => {
    return (
      <Pressable {...props}>
        <Box
          h={52}
          minWidth="260"
          mt={1}
          rounded={16}
          backgroundColor="#fff"
          fontSize={16}
          color={'rgba(37, 42, 50, 1)'}
          borderWidth={1}
          borderColor="gray.300">
          <HStack
            ml="1.5"
            justifyContent="space-between"
            alignItems="center"
            h="100%">
            <Center h={52} ml={4}>
              <Text
                style={{
                  fontSize: 16,
                  fontFamily: 'PingFang SC',
                  paddingLeft: 2,
                  color: '#000',
                }}>
                {heatingMode}
              </Text>
            </Center>
            <Center h={52} mr={6}>
              <MaterialCommunityIcons
                name={'chevron-down'}
                color={'#000'}
                size={24}
              />
            </Center>
          </HStack>
        </Box>
      </Pressable>
    );
  };

  const [modelVisible, setModelVisible] = useState(false);

  const getUnitIdu = (item, str) => {
    let selectTypes = item?.configValue && JSON.parse(item?.configValue);
    if (selectTypes) {
      console.log(item);
      if (activeTab === 1 && item?.auth?.toString() !== '2') {
        return '';
      }
      const extractNumericValue = value => {
        if (typeof value === 'string' && !item?.showValue) {
          const match = value.match(/^-?\d+(\.\d+)?/);
          return match ? match[0] : value;
        }
        return value;
      };

      const pureValue = extractNumericValue(str);

      return (
        <Pressable
          onPress={() => {
            setSelectVisible(true);
            setSelectData(item?.cnName);
            setSelectItem(item);
            setHeatingMode(pureValue || '');
            setTempMax(selectTypes?.max_value ?? 35);
            setTempMin(selectTypes?.min_value ?? 15);
            setTempValue(pureValue || selectTypes?.min_value);
            setSelectType(selectTypes?.step ? 'temperature' : 'select');
            setStepValue(JSON.parse(item?.configValue)?.step || 1);
            setUnitValue(item?.unit || '');
          }}>
          <MaterialCommunityIcons
            name={'chevron-right'}
            color={'#000'}
            size={24}
          />
        </Pressable>
      );
    } else {
      return '';
    }
  };

  const [isEditable, setIsEditable] = useState(false);
  const inputRef = useRef(null);

  const handleEdit = () => {
    setIsEditable(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
  };

  const handleBlur = () => {
    setIsEditable(false);
    const valueNum = parseFloat(tempValue);
    if (isNaN(valueNum)) {
      setTempValue('');
      return;
    }
    if (valueNum < tempMin) {
      setTempValue(tempMin);
    } else if (valueNum > tempMax) {
      setTempValue(tempMax);
    } else {
      const result = parseFloat(valueNum.toFixed(10));
      setTempValue(Number.isInteger(result) ? Math.round(result) : result);
    }
  };

  const getSelectDataIdu = item => {
    let selectTypes = item?.configValue && JSON.parse(item?.configValue);
    let selectData = [];
    if (selectTypes) {
      for (let key in selectTypes) {
        selectData.push({
          label: key,
          value: selectTypes[key],
        });
      }
      return selectData;
    }
  };

  const submitCancel = () => {
    setSelectVisible(false);
    setHeatingMode('');
  };

  const submitResult = () => {
    handleBlur();
    if (selectType === 'temperature') {
      if (selectedTab === 2) {
        setResultOdu({
          ...resultOdu,
          [selectItem?.fetchKey]:
            tempValue > tempMax
              ? tempMax
              : tempValue < tempMin
              ? tempMin
              : tempValue,
        });
      } else {
        setResult({
          ...result,
          [selectItem?.fetchKey]:
            tempValue > tempMax
              ? tempMax
              : tempValue < tempMin
              ? tempMin
              : tempValue,
        });
      }
      ChillerControlShadow(
        {
          gatewaySn: gatewayCode.toString(),
          deviceSn: selectedTab === 2 ? selectItemOdu?.Name : 'system',
        },
        `{\\"${selectItem?.fetchKey}\\\": ${
          tempValue > tempMax
            ? tempMax
            : tempValue < tempMin
            ? tempMin
            : tempValue
        }}`,
      );
      submitCancel();
    } else {
      if (selectedTab === 2) {
        setResultOdu({
          ...resultOdu,
          [selectItem?.fetchKey]: JSON.parse(selectItem?.configValue)[
            heatingMode
          ],
        });
      } else {
        setResult({
          ...result,
          [selectItem?.fetchKey]: JSON.parse(selectItem?.configValue)[
            heatingMode
          ],
        });
      }

      ChillerControlShadow(
        {
          gatewaySn: gatewayCode.toString(),
          deviceSn: selectedTab === 2 ? selectItemOdu?.Name : 'system',
        },
        `{\\"${selectItem?.fetchKey}\\\": ${
          JSON.parse(selectItem?.configValue)[heatingMode]
        }}`,
      );
      submitCancel();
    }
  };

  const getSelectData = () => {
    if (selectType === 'select') {
      return (
        <Center>
          <VStack>
            <Text style={styles.SelectTitle}>{selectItem?.cnName}</Text>
            <Menu
              w="250"
              borderRadius={16}
              mt={2}
              mr={'8px'}
              placement="bottom right"
              bg={'rgb(243,243,245)'}
              trigger={triggerProps => getModeTypeIcon(triggerProps)}>
              {getSelectDataIdu(selectItem)?.map((item, index) => {
                return (
                  <Menu.Item
                    my={1}
                    onPress={() => {
                      setHeatingMode(item.label);
                    }}>
                    <HStack justifyContent="space-between" w="100%">
                      <HStack space={2} alignItems="center">
                        <Text style={{color: '#000'}} allowFontScaling={false}>
                          {item.label}
                        </Text>
                      </HStack>
                    </HStack>
                  </Menu.Item>
                );
              })}
            </Menu>
          </VStack>
        </Center>
      );
    } else if (selectType === 'temperature') {
      return (
        <Center>
          <HStack>
            <TextInput
              ref={inputRef}
              style={[
                styles.SelectTitleBig,
                {borderBottomWidth: isEditable ? 1 : 0},
              ]}
              value={tempValue?.toString()}
              onChangeText={text => {
                let numericText = text.replace(/[^0-9.-]/g, '');
                const firstMinusIndex = numericText.indexOf('-');
                if (firstMinusIndex > 0) {
                  numericText =
                    numericText.substring(0, firstMinusIndex) +
                    numericText.substring(firstMinusIndex).replace(/-/g, '');
                }
                const parts = numericText.split('.');
                const cleanValue =
                  parts.length > 1
                    ? parts[0] + '.' + parts.slice(1).join('')
                    : numericText;
                const numValue = parseFloat(cleanValue);
                if (!isNaN(numValue)) {
                  setTempValue(numValue);
                } else if (cleanValue === '' || cleanValue === '-') {
                  setTempValue('');
                }
              }}
              editable={isEditable}
              onBlur={handleBlur}
              onSubmitEditing={handleBlur}
            />
            <Text style={styles.SelectTitleBig}>{UnitValue}</Text>
          </HStack>
          <Pressable
            style={{position: 'absolute', right: 20, top: 30}}
            onPress={() => {
              handleEdit();
            }}>
            <EditIcon style={styles.deviceIcons} color={'#6B7583'} />
          </Pressable>
          <Center ml={4} mr={4} mt={-2}>
            <HStack my={'20px'}>
              <Pressable
                onPress={() => {
                  const result = parseFloat(
                    (parseFloat(tempValue) - parseFloat(StepValue)).toFixed(10),
                  );
                  if (result < tempMin) {
                    setTempValue(tempMin);
                  } else {
                    setTempValue(
                      Number.isInteger(result) ? Math.round(result) : result,
                    );
                  }
                }}>
                <Minus style={styles.avatarImage} color={'#141923'} />
              </Pressable>
              <Box flex={1} px={2}>
                <Slider
                  value={
                    tempValue < tempMin || tempValue == ''
                      ? tempMin
                      : tempValue > tempMax
                      ? tempMax
                      : tempValue
                  }
                  onValueChange={value => {
                    debouncedSetTempValue(value[0]);
                  }}
                  minimumTrackTintColor={'rgba(82, 121, 255, 1)'}
                  maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                  thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                  thumbStyle={{
                    borderColor: 'rgba(82, 121, 255, 1)',
                    borderStyle: 'solid',
                    borderWidth: 1,
                  }}
                  trackStyle={{height: 8, borderRadius: 360}}
                  step={StepValue}
                  maximumValue={tempMax}
                  minimumValue={tempMin}
                  renderAboveThumbComponent={(index, value) => {
                    return (
                      <Box
                        style={{
                          transform: [
                            {translateX: value === 0 ? -20.8 : -17.8},
                            {translateY: 8},
                          ],
                        }}
                      />
                    );
                  }}
                />
              </Box>
              <Pressable
                onPress={() => {
                  const result = parseFloat(
                    (parseFloat(tempValue) + parseFloat(StepValue)).toFixed(10),
                  );
                  if (result > tempMax) {
                    setTempValue(tempMax);
                  } else {
                    setTempValue(
                      Number.isInteger(result) ? Math.round(result) : result,
                    );
                  }
                }}>
                <Plus style={styles.avatarImage} color={'#141923'} />
              </Pressable>
            </HStack>
          </Center>
        </Center>
      );
    }
  };

  function normalizeValues(obj) {
    const result = {};
    Object.entries(obj).forEach(([key, value]) => {
      result[key] =
        typeof value === 'object' && value !== null
          ? JSON.stringify(value)
          : value;
    });
    return result;
  }

  const getOduInfo = item => {
    const oduInfo = oduInfoMore?.find(odu => odu.logicCode === item.oduName);
    setSelectItemOdu({SnCode: gatewayCode, Name: item.oduName});
    oduStateQuery(gatewayCode, item.oduName).then(res => {
      if (res?.data?.oduStateQueryAll?.extra_info) {
        let extraInfoObj = {};
        try {
          extraInfoObj = normalizeValues(
            JSON.parse(res?.data?.oduStateQueryAll?.extra_info || '{}'),
          );
        } catch (e) {
          console.warn('extra_info 解析失败:', e);
        }
        setResultOdu({
          ...JSON.parse(oduInfo?.extraInfoStr),
          ...extraInfoObj,
        });
      } else {
        setResultOdu({...JSON.parse(oduInfo?.extraInfoStr), ...{}});
      }
    });
  };

  const getActive = item => {
    setActiveTab(item);
    setResult({...gatewayInfo, ...gatewayState});
    setSelectedTab(0);
    setSelectItemOdu({});
  };

  const [oduData, setOduData] = useState([]);
  const getState = item => {
    if (item?.odu_mode?.toString() === '-1') {
      return {color: 'rgb(153,157,159)', text: '离线'};
    } else {
      return {color: 'rgb(42,134,44)', text: '运行'};
    }
    // return { color: 'rgb(17,87,253)', text: '待机' };
  };

  useEffect(() => {
    atwOduListStatus(gatewayCode)
      .then(res => {
        if (res?.extensions.success) {
          setOduData(res?.data?.oduStateInfoOfAtw?.oduStates);
        }
      })
      .catch(e => {
        console.log(e.extensions.errors, '11112222');
      });
  }, []);

  const formatValue = value => {
    if (!isNaN(value) && value !== null && value !== '') {
      return String(Number(value));
    }
    return value;
  };

  const getStrNameSystem1 = item => {
    let value;
    if (item?.showValue) {
      value =
        JSON.parse(item?.showValue)[result[`${item?.fetchKey}`]] ??
        result[item?.fetchKey];
    } else {
      value = result[item?.fetchKey];
    }
    return value !== undefined
      ? `${formatValue(value)}${item?.unit || ''}`
      : value;
  };

  const getStrNameSystem3 = item => {
    let value;
    if (item?.showValue) {
      value =
        JSON.parse(item?.showValue)[resultOdu[`${item?.fetchKey}`]] ??
        resultOdu[item?.fetchKey];
    } else {
      value = resultOdu[item?.fetchKey];
    }
    return value !== undefined
      ? `${formatValue(value)}${item?.unit || ''}`
      : value;
  };

  // 获取过滤后的数据
  const getFilteredData = () => {
    const currentData = getCurrentParamsData();

    return currentData
      .filter(item => {
        if (searchWord === '') {
          return true;
        }
        return item.cnName?.toLowerCase().includes(searchWord?.toLowerCase());
      })
      .map(item => ({
        ...item,
        type: selectedTab === 0 ? 'system1' : 'system3',
      }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.view}>
        <View style={styles.navBar}>
          <View style={styles.navBarSmall}>
            <HStack justifyContent="center">
              <View style={styles.navBarcontrols}>
                <View style={styles.view1}>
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
                </View>
              </View>
              <Center flex={2}>
                <Text style={styles.titleTypo}>设备参数</Text>
              </Center>
              <Box flex={1} />
            </HStack>
          </View>
        </View>
        <View style={styles.toast}>
          <FormControl style={{marginTop: 8}}>
            <Input
              h={52}
              type="text"
              variant="rounded"
              rounded={16}
              backgroundColor="#fff"
              placeholder="搜索..."
              _focus={{
                borderColor: '#002EFF',
              }}
              _input={{
                fontSize: 16,
                fontFamily: 'PingFang SC',
                color: '#a1a09f',
                paddingLeft: 4,
              }}
              value={inputValue}
              onChangeText={text => {
                setInputValue(text);
                changeTemp(text);
                if (text.trim() === '') {
                  setSearchWord('');
                }
              }}
              InputLeftElement={
                <Icon as={<SearchIg />} size={6} ml="4" color="muted.400" />
              }
            />
            <FormControl.ErrorMessage>
              Something is wrong.
            </FormControl.ErrorMessage>
          </FormControl>
        </View>
        <View style={styles.toast2}>
          <Pressable
            onPress={() => {
              refreshData();
            }}>
            <HStack pl={5} mt={-5} mb={5}>
              <Text style={{color: '#0064D1'}}>数据更新时间:{getTime()}</Text>
              <Center ml={1} mt={1}>
                <Refresh />
              </Center>
            </HStack>
          </Pressable>
          <HStack px={4} py={2} justifyContent="space-around" w={'45%'} mb={4}>
            {tabs.map((tab, index) => (
              <Pressable key={index} onPress={() => getActive(index)} flex={1}>
                <Box
                  alignItems="center"
                  pb={2}
                  borderBottomWidth={2}
                  borderBottomColor={
                    activeTab === index ? '#002EFF' : 'transparent'
                  }>
                  <Text
                    style={{
                      fontSize: 14,
                      color: activeTab === index ? '#141923' : '#6B7583',
                    }}>
                    {tab}
                  </Text>
                </Box>
              </Pressable>
            ))}
          </HStack>

          {/* System/ODU 切换菜单 - 对所有标签页都显示 */}
          <HStack space={4} pl={5} mb={3}>
            {/* System 选项 - 对所有标签页都显示 */}
            <HStack>
              <Pressable
                onPress={() => {
                  setResult({...gatewayInfo, ...gatewayState});
                  setSelectItemOdu({});
                  setSelectedTab(0);
                }}>
                <Center>
                  <Text
                    style={{
                      ...styles.MenuText,
                      color:
                        selectedTab === 0
                          ? '#0064D1'
                          : 'rgba(107, 117, 131, 1)',
                    }}>
                    {'System'}
                  </Text>
                </Center>
              </Pressable>
            </HStack>

            {/* ODU 下拉菜单 - 对所有标签页都显示 */}
            <Menu
              w="144"
              borderRadius={16}
              mt={2}
              bg={'rgba(248, 250, 252, 1)'}
              trigger={triggerProps => getMenu(triggerProps, 'ODU', 2)}>
              {oduData.length > 0 ? (
                oduData.map((item, index) => {
                  return (
                    <Menu.Item
                      key={item?.oduName}
                      borderRadius={12}
                      _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                      onPress={() => {
                        getOduInfo(item);
                        setSelectedTab(2);
                      }}>
                      <HStack justifyContent={'space-between'} w={'100px'}>
                        <Box
                          style={{
                            height: 8,
                            width: 8,
                            marginTop: 6,
                            backgroundColor: getState(item).color,
                            borderRadius: 999,
                          }}
                        />
                        <Text style={{color: 'rgba(37, 42, 50, 1)'}}>
                          {item?.oduName}
                        </Text>
                        {selectItemOdu?.Name === item?.oduName && (
                          <Center>
                            <Current />
                          </Center>
                        )}
                      </HStack>
                    </Menu.Item>
                  );
                })
              ) : (
                <Menu.Item
                  borderRadius={12}
                  _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}>
                  暂无信息
                </Menu.Item>
              )}
            </Menu>
          </HStack>

          {spinVisible && <Spinner />}

          {/* 使用重构后的数据渲染 */}
          <FlatList
            key={`${activeTab}-${selectedTab}`}
            data={getFilteredData()}
            keyExtractor={(item, index) => item.fetchKey || `item-${index}`}
            renderItem={({item}) => (
              <HStack
                w="100%"
                justifyContent="space-between"
                paddingLeft="20px"
                paddingRight="20px">
                <Center minH={6} rounded="12" flex={1}>
                  <HStack
                    w="100%"
                    alignItems="center"
                    justifyContent="space-between">
                    <Center flex={3}>
                      <Text style={styles.zoneLabel}>{item?.cnName}</Text>
                    </Center>
                    <Box flex={3} pl={2}>
                      <Text
                        style={{
                          ...styles.zoneLabel,
                          textAlign: 'left',
                          width: '100%',
                          color: '#6B7583',
                        }}>
                        {selectedTab === 0
                          ? getStrNameSystem1(item)
                          : getStrNameSystem3(item)}
                      </Text>
                    </Box>
                    <HStack flex={1} justifyContent="flex-end" pr={-4}>
                      <Text
                        style={{
                          ...styles.zoneLabel,
                          textAlign: 'right',
                          color: 'rgba(107, 117, 131, 1)',
                        }}>
                        {getUnitIdu(
                          item,
                          selectedTab === 0
                            ? getStrNameSystem1(item)
                            : getStrNameSystem3(item),
                        )}
                      </Text>
                    </HStack>
                  </HStack>
                  <HStack>
                    <View style={styles.lineView} />
                  </HStack>
                </Center>
              </HStack>
            )}
            contentContainerStyle={{
              paddingBottom: 100,
              alignItems: 'center',
              flexGrow: 1,
            }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              !spinVisible && (
                <Box py={8}>
                  <Text style={{color: '#6B7583'}}>暂无数据</Text>
                </Box>
              )
            }
          />

          <Box h={50} />

          {/* 模态框等剩余代码保持不变 */}
          {selectVisible && (
            <Modal
              isOpen={selectVisible}
              onClose={() => setSelectVisible(false)}
              _backdrop={{bg: 'transparent'}}>
              <Modal.Content
                maxWidth="400px"
                bg={'rgba(248, 250, 252, 1)'}
                borderRadius={20}>
                <Flex direction="row" mt={5} px={5} alignItems="center">
                  <Box flex={0.1}>
                    <Pressable onPress={() => setSelectVisible(false)}>
                      <MaterialCommunityIcons
                        name={'close'}
                        color={'#000'}
                        size={24}
                      />
                    </Pressable>
                  </Box>
                  <Box flex={1} px={2}>
                    <Text
                      style={[
                        styles.ModalTitle,
                        {textAlign: 'center', flexWrap: 'wrap'},
                      ]}
                      numberOfLines={0}>
                      {selectData}
                    </Text>
                  </Box>
                  <Box flex={0.1} />
                </Flex>
                <Modal.Body>{getSelectData()}</Modal.Body>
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
                        submitCancel();
                      }}>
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
                      onPress={() => {
                        submitResult();
                      }}>
                      <Center>
                        <Text style={styles.ModalSubmitText}>保存</Text>
                      </Center>
                    </Button>
                  </HStack>
                </Center>
              </Modal.Content>
            </Modal>
          )}
        </View>
      </View>
      {selectVisible && (
        <BlurView
          style={styles.absolute}
          blurType="light"
          blurAmount={5}
          reducedTransparencyFallbackColor="white"
        />
      )}

      <Modal isOpen={modelVisible} size="lg" _backdrop={{bg: '#000'}}>
        <Modal.Content maxWidth="300" borderRadius={20}>
          <Modal.Body>
            <Flex direction="column" mt={5} px={2}>
              <Center>
                <IconNotication />
              </Center>
              <Center flex={1} mt={2}>
                <Text allowFontScaling={false} style={styles.ModalTitle}>
                  注意
                </Text>
              </Center>
              <Center flex={2} mt={1}>
                <Text allowFontScaling={false} style={styles.ModalTitleSmall}>
                  {'操作频繁,请稍后再试'}
                </Text>
              </Center>
              <Box flex={0.5} />
              <Button
                style={{width: '100%', height: 46}}
                mt={4}
                bg={'rgba(229, 31, 28, 1)'}
                _pressed={{bg: 'rgba(229, 31, 28, .8)'}}
                rounded={'full'}
                onPress={() => setModelVisible(false)}>
                <Center>
                  <Text
                    allowFontScaling={false}
                    style={styles.ModalTitleSmallButton}>
                    确定
                  </Text>
                </Center>
              </Button>
            </Flex>
          </Modal.Body>
        </Modal.Content>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  MenuText: {
    color: 'rgba(107, 117, 131, 1)',
    fontSize: 14,
    fontWeight: '600',
  },
  lineView: {
    borderStyle: 'solid',
    borderColor: '#e3e8ef',
    borderTopWidth: 1,
    flex: 1,
    width: '100%',
    height: 1,
    marginTop: 2,
  },
  zoneLabel: {
    alignSelf: 'stretch',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'left',
  },
  deviceIcons: {
    flex: 1,
    width: '100%',
    height: 32,
    overflow: 'hidden',
  },
  avatarImage: {
    width: 18,
    height: 18,
  },
  ModalSubmitText: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
  },
  ModalTitle: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000',
  },
  ModalTitleSmall: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#000',
    alignContent: 'center',
    textAlign: 'center',
  },
  ModalTitleSmallButton: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#fff',
    alignContent: 'center',
    textAlign: 'center',
  },
  SelectTitle: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 10,
  },
  SelectTitleBig: {
    color: 'rgba(20, 25, 35, 1)',
    fontSize: 36,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 10,
  },
  ModalCancelText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
  },
  toast: {
    top: 53,
    flexDirection: 'row',
    alignItems: 'center',
    width: 'auto',
    left: 20,
    right: 20,
    position: 'absolute',
  },
  toast2: {
    top: 140,
    maxHeight: 750,
    // flexDirection: "row",
    // alignItems: "center",
    // width: 'auto',
    // left: 0,
    // position: "absolute"
  },
  absolute: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    right: 0,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  titleTypo: {
    color: '#141923',
    fontFamily: 'PingFang SC',
    lineHeight: 24,
    fontWeight: '600',
    fontSize: 16,
  },
  navBar: {
    paddingBottom: 16,
    width: '100%',
    left: 0,
    top: 0,
    position: 'absolute',
  },
  view1: {
    padding: 8,
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  navBarcontrols: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  navBarSmall: {
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    zIndex: 3,
    top: 10,
    paddingVertical: 2,
    alignItems: 'center',
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  view: {
    backgroundColor: '#fbfbfb',
    width: '100%',
    height: 852,
    flex: 1,
  },
});

export default UpdateTeachAtw;
