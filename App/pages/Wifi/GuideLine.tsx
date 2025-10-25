import React from 'react';
import {StyleSheet, View, Text, SafeAreaView} from 'react-native';
import {Box, Center, Button, Icon, Pressable} from 'native-base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import {useNavigation} from '@react-navigation/native';
import Tangle from '../../static/svg/tangle.svg';

// 解决方案指引 返回后需要进入重新获取蓝牙界面
const GuideLine = () => {
  const navigation = useNavigation();

  const handleConfirm = () => {
    // navigation.goBack(); // 返回上一页
    // 或者执行其他确认操作
    navigation.navigate('BluetoothSearch');
  };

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
        <Text style={styles.title}>操作指引</Text>
      </View>

      <Center flex={1} bg="white" px={6} mt={0}>
        <Box w="100%" my={4} justifyContent="center" alignItems="center" style={{ padding: 20,}}>
          <Tangle style={[styles.img, { flex: 1,resizeMode: 'contain' }]} />
        </Box>

        <Box w="100%">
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
            STEP 6. 点击“确定”返回蓝牙扫描。
          </Text>
        </Box>

        {/* 确认按钮 */}
        <Button
          w="100%"
          borderRadius={24}
          colorScheme="red"
          // leftIcon={<Icon as={MaterialIcons} name="check" size={5} color="white" />}
          onPress={handleConfirm}
          style={{marginTop: 16,}}
          _text={{
            fontWeight: 'bold',
            fontSize: 16,
          }}>
          确定
        </Button>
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
    flexDirection: 'row', 
    alignItems: 'center',
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    borderBottomWidth: 1, 
    borderBottomColor: '#eee', 
  },
  backButton: {
    padding: 8,
    zIndex: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141923',
    textAlign: 'center', 
    position: 'absolute', 
    left: 0,
    right: 0,
  },
  contentText: {
    fontFamily: 'PingFang SC',
    fontSize: 18,
    color: '#1B1A18',
    lineHeight: 24,
    marginBottom: 8,
    fontWeight: '500',
  },
  img: {
   
  },
});

export default GuideLine;
