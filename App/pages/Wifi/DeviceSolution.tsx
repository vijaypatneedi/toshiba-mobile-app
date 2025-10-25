import React, {useState} from 'react';
import {
  StyleSheet,
  View,
  Text,
  // Pressable,
  SafeAreaView,
  ScrollView,
  BackHandler,
  Platform,
  Image,
} from 'react-native';
import {Box, Center, Button, Icon, Pressable} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import Tangle from '../../static/svg/tangle.svg';

const DeviceSolution = () => {
  const navigation = useNavigation();

  const handleConfirm = () => {
    navigation.navigate('BluetoothSearch');
  };

  // 禁用返回功能
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        return true;
      };

      // 添加返回键监听
      if (Platform.OS === 'android') {
        const backHandler = BackHandler.addEventListener(
          'hardwareBackPress',
          onBackPress,
        );
        return () => backHandler.remove();
      }

      navigation.setOptions({
        gestureEnabled: false,
        headerLeft: () => null,
        headerBackVisible: false,
      });

      return () => {
        navigation.setOptions({
          gestureEnabled: true,
        });
      };
    }, [navigation]),
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* 顶部导航栏 */}
      <View style={styles.navBar}>
        <View style={{flex: 1}} />
        <Text style={styles.title}>解决方案</Text>
        <View style={{flex: 1}} />
      </View>

      {/* 常见问题列表 */}
      <ScrollView contentContainerStyle={styles.content}>
        <QuestionItem />
      <View style={styles.resetGuideContainer}> 
      <View>
        <Text style={styles.contentTitle}>网关复位操作指引：</Text>
      </View>
        <View style={styles.imageWrapper}>
          <Tangle style={styles.img} />
          {/* <Image source={require('../../static/image/tangle.png')} style={styles.img} /> */}
        </View>

          {/* <View style={styles.contentAll}> */}
          <Text style={styles.contentText}>
            STEP 1. 找到配电箱，确定空调系统的断路器。
          </Text>
          <Text style={styles.contentText}>
            STEP 2. 向下拨动空调系统断路器开关，切断空调系统供电。
          </Text>
          <Text style={styles.contentText}>STEP 3. 等待至少60秒。</Text>
          <Text style={styles.contentText}>
            STEP 4. 向上拨动空调系统断路器开关，开启空调系统供电。
          </Text>
          <Text style={styles.contentText}>STEP 5. 进入网关所在房间。</Text>
          <Text style={styles.contentText}>
            STEP 6. 点击"确定"返回蓝牙扫描。
          </Text>
          {/* </View> */}

          <Text style={styles.bottomText}>
            注:重新开启空调系统供电后需要在5分钟内连接网关进行配网
          </Text>
        </View>
      </ScrollView>
      {/* 确认按钮 */}
      <View style={styles.buttonContainer}>
        <Button
          w="100%"
          borderRadius={24}
          colorScheme="red"
          onPress={handleConfirm}
          _text={{
            fontWeight: 'bold',
            fontSize: 16,
          }}>
          确定
        </Button>
      </View>
    </SafeAreaView>
  );
};

// 单个问题组件
const QuestionItem = () => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={styles.questionContainer}>
      {/* 问题标题 */}
      <Pressable
        style={styles.questionTitle}
        onPress={() => setIsExpanded(!isExpanded)}>
        <Text style={styles.questionText}>蓝牙链接失败可能的原因:</Text>
      </Pressable>

      {/* 解决方案 */}
      <View style={styles.solutionContainer}>
        <Text style={styles.contentText}>
          蓝牙信号弱或距离过远（确保网关在范围内）
        </Text>
        <Text style={styles.contentText}>
          设备名称重复（极小概率，确保重名网关不同时处于配网状态）
        </Text>
        <Text style={styles.contentText}>
          手机蓝牙驱动异常（尝试重启手机蓝牙或使用其他手机配置网络）
        </Text>
        <Text style={styles.contentText}>
          蓝牙兼容性问题（手机蓝牙协议过旧，使用其他手机配网并通过售后渠道反馈问题）
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    // alignItems: 'center',
    justifyContent: 'center',
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    height: 56,
  },

  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
    textAlign: 'center',
    lineHeight: 24,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 48,
  },
  questionContainer: {
    marginBottom: 16,
  },
  questionTitle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
  },
  contentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
    textAlign: 'left',
  },
  resetGuideContainer: {
    marginBottom: 24,
  },
  solutionContainer: {
    marginTop: 8,
  },
  solutionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#252A32',
    lineHeight: 20,
  },
  contentAll: {},
  contentText: {
    fontSize: 14,
    color: '#252A32',
    lineHeight: 20,
    marginBottom: 8,
    fontWeight: '400',
    textAlign: 'left', // 确保左对齐
  },
  bottomText: {
    fontSize: 12,
    color: 'gray',
    textAlign: 'left',
    marginTop: 16,
    marginBottom: 8,
  },
  img: {
    width: '100%',
    height: 300,
  },
  imageWrapper: {
    width: '100%',
    marginVertical: 12,
    borderRadius: 8,
    overflow: 'hidden',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
});

export default DeviceSolution;
