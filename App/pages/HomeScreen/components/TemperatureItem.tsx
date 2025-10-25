import {Box, Center, Pressable} from 'native-base';
import React, {useState, useEffect, useCallback, useRef} from 'react';
import {StyleSheet, View,Text as AText} from 'react-native';
import Text from '../../../utils/Text';
import Minus from '../icon/Minus.svg';
import Plus from '../icon/Plus.svg';
import CircularSlider from './Tcs';
import {useDispatch, useSelector} from 'react-redux';
import {controlShadow} from '../../../services/Home/Home';
import {convertTemperature, modeColor} from '../../../utils/util';
import * as _ from 'lodash';

const getModeText = (mode: string) => {
  if (mode === 'Wind') {
    return '风速';
  }

  return `温度`;
  
                  
};

const TemperatureItem: React.FC<any> = props => {
  const {powerOn, modelInfoStr, roomDetail, fanValue,updateState,current,miniVWV} = props;

  const [resultFill,setResultFill] = useState();
  const {homeScreenList} = useSelector(state => state.Control);
  const {userPreferences} = useSelector(state => state.Mine);
  const dispatch = useDispatch();  
  const {currentMode} = roomDetail;
  const extraInfoStr = JSON.parse(roomDetail?.extraInfoStr);

  const defaultTempMin = modelInfoStr?.temperatureModel?.min_value || 16;
  const defaultTempMax = modelInfoStr?.temperatureModel?.max_value || 32;
  const getFan =()=>{
    if(miniVWV){
      return parseInt(modelInfoStr?.fanSpeedModel?.max_value, 10) || 6
    }else{
      return extraInfoStr?.C_Tier == 5 ? 71: 3
    }
  }
  const defaultWindMax = getFan();
  const getFill =(value)=>{
  
    
    if(value>defaultTempMax){
      return defaultTempMax
    }else if(  value<defaultTempMin){
      return defaultTempMin
    }else{
      return value;
    }
  }
  const [fill, setFill] = useState(
    currentMode === 'RH'?(roomDetail?.iduStatus?.RH ? (Math.max(1,roomDetail?.iduStatus?.RH) *5)+30 :35):
    userPreferences?.temperatureUnit === 'f'
      ? convertTemperature(
        getFill(roomDetail?.temp || 26),
          'f',
          userPreferences?.temperatureUnitScale,
        )
      :  getFill(roomDetail?.temp || 26)
  );
  const [key, setKey] = useState(false);

  const getStep = () => {
    if (currentMode === 'Wind') {
      return 1;
    }
    if(currentMode === 'RH'){
      return 5;
    }
    return userPreferences?.temperatureUnitScale === '1.0' ? 1 : 0.5;
  };

  const getMin = () => {
    return  currentMode === 'RH'? 35: userPreferences?.temperatureUnit === 'f'
      ? convertTemperature(defaultTempMin, 'f', '1.0')
      : defaultTempMin;
  };

  const getMax = () => {
    return  currentMode === 'RH'? 55: userPreferences?.temperatureUnit === 'f'
      ? convertTemperature(defaultTempMax, 'f', '1.0')
      : defaultTempMax;
  };

  const tempStep = getStep();
  const [min, setMin] = useState(getMin());
  const [max, setMax] = useState(getMax());

  const [sliderValue, setSliderValue] = useState(
    Math.round(((fill - min) / (max - min)) * 100),
  );

  const iconColor = '#141923';
  
  const changeTemp = useCallback(
    _.debounce((value, mode,temp) => {
      try {
       
        const params = {
          gatewaySn: roomDetail.snCode.toString(),
          deviceSn: roomDetail.iduNames.join(','),
        };
        if (mode === 'Wind') {
        
          params.fan =  (extraInfoStr?.C_Tier === 5 && value)?value+29:value;  
          homeScreenList.forEach(idu => {
            if (idu.roomId === roomDetail.roomId) {
              idu.fan = value;
            }
          });
          updateState();
          dispatch({
            type: 'Control/updateState',
            payload: {homeScreenList},
          });
         
         
        }else if(mode === 'RH'){
        
          
          params.RH = (value-35)/5 + 1;
          homeScreenList.forEach(idu => {
            if (idu.roomId === roomDetail.roomId) {
              idu.iduStatus.RH = (value-35)/5 + 1;
            }
          });
        
          dispatch({
            type: 'Control/updateState',
            payload: {homeScreenList},
          });
        }
         else {
          if (userPreferences?.temperatureUnit === 'f') {
            value = convertTemperature(
              value,
              'c',
              userPreferences?.temperatureUnitScale,
            );
          }
          params.temperature = value;
          homeScreenList.forEach(idu => {
            if (idu.roomId === roomDetail.roomId) {
              idu.temp = value;
            }
          });
          dispatch({
            type: 'Control/updateState',
            payload: {homeScreenList},
          });
        }
        controlShadow(params);
      } catch (e) {
        console.log(e);
      }
    }, 100),
    [userPreferences, currentMode],
  );
  useEffect(() => {
   
    
      
      if (currentMode === 'Wind' && extraInfoStr?.C_Tier !== 5) {
      
        
        if (fill !== roomDetail?.fan) {
      
          setMin(roomDetail?.outerFactory === 'Hangzhou'?1:0);
          setMax(defaultWindMax);
          setFill(Math.max(roomDetail?.outerFactory === 'Hangzhou'?1:0,roomDetail?.fan));
          setSliderValue(Math.round(( Math.max(0,(roomDetail?.fan-(roomDetail?.outerFactory === 'Hangzhou'?1:0))) / (defaultWindMax-(roomDetail?.outerFactory === 'Hangzhou'?1:0))) * 100));
          setKey(!key);
        }
      }else if(currentMode === 'RH'){
  
        setMin(getMin());
        setMax(getMax());
        setFill(roomDetail?.iduStatus?.RH ? (Math.max(1,roomDetail?.iduStatus?.RH) *5)+30 :35);
        setSliderValue(Math.round((((roomDetail?.iduStatus?.RH ? (Math.max(1,roomDetail?.iduStatus?.RH) *5)+30 :35) - 35) / (55 - 35)) * 100));
        setKey(!key);
      } else if(currentMode === 'Wind' && extraInfoStr?.C_Tier == 5){
       
       
          setMin(0);
          setMax(71);
          setFill(roomDetail?.fan);
          setSliderValue(
            Math.round(((roomDetail?.fan  - 0) / (71)) * 100),
          );
          setKey(!key);
        
      }
      else {
        const fillNum = 
          userPreferences?.temperatureUnit === 'f'
            ? convertTemperature(
              getFill(roomDetail?.temp),
                'f',
                userPreferences?.temperatureUnitScale,
              )
            :  getFill(roomDetail?.temp);
        const minNum = getMin();
        const maxNum = getMax();
   
        
        if (fill !== fillNum) {
          setMin(minNum);
          setMax(maxNum);
          setFill(fillNum);
          setSliderValue(
            Math.round(((fillNum - minNum) / (maxNum - minNum)) * 100),
          );
          setKey(!key);
        }
      }
    
  
  }, [currentMode, userPreferences, roomDetail?.temp, roomDetail?.fan,roomDetail?.iduStatus?.RH]);



  useEffect(() => {
    if (fanValue !== null && fanValue !== roomDetail?.fan) {
      if (currentMode === 'Wind') {
        changeTemp(fanValue, currentMode,1);
        setFill(Math.max(roomDetail?.outerFactory === 'Hangzhou'?1:0,fanValue));
        setSliderValue(Math.round(((fanValue - min) / (max - min)) * 100));
        setKey(!key);
      } else {
        changeTemp(fanValue, 'Wind');
      }
    }
  }, [fanValue]);

  useEffect(() => {
    if(currentMode === 'Wind' && extraInfoStr?.C_Tier !== 5) {
      setSliderValue(Math.round((Math.max(0,(roomDetail?.fan-(roomDetail?.outerFactory === 'Hangzhou'?1:0))) / (defaultWindMax-(roomDetail?.outerFactory === 'Hangzhou'?1:0))) * 100));
    }else if(currentMode === 'Wind' && extraInfoStr?.C_Tier == 5){
      setSliderValue(Math.round(((roomDetail?.fan  - 0) / (71)) * 100));
    }
    else{
      setSliderValue(Math.round(((fill - min) / (max - min)) * 100));
    }
   
  }, [fill]);
  
  

  const modeText = getModeText(currentMode);
  return (
    <Box>
      <Box>
        <CircularSlider
          disabled={false}
          visible={roomDetail.iduState === '0' || false}
          powerOn={powerOn}
          currentMode={currentMode}
          onPanResponderGrant={() => dispatch({
                      type: 'Control/updateState',
                      payload: {pagerScrollEnabled: false},
                    })}
          onPanResponderMove={()=>dispatch({
                      type: 'Control/updateState',
                      payload: {pagerScrollEnabled: true},
                    })}
          radius={140}
          key={'refreshKey' + key}
          step={currentMode === 'RH'?25:tempStep}
          min={0}
          max={100}
          value={sliderValue}
          onChange={value => {
            if (value === 0) {
              setFill(min);
            } else {
              const rawValue = (value / 100) * (max - min) + min;
              const roundedValue = Math.round(rawValue / tempStep) * tempStep;
              setFill(roundedValue);
            }
          }}
          onComplete={value => {
            let t = 0;
            if (value === 0) {
              t = min;
            } else {
              const rawValue = (value / 100) * (max - min) + min;
              t = Math.round(rawValue / tempStep) * tempStep;
              // t = Math.round((value / 100) * (max - min) + min);
            }
            changeTemp(t, currentMode);
          }}
          contentContainerStyle={style.contentContainerStyle}
          strokeWidth={50}
          buttonBorderColor="#fff"
          buttonFillColor="#fff"
          buttonStrokeWidth={18}
          openingRadian={Math.PI / 4}
          buttonRadius={10}
          linearGradient={
            powerOn ? modeColor[currentMode] : modeColor['disable']
          }>
          {
            currentMode === 'Wind' && fill === 0 ? (
              <>
                <Text style={style.Auto}>自动</Text>
                <Text style={style.AutoTitle}>{modeText}</Text>
              </>
            ) :
          currentMode === 'RH'  ? (
            <>
              <Text style={style.valueRH}>{`${fill}~${fill+5}%`}</Text>
              <Text style={style.valueTitleRH}>{'湿度范围'}</Text>
            </>
          ) : 
          (
            <>
              <AText allowFontScaling={false}  style={style.value}>{`${currentMode === 'Wind' && extraInfoStr?.C_Tier === 5?fill+29:fill}`}</AText>
              {
                 current === 'NHotWater' ? <Text style={style.NHotTitle}>{'采暖出水温度'}</Text>:
                  current === 'DHotWaterRate' ? <Text style={style.NHotTitle}>{`生活热水
设定出水温度`}</Text>:
                   <Text style={style.valueTitle}>{modeText}{
              currentMode !== 'Wind' && `°${ userPreferences?.temperatureUnit === 'f' ? 'F' : 'C'}`
              }</Text>
              }
             
            </>
          )}
           {
                 current === 'NHotWater' ? <Text style={style.NHotTitleSmall}>{'目标温度 20°C'}</Text>:
                  current === 'DHotWaterRate' ? <Text style={style.NHotTitleSmall}>{`目标温度 20°C`}</Text>:
                   null
              }
        </CircularSlider>
      </Box>
      <Center>
        <View style={style.buttonGroup}>
          {
              currentMode === 'NHotWater' || currentMode === 'DHotWaterRate' && <Text style={style.minMax}>{min}</Text>
          } 
          {
            roomDetail.iduState === '0' ? <Minus height={50} width={50} color={iconColor} />:
            <Pressable
            onPress={() => {
              setSliderValue(
                Math.round(
                  ((Math.max(min, fill - tempStep) - min) / (max - min)) * 100,
                ),
              );
              setFill(Math.max(min, fill - tempStep));
              changeTemp(Math.max(min, fill - tempStep), currentMode);
              setKey(!key);
            }}>
            <Minus height={50} width={50} color={iconColor} />
          </Pressable>
          }
           {
            roomDetail.iduState === '0' ? <Plus height={50} width={50} color={iconColor} />:
          <Pressable
            onPress={() => {
              setSliderValue(
                Math.round(
                  ((Math.min(max, fill + tempStep) - min) / (max - min)) * 100,
                ),
              );
              setFill(Math.min(max, fill + tempStep));
              changeTemp(Math.min(max, fill + tempStep), currentMode);
              setKey(!key);
            }}>
            <Plus height={50} width={50} color={iconColor} />
          </Pressable>
          }
          {
            currentMode === 'NHotWater' || currentMode === 'DHotWaterRate' &&    <Text style={style.minMax}>{max}</Text>
          }
       
        </View>
      </Center>
    </Box>
  );
};

