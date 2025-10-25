import {
  Avatar,
  Badge,
  Box,
  Center,
  HStack,
  Pressable,
  VStack,
} from 'native-base';
import React from 'react';
import {ImageSourcePropType, StyleSheet,Text} from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type ItemProps = {
  name?: string;
  src?: ImageSourcePropType;
  add?: boolean;
  showIcon?: boolean;
  showTag?: boolean;
  moreCount?: number | boolean;
  onPress?: () => void;
  uri?: string;
};

const HouseUserAvatar: React.FC<ItemProps> = props => {
  const {
    name,
    onPress,
    showTag = false,
    add = false,
    moreCount,
    uri = '',
  } = props;
  return (
    <VStack flex={1}>
      <Center>
        <Pressable onPress={onPress}>
          <Avatar
            size="md"
            bg={add ? 'rgba(229, 31, 28, 1)' : null}
            source={add ? null : {uri}}>
            {add ? (
              <HStack ml={moreCount ? -1 : null}>
                <MaterialCommunityIcons
                  name={'plus'}
                  color={'#fff'}
                  size={24}
                />
                {moreCount && <Text style={style.TextMore}>{moreCount}</Text>}
              </HStack>
            ) : (
              name?.slice(0, 3)
            )}
          </Avatar>
        </Pressable>
      </Center>
      <Center>
        <Box h={1}>
          {showTag && (
            <Badge // bg="red.400"
              bg="green.500"
              rounded="full"
              mt={-4}
              mr={-8}
              // padding={1}
              zIndex={1}
              variant="solid"
              alignSelf="flex-end"
              _text={{
                fontSize: 8,
              }}>
              管理员
            </Badge>
          )}
        </Box>
      </Center>
      <Center h={4}>
        <Text style={style.AvatarName} ellipsizeMode="tail" numberOfLines={1}>
          {add ? '' : name}
        </Text>
      </Center>
    </VStack>
  );
};
const style = StyleSheet.create({
  AvatarName: {
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 20,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#000',
  },
  TextMore: {
    color: '#fff',
    fontSize: 20,
    marginTop: -2,
    fontWeight: '400',
  },
});
export default HouseUserAvatar;
