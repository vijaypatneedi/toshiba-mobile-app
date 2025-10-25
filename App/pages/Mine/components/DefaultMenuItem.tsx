import {Box, Center, Flex, HStack, Pressable, Spacer, VStack} from 'native-base';
import React from 'react';
import {StyleSheet,Text as AText} from 'react-native';
import Text from '../../../utils/Text';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

type MenuProps = {
  title: string;
  vertical?: boolean;
  icon?: string;
  extraContent?: string;
  onPress?: () => void;
  onLongPress?: () => void;
  hideRightIcon?: boolean;
  redIcon?:boolean;
  slice?: number;
  flexDIY?: boolean;
};

const DefaultMenuItem: React.FC<MenuProps> = props => {
  const {
    icon,
    title,
    onPress,
    extraContent,
    vertical,
    flexDIY,
    onLongPress,
    hideRightIcon = false,
    redIcon = false,
    slice = 8,
  } = props;
  return (
    <Pressable onPress={onPress} onLongPress={onLongPress}>
      {({isPressed}) => {
        return (
          <Box
            bg={isPressed ? 'coolGray.200' : 'white'}
            borderRadius={12}
            py={2}
            px={4}>
            <HStack alignItems="center">
              {icon && (
                <Center>
                  <MaterialCommunityIcons
                    name={icon}
                    color={'#000'}
                    size={20}
                  />
                </Center>
              )}
              {vertical ? (
                <>
                  <VStack w={icon ? '80%' : '90%'}>
                    <Text style={style.MenuText}>{title}</Text>
                    {extraContent && (
                      <Text style={style.ExtraTextVertical}>
                        {extraContent}
                      </Text>
                    )}
                  </VStack>
                  <Spacer />
                </>
              ) :flexDIY?(
                <>
                  <Text style={[style.MenuText, {flex:0},]}>{title}</Text>
                  <Spacer />
                  <Flex w={'70%'} direction="row-reverse">
                  
                    {extraContent && (
                      <Text style={[style.ExtraTextVertical, { textAlign: 'right' }]}>
                        {extraContent}
                      </Text>
                    )}
                  </Flex>
                  
                </>
              ) : (
                <>
                  <Text style={style.MenuText}>{title}</Text>
                  {/* <Spacer /> */}
                  {extraContent && (
                    <AText allowFontScaling={false} style={style.ExtraText}>{`${extraContent?.slice(
                      0,
                      slice,
                    )}${extraContent?.length > slice ? '...' : ''}`}</AText>
                  )}
                </>
              )}
              {redIcon ? (
                <Box style={style.NotificationDot} />
              ) : (
                <Box width={'8px'} />
              )}
               {!hideRightIcon ? (
                <MaterialCommunityIcons
                  name={'chevron-right'}
                  color={'#6B7583'}
                  size={20}
                />
              ) : (
                <Box width={'8px'} />
              )}
            </HStack>
          </Box>
        );
      }}
    </Pressable>
  );
};
const style = StyleSheet.create({
  NotificationDot: {
    position: 'absolute',
    height: 8,
    width: 8,
    backgroundColor: 'rgba(239, 68, 68, 1)',
    borderRadius: 360,
    right: 20,
    top: 8,
  },
  MenuText: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500',
    fontFamily: 'PingFang SC',
    color: '#141923',
    textAlign: 'left',
    flex: 1,
    marginLeft: 10,
    // marginTop: -5,
  },
  ExtraText: {
    fontSize: 16,
    marginLeft: 0,
    // marginTop: -5,
    color: '#6b7583',
  },
  ExtraTextVertical: {
    fontSize: 16,
    marginLeft: 8,
    marginTop: 10,
    color: '#6b7583',
  },
});
export default DefaultMenuItem;