const style = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonGroup: {
    flexDirection: 'row',
    top: -45,
    // left: 65,
    gap: 15,
    borderRadius: 360,
  },
  button1: {
    color: 'red',
    backgroundColor: 'red',
  },
  inButton: {
    color: '#DDE1E4',
  },
  contentContainerStyle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: {
    fontWeight: '600',
    fontSize: 100,
    color: '#141923',
  },
  valueTitle: {
    marginTop: -10,
    fontSize: 14,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '800',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'center',
  },

  valueRH: {
    fontWeight: '800',
    fontSize: 36,
    color: '#141923',
  },
  valueTitleRH: {
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'center',
  },
  Auto: {
    fontWeight: '600',
    fontSize: 80,
    color: '#141923',
  },
  AutoTitle: {
    fontSize: 14,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '800',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'center',
  },
   NHotTitle: {
    fontSize: 18,
    lineHeight: 25,
    textTransform: "uppercase",
    fontWeight: "600",
    fontFamily: "PingFang SC",
    color: "#252a32",
    textAlign: "center",
   
  },
    NHotTitleSmall: {
    fontSize: 14,
    lineHeight: 15,
    textTransform: "uppercase",
    color: "#6b7583",
    textAlign: "center",
    marginTop: 30,
  },
  minMax: {
    fontSize: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
    textAlign: 'center',
    marginHorizontal: 50,
  },
  
});

export default TemperatureItem;
