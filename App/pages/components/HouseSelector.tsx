import AsyncStorage from '@react-native-async-storage/async-storage';
import {Box, Center, Flex, Menu, Pressable} from 'native-base';
import React, {useEffect} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useDispatch, useSelector} from 'react-redux';

type ItemProps = {};

const getTopSelector = (props: any) => {
  return (
    <Pressable accessibilityLabel="House Menu" {...props}>
      <Flex flexDirection={'row'}>
        <Center>
          <Text style={style.TopBarText} allowFontScaling={false}>
            {props.title?.slice(0, 10) || ''}
          </Text>
        </Center>
        <Center>
          <MaterialCommunityIcons
            name={'chevron-down'}
            color={'#fff'}
            size={24}
          />
        </Center>
      </Flex>
    </Pressable>
  );
};

const HouseSelector: React.FC<ItemProps> = () => {
  const {userInfo, currentHouseId} = useSelector(state => state.Mine);
  const dispatch = useDispatch();

  const selectHouse = (id: number) => {
    dispatch({type: 'Mine/changeSelectHouse', payload: {id}});
  };

  useEffect(() => {
    if (currentHouseId !== null && currentHouseId !== undefined) {
      AsyncStorage.setItem('currentHouseId', currentHouseId.toString());
    }
  }, [currentHouseId]);

  return (
    <View style={{alignSelf: 'center'}}>
      <Menu
        w="240"
        borderRadius={16}
        mt={2}
        trigger={triggerProps =>
          getTopSelector({
            ...triggerProps,
            title:
              userInfo?.houseInfo?.filter(
                item => item.houseId === currentHouseId,
              )[0]?.houseName ||
              userInfo?.district ||
              userInfo?.city ||
              userInfo?.province ||
              '北京市',
          })
        }>
        {userInfo?.houseInfo?.length ? (
          userInfo?.houseInfo.map(item => (
            <Menu.Item
              borderRadius={12}
              _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}
              key={item.houseId}
              onPress={() => {
                selectHouse(item.houseId);
              }}>
              <Box py={1}>
                <Text style={style.MenuText} allowFontScaling={false}>{item.houseName}</Text>
              </Box>
            </Menu.Item>
          ))
        ) : (
          <>
            <Menu.Item
              borderRadius={12}
              _pressed={{bg: 'rgba(17, 112, 211, 0.08)'}}>
              <Box py={1}>
                <Text style={style.MenuText} allowFontScaling={false}>暂无数据</Text>
              </Box>
            </Menu.Item>
          </>
        )}
      </Menu>
    </View>
  );
};
const style = StyleSheet.create({
  TopBarText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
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
export default HouseSelector;
