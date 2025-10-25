import React, {useEffect} from 'react';
import {StyleSheet, View, Text, Linking, SafeAreaView, BackHandler} from 'react-native';
import {Box, Center, Icon, Pressable} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import Empty from '../../static/svg/empty.svg';

const BluetoothNoDevice = () => {
  const navigation = useNavigation();

  // Handle back button press and navigation
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        // Navigate to DeviceSetupScreen and return true to prevent default behavior
        // navigation.reset({
        //   index: 0,
        //   routes: [{ name: 'DeviceSetupScreen' }],
        // });
        navigation.navigate('DeviceSetupScreen')
        return true;
      };

      // Add back handler
      BackHandler.addEventListener('hardwareBackPress', onBackPress);

      return () => {
        BackHandler.removeEventListener('hardwareBackPress', onBackPress);
      };
    }, [navigation])
  );

  // 模拟查看解决方案的点击事件
  const handlePressSolution = () => {
    navigation.navigate('DeviceSolution');
  };

  // 返回按钮点击事件
  const handleBackPress = () => {
    // navigation.reset({
    //   index: 0,
    //   routes: [{ name: 'DeviceSetupScreen' }],
    // });
    navigation.navigate('DeviceSetupScreen')
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 顶部导航栏 */}
      <View style={styles.navBar}>
        {/* 返回按钮 */}
        <Pressable
          style={styles.backButton}
          onPress={handleBackPress}>
          <MaterialCommunityIcons name="chevron-left" size={24} color="#000" />
        </Pressable>

        {/* 标题 */}
        <Text style={styles.title}>连接蓝牙</Text>
      </View>

      <Center flex={1} bg="white" px={6}>
        {/* 蓝牙图标和状态提示 */}
        <Box mt={8} mb={6} alignItems="center">
          {/* <View style={styles.circle}> */}
          <Empty style={styles.icon} />
          {/* </View> */}
        </Box>

        {/* 解决方案链接 */}
        <Pressable onPress={handlePressSolution}>
          <Text style={styles.solution}>
            找不到设备或连接失败怎么办？
            <Text style={styles.solutionLink}>查看解决方案</Text>
          </Text>
        </Pressable>
      </Center>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  navBar: {
    flexDirection: 'row', // 水平排列
    alignItems: 'center', // 垂直居中
    paddingHorizontal: 16, // 左右内边距
    paddingVertical: 12, // 上下内边距
    borderBottomWidth: 1, // 底部边框
    borderBottomColor: '#eee', // 边框颜色
  },
  backButton: {
    padding: 8, // 返回按钮内边距
    zIndex: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
    // flex: 1, // 占据剩余空间，使标题居中
    textAlign: 'center', // 文本居中对齐
    position: 'absolute', // 绝对定位
    left: 0,
    right: 0,
  },
  // circle: {
  //   width: 120,
  //   height: 120,
  //   borderRadius: 60,
  //   backgroundColor: '#f5f5f5',
  //   justifyContent: 'center',
  //   alignItems: 'center',
  //   marginBottom: 16,
  // },
  statusText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 24,
  },
  solution: {
    fontSize: 14,
    color: '#6B7583',
    textAlign: 'left',
    paddingVertical: 12,
    marginLeft: 10,
  },
  solutionLink: {
    fontSize: 14,
    color: '#E51F1C',
    // textDecorationLine: 'underline',
    textAlign: 'left',
    paddingVertical: 12,
  },
  icon: {
    width: 24, // 增大 SVG 图标的尺寸
    height: 24,
    // opacity: 1,
  },
});

export default BluetoothNoDevice; 