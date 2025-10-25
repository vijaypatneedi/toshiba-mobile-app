import {Box, Center, Pressable} from 'native-base';
import React, {useState, useEffect, useCallback} from 'react';
import {StyleSheet,  View} from 'react-native';
import Text from '../../../utils/Text';
import Minus from '../../HomeScreen/icon/Minus.svg';
import Plus from '../../HomeScreen/icon/Plus.svg';
import CircularSlider from '../../HomeScreen/components/TcsScenes';
import {convertTemperature, modeColor} from '../../../utils/util';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import * as _ from 'lodash';

const isNull = value => {
  return value === null || value === undefined;
};

const TemperatureSecnes: React.FC<any> = props => {
  const {
    currentMode,
    userPreferences,
    onChange,
    fan,
    config,
    fillValue,
    modelInfoStr,
  } = props;

  const [sliderValue, setSliderValue] = useState(0);
  const [sliderValueStart, setSliderValueStart] = useState( 0);

  // const defaultTempMin = modelInfoStr?.temperatureModel?.min_value || 35;
  // const defaultTempMax = modelInfoStr?.temperatureModel?.max_value || 55;
  const defaultTempMin =  0;
  const defaultTempMax =  95;
  const defaultWindMax = parseInt(modelInfoStr?.fanSpeedModel?.max_value, 10) || 6;
  
 
  const tempStep = 1;

  const [fill, setFill] = useState( 45);
  const [fill2, setFill2] = useState( 25);


  const [key, setKey] = useState(0);

  const [min, setMin] = useState(
    userPreferences?.temperatureUnit === 'f'
      ? convertTemperature(defaultTempMin, 'f', '1.0')
      : defaultTempMin,
  );
  const [max, setMax] = useState(
    userPreferences?.temperatureUnit === 'f'
      ? convertTemperature(defaultTempMax, 'f', '1.0')
      : defaultTempMax,
  );

  const iconColor = '#141923';

  useEffect(() => {

      const minValue =defaultTempMin ;
      const maxValue =defaultTempMax;
      const f = 45;
      const f2 = 25;
      setMin(minValue);
      setMax(maxValue);
      setFill(f);
      setFill2(f2);

      setSliderValue(
        Math.round(((f - minValue) / (maxValue - minValue)) * 100),
      );
      setSliderValueStart(
        Math.round(((f2 - minValue) / (maxValue - minValue)) * 100),
      );

    setKey(key === 0 ? 1 : 0);
  }, []);
  useEffect(()=>{
    const minValue =defaultTempMin ;
      const maxValue =defaultTempMax;
      console.log(fillValue);
      
    setFill(fillValue)
    setSliderValue(
      Math.round(((fillValue - minValue) / (maxValue - minValue)) * 100),
    );
    setKey(key === 0 ? 1 : 0);
  },[fillValue])

  const changeTemp = useCallback(
    _.debounce(value => {
      onChange(value);
    }, 500),
    [userPreferences, currentMode],
  );

  useEffect(() => {
    if (currentMode !== 'Wind') {
      setSliderValue(Math.round(((fill - min) / (max - min)) * 100));
    }
    changeTemp(fill);
  }, [fill]);

 

  useEffect(() => {
    if (currentMode !== 'Wind') {
      setSliderValueStart(Math.round(((fill2 - min) / (max - min)) * 100));
    }
    // changeTemp(fill2);
  }, [fill2]);


  return (
    <GestureHandlerRootView>
      <Box>
        <Box>
          <CircularSlider
            powerOn={true}
            currentMode={currentMode}
            radius={110}
            key={'refreshKey' + key}
            step={1}
            min={0}
            max={100}
            value={sliderValue}
            startValue={sliderValueStart}
            onChange={value => {
              if (value === 0) {
                setFill(min);
              } else {
                setFill(Math.round((value / 100) * (max - min) + min));
              }
            }}
            onStartValueChange={value => {
              if (value === 0) {
                setFill2(min);
              } else {
                setFill2(Math.round((value / 100) * (max - min) + min));
              }
            }}
            contentContainerStyle={style.contentContainerStyle}
            strokeWidth={40}
            buttonBorderColor="#fff"
            buttonFillColor="#fff"
            buttonStrokeWidth={10}
            openingRadian={Math.PI / 4}
            buttonRadius={10}
            linearGradient={modeColor[currentMode]}>
            {
              <>
                <Text style={style.value}>{`${fill2}~${fill}%`}</Text>
                <Text style={style.valueTitle}>{'湿度范围'}</Text>
              </>
            }
          </CircularSlider>
        </Box>
        <Center>
          <View style={style.buttonGroup}>
            <Text style={style.minMax}>{min}</Text>
            <Pressable
              onPress={() => {
                setSliderValue(
                  Math.round(
                    ((Math.max(min, fill - tempStep) - min) / (max - min)) *
                      100,
                  ),
                );
                setFill(Math.max(min, fill - tempStep));
                setKey(key === 0 ? 1 : 0);
              }}>
              <Minus style={style.avatarImage} color={iconColor} />
            </Pressable>
            <Pressable
              onPress={() => {
                setSliderValue(
                  Math.round(
                    ((Math.min(max, fill + tempStep) - min) / (max - min)) *
                      100,
                  ),
                );
                setFill(Math.min(max, fill + tempStep));
                setKey(key === 0 ? 1 : 0);
              }}>
              <Plus style={style.avatarImage} color={iconColor} />
            </Pressable>
            <Text style={style.minMax}>{max+5}</Text>
          </View>
        </Center>
        <Center>
          
           
     
        </Center>
      </Box>
    </GestureHandlerRootView>
  );
};

const style = StyleSheet.create({
  avatarImage: {
    width: 18,
    height: 18,
  },
   minMax: {
    fontSize: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#6B7583',
    padding:20,
  },
  buttonGroup: {
    flexDirection: 'row',
    top: -45,
    // left: 65,
    gap: 15,
    borderRadius: 360,
  },
  contentContainerStyle: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: {
    fontWeight: '800',
    fontSize: 36,
    color: '#141923',
  },
  valueTitle: {
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'center',
  },
  Auto: {
    fontWeight: '800',
    fontSize: 56,
    color: '#141923',
  },
  AutoTitle: {
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    fontWeight: '600',
    fontFamily: 'PingFang SC',
    color: '#252a32',
    textAlign: 'center',
  },
});

export default TemperatureSecnes;
