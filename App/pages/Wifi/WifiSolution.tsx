import React, {useState} from 'react';
import {
  StyleSheet,
  View,
  Text,
  // Pressable,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import {Pressable,Button,} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';

const WifiSolution = () => {
  const navigation = useNavigation();

  // 常见问题数据
  const questions = [
    {
      id: 1,
      title: 'WIFI连接失败怎么办？',
      // solution: [
      //   '确认网关所在房间已覆盖WiFi信号',
      //   '确认Wi-Fi SSID和密码是否正确',
      //   '检查信号强度',
      //   '重启路由器和设备',
      //   '检查路由器的加密设置是否与网关兼容',
      // ]
      solution:
        '确认网关所在房间已覆盖WiFi信号\n\n确认Wi-Fi SSID和密码是否正确\n\n检查信号强度\n\n重启路由器和设备\n\n检查路由器的加密设置是否与网关兼容',
        
    },
    // {
    //   id: 2,
    //   title: 'Q2: 设备连接不上怎么办？',
    //   solution:
    //     '建议：手机同时连接多个设备可能会导致资源冲突，暂时关闭其他设备。',
    // },
  ];

  // const handleConfirm = () => {
  //   navigation.navigate('BluetoothSearch');
  // };

  return (
    <SafeAreaView style={styles.container}>
      {/* 顶部导航栏 */}
      <View style={styles.navBar}>
        {/* 返回按钮 */}
        <Pressable
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="chevron-left" size={24} color="#000" />
        </Pressable>

        {/* 标题 */}
        <Text style={styles.title}>解决方案</Text>
      </View>

      {/* 常见问题列表 */}
      <ScrollView contentContainerStyle={styles.content}>
        {questions.map((question) => (
          <QuestionItem key={question.id} question={question} />
        ))}
      </ScrollView>
      {/* <View style={styles.buttonContainer}>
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
    </View> */}
    </SafeAreaView>
  );
};

// 单个问题组件
const QuestionItem = ({question}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <View style={styles.questionContainer}>
      {/* 问题标题 */}
      <Pressable
        style={styles.questionTitle}
        onPress={() => setIsExpanded(!isExpanded)}>
        <Text style={styles.questionText}>{question.title}</Text>
        {/* <MaterialCommunityIcons
          name={isExpanded ? 'chevron-up' : 'chevron-down'}
          size={24}
          color="#333"
        /> */}
      </Pressable>

      {/* 解决方案 */}
      {/* {isExpanded && (
        <View style={styles.solutionContainer}>
          <Text style={styles.solutionText}>{question.solution}</Text>
        </View>
      )} */}
      <View style={styles.solutionContainer}>
          <Text style={styles.solutionText}>{question.solution}</Text>
        </View>
    </View>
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
  content: {
    padding: 16,
  },
  questionContainer: {
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  questionTitle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    // borderBottomWidth: 1,
    // borderBottomColor: '#ddd',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
  },
  solutionContainer: {
    marginTop: 8,
  },
  solutionText: {
    fontSize: 14,
    color: '#252A32',
    lineHeight: 20,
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

export default WifiSolution;