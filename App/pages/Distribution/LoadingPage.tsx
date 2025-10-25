import React, { useEffect, useState } from 'react';
import {StyleSheet, View,  SafeAreaView} from "react-native";
import Text from '../../utils/Text';
import { useNavigation } from '@react-navigation/native';
import {Center,Spinner} from 'native-base';
import {  appUserHouseBind, init } from '../../services/test/MutaQuery';
import {useDispatch, useSelector} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LoadingPage : React.FC = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const { personFlag,houseId,userNameTop } = useSelector(state=>state.Distribution);
    const { userInfo } = useSelector(state => state.Mine);

    const [MineTestingSum, setMineTestingSum] = useState({
        userPeiWangSum: 0,
      });
    
      const loadClicks = async () => {
        try {
          const storedTabSum = await AsyncStorage.getItem('MineTestingSum');
          if (storedTabSum) {
            setMineTestingSum(JSON.parse(storedTabSum)); // 解析并更新状态
          }
        } catch (error) {
          console.error('Failed to load tab clicks from AsyncStorage', error);
          await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum));
        }
      };
    
      // 从 AsyncStorage 读取点击次数
      useEffect(() => {
        
    
        loadClicks();
      }, []);
    
      // 更新点击次数并存储到 AsyncStorage
      const handleTabPress = async (tabKey) => {
    
        try {
          const result = await AsyncStorage.getItem('MineTestingSum');
          const storedTabSum = JSON.parse(result);
          const updatedTabSum = {
            ...storedTabSum,
            [tabKey]: isNaN(storedTabSum[tabKey]) ? 0 + 1 : storedTabSum[tabKey] + 1,
          };
 
          await AsyncStorage.setItem('MineTestingSum', JSON.stringify(updatedTabSum)); // 保存到 AsyncStorage
        } catch (error) {
          console.error('Failed to save tab clicks to AsyncStorage', error);
          await AsyncStorage.setItem('MineTestingSum', JSON.stringify(MineTestingSum));
        }
      };
    useEffect(()=>{
      if(personFlag){
        init(houseId);
        dispatch({
            type:'Mine/updateState',
            payload:{
                currentHouseId:houseId,
                visibleTGP:true,
            }
        })
        // AsyncStorage.setItem('homeScreenList', JSON.stringify([]));
        
        dispatch({type: 'Mine/getAppUserInfo'});
      
        dispatch({type: 'Mine/getHouseInfo'});
        dispatch({type: 'Mine/getHouseUser'});
         
        setTimeout(() => {
          
          navigation.navigate('Mine');
          navigation.navigate("HomeMenu");
          handleTabPress('userPeiWangSum');
        
          dispatch({
            type:'Distribution/updateState',
            payload:{
                visible:true
            }
          })
          dispatch({
          type: 'Control/updateState',
          payload: {
            // homeScreenList: [],
            tabIndex: 0,
          },
        });
       
        }, 3000);

        setTimeout(()=>{
          dispatch({
            type:'Mine/updateState',
            payload:{
              
                visibleTGP:false,
            }
        })
        },3000)
      
    }
    else{
      // if(userNameTop === userInfo?.phonenumber){
          
      // }
      setTimeout(()=>{
        appUserHouseBind(houseId)
        dispatch({type: 'Mine/getAppUserInfo'});
        navigation.navigate('Mine');
        navigation.navigate("HomeMenu");
        dispatch({type: 'Control/initHomeScreenList'});
      },3000)
     
  }
      

    },[])
  	
  	return (
        <SafeAreaView style={styles.container}>
            <View style={styles.view}>
                <Center flex={1} justifyContent={'center'}>
                    <Spinner color="#E51F1C" size="lg" mb={6} style={styles.spinner} />
                    <Text style={styles.text}>正在初始化...</Text>
                </Center>
    		</View>
        </SafeAreaView>
    		);
};

const styles = StyleSheet.create({
  	view: {
    		borderRadius: 48,
    		backgroundColor: "#fbfbfb",
    		width: "100%",
    		height: 852,
    		flex: 1
  	},
      text: {
        fontSize: 18,
        lineHeight: 28,
        fontWeight: "500",
        fontFamily: "PingFang SC",
        color: "#000",
        textAlign: "left"
        },
    container: {
        backgroundColor: "#fbfbfb",
        width: "100%",
        height: 852,
        flex: 1
    },
    spinner: {
        transform: [{ scale: 2 }],
      },
});

export default LoadingPage;
