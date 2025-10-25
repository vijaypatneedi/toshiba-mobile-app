import {SwipeAction} from '@ant-design/react-native';
import {
  Avatar,
  Badge,
  Box,
  Center,
  HStack,
  Pressable,
  Spacer,
  VStack,
} from 'native-base';
import React from 'react';
import {ImageSourcePropType, Platform, StyleSheet} from 'react-native';
import Text from '../../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import EditIcon from '../../../static/svg/EditIcon.svg';

type ItemProps = {
  name: string;
  src?: ImageSourcePropType;
  add?: boolean;
  showIcon?: boolean;
  showTag?: boolean;
  subName?: string;
  onPress?: () => void;
  onPressDelete?: () => void;
};

const HouseUserItem: React.FC<ItemProps> = props => {
  const {
    showIcon = false,
    name,
    onPress,
    subName,
    showTag = false,
    src,
    add = false,
    onPressDelete,
  } = props;
  const right = [
    {
      text: '删除',
      onPress: () => {
        if (typeof onPressDelete === 'function') {
          onPressDelete();
        }
      },
      backgroundColor: 'red',
      color: 'white',
    },
  ];
  return (
    <SwipeAction
      right={right}
      enabled={!add && !showTag}
      containerStyle={{marginTop: 10, borderRadius: 20}}>
      <Pressable onPress={onPress}>
        {({isPressed}) => {
          return (
            <Box
              px={3}
              py={2}
              bg={
                isPressed ? 'rgba(223, 225, 227, 1)' : 'rgba(243, 245, 247, 1)'
              }
              // rounded={'2xl'}
            >
              <HStack>
                <Center py={2} ml={2}>
                  <Avatar size="sm" source={{uri: src}}>
                    {add ? (
                      <MaterialCommunityIcons
                        name={'plus'}
                        color={'#fff'}
                        size={24}
                      />
                    ) : (
                      name?.slice(0, 3).toString()
                    )}
                  </Avatar>
                </Center>
                <VStack ml={6} justifyContent={'center'}>
                  <Text
                    style={
                      subName || showTag ? style.UserNameBig : style.UserName
                    }>
                    {name || subName}
                  </Text>
                  {subName && <Text style={style.SubUserName}>{subName}</Text>}
                  {showTag && (
                    <Badge
                      flex={1}
                      bg="green.500"
                      rounded="lg"
                      variant="solid"
                      py={0}
                      alignSelf={'flex-start'}
                      _text={{
                        fontSize: 14,
                        fontWeight: 'bold',
                      }}>
                      管理员
                    </Badge>
                  )}
                </VStack>
                <Spacer />
                {showIcon && (
                  <Center pr={2}>
                    {/* <MaterialCommunityIcons
                      name={'pencil'}
                      color={'#rgba(151, 163, 180, 1)'}
                      size={24}
                    /> */}
                    <Pressable>
                      <EditIcon style={style.deviceIcons} color={'#6B7583'} />
                    </Pressable>
                  </Center>
                )}
              </HStack>
            </Box>
          );
        }}
      </Pressable>
    </SwipeAction>
  );
};
const style = StyleSheet.create({
  deviceIcons: {
    flex: 1,
    width: '100%',
    height: 32,
    overflow: 'hidden',
  },
  UserName: {
    fontSize: 16,
    color: '#000',
    fontWeight: 'bold',
    textAlignVertical: 'center',
    paddingTop: -5,
  },
  UserNameBig: {
    fontSize: 16,
    color: '#000',
    fontWeight: 'bold',
    textAlignVertical: 'center',
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 5 : -5,
  },
  SubUserName: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(107, 117, 131, 1)',
  },
});
export default HouseUserItem;
