import React, {useEffect, useRef, useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import TabNavigatorScreen from './TabNavigation';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Login from '../Login/Login';
import Register from '../Login/Register';
import ForgetPd from '../Login/ForgetPd';
import PeopleMes from '../Login/PeopleMes';
import {useDispatch, useSelector} from 'react-redux';
import {NavigationContainerRef} from '@react-navigation/native';
import {initializeRequest} from '../../utils/request';

const Stack = createNativeStackNavigator();
export default function () {
  const [isLoading, setIsLoading] = useState(true);

  const {isLogin} = useSelector(state => state.Login);
  const dispatch = useDispatch();

  const navigationRef = useRef<NavigationContainerRef>(null);
  useEffect(() => {

    const timer = setTimeout(() => {
      if (navigationRef.current) {
        console.log('Dispatch:', dispatch);
        console.log('Navigation:', navigationRef.current);
        initializeRequest(dispatch, navigationRef.current);
      }
    }, 100); // 延迟100毫秒执行
    return () => clearTimeout(timer); // 清除定时器
  }, [dispatch]);
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem('token');
        if (jsonValue !== null) {
          dispatch({
            type: 'Login/updateState',
            payload: {
              isLogin: true,
            },
          });
        } else {
          dispatch({
            type: 'Login/updateState',
            payload: {
              isLogin: false,
            },
          });
        }
      } catch (e) {
        console.error('Error fetching token from AsyncStorage:', e);
        dispatch({
          type: 'Login/updateState',
          payload: {
            isLogin: false,
          },
        });
      } finally {
        setIsLoading(false); // Mark loading as false after check is complete
      }
    };

    checkLoginStatus();
  }, []);

  if (isLoading) {
    return null; // You can render a loading indicator here if needed
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        screenOptions={{headerShown: false, gestureEnabled: true}}>
        {isLogin ? (
          <Stack.Group>
            <Stack.Screen name="App" component={TabNavigatorScreen} />
            {/* <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Register" component={Register} />
            <Stack.Screen name="ForgetPd" component={ForgetPd} /> */}
            <Stack.Screen name="Message" component={PeopleMes} />
          </Stack.Group>
        ) : (
          <Stack.Group>
            <Stack.Screen name="Login" component={Login} />
            <Stack.Screen name="Register" component={Register} />
            <Stack.Screen name="ForgetPd" component={ForgetPd} />
            <Stack.Screen name="Message" component={PeopleMes} />
            <Stack.Screen name="App" component={TabNavigatorScreen} />
          </Stack.Group>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
