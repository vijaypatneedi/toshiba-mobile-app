
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Toast } from 'native-base';
import {NavigationContainerRef} from '@react-navigation/native';
import { ProOrDev } from './config';
import { outLoadClicks } from './Mai';

interface ResponseData {
  success: boolean;
  data: any;
  error: string;
}

interface headers {
  [key: string]: string;
}


export const URLS = ProOrDev === 'Pro'?{
  appUrl:'https://user.rlc.digital.carrier.cn/graphql/graphql',
  houseUrl:'https://property.rlc.digital.carrier.cn/graphql/graphql',
  shifuUrl:'https://device.rlc.digital.carrier.cn/graphql/graphql',
  addUrl:'https://property.rlc.digital.carrier.cn/graphql/graphql',
  messageUrl:'https://msg.rlc.digital.carrier.cn/graphql/graphql',
  controlUrl:'https://state.rlc.digital.carrier.cn/graphql/graphql',
  shadowUrl:'https://telemetry.rlc.digital.carrier.cn/graphql/graphql',
  settingUrl:'https://app-user.rlc.digital.carrier.cn/graphql/graphql',
  appScenesUrl:'https://schedule.rlc.digital.carrier.cn/graphql/graphql',
  proGramUrl:'https://program.rlc.digital.carrier.cn/graphql/graphql',
  extendUrl:'https://extend-app.rlc.digital.carrier.cn/graphql/graphql',
  appNewUrl:'https://user.rlc.digital.carrier.cn/user-login',
  appV2Url:'https://device.rlc.digital.carrier.cn/device-lite',
}: ProOrDev === 'Dev'? {
  appUrl:'http://tem-lambda-banlance-27965255.cn-northwest-1.elb.amazonaws.com.cn:20000/graphql/graphql',
  houseUrl:'http://tem-lambda-banlance-27965255.cn-northwest-1.elb.amazonaws.com.cn:20001/graphql/graphql',
  shifuUrl:'http://tem-lambda-banlance-27965255.cn-northwest-1.elb.amazonaws.com.cn:20002/graphql/graphql',
  addUrl:'http://tem-lambda-banlance-27965255.cn-northwest-1.elb.amazonaws.com.cn:20001/graphql/graphql',
  messageUrl:'http://tem-lambda-banlance-27965255.cn-northwest-1.elb.amazonaws.com.cn:20003/graphql/graphql',
  controlUrl:'http://tem-lambda-banlance-27965255.cn-northwest-1.elb.amazonaws.com.cn:20004/graphql/graphql',
  shadowUrl:'http://tem-lambda-banlance-27965255.cn-northwest-1.elb.amazonaws.com.cn:20006/graphql/graphql',
  settingUrl:'http://tem-lambda-banlance-27965255.cn-northwest-1.elb.amazonaws.com.cn:20007/graphql/graphql',
  appScenesUrl:'http://tem-lambda-banlance-27965255.cn-northwest-1.elb.amazonaws.com.cn:20008/graphql/graphql',
  proGramUrl:'http://tem-lambda-banlance-27965255.cn-northwest-1.elb.amazonaws.com.cn:20009/graphql/graphql',
  extendUrl:'http://tem-lambda-banlance-27965255.cn-northwest-1.elb.amazonaws.com.cn:20010/graphql/graphql',
  appNewUrl:'https://dev.user.rlc.digital.carrier.cn/user-login',
  appV2Url:'https://dev.device.rlc.digital.carrier.cn/device-lite',
}:{
  appUrl:'https://tst.user.rlc.digital.carrier.cn/graphql/graphql',
  houseUrl:'https://tst.property.rlc.digital.carrier.cn/graphql/graphql',
  shifuUrl:'https://tst.device.rlc.digital.carrier.cn/graphql/graphql',
  addUrl:'https://tst.property.rlc.digital.carrier.cn/graphql/graphql',
  messageUrl:'https://tst.msg.rlc.digital.carrier.cn/graphql/graphql',
  controlUrl:'https://tst.state.rlc.digital.carrier.cn/graphql/graphql',
  shadowUrl:'https://tst.telemetry.rlc.digital.carrier.cn/graphql/graphql',
  settingUrl:'https://tst.app-user.rlc.digital.carrier.cn/graphql/graphql',
  appScenesUrl:'https://tst.schedule.rlc.digital.carrier.cn/graphql/graphql',
  proGramUrl:'https://tst.program.rlc.digital.carrier.cn/graphql/graphql',
  extendUrl:'https://tst.extend-app.rlc.digital.carrier.cn/graphql/graphql',
  appNewUrl:'https://tst.user.rlc.digital.carrier.cn/user-login',
  appV2Url:'https://tst.device.rlc.digital.carrier.cn/device-lite',
};


