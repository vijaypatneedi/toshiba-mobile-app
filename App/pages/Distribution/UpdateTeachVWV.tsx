import React, {useEffect, useRef, useState} from 'react';
import {
  StyleSheet,
  View,
 
  Image,
  Pressable,
  SafeAreaView,
  Dimensions,
  TextInput,
} from 'react-native';
import Text from '../../utils/Text';
import {
  Box,
  Center,
  HStack,
  Input,
  ScrollView,
  VStack,
  FormControl,
  Icon,
  Spinner,
  Menu,
  Modal,
  Flex,
  Button,
  Spacer,

} from 'native-base';
import {useNavigation} from '@react-navigation/native';
import IconPng from '../../static/image/Icon.png';
import SearchIg from '../../static/svg/search-lg.svg';
import {appMaintainerEntry} from '../../services/test/appScenes';
import {useSelector} from 'react-redux';
import {DATA_UNIT, KEY_TO_SYSTEM_CN, KEY_TO_SYSTEM_CN_Unit, KEY_TO_SYSTEM_CN_Unit_title, KEY_TO_SYSTEM_SH_CN, M_IDU_DATA_ID, M_IDU_DATA_ID_VWV_CH, M_IDU_DATA_ID_VWV_CH_Unit, M_ODU_DATA_ID, M_ODU_DATA_ID_VWV_CH} from '../../utils/util';
import Down from './Image/Down.svg';
import Current from './Image/Current.svg';
import Refresh from './Image/Refresh.svg';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { appGatewayFetch, gatewayStateInfoGet, iduStateOne, iduStateOneV2, oduStateQuery } from '../../services/Home/Home';
import { Switch } from 'react-native';
import AntdLikeSwitch from './AntdLikeSwitch';
import { BlurView } from '@react-native-community/blur';
import Minus from '../HomeScreen/icon/Minus.svg';
import Plus from '../HomeScreen/icon/Plus.svg';
import {Slider} from '@miblanchard/react-native-slider';
import EditIcon from '../../static/svg/EditIcon.svg';
import { ChillerControlShadow } from '../../services/Home/Home';

