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

const getModeText = (mode: string) => {
  if (mode === 'Wind') {
    return '风速';
  }
  return '温度';
};

const isNull = value => {
  return value === null || value === undefined;
};

const TemperatureSimple: React.FC<any> = props => {
  const {
    currentMode,
    userPreferences,
    onChange,
    fan,
    config,
    fillValue,
    modelInfoStr,
    moreMessage,
    fanTemp
  } = props;

  const [sliderValue, setSliderValue] = useState(0);
  const defaultTempMin = modelInfoStr?.temperatureModel?.min_value || 16;
  const defaultTempMax = modelInfoStr?.temperatureModel?.max_value || 32;
  const defaultWindMax = fanTemp?71: parseInt(modelInfoStr?.fanSpeedModel?.max_value, 10) || (modelInfoStr?.fanSpeedModelV2 ? 3 :  6);

  const getStep = () => {
    if (currentMode === 'Wind') {
      return 1;
    }
    if(currentMode === 'RH'){
      return 5;
    }
    return userPreferences?.temperatureUnitScale === '1.0' ? 1 : 0.5;
  };
  const tempStep = getStep();

  const [fill, setFill] = useState(
    currentMode === 'RH'?(config?.RH ? (config?.RH * 5 +30): 35):
    userPreferences?.temperatureUnit === 'f'
      ? convertTemperature(
          fillValue || config?.temperature || 26,
          'f',
          userPreferences?.temperatureUnitScale,
        )
      : fillValue || config?.temperature || 26,
  );

  useEffect(() => {
    if (currentMode === 'Wind') {
      setFill(fan);
      setSliderValue(Math.round(((fan - min) / (max - min)) * 100));
      setKey(key === 0 ? 1 : 0);
    }
  }, [fan]);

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
    if (currentMode === 'Wind') {
      let f = 3;
      if (!isNull(config?.fan)) {
        f = config?.fan;
      }
      if (!isNull(fan)) {
        f = fan;
      }
      setMin((moreMessage?.outerFactory === 'Hangzhou'?1:0));
      setMax(defaultWindMax);
      setFill(Math.max(1,f));
      setSliderValue(Math.round(((Math.max(moreMessage?.outerFactory === 'Hangzhou'?1:0,f)-(moreMessage?.outerFactory === 'Hangzhou'?1:0)) / (defaultWindMax-(moreMessage?.outerFactory === 'Hangzhou'?1:0))) * 100));
    }else if(currentMode === 'RH'){
      console.log('RH',config?.RH);
      setMin(35);
      setMax(55);
      setFill(config?.RH ? (config?.RH * 5 +30): 35);
      setSliderValue(Math.round((((config?.RH ? (config?.RH * 5 +30): 35) - 35) / (55 - 35)) * 100));
   
    }  
    else {
      const minValue =
        userPreferences?.temperatureUnit === 'f'
          ? convertTemperature(defaultTempMin, 'f', '1.0')
          : defaultTempMin;
      const maxValue =
        userPreferences?.temperatureUnit === 'f'
          ? convertTemperature(defaultTempMax, 'f', '1.0')
          : defaultTempMax;
      const f =
        userPreferences?.temperatureUnit === 'f'
          ? convertTemperature(
              fillValue || config?.temperature || 26,
              'f',
              userPreferences?.temperatureUnitScale,
            )
          : fillValue || config?.temperature || 26;
      setMin(minValue);
      setMax(maxValue);
      setFill(Math.max(minValue, Math.min(f, maxValue)));
      setSliderValue(
        Math.round(((Math.max(minValue, Math.min(f, maxValue)) - minValue) / (maxValue - minValue)) * 100),
      );
    }
    setKey(key === 0 ? 1 : 0);
  }, [currentMode, userPreferences]);

  const changeTemp = useCallback(
    _.debounce(value => {
      onChange(value);
    }, 500),
    [userPreferences, currentMode],
  );

  useEffect(() => {
    if (currentMode !== 'Wind') {
      setSliderValue(Math.round(((Math.max(min, Math.min(fill, max)) - min) / (max - min)) * 100));
    }
    changeTemp(Math.max(min, Math.min(fill, max)));
  }, [fill]);

  const modeText = getModeText(currentMode);
  return (
    <GestureHandlerRootView>
      <Box>
        <Box>
          <CircularSlider
            powerOn={true}
            currentMode={currentMode}
            radius={110}
            key={'refreshKey' + key}
            step={currentMode === 'RH'?25:1}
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
              currentMode === 'RH'  ? (
                <>
                  <Text style={style.valueRH}>{`${fill}~${fill+5}%`}</Text>
                  <Text style={style.valueTitleRH}>{'湿度范围'}</Text>
                </>
              ) : 
            currentMode === 'Wind' && fill === 0 ? (
              <>
                <Text style={style.Auto}>自动</Text>
                <Text style={style.AutoTitle}>{modeText}</Text>
              </>
            ) : (
              <>
                <Text style={style.value}>{`${currentMode === 'Wind' && fanTemp?fill+29:fill}`}</Text>
                <Text style={style.valueTitle}>{modeText}</Text>
              </>
            )}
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
      </Box>
    </GestureHandlerRootView>
  );
};

const style = StyleSheet.create({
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
    fontSize: 76,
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

export default TemperatureSimple;