let globalDispatch: any;
let globalNavigation: NavigationContainerRef | null = null;
let isNavigated = false;
export function initializeRequest(
  dispatch: any,
  navigation: NavigationContainerRef,
) {
  globalDispatch = dispatch;
  globalNavigation = navigation;
  isNavigated = false;
}
const debounce = (func, wait) => {
  let timeout;
  return function (...args) {
    const later = () => {
      clearTimeout(timeout);
      func.apply(this, args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};
// 包装需要防抖的函数
const handleExpiredLogin = debounce(() => {
  if (globalNavigation && globalDispatch) {
    globalDispatch({type: 'Login/updateState', payload: {isLogin: false}});
    globalNavigation.navigate('Login');
    globalNavigation.reset({
      index: 0,
      routes: [{name: 'Login'}],
    });
    AsyncStorage.removeItem('token');
    AsyncStorage.removeItem('TopToken');
    globalDispatch({type: 'Mine/resetState'});
    globalDispatch({type: 'Control/resetState'});
    globalDispatch({type: 'Upgrade/resetState'});
  }
}, 300); // 30

async function request(
  url: string,
  method: string,
  body: object | undefined,
  token?: boolean,
  timeout: number = 15000,  // 默认超时10秒
): Promise<ResponseData> {
  try {

    const jsonValue = await AsyncStorage.getItem('token');
    const jsonValue2 = await AsyncStorage.getItem('TopToken');
    const headers: headers = {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'x-brand': 'toshiba',
    };
    if (jsonValue2 || jsonValue) {
      headers.Authorization = `Bearer ${
        token === true ? jsonValue2 : jsonValue
      }`;
    }

   // 包装 fetch 请求以包含超时处理
   const response = await Promise.race([
    fetch(url, {
      method: method,
      headers,
      body: JSON.stringify({
        operationName: null,
        variables: {},
        query: body.query,
      }),
    }),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('请求超时')), timeout)
    ),
  ]);

  const responseData = response as Response;
    const data = await responseData.json();
    // console.log(
    //   'request\n',
    //   body,
    //   data,
    //   token === true ? jsonValue2 : jsonValue,
    // );
    // console.log(data?.extensions);
    
    if(!data?.extensions?.success){
      if(data?.extensions?.errors[0]?.code === 'TOKEN_EXPIRED' || data?.extensions?.errors[0]?.code === 'TOKEN_INVALID'){
        const currentRoute = globalNavigation.getCurrentRoute();

        // 检查当前页面是否为 Login 页面
        if (currentRoute && currentRoute.name === 'Login' || currentRoute.name === 'Register' || currentRoute.name === 'ForgetPd' || currentRoute.name === 'Message') {
          console.log('Already on the Login screen, no need to show Toast.');
        } else {
        if (!Toast.isActive('login-out-toast')) {
          Toast.show({
            id: 'login-out-toast',
            title: '登录已过期，请重新登录',
          });
        }
        outLoadClicks();
        handleExpiredLogin(); 
      }
      }
    }
    if (response.ok) {
      return Promise.resolve(data);
    } else {
      return Promise.reject(data);
    }
  } catch (error) {
    return Promise.reject({success: false, data: null, error: error.message});
  }
}

export default request;
