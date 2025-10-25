/**
 * 测试本地 ESP BluFi 代码
 */
import xBlufiImpl from './xBlufi-rn-impl';

console.log('测试本地 ESP BluFi 代码');

// 初始化
try {
  xBlufiImpl.init({});
  console.log('ESP BluFi 初始化成功');
} catch (error) {
  console.error('ESP BluFi 初始化失败:', error);
}

export default {
  test: () => {
    console.log('ESP BluFi 本地代码测试完成');
  }
}; 