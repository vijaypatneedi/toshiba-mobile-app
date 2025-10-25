import {Box, Center, Pressable} from 'native-base';
import React, {useState, useEffect, useCallback} from 'react';
import {StyleSheet,  View} from 'react-native';
import Text from '../../../utils/Text';
import Minus from '../icon/Minus.svg';
import Plus from '../icon/Plus.svg';
import CircularSlider from './Tcs';
import {convertTemperature, modeColor} from '../../../utils/util';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import * as _ from 'lodash';
import Power from '../icon/Power.svg';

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

  // const defaultTempMin = modelInfoStr?.temperatureModel?.min_value || 35;
  // const defaultTempMax = modelInfoStr?.temperatureModel?.max_value || 55;
  const defaultTempMin =  35;
  const defaultTempMax =  55;
  const defaultWindMax = parseInt(modelInfoStr?.fanSpeedModel?.max_value, 10) || 6;
  const [powerOn,setPowerOn] = useState(true);

 
  const tempStep = 5;

  const [fill, setFill] = useState(config?.RH?(config?.RH*5)+30 : 45);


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
      const f =config?.RH?(config?.RH*5)+30 : 45;
      setMin(minValue);
      setMax(maxValue);
      setFill(f);
      setSliderValue(
        Math.round(((f - minValue) / (maxValue - minValue)) * 100),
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


  return (
    <GestureHandlerRootView>
      <Box>
        <Box>
          <CircularSlider
            powerOn={true}
            currentMode={currentMode}
            radius={110}
            key={'refreshKey' + key}
            step={25}
            min={0}
            max={100}
            value={sliderValue}
            onChange={value => {
              if (value === 0) {
                setFill(min);
              } else {
                setFill(Math.round((value / 100) * (max - min) + min));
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
                <Text style={style.value}>{`${fill}~${fill+5}%`}</Text>
                <Text style={style.valueTitle}>{'湿度范围'}</Text>
              </>
            }
          </CircularSlider>
        </Box>
        <Center>
          <View style={style.buttonGroup}>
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
          </View>
        </Center>
        <Center>
          
          <Center mt={-5}>
            {/* <Pressable >
                <Power color={powerOn ? 'rgba(229, 31, 28, 1)' : 'rgba(208, 213, 219, 1)'}/>
            </Pressable> */}
          </Center>
           
     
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