const UpdateTeachVWV: React.FC = () => {
  const tabs = ['全部', '售后'];
  const navigation = useNavigation();

  const {gatewayCode} = useSelector(state => state.Distribution);
  const {homeScreenList} = useSelector(state => state.Control);
  const [systemResult, setSystemResult] = useState({});
  const [iduResult, setIduResult] = useState([]);
  const [oduResult, setOduResult] = useState([]);
  const [result, setResult] = useState({});
  const [selectedTab, setSelectedTab] = useState(0); //0system 1idu 2odu
  const [activeTab, setActiveTab] = useState(0);
  const [selectIdu,setSelectIdu] = useState([]);
  const [selectIduFan,setSelectIduFan] = useState(false);
  const [searchWord, setSearchWord] = useState('');
  const [spinVisible, setSpinVisible] = useState(false);
  const [inoutValue,setInoutValue] = useState();
  const [updateTime, setUpdateTime] = useState({
    gatewayUpdateTime: '',
    iduUpdateTime: '',
    oduUpdateTime: '',
  });

  const [gatewayState,setGatewayState] = useState();
  const [gatewayInfo,setGatewayInfo] = useState();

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
         
          setSelectIdu(['system'])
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

  const getSystemList =()=>{
    gatewayStateInfoGet(gatewayCode).then(res=>{
      console.log('getSystemList',res?.data?.gatewayStateInfoGet?.extra_info);
      
      if(res?.data?.gatewayStateInfoGet?.extra_info){ // 如果extra_info存在，则解析为对象a
        setGatewayState(JSON.parse(res?.data?.gatewayStateInfoGet?.extra_info))
      }else{
        setGatewayState({})
      }
    })
  }

  const getGatewayInfo = () => {
  appGatewayFetch(gatewayCode).then(res => {
    const extraStr = res?.data?.appGatewayFetch?.extraInfoStr;

    if (extraStr) {
     
      const rawInfo = JSON.parse(extraStr);
      const cleanedInfo = {};

      Object.keys(rawInfo).forEach(key => {
        const newKey = key.startsWith('system/') ? key.replace('system/', '') : key;
        cleanedInfo[newKey] = rawInfo[key];
      });

      setGatewayInfo(cleanedInfo);
    } else {
      setGatewayInfo({});
    }
  });
};


  useEffect(() => {
    refreshData();
    // 获取system参数 --gateway-state
    getSystemList();
    // 获取system参数 --gateway-info
    getGatewayInfo();
  }, []);

  useEffect(() => {
    if (gatewayInfo || gatewayState) {
      setResult({...gatewayInfo, ...gatewayState});
    }
  }, [gatewayInfo, gatewayState]);

  const getMenu = (triggerProps, name, num) => (
    <Pressable {...triggerProps}>
      <HStack>
        <Center>
          <Text
            style={{
              ...styles.MenuText,
              color:
                selectedTab === num
                  ? 'rgba(0, 46, 255, 1)'
                  : 'rgba(107, 117, 131, 1)',
            }}>
            {name}
          </Text>
        </Center>
        <Center ml={2}>
          <Down
            color={
              selectedTab === num
                ? 'rgba(0, 46, 255, 1)'
                : 'rgba(107, 117, 131, 1)'
            }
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
  const [tempValue, setTempValue] = useState(20);
  const [tempStep, setTempStep] = useState(1);
  const [tempMax, setTempMax] = useState(35);
  const [tempMin, setTempMin] = useState(15);
  const [selectSelectValue,setSelectSelectValue] = useState();
  const [selectSelectItem,setSelectSelectItem] = useState(false);

  const getUnit = (item,str)=>{
    if(KEY_TO_SYSTEM_CN_Unit[item] === 'switch'){
      return <AntdLikeSwitch
        checked={result[item] == '1'}
        onChange={c => switchContrl(item, c)}
        color="rgba(229, 31, 28, 1)"   // 开启时红色
      />
    }else if(KEY_TO_SYSTEM_CN_Unit[item] === 'select' || KEY_TO_SYSTEM_CN_Unit[item] === 'temperature' || KEY_TO_SYSTEM_CN_Unit[item] === 'input' || KEY_TO_SYSTEM_CN_Unit[item] === 'selectObject'){
      return <Pressable
      onPress={() => {
         // 打开选择界面
         
         
         setSelectVisible(true);
         setSelectData(KEY_TO_SYSTEM_CN[item]);
         setSelectItem(item);
         setSelectType(KEY_TO_SYSTEM_CN_Unit[item]);
         setTempValue(str || (item === 'S_cool'?12:item === 'S_heat'?40:tempValue))
         setTempMax(item === 'S_cool'?25:item === 'S_heat'?55:(item === 'idu_cnt')?128:item === 'mb_addr' ?254:35)
         setTempMin(item === 'S_cool'?5:(item === 'mb_addr' || item === 'idu_cnt')?1:15)
         setHeatingMode(getStrNameSystem(item,str))
      }}>
       <MaterialCommunityIcons
          name={'chevron-right'}
          color={'#000'}
          size={24}
        />
    </Pressable>;
    }else{
      return '';
    }
  }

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
                borderWidth={1} // 设置边框宽度
                borderColor="gray.300" // 设置边框颜色为灰色
            >
                <HStack ml="1.5" justifyContent="space-between" alignItems="center" h="100%">
                    <Center h={52} ml={4}>
                        <Text style={{
                            fontSize: 16,
                            fontFamily: 'PingFang SC',
                            paddingLeft: 2,
                            color:'#000'
                        }}>
                            {heatingMode} {/* 显示电加热模式 */}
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

const switchContrl = (item,c)=>{
  console.log("1",item,c);
  
    setResult({...result, [item]: c?'1':'0'});
    ChillerControlShadow({
        gatewaySn: gatewayCode.toString(),
        deviceSn: selectIdu.join(','),
  },`{\\"${item}\\\": ${c?'1':'0'}}`);
}

//idu的控制
const getUnitIdu = (item,str)=>{
  if(M_IDU_DATA_ID_VWV_CH_Unit[item] === 'switch'){
    return <AntdLikeSwitch
        checked={result[item] == '1'}
        onChange={c => switchContrl(item, c)}
        color="rgba(229, 31, 28, 1)"   // 开启时红色
      /> 
  }else if(M_IDU_DATA_ID_VWV_CH_Unit[item] === 'select' ||M_IDU_DATA_ID_VWV_CH_Unit[item] === 'temperature' || M_IDU_DATA_ID_VWV_CH_Unit[item] === 'input'){
    return <Pressable
    onPress={() => {
       // 打开选择界面
       console.log(item,M_IDU_DATA_ID_VWV_CH[item],M_IDU_DATA_ID_VWV_CH_Unit[item],str);
       
       setSelectVisible(true);
       setSelectData(M_IDU_DATA_ID_VWV_CH[item]);
       setSelectItem(item);
       setSelectType(M_IDU_DATA_ID_VWV_CH_Unit[item]);
       setTempMax(35)
       setTempMin(15)
       setTempValue(str || tempValue)
       setInoutValue(str)
       setHeatingMode(getStrName(item,str))
    }}>
     <MaterialCommunityIcons
        name={'chevron-right'}
        color={'#000'}
        size={24}
      />
  </Pressable>;
  }else if(M_IDU_DATA_ID_VWV_CH_Unit[item] === 'selectMutli'){
    return <Pressable
    onPress={() => {
       // 打开选择界面
       console.log(item,M_IDU_DATA_ID_VWV_CH[item],M_IDU_DATA_ID_VWV_CH_Unit[item],str);
       
       setSelectVisible(true);
       // 添加空值检查，确保不会因为null或undefined导致错误
       setSelectData(M_IDU_DATA_ID_VWV_CH[item] || {});
       setSelectItem(item || '');
       setSelectType(M_IDU_DATA_ID_VWV_CH_Unit[item] || '');
       setTempMax(selectIduFan?71:3)
       setTempMin(0)
       // 安全地处理str和parseInt操作
       let result = 0;
       if (selectIduFan && str && typeof str === 'string') {
         const parsedInt = parseInt(str);
         if (!isNaN(parsedInt)) {
           result = parsedInt - 29;
         }
       } else if (str && typeof str === 'string') {
         const parsedInt = parseInt(str);
         if (!isNaN(parsedInt)) {
           result = parsedInt;
         }
       }
       setTempValue(result);
       setInoutValue(str)
    }}>
     <MaterialCommunityIcons
        name={'chevron-right'}
        color={'#000'}
        size={24}
      />
  </Pressable>;
  }
  else{
    return '';
  }
}
  const famV2 = ['自动',
    '高',
    '中',
    '低'
  ]
const getSelectDataIdu = (item)=>{
  if(item === 'I_mode'){
    return [
      {
        label: '制冷',
        value: '0'
      },
      {
        label: '制热',
        value: '1'
      },
      {
        label: '送风',
        value: '2'
      },
      {
        label: '除湿',
        value: '3'
      },
      {
        label: '地暖',
        value: '4'
      },
      {
        label: '制热+地暖',
        value: '5'
      }
    ]
  }else if(item === 'I_fan'){
    return [
      {
        label: '自动',
        value: '0'
      },
      {
        label: '高',
        value: '1'
      },
      {
        label: '中',
        value: '2'
      },
      {
        label: '低',
        value: '3'
      },
      {
        label: '直流',
        value: '4'
      },
    ]
  }else if(item === 'lock_R'){
    return [
      {
        label: '锁定',
        value: '1'
      },
      {
        label: '取消锁定',
        value: '0'
      },
    ]
  }else if(item === 'I_sterilize'){
    return [
      {
        label: '自动除菌',
        value: '1'
      },
      {
        label: '不自动除菌',
        value: '0'
      },
    ]
  }else if(item === 'heat_opt'){
    return [
      {
        label: '无第三方热源',
        value: '0'
      },
      {
        label: '热泵优先',
        value: '1'
      },
      {
        label: '锅炉优先',
        value: '2'
      },
      {
        label: '能源管理',
        value: '3'
      },
    ]
  }else if(item === 'gas_boiler'){
    return [
      {
        label: '不操作',
        value: '0'
      },
      {
        label: '开启',
        value: '1'
      },
      {
        label: '关闭',
        value: '2'
      },
    ]
  }else if(item === 'mb_band' || item === 'en_2pump'){
    return [
      {
        label: '0',
        value: '0'
      },
      {
        label: '1',
        value: '1'
      },
      {
        label: '2',
        value: '2'
      },
      {
        label: '3',
        value: '3'
      },
    ]
  }else if(item === 'en_coexst'){
    return [
      {
        label: '0',
        value: '0'
      },
     
      {
        label: '2',
        value: '2'
      },
      
    ]
  }else if(item === 'S_set_mode'){
    return [
      {
        label: '制冷',
        value: '0'
      },
     
      {
        label: '制热',
        value: '1'
      },
      
    ]
  }else if(item === 'S_wt'){
    return [
      {
        label: '出水',
        value: '0'
      },
     
      {
        label: '进水',
        value: '1'
      },
      
    ]
  }else if(item === 'S_set_alm'){
    return [
      {
        label: '不操作',
        value: '0'
      },
     
      {
        label: '复位报警',
        value: '1'
      },
      
    ]
  }
}
const [isEditable, setIsEditable] = useState(false);
  const inputRef = useRef(null);

  const handleEdit = () => {
    setIsEditable(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100); // 等待渲染完成再聚焦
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
      setTempValue(valueNum);
    }
  };
  const getSelectData = ()=>{
    if(selectType === 'select'){
      return   <Center>
      <VStack>
          <Text style={styles.SelectTitle}>{KEY_TO_SYSTEM_CN_Unit_title[selectItem]}</Text>
          <Menu
              w="250"
              borderRadius={16}
              mt={2}
              mr={'8px'}
              placement="bottom right"
              bg={'rgb(243,243,245)'}
              trigger={triggerProps => getModeTypeIcon(triggerProps)}>
                {
                  getSelectDataIdu(selectItem)?.map((item,index)=>{
                    return (
                      <Menu.Item
                      my={1}
                      onPress={() => {
                          setHeatingMode(item.label); // 保存选择
                          setSelectSelectValue(item.value)
                      }}>
                      <HStack justifyContent="space-between" w="100%">
                          {/* 左侧内容：getHQLS 和 item 左右排列 */}
                          <HStack space={2} alignItems="center">
                              <Text style={{color:'#000'}} allowFontScaling={false}>{item.label}</Text>
                          </HStack>
                      </HStack>
                  </Menu.Item>
                    )
                  })
                }
          </Menu>
      </VStack>
  </Center>;
    }else if(selectType === 'selectMutli' ){
      
      return <Center>
        
        <Text style={styles.SelectTitleBig}>{ selectIduFan && tempValue ? (tempValue+29):famV2[tempValue]}</Text>
        
        <Center  ml={4} mr={4} mt={-2} >
            <HStack my={'20px'}> 
                <Pressable
                  onPress={() => {
                    
                      const result = parseFloat(tempValue) - tempStep;
                      if(result<tempMin){
                        setTempValue(tempMin);
                      }else{
                        setTempValue(result);
                      }
                    
                    
                    
                  }}>
                    <Minus style={styles.avatarImage} color={ '#141923'} />
                </Pressable>
                    <Box flex={1} px={2} >
                        <Slider
                            value={tempValue}
                            onValueChange={value => {
                              setTempValue(value[0])
                            }}
                            minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
                            maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                            thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                            thumbStyle={{
                                borderColor:'rgba(229, 31, 28, 1)',
                                borderStyle: 'solid',
                                borderWidth: 1,
                            }}
                            trackStyle={{height: 8, borderRadius: 360}}
                            step={1}
                            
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
                                }}>
                            
                                </Box>
                            );
                            }}
                        />
                        
                    </Box>
                <Pressable
                    onPress={() => {
                      
                        const result = parseFloat(tempValue) + tempStep;
                        if(result>tempMax){
                          setTempValue(tempMax)
                        }else{
                          setTempValue(result);
                        }
                      
                    
                    }}>
                  <Plus style={styles.avatarImage} color={ '#141923'} />
                </Pressable>
            </HStack>
        </Center>
      </Center>
    }else if(selectType === 'temperature'){
      
      return <Center>
        <TextInput
            ref={inputRef}
            style={[styles.SelectTitleBig, { borderBottomWidth: isEditable ? 1 : 0 ,textAlign: 'right'}]}
            value={tempValue?.toString()}
            onChangeText={(text)=>{
              const numericText = text.replace(/[^0-9]/g, '');

              setTempValue(numericText);
            
              }}
            editable={isEditable}
            onBlur={handleBlur}
            onSubmitEditing={handleBlur}
            selection={tempValue ? { start: tempValue.toString().length, end: tempValue.toString().length } : { start: 0, end: 0 }}
            // 当组件挂载或值变化时，手动将光标移至末尾
            onLayout={() => {
              if (inputRef.current && tempValue) {
                const length = tempValue.toString().length;
                inputRef.current.setSelection(length, length);
              }
            }}
          />
        {/* <Text style={styles.SelectTitleBig}>{tempValue}°{'C'}</Text> */}
        <Pressable style={{position: 'absolute', right: 20, top: 30}} onPress={()=>{handleEdit()}}>
          <EditIcon
              style={styles.deviceIcons}
              color={'#6B7583'}
            />
        </Pressable>
        <Center  ml={4} mr={4} mt={-2} >
            <HStack my={'20px'}> 
                <Pressable
                  onPress={() => {
                    
                      const result = parseFloat(tempValue) - tempStep;
                      if(result<tempMin){
                        setTempValue(tempMin);
                      }else{
                        setTempValue(result);
                      }
                    
                    
                    
                  }}>
                    <Minus style={styles.avatarImage} color={ '#141923'} />
                </Pressable>
                    <Box flex={1} px={2} >
                        <Slider
                            value={tempValue}
                            onValueChange={value => {
                              setTempValue(value[0])
                            }}
                            minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
                            maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                            thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                            thumbStyle={{
                                borderColor:'rgba(229, 31, 28, 1)',
                                borderStyle: 'solid',
                                borderWidth: 1,
                            }}
                            trackStyle={{height: 8, borderRadius: 360}}
                            step={1}
                            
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
                                }}>
                            
                                </Box>
                            );
                            }}
                        />
                        
                    </Box>
                <Pressable
                    onPress={() => {
                      
                        const result = parseFloat(tempValue) + tempStep;
                        if(result>tempMax){
                          setTempValue(tempMax)
                        }else{
                          setTempValue(result);
                        }
                      
                    
                    }}>
                  <Plus style={styles.avatarImage} color={ '#141923'} />
                </Pressable>
            </HStack>
        </Center>
      </Center>
    }
    else if(selectType === 'input'){
      return   <Center>
        <Box w="100%" >
          <Text style={styles.SelectTitle}>{KEY_TO_SYSTEM_CN_Unit_title[selectItem]}</Text>
        </Box>
        <Box w="100%" alignItems="center" justifyContent="center">
       
      <Input
                h={52}
                type="text"
                variant="rounded"
                rounded={16}
                backgroundColor="#fff"
                placeholder={`请输入${selectData}`}
                value={inoutValue}
                onChangeText={(text)=>setInoutValue(text)}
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
        </Box>
      </Center>
    }else if(selectType === 'selectObject'){
      return <Center>
        <Box w="100%" pl={4}>
          <Text style={styles.SelectTitle}>{KEY_TO_SYSTEM_CN_Unit_title[selectItem]}</Text>
        </Box>
        <Box w="100%" alignItems="center" justifyContent="center" p={4}>
          <HStack space={2} alignItems="center">
            <Input
              h={60}
              w={70}
              type="text"
              variant="rounded"
              rounded={16}
              backgroundColor="#fff"
              textAlign="center"
              value={tempValue.toString()}
              onChangeText={value => {
                const numValue = parseInt(value) || 0;
                if(numValue>tempMax){
                  setTempValue(tempMax)
                }else if(numValue<tempMin){
                  setTempMin(tempMin)
                }else{
                  setTempValue(numValue);
                }
             
              }}
              _focus={{
                borderColor: '#002EFF',
              }}
              _input={{
                fontSize: 18,
                fontFamily: 'PingFang SC',
                color: '#000',
              }}
            />
            <Text style={{color: '#6B7583', fontSize: 16}}>台</Text>
          </HStack>
        </Box>
        <Center ml={4} mr={4} mt={-2}>
          <HStack my={'20px'}> 
            <Pressable
              onPress={() => {
                const result = parseFloat(tempValue) - tempStep;
                if(result<tempMin){
                  setTempValue(tempMin)
                }else{
                  setTempValue(result);
                }
              
              }}>
              <Minus style={styles.avatarImage} color={'#141923'} />
            </Pressable>
            <Box flex={1} px={2}>
              <Slider
                value={tempValue}
                onValueChange={value => {
                  setTempValue(value[0])
                }}
                minimumTrackTintColor={'rgba(254, 160, 160, 1)'}
                maximumTrackTintColor={'rgba(243, 245, 247, 1)'}
                thumbTintColor={'rgba(255, 255, 255, 0.9)'}
                thumbStyle={{
                  borderColor:'rgba(229, 31, 28, 1)',
                  borderStyle: 'solid',
                  borderWidth: 1,
                }}
                trackStyle={{height: 8, borderRadius: 360}}
                step={1}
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
                      }}>
                    </Box>
                  );
                }}
              />
            </Box>
            <Pressable
              onPress={() => {
                const result = parseFloat(tempValue) + tempStep;
                 if(result>tempMax){
                  setTempValue(tempMax)
                }else{
                  setTempValue(result);
                }
              
              }}>
              <Plus style={styles.avatarImage} color={'#141923'} />
            </Pressable>
          </HStack>
        </Center>
      </Center>
    }
  }

  const getIduInfo = (item)=>{
    //将两个结果结合一下，iduResult是oduResult的子集

    const iduInfo = iduResult.find(idu => idu.iduName === item.iduName);
   
    const homeScreen = homeScreenList.find(homeScreen => homeScreen.roomId === item.roomId);
    let cTierValue = false;
    if (homeScreen && homeScreen.extraInfoStr) {
      try {
        const parsedInfo = JSON.parse(homeScreen.extraInfoStr);
        if (parsedInfo && parsedInfo.C_Tier == 5) {
          cTierValue = true;
        }
      } catch (error) {
        console.error('解析 extraInfoStr 失败:', error);
      }
    }
    setSelectIduFan(cTierValue);
    setSelectIdu([item.iduName])
    console.log('iduInfo',iduInfo);
    
    const iduInfo2 = iduStateOneV2(gatewayCode,item.iduName).then(res=>{
      console.log('iduInfo2',JSON.parse(res?.data?.iduStateQueryAll?.extra_info));
      
      if(res?.data?.iduStateQueryAll?.extra_info){
        setResult({...iduInfo, ...JSON.parse(res?.data?.iduStateQueryAll?.extra_info)});
      }else{
        setResult({...iduInfo, ...{}});
      }
      console.log({...iduInfo, ...JSON.parse(res?.data?.iduStateQueryAll?.extra_info)});
      
    })
    

  }

  const getOduInfo = (item)=>{
    const oduInfo = oduResult.find(odu => odu.oduName === item.oduName);

    const oduInfo2 = oduStateQuery(gatewayCode, item.oduName).then(res=>{

      if(res?.data?.oduStateQueryAll?.extra_info){
        setResult({...oduInfo, ...JSON.parse(res?.data?.oduStateQueryAll?.extra_info)});
      }else{
        setResult({...oduInfo, ...{}});
      }
    })
    
  }

  const getActive = (item)=>{ 
    setActiveTab(item) 
    if(item === 0){
      setResult({...gatewayInfo ,...gatewayState});
      setSelectedTab(0);
    }else if(item === 1){
      setResult({});
    }
  }

  const getStrName = (item,str)=>{
    if(item === 'Aux_onoff__idcb'){ // 开关
      return str === '1' ? '开机' : '关机';
    }else if(item === 'T_set'){ // 温度设置
      return str + '°C';
    }else if(item === 'T_room'){
      return str + '°C';
    }else if(item === 'I_mode'){ //0xFF/0/1/2/3/4/5 = 不操作 /制冷 /制热 /送风 /除湿  /地暖 /制热+地暖；
      return str === '0' ? '制冷' : str === '1' ? '制热' : str === '2' ? '送风' : str === '3' ? '除湿' : str === '4' ? '地暖' : str === '5' ? '制热+地暖' : '';
    }else if(item === 'I_fan'){ //0xFF/0/1/2/3/4/5 = 不操作 /低速 /中速 /高速 /自动 /静音；
      return str === '0xFF' ? '不操作' : str === '0' ? '自动' : str === '1' ? '高' : str === '2' ? '中' : str === '3' ? '低' : str;
    }else if(item === 'lock_R'){ //0xFF/0/1 = 不操作 /锁定 /解锁；
      return str === '0xFF' ? '不操作' : str === '1' ? '锁定' : '取消锁定';
    } else if(item === 'I_err'){ 
      //    const errorCodes = result['error_code']?.split(',') || [];
      // const errorMap = result['error_code_with_simple_name'] || {};

      // const errorMessages = errorCodes.map(code => {
      //   return errorMap[code] || code;
      // });
      return result['error_code']?.split(',')
      // return errorMessages.join('\n');
    } else if(item === 'I_type'){
      const modelMap = {
        0: "IDCB 与温控器类",
        1: "CFA/CFH 类型",
        2: "BFPX (新风除湿+加湿) 类型",
        3: "CFAP (新风除湿机) 类型"
      };
      function getTypeName(I_typeStr) {
        // 先把字符串转为对象
        const pairs = I_typeStr
          .split(",")
          .filter(Boolean)
          .map(item => item.split(":"));
        
        const obj = Object.fromEntries(pairs.map(([k, v]) => [k.trim(), v.trim()]));
        
        // 获取 I_model 的值
        const model = Number(obj.I_model ?? -1);
        
        return modelMap[model] || "未知类型";
      }
      return getTypeName(str);
    } else if(item === 'hum'){
      return str*10;
    } else if(item === 'co2'){
      return str?`${str}ppm`:'';
    } else if(item === 'hcho'){
      return str?`${str}mg/m3`:'';
    } else if(item === 'tvoc'){
      return str?`${str}mg/m3`:'';
    }else if(item === 'I_sterilize'){
      return str === '1' ? '自动除菌' : str === '0' ? '不自动除菌' : '';
    }
    else if(item === 'pm25'){
      return str?`${str}mg/m3`:'';
    }else{
      return str;
    }
  }
  const getStrNameOdu = (item,str)=>{
    if(item === 'O_mode'){ // 开关
      return str === '0' ? '关机' : str === '2' ? '制冷' : str === '3' ? '制热'  : str === '4' ? '强制制冷' :''  ;
    }else if(item === 'm_defrost'){
      return str === '0' ? '关闭' : str === '1' ? '最小开度' : str === '2' ? '自动调节'  : '';
    }else if(item === 'en_sw'){
      return str === '0x01' ? '低温清洁' :str === '0x02'?'高温杀菌': str === '0x04'?'退出清洁': ''  ;
    }else if(item === 'O_err1'){
      // return result['error_code'];
      // // 去result['error_code_with_simple_name']是个对象匹配其中文，换行展示 result['error_code']是一个，的字符串根据逗号分割
      const errorCodes = result['error_code']?.split(',') || [];
      const errorMap = result['error_code_with_simple_name'] || {};

      const errorMessages = errorCodes.map(code => {
        return errorMap[code] || code;
      });

      return errorMessages.join('\n');

    }
    else{
      return str;
    }
  }
  const getStrNameSystem = (item,str)=>{
    if(item === 'heat_opt'){ // 开关
      return str === '0' ? '无第三方热源' : str === '1' ? '热泵优先' : str === '2' ? '锅炉优先'  : str === '3' ? '能源管理' : '';
    }else if(item === 'gas_boiler'){ // 温度设置
      return str === '0' ? '不操作' : str === '1' ? '开启' : str === '2' ? '关闭'  :  '';
    }else if(item === 'm_defrost'){
      return str === '0' ? '关闭' : str === '1' ? '最小开度' : str === '2' ? '自动调节'  : '';
    }else if(item === 'vir_dt'){
      return str === '0x01' ? '低温清洁' : str === '0x02' ? '高温杀菌' : str === '0x04' ? '退出清洁'  : '';
    }  else if(item === 'S_onoff'){ // 开关
      return str === '1' ? '开机' : '关机';
    }else if(item === 'S_set_mode'){ // 温度设置
      return str === '1' ? '制热' : '制冷';
    }else if(item === 'S_set_alm'){
      return str === '1' ? '复位报警' : '不操作';
    }else if(item === 'S_wt'){ //0xFF/0/1/2/3/4/5 = 不操作 /制冷 /制热 /送风 /除湿  /地暖 /制热+地暖；
      return str === '0' ? '出水' : '进水';
    }else if(item === 'S_mode'){
      return str === '1' ? '制热' : '制冷';
      
    }else if(item === 'rst_cfg' || item === 'rst_all'){
      return str === '1' ?'开启':"关闭";
    }else if(item === 'S_alm'){
      return str === '0' ? '无故障' : str === '1' ? '警告级' : str === '2' ? '停机级'  : '';
    }else if(item === 'S_ewt' || item === 'S_lwt' || item === 'S_oat' || item === 'S_cap' || item === 'S_pump' || item === 'S_pid' ){
      return str;
    }else{
      return str;
    }
  }

  const submitCancel = ()=>{
      setSelectVisible(false);
      setHeatingMode(); // 保存选择
      setInoutValue();
  }

  const submitResult = ()=>{
    console.log(selectData,selectItem);
    handleBlur()
    if(selectItem === 'T_set' || selectItem === 'S_cool' || selectItem === 'S_heat' || selectItem === 'idu_cnt' || selectItem === 'mb_addr' ){
    
    setResult({...result, [selectItem]: tempValue>tempMax?tempMax:tempValue<tempMin?tempMin:tempValue});
    ChillerControlShadow({
        gatewaySn: gatewayCode.toString(),
        deviceSn: selectIdu.join(','),
      },`{\\"${selectItem}\\\": ${tempValue>tempMax?tempMax:tempValue<tempMin?tempMin:tempValue}}`);
      submitCancel();            
    }else if(['I_mode','lock_R','I_sterilize','heat_opt','gas_boiler','mb_band','en_2pump','en_coexst','S_set_mode','S_wt','S_set_alm']?.includes(selectItem)){
      console.log(selectSelectValue);
       setResult({...result, [selectItem]: selectSelectValue});
        ChillerControlShadow({
        gatewaySn: gatewayCode.toString(),
        deviceSn: selectIdu.join(','),
      },`{\\"${selectItem}\\\": ${selectSelectValue}}`);
      submitCancel();   
    }else if(selectType === 'selectMutli'){
    
    setResult({...result, [selectItem]:selectIduFan && tempValue? tempValue +29: tempValue });
    
    ChillerControlShadow({
        gatewaySn: gatewayCode.toString(),
        deviceSn: selectIdu.join(','),
      },`{\\"${selectItem}\\\": ${selectIduFan && tempValue? tempValue +29: tempValue}}`);
      submitCancel();  
    }
    else{
      console.log(inoutValue);
       setResult({...result, [selectItem]: inoutValue});
        ChillerControlShadow({
        gatewaySn: gatewayCode.toString(),
        deviceSn: selectIdu.join(','),
      },`{\\"${selectItem}\\\": ${inoutValue}}`);
      submitCancel();   
    }
  }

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
                <Text style={styles.titleTypo}>设备运行参数</Text>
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
              placeholder="搜索...."
              _focus={{
                borderColor: '#002EFF', // 输入时边框颜色
              }}
              _input={{
                fontSize: 16,
                fontFamily: 'PingFang SC',
                color: '#a1a09f',
                paddingLeft: 4,
              }}
              value={searchWord}
              onChangeText={text => {
             
                setSearchWord(text);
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
              <Text style={{color: 'rgba(0, 46, 255, 1)'}}>
                数据更新时间:{getTime()}
              </Text>
              <Center ml={1} mt={1}>
                <Refresh />
              </Center>
            </HStack>
          </Pressable>
          <HStack px={4} py={2} justifyContent="space-around" w={'30%'} mb={4}>
            {tabs?.map((tab, index) => (
            <Pressable key={index} onPress={() => getActive(index)} >
                <Box alignItems="center" pb={2} borderBottomWidth={2} borderBottomColor={activeTab === index ? '#E51F1C' : 'transparent'}>
                <Text  style={{fontSize:14,color:activeTab === index ? '#141923' : '#6B7583'}}>
                    {tab}
                </Text>
                </Box>
            </Pressable>
            ))}
          </HStack>
          {
         
            <HStack space={4} pl={5} mb={3}>
            {
                 activeTab === 0  && 
                 <HStack>
                <Pressable onPress={()=>{ setResult({...gatewayInfo ,...gatewayState});    setSelectIdu(['system'])
                  setSelectedTab(0);}}>
                    <Center>
                        <Text
                            style={{
                            ...styles.MenuText,
                            color:
                                selectedTab === 0
                                ? 'rgba(0, 46, 255, 1)'
                                : 'rgba(107, 117, 131, 1)',
                            }}>
                            {'System'}
                        </Text>
                    </Center>
                </Pressable>
                
            </HStack>
            }
            
            <Menu
              w="144"
              borderRadius={16}
              mt={2}
              bg={'rgba(248, 250, 252, 1)'}
              trigger={triggerProps => getMenu(triggerProps, 'ODU', 2)}>
              {oduResult.length > 0 ? (
                oduResult.map((item, index) => {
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
                        <Text style={{color: 'rgba(37, 42, 50, 1)'}}>
                          {item?.oduName}
                        </Text>
                        {result?.oduName === item?.oduName && (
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
            {
              activeTab === 0 &&  <Menu
              w="144"
              borderRadius={16}
              mt={2}
              bg={'rgba(248, 250, 252, 1)'}
              trigger={triggerProps => getMenu(triggerProps, 'IDU', 1)}>
              {iduResult.length > 0 ? (
                iduResult.map((item, index) => {
                  return (
                    <Menu.Item
                      key={item?.iduName}
                      borderRadius={12}
                      _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
                      onPress={() => {
                        getIduInfo(item);
                      
                        setSelectedTab(1);
                      }}>
                      <HStack justifyContent={'space-between'} w={'100px'}>
                        <Text style={{color: 'rgba(37, 42, 50, 1)'}}>
                          {item?.iduName}
                        </Text>
                        {result?.iduName === item?.iduName && (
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
            }
           
          </HStack>
          }
          
          <ScrollView
            w="100%"
            maxHeight={Dimensions.get('window').height * 0.8 - 20}>
            {spinVisible && <Spinner />}
            <VStack space={2} alignItems="center">
            {selectedTab === 0 && activeTab === 0 &&
                !spinVisible &&
                Object.keys(KEY_TO_SYSTEM_CN).map(item => {
                  if (searchWord !== '') {
                    if (
                      !item.toLowerCase().includes(searchWord?.toLowerCase()) &&
                      !KEY_TO_SYSTEM_CN[item]
                        ?.toLowerCase()
                        .includes(searchWord?.toLowerCase())
                    ) {
                      return null;
                    }
                  }
                
                  
                  let str = result[item]?.toString() || '';
                  if (result[item] && typeof result[item] === 'object') {
                    str = '';
                    Object.keys(result[item]).forEach(key => {
                      str += key + ':' + result[item][key]?.toString() + ',';
                    });
                  }
                  return (
                    <HStack
                      key={item}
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
                            <Text style={styles.zoneLabel}>
                              {KEY_TO_SYSTEM_CN[item]}
                            </Text>
                          </Center>
                          <Box flex={3} pl={2}>
                            <Text style={{
                              ...styles.zoneLabel,
                              textAlign: 'left',
                              width: '100%'
                            }}>{getStrNameSystem(item,str)}</Text>
                          </Box>
                          <HStack flex={1} justifyContent="flex-end" pr={-4}>
                            <Text
                              style={{
                                ...styles.zoneLabel,
                                textAlign: 'right',
                                color: 'rgba(107, 117, 131, 1)',
                              }}>
                              {getUnit(item,str)}
                            </Text>
                          </HStack>
                        </HStack>
                        <HStack>
                          <View style={styles.lineView} />
                        </HStack>
                      </Center>
                    </HStack>
                  );
                })}
              {selectedTab === 1 && activeTab === 0 &&
                !spinVisible &&
                Object.keys(M_IDU_DATA_ID_VWV_CH).map(item => {
                  if (searchWord !== '') {
                    if (
                      !item.toLowerCase().includes(searchWord?.toLowerCase()) &&
                      !M_IDU_DATA_ID_VWV_CH[item]
                        ?.toLowerCase()
                        .includes(searchWord?.toLowerCase())
                    ) {
                      return null;
                    }
                  }
                  let str = result[item]?.toString() || '';
                  if (result[item] && typeof result[item] === 'object') {
                    str = '';
                    Object.keys(result[item]).forEach(key => {
                      str += key + ':' + result[item][key]?.toString() + ',';
                    });
                  }
                  return (
                    <HStack
                      key={item}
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
                            <Text style={styles.zoneLabel}>
                              {M_IDU_DATA_ID_VWV_CH[item]}
                            </Text>
                          </Center>
                          <Box flex={3} pl={2}>
                            <Text style={{
                              ...styles.zoneLabel,
                              textAlign: 'left',
                              width: '100%'
                            }}>{getStrName(item,str)}</Text>
                          </Box>
                          <HStack flex={1} justifyContent="flex-end" pr={-4}>
                            <Text
                              style={{
                                ...styles.zoneLabel,
                                textAlign: 'right',
                                color: 'rgba(107, 117, 131, 1)',
                              }}>
                              {getUnitIdu(item,str)}
                            </Text>
                          </HStack>
                        </HStack>
                        <HStack>
                          <View style={styles.lineView} />
                        </HStack>
                      </Center>
                    </HStack>
                  );
                })}
              {selectedTab === 2 && activeTab === 0 &&
                !spinVisible &&
                Object.keys(M_ODU_DATA_ID_VWV_CH).map(item => {
                  if (searchWord !== '') {
                    if (
                      !item.toLowerCase().includes(searchWord?.toLowerCase()) &&
                      !M_ODU_DATA_ID_VWV_CH[item]
                        ?.toLowerCase()
                        .includes(searchWord?.toLowerCase())
                    ) {
                      return null;
                    }
                  }
                  let str = result[item]?.toString() || '';
                  if (result[item] && typeof result[item] === 'object') {
                    str = '';
                    Object.keys(result[item]).forEach(key => {
                      str += key + ':' + result[item][key]?.toString() + ',';
                    });
                  }
                  return (
                    <HStack
                      key={item}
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
                            <Text style={styles.zoneLabel}>
                              {M_ODU_DATA_ID_VWV_CH[item]}
                            </Text>
                          </Center>
                          <Box flex={3} pl={2}>
                            <Text style={{
                              ...styles.zoneLabel,
                              textAlign: 'left',
                              width: '100%'
                            }}>{getStrNameOdu(item,str)}</Text>
                          </Box>
                          <HStack flex={1} justifyContent="flex-end" pr={-4}>
                            <Text
                              style={{
                                ...styles.zoneLabel,
                                textAlign: 'right',
                                color: 'rgba(107, 117, 131, 1)',
                              }}>
                              {getUnitIdu(item,str)}
                            </Text>
                          </HStack>
                        </HStack>
                        <HStack>
                          <View style={styles.lineView} />
                        </HStack>
                      </Center>
                    </HStack>
                  );
                })}
             {activeTab === 1 &&
                !spinVisible &&
                Object.keys(KEY_TO_SYSTEM_SH_CN).map(item => {
                  if (searchWord !== '') {
                    if (
                      !item.toLowerCase().includes(searchWord?.toLowerCase()) &&
                      !KEY_TO_SYSTEM_SH_CN[item]
                        ?.toLowerCase()
                        .includes(searchWord?.toLowerCase())
                    ) {
                      return null;
                    }
                  }
                  let str = result[item]?.toString() || '';
                  if (result[item] && typeof result[item] === 'object') {
                    str = '';
                    Object.keys(result[item]).forEach(key => {
                      str += key + ':' + result[item][key]?.toString() + ',';
                    });
                  }
                  return (
                    <HStack
                      key={item}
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
                            <Text style={styles.zoneLabel}>
                              {KEY_TO_SYSTEM_SH_CN[item]}
                            </Text>
                          </Center>
                          <Box flex={3} pl={2}>
                            <Text style={{
                              ...styles.zoneLabel,
                              textAlign: 'left',
                              width: '100%'
                            }}>{getStrNameOdu(item,str)}</Text>
                          </Box>
                          <HStack flex={1} justifyContent="flex-end" pr={-4}>
                            <Text
                              style={{
                                ...styles.zoneLabel,
                                textAlign: 'right',
                                color: 'rgba(107, 117, 131, 1)',
                              }}>
                              {getUnitIdu(item,str)}
                            </Text>
                          </HStack>
                        </HStack>
                        <HStack>
                          <View style={styles.lineView} />
                        </HStack>
                      </Center>
                    </HStack>
                  );
                })}
            </VStack>
            <Box h={100} />
          </ScrollView>
          <Box h={50} />
          <Modal
            isOpen={selectVisible}
            onClose={() => {
              submitCancel()
               
            }}
            _backdrop={{bg: 'transparent'}}>
            <Modal.Content
                maxWidth="100%"
                minWidth="80%"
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

                  <Box flex={0.9}>
                    <Text
                      style={[
                        styles.ModalTitle,
                        {
                          textAlign: 'center',      // 文字靠左对齐
                          flexWrap: 'wrap',       // 自动换行
                        },
                      ]}
                    >
                      {selectData}
                    </Text>
                  </Box>
                </Flex>


                <Modal.Body>
                  {getSelectData()}
                  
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
                                submitCancel()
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
                                submitResult()
                            }}>
                            <Center>
                                <Text style={styles.ModalSubmitText}>确定</Text>
                            </Center>
                        </Button>
                    </HStack>
                </Center>
            </Modal.Content>
        </Modal>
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
  labelFlexBox: {
    flexDirection: 'row',
    flex: 1,
  },
  textTypo: {
    textAlign: 'left',
    fontFamily: 'PingFang SC',
    fontWeight: '500',
    lineHeight: 20,
    fontSize: 14,
  },
  label: {
    color: '#252a32',
  },
  labelOptional: {
    alignItems: 'center',
  },
  text: {
    color: '#6b7583',
    marginLeft: 8,
    flex: 1,
    fontFamily: 'PingFang SC',
    fontWeight: '500',
    lineHeight: 20,
    fontSize: 14,
  },
  labelTextHorizontal: {
    width: '100%',
    paddingHorizontal: 0,
    paddingVertical: 2,
  },
  button9: {
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'left',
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
  openIcons: {
    flex: 1,
    width: '100%',
    height: 24,
  },
  deviceIcons: {
    flex: 1,
    width: '100%',
    height: 32,
    overflow: 'hidden',
  },
  switchStyle: {
    transform: [{scaleX: 0.8}, {scaleY: 0.8}],
    marginVertical: 2,
},
avatarImage: {
  width: 18,
  height: 18,
},
ModalSaveText: {
  fontSize: 12,
  fontWeight: '600',
  fontFamily: 'PingFang SC',
  color: '#fff',
},
ModalSubmitText:{
  fontSize: 16,
  fontWeight: '600',
  fontFamily: 'PingFang SC',
  color: '#fff',
},
ModalTitle:{
  fontSize: 16,
  lineHeight: 20,
  fontWeight: '600',
  fontFamily: 'PingFang SC',
  color: '#000',
},
ModalTitleSmall:{
  fontSize: 14,
  lineHeight: 20,
  fontWeight: '600',
  fontFamily: 'PingFang SC',
  color: '#000',
  alignContent:'center',
  textAlign:'center'
},
ModalTitleSmallButton:{
  fontSize: 14,
  lineHeight: 20,
  fontWeight: '600',
  fontFamily: 'PingFang SC',
  color: '#fff',
  alignContent:'center',
  textAlign:'center'
},
SelectTitle: {
  color: 'rgba(20, 25, 35, 1)',
  fontSize: 16,
  fontWeight: '600',
  marginBottom: 10,
  marginTop:10,
},
SelectTitleBig: {
  color: 'rgba(20, 25, 35, 1)',
  fontSize: 36,
  fontWeight: '600',
  marginBottom: 10,
  marginTop:10,
},
SelectTitleSmall:{
  color: '#6B7583',
  fontSize: 14,
  fontWeight: '600',
  marginTop:10,
  lineHeight:20,
},
ModalCancelText: {
  fontSize: 16,
  fontWeight: 'bold',
  color: '#000',
},
  card: {
    backgroundColor: '#f3f5f7',
    paddingLeft: 16,
    paddingTop: 8,
    paddingRight: 8,
    paddingBottom: 8,
    overflow: 'hidden',
    borderRadius: 12,
    flexDirection: 'row',
    flex: 1,
  },
  baseTooltipIcon: {
    top: 82,
    left: 254,
    position: 'absolute',
  },
  alertTitle: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6b7583',
    textAlign: 'left',
  },
  wrapper9: {
    paddingHorizontal: 12,
    paddingVertical: 0,
    flexDirection: 'row',
    flex: 1,
  },
  alert: {
    backgroundColor: '#edf0f3',
    flex: 1,
    width: '100%',
    alignItems: 'center',
    padding: 12,
  },
  alertFlexBox: {
    flexDirection: 'row',
    flex: 1,
  },
  icon3Layout: {
    height: 20,
    width: 20,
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
  button3: {
    // top: 620,
    // left: 118,
    backgroundColor: '#062dd7',
    width: 120,
    padding: 12,
    borderRadius: 360,
    marginTop: 20,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  button1: {
    color: '#fff',
    fontFamily: 'PingFang SC',
    lineHeight: 28,
    fontWeight: '500',
    fontSize: 18,
  },
  titleText: {
    marginTop: 20,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#062dd7',
    textAlign: 'center',
    width: 353,
  },
  zhuText: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: 'PingFang SC',
    color: '#a1a09f',
    textAlign: 'center',
    width: 353,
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
  navPosition: {
    top: 0,
    left: 0,
    position: 'absolute',
  },
  sideFlexBox: {
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  cameraPosition: {
    left: '42%',
    position: 'absolute',
  },
  titleTypo: {
    color: '#141923',
    fontFamily: 'PingFang SC',
    lineHeight: 24,
    fontWeight: '600',
    fontSize: 16,
  },
  homeIndicatorPosition: {
    bottom: 0,
    width: 393,
    position: 'absolute',
  },
  imageFlexBox: {
    padding: 12,
    alignItems: 'center',
    flexDirection: 'row',
  },
  odu1Typo: {
    fontWeight: '500',
    textAlign: 'left',
    fontFamily: 'PingFang SC',
  },
  childBg: {
    backgroundColor: '#e3e8ef',
    position: 'absolute',
  },
  notificationItemLayout: {
    minHeight: 98,
    backgroundColor: '#f3f5f7',
    width: 'auto',
    left: 20,
    right: 20,
    padding: 8,
    borderRadius: 24,
    alignItems: 'center',
    flexDirection: 'row',
    position: 'absolute',
  },
  time1Typo: {
    lineHeight: 20,
    fontSize: 14,
    color: '#6b7583',
    fontFamily: 'PingFang SC',
    fontWeight: '600',
  },
  moreLayout: {
    height: 40,
    width: 40,
    right: 29,
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    position: 'absolute',
  },
  navBar: {
    paddingBottom: 16,
    width: '100%',
    left: 0,
    top: 0,
    position: 'absolute',
  },
  scrollBg: {
    opacity: 0.05,
    zIndex: 0,
    backgroundColor: '#fff',
    right: 0,
    bottom: 0,
    left: 0,
    top: 0,
  },
  scrollBgPosition: {
    bottom: 0,
    position: 'absolute',
  },
  time: {
    top: 1,
    letterSpacing: 0,
    lineHeight: 21,
    fontFamily: 'SF Pro Text',
    color: '#000005',
    height: 20,
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 16,
    width: 54,
    left: 0,
    position: 'absolute',
  },
  statusbarTime: {
    height: 21,
    width: 54,
    borderRadius: 24,
  },
  leftSide: {
    paddingLeft: 10,
    paddingBottom: 3,
    alignItems: 'center',
    flex: 1,
  },
  truedepthCamera: {
    marginLeft: -62.5,
    width: 80,
    overflow: 'hidden',
    top: '50%',
    marginTop: -18.5,
    left: '50%',
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
  },
  facetimeCamera: {
    marginLeft: 25.5,
    width: 37,
    overflow: 'hidden',
    top: '50%',
    marginTop: -18.5,
    left: '50%',
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
  },
  statusbarDynamicisland: {
    width: 125,
    height: 37,
    backgroundColor: '#000',
    borderRadius: 100,
  },
  dynamicIsland: {
    alignItems: 'center',
  },
  iconMobileSignal: {
    width: 18,
    height: 12,
  },
  wifiIcon: {
    width: 17,
    marginLeft: 8,
    height: 12,
  },
  statusbarBatteryIcon: {
    width: 27,
    height: 13,
    marginLeft: 8,
  },
  signalWifiBattery: {
    flexDirection: 'row',
  },
  rightSide: {
    paddingRight: 11,
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  statusbar: {
    height: 60,
    alignItems: 'flex-end',
    flexDirection: 'row',
  },
  stepperPadding: {
    height: 12,
    width: 393,
  },
  icon: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  iconLayout1: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  pressable: {
    padding: 8,
    borderRadius: 360,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  leftControl: {
    zIndex: 0,
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
  },
  title: {
    textAlign: 'center',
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
  navBar1: {
    paddingBottom: 8,
    width: 393,
    left: 0,
  },
  bottomFadeIcon: {
    right: 0,
    height: 50,
  },
  homeIndicator1: {
    marginLeft: 69.5,
    bottom: 8,
    width: 139,
    height: 5,
    transform: [
      {
        rotate: '180deg',
      },
    ],
    backgroundColor: '#000',
    borderRadius: 100,
    left: '50%',
  },
  homeIndicator: {
    backgroundColor: '#f8fafc',
    height: 21,
    left: 0,
  },
  wrap: {
    paddingHorizontal: 8,
    paddingVertical: 0,
    flexDirection: 'row',
  },
  button: {
    borderRadius: 360,
    backgroundColor: '#d0d5db',
    flex: 1,
    width: '100%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    flexDirection: 'row',
    marginTop: 10,
  },
  child: {
    top: 20,
    left: 3,
    borderRadius: 4,
    width: 112,
    height: 8,
  },
  odu1: {
    fontSize: 20,
    lineHeight: 32,
    color: '#4d4d4d',
    textAlign: 'left',
    left: 0,
    top: 0,
    position: 'absolute',
  },
  view: {
   
    backgroundColor: '#fbfbfb',
    width: '100%',
    height: 852,
    flex: 1,
  },
  avatarIcon: {
    width: 32,
    height: 32,
    borderRadius: 360,
  },
  category: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: 'Roobert TRIAL',
    color: '#6b7583',
    fontWeight: '500',
    textAlign: 'center',
    flex: 1,
  },
  wrap1: {
    alignItems: 'baseline',
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  text1: {
    marginTop: 2,
    textAlign: 'left',
    alignSelf: 'stretch',
  },
  time1: {
    textAlign: 'left',
    marginTop: 2,
  },
  wrapper: {
    paddingRight: 12,
    marginLeft: 8,
    flex: 1,
  },
  notificationItem: {
    top: 72,
  },
  image2: {
    height: '100%',
    top: '0%',
    right: '0%',
    bottom: '0%',
    left: '0%',
    backgroundColor: 'transparent',
    borderRadius: 360,
    position: 'absolute',
    width: '100%',
  },
  category1: {
    textAlign: 'left',
    flex: 1,
  },
  notificationItem1: {
    top: 182,
  },
  icon1: {
    width: 40,
    overflow: 'hidden',
    height: 40,
  },
  moreAction: {
    top: 236,
  },
  notificationItem2: {
    top: 292,
  },
  notificationItem3: {
    top: 462,
  },
  moreAction1: {
    top: 344,
  },
  button2: {
    top: 560,
    height: 48,
    width: 353,
    left: 20,
    borderRadius: 360,
    justifyContent: 'center',
    overflow: 'hidden',
    alignItems: 'center',
    display: 'none',
  },
  odu: {
    borderRadius: 48,
    backgroundColor: '#fbfbfb',
    height: 852,
    width: '100%',
    flex: 1,
  },
});

export default UpdateTeachVWV;
