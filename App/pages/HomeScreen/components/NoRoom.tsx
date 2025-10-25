import {Button, Center, Pressable} from 'native-base';
import React, { useEffect, useState } from 'react';
import {Dimensions, StyleSheet, } from 'react-native';
import Text from '../../../utils/Text';
import {useDispatch} from 'react-redux';
import HouseEmpty from '../icon/HouseEmpty.svg';
import {useNavigation} from '@react-navigation/native';
import {useBottomTabBarHeight} from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';

const NoRoom = () => {
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const height =
    Dimensions.get('window').height - 270 - useBottomTabBarHeight();
  
    const [MineTestingSum, setMineTestingSum] = useState({
      startAddSum: 0,
    });
    const loadClicks = async () => {
      try {
        const storedTabSum = await AsyncStorage.getItem('MineTestingSum');
        if (storedTabSum) {
          setMineTestingSum(JSON.parse(storedTabSum)); // 解析并更新状态
        }
      } catch (error) {
        console.error('Failed to load tab clicks from AsyncStorage', error);
        await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum));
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
        console.error('Failed to save tab clicks to AsyncStorage', error);
        await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum));
      }
    };
  return (
    <Center flex={1} flexDirection={'column'} h={height}>
      <HouseEmpty />
      <Text style={style.NoText}>暂无可用设备</Text>
      <Button
        px={'16px'}
        py={'6px'}
        mt={'9px'}
        bg={'transparent'}
        borderColor={'rgba(254, 160, 160, 1)'}
        variant={'outline'}
        rounded={'full'}
        onPress={() => {}}>
        <Center>
          <Pressable
            onPress={() => {
              dispatch({
                type: 'Distribution/updateState',
                payload: {
                  personFlag: true,
                },
              });
              // navigation.navigate('atartNetWork');
              navigation.navigate('DeviceSetupScreen')
              handleTabPress('startAddSum')
            }}>
            <Text style={style.AddHouseText}>开始添加</Text>
          </Pressable>
        </Center>
      </Button>
    </Center>
  );
};

export default NoRoom;

const style = StyleSheet.create({
  AddHouseText: {
    fontSize: 14,
    color: 'rgba(229, 31, 28, 1)',
    fontWeight: '500',
    marginTop: -1,
  },
  NoText: {color: 'rgba(107, 117, 131, 1)'},
});
